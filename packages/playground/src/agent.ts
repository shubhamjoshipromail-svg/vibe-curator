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
    case 'screenshot': {
      const blob = await api.screenshot();
      return { mime: blob.type, base64: await blobToBase64(blob) };
    }
    case 'export': {
      const blob = await api.exportAs(String(cmd.format), cmd.options as Record<string, number> | undefined);
      return { mime: blob.type, base64: await blobToBase64(blob) };
    }
    default: throw new Error(`Unknown command: ${cmd.type}`);
  }
}

export function connectAgent(token: string, api: PageApi, onStatus: (text: string) => void): void {
  const headers = { 'X-Vibe-Token': token, 'Content-Type': 'application/json' };
  const loop = async () => {
    onStatus('Connected to your agent');
    for (;;) {
      let cmd: Command | null = null;
      try {
        const res = await fetch('/agent/next', { method: 'POST', headers });
        if (res.status === 403) { onStatus('This tab is no longer the one your agent is using'); return; }
        if (res.status === 200) cmd = (await res.json()) as Command;
      } catch {
        onStatus('Lost the connection to your agent. Reload once it is running again.');
        return;
      }
      if (!cmd) continue;
      let body: Record<string, unknown>;
      try { body = { id: cmd.id, ok: true, data: await run(api, cmd, token) }; }
      catch (err) { body = { id: cmd.id, ok: false, error: err instanceof Error ? err.message : String(err) }; }
      try { await fetch('/agent/result', { method: 'POST', headers, body: JSON.stringify(body) }); }
      catch { onStatus('Lost the connection to your agent. Reload once it is running again.'); return; }
    }
  };
  void loop();
}
