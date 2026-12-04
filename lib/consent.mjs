// Visitor consent, stored in localStorage as "granted" | "denied".
// Analytics and advertising are separate keys: before 2026-11-30 the banner only asked
// about analytics, so an old "granted" there must never count as consent to ad cookies.
export const ANALYTICS_KEY = "kth_consent";
export const ADS_KEY = "kth_ads_consent";

// Regions (ISO-3166 alpha-2) that legally require prior opt-in before setting
// advertising/analytics cookies: the EEA, the UK and Switzerland. Visitors elsewhere
// are served ads by default (opt-out or no regime) — standard publisher practice —
// unless they explicitly opt out via the footer's cookie settings.
export const CONSENT_REQUIRED = new Set([
  // EU-27
  "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV",
  "LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE",
  // EEA non-EU
  "IS","LI","NO",
  // UK + Switzerland
  "GB","CH",
]);

const COUNTRY_KEY = "kth_country";

export function adsAllowed() {
  try {
    return localStorage.getItem(ADS_KEY) === "granted";
  } catch {
    return false;
  }
}

// The visitor explicitly chose "Reject" — honored in every region.
export function adsDenied() {
  try {
    return localStorage.getItem(ADS_KEY) === "denied";
  } catch {
    return false;
  }
}

// True once the visitor has answered the banner that covers both purposes.
export function hasAnswered() {
  try {
    return !!localStorage.getItem(ANALYTICS_KEY) && !!localStorage.getItem(ADS_KEY);
  } catch {
    return false;
  }
}

export function saveConsent(granted) {
  const value = granted ? "granted" : "denied";
  try {
    localStorage.setItem(ANALYTICS_KEY, value);
    localStorage.setItem(ADS_KEY, value);
  } catch {}
}

// Country already detected this session (sessionStorage), or null if not yet known.
export function cachedCountry() {
  try {
    return sessionStorage.getItem(COUNTRY_KEY);
  } catch {
    return null;
  }
}

// Detect the visitor's country via Cloudflare's zero-setup trace endpoint, served on
// every Cloudflare-proxied request (returns a line "loc=XX"). Cached per session.
// Returns "" when detection fails (e.g. local dev) — callers treat "" as safe-default.
export async function detectCountry() {
  const cached = cachedCountry();
  if (cached !== null) return cached;
  try {
    const res = await fetch("/cdn-cgi/trace", { cache: "no-store" });
    const txt = await res.text();
    const m = txt.match(/^loc=([A-Z]{2})/m);
    const cc = m ? m[1] : "";
    try { sessionStorage.setItem(COUNTRY_KEY, cc); } catch {}
    return cc;
  } catch {
    return "";
  }
}

// Does this region require explicit opt-in before ads/analytics?
// Unknown country (detection failed) is treated as required — the safe default.
export function consentRequired(country) {
  if (!country) return true;
  return CONSENT_REQUIRED.has(country);
}

// Final decision for whether the AdSense script should load for this visitor.
//   • consent-required region (or unknown): only after an explicit "Accept".
//   • elsewhere: serve by default, unless the visitor explicitly opted out.
export function adsShouldLoad(country) {
  if (consentRequired(country)) return adsAllowed();
  return !adsDenied();
}

// Push Google Consent Mode v2 signals (all four) in one call. No-op without gtag.
export function applyConsentMode(granted) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  const v = granted ? "granted" : "denied";
  window.gtag("consent", "update", {
    ad_storage: v,
    ad_user_data: v,
    ad_personalization: v,
    analytics_storage: v,
  });
}
