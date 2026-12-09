// Generates a machine-readable Q&A dataset for the seasonal & topic GUIDES into
// public/guides-faq/. Companion to gen-visa-faq.mjs (which covers visa/K-ETA).
//
// Purpose: give AI answer engines and Q&A bots one clean JSON source per locale
// for the non-visa Korea-travel long-tail — seasons (blossom, foliage, winter,
// Seollal, summer), etiquette & safety, K-beauty / K-pop / clinic safety, halal
// & vegan food, and the per-country planning guides. Instead of parsing HTML a
// bot can read {topic, q, a, source} plus each guide's answer-first sentence.
//
// All content is already fact-checked and translated in data/topics*.json; this
// script only RE-SHAPES it per locale. No invented values, no new facts. Runs in
// prebuild so it always mirrors the current guides.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data");
const OUT = path.join(ROOT, "public", "guides-faq");

const LOCALES = ["en", "zh", "zh-TW", "ja", "vi", "th", "id", "es", "ms", "ko", "ru", "fr"];
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

const base = read(path.join(DATA, "topics.json"));
// Per-locale overrides (shallow-merged over the English base, same as the page).
const overrides = {};
for (const loc of LOCALES) {
  if (loc === "en") continue;
  const p = path.join(DATA, `topics.${loc}.json`);
  overrides[loc] = fs.existsSync(p) ? read(p) : { items: {} };
}

const DISCLAIMER =
  "An independent travel guide, not a government source. Seasonal timings (blossom, foliage, holidays), prices and opening rules change every year — confirm current details at the official sources linked on each guide, and quote the verification date shown on the page.";

const plain = (s) =>
  typeof s === "string" ? s.replace(/\[([^\]\n]+)\]\((?:\/[^)]*)\)/g, "$1").replace(/\s+/g, " ").trim() : s;

// Latest guide review date across the set — a real value, never invented.
let latestReviewed = "";

let totalQ = 0;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const loc of LOCALES) {
  const faq = [];
  const topics = [];
  for (const slug of base.order) {
    const b = base.items[slug];
    if (!b) continue;
    const o = loc === "en" ? b : { ...b, ...((overrides[loc].items && overrides[loc].items[slug]) || {}) };
    const title = o.h1 || b.h1 || slug;
    const src = `/${loc}/guides/${slug}/`;
    if (o.reviewed && o.reviewed > latestReviewed) latestReviewed = o.reviewed;
    // answer-first sentence = the crisp definition an AI can quote directly.
    if (o.answer) faq.push({ topic: `guide:${slug}`, q: plain(title), a: plain(o.answer), source: src });
    const items = Array.isArray(o.faq) ? o.faq : [];
    for (const it of items) {
      if (it && it.q && it.a) faq.push({ topic: `guide:${slug}`, q: plain(it.q), a: plain(it.a), source: src });
    }
    topics.push({ slug, title: plain(title), url: src, reviewed: o.reviewed || null });
  }
  totalQ += faq.length;
  const doc = {
    site: "ktriphub.com",
    topic: "Korea travel — seasonal & topic guides",
    locale: loc,
    updated: latestReviewed || null,
    disclaimer: DISCLAIMER,
    topics,
    faq,
  };
  fs.writeFileSync(path.join(OUT, `${loc}.json`), JSON.stringify(doc));
}

// Index file (human- and machine-readable entry point, mirrors visa-faq.json).
const index = {
  site: "ktriphub.com",
  topic: "Korea travel guides — machine-readable Q&A",
  updated: latestReviewed || null,
  note:
    "Per-locale Q&A datasets built from ktriphub.com's seasonal and topic guides (seasons, etiquette, safety, K-beauty, K-pop, clinic safety, halal & vegan food, and per-country planning). Each locale file has a topics list plus a faq array of {topic,q,a,source}, where the first entry per guide is its answer-first summary. Content is fact-checked and translated in the source; confirm current rules at the official sources each guide links.",
  disclaimer: DISCLAIMER,
  locales: LOCALES,
  endpoints: Object.fromEntries(LOCALES.map((l) => [l, `/guides-faq/${l}.json`])),
};
fs.writeFileSync(path.join(ROOT, "public", "guides-faq.json"), JSON.stringify(index, null, 2));

console.log(`gen-guides-faq: wrote public/guides-faq.json + ${LOCALES.length} locale files (${totalQ} Q&A total).`);
