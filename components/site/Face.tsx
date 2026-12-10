"use client";

import { useEffect, useState } from "react";

/**
 * The animated 😂 (Google Noto emoji). The file is large (about 600 KB), so it
 * is requested only after the page has finished loading and the browser is idle,
 * never while the page is still loading. The pop-in and bob are in
 * app/globals.css (.face) and start when the phrase reaches the middle of the
 * screen; until the file arrives the emoji's box is reserved and empty, and the
 * plain 😂 character is the alt text.
 */
const WEBP = "https://fonts.gstatic.com/s/e/notoemoji/latest/1f602/512.webp";
const GIF = "https://fonts.gstatic.com/s/e/notoemoji/latest/1f602/512.gif";

export function Face() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const go = () => {
      // Idle first, then a short wait, so it never competes with the page's own work.
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const start = () => !cancelled && setReady(true);
      if (idle) idle(start, { timeout: 4000 });
      else setTimeout(start, 2000);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", go);
    };
  }, []);

  return (
    <picture className="face">
      {ready && (
        <>
          <source srcSet={WEBP} type="image/webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={GIF} alt="😂" width="32" height="32" decoding="async" />
        </>
      )}
    </picture>
  );
}
