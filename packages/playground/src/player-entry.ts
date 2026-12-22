import { startPlayer } from '@vibe-curator/engine';

(window as unknown as { VibePlayer: { start: typeof startPlayer } }).VibePlayer = { start: startPlayer };
