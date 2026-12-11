"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { ACHIEVEMENTS, LEVELS, notFound, type AchId } from "@/content/notFound";
import { Engine, type Hud, type Phase, type PowerKind, type Sound } from "./artboard/engine";
import { Music } from "./artboard/music";
import { PxButton } from "./PxButton";
import "./EscapeArtboard.css";

/*
 * The 404 page: "Escape the Artboard", an endless runner on a design canvas.
 *
 * The game itself lives in ./artboard/engine.ts (one <canvas>, no libraries).
 * This component is everything around it: the centred page, the HUD (written
 * straight to the DOM each frame, never through React state), overlays, the
 * achievement toasts, controls for keys / touch / on-screen buttons, optional
 * sound (muted until switched on) and the high score in localStorage.
 *
 * Nothing runs until the visitor presses Escape the Artboard, and Back to Home
 * is always on screen.
 */

const KEY_BEST = "ea:best";
const KEY_ACH = "ea:achievements";
const KEY_SOUND = "ea:sound";
const KEY_MUSIC = "ea:music";

const POWER_NAME: Record<PowerKind, string> = { shield: "Shield", double: "2× points", slow: "Slow-mo" };

/* Short square-wave blips: [frequency, duration, delay, wave] */
const SOUNDS: Record<Sound | "achievement", [number, number, number, OscillatorType][]> = {
  jump: [[520, 0.08, 0, "square"]],
  double: [
    [660, 0.07, 0, "square"],
    [880, 0.08, 0.05, "square"],
  ],
  pixel: [
    [1320, 0.05, 0, "triangle"],
    [1760, 0.07, 0.04, "triangle"],
  ],
  power: [
    [523, 0.07, 0, "square"],
    [659, 0.07, 0.07, "square"],
    [784, 0.12, 0.14, "square"],
  ],
  shield: [[300, 0.14, 0, "sawtooth"]],
  hit: [
    [180, 0.2, 0, "sawtooth"],
    [90, 0.32, 0.08, "sawtooth"],
  ],
  level: [
    [523, 0.09, 0, "triangle"],
    [784, 0.09, 0.09, "triangle"],
    [1047, 0.16, 0.18, "triangle"],
  ],
  land: [[140, 0.05, 0, "triangle"]],
  achievement: [
    [988, 0.09, 0, "triangle"],
    [1319, 0.16, 0.08, "triangle"],
  ],
};

const pad = (n: number, w: number) => String(Math.max(0, Math.floor(n))).padStart(w, "0");
const lv = (n: number) => String(n).padStart(2, "0");

/** localStorage can throw (private mode, blocked storage): the game still works without it. */
const store = {
  get(key: string) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* not saved; nothing else depends on it */
    }
  },
};

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

function PixelIcon({ name }: { name: "pause" | "play" | "sound" | "mute" | "music" | "musicOff" }) {
  const shapes = {
    pause: "M1 1h2v5h-2z M4 1h2v5h-2z",
    play: "M1 0h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1z",
    sound: "M0 2h2v3h-2z M2 1h1v5h-1z M3 0h1v7h-1z M5 2h1v3h-1z",
    mute: "M0 2h2v3h-2z M2 1h1v5h-1z M3 0h1v7h-1z M5 2h1v1h-1z M6 3h1v1h-1z M5 4h1v1h-1z",
    // a note: stem, flag and head
    music: "M3 0h1v5h-1z M4 0h2v1h-2z M5 1h1v1h-1z M1 4h2v3h-2z M3 5h1v1h-1z",
    // the note, smaller, with a cross beside it
    musicOff: "M2 0h1v5h-1z M3 0h1v1h-1z M0 4h2v3h-2z M2 5h1v1h-1z M5 3h1v1h-1z M4 2h1v1h-1z M6 2h1v1h-1z M4 4h1v1h-1z M6 4h1v1h-1z",
  };
  return (
    <svg viewBox="0 0 7 7" width="14" height="14" shapeRendering="crispEdges" aria-hidden="true">
      <path d={shapes[name]} fill="currentColor" />
    </svg>
  );
}

