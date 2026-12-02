"use client";

// Loads adsbygoogle.js only after the visitor accepts advertising cookies. Until then the
// script is never requested, so AdSense makes no ad request and sets no cookie. Google
// documents deferring the script this way: support.google.com/adsense/answer/7670312
// Site ownership does not depend on it (meta google-adsense-account + ads.txt).
import { useEffect, useState } from "react";
import Script from "next/script";
import { adsAllowed } from "../lib/consent.mjs";

export default function AdSenseLoader({ client }) {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const read = () => setAllowed(adsAllowed());
    read();
    window.addEventListener("kth-consent-change", read);
    return () => window.removeEventListener("kth-consent-change", read);
  }, []);

  if (!allowed) return null;
  // Auto ads placements and formats are controlled in the AdSense account.
  return (
    <Script
      id="adsense"
      strategy="afterInteractive"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
      crossOrigin="anonymous"
    />
  );
}
