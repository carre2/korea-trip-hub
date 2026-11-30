"use client";

// Cookie-consent banner. One choice covers analytics (Google Consent Mode v2, denied by
// default in the layout) and advertising (AdSenseLoader loads nothing until granted).
// The footer's cookie-settings button reopens it. No third-party CMP script.
import { useEffect, useState } from "react";
import { adsAllowed, hasAnswered, saveConsent } from "../lib/consent.mjs";

export default function ConsentBanner({ t = {}, privacyHref = "/en/legal/privacy/" }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!hasAnswered()) setShow(true);
    const open = () => setShow(true);
    window.addEventListener("kth-consent-open", open);
    return () => window.removeEventListener("kth-consent-open", open);
  }, []);

  function decide(granted) {
    const adsWereOn = adsAllowed();
    saveConsent(granted);
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: granted ? "granted" : "denied",
      });
    }
    window.dispatchEvent(new Event('kth-consent-change'));
    setShow(false);
    // A running ad script cannot be unloaded, so withdrawing consent needs a fresh page.
    if (adsWereOn && !granted) window.location.reload();
  }

  if (!show) return null;

  return (
    <div className="consent" role="dialog" aria-live="polite" aria-label={t.title || "Cookie consent"}>
      <div className="wrap consent-in">
        <p className="consent-txt">
          <b>{t.title || "We value your privacy"}</b>{" "}
          {t.body || "Only if you accept, we use cookies to measure traffic (Google Analytics) and to show ads (Google AdSense)."}{" "}
          <a href={privacyHref}>{t.manage || "Privacy & Cookies"}</a>
        </p>
        <div className="consent-btns">
          <button type="button" className="consent-b ghost" onClick={() => decide(false)}>
            {t.reject || "Reject"}
          </button>
          <button type="button" className="consent-b ok" onClick={() => decide(true)}>
            {t.accept || "Accept"}
          </button>
        </div>
      </div>
    </div>
  );
}
