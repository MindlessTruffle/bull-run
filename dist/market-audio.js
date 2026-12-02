// Short, dry transients keep the tape legible; longer pitched tails belong to payoffs.
const ladder = [0, 3, 5, 7, 10, 12, 15, 17];
const transpose = (root, semitones) => root * 2 ** (semitones / 12);

export function payoutBeats(streak) {
  const notes = [0, 4, 7, 12];
  if (streak >= 3) notes.push(16, 19);
  if (streak >= 6) notes.push(24);
  return notes.map((semi, i) => ({ semi, at: 0.048 + i * 0.061 }));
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
        strike(pitch, at, 0.18);
        if (i === notes.length - 1) {
          strike(pitch / 2, at + 0.09, 0.12);
          tone("sine", pitch, pitch, 0.32, 0.055, at + 0.16);
        }
      });
      break;
    }
    case "miss":
      impact(55, 0.30);
      tone("sawtooth", 277, 139, 0.18, 0.15, 0.012, 1050);
      tone("triangle", 147, 98, 0.24, 0.18, 0.13);
      noise(0.09, 1700, 240, 0.12, 0.14);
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
      tone("sine", inward ? 260 : 680, inward ? 680 : 260, 0.13, 0.18);
      tone("triangle", inward ? 390 : 1020, inward ? 1020 : 390, 0.10, 0.062, 0.015);
      break;
    }
    case "pan":
      noise(0.047, 1550, 630, 0.12, 0, 320);
      break;
    case "switch":
      tone("triangle", 640, 390, 0.048, 0.16);
      noise(0.015, 2700, 750, 0.085);
      break;
    case "reel-start":
      impact(73, 0.22);
      tone("triangle", 110, 220, 0.14, 0.12, 0.014);
      break;
    case "reel-tick": {
      const pitch = transpose(220, [0, 3, 7, 10][beat % 4] + 5 * Math.floor(beat / 4));
      noise(0.021, 2900, 850, 0.11);
      tone("triangle", pitch, pitch, 0.085, 0.13);
      if (beat % 4 === 0) tone("sine", pitch / 2, pitch / 2, 0.11, 0.10);
      break;
    }
    case "bell":
      strike(587.33, 0, 0.21);
      strike(880, 0.14, 0.13);
      break;
    case "turn":
      // The exchange bell lands with the title. Seasonal sounds answer its tail.
      strike(440, 0, 0.24);
      tone("sine", 440, 438, 0.74, 0.12);
      strike(440, 0.19, 0.16);
      if (season === "winter") {
        [1568, 2093, 1760].forEach((hz, i) => strike(hz, 0.36 + i * 0.15, 0.085));
      } else if (season === "spring") {
        for (const at of [0.37, 0.69]) {
          tone("sine", 1550, 2560, 0.085, 0.11, at);
          tone("sine", 2470, 1780, 0.09, 0.075, at + 0.08);
        }
      } else if (season === "summer") {
        for (const at of [0.36, 0.70]) {
          for (let i = 0; i < 4; i++)
            tone("triangle", 2940, 2660, 0.029, 0.085, at + i * 0.041);
        }
      } else if (season === "autumn") {
        noise(0.32, 1200, 4100, 0.17, 0.30, 700);
        noise(0.34, 3900, 1000, 0.15, 0.55, 640);
        noise(0.045, 2900, 850, 0.12, 0.76, 520);
      }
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
