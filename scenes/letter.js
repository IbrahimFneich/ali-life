// وصيّته للحسن: a camp tent at night on the road back from Siffin. Ali sits at a low desk by an oil lamp and writes; every
// epithet on the page is one line of ink on the sheet, which slides over the edge of the desk and down onto the rug
// as it grows. Through the flap: the sleeping camp, tethered horses, the road, the hills and the stars. When the
// two columns part, the light swells and al-Hasan is seated by the same lamp.
// World in metres: x right, y up, z away from the reader. Both are veiled figures drawn by scenes/holy.js. The ink
// is plain strokes: it spells nothing.
(() => {
  // the epithets, one by one: the father's over .04–.28, the son's over .3–.62
  const STEPS = [];
  [['.letter-from', .04, .28, 7], ['.letter-to', .3, .62, 14]].forEach(([sel, a, b, n]) => {
    const at = (i) => a + (b - a) * (i / n);
    for (let i = 0; i < n; i++) STEPS.push(at(i));
    document.querySelectorAll(`${sel} li:not(.letter-h)`).forEach((li, i) => {
      li.dataset.fx = `o 0 1 ${at(i).toFixed(4)} ${(at(i) + .03).toFixed(4)} | y 14px 0px ${at(i).toFixed(4)} ${(at(i) + .04).toFixed(4)} out`;
    });
  });
  const linesAt = (p) => STEPS.reduce((n, s) => n + seg(p, s, s + .022), 0);

  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const tone = (x) => 255 * (1 - Math.exp(-1.2 * x));
  const shade = (alb, e) => [tone(alb[0] * e[0]), tone(alb[1] * e[1]), tone(alb[2] * e[2])];
  const spline = (K, p) => {
    let i = 0;
    while (i < K.length - 2 && p > K[i + 1][0]) i++;
    const u = smooth(seg(p, K[i][0], K[i + 1][0]));
    return K[i].slice(1).map((v, j) => mix(v, K[i + 1][j + 1], u));
  };
  const sprite = (stops, n = 128) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = n;
    const g = cv.getContext('2d'), q = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    stops.forEach(([o, col]) => q.addColorStop(o, col));
    g.fillStyle = q; g.fillRect(0, 0, n, n);
    return cv;
  };

  const EYE = 1.05, ZF = 3.6, ZB = 5.6, FLAP = 1.78; // eye height, the figures' depth, the back wall, the flap's height
  const RIDGE = [3, 2.85];
  const ALI = [.55, 3.6], HASAN = [-.78, 3.6], LAMP = [-.13, .7, 3.2];
  const DESK = { x0: .06, x1: 1.1, z0: 2.78, z1: 3.24, y: .36 }, SHEET = [.36, .8], PENZ = 3.02, PITCH = .036;
  // camera: [p, eye x, eye z, x held in the middle of the frame, zoom] on a wide screen, then on a phone
  const CAM = [[-.05, .3, -.3, .02, .95], [.06, .25, -.2, .05, .97], [.6, -.1, .12, .1, 1.04], [.82, -.1, .05, -.11, 1.06], [1.05, -.16, .12, -.11, 1.08]];
  const CAMP = [[-.05, .3, -.2, .1, 1], [.06, .25, -.1, .1, 1.02], [.6, -.05, .1, .14, 1.06], [.82, -.1, 0, -.07, .97], [1.05, -.14, .05, -.07, .98]];
  // floor rows by depth (the rug lies 2.05–4.75), wall rows by height (a woven band across the hanging)
  const FLOOR = [.7, 1, 1.3, 1.6, 1.85, 2.05, 2.12, 2.24, 2.3, 2.5, 2.7, 2.9, 3.1, 3.3, 3.5, 3.7, 3.9, 4.1, 4.3, 4.5, 4.56, 4.68, 4.75, 5, 5.3, ZB];
  const WALL = [0, .12, .3, .48, .52, .56, .68, .72, .76, .95, 1.1, 1.25, 1.4, 1.55, 1.7, 1.85, 2.02];
  const RUG = [.25, .105, .08], RUGB = [.5, .36, .19], SAND = [.4, .31, .21];

  S.letter = {
    init(el, st) {
      st.cv = el.querySelector('canvas'); st.ctx = st.cv.getContext('2d');
      let sd = 0x1b873593; // its own generator: core.js's rng puts many points on a lattice
      const r = () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
      st.fire = sprite([[0, 'rgba(255,226,166,1)'], [.12, 'rgba(255,190,104,.5)'], [.4, 'rgba(240,140,60,.13)'], [1, 'rgba(220,110,40,0)']], 256);
      st.dark = sprite([[0, 'rgba(5,3,2,1)'], [.45, 'rgba(5,3,2,.6)'], [1, 'rgba(5,3,2,0)']]);
      st.stars = Array.from({ length: 260 }, () => [-.75 + r() * .8, .012 + r() * .24, r() ** 2.2, r()]);
      st.motes = Array.from({ length: 60 }, () => [LAMP[0] + (r() - .5) * 2.6, .2 + r() * 1.3, 2.5 + r() * 1.8, r() * 9, .3 + r() * .7]);
      st.ink = STEPS.map(() => { const w = []; let u = .07; while (u < .9) { const l = Math.min(.93 - u, .09 + r() * .13); w.push([u, l, Array.from({ length: 7 }, () => r() - .5)]); u += l + .035; } return w; });
    },

    frame(p, t, el, st) {
      fit(st.cv);
      const c = st.ctx, W = st.cv.width, H = st.cv.height, tall = W < H * .8, px1 = Math.max(1, H / 900);
      const pp = Math.min(1.05, Math.max(-.05, p));
      const [ex, ez, tx, zoom] = spline(tall ? CAMP : CAM, pp);
      const F = (tall ? W * 1.36 : Math.min(H * .88, W * .62)) * zoom, hy = H * (tall ? .665 : .605);
      const OX = tall ? [-1.75, -.42] : [-2.55, -.85]; // the flap, tied back
      const CX = W / 2 - (tx - ex) * F / (ZF - ez);
      const sc = (x, y, z) => { const d = z - ez; return [CX + (x - ex) * F / d, hy + (EYE - y) * F / d, d]; };
      const path = (P) => { P.forEach((v, i) => { const q = sc(v[0], v[1], v[2]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); };
      const face = (P, col) => { c.beginPath(); path(P); c.closePath(); c.fillStyle = col; c.fill(); };
      const halo = (x, y, R, img, a) => { if (a <= .004) return; c.globalAlpha = Math.min(1, a); c.drawImage(img, x - R, y - R, R * 2, R * 2); c.globalAlpha = 1; };

      // ---------- the beats ----------
      const w = linesAt(pp), one = smooth(seg(pp, .66, .8)), son = smooth(seg(pp, .695, .755)); // lines written; the two in one light
      const fl = 1 + .05 * Math.sin(t * 7.3) * Math.sin(t * 4.1 + 1);
      const LI = (1.05 + .3 * w / STEPS.length + .75 * one) * fl;
      const lit = (x, y, z, nx, ny, nz) => { // the lamp, and what the tent gives back of it
        const dx = LAMP[0] - x, dy = LAMP[1] + .1 - y, dz = LAMP[2] - z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) || 1;
        const e = LI * 1.7 * Math.max(0, (Math.abs(nx * dx + ny * dy + nz * dz) / d + .2) / 1.2) / (.42 + d2 * .8), b = (tall ? .085 : .14) * LI;
        return [b + e, b * .72 + e * .62, b * .56 + e * .3];
      };
      // a surface laid out in rows that run level across the frame, the light running smoothly along each
      const row = (z, ya, yb, za, zb, n, col) => { // the strip between (ya, za) and (yb, zb); col(x) shades it
        const A = [], B = [], g = c.createLinearGradient(0, 0, W, 0);
        for (let i = 0; i <= n; i++) {
          const X = W * i / n, at = (zz) => ex + (X - CX) * (zz - ez) / F;
          g.addColorStop(i / n, rgb(col(at(z))));
          A.push([X, hy + (EYE - ya(at(za))) * F / (za - ez)]); B.push([X, hy + (EYE - yb(at(zb))) * F / (zb - ez)]);
        }
        c.beginPath(); A.forEach((q, i) => (i ? c.lineTo(q[0], q[1] - px1) : c.moveTo(q[0], q[1] - px1))); B.reverse().forEach((q) => c.lineTo(q[0], q[1] + px1)); c.closePath();
        c.fillStyle = g; c.fill();
      };

      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.fillStyle = '#0b0705'; c.fillRect(0, 0, W, H);

      // ---------- the back wall: hanging cloth in folds, a woven band across it ----------
      for (let j = WALL.length - 1; j > 0; j--) {
        const a = WALL[j - 1], b = WALL[j], y = (a + b) / 2;
        const alb = y > .5 && y < .78 ? (b - a < .05 ? RUGB : RUG) : [.27, .2, .14];
        row(ZB, () => b, () => a, ZB, ZB, 150, (x) => {
          const f = Math.cos(x * 21 + 1.3 * Math.sin(x * 4.1)) * .5 + .25 * Math.cos(x * 47);
          return shade(alb, lit(x, y, ZB, .55 * f, 0, -1).map((v) => v * (.8 + .32 * f)));
        });
      }
      outside();

      // ---------- the roof: strips of goat hair sewn side by side, sagging between the ropes ----------
      const sag = (x) => .1 * Math.sin(x * 1.9 + .4) ** 2;
      const roofY = (z) => (z < RIDGE[0] ? mix(2.3, RIDGE[1], z / RIDGE[0]) : mix(RIDGE[1], 1.98, ((z - RIDGE[0]) / (ZB - .1 - RIDGE[0])) ** .85));
      const zs = [...Array.from({ length: 14 }, (_, i) => mix(ZB - .1, RIDGE[0], i / 13)), ...Array.from({ length: 9 }, (_, i) => mix(RIDGE[0], 1.1, (i + 1) / 9))];
      for (let i = 0; i < zs.length - 1; i++) {
        const za = zs[i], zb = zs[i + 1], z = (za + zb) / 2, k = i % 4 === 3 ? 1.35 : i % 2 ? .92 : 1;
        row(z, (x) => roofY(zb) - sag(x), (x) => roofY(za) - sag(x), zb, za, 60, (x) => shade([.3 * k, .22 * k, .16 * k], lit(x, roofY(z), z, .38 * Math.sin(3.8 * x + .8), -1, z > RIDGE[0] ? -.4 : .3).map((v) => v * .8)));
      }
      c.strokeStyle = 'rgba(8,5,3,.4)'; c.lineWidth = px1; c.beginPath(); // the seams
      for (let i = 2; i < zs.length; i += 2) for (let k = 0; k <= 40; k++) { const X = W * k / 40, x = ex + (X - CX) * (zs[i] - ez) / F, Y = hy + (EYE - roofY(zs[i]) + sag(x)) * F / (zs[i] - ez); k ? c.lineTo(X, Y) : c.moveTo(X, Y); }
      c.stroke();
      // the eave: the roof's edge throws a shade on the wall
      { const a = sc(0, 2.02, ZB)[1], b = sc(0, 1.6, ZB)[1], g = c.createLinearGradient(0, a, 0, b); g.addColorStop(0, 'rgba(6,4,3,.6)'); g.addColorStop(1, 'rgba(6,4,3,0)'); c.fillStyle = g; c.fillRect(0, a, W, b - a); }

      // ---------- the floor: sand, and a woven rug with its border ----------
      const floor = (z0, z1, alb) => { for (let i = FLOOR.length - 1; i > 0; i--) { const za = FLOOR[i], zb = FLOOR[i - 1]; if (zb - ez < .5 || za > z1 || zb < z0) continue; row((za + zb) / 2, () => 0, () => 0, za, zb, 40, (x) => shade(alb, lit(x, 0, (za + zb) / 2, 0, 1, 0))); } };
      const flat = (x0, z0, x1, z1) => { const q = [sc(x0, 0, z0), sc(x1, 0, z0), sc(x1, 0, z1), sc(x0, 0, z1)]; q.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]))); c.closePath(); };
      const frameOf = (m, wd) => { const x0 = -2.13 + m, x1 = 2.17 - m, z0 = 2.02 + m, z1 = 4.72 - m; flat(x0, z0, x1, z0 + wd); flat(x0, z1 - wd, x1, z1); flat(x0, z0, x0 + wd, z1); flat(x1 - wd, z0, x1, z1); };
      floor(0, 9, SAND);
      c.save(); c.beginPath(); flat(-2.13, 2.02, 2.17, 4.72); c.clip();
      floor(1.9, 4.8, RUG);
      c.fillStyle = 'rgba(8,4,6,.5)'; c.beginPath(); frameOf(.09, .2); c.fill();
      c.beginPath(); // rows of small lozenges in the field
      for (let j = 0; j < 8; j++) for (let i = 0; i < 15; i++) { const x = -1.72 + i * .25 + (j % 2) * .125, z = 2.47 + j * .26; [[0, -.075], [.075, 0], [0, .075], [-.075, 0]].forEach(([dx, dz], k) => { const q = sc(x + dx, 0, z + dz); k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); }
      c.fillStyle = 'rgba(12,5,8,.4)'; c.fill();
      c.fillStyle = `rgba(236,180,104,${(.13 + .05 * one).toFixed(3)})`; c.beginPath(); frameOf(.045, .035); frameOf(.3, .03);
      for (let i = 0; i < 17; i++) { const x = -1.9 + i * .24; flat(x, 2.17, x + .09, 2.25); flat(x, 4.49, x + .09, 4.57); }
      c.fill(); c.restore();
      // the night's pale light coming in at the flap
      c.globalCompositeOperation = 'lighter';
      { const q = sc(0, 0, ZB), g = c.createLinearGradient(0, q[1], 0, sc(0, 0, 4.4)[1]); g.addColorStop(0, 'rgba(70,92,140,.17)'); g.addColorStop(1, 'rgba(70,92,140,0)'); face([[OX[0] + .26, 0, ZB], [OX[1] - .26, 0, ZB], [OX[1] - .1, 0, 4.4], [OX[0] + .2, 0, 4.4]], g); }
      c.globalCompositeOperation = 'source-over';

      // ---------- shadows thrown by the lamp, then the things in the tent, far to near ----------
      const blob = (x, y, rx, ry, a) => { c.save(); c.translate(x, y); c.scale(rx, ry); halo(0, 0, 1, st.dark, a); c.restore(); };
      const u = F / (ZF - ez), ub = F / (ZB - ez);
      { const a = sc(1.95, .62, ZB); blob(a[0], a[1], 1.25 * ub, 1.15 * ub, .5); const b = sc(-2.1, .62, ZB); c.save(); c.beginPath(); c.rect(0, 0, Math.max(0, sc(OX[0], 0, ZB)[0]), H); c.clip(); blob(b[0], b[1], 1.2 * ub, 1.1 * ub, .5 * one); c.restore(); }
      bedding();
      poles();
      const fa = sc(ALI[0], 0, ALI[1]), fh = sc(HASAN[0], 0, HASAN[1]), h = 1.8 * u;
      blob(fa[0] + .12 * u, fa[1], .75 * u, .16 * u, .75);
      if (one > 0) blob(fh[0] - .12 * u, fh[1], .75 * u, .16 * u, .75 * son);
      { const q = sc(...LAMP); c.globalCompositeOperation = 'lighter'; halo(q[0] + .11 * u, q[1], (1.15 + .75 * one) * u, st.fire, .34 + .2 * one); c.globalCompositeOperation = 'source-over'; }
      const famb = .74 + .1 * one;
      const heads = [];
      if (son > 0) heads.push([Holy.draw(c, { who: 'hasan', pose: 'sit', x: fh[0], y: fh[1], h: h * .98, t, amb: famb, alpha: son, seed: 2 }), son]);

      // the pen: where the line has got to
      const row0 = Math.min(STEPS.length - 1, Math.floor(w)), fr = w >= STEPS.length ? 1 : w - row0, writing = pp > STEPS[0] - .02 && pp < .66;
      const onSheet = (uu, s) => { // across the sheet 0..1, and along it from the pen towards the reader
        const x = mix(SHEET[0], SHEET[1], uu), d = PENZ - DESK.z0, y = DESK.y + .004;
        if (s <= d) return [x, y, PENZ - s];
        if (s <= d + DESK.y) return [x, y - (s - d), DESK.z0 - .012 - .02 * Math.sin((s - d) / DESK.y * Math.PI)];
        return [x, .008, DESK.z0 - .012 - (s - d - DESK.y)];
      };
      const nib = onSheet(mix(.07, .93, fr), (w - row0) * PITCH);
      if (writing) nib[1] += .012 * (1 - Math.abs(Math.sin(w * 26)));
      const rest = smooth(seg(pp, .63, .7)), hand = [mix(nib[0] - .06, .34, rest), mix(nib[1] + .1, DESK.y + .05, rest), mix(nib[2] + .05, 3.1, rest)];
      const other = [SHEET[1] + .13, DESK.y + .035, 3.06], lay = DESK.y + .012;
      const arm = (P) => { const q = sc(...P); return [(q[0] - fa[0]) / h, (q[1] - fa[1]) / h]; };
      const oA = { who: 'ali', pose: 'sit', x: fa[0], y: fa[1], h, t: 0, amb: famb, arms: [arm(hand), arm(other)] };
      heads.push([Holy.draw(c, oA), 1]);
      desk();
      { // his sleeves come over the desk: the same figure again, only where the sleeves are
        const r = h * .072, sw = h * .125 * 1.14, sy = fa[1] - h * .6 + r * 3.65;
        c.save(); c.beginPath();
        oA.arms.forEach(([dx, dy], i) => { const a = [fa[0] + (i ? 1 : -1) * sw * .92, sy], b = [fa[0] + dx * h, fa[1] + dy * h], an = Math.atan2(b[1] - a[1], b[0] - a[0]), k = r * .62, k2 = r * .45; c.moveTo(a[0] - Math.sin(an) * k, a[1] + Math.cos(an) * k); c.lineTo(a[0] + Math.sin(an) * k, a[1] - Math.cos(an) * k); c.lineTo(b[0] + Math.sin(an) * k2, b[1] - Math.cos(an) * k2); c.arc(b[0], b[1], k2, an - Math.PI / 2, an + Math.PI / 2); c.closePath(); });
        c.clip(); Holy.draw(c, { ...oA, glow: 0 }); c.restore();
      }
      pen();
      lamp();
      { const q = sc(...LAMP); c.globalCompositeOperation = 'lighter'; halo(q[0] + .11 * u, q[1], 1.35 * u, st.fire, .12 + .06 * one); c.globalCompositeOperation = 'source-over'; } // the lamp on the near sides of the two

      // ---------- the air: a soft light at each disc, dust ----------
      c.globalCompositeOperation = 'lighter';
      heads.forEach(([q, a]) => q && halo(q.x, q.y, 6.5 * q.r, st.fire, (.1 + .1 * one) * a));
      c.fillStyle = '#ffd6a0';
      st.motes.forEach(([x, y, z, ph, m]) => { const q = sc(x + .15 * Math.sin(t * .13 + ph), y + .12 * Math.sin(t * .09 + ph * 2), z), d2 = (x - LAMP[0]) ** 2 + (y - LAMP[1]) ** 2; c.globalAlpha = Math.min(.45, .3 * m * LI / (1 + d2 * 3)); const s = Math.max(1, .008 * F / q[2]); c.fillRect(q[0], q[1], s, s); });
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';

      // ---------- the frame: dark above for the words, dark edges, a fine grain ----------
      const tg = c.createLinearGradient(0, 0, 0, H * .56);
      tg.addColorStop(0, `rgba(8,5,4,${tall ? .55 : .45})`); tg.addColorStop(.7, `rgba(8,5,4,${tall ? .42 : .2})`); tg.addColorStop(1, 'rgba(8,5,4,0)');
      c.fillStyle = tg; c.fillRect(0, 0, W, H * .56);
      const vg = c.createRadialGradient(W / 2, H * .7, Math.min(W, H) * .4, W / 2, H * .7, Math.max(W, H) * .78);
      vg.addColorStop(0, 'rgba(5,3,2,0)'); vg.addColorStop(1, 'rgba(5,3,2,.5)');
      c.fillStyle = vg; c.fillRect(0, 0, W, H);
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;

      // ================= the parts =================
      function outside() { // the camp asleep: sky, hills, the road, tents, two tethered horses, a fire gone to embers
        const [x0, x1] = OX, a = sc(x0, FLAP, ZB), b = sc(x1, 0, ZB), g0 = b[1], inf = (sx, sy) => [CX + sx * F, hy - sy * F], at = (k, z) => ex + (mix(x0, x1, k) - ex) * (z - ez) / (ZB - ez); // at: a place out there seen through share k of the flap
        c.save(); c.beginPath(); c.rect(a[0], a[1], b[0] - a[0], g0 - a[1]); c.clip();
        let g = c.createLinearGradient(0, a[1], 0, hy); g.addColorStop(0, '#0a1024'); g.addColorStop(1, '#2b3a5c'); c.fillStyle = g; c.fillRect(a[0], a[1], b[0] - a[0], hy - a[1] + 1);
        c.fillStyle = '#eef0f4';
        st.stars.forEach(([sx, sy, mg, k]) => { const q = inf(sx, sy), s = (.8 + 1.7 * mg) * px1; c.globalAlpha = (.3 + .7 * mg) * (.8 + .2 * Math.sin(t * (1 + k * 2) + k * 50)) * c01(sy * 22); c.fillRect(q[0], q[1], s, s); });
        c.globalAlpha = 1;
        [[.032, '#26334f', 9, 0], [.018, '#1b2640', 14, 2]].forEach(([hh, col, f, ph]) => { c.beginPath(); c.moveTo(a[0], hy + 2); for (let X = a[0]; X <= b[0] + 6; X += 6) { const s = (X - CX) / F; c.lineTo(X, hy - F * hh * (.62 + .38 * Math.sin(s * f + ph) + .14 * Math.sin(s * f * 3.1 + ph))); } c.lineTo(b[0] + 6, hy + 2); c.closePath(); c.fillStyle = col; c.fill(); });
        g = c.createLinearGradient(0, hy, 0, g0); g.addColorStop(0, '#26314a'); g.addColorStop(1, '#161a26'); c.fillStyle = g; c.fillRect(a[0], hy, b[0] - a[0], g0 - hy + 1);
        // the road, pale, winding off to the hills
        c.beginPath(); const L = [], R = []; for (let k = 0; k <= 14; k++) { const z = 5.5 * (24 ** (k / 14)), m = at(.5, z) + (.15 + z * .035) * Math.sin(k * .62), wd = .55; L.push([m - wd, 0, z]); R.push([m + wd, 0, z]); } path([...L, ...R.reverse()]); c.closePath(); c.fillStyle = 'rgba(120,128,150,.3)'; c.fill();
        const tent = (x, z, wd, hh, col, edge) => { const q = sc(x, 0, z), s = F / q[2]; c.beginPath(); c.moveTo(q[0] - wd * s, q[1]); c.lineTo(q[0] - wd * .82 * s, q[1] - hh * .55 * s); c.quadraticCurveTo(q[0] - wd * .5 * s, q[1] - hh * .68 * s, q[0] - wd * .3 * s, q[1] - hh * s); c.quadraticCurveTo(q[0], q[1] - hh * .8 * s, q[0] + wd * .3 * s, q[1] - hh * s); c.quadraticCurveTo(q[0] + wd * .5 * s, q[1] - hh * .68 * s, q[0] + wd * .82 * s, q[1] - hh * .55 * s); c.lineTo(q[0] + wd * s, q[1]); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = edge; c.lineWidth = px1; c.stroke(); };
        tent(at(.3, 40), 40, 3.4, 2.6, '#1c2640', 'rgba(150,170,215,.2)'); tent(at(.78, 36), 36, 3.2, 2.6, '#1a2338', 'rgba(150,170,215,.2)'); tent(at(.14, 25), 25, 2.6, 2.6, '#141b2d', 'rgba(150,170,215,.3)');
        horse(at(.3, 21), 21, 1, '#111625', 1); horse(at(.7, 17), 17, -1, '#0c0f1a', 2);
        { const q = sc(at(.46, 13), .05, 13), s = F / q[2], f = .8 + .2 * Math.sin(t * 3.7); c.globalCompositeOperation = 'lighter'; halo(q[0], q[1], 1.5 * s, st.fire, .5 * f); halo(q[0], q[1], .34 * s, st.fire, f); c.globalCompositeOperation = 'source-over'; }
        c.restore();
        // the flap tied back on either side
        [[x0, 1], [x1, -1]].forEach(([x, d]) => {
          const P = (dx, y) => sc(x + dx * d, y, ZB - .02), q = [P(-.2, 2), P(.44, FLAP + .02), P(.36, 1.3), P(.1, .92), P(.2, .45), P(.26, 0), P(-.2, 0)];
          c.beginPath(); c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.quadraticCurveTo(q[2][0], q[2][1], q[3][0], q[3][1]); c.quadraticCurveTo(q[4][0], q[4][1], q[5][0], q[5][1]); c.lineTo(q[6][0], q[6][1]); c.closePath();
          const e = lit(x, .9, ZB, -.2 * d, 0, -1), g2 = c.createLinearGradient(q[0][0], 0, q[1][0], 0);
          g2.addColorStop(0, rgb(shade([.24, .17, .12], e))); g2.addColorStop(.4, rgb(shade([.42, .31, .21], e))); g2.addColorStop(1, rgb(shade([.2, .15, .11], e))); c.fillStyle = g2; c.fill();
          c.strokeStyle = 'rgba(110,132,185,.32)'; c.lineWidth = 1.4 * px1; c.beginPath(); c.moveTo(q[1][0], q[1][1]); c.quadraticCurveTo(q[2][0], q[2][1], q[3][0], q[3][1]); c.quadraticCurveTo(q[4][0], q[4][1], q[5][0], q[5][1]); c.stroke();
          c.strokeStyle = 'rgba(8,5,3,.5)'; c.lineWidth = 1.6 * px1; c.beginPath();
          [.02, .13, .25, .36].forEach((k, i) => { const A = P(k, FLAP + .02), B = P(k * .6, 1.3), C = P(-.08 + i * .045, .92), D = P(-.12 + i * .09, 0); c.moveTo(A[0], A[1]); c.quadraticCurveTo(B[0], B[1], C[0], C[1]); c.lineTo(D[0], D[1]); }); c.stroke();
          const A = P(-.16, .95), B = P(.12, .9); c.strokeStyle = rgb(shade(RUGB, e)); c.lineWidth = Math.max(2, .045 * F / (ZB - ez)); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
        });
      }
      function horse(x, z, d, col, k) { // standing asleep, the head low, a rope to its peg
        const q = sc(x, 0, z), s = F / q[2], P = (a, b) => [q[0] + a * d * s, q[1] - b * s], nod = .02 * Math.sin(t * .5 + k * 2);
        c.fillStyle = c.strokeStyle = col; c.lineCap = 'round';
        [[-.62, .1], [-.5, -.04], [.44, .06], [.56, -.03]].forEach(([a, o]) => { const A = P(a, .85), B = P(a + o, .42), C = P(a + o * .4, 0); c.lineWidth = .13 * s; c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.stroke(); c.lineWidth = .075 * s; c.beginPath(); c.moveTo(...B); c.lineTo(...C); c.stroke(); });
        c.beginPath(); c.moveTo(...P(-.76, 1.2)); c.bezierCurveTo(...P(-.7, 1.5), ...P(-.3, 1.42), ...P(0, 1.38)); c.bezierCurveTo(...P(.25, 1.36), ...P(.4, 1.55), ...P(.62, 1.6));
        c.quadraticCurveTo(...P(.95, 1.62 + nod), ...P(1.06, 1.42 + nod)); c.lineTo(...P(1.3, .98 + nod)); c.quadraticCurveTo(...P(1.3, .86 + nod), ...P(1.17, .88 + nod)); c.lineTo(...P(.96, 1.16 + nod));
        c.quadraticCurveTo(...P(.8, 1.2), ...P(.7, .95)); c.quadraticCurveTo(...P(.55, .72), ...P(.1, .72)); c.bezierCurveTo(...P(-.3, .7), ...P(-.45, .76), ...P(-.62, .74)); c.quadraticCurveTo(...P(-.8, .9), ...P(-.76, 1.2)); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(...P(.98, 1.5 + nod)); c.lineTo(...P(1.03, 1.68 + nod)); c.lineTo(...P(1.08, 1.47 + nod)); c.fill();
        c.lineWidth = .09 * s; c.beginPath(); c.moveTo(...P(-.75, 1.22)); c.quadraticCurveTo(...P(-.95, 1), ...P(-.86, .45)); c.stroke();
        c.strokeStyle = 'rgba(150,172,220,.42)'; c.lineWidth = px1 * 1.2; c.beginPath(); c.moveTo(...P(-.74, 1.27)); c.bezierCurveTo(...P(-.66, 1.49), ...P(-.3, 1.42), ...P(0, 1.38)); c.bezierCurveTo(...P(.25, 1.36), ...P(.4, 1.55), ...P(.62, 1.6)); c.stroke();
        c.strokeStyle = 'rgba(110,120,150,.4)'; c.beginPath(); c.moveTo(...P(1.22, .95 + nod)); c.quadraticCurveTo(...P(1.4, .3), ...P(1.75, 0)); c.stroke();
      }
      function poles() { // two uprights under the ridge pole, lit on the side of the lamp
        const wood = [.42, .28, .16], y = sc(0, RIDGE[1] - .1, RIDGE[0])[1], hh = .09 * F / (RIDGE[0] - ez), g0 = c.createLinearGradient(0, 0, W, 0);
        for (let i = 0; i <= 16; i++) g0.addColorStop(i / 16, rgb(shade(wood, lit(ex + (W * i / 16 - CX) * (RIDGE[0] - ez) / F, RIDGE[1], RIDGE[0], 0, -1, 0))));
        c.fillStyle = g0; c.fillRect(0, y - hh, W, hh);
        [-2.45, 2.45].forEach((x) => {
          const a = sc(x, 0, RIDGE[0]), b = sc(x, RIDGE[1] - .1, RIDGE[0]), hw = .05 * F / a[2], g = c.createLinearGradient(0, a[1], 0, b[1]);
          for (let k = 0; k <= 6; k++) g.addColorStop(k / 6, rgb(shade(wood, lit(x, 2.8 * k / 6, RIDGE[0], 1, 0, 0))));
          blob(a[0] + Math.sign(x) * hw * 2, a[1], hw * 5, hw * 1.2, .7);
          c.fillStyle = g; c.fillRect(a[0] - hw, b[1], hw * 2, a[1] - b[1]);
          const e = c.createLinearGradient(a[0] - hw, 0, a[0] + hw, 0); e.addColorStop(x < 0 ? 0 : 1, 'rgba(6,4,2,.75)'); e.addColorStop(x < 0 ? .7 : .3, 'rgba(6,4,2,0)'); c.fillStyle = e; c.fillRect(a[0] - hw, b[1], hw * 2, a[1] - b[1]);
        });
      }
      function bedding() { // folded blankets and a rolled one on top, set down by the wall
        const q = sc(2.2, 0, 4.75), s = F / q[2], e = lit(1.9, .3, 4.6, -.7, .1, -.6);
        blob(q[0] + .12 * s, q[1], .85 * s, .13 * s, .85);
        const slab = (x0, x1, y0, y1, alb, line) => {
          const X = q[0] + x0 * s, w2 = (x1 - x0) * s, Y = q[1] - y1 * s, hh = (y1 - y0) * s, g = c.createLinearGradient(X, 0, X + w2, 0);
          g.addColorStop(0, rgb(shade(alb, e.map((v) => v * 1.5)))); g.addColorStop(.5, rgb(shade(alb, e))); g.addColorStop(1, rgb(shade(alb, e.map((v) => v * .45))));
          c.fillStyle = g; c.beginPath(); c.roundRect(X, Y, w2, hh, hh * .45); c.fill();
          c.strokeStyle = 'rgba(8,4,3,.5)'; c.lineWidth = px1; c.beginPath(); c.moveTo(X + hh * .3, Y + hh * .5); c.lineTo(X + w2 - hh * .2, Y + hh * .52); c.stroke();
          if (line) { c.fillStyle = rgb(shade(RUGB, e), .8); [.2, .26, .72, .78].forEach((k) => c.fillRect(X + w2 * k, Y + px1, .025 * s, hh - 2 * px1)); }
        };
        slab(-.55, .6, 0, .15, [.34, .24, .16], 0); slab(-.5, .55, .14, .29, [.36, .12, .09], 1); slab(-.52, .52, .28, .41, [.3, .27, .2], 0);
        slab(-.42, .46, .4, .66, [.42, .3, .19], 1);
        const X = q[0] - .33 * s, Y = q[1] - .53 * s; c.strokeStyle = 'rgba(10,5,3,.6)'; c.beginPath(); for (let k = 0; k <= 40; k++) { const a = k * .42, r = .105 * s * (1 - k / 44); c.lineTo(X + Math.cos(a) * r * .55, Y + Math.sin(a) * r); } c.stroke();
      }
      function desk() {
        const D = DESK, wood = [.46, .29, .16], y1 = D.y - .05;
        { const a = sc(D.x0, 0, D.z0), b = sc(D.x1, 0, D.z0); blob((a[0] + b[0]) / 2 + .08 * u, a[1] - .05 * u, (b[0] - a[0]) * .62, .17 * u, .85); }
        [D.x0 + .03, D.x1 - .1].forEach((x) => face([[x, 0, D.z0 + .04], [x + .07, 0, D.z0 + .04], [x + .07, y1, D.z0 + .04], [x, y1, D.z0 + .04]], rgb(shade(wood, lit(x, .2, D.z0, -.8, 0, -.3).map((v) => v * .45)))));
        const strip = (P, n, f) => { const a = sc(D.x0, P[0][0], P[0][1]), b = sc(D.x1, P[0][0], P[0][1]), g = c.createLinearGradient(a[0], 0, b[0], 0); for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, rgb(shade(wood, lit(mix(D.x0, D.x1, k / 8), D.y, P[0][1], ...n).map((v) => v * f)))); face([[D.x0, ...P[0]], [D.x1, ...P[0]], [D.x1, ...P[1]], [D.x0, ...P[1]]], g); };
        strip([[y1, D.z0], [D.y, D.z0]], [-.4, .3, -1], .42);
        strip([[D.y, D.z0], [D.y, D.z1]], [0, 1, 0], .62);
        // the sheet: what is written slides over the edge and down
        const tail = w * PITCH + .07, S0 = -.13, edge = PENZ - D.z0, eS = (s) => { const P = onSheet(.5, s), hang = s > edge && s <= edge + D.y; return shade([.86, .74, .53], lit(P[0], P[1], P[2], hang ? -.35 : 0, hang ? .3 : 1, hang ? -.9 : 0).map((v) => v * (hang ? 1.02 : .8) + .05)); };
        const cuts = [S0]; for (let s = S0 + .03; s < tail; s += .03) cuts.push(s); cuts.push(tail);
        for (let i = 0; i < cuts.length - 1; i++) face([onSheet(0, cuts[i]), onSheet(1, cuts[i]), onSheet(1, cuts[i + 1] + .003), onSheet(0, cuts[i + 1] + .003)], rgb(eS((cuts[i] + cuts[i + 1]) / 2)));
        c.strokeStyle = 'rgba(28,15,7,.88)'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.max(.8, .0062 * F / (D.z0 - ez));
        c.beginPath();
        for (let i = 0; i <= row0; i++) st.ink[i].forEach(([a, l, k]) => { const to = i < row0 ? 1 : c01((mix(.07, .93, fr) - a) / l); if (to <= 0) return; for (let j = 0; j <= 6 * to; j++) { const q = sc(...onSheet(a + l * j / 6, (w - i) * PITCH + k[j] * .018)); j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } });
        c.stroke();
        { // the inkwell, on his right hand
          const q = sc(.24, D.y, 2.95), s = F / q[2]; c.fillStyle = rgb(shade([.3, .19, .12], lit(.24, D.y, 2.95, -1, .4, 0))); c.beginPath(); c.ellipse(q[0], q[1] - .01 * s, .04 * s, .017 * s, 0, 0, TAU); c.fill(); c.fillRect(q[0] - .034 * s, q[1] - .06 * s, .068 * s, .055 * s); c.beginPath(); c.ellipse(q[0], q[1] - .06 * s, .034 * s, .011 * s, 0, 0, TAU); c.fillStyle = '#080504'; c.fill(); c.strokeStyle = 'rgba(255,196,120,.6)'; c.lineWidth = px1; c.stroke(); }
      }
      function pen() { // a cut reed; laid on the desk when the letter is done
        const a = sc(mix(nib[0], .44, rest), mix(nib[1], lay, rest), mix(nib[2], 2.86, rest)), b = sc(mix(nib[0] - .09, .26, rest), mix(nib[1] + .19, lay, rest), mix(nib[2] + .06, 2.84, rest));
        c.lineCap = 'round'; c.strokeStyle = 'rgba(20,11,5,.8)'; c.lineWidth = .017 * u; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        c.strokeStyle = '#d9a35c'; c.lineWidth = .01 * u; c.stroke();
      }
      function lamp() { // a clay lamp on a wooden stand, between the two places
        const q = sc(LAMP[0], 0, LAMP[2]), s = F / q[2], y = q[1] - (LAMP[1] - .1) * s, X = q[0];
        blob(X, q[1], .3 * s, .07 * s, .8);
        const g = c.createLinearGradient(X - .03 * s, 0, X + .03 * s, 0); g.addColorStop(0, '#2a180c'); g.addColorStop(.5, '#7a4a24'); g.addColorStop(1, '#2a180c');
        c.fillStyle = g; c.fillRect(X - .02 * s, y, .04 * s, q[1] - y);
        c.beginPath(); c.moveTo(X - .15 * s, q[1] + .02 * s); c.quadraticCurveTo(X - .02 * s, q[1] - .04 * s, X - .02 * s, q[1] - .12 * s); c.lineTo(X + .02 * s, q[1] - .12 * s); c.quadraticCurveTo(X + .02 * s, q[1] - .04 * s, X + .15 * s, q[1] + .02 * s); c.closePath(); c.fill();
        c.fillStyle = '#5a351a'; c.beginPath(); c.ellipse(X, y, .13 * s, .03 * s, 0, 0, TAU); c.fill();
        c.fillStyle = '#8a4f2a'; c.beginPath(); c.moveTo(X - .1 * s, y - .045 * s); c.quadraticCurveTo(X - .08 * s, y, X, y); c.quadraticCurveTo(X + .07 * s, y, X + .13 * s, y - .06 * s); c.lineTo(X + .08 * s, y - .062 * s); c.closePath(); c.fill();
        c.fillStyle = '#d68a4a'; c.beginPath(); c.ellipse(X - .005 * s, y - .052 * s, .095 * s, .018 * s, 0, 0, TAU); c.fill();
        const fx = X + .115 * s, fy = y - .055 * s, fh = (.13 + .05 * one) * s * fl, le = .12 * Math.sin(t * 3.1) * fh * .4;
        c.globalCompositeOperation = 'lighter';
        halo(fx, fy - fh * .4, (.42 + .2 * one) * s, st.fire, .75);
        c.globalCompositeOperation = 'source-over';
        [[1, '#ffb347'], [.62, '#fff3cf']].forEach(([k, col]) => { c.fillStyle = col; c.beginPath(); c.moveTo(fx, fy); c.bezierCurveTo(fx - .042 * s * k, fy - fh * .2 * k, fx - .02 * s * k, fy - fh * .6 * k, fx + le * k, fy - fh * k); c.bezierCurveTo(fx + .022 * s * k, fy - fh * .6 * k, fx + .042 * s * k, fy - fh * .2 * k, fx, fy); c.fill(); });
      }
    },
  };
})();
