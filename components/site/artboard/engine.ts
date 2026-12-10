/*
 * Escape the Artboard: the 404 page's runner, drawn on one <canvas>.
 *
 * No libraries. The world is laid out in logical units: the canvas is always
 * 300 units tall and as wide as its box allows (960 on a desktop, ~530 on a
 * phone), so the physics feel the same on every screen. Obstacles live in world
 * coordinates; the camera moves right at the run's speed.
 *
 * The engine owns the run (physics, spawning, scoring, levels, power-ups and
 * achievement checks) and reports to the page through a few callbacks. The
 * page owns everything around it: the HUD text, overlays, sound and storage.
 */

import { LEVELS, type AchId } from "@/content/notFound";

export type Phase = "idle" | "running" | "paused" | "over";
export type PowerKind = "shield" | "double" | "slow";
export type Sound = "jump" | "double" | "pixel" | "power" | "shield" | "hit" | "level" | "land";
export type Hud = { score: number; pixels: number; level: number; speed: number; power: PowerKind | null; powerLeft: number };

export type Events = {
  hud: (h: Hud) => void;
  level: (n: number) => void;
  achievement: (id: AchId) => void;
  over: (r: { score: number; pixels: number; level: number }) => void;
  sound: (s: Sound) => void;
};

const INK = "#1C1B1A";
const RED = "#E33529";
const CREAM = "#F3F3E9";
const H = 300; // logical height
const GROUND = 248; // the floor line
const U = 3; // one sprite pixel, in units
const G = 2500; // gravity
const JUMP = -800; // first jump: ~128 units high
const JUMP2 = -700; // second jump, in the air
const BAR_GAP = 18; // clearance under a hanging component: slide to pass

const POWER_TIME: Record<PowerKind, number> = { shield: 10, double: 8, slow: 5 };

/* ── The character: Pip, an ink pixel with a red bandana ─────────────────────
   k ink · r red · c cream · . empty. Body is 8 x 7, legs add 2 rows. */
const BODY = [".kkkkkk.", "kkkcckcc", "kkkckkck", "kkkkkkkk", "rrrrrrrr", "kkkkkkkk", ".kkkkkk."];
const BODY_BLINK = [".kkkkkk.", "kkkkkkkk", "kkkcckcc", "kkkkkkkk", "rrrrrrrr", "kkkkkkkk", ".kkkkkk."];
const LEGS = [
  ["..k..k..", ".k....k."],
  ["..k..k..", "..k..k.."],
  ["...kk...", "...kk..."],
];
const LEGS_UP = [".k....k.", "........"];
const LEGS_DOWN = ["..k..k..", "..k..k.."];
const SLIDE = ["...kkkkkk.", "..kkkcckcc", "rrkkkckkck", "..kkkkkkkk", ".kk....kk."];
const RUN_CYCLE = [0, 1, 2, 1];

/* 5 x 5 power-up icons */
const ICONS: Record<PowerKind, string[]> = {
  shield: ["k.k.k", ".....", "k...k", ".....", "k.k.k"], // selection handles
  double: ["kkkk.", "....k", ".kkk.", "k....", "kkkkk"], // a "2"
  slow: ["kkkkk", ".k.k.", "..k..", ".k.k.", "kkkkk"], // an hourglass
};

const COLORS: Record<string, string> = { k: INK, r: RED, c: CREAM };

