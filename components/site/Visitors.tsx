"use client";

import { useEffect, useState } from "react";
import { SocialIcon } from "./SocialIcon";

/*
 * The visitor count at the end of the footer's links: a pixel eye that blinks,
 * and Umami's total from app/api/visitors/route.ts. Until the number arrives,
 * or if there is none, nothing is drawn.
 */

/** One request per page load, shared by every mount (and React's dev double mount). */
let request: Promise<number | null> | null = null;

async function load(): Promise<number | null> {
  try {
    const res = await fetch("/api/visitors");
    if (!res.ok) return null;
    const { count } = (await res.json()) as { count: unknown };
    return typeof count === "number" && Number.isFinite(count) && count >= 1 ? count : null;
  } catch {
    return null; // offline or blocked: the footer simply goes without it
  }
}

export function Visitors() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let on = true;
    request ??= load();
    void request.then((n) => on && setCount(n));
    return () => {
      on = false;
    };
  }, []);

  if (count === null) return null;
  return (
    <p className="visitors">
      <span className="visitors__eye" aria-hidden="true">
        <span className="visitors__strip">
          <SocialIcon name="eye" />
          <SocialIcon name="eyeShut" />
        </span>
      </span>
      <span>
        <b>{count.toLocaleString("en-US")}</b> {count === 1 ? "visitor" : "visitors"}
      </span>
    </p>
  );
}
