// Decode the small bundled clips while the title screen is open. Cues still
// use the game's master gain, compressor, mute and audio-context lifecycle.
const clips = new Map();
const pending = new Map();
const names = ["reel-start", "reel-tick", "bell", "winter", "spring", "summer", "autumn"];
const Decoder = window.OfflineAudioContext || window.webkitOfflineAudioContext;
const decoder = Decoder && new Decoder(2, 1, 32000);
function load(name) {
  if (!decoder) return Promise.resolve(null);
  if (!pending.has(name)) {
    const url = new URL("./assets/audio/" + name + ".mp3", import.meta.url);
    const task = fetch(url).then(async response => {
      if (!response.ok) throw new Error("Audio asset unavailable");
      const clip = await decoder.decodeAudioData(await response.arrayBuffer());
      clips.set(name, clip);
      return clip;
    }).catch(() => null).finally(() => pending.delete(name));
    pending.set(name, task);
  }
  return pending.get(name);
}
for (const name of names) load(name);

export function playClip(mix, name, { gain = 1, rate = 1, delay = 0 } = {}) {
  const context = mix.ac;
  const play = (buffer, wait) => {
    const source = context.createBufferSource();
    const level = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    level.gain.value = gain;
    source.connect(level).connect(mix.sfxGain);
    source.start(context.currentTime + wait);
  };
  const cached = clips.get(name);
  if (cached) return play(cached, delay);
  const lifecycle = mix.lifecycle;
  const requested = performance.now();
  load(name).then(buffer => {
    const elapsed = (performance.now() - requested) / 1000;
    if (buffer && elapsed < delay + .12 && context === mix.ac && mix.canEmit(lifecycle))
      play(buffer, Math.max(0, delay - elapsed));
  });
}
