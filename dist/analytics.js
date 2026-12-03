// The Pages build supplies the public site ID. Local previews and opted-out
// browsers never request the tracker. No persistent player identifier is sent.
const website = document.querySelector('meta[name="umami-website-id"]')?.content;
export const enabled = Boolean(website && location.origin === "https://mindlesstruffle.github.io"
  && location.pathname.startsWith("/daily-dividend/") && navigator.doNotTrack !== "1"
  && !navigator.globalPrivacyControl);
let queue = [], tracker;
export function event(name, data = {}) {
  if (!enabled) return;
  if (tracker) {
    try { Promise.resolve(tracker.track(name, data)).catch(() => {}); } catch {}
  } else if (queue.length < 100) queue.push([name, data]);
}
if (enabled) {
  const script = document.createElement("script");
  script.src = "https://cloud.umami.is/script.js";
  Object.assign(script.dataset, {websiteId: website, excludeSearch:"true", excludeHash:"true", doNotTrack:"true"});
  script.onload = () => {
    tracker = window.umami;
    if (tracker) for (const [name, data] of queue) event(name, data);
    queue = [];
  };
  document.head.append(script);
}

let playingVisit = false, since = null;
function flushTime() {
  if (since === null) return;
  const now = performance.now();
  const seconds = Math.floor((now - since) / 1000);
  if (seconds) event("visible_time", {seconds});
  since += seconds * 1000;
}
export function playVisit() {
  if (!enabled || playingVisit) return;
  playingVisit = true;
  event("play_visit");
  if (!document.hidden) since = performance.now();
  setInterval(flushTime, 60000);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { flushTime(); since = null; }
    else since = performance.now();
  });
  window.addEventListener("pagehide", () => { flushTime(); since = null; });
  window.addEventListener("pageshow", () => { if (!document.hidden) since = performance.now(); });
}
