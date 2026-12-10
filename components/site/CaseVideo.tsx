"use client";

import { useEffect, useRef } from "react";

/**
 * A muted, looping clip with no controls. Nothing is downloaded until it is
 * about to scroll into view; it plays only while visible, and for people who
 * ask for reduced motion it stays on its poster frame. Width and height are
 * the file's own, so the box is reserved up front and nothing shifts.
 */
export function CaseVideo({
  src,
  poster,
  width,
  height,
  label,
  className = "case__video",
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Start slightly before it is on screen, pause once it has left.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) void v.play().catch(() => {});
        else v.pause();
      },
      { rootMargin: "200px 0px", threshold: 0.01 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      width={width}
      height={height}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-label={label}
    />
  );
}
