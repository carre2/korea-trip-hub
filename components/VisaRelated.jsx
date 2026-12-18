// Internal-link module shown on every visa country page. Visa country pages
// previously only linked UP to the hub and OUT to planning pages — never to each
// other — so link equity never flowed between nationality guides. This links each
// page to the highest-traffic sibling guides (indonesia, china, philippines,
// vietnam, …), concentrating internal equity on the pages that already convert
// (the visa-required "money" pages) — a deliberate rich-get-richer boost to lift
// their ranking. Labels are locale-keyed in data/visa-related-ui.json (kept out of
// messages/*.json, same as bloom-ui.json, so the verify-i18n gate is untouched).
// Country names/flags/verdict notes come from visaHubItems(locale), already localized.
// Reuses the hub's .vcg-hub-* styles — no new CSS.
import { visaHubItems } from "../lib/visa";
import ui from "../data/visa-related-ui.json";

// Curated "popular" set — the top nationality guides by search traffic (GSC).
// Order = priority; the current country is dropped and the first six remain.
const POPULAR = ["indonesia", "china", "philippines", "vietnam", "thailand", "malaysia", "india"];

export default function VisaRelated({ locale, country }) {
  const t = ui[locale] || ui.en;
  const byCode = Object.fromEntries(visaHubItems(locale).map((c) => [c.code, c]));
  const picks = POPULAR
    .filter((code) => code !== country)
    .map((code) => byCode[code])
    .filter(Boolean)
    .slice(0, 6);
  if (picks.length < 2) return null;

  return (
    <section className="gv-sec vcg-hub vcg-related" aria-label={t.title}>
      <h2>{t.title}</h2>
      {t.sub && <p className="gv-lead">{t.sub}</p>}
      <div className="vcg-hub-grid">
        {picks.map((c) => (
          <a key={c.code} className="vcg-hub-card" href={`/${locale}/visa/${c.code}/`}>
            <span className="vcg-hub-flag">{c.flag}</span>
            <span className="vcg-hub-txt">
              <b>{c.name}</b>
              <em>{c.note}</em>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
