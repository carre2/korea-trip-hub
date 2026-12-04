"use client";

// Loads adsbygoogle.js with region-aware consent (Option B):
//   • EEA / UK / Switzerland (and any region we can't identify): the script is NEVER
//     requested until the visitor accepts advertising cookies — no ad request, no cookie.
//   • Everywhere else: ads are served by default (Consent Mode granted automatically),
//     unless the visitor explicitly opted out via the footer's cookie settings.
// Region comes from Cloudflare's /cdn-cgi/trace (see lib/consent.mjs). Site ownership
// does not depend on this script (meta google-adsense-account + ads.txt).
import { useEffect, useState } from "react";
import Script from "next/script";
import { adsShouldLoad, consentRequired, detectCountry, cachedCountry, applyConsentMode } from "../lib/consent.mjs";

export default function AdSenseLoader({ client }) {
  const [load, setLoad] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const apply = (country) => {
      if (cancelled) return;
      const should = adsShouldLoad(country);
      // In a no-opt-in region we serve by default, so grant Consent Mode first.
      if (should && !consentRequired(country)) applyConsentMode(true);
      setLoad(should);
    };
    const cc = cachedCountry();
    if (cc !== null) apply(cc);           // instant if we already know the region
    detectCountry().then(apply);          // otherwise decide once trace resolves
    const onChange = () => apply(cachedCountry() || "");
    window.addEventListener("kth-consent-change", onChange);
    return () => {
      cancelled = true;
      window.removeEventListener("kth-consent-change", onChange);
    };
  }, []);

  if (!load) return null;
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
