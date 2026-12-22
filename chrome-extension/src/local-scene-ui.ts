/** The New Tab controls for scene files: pick or drop one, play it, go back. */
import { startPlayer, type Player } from '../../packages/engine/src/player';
import { checkSceneFile, clearSceneFile, readSceneFile, saveSceneFile, type SceneFile } from './local-scene';

export function setUpSceneFiles(stage: HTMLElement, status: HTMLElement): void {
  const layer = document.getElementById('local-scene') as HTMLElement;
  const use = document.getElementById('use-scene-file') as HTMLButtonElement;
  const clear = document.getElementById('clear-scene-file') as HTMLButtonElement;
  const picker = document.getElementById('scene-file-input') as HTMLInputElement;
  let player: Player | undefined;

  async function show(bundle: SceneFile | undefined): Promise<void> {
    player?.stop();
    player = undefined;
    const active = Boolean(bundle);
    stage.classList.toggle('has-local-scene', active);
    layer.hidden = !active;
    clear.hidden = !active;
    use.textContent = active ? 'Use another scene file' : 'Use a scene file';
    if (bundle) player = await startPlayer(layer, bundle, { sound: false });
  }

  async function take(file: File): Promise<void> {
    status.textContent = '';
    const checked = checkSceneFile(await file.text());
    if (!checked.ok) { status.textContent = checked.error; return; }
    try {
      await saveSceneFile(checked.bundle);
    } catch {
      status.textContent = 'The scene is playing, but this browser could not keep it for the next tab.';
    }
    await show(checked.bundle);
  }

  use.addEventListener('click', () => picker.click());
  picker.addEventListener('change', () => { const file = picker.files?.[0]; picker.value = ''; if (file) void take(file); });
  clear.addEventListener('click', () => { void clearSceneFile().catch(() => {}); void show(undefined); });
  stage.addEventListener('dragover', (event) => { if (event.dataTransfer?.types.includes('Files')) event.preventDefault(); });
  stage.addEventListener('drop', (event) => {
    const file = event.dataTransfer?.files[0];
    if (!file) return;
    event.preventDefault();
    void take(file);
  });

  void readSceneFile().then(show).catch(() => { /* no stored scene, or storage unavailable: the built-in scene shows */ });
}
