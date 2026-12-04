// "Halal or vegan? Find somewhere to eat" — a fact-safe dining helper for the
// food page, mirroring FindTopEats. We do NOT store ratings, phone numbers or
// opening hours (volatile, no stable public source = invented data). Instead:
//   • a short list of well-known, long-running venues, each linking to a LIVE
//     Google Maps search (name + area) so the address/hours/status self-correct;
//   • per-region "find more" links to live directories — Google Maps for halal,
//     HappyCow for vegan — plus the official VisitKorea Muslim-friendly guide;
//   • every block is framed "confirm on-site" and cross-links the full guide.
// Venue data: data/halal-vegan.json. UI strings: messages/<locale>.json.findDiet.

import data from "../data/halal-vegan.json";

// Google Maps interface-language param (same mapping as FindTopEats).
const GMAPS_HL = {
  en: "en", ko: "ko", ja: "ja", zh: "zh-CN", "zh-TW": "zh-TW", vi: "vi",
  th: "th", id: "id", es: "es", fr: "fr", ru: "ru", ms: "ms",
};

const VISITKOREA_HALAL = "https://english.visitkorea.or.kr/svc/thingsToDo/subMuslimFriendly.do?menuSn=231";
const HAPPYCOW_KR = "https://www.happycow.net/asia/south_korea/";
const HAPPYCOW_CITY = {
  seoul: "https://www.happycow.net/best-vegan-restaurants/seoul-south-korea",
  busan: "https://www.happycow.net/best-vegan-restaurants/busan-south-korea",
  jeju: "https://www.happycow.net/best-vegan-restaurants/jeju-south-korea",
};

// Representative cuisine-type thumbnails (NOT photos of the specific venues — we
// can't source/verify those). Keyed by the cuisine label so venues of the same
// cuisine share one image; the alt text names the cuisine, not the restaurant.
const CUISINE_IMG = {
  cuisineHalalKorean: "/img/food/samgyetang.jpg",
  cuisineTurkish: "/img/food/cuisine-turkish.jpg",
  cuisineIndianPak: "/img/food/cuisine-indian.jpg",
  cuisineTemple: "/img/food/halal-veg.jpg",
  cuisineKoreanVegan: "/img/food/cuisine-vegan.jpg",
  cuisineVeganCafe: "/img/food/cuisine-vegan.jpg",
  cuisineVeganChain: "/img/food/cuisine-vegan.jpg",
};

const maps = (q, hl) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}&hl=${hl}`;

export default function HalalVeganFinder({ m, locale = "en" }) {
  const t = m?.findDiet;
  if (!t) return null;
  const hl = GMAPS_HL[locale] || "en";
  const food = m.food || {};

  const halalChips = [
    { key: "seoul", label: t.regionSeoul, url: maps("halal restaurant Seoul", hl) },
    { key: "busan", label: t.regionBusan, url: maps("halal restaurant Busan", hl) },
    { key: "jeju", label: t.regionJeju, url: maps("halal restaurant Jeju", hl) },
  ];
  const veganChips = [
    { key: "seoul", label: t.regionSeoul, url: HAPPYCOW_CITY.seoul },
    { key: "busan", label: t.regionBusan, url: HAPPYCOW_CITY.busan },
    { key: "jeju", label: t.regionJeju, url: HAPPYCOW_CITY.jeju },
  ];

  const Block = ({ id, icon, title, note, venues, chips, dirUrl, dirLabel, guideSlug, guideLabel }) => (
    <div className="diet-block" id={id}>
      <h3 className="diet-block-title"><span aria-hidden="true">{icon}</span> {title}</h3>
      <p className="diet-note">⚠ {note}</p>

      <h4 className="diet-sub">{t.picks}</h4>
      <div className="diet-venues">
        {venues.map((v) => {
          const img = CUISINE_IMG[v.cuisine];
          return (
            <a key={v.name} className="diet-venue" href={maps(`${v.name} ${v.area}`, hl)} target="_blank" rel="noopener noreferrer">
              {img && <img className="diet-venue-thumb" src={img} alt={t[v.cuisine]} loading="lazy" />}
              <span className="diet-venue-body">
                <span className="diet-venue-main">
                  <span className="diet-venue-name">{v.name}</span>
                  <span className="diet-venue-cuisine">{t[v.cuisine]}</span>
                </span>
                <span className="diet-venue-area">📍 {v.area}</span>
                <span className="diet-venue-map">{t.viewMap} ↗</span>
              </span>
            </a>
          );
        })}
      </div>

      <h4 className="diet-sub">{t.findMore}</h4>
      <div className="diet-chips">
        {chips.map((c) => (
          <a key={c.key} className="diet-chip" href={c.url} target="_blank" rel="noopener noreferrer">
            📍 {c.label} ↗
          </a>
        ))}
      </div>

      <div className="diet-actions">
        <a className="diet-dir" href={dirUrl} target="_blank" rel="noopener noreferrer">🔎 {dirLabel} ↗</a>
        {guideSlug && guideLabel && (
          <a className="diet-guide" href={`/${locale}/guides/${guideSlug}/`}>📖 {guideLabel} →</a>
        )}
      </div>
    </div>
  );

  return (
    <section className="diet-finder" aria-label={t.title}>
      <div className="diet-finder-head">
        <h2 className="diet-finder-title">{t.title}</h2>
        <p className="diet-finder-intro">{t.intro}</p>
      </div>
      <div className="diet-grid">
        <Block
          id="diet-halal"
          icon="🕌"
          title={t.halalTitle}
          note={t.halalNote}
          venues={data.halal}
          chips={halalChips}
          dirUrl={VISITKOREA_HALAL}
          dirLabel={t.dirHalalOfficial}
          guideSlug="halal-food-korea"
          guideLabel={food.halalGuide}
        />
        <Block
          id="diet-vegan"
          icon="🌱"
          title={t.veganTitle}
          note={t.veganNote}
          venues={data.vegan}
          chips={veganChips}
          dirUrl={HAPPYCOW_KR}
          dirLabel={t.dirHappyCow}
          guideSlug="vegan-food-korea"
          guideLabel={food.veganGuide}
        />
      </div>
    </section>
  );
}
