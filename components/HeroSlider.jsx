import { Fragment } from "react";
import AssembleText from "./AssembleText";

// Still photography keeps the main action readable without automatic motion.
export default function HeroSlider({ locale, t, languageCount, image, imageLabel, children }) {
  // \u200b in heroTitle = an allowed line break (<wbr>). Titles use word-break:keep-all, so
  // Japanese, which has no spaces, would otherwise be one line wider than a phone screen.
  const titleParts = t.heroTitle.split('\u200b');
  return <section className="journey-hero"><div className="wrap journey-hero-grid">
    <div className="journey-intro"><span className="journey-kicker"><AssembleText text="KOREA TRIP HUB" />{' '}<span>· {t.languages.replace('{n}', languageCount)}</span></span>
      <h1>{titleParts.map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>)}</h1><p>{t.heroSub}</p>
      <div className="journey-hero-actions"><a className="btn" href="#plan" data-landing-link="tools">{t.start} →</a><a className="btn ghost" href="#planner" data-landing-link="planner">{t.myTrip} ↗</a></div><div className="hero-meta"><small>{t.free}</small>{children}</div>
    </div>
    <figure className="journey-cover"><a href={`/${locale}/destinations/gyeongbokgung/`}><img src={image.img} alt={imageLabel} width="1280" height="853" fetchPriority="high" /><span>{imageLabel} ↗</span></a>
      <figcaption><a href={image.creditUrl} target="_blank" rel="noopener noreferrer">{image.credit}</a></figcaption>
    </figure>
  </div></section>;
}
