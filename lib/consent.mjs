// Visitor consent, stored in localStorage as "granted" | "denied".
// Analytics and advertising are separate keys: before 2026-11-30 the banner only asked
// about analytics, so an old "granted" there must never count as consent to ad cookies.
export const ANALYTICS_KEY = "kth_consent";
export const ADS_KEY = "kth_ads_consent";

export function adsAllowed() {
  try {
    return localStorage.getItem(ADS_KEY) === "granted";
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
