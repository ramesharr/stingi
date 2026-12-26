import { useEffect, useState, type ReactNode } from "react";
import { Share, X } from "lucide-react";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function launchedFromHome() {
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches
  );
}

function skipGate() {
  const host = location.hostname;
  if (host === "localhost" || host === "127.0.0.1") return true;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function InstallGate({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [promptEvent, setPromptEvent] = useState<InstallPrompt | null>(null);
  const [browser, setBrowser] = useState<"safari" | "chrome-ios" | "chrome" | "other">("chrome");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (skipGate() || launchedFromHome()) return;
    const ua = navigator.userAgent;
    const iphone = /iPad|iPhone|iPod/.test(ua);
    const chrome = /CriOS|Chrome\//.test(ua) && !/Edg\//.test(ua);
    setBrowser(iphone ? (chrome ? "chrome-ios" : "safari") : chrome ? "chrome" : "other");
    setOpen(true);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPrompt);
    };
    const onInstalled = () => setAdded(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  return (
    <>
      {children}
      {open ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/55 p-3 sm:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-title"
            className="w-full max-w-md rounded-3xl bg-surface px-5 pt-4 pb-5 text-fg shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 id="install-title" className="font-brand text-2xl font-semibold leading-tight">
                Use Stingi like an app
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-2"
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-muted">
              Add Stingi to your Home Screen and it opens full screen, with no browser bar. You can close this and keep browsing here.
            </p>
            {promptEvent ? (
              <button
                type="button"
                onClick={() => {
                  void promptEvent.prompt().then(() => setPromptEvent(null));
                }}
                className="mt-4 h-12 w-full rounded-full bg-accent text-sm font-semibold text-accent-ink"
              >
                Add to Home Screen
              </button>
            ) : null}
            {added ? (
              <p className="mt-4 text-sm font-medium">Added. Open the Stingi icon on your home screen.</p>
            ) : browser === "safari" ? (
              <ol className="mt-4 space-y-2 text-sm">
                <li className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold">1</span>
                  <span className="pt-1">
                    In Safari, tap <Share className="mx-1 inline size-4 align-text-bottom" aria-hidden /> Share.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold">2</span>
                  <span className="pt-1">Tap Add to Home Screen, then Add.</span>
                </li>
              </ol>
            ) : browser === "chrome-ios" ? (
              <ol className="mt-4 space-y-2 text-sm">
                <li className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold">1</span>
                  <span className="pt-1">
                    In Chrome, tap <Share className="mx-1 inline size-4 align-text-bottom" aria-hidden /> Share.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold">2</span>
                  <span className="pt-1">Tap Add to Home Screen, then Add.</span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2 text-sm">
                <li className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold">1</span>
                  <span className="pt-1">{browser === "chrome" ? "In Chrome, tap the menu button." : "Open the browser menu."}</span>
                </li>
                <li className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface-2 text-xs font-semibold">2</span>
                  <span className="pt-1">Tap Install app or Add to Home screen.</span>
                </li>
              </ol>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-4 h-12 w-full rounded-full bg-surface-2 text-sm font-semibold"
            >
              I'll do it later
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
