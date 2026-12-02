// Short early reflections put the bell in a stone exchange hall. Seasonal
// details sit wider in the mix, leaving the center clear for the strike.
export function soundExchange(mix, season) {
  const ac = mix.ac;
  const voice = (pan, hall = false) => {
    const input = ac.createStereoPanner();
    input.pan.value = pan;
    input.connect(mix.sfxGain);
    if (hall) {
      for (const [seconds, level, side] of [[0.052, 0.22, -0.45], [0.093, 0.14, 0.52], [0.163, 0.08, -0.16]]) {
        const delay = ac.createDelay(0.2), gain = ac.createGain(), wall = ac.createStereoPanner();
        delay.delayTime.value = seconds;
        gain.gain.value = level;
        wall.pan.value = side;
        input.connect(delay).connect(gain).connect(wall).connect(mix.sfxGain);
      }
    }
    return Object.assign(Object.create(mix), { sfxGain: input });
  };
  const bell = voice(-0.07, true);
  function toll(at, strength) {
    const pitch = season ? 311.13 : 392;
    // Hum, prime, tierce, quint and nominal of a cast bell decay independently.
    for (const [ratio, level, decay] of [[0.5,.18,1.48],[1,.24,1.22],[1.19,.105,.96],[1.50,.079,.81],[2.01,.14,.60],[2.74,.084,.30],[4.18,.049,.15]]) {
      bell.tone({f0:pitch*ratio, dur:decay, a:.002, peak:level*strength, delay:at});
    }
    bell.noise({dur:.032, hp:420, lp:2600, sweepTo:600, peak:.16*strength, delay:at});
  }
  toll(0, 1);
  if (!season) return;
  const left = voice(-.54), right = voice(.46);
  function air(v, delay, dur, a, hp, lp, sweepTo, peak) {
    v.noise({delay,dur,a,hp,lp,sweepTo,peak});
  }
  function droplet(v, delay, hz, peak) {
    v.tone({delay, f0:hz*.72, f1:hz, dur:.064, peak, a:.0015});
  }
  switch (season) {
    case "winter":
      air(left,.26,1.36,.38,95,420,1030,.17);
      air(right,.84,1.15,.31,145,920,360,.14);
      for (const [at,v] of [[.65,left],[1.18,right],[1.81,left]]) {
        air(v,at,.11,.012,180,2400,480,.19);
        air(v,at+.029,.09,.01,1800,5500,2300,.10);
      }
      break;
    case "spring":
      air(left,.32,1.70,.26,900,3600,1800,.085);
      for (const [at,hz] of [[.43,1060],[.68,1420],[1.02,875],[1.39,1260],[1.69,980]]) {
        droplet(at < 1 ? right : left,at,hz,.089);
      }
      for (const [at,hz] of [[.83,1650],[1.61,1390]]) {
        right.tone({delay:at,f0:hz,f1:hz*1.49,dur:.077,a:.019,peak:.096});
        right.tone({delay:at+.074,f0:hz*1.49,f1:hz*1.17,dur:.12,a:.009,peak:.074});
      }
      break;
    case "summer":
      air(left,.20,1.75,.33,130,920,460,.13);
      for (const [at,v,hz] of [[.52,right,2650],[.96,right,2580],[1.40,left,2260],[1.94,right,2600]]) {
        for (let i=0;i<5;i++) {
          v.tone({delay:at+i*.031,f0:hz+i*13,f1:hz*.97,dur:.023,a:.004,peak:.064-i*.005});
        }
      }
      break;
    case "autumn":
      air(right,.22,.94,.25,290,1200,3900,.18);
      air(left,.88,1.13,.22,520,3200,730,.17);
      for (const [at,v] of [[.49,right],[.57,right],[.73,right],[1.14,left],[1.26,left],[1.58,left],[1.89,right]]) {
        air(v,at,.052,.005,680,4400,930,.18);
        air(v,at+.022,.085,.011,350,2100,620,.09);
      }
      break;
  }
}