type Rect = { x: number; y: number; w: number; h: number };
type ObKind = "box" | "layers" | "bar" | "chip" | "fall" | "slider" | "gap" | "plat";
type Ob = {
  k: ObKind;
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  ph: number;
  moving?: boolean; // platform that rises and falls
  vanish?: boolean; // platform that drops soon after you land on it
  vt?: number; // vanish countdown; undefined until stepped on
  gone?: boolean;
  drop?: boolean; // falling modal: dropping
  vy?: number;
  landed?: boolean;
  passed?: boolean;
};
type Pick = { x: number; y: number; k: "px" | PowerKind; ph: number };
type Part = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; s: number; g: number; world: boolean };
type Pop = { x: number; y: number; t: number; text: string };
type Wipe = { mode: "cover" | "reveal"; t: number; dur: number; ox: number; oy: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

type Pattern = "box" | "tall" | "gap" | "bar" | "twin" | "layers" | "chip" | "boxbar" | "vanish" | "fall" | "rain" | "slider" | "moving" | "gapbar" | "fallgap";
const PATTERNS: [Pattern, number, number][] = [
  // pattern, first level, weight
  ["box", 1, 4],
  ["tall", 1, 2],
  ["gap", 1, 3],
  ["bar", 1, 2],
  ["twin", 2, 2],
  ["layers", 2, 3],
  ["chip", 2, 3],
  ["boxbar", 2, 2],
  ["vanish", 3, 3],
  ["fall", 3, 3],
  ["rain", 3, 2],
  ["slider", 4, 3],
  ["moving", 4, 3],
  ["gapbar", 4, 2],
  ["fallgap", 4, 2],
];
const OPENING: Pattern[] = ["box", "gap", "bar"]; // every run starts with a short lesson

export class Engine {
  phase: Phase = "idle";

  private ctx: CanvasRenderingContext2D;
  private W = 960;
  private scale = 1;
  private dpr = 1;
  private font = "monospace";
  private raf = 0;
  private last = 0;
  private t = 0;

  // the run
  private cam = 0;
  private score = 0;
  private pixels = 0;
  private level = 1;
  private prevLevel = 1;
  private levelT = 1;
  private obs: Ob[] = [];
  private picks: Pick[] = [];
  private parts: Part[] = [];
  private pops: Pop[] = [];
  private nextX = 0;
  private spawned = 0;
  private powerIn = 0;
  private power: PowerKind | null = null;
  private powerLeft = 0;
  private slides = 0;
  private hold = 0; // the world waits while the start transition plays
  private dying = 0;
  private wipe: Wipe | null = null;
  private shake = 0;
  private fired = new Set<AchId>();
  private jumpBuf = 0;
  private slideHold = false;
  private p = this.freshPlayer();

  constructor(
    private canvas: HTMLCanvasElement,
    private ev: Events,
    private unlocked: (id: AchId) => boolean,
    private reduced: boolean,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D is not available");
    this.ctx = ctx;
    this.font = getComputedStyle(canvas).fontFamily || "monospace";
    this.resetWorld();
    this.decorate();
  }

  private freshPlayer() {
    return {
      y: GROUND,
      vy: 0,
      ground: true,
      jumps: 0,
      coyote: 0,
      slide: false,
      slideT: 0,
      onPlat: null as Ob | null,
      inv: 0,
      run: 0,
      blink: 3,
      shield: false,
    };
  }

  /* ── Public controls ──────────────────────────────────────────────────── */

  /** Sizes the canvas to its box (CSS pixels). */
  resize(w: number, h: number) {
    if (!w || !h) return;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.scale = h / H;
    this.W = Math.round((w / h) * H);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    if (this.phase !== "running") this.draw();
  }

  start() {
    this.resetWorld();
    this.phase = "running";
    this.hold = this.reduced ? 0.15 : 0.55;
    this.wipe = this.reduced ? null : { mode: "reveal", t: 0, dur: 0.6, ox: this.px0 + 12, oy: GROUND - 14 };
    this.loop();
  }

  pause() {
    if (this.phase !== "running" || this.dying > 0) return;
    this.phase = "paused";
    this.slideHold = false;
    cancelAnimationFrame(this.raf);
    this.draw();
  }

  resume() {
    if (this.phase !== "paused") return;
    this.phase = "running";
    this.loop();
  }

  jump() {
    if (this.phase !== "running" || this.dying > 0) return;
    if (!this.tryJump()) this.jumpBuf = 0.12; // pressed a touch early: jump on landing
  }

  /** Letting go early makes a shorter hop (keyboard only; taps are always full jumps). */
  release(cut: boolean) {
    if (cut && this.p.vy < -320) this.p.vy *= 0.55;
  }

  /** hold: slide while the key is down. Otherwise (a swipe) slide for a moment. */
  slideStart(hold: boolean) {
    if (this.phase !== "running" || this.dying > 0) return;
    if (hold) this.slideHold = true;
    else this.p.slideT = 0.6;
  }

  slideEnd() {
    this.slideHold = false;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
  }

  /* ── The loop ─────────────────────────────────────────────────────────── */

  private loop() {
    cancelAnimationFrame(this.raf);
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.step(dt);
      this.draw();
      if (this.phase === "running") this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private get px0() {
    return Math.round(Math.max(48, this.W * 0.16));
  }

  private get speed() {
    const lv = LEVELS[this.level - 1];
    const ramp = Math.min(this.level === 5 ? 170 : 55, (this.score - lv.at) * 0.04);
    return 300 + (this.level - 1) * 48 + ramp;
  }

  private get timeScale() {
    return this.power === "slow" ? 0.62 : 1;
  }

  private resetWorld() {
    this.cam = 0;
    this.score = 0;
    this.pixels = 0;
    this.level = 1;
    this.prevLevel = 1;
    this.levelT = 1;
    this.obs = [];
    this.picks = [];
    this.parts = [];
    this.pops = [];
    this.spawned = 0;
    this.nextX = this.W + 160;
    this.powerIn = rand(1600, 2400);
    this.power = null;
    this.powerLeft = 0;
    this.slides = 0;
    this.dying = 0;
    this.shake = 0;
    this.fired.clear();
    this.jumpBuf = 0;
    this.slideHold = false;
    this.p = this.freshPlayer();
  }

  /** The waiting scene before the first run: a frame, a pixel trail, a hanging component. */
  private decorate() {
    const x = this.px0;
    this.obs.push({ k: "box", x: x + 220, y: GROUND - 30, w: 28, h: 30, t: 0, ph: 0 });
    this.obs.push({ k: "bar", x: x + 470, y: 0, w: 80, h: 0, t: 0, ph: 0 });
    for (let i = 0; i < 5; i++) this.picks.push({ x: x + 120 + i * 22, y: GROUND - 40 - Math.sin((i / 4) * Math.PI) * 40, k: "px", ph: i });
  }

  private step(dt: number) {
    this.t += dt;
    if (this.wipe) {
      this.wipe.t += dt;
      if (this.wipe.mode === "reveal" && this.wipe.t >= this.wipe.dur) this.wipe = null;
    }
    this.stepParts(dt);

    if (this.dying > 0) {
      this.dying -= dt;
      if (this.dying <= 0) {
        this.phase = "over";
        this.ev.over({ score: Math.floor(this.score), pixels: this.pixels, level: this.level });
      }
      return;
    }
    if (this.phase !== "running") return;
    if (this.hold > 0) {
      this.hold -= dt;
      this.emitHud();
      return;
    }

    const k = this.timeScale;
    const v = this.speed * k;
    const mult = this.power === "double" ? 2 : 1;
    const p = this.p;

    this.cam += v * dt;
    this.score += ((v / k) * dt * mult) / 8;
    this.levelT = Math.min(1, this.levelT + dt / 0.9);
    if (this.shake > 0) this.shake -= dt;

    // power-up clock
    if (this.power) {
      this.powerLeft -= dt;
      if (this.powerLeft <= 0) {
        this.power = null;
        p.shield = false;
      }
    }

    // obstacles that move on their own
    for (const o of this.obs) {
      o.t += dt * k;
      if (o.k === "chip") o.y = GROUND - o.h - 37 - 37 * Math.sin(o.t * 2.1 + o.ph);
      if (o.k === "plat" && o.moving) o.y = GROUND - 60 - 32 * Math.sin(o.t * 1.6 + o.ph);
      if (o.k === "slider" && o.x - this.cam < this.W * 0.78) o.x -= 120 * dt * k;
      if (o.k === "fall") {
        if (!o.drop && o.x - (this.cam + this.px0) < this.speed * 0.62) {
          o.drop = true;
          o.vy = 0;
        }
        if (o.drop && !o.landed) {
          o.vy = (o.vy ?? 0) + 2400 * dt * k;
          o.y += o.vy * dt * k;
          if (o.y + o.h >= GROUND) {
            o.y = GROUND - o.h;
            o.landed = true;
            this.shake = 0.14;
            this.burst(o.x + o.w / 2, GROUND - 2, 6, INK, 120, true);
            this.ev.sound("land");
          }
        }
      }
      if (o.k === "plat" && o.vt !== undefined && !o.gone) {
        o.vt -= dt;
        if (o.vt <= 0) {
          o.gone = true;
          this.burst(o.x + o.w / 2, o.y + 4, 10, INK, 140, true);
          if (p.onPlat === o) {
            p.onPlat = null;
            p.ground = false;
          }
        }
      }
    }

    this.stepPlayer(dt, v);
    if (this.dying > 0) return;

    // spawn ahead, forget what is behind
    while (this.nextX < this.cam + this.W + 80) this.spawnNext();
    this.obs = this.obs.filter((o) => o.x + o.w > this.cam - 60);
    this.picks = this.picks.filter((pk) => pk.x > this.cam - 60);

    // level up
    let lv = 1;
    for (let i = 0; i < LEVELS.length; i++) if (this.score >= LEVELS[i].at) lv = i + 1;
    if (lv > this.level) {
      this.prevLevel = this.level;
      this.level = lv;
      this.levelT = this.reduced ? 1 : 0;
      this.ev.level(lv);
      this.ev.sound("level");
    }

    this.check("grid-master", this.level >= 2);
    this.check("perfectionist", this.level >= 5);
    this.check("senior", this.score >= 5000);
    this.emitHud();
  }

  private stepPlayer(dt: number, v: number) {
    const p = this.p;
    const wx = this.cam + this.px0;
    const prevY = p.y;

    p.inv = Math.max(0, p.inv - dt);
    p.coyote = Math.max(0, p.coyote - dt);
    p.blink -= dt;
    if (p.blink < -0.12) p.blink = rand(2, 5);
    if (p.ground) p.run += (v * dt) / 34;
    if (this.jumpBuf > 0) {
      this.jumpBuf -= dt;
      if (this.tryJump()) this.jumpBuf = 0;
    }

    // gravity; holding down in the air drops faster
    if (!p.ground) {
      p.vy += G * dt * (this.slideHold ? 2.6 : 1);
      p.y += p.vy * dt;
    }

    // standing: does the floor (or the platform) still hold us?
    if (p.ground) {
      if (p.onPlat) {
        const o = p.onPlat;
        if (o.gone || wx + 22 < o.x || wx + 2 > o.x + o.w) {
          p.onPlat = null;
          p.ground = false;
          p.coyote = 0.08;
          if (p.jumps === 0) p.jumps = 1;
        } else p.y = o.y;
      } else if (!this.floorAt(wx)) {
        p.ground = false;
        p.coyote = 0.09;
        if (p.jumps === 0) p.jumps = 1;
      }
    }

    // landing
    if (!p.ground && p.vy >= 0) {
      for (const o of this.obs) {
        if (o.k !== "plat" || o.gone) continue;
        if (wx + 20 > o.x && wx + 4 < o.x + o.w && prevY <= o.y + 2 && p.y >= o.y) {
          this.land(o.y);
          p.onPlat = o;
          if (o.vanish && o.vt === undefined) o.vt = 0.45;
          break;
        }
      }
      if (!p.ground && prevY <= GROUND + 0.5 && p.y >= GROUND && this.floorAt(wx)) this.land(GROUND);
    }

    // slide: on the ground while held (or for a moment after a swipe)
    if (p.ground && p.slideT > 0) p.slideT -= dt;
    const want = p.ground && (this.slideHold || p.slideT > 0);
    if (want) {
      if (!p.slide && !this.reduced) this.burst(wx + 4, GROUND - 2, 3, INK, 60, true);
      p.slide = true;
    } else if (p.slide) {
      // never stand up into a hanging component: keep sliding until clear
      p.slide = p.ground && this.solidsHit(this.box(false));
    }

    // fell into a missing frame
    if (p.y > GROUND + 4) {
      const wall = this.floorAt(wx); // ran into the far edge
      if (wall || p.y > GROUND + 40) {
        if (p.shield) {
          // the shield throws Pip back up out of the hole
          this.useShield();
          p.y = GROUND - 1;
          p.vy = JUMP * 1.1;
          p.jumps = 1;
          return;
        }
        if (wall || p.y > H + 30) return this.die();
      }
    }

    // hazards
    const hit = this.box(p.slide);
    if (p.inv <= 0 && this.solidsHit(hit)) {
      if (p.shield) this.useShield();
      else return this.die();
    }

    // passing a hanging component while sliding counts toward Auto Layout Expert
    for (const o of this.obs) {
      if (o.k === "bar" && !o.passed && o.x + o.w < wx) {
        o.passed = true;
        if (p.slide) {
          this.slides++;
          this.check("auto-layout", this.slides >= 5);
        }
      }
    }

    // pickups
    const mult = this.power === "double" ? 2 : 1;
    this.picks = this.picks.filter((pk) => {
      const s = pk.k === "px" ? 9 : 22;
      const r = { x: pk.x - s / 2 - 3, y: pk.y - s / 2 - 3, w: s + 6, h: s + 6 };
      if (!overlap(hit, r)) return true;
      if (pk.k === "px") {
        this.pixels++;
        this.score += 10 * mult;
        this.pops.push({ x: pk.x, y: pk.y - 10, t: 0, text: `+${10 * mult}` });
        this.burst(pk.x, pk.y, 6, RED, 150, true);
        this.ev.sound("pixel");
        this.check("first-pixel", this.pixels >= 1);
        this.check("collector", this.pixels >= 50);
      } else {
        this.power = pk.k;
        this.powerLeft = POWER_TIME[pk.k];
        p.shield = pk.k === "shield";
        const label = pk.k === "shield" ? "SHIELD" : pk.k === "double" ? "2× POINTS" : "SLOW-MO";
        this.pops.push({ x: pk.x, y: pk.y - 16, t: 0, text: label });
        this.burst(pk.x, pk.y, 10, INK, 170, true);
        this.ev.sound("power");
      }
      return false;
    });
  }

  private land(y: number) {
    const p = this.p;
    const hard = p.vy > 700;
    p.y = y;
    p.vy = 0;
    p.ground = true;
    p.jumps = 0;
    if (hard && !this.reduced) this.burst(this.cam + this.px0 + 12, y - 1, 4, INK, 70, true);
    if (this.jumpBuf > 0 && this.tryJump()) this.jumpBuf = 0;
  }

  private tryJump() {
    const p = this.p;
    if (p.ground || p.coyote > 0) {
      p.vy = JUMP;
      p.ground = false;
      p.onPlat = null;
      p.coyote = 0;
      p.jumps = 1;
      p.slide = false;
      p.slideT = 0;
      this.ev.sound("jump");
      return true;
    }
    if (p.jumps < 2 && p.y < GROUND + 26) {
      p.vy = JUMP2;
      p.jumps = 2;
      this.burst(this.cam + this.px0 + 12, p.y, 6, INK, 110, true);
      this.ev.sound("double");
      return true;
    }
    return false;
  }

  private useShield() {
    const p = this.p;
    p.shield = false;
    this.power = null;
    this.powerLeft = 0;
    p.inv = 1.1;
    this.shake = 0.18;
    this.burst(this.cam + this.px0 + 12, p.y - 14, 14, RED, 200, true);
    this.ev.sound("shield");
  }

  private die() {
    const p = this.p;
    this.ev.sound("hit");
    this.slideHold = false;
    if (this.reduced) {
      this.dying = 0.01;
      this.wipe = { mode: "cover", t: 1, dur: 1, ox: 0, oy: 0 };
      return;
    }
    // Pip comes apart, pixel by pixel, while the artboard dissolves around him.
    const rows = this.sprite();
    const top = p.y - rows.length * U;
    const left = this.px0 + (p.slide ? -3 : 0);
    rows.forEach((row, ry) =>
      row.split("").forEach((ch, rx) => {
        if (ch === ".") return;
        const x = left + rx * U;
        const y = top + ry * U;
        this.parts.push({
          x,
          y,
          vx: (x - this.px0 - 12) * rand(4, 9) + rand(-40, 40),
          vy: rand(-320, -80),
          life: rand(0.8, 1.2),
          max: 1.2,
          c: COLORS[ch],
          s: U,
          g: 900,
          world: false,
        });
      }),
    );
    this.shake = 0.25;
    this.dying = 1.15;
    this.wipe = { mode: "cover", t: -0.15, dur: 0.95, ox: this.px0 + 12, oy: p.y - 14 };
  }

  private check(id: AchId, cond: boolean) {
    if (!cond || this.fired.has(id) || this.unlocked(id)) return;
    this.fired.add(id);
    this.ev.achievement(id);
  }

  private emitHud() {
    this.ev.hud({
      score: this.score,
      pixels: this.pixels,
      level: this.level,
      speed: this.speed * this.timeScale,
      power: this.power,
      powerLeft: this.power ? this.powerLeft / POWER_TIME[this.power] : 0,
    });
  }

  /* ── Geometry ─────────────────────────────────────────────────────────── */

  /** Pip's hitbox in world units, a little forgiving at the edges. */
  private box(slide: boolean): Rect {
    const x = this.cam + this.px0;
    return slide ? { x: x + 2, y: this.p.y - 13, w: 26, h: 12 } : { x: x + 4, y: this.p.y - 25, w: 16, h: 24 };
  }

  /** Is there floor under either foot? */
  private floorAt(wx: number) {
    const feet = [wx + 6, wx + 18];
    return feet.some((f) => !this.obs.some((o) => o.k === "gap" && f > o.x && f < o.x + o.w));
  }

  private solids(o: Ob): Rect[] {
    switch (o.k) {
      case "box":
      case "fall":
      case "slider":
      case "chip":
        return [{ x: o.x, y: o.y, w: o.w, h: o.h }];
      case "layers":
        return [
          { x: o.x, y: GROUND - 20, w: 66, h: 20 },
          { x: o.x + 10, y: GROUND - 40, w: 46, h: 20 },
          { x: o.x + 20, y: GROUND - 58, w: 26, h: 18 },
        ];
      case "bar":
        return [{ x: o.x, y: 0, w: o.w, h: GROUND - BAR_GAP }];
      default:
        return [];
    }
  }

  private solidsHit(r: Rect) {
    for (const o of this.obs) for (const s of this.solids(o)) if (overlap(r, s)) return true;
    return false;
  }

  /* ── Spawning ─────────────────────────────────────────────────────────── */

  private spawnNext() {
    const v = this.speed;
    const x = this.nextX;
    let kind: Pattern;
    if (this.spawned < OPENING.length) kind = OPENING[this.spawned];
    else {
      const pool = PATTERNS.filter(([, lv]) => lv <= this.level);
      let r = Math.random() * pool.reduce((s, [, , w]) => s + w, 0);
      kind = pool[0][0];
      for (const [k, , w] of pool) {
        r -= w;
        if (r <= 0) {
          kind = k;
          break;
        }
      }
    }
    this.spawned++;
    const w = this.place(kind, x, v);
    const space = v * rand(0.85, 1.3) * (this.level >= 5 ? 0.84 : 1) + 70;

    this.powerIn -= w + space;
    if (this.powerIn <= 0 && this.score > 120) {
      const kinds: PowerKind[] = ["shield", "double", "slow"];
      this.picks.push({ x: x + w + space / 2, y: GROUND - 64, k: kinds[Math.floor(Math.random() * 3)], ph: rand(0, 6) });
      this.powerIn = rand(2200, 3400);
    }
    this.nextX = x + w + space;
  }

  private ob(k: ObKind, x: number, y: number, w: number, h: number, extra: Partial<Ob> = {}) {
    this.obs.push({ k, x, y, w, h, t: 0, ph: rand(0, Math.PI * 2), ...extra });
  }

  /** Red pixels along a jump's arc, centred on cx. */
  private arc(cx: number, v: number, n = 5) {
    const d = 0.62 * v;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      this.picks.push({ x: cx - d / 2 + t * d, y: GROUND - 13 - 4 * 118 * t * (1 - t), k: "px", ph: i });
    }
  }

  private row(x: number, y: number, n: number, gap = 22) {
    for (let i = 0; i < n; i++) this.picks.push({ x: x + i * gap, y, k: "px", ph: i });
  }

  private place(kind: Pattern, x: number, v: number): number {
    const chance = (p: number) => Math.random() < p;
    switch (kind) {
      case "box": {
        const w = Math.round(rand(22, 34));
        const h = Math.round(rand(22, 38));
        this.ob("box", x, GROUND - h, w, h);
        if (chance(0.55)) this.arc(x + w / 2, v);
        return w;
      }
      case "tall": {
        const h = Math.round(rand(46, 60));
        this.ob("box", x, GROUND - h, 24, h);
        if (chance(0.4)) this.arc(x + 12, v);
        return 24;
      }
      case "gap": {
        const w = Math.round(rand(56, Math.min(150, 0.36 * v + 50)));
        this.ob("gap", x, GROUND, w, H - GROUND);
        if (chance(0.6)) this.arc(x + w / 2, v);
        return w;
      }
      case "bar": {
        const w = Math.round(rand(56, 96));
        this.ob("bar", x, 0, w, GROUND - BAR_GAP);
        if (chance(0.6)) this.row(x + 10, GROUND - 7, Math.max(2, Math.floor(w / 24)));
        return w;
      }
      case "twin": {
        const off = Math.round(v * 0.62);
        this.ob("box", x, GROUND - 28, 26, 28);
        this.ob("box", x + off, GROUND - 34, 26, 34);
        return off + 26;
      }
      case "layers": {
        this.ob("layers", x, GROUND - 58, 66, 58);
        if (chance(0.5)) this.arc(x + 33, v, 6);
        return 66;
      }
      case "chip": {
        this.ob("chip", x, GROUND - 40, 46, 20);
        return 46;
      }
      case "boxbar": {
        const off = Math.round(v * 0.68);
        this.ob("box", x, GROUND - 26, 26, 26);
        this.ob("bar", x + off, 0, 70, GROUND - BAR_GAP);
        return off + 70;
      }
      case "vanish": {
        const w = Math.round(v * 1.15);
        this.ob("gap", x, GROUND, w, H - GROUND);
        const px = x + w / 2 - 36;
        this.ob("plat", px, GROUND - 58, 72, 8, { vanish: true });
        this.row(px + 14, GROUND - 74, 3);
        return w;
      }
      case "fall": {
        this.ob("fall", x, 8, 50, 34);
        return 50;
      }
      case "rain": {
        this.ob("box", x + 60, GROUND - 24, 24, 24);
        for (let i = 0; i < 7; i++) this.picks.push({ x: x + i * 20 + rand(-4, 4), y: GROUND - rand(70, 120), k: "px", ph: i });
        return 150;
      }
      case "slider": {
        const lead = 150;
        this.ob("slider", x + lead, GROUND - 26, 30, 26);
        return lead + 30;
      }
      case "moving": {
        const w = Math.round(v * 1.2);
        this.ob("gap", x, GROUND, w, H - GROUND);
        this.ob("plat", x + w / 2 - 40, GROUND - 60, 80, 8, { moving: true });
        return w;
      }
      case "gapbar": {
        const g = Math.round(rand(60, 90));
        const off = g + Math.round(v * 0.78);
        this.ob("gap", x, GROUND, g, H - GROUND);
        this.ob("bar", x + off, 0, 64, GROUND - BAR_GAP);
        return off + 64;
      }
      case "fallgap": {
        const g = 70;
        const off = g + Math.round(v * 0.66);
        this.ob("gap", x, GROUND, g, H - GROUND);
        this.ob("fall", x + off, 8, 50, 34);
        return off + 50;
      }
    }
  }

  /* ── Particles ────────────────────────────────────────────────────────── */

  private burst(x: number, y: number, n: number, c: string, sp: number, world: boolean) {
    if (this.reduced) return;
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(0.4, 1) * sp;
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rand(0.3, 0.6), max: 0.6, c, s: rand(2, 4), g: 600, world });
    }
  }

  private stepParts(dt: number) {
    for (const q of this.parts) {
      q.vy += q.g * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.life -= dt;
    }
    this.parts = this.parts.filter((q) => q.life > 0);
    for (const pop of this.pops) pop.t += dt;
    this.pops = this.pops.filter((pop) => pop.t < 0.8);
  }

  /* ── Drawing ──────────────────────────────────────────────────────────── */

  private draw() {
    const c = this.ctx;
    const k = this.scale * this.dpr;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.fillStyle = CREAM;
    c.fillRect(0, 0, this.W, H);

    c.save();
    if (this.shake > 0 && !this.reduced) c.translate(rand(-2, 2), rand(-2, 2));

    // background: the new level slides in from the right over the old one
    if (this.levelT < 1) {
      this.drawBg(this.prevLevel);
      const edge = this.W * (1 - easeOut(this.levelT));
      c.save();
      c.beginPath();
      c.rect(edge, 0, this.W - edge, H);
      c.clip();
      c.fillStyle = CREAM;
      c.fillRect(edge, 0, this.W - edge, H);
      this.drawBg(this.level);
      c.restore();
      c.fillStyle = RED;
      c.fillRect(Math.round(edge), 0, 2, GROUND);
    } else this.drawBg(this.level);

    this.drawGround();
    for (const o of this.obs) this.drawOb(o);
    for (const pk of this.picks) this.drawPick(pk);
    if (this.dying <= 0 && this.phase !== "over") this.drawPlayer();

    for (const q of this.parts) {
      if (!q.world) continue;
      c.globalAlpha = clamp(q.life / q.max);
      c.fillStyle = q.c;
      c.fillRect(q.x - this.cam - q.s / 2, q.y - q.s / 2, q.s, q.s);
    }
    c.globalAlpha = 1;

    c.font = `500 10px ${this.font}`;
    c.textAlign = "center";
    for (const pop of this.pops) {
      c.globalAlpha = clamp(1 - pop.t / 0.8);
      c.fillStyle = RED;
      c.fillText(pop.text, pop.x - this.cam, pop.y - pop.t * 30);
    }
    c.globalAlpha = 1;
    c.restore();

    this.drawWipe();

    // Pip's own pixels fly above the dissolve
    for (const q of this.parts) {
      if (q.world) continue;
      c.globalAlpha = clamp(q.life / q.max);
      c.fillStyle = q.c;
      c.fillRect(q.x, q.y, q.s, q.s);
    }
    c.globalAlpha = 1;
  }

  /** Calls fn for each repeating background element visible at parallax f. */
  private each(f: number, spacing: number, fn: (sx: number, i: number) => void) {
    const base = this.cam * f;
    const first = Math.floor(base / spacing) - 1;
    const last = first + Math.ceil(this.W / spacing) + 2;
    for (let i = first; i <= last; i++) fn(i * spacing - base, i);
  }

  private drawBg(level: number) {
    const c = this.ctx;
    const W = this.W;
    c.lineWidth = 1;
    if (level === 1) {
      // Wireframe World: a layout grid and placeholder frames
      c.strokeStyle = "rgba(28,27,26,0.07)";
      c.beginPath();
      const off = -((this.cam * 0.25) % 30);
      for (let x = off; x < W; x += 30) {
        c.moveTo(Math.round(x) + 0.5, 0);
        c.lineTo(Math.round(x) + 0.5, GROUND);
      }
      for (let y = 8; y < GROUND; y += 30) {
        c.moveTo(0, y + 0.5);
        c.lineTo(W, y + 0.5);
      }
      c.stroke();
      c.strokeStyle = "rgba(28,27,26,0.16)";
      this.each(0.25, 300, (sx, i) => {
        if (hash(i) < 0.3) return;
        const w = 70 + hash(i + 1) * 60;
        const h = 40 + hash(i + 2) * 40;
        const y = 24 + hash(i + 3) * 90;
        const x = sx + hash(i + 4) * 120;
        c.strokeRect(Math.round(x) + 0.5, Math.round(y) + 0.5, w, h);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + w, y + h);
        c.moveTo(x + w, y);
        c.lineTo(x, y + h);
        c.stroke();
      });
    } else if (level === 2) {
      // Component Chaos: a dot grid and stray components
      c.fillStyle = "rgba(28,27,26,0.16)";
      const off = -((this.cam * 0.3) % 24);
      for (let x = off; x < W; x += 24) for (let y = 12; y < GROUND; y += 24) c.fillRect(x, y, 1.5, 1.5);
      this.each(0.35, 220, (sx, i) => {
        if (hash(i) < 0.25) return;
        const x = Math.round(sx + hash(i + 1) * 100);
        const y = Math.round(20 + hash(i + 2) * 120);
        const w = 56 + Math.round(hash(i + 3) * 40);
        c.strokeStyle = "rgba(28,27,26,0.2)";
        c.strokeRect(x + 0.5, y + 0.5, w, 20);
        c.fillStyle = hash(i + 4) > 0.6 ? "rgba(227,53,41,0.45)" : "rgba(28,27,26,0.25)";
        c.fillRect(x + 6, y + 7, 7, 7);
        c.fillStyle = "rgba(28,27,26,0.18)";
        c.fillRect(x + 18, y + 9, w - 26, 3);
      });
    } else if (level === 3) {
      // Pixel Panic: scattered pixels at two depths
      this.each(0.15, 36, (sx, i) => {
        if (hash(i) < 0.4) return;
        const s = 3 + Math.round(hash(i + 1) * 4);
        c.fillStyle = hash(i + 5) > 0.86 ? "rgba(227,53,41,0.45)" : "rgba(28,27,26,0.12)";
        c.fillRect(Math.round(sx), Math.round(12 + hash(i + 2) * (GROUND - 40)), s, s);
      });
      this.each(0.45, 80, (sx, i) => {
        if (hash(i + 30) < 0.5) return;
        const s = 8 + Math.round(hash(i + 31) * 6);
        c.fillStyle = "rgba(28,27,26,0.09)";
        c.fillRect(Math.round(sx), Math.round(20 + hash(i + 32) * (GROUND - 70)), s, s);
      });
    } else if (level === 4) {
      // Prototype Gone Wrong: artboards wired together with prototype links
      c.font = `9px ${this.font}`;
      c.textAlign = "left";
      this.each(0.2, 250, (sx, i) => {
        const x = Math.round(sx);
        const y = Math.round(36 + hash(i) * 40);
        c.strokeStyle = "rgba(28,27,26,0.2)";
        c.strokeRect(x + 0.5, y + 0.5, 150, 100);
        c.fillStyle = "rgba(28,27,26,0.4)";
        c.fillText(`Frame ${400 + (((i % 100) + 100) % 100)}`, x, y - 5);
        // link to the next frame
        const ny = Math.round(36 + hash(i + 1) * 40) + 50;
        c.strokeStyle = "rgba(227,53,41,0.5)";
        c.setLineDash([3, 3]);
        c.beginPath();
        c.moveTo(x + 150, y + 50);
        c.lineTo(x + 200, y + 50);
        c.lineTo(x + 200, ny);
        c.lineTo(x + 246, ny);
        c.stroke();
        c.setLineDash([]);
        c.beginPath();
        c.moveTo(x + 241, ny - 4);
        c.lineTo(x + 246, ny);
        c.lineTo(x + 241, ny + 4);
        c.stroke();
      });
    } else {
      // Pixel Perfect: a fine grid, rulers, and guides that follow Pip
      c.strokeStyle = "rgba(28,27,26,0.045)";
      c.beginPath();
      const off = -((this.cam * 0.5) % 10);
      for (let x = off; x < W; x += 10) {
        c.moveTo(Math.round(x) + 0.5, 0);
        c.lineTo(Math.round(x) + 0.5, GROUND);
      }
      for (let y = 0; y < GROUND; y += 10) {
        c.moveTo(0, y + 0.5);
        c.lineTo(W, y + 0.5);
      }
      c.stroke();
      c.fillStyle = "rgba(28,27,26,0.4)";
      for (let x = off; x < W; x += 10) {
        const big = Math.round((x + this.cam * 0.5) / 10) % 5 === 0;
        c.fillRect(Math.round(x), 0, 1, big ? 8 : 4);
      }
      if (this.phase !== "over" && this.dying <= 0) {
        c.strokeStyle = "rgba(227,53,41,0.4)";
        c.setLineDash([4, 4]);
        c.beginPath();
        const gx = this.px0 + 12;
        const gy = Math.round(this.p.y - 13);
        c.moveTo(gx + 0.5, 0);
        c.lineTo(gx + 0.5, GROUND);
        c.moveTo(0, gy + 0.5);
        c.lineTo(W, gy + 0.5);
        c.stroke();
        c.setLineDash([]);
      }
    }
  }

  private drawGround() {
    const c = this.ctx;
    const W = this.W;
    const gaps = this.obs
      .filter((o) => o.k === "gap")
      .map((o) => [o.x - this.cam, o.x - this.cam + o.w])
      .sort((a, b) => a[0] - b[0]);
    const inGap = (x: number) => gaps.some(([a, b]) => x > a && x < b);

    c.fillStyle = INK;
    let x = 0;
    for (const [a, b] of gaps) {
      if (b < 0 || a > W) continue;
      if (a > x) c.fillRect(x, GROUND, a - x, 2);
      x = Math.max(x, b);
    }
    if (x < W) c.fillRect(x, GROUND, W - x, 2);

    // a ruler under the floor shows the speed
    c.fillStyle = "rgba(28,27,26,0.32)";
    const off = -(this.cam % 20);
    for (let tx = off; tx < W; tx += 20) {
      if (inGap(tx)) continue;
      const big = Math.round((tx + this.cam) / 20) % 5 === 0;
      c.fillRect(Math.round(tx), GROUND + 6, 1, big ? 8 : 3);
    }

    // missing frames: a dashed outline where the floor should be
    c.strokeStyle = RED;
    c.lineWidth = 1.5;
    c.setLineDash([4, 4]);
    for (const [a, b] of gaps) {
      if (b < 0 || a > W) continue;
      c.strokeRect(Math.round(a) + 3, GROUND + 3, b - a - 6, H);
    }
    c.setLineDash([]);
  }

  private drawOb(o: Ob) {
    const c = this.ctx;
    const x = Math.round(o.x - this.cam);
    if (x > this.W + 40 || x + o.w < -40) return;
    const y = Math.round(o.y);
    c.lineWidth = 2;
    switch (o.k) {
      case "box": {
        // a wireframe placeholder: outline and cross
        c.strokeStyle = INK;
        c.strokeRect(x + 1, y + 1, o.w - 2, o.h - 2);
        c.lineWidth = 1;
        c.strokeStyle = "rgba(28,27,26,0.4)";
        c.beginPath();
        c.moveTo(x + 2, y + 2);
        c.lineTo(x + o.w - 2, y + o.h - 2);
        c.moveTo(x + o.w - 2, y + 2);
        c.lineTo(x + 2, y + o.h - 2);
        c.stroke();
        break;
      }
      case "layers": {
        // three stacked layers, each with its ghost offset behind
        const tiers: [number, number, number, number][] = [
          [0, GROUND - 20, 66, 20],
          [10, GROUND - 40, 46, 20],
          [20, GROUND - 58, 26, 18],
        ];
        c.lineWidth = 1;
        c.setLineDash([3, 3]);
        c.strokeStyle = "rgba(28,27,26,0.35)";
        for (const [dx, ty, w, h] of tiers) c.strokeRect(x + dx + 4.5, ty - 3.5, w, h);
        c.setLineDash([]);
        tiers.forEach(([dx, ty, w, h], i) => {
          c.fillStyle = i === 1 ? CREAM : INK;
          c.fillRect(x + dx, ty, w, h);
          if (i === 1) {
            c.lineWidth = 2;
            c.strokeStyle = INK;
            c.strokeRect(x + dx + 1, ty + 1, w - 2, h - 2);
          }
        });
        c.fillStyle = RED;
        c.fillRect(x + 29, GROUND - 52, 8, 8);
        break;
      }
      case "bar": {
        // a component hanging from the top of the artboard: slide under it
        const bottom = GROUND - BAR_GAP;
        c.strokeStyle = "rgba(28,27,26,0.35)";
        c.lineWidth = 1;
        c.setLineDash([3, 4]);
        c.beginPath();
        c.moveTo(x + o.w / 2 + 0.5, 0);
        c.lineTo(x + o.w / 2 + 0.5, bottom - 24);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = INK;
        c.fillRect(x, bottom - 24, o.w, 24);
        c.fillStyle = RED;
        c.fillRect(x + 8, bottom - 16, 8, 8);
        c.fillStyle = CREAM;
        c.fillRect(x + 22, bottom - 14, o.w - 32, 3);
        c.fillRect(x + 22, bottom - 9, (o.w - 32) * 0.6, 2);
        break;
      }
      case "chip": {
        // a button that will not sit still; its track is drawn so the timing is fair
        c.strokeStyle = "rgba(28,27,26,0.22)";
        c.lineWidth = 1;
        c.setLineDash([2, 3]);
        c.beginPath();
        c.moveTo(x + o.w / 2 + 0.5, GROUND - 94);
        c.lineTo(x + o.w / 2 + 0.5, GROUND);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = CREAM;
        c.fillRect(x, y, o.w, o.h);
        c.lineWidth = 2;
        c.strokeStyle = INK;
        c.strokeRect(x + 1, y + 1, o.w - 2, o.h - 2);
        c.fillStyle = RED;
        c.fillRect(x + 6, y + 6, 8, 8);
        c.fillStyle = INK;
        c.fillRect(x + 18, y + 9, o.w - 25, 2);
        break;
      }
      case "fall": {
        // a modal that drops in; its landing spot is marked from the start
        if (!o.landed) {
          c.strokeStyle = RED;
          c.lineWidth = 1;
          c.setLineDash([3, 3]);
          c.strokeRect(x + 0.5, GROUND - o.h + 0.5, o.w - 1, o.h - 1);
          c.setLineDash([]);
        }
        const wob = !o.drop && !this.reduced && o.x - (this.cam + this.px0) < this.speed * 0.95 ? Math.sin(this.t * 40) * 1 : 0;
        c.fillStyle = CREAM;
        c.fillRect(x + wob, y, o.w, o.h);
        c.lineWidth = 2;
        c.strokeStyle = INK;
        c.strokeRect(x + wob + 1, y + 1, o.w - 2, o.h - 2);
        c.fillStyle = INK;
        c.fillRect(x + wob, y, o.w, 7);
        c.fillStyle = RED;
        c.fillRect(x + wob + o.w - 7, y + 2, 3, 3);
        c.fillStyle = "rgba(28,27,26,0.5)";
        c.fillRect(x + wob + 6, y + 14, o.w - 12, 2);
        c.fillRect(x + wob + 6, y + 20, (o.w - 12) * 0.6, 2);
        break;
      }
      case "slider": {
        // a frame mid-transition, sliding toward you
        c.fillStyle = "rgba(28,27,26,0.25)";
        for (let i = 0; i < 3; i++) c.fillRect(x + o.w + 4 + i * 7, y + 6 + i * 6, 4 - i, 2);
        c.fillStyle = INK;
        c.fillRect(x, y, o.w, o.h);
        c.fillStyle = CREAM;
        [
          [3, 0],
          [2, 1],
          [1, 2],
          [2, 3],
          [3, 4],
        ].forEach(([px, py]) => c.fillRect(x + 9 + px * 3, y + 6 + py * 3, 3, 3));
        break;
      }
      case "plat": {
        if (o.gone) break;
        if (o.moving) {
          c.strokeStyle = "rgba(28,27,26,0.22)";
          c.lineWidth = 1;
          c.setLineDash([2, 3]);
          c.beginPath();
          c.moveTo(x + o.w / 2 + 0.5, GROUND - 96);
          c.lineTo(x + o.w / 2 + 0.5, GROUND - 26);
          c.stroke();
          c.setLineDash([]);
        }
        const warn = o.vt !== undefined;
        if (warn && Math.floor(this.t * 16) % 2 === 0) {
          c.strokeStyle = INK;
          c.lineWidth = 1;
          c.setLineDash([3, 2]);
          c.strokeRect(x + 0.5, y + 0.5, o.w - 1, o.h - 1);
          c.setLineDash([]);
        } else {
          c.fillStyle = INK;
          c.fillRect(x, y, o.w, o.h);
          if (o.vanish) {
            c.fillStyle = CREAM;
            for (let i = 6; i < o.w - 4; i += 8) c.fillRect(x + i, y + 3, 3, 2);
          }
        }
        break;
      }
    }
  }

  private drawPick(pk: Pick) {
    const c = this.ctx;
    const bob = this.reduced ? 0 : Math.sin(this.t * 3 + pk.ph) * 2;
    const x = Math.round(pk.x - this.cam);
    const y = Math.round(pk.y + bob);
    if (x < -30 || x > this.W + 30) return;
    if (pk.k === "px") {
      c.fillStyle = RED;
      c.fillRect(x - 4, y - 4, 9, 9);
      return;
    }
    // a power-up: a red-outlined tile with an ink icon
    c.fillStyle = CREAM;
    c.fillRect(x - 11, y - 11, 22, 22);
    c.strokeStyle = RED;
    c.lineWidth = 2;
    c.strokeRect(x - 10, y - 10, 20, 20);
    c.fillStyle = INK;
    ICONS[pk.k].forEach((row, ry) =>
      row.split("").forEach((ch, rx) => {
        if (ch === "k") c.fillRect(x - 7 + rx * 3, y - 7 + ry * 3, 3, 3);
      }),
    );
  }

  private sprite(): string[] {
    const p = this.p;
    if (p.slide) return SLIDE;
    const body = p.blink < 0 ? BODY_BLINK : BODY;
    if (!p.ground) return [...body, ...(p.vy < 0 ? LEGS_UP : LEGS_DOWN)];
    if (this.phase !== "running") return [...body, ...LEGS[1]];
    return [...body, ...LEGS[RUN_CYCLE[Math.floor(p.run) % 4]]];
  }

  private drawSprite(rows: string[], x: number, y: number) {
    const c = this.ctx;
    rows.forEach((row, ry) =>
      row.split("").forEach((ch, rx) => {
        if (ch === ".") return;
        c.fillStyle = COLORS[ch];
        c.fillRect(x + rx * U, y + ry * U, U, U);
      }),
    );
  }

  private drawPlayer() {
    const p = this.p;
    const c = this.ctx;
    if (p.inv > 0 && Math.floor(this.t * 18) % 2 === 0) return;
    const rows = this.sprite();
    const x = this.px0 + (p.slide ? -3 : 0);
    const y = Math.round(p.y - rows.length * U);
    this.drawSprite(rows, x, y);
    // the bandana's tail flutters while running
    if (!p.slide) {
      const f = this.phase === "running" ? Math.floor(p.run * 1.5) % 2 : 0;
      c.fillStyle = RED;
      c.fillRect(x - U, y + 4 * U, U, U);
      c.fillRect(x - 2 * U, y + (4 + f) * U, U, U);
    }
    // shield: a selection box with handles, like a selected layer
    if (p.shield) {
      const fading = this.powerLeft < 2 && Math.floor(this.t * 8) % 2 === 0;
      if (!fading) {
        const bx = x - 6;
        const by = y - 6;
        const bw = (p.slide ? 30 : 24) + 12;
        const bh = rows.length * U + 10;
        c.strokeStyle = RED;
        c.lineWidth = 1;
        c.strokeRect(bx + 0.5, by + 0.5, bw, bh);
        for (const [hx, hy] of [
          [bx, by],
          [bx + bw, by],
          [bx, by + bh],
          [bx + bw, by + bh],
        ]) {
          c.fillStyle = CREAM;
          c.fillRect(hx - 2, hy - 2, 5, 5);
          c.strokeRect(hx - 2 + 0.5, hy - 2 + 0.5, 4, 4);
        }
      }
    }
  }

  /** Square tiles that grow over the artboard (cover) or shrink away from it (reveal). */
  private drawWipe() {
    const w = this.wipe;
    if (!w) return;
    const c = this.ctx;
    const S = 20;
    const cols = Math.ceil(this.W / S);
    const rows = Math.ceil(H / S);
    const far = Math.hypot(Math.max(w.ox, this.W - w.ox), Math.max(w.oy, H - w.oy)) || 1;
    const prog = w.t / w.dur;
    for (let ty = 0; ty < rows; ty++) {
      for (let tx = 0; tx < cols; tx++) {
        const cx = tx * S + S / 2;
        const cy = ty * S + S / 2;
        const r = hash(tx * 31 + ty * 17);
        const d = (Math.hypot(cx - w.ox, cy - w.oy) / far) * 0.62 + r * 0.14;
        let k = clamp((prog - d) / 0.24);
        if (w.mode === "reveal") k = 1 - k;
        if (k <= 0) continue;
        const s = S * easeOut(k);
        c.fillStyle = k < 1 && r > 0.92 ? RED : CREAM;
        c.fillRect(cx - s / 2, cy - s / 2, s + 0.5, s + 0.5);
      }
    }
  }
}
