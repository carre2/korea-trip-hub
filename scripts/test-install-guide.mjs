import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { installGuide } from '../lib/install-guide.mjs';
import { ENTRY_LOCALES } from '../lib/entry-language.mjs';

const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const AND = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko)';
const WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)';
const SAFARI = 'Version/26.0 Mobile/15E148 Safari/604.1';

const cases = [
  ['iPhone Safari', `${IOS} ${SAFARI}`, 5, 'iphone'],
  ['iPad Safari (desktop UA)', `${MAC} Version/26.0 Safari/605.1.15`, 5, 'ipad'],
  ['Mac Safari', `${MAC} Version/26.0 Safari/605.1.15`, 0, 'macSafari'],
  ['iPhone Chrome', `${IOS} CriOS/140.0.0.0 Mobile/15E148 Safari/604.1`, 5, 'iosChrome'],
  ['iPhone Firefox', `${IOS} FxiOS/140.0 Mobile/15E148 Safari/605.1.15`, 5, 'other', 'Safari'],
  ['iPhone Edge', `${IOS} Version/18.0 EdgiOS/140.0 Mobile/15E148 Safari/604.1`, 5, 'other', 'Safari'],
  ['iPhone KakaoTalk', `${IOS} Mobile/15E148 KAKAOTALK/25.8.0 (INAPP)`, 5, 'inApp', 'Safari'],
  ['iPhone Instagram', `${IOS} Mobile/15E148 Instagram 390.0.0.0`, 5, 'inApp', 'Safari'],
  ['iPhone LINE', `${IOS} Mobile/15E148 Safari Line/15.0.0`, 5, 'inApp', 'Safari'],
  ['iPhone unnamed web view', `${IOS} Mobile/15E148`, 5, 'inApp', 'Safari'],
  ['Android Chrome', `${AND} Chrome/140.0.0.0 Mobile Safari/537.36`, 5, 'androidChrome'],
  ['Android KakaoTalk', `${AND} Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36;KAKAOTALK 2510800`, 5, 'inApp', 'Chrome'],
  ['Android unnamed web view', 'Mozilla/5.0 (Linux; Android 15; SM-S931N; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36', 5, 'inApp', 'Chrome'],
  ['Android Samsung Internet', `${AND} SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36`, 5, 'other', 'Chrome'],
  ['Android Edge', `${AND} Chrome/140.0.0.0 Mobile Safari/537.36 EdgA/140.0.0.0`, 5, 'other', 'Chrome'],
  ['Windows Chrome', `${WIN} Chrome/140.0.0.0 Safari/537.36`, 0, 'desktopChrome'],
  ['Windows Chrome on a touch laptop', `${WIN} Chrome/140.0.0.0 Safari/537.36`, 10, 'desktopChrome'],
  ['Windows Edge', `${WIN} Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0`, 0, 'desktopEdge'],
  ['Windows Firefox', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0', 0, 'other', 'Chrome'],
  ['No user agent', '', 0, 'other', 'Chrome'],
];

for (const [name, userAgent, maxTouchPoints, key, browser] of cases) {
  test(name, () => {
    const g = installGuide({ userAgent, maxTouchPoints });
    assert.equal(g.key, key);
    assert.equal(g.browser, browser);
  });
}

test('every guide has text in all live locales, and {browser} only where it is filled in', () => {
  const keys = new Set(cases.map((c) => c[3]));
  for (const locale of ENTRY_LOCALES) {
    const t = JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), 'utf8')).install;
    for (const key of keys) {
      assert.ok(t[key]?.trim(), `${locale}.install.${key}`);
      assert.equal(t[key].includes('{browser}'), key === 'inApp' || key === 'other', `${locale}.install.${key}`);
    }
  }
});

test('manifest icons exist at the declared size', () => {
  const m = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  for (const icon of m.icons) {
    const file = new URL(`../public${icon.src}`, import.meta.url);
    assert.ok(existsSync(file), icon.src);
    const png = readFileSync(file);
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes, icon.src);
  }
});
