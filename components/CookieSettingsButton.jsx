"use client";

// Reopens the consent banner so a visitor can change or withdraw their choice.
export default function CookieSettingsButton({ label }) {
  return (
    <button type="button" className="sitefoot-cookie" onClick={() => window.dispatchEvent(new Event("kth-consent-open"))}>
      {label}
    </button>
  );
}
