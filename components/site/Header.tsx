"use client";

import { useEffect, useState } from "react";
import { nav } from "@/content/profile";
import { Km } from "./Km";

/** Logo + hamburger. The menu is a full-screen list of anchors. */
export function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("locked", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.classList.remove("locked");
    };
  }, [open]);

  return (
    <>
      <header className="head">
        <Km />
        <button className="burger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          <span />
          <span />
          <span />
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </header>
      <nav id="menu" className={open ? "menu open" : "menu"} aria-label="Sections" aria-hidden={!open}>
        <ol>
          {nav.map((n, i) => (
            <li key={n.id}>
              <a href={`/#${n.id}`} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
                {n.title}
                <small>{String(i + 1).padStart(2, "0")}</small>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
