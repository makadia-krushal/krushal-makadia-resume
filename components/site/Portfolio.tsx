"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { assets, type AssetKey } from "@/content/assets";

/*
 * Portfolio page pieces that need the browser.
 *
 * PortfolioIndex: the wall list at the top of the page, every project on one
 * line with a dotted pixel leader to its discipline. Each line jumps to its
 * room. With a mouse, pointing at a line shows that project's picture beside
 * the pointer; it steps in like a pixel mask and follows with a little lag.
 */

export type IndexItem = { id: string; name: string; discipline?: string; image?: AssetKey };

const pad = (n: number) => String(n).padStart(2, "0");

export function PortfolioIndex({ items }: { items: IndexItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const peek = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const raf = useRef(0);

  // The preview eases toward the pointer, so it trails a touch behind it.
  useEffect(() => {
    if (!active) return;
    const tick = () => {
      const el = peek.current;
      if (!el) return;
      pos.current.x += (target.current.x - pos.current.x) * 0.2;
      pos.current.y += (target.current.y - pos.current.y) * 0.2;
      el.style.transform = `translate3d(${pos.current.x.toFixed(1)}px, ${pos.current.y.toFixed(1)}px, 0)`;
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [active]);

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    target.current = { x: e.clientX + 28, y: e.clientY - 90 };
  };
  const enter = (e: React.PointerEvent, it: IndexItem) => {
    if (e.pointerType !== "mouse" || !it.image) return;
    // Start where the pointer is, so the picture does not fly in from a corner.
    if (!active) pos.current = { x: e.clientX + 28, y: e.clientY - 90 };
    target.current = { x: e.clientX + 28, y: e.clientY - 90 };
    setActive(it.id);
  };

  return (
    <>
      <ol className="pfi" onPointerMove={move} onPointerLeave={() => setActive(null)}>
        {items.map((it, i) => (
          <li key={it.id} style={{ "--i": i } as CSSProperties}>
            <a
              href={`#${it.id}`}
              onPointerEnter={(e) => enter(e, it)}
              onPointerLeave={() => setActive(null)}
            >
              <span className="pfi__no">{pad(i + 1)}</span>
              <span className="pfi__name">{it.name}</span>
              <span className="pfi__dots" aria-hidden="true" />
              <span className="pfi__tag">{it.discipline ?? "On request"}</span>
            </a>
          </li>
        ))}
      </ol>
      {/* The pointer preview (decorative; the rooms below carry the pictures). */}
      <div ref={peek} className={`pfi__peek${active ? " is-on" : ""}`} aria-hidden="true">
        {items.map(
          (it) =>
            it.image && (
              <div key={it.id} className={`pfi__shot${active === it.id ? " is-on" : ""}`}>
                <Image src={assets[it.image].src} alt="" width={360} height={225} sizes="280px" />
              </div>
            ),
        )}
      </div>
    </>
  );
}
