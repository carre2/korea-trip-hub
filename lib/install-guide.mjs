// Which "create shortcut" instructions fit this browser. Only used when the browser
// gives us no install window. Every step-by-step guide was checked on official help
// pages (2026-11-30): Apple iPhone/iPad/Mac Safari, Google Chrome, Microsoft Edge.
// Anything we could not confirm gets "copy the link, open it in {browser}" instead.
const IN_APP = /KAKAOTALK|Instagram|FBAN|FBAV|FB_IAB|\bBarcelona\b|\bLine\/|NAVER\(inapp|DaumApps|MicroMessenger|musical_ly|BytedanceWebview|TikTok|Snapchat|Twitter|Pinterest\/|GSA\//i;
const OTHER_CHROMIUM = /SamsungBrowser|OPR\/|OPT\/|Opera|Whale|YaBrowser|Vivaldi|DuckDuckGo|UCBrowser|MiuiBrowser|HuaweiBrowser|HeyTapBrowser|VivoBrowser|QQBrowser|Brave|EdgA\//i;

export function installGuide({ userAgent: ua = '', maxTouchPoints = 0 } = {}) {
  // iPadOS Safari asks for desktop pages by default and calls itself a Mac.
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1);
  const ios = ipad || /iPhone|iPod/.test(ua);
  const android = /Android/.test(ua);
  const browser = ios ? 'Safari' : 'Chrome';

  if (IN_APP.test(ua) || /; wv\)/.test(ua)) return { key: 'inApp', browser };
  if (ios) {
    if (/CriOS/.test(ua)) return { key: 'iosChrome' };
    if (/FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|YaBrowser|Whale|Brave|Focus\//i.test(ua)) return { key: 'other', browser };
    // Embedded iOS web views leave out the "Version/… Safari/…" pair real Safari sends.
    if (!/Version\/[\d.]+.*Safari\//.test(ua)) return { key: 'inApp', browser };
    return { key: ipad ? 'ipad' : 'iphone' };
  }
  if (OTHER_CHROMIUM.test(ua)) return { key: 'other', browser };
  if (/Edg\//.test(ua)) return { key: 'desktopEdge' };
  if (/Chrome\//.test(ua)) return { key: android ? 'androidChrome' : 'desktopChrome' };
  if (/Macintosh/.test(ua) && /Version\/[\d.]+.*Safari\//.test(ua)) return { key: 'macSafari' };
  return { key: 'other', browser };
}
