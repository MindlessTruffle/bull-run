import { playClip } from "./packed-sounds.js";
// Short, dry transients keep the tape legible; longer pitched tails belong to payoffs.
const ladder = [0, 3, 5, 7, 10, 12, 15, 17];
const transpose = (root, semitones) => root * 2 ** (semitones / 12);

export function payoutBeats(streak) {
  const chain = Math.max(1, Math.min(12, streak));
  const phrase = [0, 4, 7, 12, 7, 11, 14, 19, 12, 16, 19, 24, 16, 19, 24];
  const spacing = .067 - chain * .0018;
  return phrase.slice(0, chain + 3).map((semi, i) => ({
    semi, at: .048 + i * spacing,
  }));
}

export function playMarketCue(mix, { name, direction, season, beat = 0, progress = 0, streak = 0 }) {
  const tone = (type, f0, f1, dur, peak, delay = 0, lp = 4400) =>
    mix.tone({ type, f0, f1, dur, peak, delay, lp, a: 0.003 });
  const noise = (dur, lp, sweepTo, peak, delay = 0, hp = 140) =>
    mix.noise({ dur, lp, sweepTo, peak, delay, hp });
  const strike = (pitch, delay, strength) => {
    tone("sine", pitch, pitch * 0.997, 0.35, strength, delay);
    tone("sine", pitch * 2.71, pitch * 2.68, 0.095, strength * 0.42, delay);
    tone("triangle", pitch * 1.5, pitch * 1.5, 0.18, strength * 0.23, delay + 0.018);
  };
  const impact = (pitch, strength) => {
    tone("sine", pitch * 2.6, pitch, 0.19, strength);
    tone("triangle", pitch * 4, pitch * 1.95, 0.11, strength * 0.55);
    noise(0.044, 3800, 650, strength * 0.52);
  };
  switch (name) {
    case "call":
      impact(64, 0.37);
      // Two halves of the same mechanical latch, with a directional pitch bend.
      tone("sawtooth", direction === "up" ? 195 : 392, direction === "up" ? 392 : 195, 0.096, 0.16, 0.018, 1400);
      noise(0.025, 4200, 1400, 0.12, 0.095);
      break;
    case "print": {
      const note = transpose(220, ladder[Math.min(7, Math.floor(progress * 8))]);
      noise(0.027, 3400, 900, 0.12);
      tone("triangle", note * 1.03, note, 0.072, 0.14);
      tone("sine", note / 2, note / 2, 0.044, 0.09);
      break;
    }
    case "win": {
      impact(82, 0.38);
      const notes = payoutBeats(streak);
      notes.forEach(({semi, at}, i) => {
        const pitch = transpose(392, semi);
        strike(pitch, at, 0.15);
        if (streak > 1 && i % 3 === 0) tone("triangle", pitch / 4, pitch / 4, .15, .12, at);
        if (i === notes.length - 1) {
          strike(pitch / 2, at + 0.09, 0.12);
          if (streak >= 3) tone("triangle", pitch * .75, undefined, .32, .10, at + .018);
          if (streak >= 6) tone("sine", pitch * .625, undefined, .43, .10, at + .045);
          tone("sine", pitch, pitch, 0.32, 0.055, at + 0.16);
        }
      });
      break;
    }
    case "miss":
      // A short kick drives into sustained sub-bass. Its octave carries on phones.
      tone("sine", 148, 51, .085, .49);
      mix.tone({ f0:55, f1:39, a:.022, hold:.15, dur:.48, peak:.49, delay:.046 });
      mix.tone({ type:"triangle", f0:111, f1:80, a:.012, hold:.08, dur:.34, peak:.21, delay:.05, lp:560 });
      noise(.041, 900, 220, .13);
      break;
    case "mail":
      noise(0.032, 3400, 620, 0.14);
      strike(784, 0.035, 0.10);
      strike(1046.5, 0.115, 0.09);
      break;
    case "paper":
      noise(0.075, 1200, 4200, 0.16);
      noise(0.085, 3300, 650, 0.11, 0.064);
      break;
    case "zoom-in":
    case "zoom-out": {
      const inward = name === "zoom-in";
      const from = inward ? 390 : 880, to = inward ? 880 : 390;
      mix.tone({type:"triangle", f0:from, f1:to, a:.008, hold:.061, dur:.10, peak:.075, lp:3200});
      mix.tone({f0:from*1.5, f1:to*1.5, a:.012, hold:.045, dur:.075, peak:.028});
      break;
    }
    case "switch":
      tone("triangle", 640, 390, 0.048, 0.16);
      noise(0.015, 2700, 750, 0.085);
      break;
    case "reel-start":
      playClip(mix, name, { gain: .84 });
      break;
    case "reel-tick":
      playClip(mix, name, { rate: .90 + beat * .025, gain: .60 });
      break;
    case "bell":
    case "turn":
      playClip(mix, "bell", { gain: .55 });
      if (name === "turn" && season) playClip(mix, season, { gain: .33 });
      break;
    case "guide":
      strike(659.25, 0, 0.10);
      strike(880, 0.065, 0.085);
      break;
    case "draw":
      noise(0.036, 2500, 1100, 0.115, 0, 720);
      break;
    case "mark":
      tone("triangle", 720, 540, 0.045, 0.12);
      noise(0.022, 2000, 850, 0.11);
      break;
    case "menu":
      tone("triangle", 330, 495, 0.075, 0.14);
      break;
    case "locked":
      tone("triangle", 240, 185, 0.09, 0.16);
      tone("triangle", 185, 160, 0.09, 0.10, 0.09);
      break;
    case "report":
      impact(73.4, 0.38);
      [0, 7, 12, 16, 19].forEach((semi, i) =>
        strike(transpose(293.66, semi), i * 0.10, 0.18));
      [0, 4, 7].forEach(semi => tone("triangle", transpose(293.66, semi), undefined, 0.55, 0.078, 0.52));
      break;
  }
}
