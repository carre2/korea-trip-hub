"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Site-wide scroll reveal. Mounted once in the locale layout; re-scans on route
// change. Progressive enhancement only: the pre-hidden state (.reveal-item) is
// added by JS here, so no-JS visitors and crawlers always get fully visible
// markup. Above/near-fold blocks are never hidden (protects LCP, avoids flash),
// and we animate transform/opacity only (no layout props → no CLS). Honors
// prefers-reduced-motion by doing nothing at all.
const SELECTOR = [
  ".gv-sec", ".art-tldr", ".actcard", ".bloom-chart",
  ".journey-start", ".journey-discover", ".journey-food",
  ".journey-more", ".journey-help", ".journey-planner",
  "[data-reveal]",
].join(",");

export default function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let io;
    const raf = requestAnimationFrame(() => {
      const vh = window.innerHeight || 800;
      const targets = Array.from(document.querySelectorAll(SELECTOR)).filter((el) => {
        if (el.dataset.revealDone) return false;
        // Only pre-hide what is comfortably below the fold.
        return el.getBoundingClientRect().top > vh * 0.85;
      });
      if (!targets.length) return;

      io = new IntersectionObserver((entries, obs) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("reveal-in");
          e.target.dataset.revealDone = "1";
          obs.unobserve(e.target);
        }
      }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });

      for (const el of targets) {
        el.classList.add("reveal-item");
        io.observe(el);
      }
    });

    return () => {
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
    };
  }, [pathname]);

  return null;
}