export function EscapeArtboard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);

  // HUD nodes, written directly every frame
  const scoreEl = useRef<HTMLElement>(null);
  const bestEl = useRef<HTMLElement>(null);
  const pixelsEl = useRef<HTMLElement>(null);
  const levelEl = useRef<HTMLElement>(null);
  const speedEl = useRef<HTMLElement>(null);
  const powerEl = useRef<HTMLParagraphElement>(null);
  const hudCache = useRef({ score: -1, pixels: -1, level: -1, speed: "", power: "" });

  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<{ score: number; pixels: number; level: number; record: boolean } | null>(null);
  const [best, setBest] = useState(0);
  const bestRef = useRef(0);
  const [soundOn, setSoundOn] = useState(false);
  const soundRef = useRef(false);
  const audioRef = useRef<AudioContext | null>(null);
  // background music: on by default, starts with a run (a click, so browsers allow it)
  const [musicOn, setMusicOn] = useState(true);
  const musicOnRef = useRef(true);
  const musicRef = useRef<Music | null>(null);
  const [unlocked, setUnlocked] = useState<AchId[]>([]);
  const unlockedRef = useRef<Set<AchId>>(new Set());
  const [toast, setToast] = useState<{ id: AchId; key: number } | null>(null);
  const toastQueue = useRef<AchId[]>([]);
  const toastOn = useRef(false);
  const [banner, setBanner] = useState<{ n: number; key: number } | null>(null);
  const [announce, setAnnounce] = useState("");
  const pointer = useRef<{ id: number; y: number; timer: number; slid: boolean } | null>(null);

  /* ── Sound ── */
  const play = useCallback((s: Sound | "achievement") => {
    const ctx = audioRef.current;
    if (!soundRef.current || !ctx) return;
    const now = ctx.currentTime;
    for (const [f, d, at, type] of SOUNDS[s]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, now + at);
      gain.gain.setValueAtTime(0.0001, now + at);
      gain.gain.exponentialRampToValueAtTime(0.045, now + at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + at + d);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + at);
      osc.stop(now + at + d + 0.02);
    }
  }, []);

  const toggleSound = () => {
    const next = !soundRef.current;
    soundRef.current = next;
    setSoundOn(next);
    store.set(KEY_SOUND, next ? "on" : "off");
    if (next) {
      // created on a click, as browsers require
      try {
        audioRef.current ??= new AudioContext();
        void audioRef.current.resume();
      } catch {
        /* no Web Audio: stay silent */
      }
    }
  };

  /** The shared AudioContext and the music player, created on a click. */
  const ensureAudio = useCallback(() => {
    try {
      audioRef.current ??= new AudioContext();
      void audioRef.current.resume();
      musicRef.current ??= new Music(audioRef.current);
    } catch {
      /* no Web Audio: stay silent */
    }
  }, []);

  const toggleMusic = () => {
    const next = !musicOnRef.current;
    musicOnRef.current = next;
    setMusicOn(next);
    store.set(KEY_MUSIC, next ? "on" : "off");
    if (next) ensureAudio();
  };

  // The music follows the run: plays while running, pauses with it, fades out
  // when the run ends.
  useEffect(() => {
    const music = musicRef.current;
    if (!music) return;
    if (phase === "running" && musicOn) music.play();
    else if (phase === "paused" || (phase === "running" && !musicOn)) music.pause();
    else music.stop(phase === "over" ? 1.8 : 0.6);
  }, [phase, musicOn]);

  /* ── Achievement toasts, one at a time ── */
  const showNextToast = useCallback(() => {
    const id = toastQueue.current.shift();
    toastOn.current = !!id;
    setToast(id ? { id, key: Date.now() } : null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(showNextToast, 3400);
    return () => window.clearTimeout(t);
  }, [toast, showNextToast]);

  useEffect(() => {
    if (!banner) return;
    const t = window.setTimeout(() => setBanner(null), 2300);
    return () => window.clearTimeout(t);
  }, [banner]);

  /* ── The engine ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    // what this visitor has already done
    const savedBest = Number(store.get(KEY_BEST)) || 0;
    bestRef.current = savedBest;
    setBest(savedBest);
    try {
      const saved = JSON.parse(store.get(KEY_ACH) || "[]");
      if (Array.isArray(saved)) {
        const ids = saved.filter((id): id is AchId => ACHIEVEMENTS.some((a) => a.id === id));
        unlockedRef.current = new Set(ids);
        setUnlocked(ids);
      }
    } catch {
      /* ignore a damaged entry */
    }
    if (store.get(KEY_MUSIC) === "off") {
      musicOnRef.current = false;
      setMusicOn(false);
    }
    if (store.get(KEY_SOUND) === "on") {
      soundRef.current = true; // the AudioContext waits for the first click
      setSoundOn(true);
    }
    if (bestEl.current) bestEl.current.textContent = pad(savedBest, 5);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let engine: Engine;
    try {
      engine = new Engine(
        canvas,
        {
          hud: (h: Hud) => {
            const c = hudCache.current;
            const s = Math.floor(h.score);
            if (s !== c.score) {
              c.score = s;
              if (scoreEl.current) scoreEl.current.textContent = pad(s, 5);
              if (s > bestRef.current && bestEl.current) bestEl.current.textContent = pad(s, 5);
            }
            if (h.pixels !== c.pixels && pixelsEl.current) {
              c.pixels = h.pixels;
              pixelsEl.current.textContent = pad(h.pixels, 3);
            }
            if (h.level !== c.level && levelEl.current) {
              c.level = h.level;
              levelEl.current.textContent = `Level ${lv(h.level)} · ${LEVELS[h.level - 1].name}`;
            }
            const sp = `${(h.speed / 300).toFixed(1)}×`;
            if (sp !== c.speed && speedEl.current) {
              c.speed = sp;
              speedEl.current.textContent = sp;
            }
            const el = powerEl.current;
            if (el) {
              const kind = h.power ?? "";
              if (kind !== c.power) {
                c.power = kind;
                el.dataset.kind = kind;
                const name = el.querySelector("span");
                if (name) name.textContent = h.power ? POWER_NAME[h.power] : "";
              }
              el.style.setProperty("--left", String(h.powerLeft));
            }
          },
          level: (n) => {
            setBanner({ n, key: Date.now() });
            setAnnounce(`Level ${lv(n)}: ${LEVELS[n - 1].name}`);
          },
          achievement: (id) => {
            if (unlockedRef.current.has(id)) return;
            unlockedRef.current.add(id);
            const list = [...unlockedRef.current];
            setUnlocked(list);
            store.set(KEY_ACH, JSON.stringify(list));
            const a = ACHIEVEMENTS.find((x) => x.id === id);
            if (a) setAnnounce(`Achievement unlocked: ${a.title}`);
            play("achievement");
            toastQueue.current.push(id);
            if (!toastOn.current) showNextToast();
          },
          over: (r) => {
            const record = r.score > bestRef.current && r.score > 0;
            if (record) {
              bestRef.current = r.score;
              setBest(r.score);
              store.set(KEY_BEST, String(r.score));
            }
            if (bestEl.current) bestEl.current.textContent = pad(bestRef.current, 5);
            if (scoreEl.current) scoreEl.current.textContent = pad(r.score, 5);
            setResult({ ...r, record });
            setPhase("over");
            setAnnounce(`${record ? notFound.record : notFound.over} Score ${r.score}.`);
          },
          sound: play,
        },
        (id) => unlockedRef.current.has(id),
        reduced,
      );
    } catch {
      return; // no canvas support: the page and its links still work
    }
    engineRef.current = engine;
    // development only: lets the engine be inspected from the console
    if (process.env.NODE_ENV !== "production") (window as unknown as { __ea?: Engine }).__ea = engine;

    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      engine.resize(width, height);
    });
    ro.observe(canvas);

    // leaving the tab (or the window) pauses the run
    const away = () => {
      if (engine.phase === "running") {
        engine.pause();
        setPhase("paused");
      }
    };
    const onVis = () => document.hidden && away();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("blur", away);

    return () => {
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("blur", away);
      engine.destroy();
      engineRef.current = null;
      // leaving the page: fade the music out, then close the audio
      const ctx = audioRef.current;
      musicRef.current?.stop(0.5);
      musicRef.current?.dispose();
      musicRef.current = null;
      audioRef.current = null;
      if (ctx) window.setTimeout(() => void ctx.close(), 600);
    };
  }, [play, showNextToast]);

  /* ── Run control ── */
  const start = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    hudCache.current = { score: -1, pixels: -1, level: -1, speed: "", power: "" };
    if (musicOnRef.current) ensureAudio();
    setResult(null);
    setBanner(null);
    engine.start();
    setPhase("running");
    setAnnounce(`Level 01: ${LEVELS[0].name}. Go.`);
    stageRef.current?.focus({ preventScroll: true });
  }, [ensureAudio]);

  const pause = useCallback(() => {
    engineRef.current?.pause();
    if (engineRef.current?.phase === "paused") setPhase("paused");
  }, []);

  const resume = useCallback(() => {
    engineRef.current?.resume();
    setPhase("running");
    stageRef.current?.focus({ preventScroll: true });
  }, []);

  /* ── Keys: only while a run is live, or when the game area has focus ── */
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine || isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      const jumpKey = k === " " || k === "ArrowUp" || k === "w" || k === "W";
      const slideKey = k === "ArrowDown" || k === "s" || k === "S";
      const pauseKey = k === "Escape" || k === "p" || k === "P";
      const inStage = e.target === stageRef.current;

      if (engine.phase === "running") {
        if (jumpKey) {
          e.preventDefault();
          if (!e.repeat) engine.jump();
        } else if (slideKey) {
          e.preventDefault();
          engine.slideStart(true);
        } else if (pauseKey) {
          e.preventDefault();
          pause();
        }
      } else if (engine.phase === "paused") {
        if (pauseKey || (inStage && (k === " " || k === "Enter"))) {
          e.preventDefault();
          resume();
        }
      } else if (inStage && (k === " " || k === "Enter")) {
        e.preventDefault();
        start();
      }
    };
    const up = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine || engine.phase !== "running") return;
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") engine.release(true);
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") engine.slideEnd();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [start, pause, resume]);

  // after a run ends, keyboard focus moves to Play Again
  useEffect(() => {
    if (phase !== "over") return;
    const btn = actionsRef.current?.querySelector<HTMLElement>("[data-again] button");
    btn?.focus({ preventScroll: true });
  }, [phase]);

  /* ── Touch and mouse on the artboard: tap to jump, swipe down to slide ── */
  const onStageDown = (e: RPointerEvent<HTMLDivElement>) => {
    const engine = engineRef.current;
    if (!engine || engine.phase !== "running") return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    stageRef.current?.focus({ preventScroll: true });
    if (e.pointerType === "mouse") {
      engine.jump();
      return;
    }
    // wait a beat to tell a tap from a swipe
    const id = e.pointerId;
    const timer = window.setTimeout(() => {
      if (pointer.current?.id === id && !pointer.current.slid) {
        engine.jump();
        pointer.current.timer = 0;
      }
    }, 70);
    pointer.current = { id, y: e.clientY, timer, slid: false };
  };

  const onStageMove = (e: RPointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId || p.slid) return;
    if (e.clientY - p.y > 18) {
      p.slid = true;
      if (p.timer) window.clearTimeout(p.timer);
      engineRef.current?.slideStart(false);
    }
  };

  const onStageUp = (e: RPointerEvent<HTMLDivElement>) => {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    if (p.timer && !p.slid) {
      window.clearTimeout(p.timer);
      engineRef.current?.jump(); // a quick tap: jump now
    }
    pointer.current = null;
  };

  const achievementRow = (
    <div className="ea__ach">
      <ul aria-hidden="true">
        {ACHIEVEMENTS.map((a) => (
          <li key={a.id} className={unlocked.includes(a.id) ? "on" : ""} title={a.title} />
        ))}
      </ul>
      <span className="mono">
        {unlocked.length}/{ACHIEVEMENTS.length} achievements
      </span>
    </div>
  );

  const current = toast ? ACHIEVEMENTS.find((a) => a.id === toast.id) : null;

  return (
    <div className={`ea__wrap is-${phase}`}>
      <header className="ea__head">
        <p className="ea__label mono">
          <i aria-hidden="true" />
          {notFound.label}
        </p>
        <h1 className="display ea__title">
          {notFound.heading} <em>{notFound.headingAccent}</em>
        </h1>
        <p className="ea__desc">{notFound.description}</p>
      </header>

      <section className="ea__game" aria-label="Escape the Artboard, a mini game">
        {/* The artboard's name tag and the run's numbers */}
        <div className="ea__bar">
          <p className="ea__frame mono">
            <i aria-hidden="true" />
            <span ref={levelEl}>
              Level 01 · {LEVELS[0].name}
            </span>
            <span className="ea__speed" ref={speedEl}>
              1.0×
            </span>
          </p>
          <dl className="ea__stats mono">
            <div>
              <dt>Score</dt>
              <dd ref={scoreEl}>00000</dd>
            </div>
            <div>
              <dt>Best</dt>
              <dd ref={bestEl}>00000</dd>
            </div>
            <div>
              <dt>Pixels</dt>
              <dd ref={pixelsEl}>000</dd>
            </div>
          </dl>
          <div className="ea__tools">
            <button
              type="button"
              className="ea__tool"
              onClick={phase === "paused" ? resume : pause}
              disabled={phase !== "running" && phase !== "paused"}
              aria-label={phase === "paused" ? "Resume" : "Pause"}
            >
              <PixelIcon name={phase === "paused" ? "play" : "pause"} />
            </button>
            <button type="button" className="ea__tool" onClick={toggleMusic} aria-pressed={musicOn} aria-label="Music">
              <PixelIcon name={musicOn ? "music" : "musicOff"} />
            </button>
            <button type="button" className="ea__tool" onClick={toggleSound} aria-pressed={soundOn} aria-label="Sound effects">
              <PixelIcon name={soundOn ? "sound" : "mute"} />
            </button>
          </div>
        </div>

        <div
          ref={stageRef}
          className="ea__stage"
          tabIndex={0}
          aria-label="Game area. Space or up arrow to jump, twice to double jump, down arrow to slide, Escape to pause."
          aria-describedby="ea-keys"
          onPointerDown={onStageDown}
          onPointerMove={onStageMove}
          onPointerUp={onStageUp}
          onPointerCancel={onStageUp}
        >
          <canvas ref={canvasRef} className="ea__canvas" aria-hidden="true" />
          <span className="ea__handle ea__handle--tl" aria-hidden="true" />
          <span className="ea__handle ea__handle--tr" aria-hidden="true" />
          <span className="ea__handle ea__handle--bl" aria-hidden="true" />
          <span className="ea__handle ea__handle--br" aria-hidden="true" />

          <p ref={powerEl} className="ea__power mono" data-kind="" aria-hidden="true">
            <span />
            <i />
          </p>

          {banner && (
            <div key={banner.key} className="ea__banner" aria-hidden="true">
              <span className="mono">Level {lv(banner.n)}</span>
              <strong className="display">{LEVELS[banner.n - 1].name}</strong>
            </div>
          )}

          {current && toast && (
            <div key={toast.key} className="ea__toast" aria-hidden="true">
              <i />
              <div>
                <span className="mono">Achievement unlocked</span>
                <strong>{current.title}</strong>
                <em>{current.line}</em>
              </div>
            </div>
          )}

          {phase === "idle" && (
            <div className="ea__overlay ea__overlay--idle">
              <PxButton size="l" icon="arrow-right" onClick={start}>
                {notFound.start}
              </PxButton>
              {best > 0 && <p className="ea__note mono">Best so far: {pad(best, 5)}</p>}
            </div>
          )}

          {phase === "paused" && (
            <div className="ea__overlay ea__overlay--soft">
              <p className="display ea__big">{notFound.paused}</p>
              <PxButton size="m" icon="arrow-right" onClick={resume}>
                {notFound.resume}
              </PxButton>
              <p className="ea__note mono">Esc to resume</p>
            </div>
          )}

          {phase === "over" && result && (
            <div className="ea__overlay ea__overlay--over">
              <p className={`ea__msg${result.record ? " is-record" : ""}`}>{result.record ? notFound.record : notFound.over}</p>
              <dl className="ea__result mono">
                <div>
                  <dt>Score</dt>
                  <dd>{pad(result.score, 5)}</dd>
                </div>
                <div>
                  <dt>Best</dt>
                  <dd>{pad(best, 5)}</dd>
                </div>
                <div>
                  <dt>Pixels</dt>
                  <dd>{pad(result.pixels, 3)}</dd>
                </div>
                <div>
                  <dt>Level</dt>
                  <dd>{lv(result.level)}</dd>
                </div>
              </dl>
              {achievementRow}
            </div>
          )}
        </div>

        {/* Hints for keys; big buttons for touch screens */}
        <p id="ea-keys" className="ea__keys mono">
          <span className="ea__keys-fine">{notFound.keys}</span>
          <span className="ea__keys-touch">{notFound.touch}</span>
        </p>
        <div className="ea__pad" aria-label="Touch controls">
          <button
            type="button"
            className="ea__padbtn"
            disabled={phase !== "running"}
            onPointerDown={(e) => {
              e.preventDefault();
              engineRef.current?.jump();
            }}
            onClick={(e) => {
              if (e.detail === 0) engineRef.current?.jump(); // keyboard activation
            }}
          >
            Jump
          </button>
          <button
            type="button"
            className="ea__padbtn"
            disabled={phase !== "running"}
            onPointerDown={(e) => {
              e.preventDefault();
              engineRef.current?.slideStart(true);
            }}
            onPointerUp={() => engineRef.current?.slideEnd()}
            onPointerCancel={() => engineRef.current?.slideEnd()}
            onPointerLeave={() => engineRef.current?.slideEnd()}
            onClick={(e) => {
              if (e.detail === 0) engineRef.current?.slideStart(false);
            }}
          >
            Slide
          </button>
        </div>
      </section>

      <div ref={actionsRef} className="ea__actions">
        <PxButton size="l" href="/" icon="arrow-left">
          {notFound.home}
        </PxButton>
        <span data-again="" className="ea__again">
          <PxButton size="m" icon="hammer" onClick={start}>
            {notFound.again}
          </PxButton>
        </span>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
