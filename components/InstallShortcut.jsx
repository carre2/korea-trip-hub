"use client";
// "Create shortcut" on the home page.
//  - Browser offers an install window (beforeinstallprompt): one tap opens it. It never
//    opens on its own, and preventDefault() also holds back Chrome's automatic banner.
//  - No install window: a dialog with steps for this browser (lib/install-guide.mjs).
//  - Opened from the installed icon: nothing is shown.
// No service worker on purpose: no offline copy of visa or fee pages can go stale.
import { useEffect, useId, useRef, useState } from "react";
import { installGuide } from "../lib/install-guide.mjs";

// Chrome can fire the event before React starts, so an inline script keeps it on window.
const CAPTURE = `addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__kthInstall=e});`;

const isStandalone = () =>
  navigator.standalone === true ||
  ["standalone", "minimal-ui", "fullscreen", "window-controls-overlay"].some((m) => matchMedia(`(display-mode: ${m})`).matches);

export default function InstallShortcut({ locale, t }) {
  // loading (space reserved, not clickable) | ready | pending | done | hidden
  const [state, setState] = useState("loading");
  const [guide, setGuide] = useState(null);
  const [copyNote, setCopyNote] = useState("");
  const dialog = useRef(null);
  const linkBox = useRef(null);
  const id = useId();

  useEffect(() => {
    if (isStandalone()) { setState("hidden"); return; }
    setState("ready");
    const onPrompt = (e) => {
      e.preventDefault();
      window.__kthInstall = e;
      // Offered again (e.g. the app was removed): bring the button back.
      setState((s) => (s === "done" ? "ready" : s));
    };
    const onInstalled = () => {
      window.__kthInstall = null;
      dialog.current?.close();
      setState("done");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  function openGuide() {
    setGuide(installGuide({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints }));
    setCopyNote("");
    dialog.current?.showModal();
  }

  async function onClick() {
    const event = window.__kthInstall;
    if (!event) { openGuide(); return; }
    window.__kthInstall = null; // each event can open the window only once
    setState("pending");
    try {
      await event.prompt();
      const { outcome } = await event.userChoice;
      // Accepted: wait for appinstalled. Dismissed: back to a working button.
      if (outcome !== "accepted") setState((s) => (s === "pending" ? "ready" : s));
    } catch {
      setState("ready");
      openGuide();
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(linkBox.current.value);
      setCopyNote(t.copied);
    } catch {
      linkBox.current.focus();
      linkBox.current.select();
      setCopyNote(t.copyFail);
    }
  }

  const steps = guide ? t[guide.key].replaceAll("{browser}", guide.browser || "").split("\n") : [];

  return <>
    <script dangerouslySetInnerHTML={{ __html: CAPTURE }} />
    {state !== "hidden" && <div className="install-shortcut">
      {state !== "done" && <button type="button" className={`install-btn${state === "loading" ? " install-loading" : ""}`} disabled={state === "pending"} onClick={onClick}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11m-4-4 4 4 4-4M5 20h14" /></svg>
        {t.button}
      </button>}
      <span role="status" className="install-status">{state === "done" ? t.done : state === "pending" ? t.pending : ""}</span>
    </div>}
    <dialog ref={dialog} className="install-dialog" aria-labelledby={`${id}-title`}
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <div className="install-dialog-in">
        <div className="install-dialog-top">
          <h2 id={`${id}-title`}>{t.title}</h2>
          <button type="button" className="share-close" aria-label={t.close} onClick={() => dialog.current?.close()}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg></button>
        </div>
        <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
        {guide?.browser && <div className="install-copy">
          <input ref={linkBox} type="text" readOnly aria-label={t.linkLabel} value={`${window.location.origin}/${locale}/`} onFocus={(e) => e.target.select()} />
          <button type="button" className="btn" onClick={copyLink}>{t.copy}</button>
        </div>}
        <p role="status" className="install-copy-note">{copyNote}</p>
        <p className="install-already">{t.already}</p>
      </div>
    </dialog>
  </>;
}
