// Site-wide slim footer (server component). Rendered on every locale page via the
// locale layout, so the legal / trust links and the affiliate disclosure are reachable
// from anywhere — not just the home page.
import { getMessages, locales, localeNames } from "../lib/i18n";
import { legalSlugs, legalFor } from "../lib/legal";
import ShareTools from './ShareTools';
import CookieSettingsButton from './CookieSettingsButton';
import shareLabels from '../data/share-ui.json';

export default function SiteFooter({ locale }) {
  const m = getMessages(locale);
  const f = m.footer || {};
  const nav = f.legalNav || {};
  const L = legalFor(locale);
  return (
    <footer className="sitefoot">
      <div className="wrap sitefoot-in">
        <details className="sitefoot-share"><summary>{(shareLabels[locale] || shareLabels.en).heading}</summary><ShareTools locale={locale} /></details>
        <div className="sitefoot-brand">
          <span className="mark">◆</span> Korea<b>Trip</b>Hub
        </div>
        {/* Crawlable language links (real <a href>, not just the JS switcher) so every
            crawler — Baidu especially, which largely ignores hreflang — can discover and
            reach each language home. Additive; canonical/hreflang are unchanged. */}
        <nav className="sitefoot-langs" aria-label={m.experience.language}>
          {locales.map((code) =>
            code === locale ? (
              <strong key={code} aria-current="true">{localeNames[code]}</strong>
            ) : (
              <a key={code} href={`/${code}/`} hrefLang={code}>{localeNames[code]}</a>
            )
          )}
        </nav>
        <nav className="sitefoot-links" aria-label={f.legalNavLabel || "Legal"}>
          {legalSlugs().map((s) => (
            <a key={s} href={`/${locale}/legal/${s}/`}>
              {nav[s] || (L.pages[s] && L.pages[s].title) || s}
            </a>
          ))}
          <CookieSettingsButton label={m.consent?.settings || "Cookie settings"} />
        </nav>
        <p className="sitefoot-family">
          <a href={`/${locale}/guides/`}>🍁 {m.guides?.title || "Korea travel guides"} →</a>
          {"  ·  "}
          <a href="https://kpophub.kr/en/calendar/" rel="noopener">
            🎤 {m.nav?.kculture || "K-Culture"} — kpophub.kr →
          </a>
        </p>
        <p className="sitefoot-aff">
          {f.affiliateLine || "Some links are affiliate links — we may earn a commission at no extra cost to you."}
        </p>
        <p className="sitefoot-rights">
          {f.rights || "© 2026 Korea Trip Hub — an independent travel guide."}
        </p>
      </div>
    </footer>
  );
}
