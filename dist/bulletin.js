// Reading time and the crossfade have independent clocks. The decision timer
// belongs to the caller and starts only after onDone.
export function bulletin({
  host,
  title,
  stories,
  duration,
  prepare,
  onDone,
  blocked = () => false,
}) {
  const sheet = document.createElement("section");
  sheet.className = "monthly-brief";
  sheet.setAttribute("aria-label", title + " bulletin board");
  sheet.innerHTML =
    '<div class="wire-edition"><header class="board-heading"><span>Market bulletin</span><h1 tabindex="-1"></h1></header><div class="brief-stories">' +
    stories +
    '</div><footer class="board-footer"><div class="board-track" aria-hidden="true"><i></i></div><span class="board-status">Chart opens shortly</span><div><button class="board-hold" aria-pressed="false">Pause</button><button class="board-skip">Show chart</button></div></footer></div>';
  const heading = sheet.querySelector("h1"),
    progress = sheet.querySelector(".board-track i"),
    pause = sheet.querySelector(".board-hold"),
    skip = sheet.querySelector(".board-skip"),
    status = sheet.querySelector(".board-status");
  heading.textContent = title;
  host.append(sheet);
  if (!blocked() && !document.hidden) heading.focus({ preventScroll: true });
  let held = false,
    disposed = false,
    elapsed = 0,
    since = null,
    timer = 0,
    fade = null;
  const motion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function suspend() {
    if (since !== null) {
      elapsed += performance.now() - since;
      since = null;
    }
    clearTimeout(timer);
    progress.getAnimations().forEach((a) => a.pause());
    fade?.pause();
  }
  function finish() {
    if (disposed) return;
    destroy();
    onDone();
  }
  function transition() {
    if (disposed || fade) return;
    suspend();
    prepare();
    sheet.classList.add("departing");
    pause.disabled = skip.disabled = true;
    status.textContent = "Opening chart";
    fade = sheet.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: motion ? 0 : 540,
      fill: "forwards",
    });
    fade.finished.then(finish, () => {});
    if (blocked() || document.hidden) fade.pause();
  }
  const track = progress.animate(
    [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
    { duration, fill: "forwards" },
  );
  track.pause();
  function sync() {
    if (disposed) return;
    if (document.hidden || blocked() || held) {
      suspend();
      return;
    }
    if (fade) {
      fade.play();
      return;
    }
    if (since !== null) return;
    since = performance.now();
    track.play();
    timer = setTimeout(transition, Math.max(0, duration - elapsed));
  }
  pause.onclick = () => {
    held = !held;
    pause.textContent = held ? "Resume" : "Pause";
    pause.setAttribute("aria-pressed", String(held));
    status.textContent = held ? "Reading paused" : "Chart opens shortly";
    sync();
  };
  skip.onclick = () => {
    held = false;
    transition();
  };
  function destroy() {
    if (disposed) return;
    disposed = true;
    clearTimeout(timer);
    track.cancel();
    fade?.cancel();
    document.removeEventListener("visibilitychange", sync);
    sheet.remove();
  }
  document.addEventListener("visibilitychange", sync);
  sync();
  return { sync, destroy };
}
