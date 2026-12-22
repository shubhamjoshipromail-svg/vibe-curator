/**
 * Sound: a synthesised ambience bed, an optional looping music track, and a
 * master level, each with its own volume, as in the original studio. Built on
 * the browser's own audio graph, with no library.
 *
 * Browsers only allow sound after a click, so nothing plays until start().
 */
import { bandsFromSpectrum, type AudioLevels } from './audio-math';
import { DEFAULT_AUDIO, type AmbienceKind, type SceneAudio } from './scene';

export interface SoundEngine {
  /** Call from a click. Safe to call again. */
  start(): Promise<void>;
  started(): boolean;
  setScene(audio: SceneAudio | undefined): void;
  /** A URL (data: or blob:) of the music track, or null for none. */
  setMusic(url: string | null): void;
  /** Live levels for audio-reactive effects; null until sound has started. */
  levels(): AudioLevels | null;
  setMuted(muted: boolean): void;
  stop(): void;
}

type Colour = 'white' | 'pink' | 'brown';

function noiseBuffer(ctx: AudioContext, colour: Colour): AudioBuffer {
  const length = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (colour === 'white') data[i] = white * 0.5;
    else if (colour === 'pink') {
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    } else {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
  }
  // Fade the ends into each other so the four-second loop has no click.
  const fade = Math.floor(ctx.sampleRate * 0.05);
  for (let i = 0; i < fade; i++) {
    const k = i / fade;
    data[i] = data[i] * k + data[length - fade + i] * (1 - k);
  }
  return buffer;
}

export function createSound(): SoundEngine {
  let ctx: AudioContext | null = null;
  let master: GainNode, ambience: GainNode, music: GainNode, analyser: AnalyserNode;
  let spectrum: Uint8Array<ArrayBuffer>;
  let audio: SceneAudio = DEFAULT_AUDIO;
  let musicUrl: string | null = null;
  let musicEl: HTMLAudioElement | null = null;
  let musicNode: MediaElementAudioSourceNode | null = null;
  let bedKind: AmbienceKind = 'none';
  let bed: { stop(): void } | null = null;
  let muted = false;
  const buffers: Partial<Record<Colour, AudioBuffer>> = {};

  const noise = (c: AudioContext, colour: Colour) => {
    const node = c.createBufferSource();
    node.buffer = (buffers[colour] ??= noiseBuffer(c, colour));
    node.loop = true;
    node.start();
    return node;
  };
  const filter = (c: AudioContext, type: BiquadFilterType, frequency: number, q = 0.7) => {
    const f = c.createBiquadFilter();
    f.type = type; f.frequency.value = frequency; f.Q.value = q;
    return f;
  };
  const gain = (c: AudioContext, value: number) => { const g = c.createGain(); g.gain.value = value; return g; };
  const lfo = (c: AudioContext, hz: number, depth: number, target: AudioParam) => {
    const osc = c.createOscillator();
    osc.frequency.value = hz;
    const amount = gain(c, depth);
    osc.connect(amount).connect(target);
    osc.start();
    return osc;
  };

  function buildBed(c: AudioContext, kind: AmbienceKind): { stop(): void } | null {
    if (kind === 'none') return null;
    const out = gain(c, 1);
    out.connect(ambience);
    const sources: AudioScheduledSourceNode[] = [];
    let timer: ReturnType<typeof setInterval> | undefined;
    const add = (colour: Colour, ...chain: AudioNode[]) => {
      const src = noise(c, colour);
      sources.push(src);
      chain.reduce<AudioNode>((from, to) => from.connect(to), src).connect(out);
    };
    if (kind === 'rain') {
      add('white', filter(c, 'highpass', 1400), filter(c, 'lowpass', 9000), gain(c, 0.32));
      add('pink', filter(c, 'bandpass', 420, 0.5), gain(c, 0.5));
    } else if (kind === 'wind') {
      const sweep = filter(c, 'lowpass', 520, 1.2);
      sources.push(lfo(c, 0.07, 280, sweep.frequency), lfo(c, 0.19, 90, sweep.frequency));
      add('brown', sweep, gain(c, 0.9));
    } else if (kind === 'room') {
      add('brown', filter(c, 'lowpass', 190), gain(c, 0.7));
    } else if (kind === 'water') {
      const swell = gain(c, 0.55);
      sources.push(lfo(c, 0.11, 0.25, swell.gain));
      add('pink', filter(c, 'bandpass', 760, 0.6), swell);
      add('white', filter(c, 'highpass', 4200), gain(c, 0.05));
    } else {
      add('brown', filter(c, 'lowpass', 480), gain(c, 0.75));
      const crackle = gain(c, 0);
      add('white', filter(c, 'highpass', 2600), crackle);
      timer = setInterval(() => {
        if (Math.random() > 0.55) return;
        const at = c.currentTime + Math.random() * 0.1;
        crackle.gain.setValueAtTime(0.25 + Math.random() * 0.5, at);
        crackle.gain.exponentialRampToValueAtTime(0.001, at + 0.03 + Math.random() * 0.06);
      }, 110);
    }
    return { stop() { if (timer) clearInterval(timer); sources.forEach((s) => { try { s.stop(); } catch { /* already stopped */ } }); out.disconnect(); } };
  }

  function apply() {
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.setTargetAtTime(muted ? 0 : audio.master.gain, now, 0.05);
    ambience.gain.setTargetAtTime(audio.ambience.gain, now, 0.05);
    music.gain.setTargetAtTime(audio.music.gain, now, 0.05);
    if (audio.ambience.kind !== bedKind) {
      bed?.stop();
      bedKind = audio.ambience.kind;
      bed = buildBed(ctx, bedKind);
    }
  }

  function applyMusic() {
    if (!ctx) return;
    if (musicEl && musicEl.src !== musicUrl) {
      musicEl.pause();
      musicNode?.disconnect();
      musicEl = null;
      musicNode = null;
    }
    if (musicUrl && !musicEl) {
      musicEl = new Audio(musicUrl);
      musicEl.loop = true;
      musicNode = ctx.createMediaElementSource(musicEl);
      musicNode.connect(music);
      void musicEl.play().catch(() => { /* blocked until the next click; start() retries */ });
    }
  }

  return {
    async start() {
      if (!ctx) {
        ctx = new AudioContext();
        master = gain(ctx, 0);
        ambience = gain(ctx, 0);
        music = gain(ctx, 0);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.82;
        spectrum = new Uint8Array(analyser.frequencyBinCount);
        ambience.connect(master);
        music.connect(master);
        master.connect(analyser).connect(ctx.destination);
      }
      await ctx.resume();
      apply();
      applyMusic();
      if (musicEl?.paused) void musicEl.play().catch(() => {});
    },
    started: () => ctx !== null && ctx.state === 'running',
    setScene(next) { audio = next ?? DEFAULT_AUDIO; apply(); },
    setMusic(url) { musicUrl = url; applyMusic(); },
    levels() {
      if (!ctx || ctx.state !== 'running') return null;
      analyser.getByteFrequencyData(spectrum);
      return bandsFromSpectrum(spectrum);
    },
    setMuted(next) { muted = next; apply(); },
    stop() {
      bed?.stop();
      bed = null;
      bedKind = 'none';
      musicEl?.pause();
      musicEl = null;
      void ctx?.close();
      ctx = null;
    },
  };
}
