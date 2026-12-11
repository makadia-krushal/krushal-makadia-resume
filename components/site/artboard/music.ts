/*
 * Background music for Escape the Artboard: the 404 theme (an original track
 * made for this portfolio with Flow Music), looped.
 *
 * Loading: the file (public/audio/404-theme.m4a, AAC 96 kbps, about 2.7 MB) is
 * not fetched with the page. The <audio> element is created when the first
 * run starts and streams from there, so the 404 page itself loads no audio.
 *
 * Volume and fades go through a Web Audio gain node rather than the element's
 * volume, because iOS ignores audio.volume. The music sits well below the
 * game's sound effects.
 */

const SRC = "/audio/404-theme.m4a";
const LEVEL = 0.32; // music volume: under the effects

export class Music {
  private ctx: AudioContext;
  private audio: HTMLAudioElement | null = null;
  private gain: GainNode;
  private timer: number | null = null;
  private on = false;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    this.gain = ctx.createGain();
    this.gain.gain.value = 0;
    this.gain.connect(ctx.destination);
  }

  get playing() {
    return this.on;
  }

  /** The element, made on first use (this is when the file starts loading). */
  private element() {
    if (this.audio) return this.audio;
    const a = new Audio();
    a.src = SRC;
    a.loop = true;
    a.preload = "auto";
    a.crossOrigin = "anonymous";
    this.ctx.createMediaElementSource(a).connect(this.gain);
    this.audio = a;
    return a;
  }

  /** Start, or carry on from where it paused, fading in. */
  play(fade = 0.8) {
    this.on = true;
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
    void this.ctx.resume();
    const a = this.element();
    a.play().catch(() => {
      /* blocked or not loaded: stay silent rather than throw */
    });
    this.ramp(LEVEL, fade);
  }

  /** Pause quickly; play() resumes at the same point in the song. */
  pause() {
    this.halt(0.25, false);
  }

  /** Fade out and start from the top next time. */
  stop(fade = 1.4) {
    this.halt(fade, true);
  }

  private halt(fade: number, rewind: boolean) {
    this.on = false;
    if (!this.audio) return;
    this.ramp(0, fade);
    if (this.timer !== null) window.clearTimeout(this.timer);
    // pause the element once the fade has finished, unless play() came back first
    this.timer = window.setTimeout(() => {
      this.timer = null;
      if (this.on || !this.audio) return;
      this.audio.pause();
      if (rewind) this.audio.currentTime = 0;
    }, fade * 1000 + 30);
  }

  private ramp(to: number, secs: number) {
    const g = this.gain.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(to, now + Math.max(0.01, secs));
  }

  /** Fade out, then stop and release the file. */
  dispose() {
    this.halt(0.4, true);
    window.setTimeout(() => {
      if (this.audio) {
        this.audio.pause();
        this.audio.removeAttribute("src");
        this.audio.load();
      }
      this.audio = null;
      this.gain.disconnect();
    }, 450);
  }
}
