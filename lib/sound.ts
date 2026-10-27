"use client";

// Procedural sound design with the Web Audio API — no audio files to download.
// Every effect is synthesised on demand, so it stays tiny and always in tune with the UI.

type Listener = (enabled: boolean) => void;

const STORAGE_KEY = "ashtota-sound";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private ambient: { stop: () => void } | null = null;
  private listeners = new Set<Listener>();
  private lastTick = 0;
  enabled = false;

  /** Whether the visitor turned sound on during an earlier visit. */
  get remembered() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "on";
    } catch {
      return false;
    }
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  private ensure() {
    if (this.ctx) return this.ctx;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    const master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(comp).connect(ctx.destination);
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    this.ctx = ctx;
    this.master = master;
    this.noise = buf;
    return ctx;
  }

  /** Must be called from a user gesture (click / key) the first time. */
  setEnabled(on: boolean) {
    this.enabled = on;
    try {
      localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
    } catch {}
    if (on) {
      const ctx = this.ensure();
      if (ctx.state === "suspended") void ctx.resume();
      this.startAmbient();
      this.chime();
    } else {
      this.stopAmbient();
    }
    this.listeners.forEach((fn) => fn(on));
  }

  toggle() {
    this.setEnabled(!this.enabled);
  }

  private ready() {
    return this.enabled && this.ctx && this.master && this.ctx.state === "running";
  }

  private env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private noiseSource(ctx: AudioContext) {
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    return src;
  }

  /** Airy sweep — used when the box opens and layers fly apart. */
  whoosh(strength = 1) {
    if (!this.ready()) return;
    const ctx = this.ctx!, t = ctx.currentTime;
    const src = this.noiseSource(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(260, t);
    bp.frequency.exponentialRampToValueAtTime(2400, t + 0.32);
    bp.frequency.exponentialRampToValueAtTime(500, t + 0.75);
    const g = ctx.createGain();
    this.env(g, t, 0.32 * strength, 0.18, 0.6);
    src.connect(bp).connect(g).connect(this.master!);
    src.start(t, Math.random() * 0.5);
    src.stop(t + 0.9);
  }

  /** Soft bubbly pop — a layer separating, an item added. */
  pop(pitch = 1) {
    if (!this.ready()) return;
    const ctx = this.ctx!, t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(620 * pitch, t);
    o.frequency.exponentialRampToValueAtTime(170 * pitch, t + 0.14);
    const g = ctx.createGain();
    this.env(g, t, 0.38, 0.005, 0.16);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.2);
  }

  /** Rising "bloop", like a drop of sauce. */
  drip() {
    if (!this.ready()) return;
    const ctx = this.ctx!, t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(380, t);
    o.frequency.exponentialRampToValueAtTime(1300, t + 0.09);
    const g = ctx.createGain();
    this.env(g, t, 0.22, 0.01, 0.12);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.16);
  }

  /** A burst of tiny crackles — biscuit crumbs and crushed pistachios. */
  crunch() {
    if (!this.ready()) return;
    const ctx = this.ctx!, t0 = ctx.currentTime;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1700;
    hp.connect(this.master!);
    for (let i = 0; i < 9; i++) {
      const t = t0 + Math.random() * 0.28;
      const src = this.noiseSource(ctx);
      const g = ctx.createGain();
      this.env(g, t, 0.12 + Math.random() * 0.18, 0.002, 0.02 + Math.random() * 0.03);
      src.connect(g).connect(hp);
      src.start(t, Math.random() * 0.8);
      src.stop(t + 0.08);
    }
  }

  /** Two-note bell — confirmations and turning sound on. */
  chime() {
    if (!this.ready()) return;
    const ctx = this.ctx!, t0 = ctx.currentTime;
    [
      [880, 0],
      [1318.5, 0.09],
    ].forEach(([f, dt]) => {
      const t = t0 + dt;
      [1, 2.01].forEach((h, k) => {
        const o = ctx.createOscillator();
        o.type = k ? "sine" : "triangle";
        o.frequency.value = f * h;
        const g = ctx.createGain();
        this.env(g, t, k ? 0.04 : 0.16, 0.004, 0.9);
        o.connect(g).connect(this.master!);
        o.start(t);
        o.stop(t + 1);
      });
    });
  }

  /** Receipt printer: a fast run of dry, filtered clicks for the given duration. */
  printer(duration = 1.4) {
    if (!this.ready()) return;
    const ctx = this.ctx!, t0 = ctx.currentTime;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 3200;
    bp.Q.value = 2.5;
    bp.connect(this.master!);
    for (let t = 0; t < duration; t += 0.028 + Math.random() * 0.012) {
      const src = this.noiseSource(ctx);
      const g = ctx.createGain();
      this.env(g, t0 + t, 0.09 + Math.random() * 0.05, 0.001, 0.012);
      src.connect(g).connect(bp);
      src.start(t0 + t, Math.random() * 0.8);
      src.stop(t0 + t + 0.03);
    }
  }

  /** Barely-there tick for hovers; throttled so fast mouse moves don't chatter. */
  tick() {
    if (!this.ready()) return;
    const now = performance.now();
    if (now - this.lastTick < 70) return;
    this.lastTick = now;
    const ctx = this.ctx!, t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = 2100;
    const g = ctx.createGain();
    this.env(g, t, 0.05, 0.002, 0.03);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.05);
  }

  /** Warm, quiet pad that breathes slowly under the page. */
  private startAmbient() {
    if (this.ambient || !this.ctx || !this.master) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.05, t + 3);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 700;
    lp.Q.value = 0.6;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 320;
    lfo.connect(lfoGain).connect(lp.frequency);
    lp.connect(out).connect(this.master);
    // F major 9 voicing, each note slightly detuned for a soft chorus.
    const oscs = [174.61, 220, 261.63, 329.63, 392].flatMap((f) =>
      [-4, 4].map((cents) => {
        const o = ctx.createOscillator();
        o.type = "triangle";
        o.frequency.value = f;
        o.detune.value = cents;
        o.connect(lp);
        o.start(t);
        return o;
      }),
    );
    lfo.start(t);
    this.ambient = {
      stop: () => {
        const n = ctx.currentTime;
        out.gain.cancelScheduledValues(n);
        out.gain.setValueAtTime(out.gain.value, n);
        out.gain.exponentialRampToValueAtTime(0.0001, n + 0.8);
        [...oscs, lfo].forEach((o) => o.stop(n + 0.9));
      },
    };
  }

  private stopAmbient() {
    this.ambient?.stop();
    this.ambient = null;
  }
}

export const sound = new SoundEngine();
