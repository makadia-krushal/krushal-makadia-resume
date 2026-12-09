"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type SyntheticEvent } from "react";
import { collab } from "@/content/contact";
import { ContactForm, CopyEmail } from "./ContactForm";
import { PxButton, type PxSize } from "./PxButton";
import "./ContactDrawer.css";

/*
 * The contact drawer: the Contact page's form, opened over any page from the
 * collaboration CTA (CollabCta.tsx), so a visitor can write without leaving.
 *
 * It is a native modal <dialog> (showModal): the rest of the page is inert,
 * focus stays inside, Escape closes it, and closing returns focus to the
 * button that opened it. A click on the dimmed page closes it too.
 *
 * Opening and closing use the site's pixel language: the panel is built from
 * a grid of pixels that grow in as ink (a few flash red) in a sweep from the
 * page's edge and turn to paper, then the note fades up on it; closing runs
 * it back the other way. With reduced motion it simply appears and goes.
 *
 * The form is mounted the first time the drawer opens and then stays mounted
 * while it is closed, so anything typed survives an accidental close (and a
 * move to another page of the site). Reopening a drawer with a note in it
 * says so. Only one drawer is on a page; it is opened through openContact().
 */

const OPEN_EVENT = "contact:open";
const DRAWER_ID = "contact-drawer";
/** How long the pixel curtain takes to close the panel (matches the CSS). */
const CLOSE_MS = 700;

/** Pixel curtain size: columns × rows over the panel. */
const COLS = 10;
const ROWS = 18;

/** A fixed 0..1 value per cell, so the pattern is the same on every render. */
const jitter = (x: number, y: number) => {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

/** Opens the drawer; focus goes back to `from` when it closes. */
export function openContact(from?: HTMLElement | null) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: from ?? null }));
}

/**
 * The CTA's button: a real link to the Contact page (so it works without
 * script, and opens the page in a new tab with a modifier key), which opens
 * the drawer instead on an ordinary click.
 */
export function OpenContactButton({ children, className, size = "l" }: { children: string; className?: string; size?: PxSize }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openContact(e.currentTarget);
  };
  return (
    <PxButton
      className={className}
      size={size}
      href="/contact"
      icon="arrow-right"
      onClick={onClick}
      aria={{ "aria-haspopup": "dialog", "aria-controls": DRAWER_ID }}
    >
      {children}
    </PxButton>
  );
}

/** Does the form hold anything the visitor typed or picked? */
const hasNote = (root: HTMLElement | null) =>
  !!root &&
  Array.from(root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(".cf input, .cf textarea")).some((el) =>
    el instanceof HTMLInputElement && el.type === "checkbox" ? el.checked : el.name !== "website" && el.value.trim() !== "",
  );

export function ContactDrawer() {
  const t = collab.drawer;
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const timer = useRef(0);
  // The form mounts on the first open and then stays (it keeps the note).
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<"closed" | "open" | "closing">("closed");
  const [kept, setKept] = useState(false);

  const open = useCallback((from: HTMLElement | null) => {
    const d = dialog.current;
    if (!d) return;
    window.clearTimeout(timer.current);
    returnTo.current = from ?? (document.activeElement as HTMLElement | null);
    setKept(hasNote(d));
    setMounted(true);
    if (!d.open) d.showModal();
    document.body.classList.add("locked");
    setState("open");
    // Focus the title, so it is announced and Tab leads into the form.
    requestAnimationFrame(() => title.current?.focus({ preventScroll: true }));
  }, []);

  const close = useCallback(() => {
    const d = dialog.current;
    if (!d || !d.open) return;
    setState("closing");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        d.close();
        document.body.classList.remove("locked");
        setState("closed");
        const back = returnTo.current;
        if (back && document.contains(back)) back.focus({ preventScroll: true });
      },
      still ? 0 : CLOSE_MS,
    );
  }, []);

  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent<HTMLElement | null>).detail);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.clearTimeout(timer.current);
      document.body.classList.remove("locked");
    };
  }, [open]);

  // Escape: run the closing animation instead of vanishing at once.
  const onCancel = (e: SyntheticEvent<HTMLDialogElement>) => {
    e.preventDefault();
    close();
  };
  // A click on the dimmed page (the dialog itself, outside the panel) closes it.
  const onBackdrop = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) close();
  };

  const cells = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const r = jitter(x, y);
      // In: a sweep from the page's edge (the panel's left); out: back to it.
      const d = Math.round(x * 20 + r * 100);
      const out = Math.round((COLS - 1 - x) * 20 + r * 100);
      cells.push(
        <i
          key={`${x}-${y}`}
          className={r > 0.9 ? "is-red" : undefined}
          style={{ "--d": `${d}ms`, "--o": `${out}ms` } as CSSProperties}
        />,
      );
    }
  }

  return (
    <dialog
      ref={dialog}
      id={DRAWER_ID}
      className={`cdr is-${state}`}
      aria-labelledby="cdr-title"
      onCancel={onCancel}
      onClick={onBackdrop}
    >
      <div className="cdr__panel">
        {/* The pixels the panel is built from (decorative). */}
        <span className="cdr__px" style={{ "--cols": COLS, "--rows": ROWS } as CSSProperties} aria-hidden="true">
          {cells}
        </span>

        <div className="cdr__inner">
          <header className="cdr__head">
            <p className="cdr__label">
              <i className="cdr__dot" aria-hidden="true" />
              {t.label}
            </p>
            <PxButton size="s" icon="close" className="cdr__close" onClick={close}>
              {t.close}
            </PxButton>
          </header>

          <div className="cdr__scroll">
            <h2 id="cdr-title" ref={title} tabIndex={-1} className="display cdr__title">
              {t.title}
            </h2>
            {kept && <p className="cdr__kept">{t.kept}</p>}

            {mounted && <ContactForm />}

            <footer className="cdr__foot">
              <span className="cdr__direct">{t.direct}</span>
              <CopyEmail />
            </footer>
          </div>
        </div>
      </div>
    </dialog>
  );
}
