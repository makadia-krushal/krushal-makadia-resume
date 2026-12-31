"use client";

import { useEffect, useState } from "react";
import { SocialIcon } from "./SocialIcon";

/*
 * The visitor count at the end of the footer's links: a pixel eye that blinks,
 * and the total from app/api/visitors/route.ts. A browser is counted once (it
 * remembers that in localStorage); after that it only reads the total. Until
 * the number arrives, or if there is none, nothing is drawn.
 */

const KEY = "km:visited";

/** One request per page load, shared by every mount (and React's dev double mount). */
let request: Promise<number | null> | null = null;

const storage = {
  has: () => {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch {
      return false; // storage blocked: the server still counts one visit a day
    }
  },
  set: () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
  },
};

async function load(): Promise<number | null> {
  try {
    const known = storage.has();
    const res = await fetch("/api/visitors", { method: known ? "GET" : "POST" });
    if (!res.ok) return null;
    const { count } = (await res.json()) as { count: unknown };
    if (typeof count !== "number" || !Number.isFinite(count) || count < 1) return null;
    if (!known) storage.set();
    return count;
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
