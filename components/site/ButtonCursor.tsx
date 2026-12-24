"use client";

import { useEffect } from "react";
import "./ButtonCursor.css";

/*
 * The cursor over a button. Everywhere else it is the square pixel set in
 * PixelCursor (a real CSS cursor). Over a button or button-style CTA the square
 * breaks into small pixels that step out into a pixel arrow, its tip exactly on
 * the click point. While it rests there a light runs up the arrow from tail to
 * tip. A press packs the arrow into its tip; release lets it spring out again.
 * Leaving folds the pixels back into the square. Mouse and trackpad only.
 */

// Buttons and links drawn as buttons only: not text links, pictures or cards.
const TARGETS = [
  "button:not(:disabled)",
  'input:is([type="button"], [type="submit"], [type="reset"]):not(:disabled)',
  '[role="button"]',
  "a.pxb", // every PxButton link
  "a.mailfab", // the floating mail button
  "a.collab__mail", // the outlined "write to me" button in the CTA panel
  ".cf__chip", // the project-type chips in the contact form
].join(", ");

// Buttons that are red under the pointer (the menu's pixel grid, the mail
// envelope, and "Let's work together", which fills red on hover):
// the arrow and its running light turn white over them.
const RED_BUTTONS = '.pxbtn:not([data-phase="open"]), a.mailfab, .collab .pxb';

/** The arrow on a 5 x 5 grid, listed from tail to tip: [column, row]. */
const ARROW = [
  [0, 4],
  [1, 3],
  [2, 2],
  [3, 1],
  [1, 0],
  [4, 3],
  [2, 0],
  [4, 2],
  [3, 0],
  [4, 1],
  [4, 0],
];
const UNIT = 4; // px per grid cell
const CLOSE_MS = 200; // matches the CSS

export function ButtonCursor() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const root = document.documentElement;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const el = document.createElement("div");
    el.className = "bc";
    el.setAttribute("aria-hidden", "true");
    ARROW.forEach(([col, row]) => {
      const i = el.appendChild(document.createElement("i"));
      // Offsets from the tip (column 4, row 0), which sits on the click point.
      i.style.setProperty("--x", `${(col - 4) * UNIT}px`);
      i.style.setProperty("--y", `${row * UNIT}px`);
      // Distance travelled towards the tip, for the order of the running light.
      i.style.setProperty("--k", String(col + (4 - row)));
    });
    document.body.appendChild(el);

    let x = -1;
    let y = -1;
    let on = false;
    let closing = 0;
    let settle = 0;

    const close = (now = false) => {
      on = false;
      el.classList.remove("is-on", "is-down", "is-white");
      window.clearTimeout(closing);
      const done = () => {
        root.classList.remove("px-button");
        el.classList.remove("is-live");
      };
      if (now || calm) done();
      else closing = window.setTimeout(done, CLOSE_MS);
    };

    const check = () => {
      if (x < 0) return;
      const button = document.elementFromPoint(x, y)?.closest(TARGETS);
      if (!button) {
        if (on) close();
        return;
      }
      window.clearTimeout(closing);
      // A modal dialog is drawn above the whole page, so the arrow has to live inside it.
      const host = button.closest("dialog[open]") ?? document.body;
      if (el.parentElement !== host) host.appendChild(el);
      el.classList.add("is-live");
      if (!el.classList.contains("is-on")) void el.offsetWidth; // unfold from the square
      el.classList.add("is-on");
      el.classList.toggle("is-white", button.matches(RED_BUTTONS));
      root.classList.add("px-button");
      on = true;
    };

    const move = () => {
      // Written straight away, not on a frame, so the pointer never trails.
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return onLeave();
      x = e.clientX;
      y = e.clientY;
      move();
      check();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && on) el.classList.add("is-down");
    };
    // A click can change what is under a still pointer (a menu, a drawer, a new page).
    const later = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(check, 350);
    };
    const onUp = () => {
      el.classList.remove("is-down");
      later();
    };
    const onLeave = () => {
      x = -1;
      y = -1;
      close(true);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("keyup", later);
    window.addEventListener("scroll", check, { passive: true, capture: true });
    window.addEventListener("blur", onLeave);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      window.clearTimeout(closing);
      window.clearTimeout(settle);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("keyup", later);
      window.removeEventListener("scroll", check, true);
      window.removeEventListener("blur", onLeave);
      root.removeEventListener("pointerleave", onLeave);
      root.classList.remove("px-button");
      el.remove();
    };
  }, []);

  return null;
}
