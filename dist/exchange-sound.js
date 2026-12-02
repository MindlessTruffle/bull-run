// A single clock-tower strike. The lowest partials outlast the clapper.
export function soundExchange(mix, season) {
  const root = 164.81;
  const partials = [
    [.5, .13, 2.50], [1, .22, 2.18], [1.003, .064, 1.92],
    [1.20, .068, 1.31], [1.50, .056, 1.42],
    [2.01, .104, .92], [2.73, .049, .48], [4.12, .035, .18],
  ];
  for (const [ratio, peak, dur] of partials)
    mix.tone({ f0: root * ratio, peak, dur, a: .006 });
  mix.noise({ dur: .032, hp: 280, lp: 1800, sweepTo: 520, peak: .071 });

  if (!season) return;
  // Two-part whistles, with a different call rhythm for each season.
  const calls = {
    winter: [[0, 1950], [.43, 1840]],
    spring: [[0, 2070], [.18, 2280], [.58, 2110]],
    summer: [[0, 1840], [.24, 2050], [.77, 1950]],
    autumn: [[0, 2180], [.36, 1890]],
  };
  for (const [delay, pitch] of calls[season] || []) {
    mix.tone({ f0: pitch, f1: pitch * 1.31, dur: .062, a: .010, peak: .048, delay });
    mix.tone({ f0: pitch * 1.31, f1: pitch * .96, dur: .092, a: .007, peak: .036, delay: delay + .056 });
  }
}
