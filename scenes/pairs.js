// المؤاخاة: the court of the first mosque of Medina in the last light of the afternoon. Mud-brick walls, a portico of
// palm trunks under a roof of fronds, palms and dark hills beyond. The companions find each other two by two and
// stand shoulder to shoulder, until one is left alone in a clearing: Ali. Then the Prophet comes out of the portico,
// crosses the sand to him and stands at his side, arm to arm, while the sun sinks and the light gathers on the two.
// World in metres: x to the right along the portico, z towards it, y up. The people are faceless robed figures, heads
// wrapped; the Prophet and Ali are drawn only by scenes/holy.js. The number of people is composed, not counted.
(() => {
  const D2R = Math.PI / 180, NEAR = .6;
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const tone = (x) => 255 * (1 - Math.exp(-1.15 * x));
  const hx = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const spline = (K, p) => {
    const n = K.length;
    if (p <= K[0][0]) return K[0].slice(1);
    if (p >= K[n - 1][0]) return K[n - 1].slice(1);
    let i = 0;
    while (p > K[i + 1][0]) i++;
    const u = (p - K[i][0]) / (K[i + 1][0] - K[i][0]);
    const A = K[Math.max(0, i - 1)], B = K[i], C = K[i + 1], D = K[Math.min(n - 1, i + 2)];
    return B.slice(1).map((_, j) => { const p0 = A[j + 1], p1 = B[j + 1], p2 = C[j + 1], p3 = D[j + 1]; return .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u); });
  };
  const sprite = (stops, n = 128) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    stops.forEach(([o, col]) => gr.addColorStop(o, col));
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
    return c;
  };
  // core.js's rng is a plain LCG and lays scattered points on a lattice: this scene has its own generator
  const rand = (sd) => () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };

  // ---------- the place ----------
  const X0 = -15, X1 = 15, ZF = 23, ZB = 31, WH = 2.9, RH = 3.35, RT = 3.75; // side walls, front and back of the portico, wall, underside and top of the roof
  const ROWS = [ZF + .3, 25.8, 28.4];
  const SUNAZ = -62 * D2R; // the sun stands low over the left wall
  // camera: [p, x, z, height, look x, look z, zoom]
  const CAM = [
    [-.05, -9.4, -7.6, 4.3, 1.6, 14, 1], [.05, -9, -6.8, 4.2, 1.5, 13.6, 1], [.28, -7.4, -4.4, 3.7, .7, 11.6, 1.02],
    [.45, -5.9, -1.9, 3.2, .1, 10.2, 1.04], [.6, -5, -.1, 2.9, .2, 9.9, 1.04], [.76, -4.3, 1.6, 2.6, -.72, 9.4, 1.06],
    [.9, -4, 2.3, 2.5, -.86, 9.36, 1.08], [1.05, -3.9, 2.6, 2.45, -.86, 9.36, 1.1],
  ];
  const ALI = [-1.2, 9.5], SIDE = (() => { const a = Math.atan2(-.86 + 4, 9.36 - 2.3); return [Math.cos(a), -Math.sin(a)]; })(); // the camera's right at p .9
  const GAP = .76, PRO1 = [ALI[0] + SIDE[0] * GAP, ALI[1] + SIDE[1] * GAP], PRO0 = [8.4, 20.8], PROM = [3.4, 14.2];
  const lane = (k) => { const a = 1 - k; return [0, 1].map((i) => a * a * PRO0[i] + 2 * a * k * PROM[i] + k * k * PRO1[i]); }; // his way across the court

  // a date palm painted once: trunk, crown of drooping fronds, the light on its left
  function palm(seed, fog, fk) {
    const r = rand(seed), cv = document.createElement('canvas'); cv.width = 440; cv.height = 640;
    const g = cv.getContext('2d'), x0 = 220, tx = 220 + (r() - .5) * 60, ty = 190, bend = (r() - .5) * 50;
    const at = (k) => [(1 - k) * (1 - k) * x0 + 2 * k * (1 - k) * (x0 + bend) + k * k * tx, 640 + (ty - 640) * k];
    for (let i = 0; i < 74; i++) { // the trunk, ring on ring of cut frond bases
      const k = i / 74, [x, y] = at(k), w = 11 - 3.5 * k + (i % 2) * 1.6, q = g.createLinearGradient(x - w, 0, x + w, 0);
      q.addColorStop(0, '#c08a55'); q.addColorStop(.4, '#7c5636'); q.addColorStop(1, '#33241c');
      g.fillStyle = q; g.beginPath(); g.moveTo(x - w * .82, y + 5); g.lineTo(x - w, y - 4); g.lineTo(x + w, y - 4); g.lineTo(x + w * .82, y + 5); g.fill();
    }
    const F = Array.from({ length: 34 }, (_, i) => { const a = (-238 + 296 * ((i * .618) % 1) + r() * 8) * D2R; return { a, L: 128 + r() * 66, d: 20 + 74 * Math.abs(Math.cos(a)) * (Math.sin(a) < .2 ? 1 : .35) + r() * 24, z: i / 34 }; });
    F.forEach((f) => {
      const ex = tx + Math.cos(f.a) * f.L, ey = ty + Math.sin(f.a) * f.L * .94, mx = tx + Math.cos(f.a) * f.L * .55, my = ty + Math.sin(f.a) * f.L * .9 - 34;
      const q = (k) => [(1 - k) * (1 - k) * tx + 2 * k * (1 - k) * mx + k * k * ex, (1 - k) * (1 - k) * ty + 2 * k * (1 - k) * my + k * k * (ey + f.d * .62)];
      const li = c01(.32 - .5 * Math.cos(f.a) - .2 * Math.sin(f.a)) * (.35 + .65 * f.z), col = mixc([34, 44, 30], [198, 170, 88], li);
      g.strokeStyle = rgb(mixc(col, [20, 26, 20], .25)); g.lineWidth = 1.5;
      g.beginPath();
      for (let j = 2; j < 34; j++) { // leaflets, hanging a little
        const k = j / 34, [x, y] = q(k), [x2, y2] = q(Math.min(1, k + .03)), an = Math.atan2(y2 - y, x2 - x), l = 34 * Math.sin(Math.PI * (.16 + .8 * k)) ** .8 * (.85 + r() * .3);
        [-1, 1].forEach((s) => { const b = an + s * .75; g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l + l * .24); });
      }
      g.stroke();
      g.strokeStyle = rgb(mixc(col, [230, 196, 120], .3 * li)); g.lineWidth = 2; g.beginPath();
      for (let j = 0; j <= 14; j++) { const v = q(j / 14); j ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); }
      g.stroke();
    });
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgb(fog, fk); g.fillRect(0, 0, 440, 640);
    return { cv, fx: x0 / 440 };
  }

  S.pairs = {
    init(el, st) {
      st.cv = el.querySelector('canvas');
      st.ctx = st.cv.getContext('2d');
      const r = rand(1907);
      st.warm = sprite([[0, 'rgba(255,226,160,1)'], [.25, 'rgba(255,206,128,.5)'], [.6, 'rgba(246,180,96,.12)'], [1, 'rgba(240,170,90,0)']], 256);
      st.dark = sprite([[0, 'rgba(30,18,14,1)'], [.4, 'rgba(30,18,14,.5)'], [1, 'rgba(30,18,14,0)']], 64);
      const FOG = [222, 180, 136];
      st.palmKinds = [.06, .3, .55].map((k, i) => [0, 1, 2].map((j) => palm(11 + j * 7 + i, FOG, k)));
      // palms: over the side walls, a few beyond the portico, and the groves of the oasis far behind. [x, z, height, layer, kind, sway]
      st.palms = [];
      const put = (x, z, h, lv) => st.palms.push([x, z, h, lv, (r() * 3) | 0, r() * TAU]);
      [[25, 27, 10.5], [20, 32, 9], [19.6, 23, 8.6], [23, 18.5, 7.3], [18.4, 16, 7.4], [21, 11.5, 6.5], [19, 6, 8.2], [-17, 34, 8], [-23, 30, 10.4], [-18.6, 24, 9.6], [-20, 17, 8.4]].forEach(([x, z, h]) => put(x, z, h, 0));
      [[7.5, 45, 7], [27, 44, 10], [-3.5, 43, 7.2], [33, 40, 11], [13.5, 40, 8.6], [-9, 39, 7.4]].forEach(([x, z, h]) => put(x, z, h, 1));
      for (let i = 0; i < 46; i++) put(-70 + i * 4.6 + r() * 4, 72 + r() * 46, 8 + r() * 4, 2);
      // the two hill lines, as angles: how high they stand at each bearing
      st.hills = [[.078, 1.7, .4], [.05, 3.1, 2.2]].map(([e, f, ph]) => Array.from({ length: 121 }, (_, i) => { const a = i / 120 * 3.4; return e * (.62 + .3 * Math.sin(a * f + ph) + .16 * Math.sin(a * f * 2.7 + ph * 2) + .06 * Math.sin(a * f * 7.3 + ph) + .03 * Math.sin(a * 41)); }));
      // the sand: scuffs, and broad soft patches
      st.scuff = Array.from({ length: 900 }, () => [X0 + r() * (X1 - X0), -7 + r() * 30, .03 + r() ** 3 * .13, r()]);
      st.patch = Array.from({ length: 60 }, () => [X0 + r() * 30, -4 + r() * 27, 1.2 + r() * 2.8, r()]);
      st.trunks = [];
      ROWS.forEach((z, k) => { for (let x = X0 + 1.3; x < X1 - .4; x += 2.95) st.trunks.push([x + (r() - .5) * .5, z + (r() - .5) * .2, .15 + r() * .05, (r() - .5) * .22, k]); });
      st.fringe = Array.from({ length: 420 }, () => [X0 + r() * 30, .1 + r() ** 2 * .55, (r() - .5) * .4, r()]);
      st.straw = Array.from({ length: 260 }, () => [X0 + r() * 30, r(), r(), r()]);
      st.dapple = Array.from({ length: 90 }, () => [X0 + 1 + r() * 28, ZF + r() * 8, .03 + r() * .07, r()]);
      st.brick = Array.from({ length: 60 }, () => r());
      // ---- the companions: pairs spread over the court, clear of Ali, of the Prophet's way and of our sight of the two ----
      const CLOAK = ['#8a6a48', '#5b4632', '#a88a5e', '#6d3f2c', '#3f3a38', '#74603f', '#b79c72', '#4f5548', '#94603c', '#453226', '#6a6a62', '#c4ad86'].map(hx);
      const TUNIC = ['#d8c6a2', '#c2a878', '#a5835a', '#b9ab92', '#8d765a', '#cdb58c'].map(hx);
      const HEAD = ['#cfc0a0', '#b59f7a', '#8c7452', '#5a4434', '#d9ccb0', '#7b3f2d', '#a39274'].map(hx);
      const cam = CAM.map((k) => [k[1], k[2]]), way = Array.from({ length: 12 }, (_, i) => lane(i / 11));
      const free = (x, z, start) => {
        if (Math.hypot(x - ALI[0], z - ALI[1]) < (start ? 1.5 : 3.7)) return false;
        if (!start && way.some((q) => Math.hypot(x - q[0], z - q[1]) < 1.9)) return false;
        for (const e of cam) { // our side of the two: a wedge kept empty
          const dx = ALI[0] - e[0], dz = ALI[1] - e[1], L = Math.hypot(dx, dz), u = ((x - e[0]) * dx + (z - e[1]) * dz) / L, v = Math.abs((x - e[0]) * dz - (z - e[1]) * dx) / L;
          if (u > -3 && u < L && v < (start ? .5 : 1.9 + .06 * u)) return false;
          if (Math.hypot(x - e[0], z - e[1]) < 3.6) return false;
        }
        return true;
      };
      const spots = [];
      for (let i = 0; i < 4000 && spots.length < 44; i++) {
        const x = X0 + 1.3 + r() * 27.4, z = 1.5 + r() * 20.4;
        if (free(x, z) && spots.every((q) => Math.hypot(q[0] - x, (q[1] - z) * .9) > 2.25)) spots.push([x, z]);
      }
      st.men = [];
      spots.forEach(([x, z], k) => {
        const an = Math.atan2(SIDE[1], SIDE[0]) + (r() - .5) * .9, at = .07 + .27 * k / spots.length, emb = r() < .4;
        const two = [-1, 1].map((s) => {
          let sx, sz, n = 0;
          do { const a = r() * TAU, d = 2 + r() * 4.2; sx = x + Math.cos(a) * d; sz = z + Math.sin(a) * d; } while (n++ < 40 && (Math.abs(sx) > 13.5 || sz < 0 || sz > 22 || !free(sx, sz, true)));
          return { x0: sx, z0: sz, x1: x + Math.cos(an) * .31 * s, z1: z + Math.sin(an) * .31 * s, at, mate: k * 2 + (s < 0 ? 1 : 0), emb: emb && s < 0, h: 1.62 + r() * .18, w: .94 + r() * .16, kind: (r() * 3) | 0, back: r() < .45, turn: (r() - .5) * .9, turban: r() < .6, cloak: CLOAK[(r() * CLOAK.length) | 0], tunic: TUNIC[(r() * TUNIC.length) | 0], head: HEAD[(r() * HEAD.length) | 0], ph: r() * TAU };
        });
        st.men.push(...two);
      });
      for (const q of [st.men[54], st.men[55]]) { q.x0 -= .95 * SIDE[0]; q.x1 -= .95 * SIDE[0]; q.z0 -= .95 * SIDE[1]; q.z1 -= .95 * SIDE[1]; } // this pair would stand exactly behind Ali's disc at the end
      st.motes = Array.from({ length: 60 }, () => [r(), r(), r(), r()]);
    },

    frame(p, t, el, st) {
      fit(st.cv);
      const c = st.ctx, W = st.cv.width, H = st.cv.height, W2 = W / 2;
      const dpr = W / (st.cv.clientWidth || W), tall = W < H * .8;
      const pp = Math.min(1.05, Math.max(-.05, p));
      const [ex, ez, ch, lx, lz, kf] = spline(CAM, pp);
      const F = (tall ? W * 1.82 : Math.min(H * 1.12, W * .8)) * kf;
      const hy = H * (tall ? .45 : mix(.4, .43, seg(pp, .3, .9)));
      const yaw = Math.atan2(lx - ex, lz - ez), fx = Math.sin(yaw), fz = Math.cos(yaw), rx = fz, rz = -fx;
      const zOf = (x, z) => (x - ex) * fx + (z - ez) * fz;
      const PJ = (x, y, z) => { const dx = x - ex, dz = z - ez, zc = dx * fx + dz * fz; return [W2 + (dx * rx + dz * rz) * F / zc, hy + (ch - y) * F / zc, zc]; };
      // a polygon in the world, cut at the near plane, added to the path; always wound the same way, so shadows join
      const add = (P) => {
        const o = [];
        for (let i = 0; i < P.length; i++) {
          const A = P[i], B = P[(i + 1) % P.length], a = zOf(A[0], A[2]) - NEAR, b = zOf(B[0], B[2]) - NEAR;
          if (a >= 0) o.push(PJ(A[0], A[1], A[2]));
          if ((a >= 0) !== (b >= 0)) { const k = a / (a - b); o.push(PJ(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k)); }
        }
        if (o.length < 3) return false;
        let ar = 0; for (let i = 0; i < o.length; i++) { const q = o[(i + 1) % o.length]; ar += o[i][0] * q[1] - q[0] * o[i][1]; }
        if (ar < 0) o.reverse();
        c.moveTo(o[0][0], o[0][1]); for (let i = 1; i < o.length; i++) c.lineTo(o[i][0], o[i][1]); c.closePath();
        return true;
      };
      const fill = (P, style) => { c.beginPath(); if (add(P)) { c.fillStyle = style; c.fill(); } };
      const flat = (x, z, R, img, a) => { // a soft round lying on the ground
        const q = PJ(x, 0, z); if (q[2] < NEAR * 2) return;
        const w = R * F / q[2], h = w * Math.min(1, ch / q[2]); c.globalAlpha = a; c.drawImage(img, q[0] - w, q[1] - h, w * 2, h * 2);
      };

      // ---- the hour: the sun sinks from 25° to 17° while they pair off and he crosses ----
      const late = smooth(seg(pp, .1, .9)), el0 = mix(25, 17, late) * D2R;
      const sun = [Math.sin(SUNAZ) * Math.cos(el0), Math.sin(el0), Math.cos(SUNAZ) * Math.cos(el0)];
      const cot = Math.cos(el0) / Math.sin(el0), sx = -Math.sin(SUNAZ) * cot, sz = -Math.cos(SUNAZ) * cot; // where a metre of height throws its shadow
      const sunC = mixc([1.85, 1.32, .8], [1.85, 1.06, .5], late), amb = mixc([.36, .38, .44], [.25, .25, .34], late);
      const lit = (alb, nx, ny, nz, k = 1) => { const d = Math.max(0, nx * sun[0] + ny * sun[1] + nz * sun[2]) * k, s = .7 + .3 * ny; return [0, 1, 2].map((i) => tone(alb[i] * (amb[i] * s + sunC[i] * d))); };
      const fogC = mixc([224, 192, 150], [218, 156, 108], late), fogOf = (zc) => .85 * (1 - Math.exp(-Math.max(0, zc - 14) / 190));
      const fg = (col, zc) => mixc(col, fogC, fogOf(zc));
      const sunAt = (x, z, h) => c01(1.15 - Math.max(WH - (x - X0) / sx, RT - (ZF - z) / -sz) / h); // how much of a person of height h stands in the sun
      const gather = smooth(seg(pp, .64, .8));

      // ---- where the two are ----
      const go = seg(pp, .5, .68), gk = mix(go, smooth(go), .7), pro = lane(gk);
      const mid = [(ALI[0] + pro[0]) / 2, (ALI[1] + pro[1]) / 2];

      // ---- sky ----
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      const g = c.createLinearGradient(0, 0, 0, hy);
      g.addColorStop(0, rgb(mixc([44, 74, 104], [34, 50, 82], late))); g.addColorStop(.5, rgb(mixc([140, 138, 146], [152, 112, 122], late))); g.addColorStop(.82, rgb(mixc([204, 182, 150], [206, 150, 116], late))); g.addColorStop(1, rgb(fogC));
      c.fillStyle = g; c.fillRect(0, 0, W, hy + 2);
      { // the glow of the low sun, off the left edge
        const x = -W * .06, y = hy - H * .2, R = Math.max(W, H) * .8, q = c.createRadialGradient(x, y, 0, x, y, R);
        q.addColorStop(0, 'rgba(255,232,172,.95)'); q.addColorStop(.25, 'rgba(255,178,100,.66)'); q.addColorStop(.6, 'rgba(250,136,88,.27)'); q.addColorStop(1, 'rgba(240,150,90,0)');
        c.fillStyle = q; c.fillRect(0, 0, W, hy + 2);
      }
      st.hills.forEach((E, li) => {
        c.beginPath(); c.moveTo(0, hy + 2); let top = hy;
        for (let i = 0; i <= 120; i++) { const a = -1.7 + i / 120 * 3.4 - yaw; if (Math.abs(a) > 1.1) continue; const x = W2 + Math.tan(a) * F, y = hy - E[i] * F; top = Math.min(top, y); c.lineTo(x, y); }
        c.lineTo(W, hy + 2); c.closePath();
        const q = c.createLinearGradient(0, top, 0, hy), b = mixc([128, 108, 122], [98, 76, 88], li);
        q.addColorStop(0, rgb(mixc(b, fogC, li ? .3 : .45))); q.addColorStop(1, rgb(mixc(b, fogC, .85))); c.fillStyle = q; c.fill();
      });
      const palms = (lv) => st.palms.forEach(([x, z, h, l, k, ph]) => {
        if (l !== lv) return;
        const q = PJ(x, 0, z); if (q[2] < 6) return;
        const s = h * F / q[2], w = s * 440 / 640; if (q[0] + w < 0 || q[0] - w > W) return;
        const im = st.palmKinds[l][k], sh = .008 * Math.sin(t * .7 + ph); // the crown moves a little in the air
        c.setTransform(1, 0, sh, 1, q[0], q[1]); c.drawImage(im.cv, -w * im.fx, -s, w, s); c.setTransform(1, 0, 0, 1, 0, 0);
      });
      palms(2);
      { const q = c.createLinearGradient(0, hy - .07 * F, 0, hy); q.addColorStop(0, rgb(fogC, 0)); q.addColorStop(1, rgb(fogC, .75)); c.fillStyle = q; c.fillRect(0, hy - .07 * F, W, .07 * F + 2); }
      palms(1);

      // ---- the ground, then everything the sun does not reach, in one path ----
      const gl = lit([.66, .52, .37], 0, 1, 0);
      { const q = c.createLinearGradient(0, hy, 0, H), sp = H - hy;
        q.addColorStop(0, rgb(fogC)); [60, 34, 20, 12, 7].forEach((d) => { const o = ch * F / (d * sp); if (o < 1) q.addColorStop(o, rgb(mixc(fg(gl, d), fogC, c01((d - 20) / 60)))); }); q.addColorStop(1, rgb(gl));
        c.fillStyle = q; c.fillRect(0, hy, W, H - hy); }
      st.patch.forEach(([x, z, R, k]) => flat(x, z, R, k < .5 ? st.dark : st.warm, k < .5 ? .13 : .1));
      c.globalAlpha = 1;
      [['rgba(58,36,20,.3)', 0], ['rgba(255,226,172,.2)', 1]].forEach(([col, k]) => { // each scuff: a small hollow and its lit rim
        c.beginPath();
        st.scuff.forEach(([x, z, R, a]) => { const q = PJ(x, 0, z); if (q[2] < 1.2 || q[2] > 24 || q[0] < 0 || q[0] > W) return; const w = R * F / q[2], h = Math.max(.6, w * ch / q[2] * .55), y = q[1] + (k ? h * .9 : 0); c.moveTo(q[0] + w, y); c.ellipse(q[0], y, w, h * (k ? .5 : 1), 0, 0, TAU); });
        c.fillStyle = col; c.fill();
      });
      // the people of this moment
      const men = st.men.map((q) => {
        const k0 = seg(pp, q.at, q.at + .085), k = smooth(k0), x = mix(q.x0, q.x1, k), z = mix(q.z0, q.z1, k), d = Math.hypot(q.x1 - q.x0, q.z1 - q.z0), going = k0 > 0 && k0 < 1;
        return { q, k, x, z, zc: zOf(x, z), step: going ? Math.sin(k * Math.max(1, Math.round(d / .72)) * Math.PI) : 0, dir: going ? Math.sign((q.x1 - q.x0) * rx + (q.z1 - q.z0) * rz) : 0 };
      });
      const cast = (x, z, h) => { // a standing body laid along the ground: hem, shoulders, head
        const L = Math.hypot(sx, sz), px = -sz / L, pz = sx / L, at = (u, v) => [x + sx * h * u + px * h * v, 0, z + sz * h * u + pz * h * v];
        add([at(0, -.17), at(.45, -.15), at(.8, -.13), at(.86, -.05), at(.9, -.08), at(.96, -.07), at(1, 0), at(.96, .07), at(.9, .08), at(.86, .05), at(.8, .13), at(.45, .15), at(0, .17)]);
      };
      c.beginPath();
      add([[X0, 0, -9], [X0 + WH * sx, 0, -9 + WH * sz], [X0 + WH * sx, 0, ZF], [X0, 0, ZF]]);
      add([[X0, 0, ZB], [X0, 0, ZF + RT * sz], [X1, 0, ZF + RT * sz], [X1, 0, ZB]]);
      men.forEach((o) => { if (o.zc > -3) cast(o.x, o.z, o.q.h); });
      cast(ALI[0], ALI[1], 1.8); cast(pro[0], pro[1], 1.85);
      c.fillStyle = 'rgba(48,30,44,.56)'; c.fill();
      // the light that gathers: on the sand, before anyone stands on it
      c.globalCompositeOperation = 'lighter';
      flat(ALI[0], ALI[1], 2.6, st.warm, .22 * smooth(seg(pp, .3, .45)));
      flat(pro[0], pro[1], 2.2, st.warm, .2);
      flat(mid[0], mid[1], 5.6, st.warm, .4 * gather);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;

      palms(0);
      wall(X1, -1); wall(X0, 1);
      portico();

      // ---- the people, far to near ----
      const items = men.filter((o) => o.zc > 1.2).map((o) => [o.zc, () => man(o)]);
      const amH = mix(.95, .84, late), hold = smooth(seg(pp, .675, .75));
      const holy = (who, x, z, mh, o) => { const q = PJ(x, 0, z), h = mh * F / q[2]; contact(q, h); Holy.draw(c, { who, x: q[0], y: q[1], h, t, amb: amH, flip: true, ...o }); };
      const qa = PJ(ALI[0], 0, ALI[1]), qp = PJ(pro[0], 0, pro[1]), ha = 1.8 * F / qa[2], hp = 1.85 * F / qp[2];
      const reach = (d, h) => (hold > 0 ? [[-mix(Math.sign(d) * .13, d / 2 / h, hold), mix(-.42, -.46, hold)]] : []); // flipped figures (their lit side to the sun): dx is mirrored
      items.push([Math.max(qa[2], qp[2]) + .02, () => { // the glow stands behind the two, so their veils stay clear
        c.globalCompositeOperation = 'lighter';
        [[qa, ha, .2], [qp, hp, .22]].forEach(([q, h, a]) => { c.globalAlpha = a + .14 * gather; c.drawImage(st.warm, q[0] - h * .8, q[1] - h * 1.72, h * 1.6, h * 1.6); });
        const q = PJ(mid[0], 1.1, mid[1]), w = 4 * F / q[2]; c.globalAlpha = .4 * gather; c.drawImage(st.warm, q[0] - w, q[1] - w, w * 2, w * 2);
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      }]);
      items.push([qa[2], () => { holy('ali', ALI[0], ALI[1], 1.8, { pose: 'stand', arms: reach(qp[0] - qa[0], ha) }); }]);
      items.push([qp[2] + .01, () => { holy('prophet', pro[0], pro[1], 1.85, { pose: go > 0 && go < 1 ? 'walk' : 'stand', phase: gk * 9, seed: 2, arms: reach(qa[0] - qp[0], hp) }); }]);
      items.sort((a, b) => b[0] - a[0]).forEach((it) => it[1]());

      // ---- the air: dust in the low light ----
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = '#ffe2ac';
      st.motes.forEach(([a, b, d, e]) => { const q = PJ(-9 + a * 20 + Math.sin(t * .1 + e * 9) * .5, .2 + b * 2.6 + Math.sin(t * .16 + a * 30) * .2, 3 + d * 15); if (q[2] < 2) return; const s = (.8 + 1.4 * e) * dpr; c.globalAlpha = .12 + .3 * e; c.fillRect(q[0], q[1], s, s); });
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';

      // ---- the frame: the court falls back round the two, a deeper sky behind the words, a fine grain ----
      if (gather > .01) {
        const q = PJ(mid[0], .95, mid[1]), R = 1.85 * F / q[2], v = c.createRadialGradient(q[0], q[1], R * .75, q[0], q[1], R * 3.2);
        v.addColorStop(0, 'rgba(26,14,20,0)'); v.addColorStop(1, `rgba(26,14,20,${(.46 * gather).toFixed(3)})`); c.fillStyle = v; c.fillRect(0, 0, W, H);
      }
      const vg = c.createRadialGradient(W2, H * .58, Math.max(W, H) * .34, W2, H * .58, Math.max(W, H) * .8);
      vg.addColorStop(0, 'rgba(12,8,12,0)'); vg.addColorStop(1, 'rgba(12,8,12,.4)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      const tg = c.createLinearGradient(0, 0, 0, H * .42);
      tg.addColorStop(0, 'rgba(14,16,36,.34)'); tg.addColorStop(.6, 'rgba(14,16,36,.16)'); tg.addColorStop(1, 'rgba(14,16,32,0)'); c.fillStyle = tg; c.fillRect(0, 0, W, H * .42);
      const cap = seg(pp, .02, .1) * (1 - seg(pp, .46, .54)), vow = seg(pp, .68, .78);
      const scrim = (x, y, a, w, h) => { if (a < .01) return; c.setTransform(w, 0, 0, h, x, y); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(16,14,28,${a.toFixed(3)})`); q.addColorStop(.55, `rgba(16,14,28,${(a * .6).toFixed(3)})`); q.addColorStop(1, 'rgba(16,14,28,0)'); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.setTransform(1, 0, 0, 1, 0, 0); };
      if (tall) scrim(W * .6, H * .16, .4 * cap, W * .9, H * .2); else scrim(W * .84, H * .15, .42 * cap, W * .36, H * .28);
      scrim(W2, H * (tall ? .17 : .2), .6 * vow, W * (tall ? .95 : .42), H * (tall ? .24 : .3));
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .085; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;

      // ================= painters =================
      // a long wall of mud brick running away from us; n = the side its face looks to (+1 right, -1 left)
      function wall(x, n) {
        const top = (z) => WH + .05 * Math.sin(z * 1.3 + x) + .035 * Math.sin(z * 3.7), zs = []; for (let z = ZB; z >= -9; z -= 1.6) zs.push(z);
        const face = lit([.68, .5, .34], n, 0, 0), sh = lit([.68, .5, .34], n, 0, 0, 0), cap2 = lit([.72, .55, .38], 0, 1, 0, 1.3), T = .55;
        c.lineWidth = 1;
        for (let i = 0; i < zs.length - 1; i++) { // in lengths, so the haze and the light run along it
          const a = zs[i], b = zs[i + 1], zc = zOf(x, (a + b) / 2);
          c.beginPath(); if (add([[x, 0, a], [x, 0, b], [x, top(b), b], [x, top(a), a]])) { c.fillStyle = c.strokeStyle = rgb(fg(mixc(face, sh, .08 * st.brick[i]), zc)); c.fill(); c.stroke(); }
          c.beginPath(); if (add([[x, top(a), a], [x, top(b), b], [x - n * T, top(b), b], [x - n * T, top(a), a]])) { c.fillStyle = c.strokeStyle = rgb(fg(cap2, zc)); c.fill(); c.stroke(); }
        }
        c.beginPath(); // the courses under the plaster, showing here and there
        for (let z = ZB; z > -4; z -= .62) for (let y = .3; y < 2.6; y += .3) {
          const k = Math.sin(z * 12.9 + y * 78.2) * 43758.5, f = k - Math.floor(k); if (f > .34) continue;
          const A = PJ(x, y, z), B = PJ(x, y, z - .56); if (B[2] < 2 || A[2] < 2) continue; c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]);
          if (f < .12) { const D = PJ(x, y + .28, z); c.moveTo(A[0], A[1]); c.lineTo(D[0], D[1]); }
        }
        c.strokeStyle = 'rgba(52,28,16,.28)'; c.lineWidth = Math.max(1, .012 * F / 12); c.stroke();
        // dust at its foot, and the shadow of the portico on its far end
        for (const [y, a] of [[.22, .2], [.55, .12], [1, .08]]) fill([[x, 0, ZB], [x, 0, -9], [x, y, -9], [x, y, ZB]], `rgba(46,26,18,${a})`);
        if (n < 0) fill([[x, 0, ZF + RT * sz], [x, WH, ZF + (RT - WH) * sz], [x, WH, ZB], [x, 0, ZB]], 'rgba(40,26,40,.55)');
      }

      function portico() {
        const zf = zOf(0, ZF), back = lit([.56, .42, .3], 0, 0, -1, 0);
        // the wall at the back, dark under the roof, paler near the floor where the court's light comes in
        c.beginPath(); if (!add([[X0, 0, ZB], [X1, 0, ZB], [X1, RH, ZB], [X0, RH, ZB]])) return;
        { const a = PJ(0, RH, ZB)[1], b = PJ(0, 0, ZB)[1], q = c.createLinearGradient(0, a, 0, b); q.addColorStop(0, rgb(fg(mixc(back, [26, 16, 14], .78), zf))); q.addColorStop(1, rgb(fg(mixc(mixc(back, [26, 16, 14], .3), [170, 110, 60], .22), zf))); c.fillStyle = q; c.fill(); }
        // small suns through the fronds, on the floor and the back wall
        c.globalCompositeOperation = 'lighter';
        st.dapple.forEach(([x, z, R, k]) => { const on = k > .45, q = on ? PJ(x, 0, z) : PJ(x, .3 + (z - ZF) * .25, ZB - .02), w = R * F / q[2]; c.fillStyle = `rgba(255,190,110,${(.1 + .3 * (k * 7 % 1)).toFixed(3)})`; c.beginPath(); c.ellipse(q[0], q[1], w, on ? w * ch / q[2] * 1.6 + .5 : w * 1.9, .25, 0, TAU); c.fill(); });
        c.globalCompositeOperation = 'source-over';
        // the underside of the roof, its cross-beams and trunks, back row first
        if (ch < RH) fill([[X0, RH, ZF], [X1, RH, ZF], [X1, RH, ZB], [X0, RH, ZB]], rgb(fg([38, 25, 18], zf)));
        [2, 1, 0].forEach((k) => {
          const z = ROWS[k];
          fill([[X0, RH - .26, z], [X1, RH - .26, z], [X1, RH, z], [X0, RH, z]], rgb(fg(mixc(lit([.36, .25, .16], -.3, 0, -1, .2), [24, 15, 12], k * .3), zf)));
          st.trunks.forEach(([x, tz, R, ln, kk]) => { // the left side lit where the sun gets in under the roof
            if (kk !== k) return;
            const a = PJ(x, 0, tz), b = PJ(x + ln, RH - .1, tz), w = R * F / a[2], w2 = w * .82, in0 = k ? .25 : .95, alb = [.56, .39, .25];
            const q = c.createLinearGradient(a[0] - w, 0, a[0] + w, 0); q.addColorStop(0, rgb(fg(lit(alb, -.8, 0, -.2, in0), zf))); q.addColorStop(.42, rgb(fg(lit(alb, -.5, 0, -.7, in0 * .6), zf))); q.addColorStop(1, rgb(fg(mixc(lit(alb, 1, 0, 0, 0), [20, 13, 14], .45), zf)));
            c.beginPath(); c.moveTo(a[0] - w * 1.15, a[1]); c.lineTo(b[0] - w2, b[1]); c.lineTo(b[0] + w2, b[1]); c.lineTo(a[0] + w * 1.15, a[1]); c.closePath(); c.fillStyle = q; c.fill();
            c.beginPath(); for (let y = .12; y < 1; y += .055) { const X = mix(a[0], b[0], y), Y = mix(a[1], b[1], y), ww = mix(w, w2, y); c.moveTo(X - ww, Y); c.quadraticCurveTo(X, Y + ww * .8, X + ww, Y - ww * .3); }
            c.strokeStyle = 'rgba(28,15,10,.42)'; c.lineWidth = Math.max(.8, .03 * F / a[2]); c.stroke();
          });
        });
        // the shade that gathers under the roof
        { const a = PJ(0, RH, ZF)[1], b = PJ(0, 1.5, ZF)[1], q = c.createLinearGradient(0, a, 0, b); q.addColorStop(0, 'rgba(22,13,14,.72)'); q.addColorStop(1, 'rgba(22,13,14,0)'); fill([[X0, 1.5, ZF], [X1, 1.5, ZF], [X1, RH, ZF], [X0, RH, ZF]], q); }
        // the roof: laid fronds, its ragged edge hanging over the court
        if (ch > RT) fill([[X0 - .2, RT, ZF - .35], [X1 + .2, RT, ZF - .35], [X1 + .2, RT + .1, ZB], [X0 - .2, RT + .1, ZB]], rgb(fg(lit([.5, .4, .24], -.2, .9, -.2, 1.1), zf)));
        fill([[X0 - .2, RH - .02, ZF - .3], [X1 + .2, RH - .02, ZF - .3], [X1 + .2, RT, ZF - .35], [X0 - .2, RT, ZF - .35]], rgb(fg(mixc(lit([.42, .31, .19], -.5, .3, -.6, .55), [30, 20, 16], .15), zf)));
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          st.fringe.forEach(([x, l, dx, a], i) => { if (i % 3 !== k) return; const A = PJ(x, RT - .05 - a * .3, ZF - .36), B = PJ(x + dx, RH - .02 - l + a * .12, ZF - .4); c.moveTo(A[0], A[1]); c.quadraticCurveTo(B[0], (A[1] + B[1]) / 2, B[0], B[1]); });
          c.strokeStyle = rgb(fg(mixc([54, 38, 24], [206, 162, 92], [0, .4, .85][k]), zf), .9); c.lineWidth = Math.max(.8, [.07, .05, .032][k] * F / zf); c.stroke();
        }
        c.beginPath(); // stray ends along the top line
        st.straw.forEach(([x, a, b, d]) => { const A = PJ(x, RT - .04, ZF - .35), B = PJ(x + (a - .5) * .9, RT + .04 + b * b * .3, ZF - .35 + d); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); });
        c.strokeStyle = rgb(fg([190, 150, 88], zf), .85); c.lineWidth = Math.max(.8, .035 * F / zf); c.stroke();
      }

      function contact(q, h) { c.globalAlpha = .7; c.drawImage(st.dark, q[0] - h * .27, q[1] - h * .05, h * .54, h * .1); c.globalAlpha = 1; }

      // a companion standing: robe, cloak, wrapped head; no face. Drawn in units of his height, up is negative
      function man(o) {
        const { q, k, step } = o, P = PJ(o.x, 0, o.z), h = q.h * F / P[2]; if (P[0] < -h || P[0] > W + h) return;
        contact(P, h);
        const on = sunAt(o.x, o.z, q.h), near = c01(1.4 - Math.hypot(o.x - mid[0], o.z - mid[1]) / 5) * gather, f = fogOf(P[2]);
        const mt = men[q.mate], M = PJ(mt.x, 0, mt.z), side = Math.sign(M[0] - P[0]) || 1, join = smooth(seg(k, .8, 1));
        const lean = side * .02 * join + o.dir * .02 * Math.abs(step), sw = step * .03 + .004 * Math.sin(t * .8 + q.ph), bob = Math.abs(step) * .01;
        // nx to the right of the picture, nz towards us
        const col = (alb, nx, nz, s) => rgb(mixc(mixc(lit(alb, nx * rx - nz * fx, .12, nx * rz - nz * fz, on * s * 1.35), fogC, f), [255, 206, 136], .12 * near));
        const tri = (alb, w, s = 1) => { const g3 = c.createLinearGradient(-w, 0, w, 0); g3.addColorStop(0, col(alb, -.95, .1, s)); g3.addColorStop(.38, col(alb, -.45, .85, s * .8)); g3.addColorStop(1, col(alb.map((v) => v * .72), .9, .3, 0)); return g3; };
        c.setTransform(h * q.w, 0, -lean * h, h, P[0], P[1] - bob * h);
        const SH = .118, HW = q.kind === 1 ? .13 : .165, sy = -.8, y0 = q.kind === 1 ? -.045 : 0;
        if (q.kind === 1) { c.fillStyle = 'rgba(46,28,20,.95)'; c.beginPath(); c.ellipse(-.05 + step * .05, -.008, .04, .014, 0, 0, TAU); c.ellipse(.05 - step * .05, -.008, .04, .014, 0, 0, TAU); c.fill(); } // sandals under a shorter robe
        c.beginPath(); c.moveTo(-.035, sy - .04);
        c.quadraticCurveTo(-SH * .8, sy - .03, -SH, sy + .045);
        c.bezierCurveTo(-SH * 1.12, -.45, -HW + sw, -.2, -HW + sw * 1.4, y0);
        c.quadraticCurveTo(sw, y0 + .02, HW + sw * 1.4, y0);
        c.bezierCurveTo(HW + sw, -.2, SH * 1.12, -.45, SH, sy + .045);
        c.quadraticCurveTo(SH * .8, sy - .03, .035, sy - .04); c.closePath();
        c.fillStyle = tri(q.kind === 1 ? q.tunic : q.cloak, HW); c.fill();
        c.save(); c.clip();
        const tx = q.turn * .07;
        if (q.kind === 0 && !q.back) { // a cloak hanging apart over a paler robe
          c.beginPath(); c.moveTo(tx - .018, sy); c.lineTo(tx + .03, sy); c.quadraticCurveTo(tx + .05, -.4, tx + .075 + sw, .03); c.lineTo(tx - .055 + sw, .03); c.quadraticCurveTo(tx - .03, -.4, tx - .018, sy); c.fillStyle = tri(q.tunic, .12, .9); c.fill();
          c.strokeStyle = 'rgba(24,14,14,.4)'; c.lineWidth = .012; c.beginPath(); c.moveTo(tx + .03, sy); c.quadraticCurveTo(tx + .05, -.4, tx + .075 + sw, .03); c.stroke();
        }
        if (q.kind === 1) { c.fillStyle = 'rgba(52,30,20,.7)'; c.fillRect(-.2, -.5, .4, .028); } // a girdle
        if (q.kind === 2) { // a mantle thrown over one shoulder
          c.beginPath(); c.moveTo(-.2, sy - .04); c.lineTo(.02 + tx, sy - .05); c.quadraticCurveTo(.1, -.55, .2, -.36); c.lineTo(.2, -.3); c.quadraticCurveTo(.02, -.3, -.2, -.1); c.closePath(); c.fillStyle = tri(q.tunic, .16, .95); c.fill();
          c.strokeStyle = 'rgba(24,14,14,.3)'; c.lineWidth = .01; c.beginPath(); c.moveTo(-.12, sy + .02); c.quadraticCurveTo(0, -.5, .19, -.3); c.moveTo(-.13, -.62); c.quadraticCurveTo(-.02, -.42, .17, -.25); c.stroke();
        }
        if (h > 34) { // folds
          c.strokeStyle = 'rgba(24,12,14,.26)'; c.lineWidth = .013; c.beginPath();
          [-.085, -.04, .055, .1].forEach((x, i) => { c.moveTo(x * .75 + tx * .3, -.52 + i * .03); c.quadraticCurveTo(x * .9, -.25, x * 1.35 + sw * 1.2, .02); }); c.stroke();
          c.strokeStyle = `rgba(255,214,150,${(.2 * on).toFixed(3)})`; c.lineWidth = .009; c.beginPath(); [-.1, -.055].forEach((x) => { c.moveTo(x * .8, -.6); c.quadraticCurveTo(x, -.3, x * 1.35 + sw, .02); }); c.stroke();
        }
        { const g4 = c.createLinearGradient(0, -.3, 0, 0); g4.addColorStop(0, 'rgba(40,20,20,0)'); g4.addColorStop(1, 'rgba(40,20,20,.3)'); c.fillStyle = g4; c.fillRect(-.25, -.3, .5, .32); }
        c.restore();
        // the outer arm at his side
        const arm = (ax, ay, bx, by, dx, dy, w, st2) => { c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(bx, by, dx, dy); c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = st2; c.stroke(); };
        const cl = q.kind === 1 ? q.tunic : q.cloak, d = (M[0] - P[0]) / h / q.w;
        arm(-side * .105, sy + .06, -side * .15, -.6, -side * .125 + sw, -.42, .058, side > 0 ? col(cl, -.9, .3, 1) : col(cl.map((v) => v * .7), .8, .3, 0));
        if (join > .02) { // the inner arm: hand to hand, or laid across his brother's shoulders
          const cc = col(cl.map((v) => v * .92), -.3, .9, .7);
          if (q.emb) arm(side * .08, sy + .05, mix(side * .1, d * .5, join), mix(-.6, sy - .02, join), mix(side * .1, d + side * .07, join), mix(-.45, sy + .05, join), .056, cc);
          else arm(side * .1, sy + .07, mix(side * .13, d * .3, join), -.6, mix(side * .1, d * .5, join), -.47, .052, cc);
        }
        // the head: a turban, or a cloth that falls to the shoulders
        const h0 = tx * .2 + lean * .3, hy0 = -.905;
        c.beginPath();
        if (q.turban) {
          c.moveTo(-.04 + h0, -.83); c.lineTo(.04 + h0, -.83); c.quadraticCurveTo(.05 + h0, -.87, .05 + h0, -.9); c.lineTo(-.05 + h0, -.9); c.quadraticCurveTo(-.05 + h0, -.87, -.04 + h0, -.83);
          c.fillStyle = col(q.head.map((v) => v * .8), -.2, .9, .5); c.fill();
          c.beginPath(); c.ellipse(h0, hy0 - .024, .074, .055, -.1 * side, 0, TAU); c.fillStyle = tri(q.head, .075); c.fill();
          if (h > 34) { c.strokeStyle = 'rgba(30,16,14,.3)'; c.lineWidth = .008; c.beginPath(); c.moveTo(h0 - .07, hy0 - .01); c.quadraticCurveTo(h0, hy0 + .01, h0 + .066, hy0 - .045); c.moveTo(h0 - .06, hy0 - .045); c.quadraticCurveTo(h0, hy0 - .025, h0 + .045, hy0 - .072); c.stroke(); }
          if (q.back) { c.beginPath(); c.moveTo(h0 - .02, hy0 + .02); c.lineTo(h0 + .025, hy0 + .02); c.lineTo(h0 + .035, -.68); c.lineTo(h0 - .012, -.69); c.closePath(); c.fillStyle = tri(q.head.map((v) => v * .92), .06, .9); c.fill(); } // its tail down his back
        } else {
          c.moveTo(-.095, -.755); c.quadraticCurveTo(-.066 + h0, -.84, -.064 + h0, -.91); c.bezierCurveTo(-.062 + h0, -.985, .062 + h0, -.985, .064 + h0, -.91); c.quadraticCurveTo(.066 + h0, -.84, .095, -.755); c.quadraticCurveTo(0, -.72, -.095, -.755);
          c.fillStyle = tri(q.head, .075, .95); c.fill();
          if (h > 34) { c.strokeStyle = 'rgba(30,16,14,.6)'; c.lineWidth = .013; c.beginPath(); c.moveTo(h0 - .063, -.925); c.quadraticCurveTo(h0, -.908, h0 + .063, -.925); c.stroke(); }
        }
        c.setTransform(1, 0, 0, 1, 0, 0);
      }
    },
  };
})();
