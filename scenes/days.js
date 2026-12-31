// الأيّام الثلاثة: his house in Kufa, from the night of the 19th to the night of the 21st. A candle stands in the
// foreground and burns down through the whole scene: it is the clock. Behind it, one picture per panel, kept low and to
// the left (on a phone: under the text), each changing in the dark dip while the panels slide:
//   1 the door open on the court before dawn, stars and a waning moon; Ali outside, the geese coming round him
//   2 a high window over the roofs of Kufa at first light, the mosque beyond them (no strike is shown)
//   3 the room by day: he lies on the bed, al-Hasan and al-Husayn beside him, a few of the family
//   4 the same room at dusk, the family and the chiefs gathered; the book and the sheathed sword by the bed
//   5 the last night: the room empty, the bed covered with a cloth (the body is not drawn), the candle goes out
// Ali and his sons are drawn by scenes/holy.js; everyone else is a faceless robed shape. World in metres: x right,
// y up, z away from the camera. Zero-pitch camera with a shift lens, as in wada and kufa.
(() => {
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const mul = (a, b) => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];
  const sprite = (stops, n = 128) => {
    const c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, n, n);
    return c;
  };
  const gen = (sd) => () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };

  // ---- the room and its court ----
  const RX0 = -3.3, RX1 = 8.7, RZ = 5, RH = 3, WT = .45, PPM = 170;
  const DR = { x0: -2.35, x1: -.85, h: 2.3 }; // the door in the back wall
  const BED = { x0: -.5, x1: 1.62, z0: 3.25, z1: 4.1, y: .42 };
  const CUTS = [.19, .39, .59, .79]; // the middle of each slide: the picture changes here, in the dark
  const BURN = [.02, .96], OUT = [.95, .985]; // the candle's windows, as they were in the page
  const TEXTB = [.6, .55, .67, .87, .64]; // phone: how far down the frame each panel's words reach
  // the hour seen through the door: sky top, middle, horizon; light on the court; stars
  const NIGHT = { top: [5, 8, 20], mid: [11, 17, 38], hor: [28, 36, 66], amb: [.2, .25, .4], star: 1 };
  const FIRST = { top: [9, 14, 34], mid: [32, 40, 74], hor: [112, 92, 104], amb: [.26, .29, .42], star: .5 };
  const DAY = { top: [84, 124, 160], mid: [140, 164, 176], hor: [226, 216, 190], amb: [1.12, 1.02, .85], star: 0 };
  const DUSK = { top: [38, 40, 78], mid: [120, 78, 92], hor: [236, 146, 84], amb: [.6, .4, .34], star: .06 };
  const LATE = { top: [14, 18, 42], mid: [42, 40, 72], hor: [128, 84, 88], amb: [.28, .26, .36], star: .4 };
  const hourMix = (a, b, k) => ({ top: mixc(a.top, b.top, k), mid: mixc(a.mid, b.mid, k), hor: mixc(a.hor, b.hor, k), amb: mixc(a.amb, b.amb, k), star: mix(a.star, b.star, k) });
  // geese: [x, z, facing left, when they reach him, size, wings raised]
  const GEESE = [[-2.42, 7.7, 0, .035, 1, 0], [-.98, 7.9, 1, .045, 1, 0], [-2.2, 6.75, 0, .06, 1, 1], [-1.2, 6.5, 1, .07, 1, 0], [-.62, 8.9, 1, .055, .95, 1]];
  const ROBES = [[92, 74, 58], [70, 62, 66], [112, 94, 72], [58, 62, 58], [84, 58, 46]];
  // the family: [x, z, height m, seated, veiled, robe]; panel 3 has the first two, panel 4 all of them
  const FAMILY = [[1.98, 4.3, 1.62, 1, 1, 1], [1.42, 4.62, 1.6, 1, 1, 3], [2.42, 3.9, 1.7, 1, 0, 0], [2.2, 4.72, 1.74, 0, 0, 2], [-.72, 4.72, 1.72, 0, 0, 1], [1.72, 4.85, 1.76, 0, 0, 4]];

  S.days = {
    init(el, st) {
      st.cv = el.querySelector('canvas');
      st.ctx = st.cv.getContext('2d');
      const r = gen(1940);
      st.warm = sprite([[0, 'rgba(255,240,206,1)'], [.12, 'rgba(255,208,136,.55)'], [.4, 'rgba(240,160,80,.14)'], [1, 'rgba(230,140,70,0)']], 256);
      st.soft = sprite([[0, 'rgba(255,255,255,1)'], [.22, 'rgba(255,255,255,.42)'], [.55, 'rgba(255,255,255,.09)'], [1, 'rgba(255,255,255,0)']]);
      st.shade = sprite([[0, 'rgba(0,0,0,.75)'], [.45, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']], 64);
      st.lm = document.createElement('canvas'); st.lg = st.lm.getContext('2d');
      { // the back wall: courses of mud brick under a worn coat of clay, straw in it
        const w = Math.round((RX1 - RX0) * PPM), h = RH * PPM, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const g = cv.getContext('2d'); g.fillStyle = 'rgb(120,92,66)'; g.fillRect(0, 0, w, h);
        const bw = .4 * PPM, bh = .125 * PPM;
        for (let y = 0, k = 0; y < h; y += bh, k++) for (let x = -(k % 2) * bw / 2; x < w; x += bw) {
          const q = .86 + r() * .24; g.fillStyle = rgb([176 * q, 140 * q, 102 * q]);
          g.fillRect(x + 1.5 + r(), y + 1.5 + r(), bw - 3 - r() * 2, bh - 3 - r() * 1.5);
        }
        for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, q = 14 + r() ** 2 * 90; g.fillStyle = `rgba(${r() < .62 ? '182,148,110' : '104,78,56'},${(.05 + r() * .16).toFixed(3)})`; g.beginPath(); g.ellipse(x, y, q, q * (.35 + r() * .4), (r() - .5) * .8, 0, TAU); g.fill(); }
        g.lineWidth = 1; for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, a = r() * 3, l = 3 + r() * 7; g.strokeStyle = r() < .5 ? 'rgba(222,190,140,.24)' : 'rgba(60,40,26,.24)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
        st.wall = cv;
      }
      st.stars = Array.from({ length: 900 }, () => [r(), r() ** 1.2, r() ** 2.6, r()]);
      st.peb = Array.from({ length: 420 }, () => [-7 + r() * 11, 5.6 + r() * 7.6, .015 + r() ** 2 * .05, r()]);
      st.dirt = Array.from({ length: 520 }, () => [RX0 + r() * 7.5, .2 + r() * 4.7, .012 + r() ** 2 * .05, r()]);
      st.palms = [[-4.35, 16, 4.5, 1], [1.5, 18, 5.4, 4], [-6, 19, 5.2, 7]].map(([x, z, h, ph]) => ({ x, z, h, ph, fr: Array.from({ length: 13 }, (_, k) => [(k / 12) * Math.PI * 1.16 - .25 + r() * .12, .85 + r() * .3]) }));
      st.far = Array.from({ length: 13 }, (_, i) => [-13 + i * 2.2 + r(), 20 + r() * 9, 2 + r() * 1.4, 2.8 + r() * 1.9, r()]);
      // the town under the window: flat roofs in rows, far to near, a lane left clear towards the mosque
      st.town = [];
      for (let z = 60; z > 17; z -= 5.4 + r()) for (let x = -52 + r() * 4; x < 52;) {
        const w = 4.6 + r() * 4.2, d = 3.6 + r() * 1.8;
        if (Math.abs(x + w / 2 + 3 + (z - 20) * .02) > 2.6 && r() > .07) st.town.push({ x0: x, x1: x + w, z0: z, z1: z + d, h: 2.9 + r() * 1.9 + (r() < .16 ? 1.8 : 0), q: .82 + r() * .32, win: r(), u: .2 + r() * .6 });
        x += w + .25 + r() * .8;
      }
      st.mist = Array.from({ length: 9 }, () => [r(), r(), r()]);
      st.folds = Array.from({ length: 13 }, () => r());
    },

    frame(p, t, el, st) {
      fit(st.cv);
      const c = st.ctx, W = st.cv.width, H = st.cv.height, W2 = W / 2, m = Math.min(W, H);
      const pp = Math.min(1.05, Math.max(-.05, p)), tall = W < H * .8;
      const beat = CUTS.filter((q) => pp >= q).length;
      const bk = seg(pp, beat ? CUTS[beat - 1] : -.05, beat < 4 ? CUTS[beat] : 1.05); // how far into this picture
      const dip = Math.max(...CUTS.map((q) => smooth(1 - Math.min(1, Math.abs(pp - q) / .042))));
      const burn = seg(pp, ...BURN), flame = 1 - smooth(seg(pp, ...OUT)), last = seg(pp, .84, .95);
      const fl = 1 + (.05 + .13 * last) * Math.sin(t * 8.3) * Math.sin(t * 3.1 + 1) - .22 * last;
      const glowK = flame * fl;

      // ---- camera: door picture, or the room; the window has its own ----
      const F = tall ? Math.min(H * .86, W * 1.9) : Math.min(H * 1.18, W * .75);
      let cx, cy, cz, ox, hy;
      if (beat === 0) { // close to the door, creeping towards it
        cx = -1.38; cz = mix(1.62, 1.98, smooth(bk)); cy = tall ? .95 : 1.45; ox = (tall ? .56 : .285) * W;
        hy = (tall ? .94 : .9) * H - cy * F / 3.2;
      } else {
        const e = beat === 4 ? smooth(bk) * .5 : beat === 3 ? .3 + .15 * bk : .3 * bk;
        cx = tall ? .42 : .45; cz = (tall ? -3 : -2.5) + e; cy = tall ? 1.25 : 1.4; ox = (tall ? (beat === 4 ? .5 : .6) : beat === 3 ? .325 : .305) * W;
        hy = (tall ? .9 : .83) * H - cy * F / (tall ? 6.4 : 5.9);
      }
      const P = (x, y, z) => { const k = F / Math.max(.05, z - cz); return [ox + (x - cx) * k, hy + (cy - y) * k, k]; };
      const poly = (pts, g = c) => { g.beginPath(); pts.forEach((v, i) => { const q = P(v[0], v[1], v[2]); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); };
      const halo = (x, y, R, img, a) => { if (a <= .004) return; c.globalAlpha = Math.min(1, a); c.drawImage(img, x - R, y - R, R * 2, R * 2); c.globalAlpha = 1; };
      const NZ = cz + .35;

      // ---- the candle: where it stands and how much is left of it ----
      const CX = (tall ? .072 : .066) * W, CB = (tall ? .968 : .905) * H, CW = tall ? W * .036 : H * .032;
      const CH = mix(tall ? .19 : .31, tall ? .022 : .035, burn) * H, FX = CX, FY = CB - CH - CW * .9;

      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      const hour = beat === 0 ? hourMix(NIGHT, FIRST, .55 * smooth(seg(pp, .08, .19)))
        : beat === 2 ? hourMix(DAY, DUSK, .3 * bk) : beat === 3 ? hourMix(DUSK, LATE, smooth(bk)) : hourMix(NIGHT, FIRST, .8 * smooth(seg(pp, .88, 1.02)));
      if (beat === 1) town(); else { room(); if (beat > 1) bedside(); }

      // ---- the frame: vignette, the dark the words stand on, the dip while the panels slide ----
      const vg = c.createRadialGradient(tall ? W2 : W * .3, H * .62, m * .3, tall ? W2 : W * .34, H * .6, Math.hypot(W, H) * .7);
      vg.addColorStop(0, 'rgba(4,4,8,0)'); vg.addColorStop(1, 'rgba(4,4,8,.66)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      if (tall) {
        const en = document.documentElement.classList.contains('en'), b = en ? .88 : TEXTB[beat], g = c.createLinearGradient(0, 0, 0, H); // with English on, the words reach the foot of the frame
        g.addColorStop(0, 'rgba(6,6,10,.76)'); g.addColorStop(b - .07, `rgba(6,6,10,${en || beat === 3 ? .8 : .7})`); g.addColorStop(Math.min(1, b + .07), 'rgba(6,6,10,.08)'); g.addColorStop(1, 'rgba(6,6,10,.12)');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
      } else {
        let g = c.createLinearGradient(W * .4, 0, W, 0);
        g.addColorStop(0, 'rgba(7,7,11,0)'); g.addColorStop(.22, 'rgba(7,7,11,.6)'); g.addColorStop(1, 'rgba(7,7,11,.78)'); c.fillStyle = g; c.fillRect(W * .4, 0, W * .6, H);
        g = c.createLinearGradient(0, 0, 0, H * .24); g.addColorStop(0, 'rgba(6,6,11,.72)'); g.addColorStop(.55, 'rgba(6,6,11,.42)'); g.addColorStop(1, 'rgba(6,6,11,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * .24);
      }
      if (dip > 0) { c.fillStyle = `rgba(6,6,10,${(.97 * dip).toFixed(3)})`; c.fillRect(0, 0, W, H); }
      candle();
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;

      // ================= the room =================
      function room() {
        const day = beat === 2 ? 1 - .35 * bk : beat === 3 ? .5 * (1 - smooth(bk)) : 0;
        const cool = beat === 0 ? .3 : beat === 4 ? .25 + .75 * (1 - flame) : 0; // starlight in at the door
        const [wx0, wy0, s] = P(RX0, RH, RZ), wy1 = P(0, 0, RZ)[1], wx1 = P(RX1, 0, RZ)[0];
        // roof: fronds, and the palm trunks that carry them
        c.fillStyle = 'rgb(74,54,36)'; c.fillRect(0, 0, W, H);
        for (let i = 9; i >= 0; i--) {
          const z = .3 + i * .5; if (z < NZ) continue;
          const [, a, k] = P(0, RH, z), b = P(0, RH - .16, z)[1]; if (b < 0) continue;
          const g = c.createLinearGradient(0, a - .04 * k, 0, b); g.addColorStop(0, 'rgb(40,27,18)'); g.addColorStop(.45, 'rgb(146,108,72)'); g.addColorStop(1, 'rgb(84,58,38)');
          c.fillStyle = 'rgba(20,12,8,.5)'; c.fillRect(0, b, W, .07 * k); c.fillStyle = g; c.fillRect(0, a - .04 * k, W, b - a + .04 * k);
        }
        c.drawImage(st.wall, wx0, wy0, wx1 - wx0, wy1 - wy0);
        { const g = c.createLinearGradient(0, wy0, 0, wy0 + .5 * s); g.addColorStop(0, 'rgba(14,8,5,.62)'); g.addColorStop(1, 'rgba(14,8,5,0)'); c.fillStyle = g; c.fillRect(0, wy0, W, .5 * s); }
        { const g = c.createLinearGradient(0, wy1 - .3 * s, 0, wy1); g.addColorStop(0, 'rgba(14,8,5,0)'); g.addColorStop(1, 'rgba(14,8,5,.5)'); c.fillStyle = g; c.fillRect(0, wy1 - .3 * s, W, .3 * s); }
        // floor: beaten earth, a palm-leaf mat under the bed
        { const g = c.createLinearGradient(0, wy1, 0, H); g.addColorStop(0, 'rgb(122,96,70)'); g.addColorStop(1, 'rgb(150,120,88)'); c.fillStyle = g; c.fillRect(0, wy1, W, H - wy1); }
        if (wx0 > 0) { // the left wall
          poly([[RX0, 0, NZ], [RX0, 0, RZ], [RX0, RH, RZ], [RX0, RH, NZ]]); c.fillStyle = 'rgb(134,102,72)'; c.fill();
          c.strokeStyle = 'rgba(40,26,16,.3)'; c.lineWidth = Math.max(1, H / 900); c.beginPath();
          for (let y = .125; y < RH; y += .125) { const a = P(RX0, y, NZ), b = P(RX0, y, RZ); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
          c.stroke();
        }
        c.beginPath(); st.dirt.forEach(([x, z, w]) => { if (z < NZ) return; const [X, Y, k] = P(x, 0, z); if (Y > H || X > W * .62) return; c.moveTo(X + w * k * .6, Y); c.ellipse(X, Y, w * k * .6, Math.max(.6, w * k * .16), 0, 0, TAU); }); c.fillStyle = 'rgba(52,36,24,.34)'; c.fill();
        if (beat > 1) {
          poly([[-1.15, 0, 2.55], [2.95, 0, 2.55], [2.95, 0, 4.85], [-1.15, 0, 4.85]]); c.fillStyle = 'rgb(158,126,88)'; c.fill();
          c.save(); c.clip(); c.strokeStyle = 'rgba(80,54,28,.4)'; c.lineWidth = Math.max(1, H / 900); c.beginPath();
          for (let x = -1.15; x < 2.95; x += .085) { const a = P(x, 0, 2.5), b = P(x, 0, 4.9); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
          for (let z = 2.55; z < 4.85; z += .2) { const a = P(-1.15, 0, z), b = P(2.95, 0, z); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
          c.stroke();
          const a = P(-1.15, 0, 2.74), b = P(2.95, 0, 2.74); c.strokeStyle = 'rgba(122,48,36,.55)'; c.lineWidth = .05 * a[2]; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
          c.restore();
        }

        // the light on all of it: a small light map laid over with multiply
        const lw = Math.ceil(W / 4), lh = Math.ceil(H / 4), g = st.lg;
        if (st.lm.width !== lw || st.lm.height !== lh) { st.lm.width = lw; st.lm.height = lh; }
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
        const ash = beat === 4 ? .07 * (1 - flame) : 0, amb = [.075 + .27 * day + ash * .9, .07 + .24 * day + ash, .1 + .18 * day + ash * 1.5]; g.fillStyle = rgb(amb.map((v) => v * 255)); g.fillRect(0, 0, lw, lh);
        g.setTransform(lw / W, 0, 0, lh / H, 0, 0); g.globalCompositeOperation = 'lighter';
        const pool = (x, y, R, sq, col, a) => { if (a <= .004) return; g.save(); g.translate(x, y); g.scale(1, sq); const q = g.createRadialGradient(0, 0, 0, 0, 0, R); [0, .15, .3, .5, .75, 1].forEach((o) => q.addColorStop(o, rgb(col, (a * (1 - o) ** 1.4 / (1 + 5 * o * o)).toFixed(4)))); g.fillStyle = q; g.fillRect(-R, -R, R * 2, R * 2); g.restore(); };
        const dk = 1 - .55 * day; // the candle matters less by day
        pool(FX, FY, H * (tall ? .5 : .95), .9, [255, 172, 96], .95 * glowK * dk);
        g.save(); g.beginPath(); g.rect(0, wy1, W, H); g.clip(); pool(FX + W * .06, CB, H * (tall ? .5 : .85), .34, [255, 172, 104], .42 * glowK * dk); g.restore();
        // the door's light along the floor, and a little on the wall round it
        const dc = hour.amb.map((v) => v * 255), sk = beat === 3 ? 1.1 : .55, dl = Math.max(day, cool);
        g.save(); g.beginPath(); g.rect(0, wy1, W, H); g.clip();
        [[0, .5], [.1, .3], [.22, .2]].forEach(([w, a]) => { // soft-edged: three widths, laid over each other
          const zn = Math.max(1.6, NZ), n = [[DR.x0 - w, 0, RZ], [DR.x1 + w, 0, RZ], [DR.x1 + sk * 3 + w * 2, 0, zn], [DR.x0 + sk * 3 - w * 2, 0, zn]];
          poly(n, g); const q = g.createLinearGradient(0, wy1, 0, P(0, 0, zn)[1]); q.addColorStop(0, rgb(dc, (a * dl * 1.15).toFixed(3))); q.addColorStop(1, rgb(dc, 0)); g.fillStyle = q; g.fill();
        });
        g.restore();
        const [mx, my] = P((DR.x0 + DR.x1) / 2, 1.1, RZ); pool(mx, my, 2.2 * s, 1, dc, .3 * dl);
        if (beat === 2 || beat === 3) { const [hx, hyy] = P(-.1, .8, 4); pool(hx, hyy, 2.4 * s, .8, [255, 206, 140], .34); }
        c.globalCompositeOperation = 'multiply'; c.drawImage(st.lm, 0, 0, W, H); c.globalCompositeOperation = 'source-over';

        door(dl, s);
      }
      function door(dl, s) {
        const zi = RZ, zo = RZ + WT, { x0, x1, h } = DR;
        const A = P(x0, h, zi), B = P(x1, 0, zi), a = P(x0, h, zo), b = P(x1, 0, zo);
        c.save(); c.beginPath(); c.rect(A[0], A[1], B[0] - A[0], B[1] - A[1]); c.clip();
        court(a[0], b[0]);
        // the thickness of the wall: each side takes the sky's light at its outer edge and the candle's at its inner one
        const out = mul([176, 140, 104], hour.amb), inn = (k) => mul([190, 146, 100], [.08 + .62 * k * glowK, .07 + .42 * k * glowK, .09 + .24 * k * glowK]);
        const side = (xs, xo, k) => { const g = c.createLinearGradient(xs, 0, xo, 0); g.addColorStop(0, rgb(mixc(inn(k), out, .15))); g.addColorStop(1, rgb(out)); return g; };
        if (a[0] > A[0]) { c.fillStyle = side(A[0], a[0], .15); poly([[x0, 0, zi], [x0, 0, zo], [x0, h, zo], [x0, h, zi]]); c.fill(); }
        if (b[0] < B[0]) { c.fillStyle = side(B[0], b[0], beat === 0 ? .75 : .4); poly([[x1, 0, zi], [x1, 0, zo], [x1, h, zo], [x1, h, zi]]); c.fill(); }
        poly([[x0, 0, zi], [x1, 0, zi], [x1, 0, zo], [x0, 0, zo]]); c.fillStyle = rgb(mixc(out, inn(.6), .4)); c.fill();
        poly([[x0, h, zi], [x1, h, zi], [x1, h, zo], [x0, h, zo]]); c.fillStyle = rgb(mul(out, [.35, .3, .28])); c.fill();
        c.restore();
        // the wooden lintel and the worn edge of the doorway
        const L = P(x0 - .22, h + .2, zi), R = P(x1 + .22, h, zi), wl = .1 + .5 * glowK, g = c.createLinearGradient(L[0], 0, R[0], 0);
        const wood = (k) => rgb(mul([126, 86, 52], [k * wl + .06 + .4 * dl * hour.amb[0], k * wl * .7 + .06 + .4 * dl * hour.amb[1], k * wl * .45 + .08 + .4 * dl * hour.amb[2]])); g.addColorStop(0, wood(1)); g.addColorStop(1, wood(.45));
        c.fillStyle = g; c.fillRect(L[0], L[1], R[0] - L[0], R[1] - L[1]);
        c.strokeStyle = 'rgba(10,6,4,.35)'; c.lineWidth = Math.max(1, .012 * s); c.beginPath(); [.3, .62].forEach((k) => { const y = mix(L[1], R[1], k); c.moveTo(L[0], y); c.lineTo(R[0], y + .01 * s); }); c.stroke();
        c.strokeStyle = `rgba(255,196,124,${(.3 * glowK * (beat === 0 ? 1 : .5)).toFixed(3)})`; c.lineWidth = Math.max(1, .014 * s); c.beginPath(); c.moveTo(B[0], A[1]); c.lineTo(B[0], B[1]); c.stroke();
      }

      // ================= the court through the door =================
      function court(xl, xr) {
        const hz = hy, am = hour.amb, night = hour.star > .3;
        const g = c.createLinearGradient(0, Math.min(0, hz - H * .5), 0, hz); g.addColorStop(0, rgb(hour.top)); g.addColorStop(.6, rgb(hour.mid)); g.addColorStop(1, rgb(hour.hor));
        c.fillStyle = g; c.fillRect(xl - 9, 0, xr - xl + 99, hz + 2);
        if (hour.star > .02) {
          c.fillStyle = '#efeadc'; const w = tall ? W : W * .6, u = Math.max(1, m / 900);
          st.stars.forEach(([a, b, mg, ph]) => { const x = a * w, y = b * hz; if (x < xl - 2 || x > xr) return; const z = (.8 + 1.7 * mg) * u; c.globalAlpha = hour.star * (.25 + .75 * mg) * (.75 + .25 * Math.sin(t * (1 + ph * 2) + ph * 50)) * c01((hz - y) / (H * .1)); c.fillRect(x, y, z, z); });
          c.globalAlpha = 1;
        }
        if (beat === 0) { // the moon of the nineteenth night, past full
          const x = (tall ? .74 : .345) * W, y = (tall ? .3 : .165) * H, R = m * .021;
          c.globalCompositeOperation = 'lighter'; halo(x, y, R * 9, st.soft, .32); c.globalCompositeOperation = 'source-over';
          c.fillStyle = '#ece6d4'; c.beginPath(); c.arc(x, y, R, Math.PI / 2, -Math.PI / 2); c.ellipse(x, y, R * .62, R, 0, -Math.PI / 2, Math.PI / 2); c.fill();
          c.fillStyle = 'rgba(140,144,156,.22)'; [[-.35, -.25, .28], [.12, -.4, .2], [-.3, .35, .24], [.18, .2, .26]].forEach(([a, b, k]) => { c.beginPath(); c.arc(x + a * R, y + b * R, k * R, 0, TAU); c.fill(); });
        }
        // the roofs beyond, palms, then the wall of the court
        st.far.forEach(([x, z, w, h, q]) => { const a = P(x - w, beat ? h * .78 : h, z), b = P(x + w, 0, z); c.fillStyle = rgb(mixc(mul([150, 122, 96], am.map((v) => v * (.7 + q * .3))), hour.hor, .32)); c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); if (night && q > .55) { const l = P(x, h * .6, z); c.fillStyle = 'rgba(255,190,110,.8)'; c.fillRect(l[0], l[1], .22 * l[2], .34 * l[2]); } });
        if (beat === 0) st.palms.forEach(palm);
        const zW = 13.4, a = P(-9, 2.35, zW), b = P(9, 0, zW);
        c.drawImage(st.wall, 0, 0, st.wall.width, 2.35 * PPM, a[0], a[1], b[0] - a[0], b[1] - a[1]);
        c.globalCompositeOperation = 'multiply'; c.fillStyle = rgb(am.map((v) => v * 220)); c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); c.globalCompositeOperation = 'source-over';
        c.fillStyle = rgb(mixc(mul([214, 180, 140], am), hour.hor, .25)); c.fillRect(a[0], a[1] - .05 * a[2], b[0] - a[0], Math.max(1, .07 * a[2]));
        { const u = P(-2.55, 1.9, zW), v = P(-1.6, 0, zW); c.fillStyle = rgb(mul([70, 48, 32], am)); c.fillRect(u[0], u[1], v[0] - u[0], v[1] - u[1]); c.strokeStyle = rgb(mul([150, 110, 74], am), .7); c.lineWidth = Math.max(1, .05 * u[2]); c.strokeRect(u[0], u[1], v[0] - u[0], v[1] - u[1]); } // the gate of the court
        // the ground
        const gy = b[1], sand = mul([186, 156, 118], am), gg = c.createLinearGradient(0, gy, 0, P(0, 0, RZ + WT)[1]);
        gg.addColorStop(0, rgb(mixc(sand, [0, 0, 0], .25))); gg.addColorStop(.3, rgb(sand)); gg.addColorStop(1, rgb(mixc(sand, [0, 0, 0], .18))); c.fillStyle = gg; c.fillRect(xl - 9, gy, xr - xl + 99, H);
        c.beginPath(); st.peb.forEach(([x, z, w]) => { const [X, Y, k] = P(x, 0, z); c.moveTo(X + w * k * .7, Y); c.ellipse(X, Y, w * k * .7, Math.max(.6, w * k * .22), 0, 0, TAU); }); c.fillStyle = rgb(mul([90, 68, 50], am), .5); c.fill();
        if (beat === 0) {
          { // the candle's light falls out through the door
            const [X, Y, k] = P(-1.5, 0, 6.3); c.save(); c.translate(X, Y); c.scale(1, .3); c.globalCompositeOperation = 'lighter'; halo(0, 0, 1.5 * k, st.warm, .26 * glowK); c.restore();
          }
          const items = [[tall ? 9 : 8.1, he]]; GEESE.forEach((q, i) => items.push([q[1], () => goose(q, i)])); items.sort((x, y) => y[0] - x[0]).forEach((q) => q[1]());
        }
      }
      function shadow(x, z, w, h, a) { // thrown by the moon, down to the left
        const [X, Y, k] = P(x, 0, z); c.save(); c.translate(X, Y); c.transform(1, 0, -1.5, .3, 0, 0); c.fillStyle = `rgba(3,4,12,${a})`; c.beginPath(); c.ellipse(0, h * k * .48, w * k * .5, h * k * .52, 0, 0, TAU); c.fill(); c.restore();
      }
      function he() {
        const x = tall ? -1.95 : -1.72, z = tall ? 9 : 8.1, [X, Y, k] = P(x, 0, z); shadow(x, z, .5, 1.5, .42);
        c.globalCompositeOperation = 'lighter'; halo(X, Y - 1.6 * k, 1.2 * k, st.warm, .2); c.globalCompositeOperation = 'source-over';
        Holy.draw(c, { who: 'ali', pose: 'stand', x: X, y: Y, h: 1.8 * k, t, amb: .42 });
      }
      function goose([gx, gz, left, at, sz, up], i) { // a plain grey-white goose
        const arr = ease.out(seg(pp, at - .055, at + .02)), x = gx + (left ? 1 : -1) * 2.4 * (1 - arr), wk = 1 - arr, [X, Y, k] = P(x, 0, gz), h = .62 * sz * k, call = .5 + .5 * Math.sin(t * 2.6 + i * 2.1);
        shadow(x, gz, .42, .4, .4);
        const body = [142, 146, 160], dark = [58, 62, 80];
        c.save(); c.translate(X, Y - Math.abs(Math.sin(wk * 26)) * h * .03); c.scale(left ? -1 : 1, 1); c.lineCap = 'round'; c.lineJoin = 'round';
        c.strokeStyle = 'rgb(88,53,29)'; c.lineWidth = h * .045; const st2 = Math.sin(wk * 26) * h * .07;
        c.beginPath(); c.moveTo(-h * .03, -h * .24); c.lineTo(-h * .03 + st2, 0); c.lineTo(h * .06 + st2, 0); c.moveTo(h * .1, -h * .24); c.lineTo(h * .1 - st2, 0); c.lineTo(h * .19 - st2, 0); c.stroke();
        const g = c.createLinearGradient(0, -h * .62, 0, -h * .16); g.addColorStop(0, rgb(body)); g.addColorStop(1, rgb(dark));
        c.fillStyle = g; c.beginPath(); c.moveTo(-h * .56, -h * .5); c.bezierCurveTo(-h * .3, -h * .64, h * .1, -h * .68, h * .3, -h * .5); c.bezierCurveTo(h * .42, -h * .34, h * .26, -h * .17, h * .02, -h * .17); c.bezierCurveTo(-h * .24, -h * .17, -h * .4, -h * .32, -h * .56, -h * .5); c.fill();
        const nx = h * mix(.36, .44, call), ny = -h * mix(.92, 1, call); // the neck stretched up, calling
        c.strokeStyle = rgb(body); c.lineWidth = h * .105; c.beginPath(); c.moveTo(h * .24, -h * .44); c.bezierCurveTo(h * .44, -h * .56, h * .24, -h * .74, nx, ny); c.stroke();
        c.fillStyle = rgb(body); c.beginPath(); c.ellipse(nx + h * .025, ny, h * .085, h * .066, -.2, 0, TAU); c.fill();
        c.fillStyle = 'rgb(122,74,36)'; const o = h * .018 * call; c.beginPath(); c.moveTo(nx + h * .08, ny - h * .035); c.lineTo(nx + h * .18, ny - o - h * .005); c.lineTo(nx + h * .09, ny + h * .01); c.lineTo(nx + h * .17, ny + o + h * .015); c.lineTo(nx + h * .07, ny + h * .04); c.fill();
        const w = up * arr * (.7 + .3 * Math.sin(t * 5 + i)); // the wing: folded, or raised
        c.fillStyle = rgb(mixc(body, dark, .35)); c.strokeStyle = rgb(dark, .5); c.lineWidth = Math.max(.7, h * .01);
        c.beginPath(); c.moveTo(h * .16, -h * .5); c.quadraticCurveTo(-h * .12, -h * (.62 + .22 * w), -h * (.46 + .02 * w), -h * (.44 + .4 * w)); c.quadraticCurveTo(-h * (.3 - .06 * w), -h * (.3 + .1 * w), h * .06, -h * .3); c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
      function palm(pm) {
        const [X, Y, k] = P(pm.x, 0, pm.z), top = P(0, pm.h, pm.z)[1], tx = X + .25 * k, col = mixc(mul([92, 88, 60], hour.amb), hour.hor, .12);
        c.strokeStyle = rgb(mul(col, [.9, .8, .75])); c.lineCap = 'round'; c.lineWidth = .3 * k; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X - .1 * k, (Y + top) / 2, tx, top); c.stroke();
        c.strokeStyle = rgb(col);
        pm.fr.forEach(([a, l]) => {
          const sw = Math.sin(t * .7 + pm.ph + a) * .04, L = 2.1 * l * k, dx = Math.cos(a + sw), up = Math.sin(a + sw), q = (u) => [tx + dx * L * u, top - up * L * .75 * u + L * .62 * u * u];
          c.lineWidth = Math.max(1, .045 * k); c.beginPath(); for (let u = 0; u <= 1; u += .125) { const v = q(u); u ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]); }
          for (let u = .16; u < 1; u += .07) { const v = q(u), w = .5 * k * Math.sin(Math.PI * Math.min(1, u * .86 + .12)); c.moveTo(v[0], v[1]); c.lineTo(v[0] + dx * w * .5 - w * .3, v[1] + w); c.moveTo(v[0], v[1]); c.lineTo(v[0] + dx * w * .5 + w * .3, v[1] + w * .8); }
          c.stroke();
        });
      }

      // ================= the bed and those round it =================
      function lightAt(x) { // the candle from the left, the door behind
        const d = beat === 2 ? .52 - .1 * bk : beat === 3 ? .3 * (1 - .6 * bk) : .04 + .5 * (1 - flame), w = glowK * (.62 - .06 * (x + 1)) * (beat === 2 ? .55 : .95);
        return [.07 + .9 * w + d * hour.amb[0], .065 + .6 * w + d * hour.amb[1], .09 + .34 * w + d * hour.amb[2]];
      }
      function bedside() {
        const items = [], who = beat === 4 ? 0 : beat === 3 ? FAMILY.length : 2;
        FAMILY.slice(0, who).forEach((f) => items.push([f[1], () => robe(f)]));
        const son = (n, x, z, arms, seed) => { const [X, Y, k] = P(x, 0, z); ground(x, z, .62); Holy.draw(c, { who: n, pose: 'sit', x: X, y: Y, h: 1.76 * k, t, seed, amb: beat === 2 ? .8 : .58, glow: beat === 2 ? .3 : .55, arms }); };
        if (beat < 4) {
          const near = beat === 3;
          items.push([4.34, () => son('husayn', .9, 4.34, [], 2)]);
          items.push([near ? 3.24 : 3.95, () => son('hasan', near ? -.88 : tall ? -.86 : -.95, near ? 3.3 : 3.95, [near ? [.21, -.24] : [.24, -.27]], 1)]);
        }
        items.push([4.1, bed]);
        items.sort((a, b) => b[0] - a[0]).forEach((q) => q[1]());
        if (beat === 3) trust();
      }
      function ground(x, z, w) { const [X, Y, k] = P(x, 0, z), R = w * k; c.drawImage(st.shade, X - R, Y - R * .2, R * 2, R * .4); }
      function robe([x, z, hm, sit, veil, ri]) { // one of the family: a robe and a covered head, no face
        const [X, Y, k] = P(x, 0, z), h = hm * k, w = h * (sit ? .2 : .155), s = h * .112, top = Y - h * (sit ? .46 : .84), r = h * .072; ground(x, z, sit ? .5 : .36);
        const li = lightAt(x), col = mul(ROBES[ri], li), g = c.createLinearGradient(X - w, 0, X + w, 0); g.addColorStop(0, rgb(mixc(col, [255, 206, 150], .16 * glowK))); g.addColorStop(.35, rgb(col)); g.addColorStop(1, rgb(mul(col, [.42, .42, .5])));
        c.beginPath(); c.moveTo(X - w, Y); c.bezierCurveTo(X - w * 1.05, Y - h * .16, X - s * 1.12, top + h * .2, X - s, top + h * .045);
        c.quadraticCurveTo(X - s * .8, top - h * .01, X - r * .8, top - h * .02); c.lineTo(X + r * .8, top - h * .02); c.quadraticCurveTo(X + s * .8, top - h * .01, X + s, top + h * .045);
        c.bezierCurveTo(X + s * 1.12, top + h * .2, X + w * 1.05, Y - h * .16, X + w, Y); c.quadraticCurveTo(X, Y + h * .02, X - w, Y); c.closePath();
        c.fillStyle = g; c.fill();
        c.strokeStyle = 'rgba(0,0,0,.26)'; c.lineWidth = Math.max(1, h * .008); c.beginPath(); c.moveTo(X - s * .4, top + h * .1); c.quadraticCurveTo(X - s * .6, Y - h * .12, X - w * .5, Y); c.moveTo(X + s * .35, top + h * .1); c.quadraticCurveTo(X + s * .6, Y - h * .12, X + w * .45, Y); c.stroke();
        const hy2 = top - r * .95; c.fillStyle = g; c.beginPath();
        if (veil) { c.moveTo(X - r * 1.75, top + h * .06); c.bezierCurveTo(X - r * 1.5, hy2 - r * .4, X - r * 1.05, hy2 - r * 1.25, X, hy2 - r * 1.28); c.bezierCurveTo(X + r * 1.05, hy2 - r * 1.25, X + r * 1.5, hy2 - r * .4, X + r * 1.75, top + h * .06); c.quadraticCurveTo(X, top + h * .12, X - r * 1.75, top + h * .06); c.fill(); }
        else { c.fillStyle = rgb(mul([74, 54, 42], li)); c.ellipse(X, hy2, r * .92, r * 1.1, 0, 0, TAU); c.fill(); c.fillStyle = rgb(mul([196, 184, 160], li)); c.beginPath(); c.ellipse(X, hy2 - r * .55, r * 1.25, r * .72, -.06, 0, TAU); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = Math.max(.7, r * .08); c.beginPath(); c.ellipse(X, hy2 - r * .4, r * 1.1, r * .3, -.1, .2, Math.PI - .2); c.stroke(); }
      }
      function bed() {
        const { x0, x1, z0, z1, y } = BED, li = lightAt(.4), f = P(x0, y, z0), k = f[2], xr = P(x1, 0, z0)[0], fy = P(0, 0, z0)[1];
        const wood = mul([118, 80, 50], li);
        { const a = P((x0 + x1) / 2, 0, (z0 + z1) / 2), R = 1.45 * k; c.drawImage(st.shade, a[0] - R, a[1] - R * .22, R * 2, R * .44); }
        c.fillStyle = 'rgba(8,5,4,.55)'; c.fillRect(f[0], f[1], xr - f[0], fy - f[1]);
        [x0 + .04, x1 - .1].forEach((x) => { const a = P(x, y, z0), w = .09 * k, g = c.createLinearGradient(a[0], 0, a[0] + w, 0); g.addColorStop(0, rgb(mul(wood, [1.3, 1.2, 1.1]))); g.addColorStop(1, rgb(mul(wood, [.5, .5, .55]))); c.fillStyle = g; c.fillRect(a[0], a[1], w, fy - a[1]); });
        c.fillStyle = rgb(wood); c.fillRect(f[0], f[1], xr - f[0], .09 * k);
        poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]); { const g = c.createLinearGradient(f[0], 0, xr, 0); g.addColorStop(0, rgb(mul([206, 184, 148], li))); g.addColorStop(1, rgb(mul([112, 98, 78], li))); c.fillStyle = g; c.fill(); }
        // the cloth over the bed: over the foot of it while he lies there, over all of it at the end
        const cloth = (xa, col, drop, lift) => {
          const N = 40, top = [], hem = []; for (let i = 0; i <= N; i++) { const u = i / N, x = mix(xa, x1 + .05, u), n = st.folds[i % 13] - .5, e = lift * smooth(seg(u, -.35, .12)) * (1 - .3 * smooth(seg(u, .3, .6)) + .16 * smooth(seg(u, .68, .8))) * (1 - smooth(seg(u, .84, .97))); top.push(P(x, y + .035 + e + .008 * Math.sin(u * 23), z1)); hem.push(P(x + .012 * Math.sin(u * 60), y - drop + n * .02 + .018 * Math.sin(u * 47), z0 - .03)); }
          const l0 = P(xa, y + .04, z0 - .02), l1 = P(x1 + .05, y + .04, z0 - .02), gx = c.createLinearGradient(l0[0], 0, l1[0], 0);
          gx.addColorStop(0, rgb(mul(col, li))); gx.addColorStop(1, rgb(mul(col, li.map((v) => v * .62))));
          c.fillStyle = gx; c.beginPath(); top.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]))); c.lineTo(l1[0], l1[1]); c.lineTo(l0[0], l0[1]); c.closePath(); c.fill();
          { const yt = Math.min(...top.map((v) => v[1])), q = c.createLinearGradient(0, yt, 0, l0[1]); q.addColorStop(0, 'rgba(255,220,170,.16)'); q.addColorStop(.45, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = q; c.fill(); c.fillStyle = gx; }
          c.beginPath(); c.moveTo(l0[0], l0[1]); hem.forEach((v) => c.lineTo(v[0], v[1])); c.lineTo(l1[0], l1[1]); c.closePath(); c.fill();
          c.save(); c.clip(); c.fillStyle = 'rgba(0,0,0,.24)'; c.fillRect(l0[0] - 9, l0[1], l1[0] - l0[0] + 18, H);
          const nf = Math.round((x1 - xa) / .15); for (let i = 0; i < nf; i++) { const u = (i + .3 + st.folds[i % 13] * .5) / nf, X = mix(l0[0], l1[0], u), w = (.03 + .03 * st.folds[(i + 5) % 13]) * k, g = c.createLinearGradient(X - w, 0, X + w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.45, 'rgba(0,0,0,.34)'); g.addColorStop(.6, 'rgba(255,226,180,.1)'); g.addColorStop(1, 'rgba(255,226,180,0)'); c.fillStyle = g; c.fillRect(X - w, l0[1], w * 2, H); }
          c.restore(); c.strokeStyle = rgb(mul([255, 236, 200], li), .5); c.lineWidth = Math.max(1, .012 * k); c.beginPath(); c.moveTo(l0[0], l0[1]); c.lineTo(l1[0], l1[1]); c.stroke();
        };
        if (beat === 4) { cloth(x0 - .04, [255, 246, 226], .3, 0); return; }
        { const a = P(x0 + .3, y + .07, 3.75), g = c.createLinearGradient(0, a[1] - .1 * k, 0, a[1] + .1 * k); g.addColorStop(0, rgb(mul([222, 206, 172], li))); g.addColorStop(1, rgb(mul([130, 112, 86], li))); c.fillStyle = g; c.beginPath(); c.ellipse(a[0], a[1], .3 * a[2], .1 * a[2], 0, 0, TAU); c.fill(); }
        const a = P(.55, y + .03, 3.68);
        Holy.draw(c, { who: 'ali', pose: 'lie', raise: .55, x: a[0], y: a[1], h: 1.8 * a[2], t, amb: beat === 2 ? .82 : .62, glow: beat === 2 ? .35 : .6 });
        cloth(.42, [164, 122, 86], .2, .17);
      }
      function trust() { // what was handed on, as the words name it: the book, and the weapon in its sheath
        const z = 2.86, li = lightAt(-.2), [X, Y, k] = P(-.12, .02, z); ground(.2, z, .7);
        c.fillStyle = rgb(mul([196, 164, 112], li)); c.fillRect(X - .17 * k, Y - .08 * k, .34 * k, .08 * k);
        c.fillStyle = rgb(mul([128, 62, 42], li)); c.beginPath(); c.moveTo(X - .19 * k, Y - .08 * k); c.lineTo(X + .19 * k, Y - .08 * k); c.lineTo(X + .14 * k, Y - .15 * k); c.lineTo(X - .13 * k, Y - .15 * k); c.fill();
        c.save(); c.translate(X + .3 * k, Y - .015 * k); c.rotate(-.03); c.lineCap = 'round';
        c.strokeStyle = rgb(mul([84, 54, 38], li)); c.lineWidth = .06 * k; c.beginPath(); c.moveTo(.2 * k, 0); c.quadraticCurveTo(.62 * k, -.01 * k, 1.02 * k, -.07 * k); c.stroke();
        c.strokeStyle = rgb(mul([222, 176, 92], li)); c.lineWidth = .065 * k; c.lineCap = 'butt'; [[.2, .25], [.55, .585], [.97, 1.03]].forEach(([a, b]) => { const y = (u) => -.07 * k * Math.max(0, (u - .3) / .72) ** 1.6; c.beginPath(); c.moveTo(a * k, y(a)); c.lineTo(b * k, y(b)); c.stroke(); });
        c.lineWidth = .035 * k; c.beginPath(); c.moveTo(.02 * k, 0); c.lineTo(.19 * k, 0); c.moveTo(.18 * k, -.075 * k); c.lineTo(.18 * k, .06 * k); c.stroke(); c.restore();
      }

      // ================= the roofs of Kufa at dawn, from a high window =================
      function town() {
        const F2 = tall ? Math.min(H * .56, W * 1.25) : Math.min(H * .95, W * .6), vy = 11.5, hz = (tall ? .665 : .43) * H, vx = -2 + 2.4 * bk, o2 = (tall ? .52 : .27) * W;
        const Q = (x, y, z) => { const k = F2 / z; return [o2 + (x - vx) * k, hz + (vy - y) * k, k]; };
        const quad = (pts, col) => { c.beginPath(); pts.forEach((v, i) => { const q = Q(...v); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); c.fillStyle = col; c.fill(); };
        const up = smooth(seg(pp, .19, .38)), wx0 = (tall ? -.02 : .03) * W, wx1 = (tall ? .955 : .475) * W, wy0 = (tall ? .08 : .13) * H, wy1 = (tall ? .925 : .86) * H;
        const hor = mixc([150, 96, 92], [238, 164, 112], up), mid = mixc([46, 50, 86], [112, 104, 132], up), top = mixc([10, 15, 38], [34, 50, 92], up), gx = o2 + .06 * W;
        let g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, rgb(top)); g.addColorStop(.62, rgb(mid)); g.addColorStop(1, rgb(hor)); c.fillStyle = g; c.fillRect(0, 0, W, hz + 2);
        c.fillStyle = '#efeadc'; st.stars.forEach(([a, b, mg, ph]) => { if (mg < .25) return; c.globalAlpha = (1 - up) * mg * .8 * c01((hz * .8 - b * hz) / (H * .15)) * (.8 + .2 * Math.sin(t * 2 + ph * 50)); const z = (.8 + 1.6 * mg) * Math.max(1, m / 900); c.fillRect(a * wx1, b * hz, z, z); }); c.globalAlpha = 1;
        c.globalCompositeOperation = 'lighter';
        g = c.createRadialGradient(gx, hz, 0, gx, hz, H * .5); g.addColorStop(0, `rgba(255,140,84,${(.24 + .16 * up).toFixed(3)})`); g.addColorStop(.4, `rgba(230,120,90,${(.1 + .14 * up).toFixed(3)})`); g.addColorStop(1, 'rgba(180,90,100,0)'); c.fillStyle = g; c.fillRect(0, 0, W, hz + 2);
        c.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 5; i++) { const y = hz - H * (.05 + i * .036), w = H * (.34 - i * .03), x = gx + Math.sin(i * 2.4) * H * .2 + bk * H * .01; g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(255,170,130,0)'); g.addColorStop(.5, `rgba(255,184,140,${(.1 + .22 * up).toFixed(3)})`); g.addColorStop(1, 'rgba(255,170,130,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w, H * (.0035 + .0015 * (i % 3)), 0, 0, TAU); c.fill(); } // thin cloud
        const amb = mixc([.2, .2, .32], [.5, .4, .42], up), haze = mixc(hor, mid, .35), fog = (col, z) => mixc(col, haze, c01(1 - Math.exp(-(z - 12) / 120)) * .85);
        g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, rgb(fog([0, 0, 0], 600))); g.addColorStop(.12, rgb(fog(mul([150, 122, 94], amb), 90))); g.addColorStop(.7, rgb(mul([130, 104, 80], amb))); c.fillStyle = g; c.fillRect(0, hz, W, H);
        // far palms along the edge of the town
        c.fillStyle = rgb(fog(mul([70, 66, 52], amb), 170)); c.beginPath(); for (let i = 0; i < 46; i++) { const f = st.folds[i % 13], a = Q(-90 + i * 4.2 + f * 3, 9 + f * 6, 180), b = Q(0, 0, 180), R = 3.4 * a[2]; c.rect(a[0] - .2 * a[2], a[1], Math.max(1, .4 * a[2]), b[1] - a[1]); for (let j = 0; j < 9; j++) { const q = -.35 + j / 8 * 3.84, X = a[0] + Math.cos(q) * R, Y = a[1] - Math.sin(q) * R * .55 + R * .3; c.moveTo(a[0], a[1] - R * .08); c.quadraticCurveTo(mix(a[0], X, .5), Math.min(a[1], Y) - R * .3, X, Y); c.quadraticCurveTo(mix(a[0], X, .5), Math.min(a[1], Y) - R * .1, a[0], a[1] + R * .1); } } c.fill();
        mosque();
        let mz = 0;
        st.town.forEach((b) => {
          if (b.z0 < 62 && mz === 0) { mz = 1; mist(.36); } if (b.z0 < 40 && mz === 1) { mz = 2; mist(.24); }
          const a = Q(b.x0, 0, b.z0), e = Q(b.x1, 0, b.z0); if (e[0] < wx0 - 40 || a[0] > wx1 + 40) return;
          const col = mul([172 * b.q, 138 * b.q, 106 * b.q], amb), z = b.z0;
          const sx = b.x1 < vx ? b.x1 : b.x0 > vx ? b.x0 : null; // the side wall we can see
          if (sx !== null) quad([[sx, 0, z], [sx, 0, b.z1], [sx, b.h, b.z1], [sx, b.h, z]], rgb(fog(mul(col, sx === b.x1 ? [.82, .78, .84] : [.6, .6, .74]), z)));
          quad([[b.x0, b.h, z], [b.x1, b.h, z], [b.x1, b.h, b.z1], [b.x0, b.h, b.z1]], rgb(fog(mixc(mul(col, [1.42, 1.3, 1.24]), hor, .16 * up), z))); // the roof, lit by the sky
          quad([[b.x0, 0, z], [b.x1, 0, z], [b.x1, b.h, z], [b.x0, b.h, z]], rgb(fog(mul(col, [.62, .62, .74]), z)));
          const l = Q(b.x0, b.h, z), r2 = Q(b.x1, b.h, z); c.strokeStyle = rgb(fog(mixc(col, [255, 190, 140], .3 + .2 * up), z), .8); c.lineWidth = Math.max(1, .14 * l[2]); c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(r2[0], r2[1]); c.stroke();
          const w = Q(mix(b.x0, b.x1, b.u), b.h * .62, z), k = w[2]; c.fillStyle = b.win < .16 ? `rgba(255,190,106,${(.95 - .3 * up).toFixed(3)})` : rgb(fog(mul(col, [.28, .27, .32]), z)); c.fillRect(w[0], w[1], .55 * k, .8 * k);
          if (b.win < .16) { c.globalCompositeOperation = 'lighter'; halo(w[0] + .27 * k, w[1] + .4 * k, 2.6 * k, st.warm, .45 - .2 * up); c.globalCompositeOperation = 'source-over'; }
        });
        function mist(a) { st.mist.forEach(([x, y, w]) => { const X = x * wx1, Y = hz + H * (.05 + .06 * y), R = H * (.16 + .12 * w); g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, rgb(mixc(hor, mid, .4), (a * .5).toFixed(3))); g.addColorStop(1, rgb(hor, 0)); c.save(); c.translate(X + bk * R * .1, Y); c.scale(1, .16); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); c.restore(); }); }
        function mosque() { // the great mosque: a high plain wall with round buttresses, the roofs round its court, its lamps lit
          const X0 = -21, X1 = 19, ZA = 80, ZB = 132, h = 9.6, base = mul([204, 168, 128], amb), f = (k, z) => rgb(fog(mul(base, k), z));
          quad([[X0, h, ZA], [X1, h, ZA], [X1, h, ZB], [X0, h, ZB]], f([1.34, 1.24, 1.2], 100));
          quad([[X0 + 9, h, ZA + 10], [X1 - 9, h, ZA + 10], [X1 - 9, h, ZB - 16], [X0 + 9, h, ZB - 16]], f([.5, .48, .6], 110));
          quad([[X0, 0, ZA], [X1, 0, ZA], [X1, h, ZA], [X0, h, ZA]], f([.66, .63, .74], 60));
          for (let i = 0; i <= 8; i++) { const x = mix(X0, X1, i / 8), a = Q(x - 1.5, h + .5, ZA - 1), b = Q(x + 1.5, 0, ZA - 1); g = c.createLinearGradient(a[0], 0, b[0], 0); g.addColorStop(0, f([.6, .57, .68], 52)); g.addColorStop(.5, f([1.2, 1.08, 1.02], 52)); g.addColorStop(1, f([.44, .43, .56], 52)); c.fillStyle = g; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
          { const a = Q(X0 + 20.2, h + 3.2, ZA - 2), b = Q(X0 + 24.8, 0, ZA - 2); g = c.createLinearGradient(a[0], 0, b[0], 0); g.addColorStop(0, f([1.1, 1, .98], 50)); g.addColorStop(1, f([.56, .54, .66], 50)); c.fillStyle = g; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); } // the gate stands forward and higher
          const l = Q(X0, h, ZA), r2 = Q(X1, h, ZA); c.strokeStyle = `rgba(255,206,156,${(.3 + .4 * up).toFixed(3)})`; c.lineWidth = Math.max(1, .25 * l[2]); c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(r2[0], r2[1]); c.stroke();
          for (let i = 0; i < 8; i++) { const x = mix(X0, X1, (i + .5) / 8), big = i === 4, w = big ? 1.7 : .85, H1 = big ? 5.6 : 3.4, zg = big ? ZA - 2 : ZA, a = Q(x - w, H1, zg), b = Q(x + w, 0, zg), R = (b[0] - a[0]) / 2; // its doors, lamplight inside
            c.fillStyle = big ? '#ffd08a' : 'rgba(246,170,92,.85)'; c.beginPath(); c.moveTo(a[0], b[1]); c.lineTo(a[0], a[1] + R); c.arc(a[0] + R, a[1] + R, R, Math.PI, 0); c.lineTo(b[0], b[1]); c.fill();
            c.globalCompositeOperation = 'lighter'; halo(a[0] + R, (a[1] + b[1]) / 2, R * (big ? 7 : 6), st.warm, big ? .34 : .3); c.globalCompositeOperation = 'source-over'; }
          c.globalCompositeOperation = 'lighter'; const o = Q((X0 + X1) / 2, h + 1, ZA + 20); halo(o[0], o[1], 26 * o[2], st.warm, .1); c.globalCompositeOperation = 'source-over'; // the glow of the court
        }
        // the wall the window is in, dark, with the candle's light on it, and the sill the candle stands on
        const dp = H * .035, lit = (k) => mul([176, 136, 94], [.06 + .7 * k * glowK, .055 + .46 * k * glowK, .08 + .26 * k * glowK]);
        c.save(); c.beginPath(); c.rect(0, 0, W, H); c.rect(wx0, wy0, wx1 - wx0, wy1 - wy0); c.clip('evenodd');
        const ws = H * .4 / PPM * (tall ? .8 : 1), yw = wy0 - 90 * ws, hw = st.wall.height * ws;
        c.drawImage(st.wall, wx1 - 1000 * ws, yw, st.wall.width * ws, hw); if (yw + hw < H) c.drawImage(st.wall, wx1 - 600 * ws, yw + hw - 1, st.wall.width * ws, hw);
        c.globalCompositeOperation = 'multiply'; g = c.createRadialGradient(FX, FY, 0, FX, FY, H * (tall ? .6 : .95)); [[0, 1], [.2, .7], [.45, .3], [.7, .1], [1, 0]].forEach(([q, k]) => g.addColorStop(q, rgb([.09 + .85 * k * glowK, .085 + .56 * k * glowK, .11 + .3 * k * glowK].map((v) => v * 255)))); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
        g = c.createLinearGradient(wx1 - dp * 1.7, 0, wx1, 0); g.addColorStop(0, rgb(mixc(mul([190, 150, 110], amb), hor, .3 * up))); g.addColorStop(1, rgb(lit(.35))); c.fillStyle = g; c.beginPath(); c.moveTo(wx1 - dp * 1.7, wy0 + dp); c.lineTo(wx1, wy0); c.lineTo(wx1, wy1); c.lineTo(wx1 - dp * 1.7, wy1 - dp * 1.3); c.fill();
        if (!tall) { c.fillStyle = rgb(mul(lit(.2), [.6, .6, .7])); c.beginPath(); c.moveTo(wx0, wy0); c.lineTo(wx0 + dp * .3, wy0 + dp); c.lineTo(wx0 + dp * .3, wy1 - dp * 1.3); c.lineTo(wx0, wy1); c.fill(); }
        c.fillStyle = rgb(lit(.12)); c.beginPath(); c.moveTo(wx0, wy0); c.lineTo(wx1, wy0); c.lineTo(wx1 - dp * 1.7, wy0 + dp); c.lineTo(wx0, wy0 + dp); c.fill();
        g = c.createLinearGradient(wx0, 0, wx1, 0); g.addColorStop(0, rgb(lit(1.15))); g.addColorStop(.5, rgb(mixc(lit(.4), mul([190, 150, 110], amb), .4))); g.addColorStop(1, rgb(mixc(lit(.12), mul([190, 150, 110], amb), .4))); c.fillStyle = g; c.beginPath(); c.moveTo(wx0, wy1 - dp * 1.3); c.lineTo(wx1 - dp * 1.7, wy1 - dp * 1.3); c.lineTo(wx1, wy1); c.lineTo(wx0, wy1); c.fill();
      }

      // ================= the candle =================
      function candle() {
        const u = CW, y0 = CB - CH, lean = Math.sin(t * 2.3) * .04 * u;
        // what it stands on: a low wooden stool, a clay dish on it
        const wd = [.16 + .8 * glowK, .14 + .52 * glowK, .15 + .28 * glowK], sw = u * (tall ? 1.55 : 2.3), sy = CB + u * .22;
        let g = c.createLinearGradient(CX - sw, 0, CX + sw, 0); g.addColorStop(0, rgb(mul([96, 62, 38], wd))); g.addColorStop(.5, rgb(mul([150, 100, 62], wd))); g.addColorStop(1, rgb(mul([70, 44, 28], wd)));
        c.fillStyle = rgb(mul([60, 38, 24], wd.map((v) => v * .6))); [-.78, .58].forEach((q) => c.fillRect(CX + q * sw, sy + u * .5, sw * .2, H));
        c.fillStyle = g; c.beginPath(); c.ellipse(CX, sy + u * .5, sw, u * .42, 0, 0, Math.PI); c.lineTo(CX - sw, sy); c.ellipse(CX, sy, sw, u * .42, 0, Math.PI, TAU); c.closePath(); c.fill();
        c.strokeStyle = `rgba(255,206,140,${(.35 * glowK).toFixed(3)})`; c.lineWidth = Math.max(1, u * .04); c.beginPath(); c.ellipse(CX, sy, sw, u * .42, 0, 0, Math.PI); c.stroke();
        c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(CX + u * .15, sy, u * 1.35, u * .3, 0, 0, TAU); c.fill();
        c.fillStyle = rgb(mul([150, 92, 60], wd)); c.beginPath(); c.ellipse(CX, CB + u * .04, u * 1.25, u * .34, 0, 0, TAU); c.fill(); c.fillStyle = rgb(mul([96, 56, 38], wd)); c.beginPath(); c.ellipse(CX, CB, u * 1.05, u * .25, 0, 0, TAU); c.fill();
        // melted wax gathers in the dish as the candle goes down
        const wax = (k) => rgb([mix(70, 250, k), mix(62, 226, k), mix(56, 178, k)]), wk = .16 + .74 * glowK;
        c.fillStyle = wax(wk * .82); c.beginPath(); c.ellipse(CX, CB, u * mix(.6, .98, burn), u * mix(.14, .24, burn), 0, 0, TAU); c.fill();
        // the wax: round, glowing from inside under the flame
        c.beginPath(); c.moveTo(CX - u * .5, CB); c.lineTo(CX - u * .5, y0 + u * .06); c.quadraticCurveTo(CX - u * .46, y0 - u * .1, CX - u * .3, y0 - u * .02); c.quadraticCurveTo(CX, y0 + u * .12, CX + u * .28, y0); c.quadraticCurveTo(CX + u * .47, y0 - u * .08, CX + u * .5, y0 + u * .1); c.lineTo(CX + u * .5, CB); c.quadraticCurveTo(CX, CB + u * .22, CX - u * .5, CB); c.closePath();
        g = c.createLinearGradient(CX - u * .5, 0, CX + u * .5, 0); g.addColorStop(0, wax(wk * .5)); g.addColorStop(.38, wax(wk * .9)); g.addColorStop(.62, wax(wk * .78)); g.addColorStop(1, wax(wk * .34)); c.fillStyle = g; c.fill();
        c.save(); c.clip(); g = c.createLinearGradient(0, y0, 0, y0 + u * 4.2); g.addColorStop(0, `rgba(255,214,140,${(.85 * glowK).toFixed(3)})`); g.addColorStop(.35, `rgba(255,176,92,${(.36 * glowK).toFixed(3)})`); g.addColorStop(1, 'rgba(60,30,20,.16)'); c.fillStyle = g; c.fillRect(CX - u, y0 - u, u * 2, CH + u * 2); c.restore();
        [[-.4, 1.5, .13], [.22, 2.3, .12], [.44, 1.1, .1], [-.12, .8, .1]].forEach(([q, l, w], i) => { // runs of wax down its side
          const x = CX + q * u, L = Math.min(CH * .9, l * u * (.35 + 1.2 * seg(burn, i * .08, .4 + i * .12))); c.fillStyle = wax(wk * (.95 - .12 * i)); c.beginPath(); c.moveTo(x - w * u, y0 + u * .03); c.lineTo(x - w * u * .7, y0 + L); c.arc(x, y0 + L, w * u * .95, Math.PI, 0, true); c.lineTo(x + w * u, y0 + u * .03); c.closePath(); c.fill();
        });
        c.strokeStyle = '#1c120c'; c.lineWidth = Math.max(1, u * .07); c.lineCap = 'round'; c.beginPath(); c.moveTo(CX, y0 + u * .06); c.quadraticCurveTo(CX + u * .02, y0 - u * .2, CX + u * .06, y0 - u * .34); c.stroke();
        const fk = flame * (1 - .4 * last), fh = u * 1.75 * fk * (.94 + .06 * fl), fw = u * .3 * Math.sqrt(fk), by = y0 - u * .12;
        if (flame > .01) {
          c.globalCompositeOperation = 'lighter';
          halo(CX, by - fh * .45, H * (tall ? .13 : .34), st.warm, .5 * glowK * (beat === 2 ? .7 : 1)); halo(CX, by - fh * .45, u * 3.4, st.warm, .75 * glowK); c.globalCompositeOperation = 'source-over';
          const drop = (w, h, l) => { c.beginPath(); c.moveTo(CX, by); c.bezierCurveTo(CX - w * 1.35, by - h * .12, CX - w * .95, by - h * .55, CX + l, by - h); c.bezierCurveTo(CX + w * .95, by - h * .55, CX + w * 1.35, by - h * .12, CX, by); };
          g = c.createLinearGradient(0, by, 0, by - fh); g.addColorStop(0, 'rgba(96,120,200,.55)'); g.addColorStop(.16, 'rgba(255,170,76,.92)'); g.addColorStop(.5, '#ffe3a0'); g.addColorStop(1, 'rgba(255,176,84,.85)'); drop(fw, fh, lean); c.fillStyle = g; c.fill();
          drop(fw * .58, fh * .68, lean * .5); c.fillStyle = 'rgba(255,251,234,.95)'; c.fill();
        }
        const sm = smooth(seg(pp, .965, .985)) * (1 - .5 * seg(pp, 1, 1.05)); // out: an ember, a thread of smoke
        if (sm > 0) {
          c.fillStyle = `rgba(255,120,50,${(.9 * sm).toFixed(3)})`; c.beginPath(); c.arc(CX + u * .06, y0 - u * .34, u * .06, 0, TAU); c.fill();
          const q = (v) => [CX + u * (.06 + Math.sin(v * 7 + t * .7) * .75 * v), y0 - u * .4 - v * H * .24];
          for (let i = 0; i < 26; i++) { const a = i / 26, A = q(a), B = q((i + 1) / 26); c.strokeStyle = `rgba(176,180,196,${(.3 * sm * (1 - a) ** 1.3).toFixed(3)})`; c.lineCap = 'butt'; c.lineWidth = u * (.08 + .3 * a); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); }
        }
      }
    },
  };
})();
