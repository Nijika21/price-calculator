const SFX_KEY = 'gw_calc_sfx';

let audioCtx: AudioContext | null = null;
let decodedBuffer: AudioBuffer | null = null;
let loadAttempted = false;

export function getInitialSfxEnabled(): boolean {
  try {
    return localStorage.getItem(SFX_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function persistSfxEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SFX_KEY, enabled ? 'on' : 'off');
  } catch {}
}

function getAudioContext(): AudioContext | null {
  if (audioCtx) return audioCtx;
  try {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
    return audioCtx;
  } catch {
    return null;
  }
}

function playBuffer(ctx: AudioContext, buffer: AudioBuffer): void {
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  src.buffer = buffer;
  gain.gain.value = 0.55;
  src.connect(gain);
  gain.connect(ctx.destination);
  src.start(0);
}

function playSynthFallback(ctx: AudioContext): void {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(120, now + 0.032);
  gain.gain.setValueAtTime(0.035, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.038);
}

async function loadClickBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (decodedBuffer) return decodedBuffer;
  if (loadAttempted) return null;
  loadAttempted = true;
  try {
    const res = await fetch('/sounds/mc-click.ogg');
    if (!res.ok) return null;
    decodedBuffer = await ctx.decodeAudioData(await res.arrayBuffer());
    return decodedBuffer;
  } catch {
    return null;
  }
}

// Plays authentic Java click.ogg with Web Audio synth fallback for browsers without Ogg support.
export function playJavaClick(enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume();

    if (decodedBuffer) {
      playBuffer(ctx, decodedBuffer);
      return;
    }

    void loadClickBuffer(ctx).then((buf) => {
      if (buf) playBuffer(ctx, buf);
      else playSynthFallback(ctx);
    });
  } catch {}
}
