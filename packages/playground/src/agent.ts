/**
 * The page's side of the agent plugin.
 *
 * When the plugin opens this page it adds `#agent=<token>` to the address. The
 * page then asks the plugin's local server for work, does it, and posts the
 * result back. The server is the same origin that served the page, so nothing
 * here can reach another host. The token travels in a header, never in a URL
 * the server would log.
 */
import type { PageApi } from './api';

interface Command { id: string; type: string; [key: string]: unknown }

async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let text = '';
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}

async function run(api: PageApi, cmd: Command, token: string): Promise<unknown> {
  switch (cmd.type) {
    case 'load': {
      const res = await fetch(String(cmd.fileUrl), { headers: { 'X-Vibe-Token': token } });
      if (!res.ok) throw new Error(`The local server could not hand over the file (${res.status}).`);
      return api.loadBlob(await res.blob(), cmd.kind as 'image' | 'video', String(cmd.name), cmd.look as string | undefined, String(cmd.ref ?? cmd.name));
    }
    case 'open_bundle': return api.openBundle(cmd.bundle);
    case 'get_scene': return api.getScene();
    case 'set_scene': return api.setScene(cmd.scene);
    case 'patch': return api.patchScene(cmd.patch);
    case 'add_effect': return api.addEffect(cmd.effect);
    case 'describe': return api.describe();
    case 'open_builtin': return api.openBuiltin(String(cmd.ref), cmd.look as string | undefined);
    case 'set_music': {
      if (!cmd.fileUrl) return api.setMusic(null);
      const res = await fetch(String(cmd.fileUrl), { headers: { 'X-Vibe-Token': token } });
      if (!res.ok) throw new Error(`The local server could not hand over the file (${res.status}).`);
      return api.setMusic(await res.blob(), String(cmd.name));
    }
    case 'save_project': return api.saveProject(cmd.name as string | undefined, Boolean(cmd.copy));
    case 'list_projects': return api.listProjects();
    case 'open_project': return api.openProject(String(cmd.id));
    case 'create_generated': return api.createGenerated(cmd.generated, cmd.look as string | undefined);
    case 'edit_generated': return api.editGenerated(cmd.edits, cmd.sliders);
    case 'say': api.say(String(cmd.text ?? '')); return {};
    case 'generate_scene': return api.generateScene(String(cmd.prompt ?? ''));
    case 'generate_image': return api.generateImage(String(cmd.prompt ?? ''), cmd.style as string | undefined);
    case 'generate_music': return api.generateMusic(String(cmd.prompt ?? ''));
    case 'direct_scene': return api.directScene(cmd.hint as string | undefined);
    case 'new_tab': return api.useAsNewTab(cmd.extensionId as string | undefined);
    case 'screenshot': {
      const blob = await api.screenshot();
      return { mime: blob.type, base64: await blobToBase64(blob) };
    }
    case 'frames': return api.frames();
    case 'bundle': return api.bundleForChat();
    case 'export': {
      const blob = await api.exportAs(String(cmd.format), cmd.options as { seconds?: number; fps?: number; scale?: number; caption?: string } | undefined);
      return { mime: blob.type, base64: await blobToBase64(blob) };
    }
    default: throw new Error(`Unknown command: ${cmd.type}`);
  }
}

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface AgentLine {
  /** Send what the person typed. True when the agent was waiting for it and has it now. */
  ask(text: string): Promise<boolean>;
}

export interface AgentHost {
  api: PageApi;
  onStatus(text: string): void;
  /** A newer tab has the scene now. This one is no longer connected. */
  onReplaced(): void;
  onKeys(keys: Record<string, string>): void;
  /** The scene file to keep for the next tab, when it changed since the last call; otherwise null. */
  changedBundle(): Promise<unknown | null>;
  /** Open the scene the last tab had, if this one has none. */
  restore(bundle: unknown): Promise<unknown>;
}

export function connectAgent(token: string, from: string, host: AgentHost): AgentLine {
  const { api, onStatus } = host;
  const headers: Record<string, string> = { 'X-Vibe-Token': token, 'X-Vibe-Tab': crypto.randomUUID(), 'X-Vibe-From': from, 'Content-Type': 'application/json' };
  let replaced = false;
  const leave = () => { replaced = true; onStatus(''); host.onReplaced(); };
  // Keys the person chose to share from their agent's environment, for this session only.
  void fetch('/agent/keys', { headers }).then((r) => (r.ok ? r.json() : {})).then((k) => { if (k && Object.keys(k).length) host.onKeys(k as Record<string, string>); }).catch(() => {});
  // A new address in the same tab means the agent restarted with a new token.
  window.addEventListener('hashchange', () => location.reload());

  // The server holds a copy of the open scene, so it survives this tab being closed, refreshed or opened elsewhere.
  const keep = async () => {
    if (replaced) return;
    try { const b = await host.changedBundle(); if (b) await fetch('/agent/keep', { method: 'POST', headers, body: JSON.stringify(b) }); }
    catch { /* the scene is still here; the next change tries again */ }
  };
  setInterval(() => void keep(), 1000);

  const loop = async () => {
    try { const r = await fetch('/agent/kept', { headers }); if (r.ok) onStatus('Connected to your agent'); if (r.status === 200) await host.restore(await r.json()); } catch { /* start empty */ }
    for (;;) {
      let cmd: Command | null = null;
      try {
        const res = await fetch('/agent/next', { method: 'POST', headers });
        if (res.status === 403) { onStatus('This tab belongs to an earlier run of your agent. Use the new tab it opened.'); return; }
        if (res.status === 409) { leave(); return; }
        onStatus('Connected to your agent');
        if (res.status === 200) cmd = (await res.json()) as Command;
      } catch {
        // The agent's server is not answering. It may be restarting, so keep trying.
        onStatus('Waiting for your agent to come back…');
        await pause(2000);
        continue;
      }
      if (!cmd) continue;
      let body: Record<string, unknown>;
      try { body = { id: cmd.id, ok: true, data: await run(api, cmd, token) }; }
      catch (err) { body = { id: cmd.id, ok: false, error: err instanceof Error ? err.message : String(err) }; }
      await keep();
      try { await fetch('/agent/result', { method: 'POST', headers, body: JSON.stringify(body) }); }
      catch { /* the next poll reports the lost connection */ }
    }
  };
  void loop();
  return {
    async ask(text) {
      await keep();
      const r = await fetch('/agent/ask', { method: 'POST', headers, body: JSON.stringify({ text }) });
      if (!r.ok) throw new Error('Your agent is not running any more. Ask it in the chat to open the studio again.');
      return Boolean(((await r.json()) as { listening?: boolean }).listening);
    },
  };
}
