"use client";
import { useEffect, useRef } from "react";

// Hero flourish: the brand kicker letters scatter in and gather into place
// once on load. Progressive enhancement — the text is server-rendered in its
// final position (visible with no JS, correct for screen readers via the
// wrapper aria-label), and the Web Animations API only runs the one-shot
// gather on mount. No-ops under prefers-reduced-motion. It animates small text
// well above the LCP hero image/heading, so it never delays the main paint.
export default function AssembleText({ text, className }) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || typeof window === "undefined") return;
    if (!("animate" in Element.prototype)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const letters = root.querySelectorAll(".assemble-letter");
    letters.forEach((el, i) => {
      const dir = i % 2 ? 1 : -1;
      const dx = dir * (16 + (i % 4) * 12);
      const dy = -22 + (i % 3) * 16;
      const rot = dir * (6 + (i % 5) * 3);
      el.animate(
        [
          { opacity: 0, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(.6)` },
          { opacity: 1, transform: "none" },
        ],
        { duration: 540, delay: 120 + i * 45, easing: "cubic-bezier(.2,.8,.25,1)", fill: "both" }
      );
    });
  }, []);

  const chars = Array.from(text);
  const cls = ["assemble", className].filter(Boolean).join(" ");
  return (
    <span ref={ref} className={cls} aria-label={text}>
      {chars.map((ch, i) => (
        <span key={i} className="assemble-letter" aria-hidden="true">{ch}</span>
      ))}
    </span>
  );
}
