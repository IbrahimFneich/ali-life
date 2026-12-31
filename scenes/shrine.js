// المرقد في الغريّ: the high ground behind Kufa, from the night burial to the golden dome.
// Al-Hasan and al-Husayn carry the draped bier (Holy.draw; the body is never drawn), three faceless men walk with
// them; then the grave alone, a low unmarked mound, while days and nights pass over it; then the visits that make it
// known: the narrator a faceless robe, Imam al-Sadiq only a standing light; then a ring of stones, a small dome, and
// the shrine with its town. World in metres: the grave at the origin, the shrine's front faces -z, the edge of the
// high ground lies at about z = 110 with the river plain and Kufa below it, y up.
// The sky and the plan are composed for the picture, not surveyed: the sun rises left of the last view and strikes
// the front of the dome.
(() => {
  const D2R = Math.PI / 180;
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const tone = (x) => 255 * (1 - Math.exp(-1.15 * x));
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
  const hull = (P) => { // convex hull of points on the ground
    const s = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), lo = [], up = [];
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    for (const q of s) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = s.length - 1; i >= 0; i--) { const q = s[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    lo.pop(); up.pop();
    return lo.concat(up);
  };
  // The path of a body across the sky: it rises at azimuth az (from +z towards +x) and leans `tilt` off the zenith
  // to the right of where it rose. at(a) is its direction, a = 0 at rising, 90° at its highest, 180° at setting.
  const arcOf = (azDeg, tiltDeg) => {
    const az = azDeg * D2R, ti = tiltDeg * D2R;
    const e = [Math.sin(az), 0, Math.cos(az)], u = [Math.cos(az) * Math.sin(ti), Math.cos(ti), -Math.sin(az) * Math.sin(ti)];
    const n = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]];
    return { e, u, n, at: (a) => { const ca = Math.cos(a), sa = Math.sin(a); return [e[0] * ca + u[0] * sa, u[1] * sa, e[2] * ca + u[2] * sa]; } };
  };
  // camera: [p, angle° round the grave (0 = looking along +z), distance, height, screen row of the ground at the
  // grave, focal, screen column of the grave]
  const CAM = [
    [-.05, 9, 30, 4.2, .86, 1.05, .43], [0, 9, 30, 4.2, .86, 1.05, .43], [.14, 6, 21, 3.2, .86, 1.05, .4], [.2, 9, 16, 2.6, .86, 1.05, .4],
    [.26, 32, 10.5, 2, .85, 1, .4], [.35, 68, 9.5, 1.8, .85, 1, .4], [.44, 80, 11, 2.1, .85, 1, .4], [.5, 66, 13, 2.5, .85, 1, .4], [.6, 52, 15, 2.9, .85, 1, .4],
    [.66, 40, 33, 6, .84, 1, .4], [.7, 31, 47, 10, .83, 1, .4], [.735, 26, 86, 20, .81, 1, .4], [.77, 20, 122, 28, .8, 1, .4], [.86, 8, 150, 31, .79, 1, .44],
    [.93, 2, 142, 28, .79, 1, .5], [1.05, -3, 134, 26, .795, 1, .5],
  ];
  const PLAIN = -34, NEAR = 1.2;
  const SAND = [.62, .52, .39], ROCK = [.42, .37, .32], PLASTER = [.74, .65, .52], MARBLE = [.8, .76, .68], TILE = [.13, .4, .46];
  const ROBES = [[.32, .27, .22], [.5, .45, .37], [.2, .18, .2], [.7, .66, .58]];
  const SUN = arcOf(-98, 26), SUN2 = arcOf(-130, 26), MOON = arcOf(-29, 20);
  // bodies turned round an axis, bottom to top: [radius, height]
  const turned = (K, n) => Array.from({ length: n + 1 }, (_, i) => { const v = spline(K.map((q, j) => [j / (K.length - 1), ...q]), i / n); return [Math.max(.05, v[0]), v[1]]; });
  const DOME = turned([[8.4, 18.4], [9.5, 20.2], [10.1, 22.6], [10, 25.2], [9, 28], [7.2, 30.8], [4.8, 33.2], [2.4, 35], [.9, 36.4], [.3, 37.6]], 40);
  const DRUM = [[8.4, 11.5], [8.4, 17.6], [8.9, 17.8], [8.9, 18.4], [8.4, 18.4]];
  const FINIAL = [[.18, 37.6], [.18, 38.3], [.62, 38.7], [.62, 39.1], [.18, 39.5], [.36, 40], [.05, 41.6]];
  const SMALL = turned([[2.9, 4], [3.15, 4.8], [3, 5.9], [2.2, 7], [1, 7.8], [.15, 8.3]], 16);
  const MINAR = [[1.7, 0], [1.55, 24.4], [2.5, 25.8], [2.5, 27.4], [1.25, 27.4], [1.2, 32], [1.7, 32.3], ...turned([[1.45, 32.6], [1.6, 33.6], [1.15, 35], [.4, 36.2], [.08, 38]], 9)];
  // the roads, from far away to the gate
  const ROADS = [
    [[0, -330], [0, -36]], [[-420, -40], [-110, -56], [0, -44]], [[420, -64], [110, -60], [0, -44]],
    [[-250, -300], [-70, -90], [0, -44]], [[250, -300], [74, -96], [0, -44]], [[-330, 84], [-90, 52], [-56, -20], [-46, -44], [0, -44]], [[330, 96], [92, 50], [56, -20], [46, -44], [0, -44]],
  ].map((P) => { let L = 0; const s = [0]; for (let i = 1; i < P.length; i++) s.push(L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, s, L }; });
  const onRoad = (R, d) => { let i = 1; while (i < R.s.length - 1 && d > R.s[i]) i++; const l = R.s[i] - R.s[i - 1], u = c01((d - R.s[i - 1]) / l), A = R.P[i - 1], B = R.P[i]; return [mix(A[0], B[0], u), mix(A[1], B[1], u), -(B[1] - A[1]) / l, (B[0] - A[0]) / l]; };
  const roadGap = (x, z) => { let m = 1e9; ROADS.forEach(({ P }) => { for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], dx = P[i][0] - ax, dz = P[i][1] - az, u = c01(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(x - ax - dx * u, z - az - dz * u)); } }); return m; };

  // a man seen from no side in particular: a cloak and a turban, no face; x, y = his ground point, h = his height
  function cloak(c, x, y, h) {
    c.beginPath(); c.moveTo(x - h * .19, y);
    c.bezierCurveTo(x - h * .15, y - h * .25, x - h * .19, y - h * .5, x - h * .165, y - h * .7);
    c.quadraticCurveTo(x - h * .15, y - h * .8, x - h * .045, y - h * .835); c.lineTo(x + h * .045, y - h * .835);
    c.quadraticCurveTo(x + h * .15, y - h * .8, x + h * .165, y - h * .7);
    c.bezierCurveTo(x + h * .19, y - h * .5, x + h * .15, y - h * .25, x + h * .19, y);
    c.quadraticCurveTo(x, y + h * .02, x - h * .19, y); c.closePath();
  }
  function turban(c, x, y, h) {
    c.beginPath(); c.ellipse(x, y - h * .945, h * .083, h * .055, -.06, 0, TAU);
  }

  S.shrine = {
    init(el, st) {
      st.cv = el.querySelector('canvas');
      st.ctx = st.cv.getContext('2d');
      st.soft = sprite([[0, 'rgba(255,255,255,1)'], [.22, 'rgba(255,255,255,.42)'], [.55, 'rgba(255,255,255,.09)'], [1, 'rgba(255,255,255,0)']]);
      st.gold = sprite([[0, 'rgba(255,250,232,1)'], [.14, 'rgba(255,232,170,.6)'], [.4, 'rgba(243,205,120,.16)'], [1, 'rgba(243,205,120,0)']]);
      st.bloom = sprite([[0, 'rgba(255,246,220,1)'], [.09, 'rgba(255,228,164,.52)'], [.28, 'rgba(243,200,112,.12)'], [.6, 'rgba(243,190,100,.03)'], [1, 'rgba(243,190,100,0)']], 256);
      st.fire = sprite([[0, 'rgba(255,196,112,.8)'], [.25, 'rgba(255,160,76,.3)'], [.6, 'rgba(240,120,50,.06)'], [1, 'rgba(240,120,50,0)']], 256);
      st.lamp = sprite([[0, 'rgba(255,214,140,.95)'], [.3, 'rgba(255,170,80,.3)'], [1, 'rgba(255,150,60,0)']], 64);
      // one good generator for everything: core.js's rng is a plain LCG and its points fall on a lattice
      let sd = 0x9e3779b9;
      const rs = () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
      const NS = 9000; st.stars = new Float32Array(NS * 5);
      for (let i = 0; i < NS; i++) {
        let v;
        if (i % 5 < 2) { const u = rs() * TAU, n = (rs() + rs() + rs() - 1.5) * .2; v = [Math.cos(u), Math.sin(u) * .5 - n * .866, Math.sin(u) * .866 + n * .5]; }
        else { const z = rs() * 2 - 1, a = rs() * TAU, q = Math.sqrt(1 - z * z); v = [q * Math.cos(a), q * Math.sin(a), z]; }
        const l = Math.hypot(v[0], v[1], v[2]);
        st.stars.set([v[0] / l, v[1] / l, v[2] / l, rs() ** 2.4, rs()], i * 5);
      }
      const r = rs;
      st.ridges = [[3200, 95], [6500, 230]].map(([D, hh]) => {
        const ph = [r() * 9, r() * 9, r() * 9], N = 300;
        return { D, hs: Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return hh * Math.max(.06, .42 + .26 * Math.sin(a * 5 + ph[0]) + .16 * Math.sin(a * 11 + ph[1]) + .1 * Math.sin(a * 27 + ph[2])); }) };
      });
      // low swells of sand round the grave, none towards the edge of the high ground
      st.dunes = [[30, .55], [52, 1.5], [82, 2.6]].map(([D, hh], k) => {
        const ph = [r() * 9, r() * 9, r() * 9], N = 220;
        return { D, hs: Array.from({ length: N }, (_, i) => { const a = i / N * TAU, d = Math.atan2(Math.sin(a), Math.cos(a)); return hh * Math.max(0, .45 + .4 * Math.sin(a * (4 + k) + ph[0]) + .22 * Math.sin(a * (9 + k * 2) + ph[1])) * (1 - Math.exp(-((d / .75) ** 4))); }) };
      });
      st.edge = Array.from({ length: 81 }, (_, i) => { const x = (i - 40) * 30; return [x, 110 + 11 * Math.sin(x * .021 + 1) + 6 * Math.sin(x * .067) + 5 * r() + x * x * .0006]; });
      st.kufa = Array.from({ length: 130 }, () => [-150 + (r() + r() + r() - 1.5) * 760, 1750 + r() * 900, r(), r()]);
      st.palms = Array.from({ length: 420 }, () => { const x = (r() - .5) * 9000; return [x, 1150 + (r() - .5) * 240 + 90 * Math.sin(x * .003), (5 + r() * 9) * (.55 + .45 * Math.sin(x * .004 + 1))]; });
      st.peb = Array.from({ length: 240 }, () => { const a = r() * TAU, d = 2.4 + 34 * r() ** 1.5; return [Math.sin(a) * d, Math.cos(a) * d, .03 + .09 * r() ** 3]; });
      st.blow = Array.from({ length: 80 }, () => [r(), r(), r(), r()]);
      st.rip = Array.from({ length: 46 }, () => [r() * 9, r() * 9, r()]);
      st.ring = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU; return [Math.cos(a) * 1.9, Math.sin(a) * 1.15, .1 + .07 * r(), r()]; });
      // the town: flat-roofed houses that leave the roads free
      st.town = [];
      for (let i = 0; i < 1500 && st.town.length < 330; i++) {
        const a = r() * TAU, R = 58 + 210 * r() ** 1.1, x = Math.sin(a) * R * 1.35, z = Math.cos(a) * R, w = 7 + r() * 7, d = 7 + r() * 6;
        if ((Math.abs(x) < 47 + w / 2 && z > -60 && z < 44) || z > 92 - x * x * .0001 || roadGap(x, z) < 5 + w * .6) continue;
        if (st.town.some((b) => Math.abs(b.cx - x) < (b.w + w) / 2 + .8 && Math.abs(b.cz - z) < (b.d + d) / 2 + .8)) continue;
        st.town.push({ cx: x, cz: z, w, d, x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h: 3.4 + r() * 3 + (r() < .2 ? 2.6 : 0), alb: ((k) => [.78 * k, .66 * k, .5 * k])(.8 + .3 * r()), win: r(), fl: r(), at: .725 + .1 * c01((R - 50) / 190) + .03 * r() });
      }
      st.pil = Array.from({ length: 520 }, () => [Math.floor(r() * ROADS.length), r(), (r() + r() - 1), .5 + r() * .8, r()]);
      // the visitors: those of the small dome, then those of the court [x, z, height, robe, arrives at, court]
      st.folk = Array.from({ length: 60 }, (_, i) => {
        if (i < 13) { const a = 2.3 + i * .22 + r() * .1, R = 6.4 + r() * 3.4; return [Math.sin(a) * R, Math.cos(a) * R, 1.6 + r() * .15, i % 4, .635 + r() * .035, 0]; }
        return [(r() - .5) * 58, -27 + r() * 11, 1.6 + r() * .15, i % 4, .8 + r() * .09, 1];
      });
    },

    frame(p, t, el, st) {
      fit(st.cv);
      const c = st.ctx, W = st.cv.width, H = st.cv.height, m = Math.min(W, H);
      const dpr = W / (st.cv.clientWidth || W);
      const pp = Math.min(1.05, Math.max(-.05, p));
      const tall = W < H * .8;
      let [th, dist, ch, ys, kf, sx] = spline(CAM, pp);
      th *= D2R;
      if (tall) { sx = .5; const k = smooth(seg(pp, .7, .9)); ys -= .07 * k; dist *= 1 - .1 * k + .22 * (1 - smooth(seg(pp, .19, .27))) + .3 * Math.exp(-(((pp - .74) / .035) ** 2)); }
      const W2 = W * sx, F = Math.min(H * 1.5, W * 2.3) * kf;
      const fx = -Math.sin(th), fz = Math.cos(th), rx = fz, rz = -fx;
      const cxw = -dist * fx, czw = -dist * fz;
      const hy = ys * H - ch * F / dist;
      const PJ = (x, y, z) => { const dx = x - cxw, dz = z - czw, zc = dx * fx + dz * fz; return [W2 + (dx * rx + dz * rz) * F / zc, hy + (ch - y) * F / zc, zc]; };
      const zOf = (x, z) => (x - cxw) * fx + (z - czw) * fz;
      const DIR = (d) => { const zc = d[0] * fx + d[2] * fz; return zc < .1 ? null : [W2 + (d[0] * rx + d[2] * rz) / zc * F, hy - d[1] / zc * F]; };
      const trace = (P) => { c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); };
      const poly = (P) => { c.beginPath(); trace(P); };
      const ground = (P, y = 0) => { // a polygon lying on the ground, cut at the camera's near plane, then projected
        const out = [];
        for (let i = 0; i < P.length; i++) {
          const A = P[i], B = P[(i + 1) % P.length], za = zOf(A[0], A[1]) - NEAR, zb = zOf(B[0], B[1]) - NEAR;
          if (za >= 0) out.push(PJ(A[0], y, A[1]));
          if ((za >= 0) !== (zb >= 0)) { const k = za / (za - zb); out.push(PJ(A[0] + (B[0] - A[0]) * k, y, A[1] + (B[1] - A[1]) * k)); }
        }
        return out;
      };
      const add = (img, x, y, rw, a, rh = rw) => { if (a <= .003) return; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.drawImage(img, x - rw, y - rh, rw * 2, rh * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
      const pool = (img, x, z, R, a, y = 0) => { const q = PJ(x, y, z); if (q[2] < NEAR) return; const rw = R * F / q[2]; add(img, q[0], q[1], rw, a, rw * Math.min(1, ch / q[2] * 1.15)); }; // light lying on the ground

      // ---- the hour, in days: .25 sunrise, .75 sunset. The burial night, then days in a rush, two visits, a last dawn ----
      const kT = seg(pp, .23, .45);
      const T = pp < .23 ? .1 + .02 * seg(pp, -.05, .23) : pp < .45 ? mix(.12, 5.2, mix(kT, smooth(kT), .75)) : spline([[.45, 5.2], [.48, 5.252], [.52, 5.268], [.555, 5.735], [.615, 5.765], [.66, 6.02], [.8, 6.17], [.87, 6.236], [.93, 6.28], [1.05, 6.296]], pp)[0];
      const last = pp > .64, sun = (last ? SUN2 : SUN).at((T - .25) * TAU), moon = last ? [-.62, .55, -.56] : MOON.at((T - .064) * TAU * .966), se = sun[1], me = moon[1];
      const day = smooth(seg(se, -.12, .22)), sunK = smooth(seg(se, -.02, .12)), low = 1 - seg(se, 0, .5);
      const moonK = smooth(seg(me, -.02, .12)) * (1 - day) * (last ? .62 * smooth(seg(pp, .64, .69)) : 1);
      const tw = Math.exp(-(((se + .03) / .15) ** 2));
      const sunC = mixc([1.02, .95, .84], [1.28, .7, .34], low ** 1.6);
      const open = .125 * smooth(seg(pp, .2, .27)) * (1 - day); // starlight on the bare sand, once the torches are gone
      const amb = [mix(.045, .46, day) + .11 * tw + open, mix(.06, .5, day) + .07 * tw + open * 1.25, mix(.115, .57, day) + .08 * tw + open * 1.9];
      const MOONC = [.3, .38, .56];
      const lit = (alb, nx, ny, nz) => {
        const sd = Math.max(0, nx * sun[0] + ny * sun[1] + nz * sun[2]) * sunK * 1.35, md = Math.max(0, nx * moon[0] + ny * moon[1] + nz * moon[2]) * moonK, sk = .62 + .38 * ny;
        return [tone(alb[0] * (amb[0] * sk + sunC[0] * sd + MOONC[0] * md)), tone(alb[1] * (amb[1] * sk + sunC[1] * sd + MOONC[1] * md)), tone(alb[2] * (amb[2] * sk + sunC[2] * sd + MOONC[2] * md))];
      };
      const kN = smooth(seg(se, -.34, -.04)), kD = smooth(seg(se, -.04, .3));
      const skyTop = mixc(mixc([3, 5, 14], [22, 32, 70], kN), [52, 96, 150], kD);
      const skyMid = mixc(mixc([7, 11, 27], [74, 72, 112], kN), [128, 160, 190], kD);
      const skyHor = mixc(mixc([15 + 7 * moonK, 21 + 9 * moonK, 44 + 14 * moonK], [190, 134, 116], kN), [234, 212, 178], kD);
      const fogOf = (zc) => c01((1 - Math.exp(-Math.max(0, zc - 40) / 900)) * .92);
      const fg = (col, zc) => mixc(col, skyHor, fogOf(zc));
      const gl = lit(SAND, 0, 1, 0);
      const lampK = 1 - smooth(seg(se, -.12, .1));

      const drawSun = () => {
        const q = DIR(sun); if (!q || se < -.05 || pp > .62) return;
        const R = m * .021;
        add(st.soft, q[0], q[1], R * 34, .32 * day); add(st.gold, q[0], q[1], R * 11, .9);
        c.fillStyle = rgb(mixc([255, 244, 214], [255, 252, 244], seg(se, 0, .3))); c.beginPath(); c.arc(q[0], q[1], R, 0, TAU); c.fill();
      };

      // ---- sky ----
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      const g0 = Math.max(1, Math.min(H, hy));
      {
        const g = c.createLinearGradient(0, 0, 0, hy);
        g.addColorStop(0, rgb(skyTop)); g.addColorStop(.58, rgb(skyMid)); g.addColorStop(1, rgb(skyHor));
        c.fillStyle = g; c.fillRect(0, 0, W, g0 + 1);
        const sa = Math.atan2(sun[0] * rx + sun[2] * rz, sun[0] * fx + sun[2] * fz); // the sun's bearing, right of the view
        if (tw > .02 && Math.abs(sa) < 1.35) {
          const x = Math.max(-W, W2 + Math.tan(sa) * F), k = tw * Math.min(1, Math.cos(sa) * 1.6);
          [[1.05, '255,150,84', .74], [.4, '255,226,160', .66]].forEach(([R, col, a]) => { const q = c.createRadialGradient(x, hy, 0, x, hy, Math.max(W, H * .8) * R); q.addColorStop(0, `rgba(${col},${(a * k).toFixed(3)})`); q.addColorStop(.45, `rgba(${col},${(a * .3 * k).toFixed(3)})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(0, 0, W, g0 + 1); });
        }
        const sA = 1 - smooth(seg(se, -.34, -.08));
        if (sA > .01) {
          const a = (T - .25) * TAU, ca = Math.cos(a), sn = Math.sin(a), S5 = st.stars, e = SUN.e, u = SUN.u, n = SUN.n;
          c.fillStyle = '#f4efe2';
          for (let i = 0; i < S5.length; i += 5) {
            const c1 = S5[i] * ca - S5[i + 1] * sn, c2 = S5[i] * sn + S5[i + 1] * ca, c3 = S5[i + 2];
            const dy = u[1] * c2 + n[1] * c3; if (dy < .012) continue;
            const dx = e[0] * c1 + u[0] * c2 + n[0] * c3, dz = e[2] * c1 + u[2] * c2 + n[2] * c3, zc = dx * fx + dz * fz; if (zc < .3) continue;
            const x = W2 + (dx * rx + dz * rz) / zc * F, y = hy - dy / zc * F; if (x < 0 || x > W || y < 0) continue;
            const mg = S5[i + 3], tk = S5[i + 4], sz = (.7 + 1.9 * mg) * dpr;
            c.globalAlpha = sA * (.28 + .72 * mg) * (.74 + .26 * Math.sin(t * (1.2 + tk * 2.6) + tk * 60)) * c01(dy * 10 + .1);
            c.fillRect(x - sz / 2, y - sz / 2, sz, sz);
            if (mg > .8) { c.globalAlpha *= .5; c.drawImage(st.soft, x - sz * 3, y - sz * 3, sz * 6, sz * 6); }
          }
          c.globalAlpha = 1;
        }
        let q = DIR(moon);
        if (q && me > -.05 && !last && day < .9) { // the waning moon of the twenty-first, thinner every night
          const R = m * .02, lean = .5 - .3 * Math.floor(T + .3);
          add(st.soft, q[0], q[1], R * 8, .4 * (1 - day));
          c.save(); c.translate(q[0], q[1]); c.rotate(-.55); c.globalAlpha = 1 - day; c.fillStyle = '#f1ebd9';
          c.beginPath(); c.arc(0, 0, R, Math.PI / 2, Math.PI * 1.5); c.ellipse(0, 0, Math.max(.01, Math.abs(lean) * R), R, 0, -Math.PI / 2, Math.PI / 2, lean < 0); c.fill(); c.restore();
        }
        if (se < .2) drawSun();
        st.ridges.slice().reverse().forEach((rd, li) => { // far low hills
          const N = rd.hs.length, a0 = Math.atan2(-fx, -fz), i0 = Math.round(((a0 / TAU) % 1 + 1) % 1 * N), pts = [];
          for (let k = 0; k <= N; k++) { const i = (i0 + k) % N, a = i / N * TAU, X = Math.sin(a) * rd.D, Z = Math.cos(a) * rd.D; if (zOf(X, Z) > rd.D * .3) pts.push(PJ(X, rd.hs[i], Z)); }
          c.beginPath(); c.moveTo(pts[0][0], hy + 2); pts.forEach((v) => c.lineTo(v[0], v[1])); c.lineTo(pts[pts.length - 1][0], hy + 2); c.closePath();
          c.fillStyle = rgb(mixc(lit(ROCK, -fx * .6, .7, -fz * .6), skyHor, [.62, .4][li])); c.fill();
        });
      }

      // ---- the high ground, and past its edge the river plain ----
      {
        const g = c.createLinearGradient(0, g0, 0, H), span = H - hy;
        g.addColorStop(0, rgb(fg(gl, 4000)));
        [900, 400, 200, 100, 50, 25, 12].forEach((d) => { const o = ch * F / (d * span); if (o > 0 && o < 1) g.addColorStop(o, rgb(fg(gl, d))); });
        g.addColorStop(1, rgb(gl)); c.fillStyle = g; c.fillRect(0, g0, W, H - g0);
      }
      const E = st.edge, far = ground(E.concat([[60000, 9e4], [-60000, 9e4]]));
      if (far.length > 2) {
        const yb = Math.min(H, Math.max(...E.map(([x, z]) => (zOf(x, z) > 40 ? PJ(x, 0, z)[1] : -1))));
        c.save(); poly(far); c.clip();
        const pl = lit([.34, .36, .24], 0, 1, 0), g = c.createLinearGradient(0, hy, 0, Math.max(hy + 1, yb));
        g.addColorStop(0, rgb(mixc(pl, skyHor, .82))); g.addColorStop(.25, rgb(mixc(pl, skyHor, .45))); g.addColorStop(1, rgb(mixc(pl, skyHor, .16)));
        c.fillStyle = g; c.fillRect(0, hy - 1, W, yb - hy + 4);
        const bank = (o) => Array.from({ length: 31 }, (_, i) => { const x = (i - 15) * 190; return [x, 1330 + 130 * Math.sin(x * .0016 + .6) + 40 * Math.sin(x * .0052) + o]; });
        const rv = ground(bank(0).concat(bank(150).reverse()), PLAIN);
        if (rv.length > 2) { poly(rv); c.fillStyle = rgb(mixc(skyMid, skyHor, .6).map((v) => Math.min(255, v * (1.15 + .5 * moonK) + 14 * moonK))); c.fill(); }
        c.fillStyle = rgb(mixc(lit([.12, .19, .1], 0, .6, 0), skyHor, .3)); c.beginPath();
        st.palms.forEach(([x, z, h]) => { const q = PJ(x, PLAIN, z); if (q[2] < 100) return; const k = F / q[2]; c.moveTo(q[0] + h * .5 * k, q[1] - h * .6 * k); c.ellipse(q[0], q[1] - h * .6 * k, h * .5 * k, h * .42 * k, 0, 0, TAU); });
        c.fill();
        const kl = lampK * (1 - .5 * seg(pp, .7, .9));
        c.fillStyle = rgb(mixc(lit([.5, .42, .33], -fx * .7, .5, -fz * .7), skyHor, .45));
        st.kufa.forEach(([x, z, a]) => { const q = PJ(x, PLAIN, z); if (q[2] < 100) return; const k = F / q[2]; c.fillRect(q[0], q[1] - (5 + 8 * a) * k, (12 + 16 * a) * k, (5 + 8 * a) * k + 1); });
        if (kl > .02) st.kufa.forEach(([x, z, a, b]) => { const q = PJ(x, PLAIN + 6, z); if (q[2] < 100) return; add(st.lamp, q[0], q[1], (3 + 5 * b) * dpr, kl * (.4 + .6 * a) * (.85 + .15 * Math.sin(t * (1 + b * 3) + a * 50))); });
        c.restore();
        // the lip of the high ground
        c.strokeStyle = rgb(fg(lit(ROCK, 0, .9, -.3).map((v) => v * .72), 120)); c.lineCap = 'round'; let pr = null;
        E.forEach(([x, z]) => { const q = PJ(x, 0, z); if (q[2] < 30) { pr = null; return; } if (pr) { c.lineWidth = Math.max(.6, .8 * F / q[2]); c.beginPath(); c.moveTo(pr[0], pr[1]); c.lineTo(q[0], q[1]); c.stroke(); } pr = q; });
      }

      // ---- swells of sand, then the ripples, the stones and the blown dust of the empty years ----
      const wild = 1 - smooth(seg(pp, .66, .74)), near = 1 - seg(dist, 24, 44);
      if (wild > .01) st.dunes.slice().reverse().forEach((d) => {
        const N = d.hs.length, a0 = Math.atan2(-fx, -fz), i0 = Math.round(((a0 / TAU) % 1 + 1) % 1 * N), P = [];
        for (let k = 0; k <= N; k++) { const i = (i0 + k) % N, a = i / N * TAU, X = Math.sin(a) * d.D, Z = Math.cos(a) * d.D; if (zOf(X, Z) > d.D * .4 + dist * .5) { const v = PJ(X, d.hs[i] * wild, Z); v[3] = PJ(X, 0, Z)[1]; v[4] = (d.hs[(i + 1) % N] - d.hs[i]) / (d.D * TAU / N); v[5] = a; P.push(v); } }
        if (P.length < 2 || P[P.length - 1][0] - P[0][0] < 1) return;
        const top = Math.min(...P.map((v) => v[1])), bot = Math.max(...P.map((v) => v[3])), base = fg(gl, d.D + dist);
        const x0 = P[0][0], x1 = P[P.length - 1][0], g = c.createLinearGradient(x0, 0, x1, 0), step = Math.max(1, Math.floor(P.length / 40));
        for (let i = 0; i < P.length; i += step) { const v = P[i], a = v[5], tx = Math.cos(a), tz = -Math.sin(a), s = -v[4] * 5; g.addColorStop(c01((v[0] - x0) / (x1 - x0)), rgb(fg(lit(SAND, -Math.sin(a) * .5 + tx * s, .78, -Math.cos(a) * .5 + tz * s), d.D + dist))); }
        c.beginPath(); c.moveTo(P[0][0], P[0][3]); P.forEach((v) => c.lineTo(v[0], v[1])); for (let i = P.length - 1; i >= 0; i--) c.lineTo(P[i][0], P[i][3] + 1); c.closePath();
        c.fillStyle = g; c.fill();
        const f = c.createLinearGradient(0, top, 0, bot); f.addColorStop(0, rgb(base, 0)); f.addColorStop(1, rgb(base, 1)); c.fillStyle = f; c.fill();
      });
      if (near > .01) {
        const wind = 2.4 * seg(pp, .2, .46), hi = new Path2D(), lo = new Path2D();
        st.rip.forEach(([a, b, k], i) => { // ripples lie across the wind and creep along it
          const base = ((i * .62 + k * .25 + wind) % 28.5) - 14; let on = false;
          for (let j = 0; j <= 40; j++) {
            const s = (j - 20) * .62, o = base + .22 * Math.sin(s * .8 + a) + .1 * Math.sin(s * 2.1 + b), X = s * .82 - o * .57, Z = s * .57 + o * .82, q = PJ(X, 0, Z);
            if (!(q[2] > 2.5 && Math.sin(s * .55 + a * 3 + i) + .6 * Math.sin(s * 1.3 + b) > -.25 && X * X / 2.6 + Z * Z > 1.1)) { on = false; continue; }
            const w = .035 * F / q[2];
            if (on) { hi.lineTo(q[0], q[1]); lo.lineTo(q[0], q[1] + w); } else { hi.moveTo(q[0], q[1]); lo.moveTo(q[0], q[1] + w); }
            on = true;
          }
        });
        const k = near * (.25 + .75 * Math.max(sunK * low, moonK * .7, tw * .6));
        c.lineWidth = Math.max(1, .032 * F / dist); c.lineCap = 'round';
        c.strokeStyle = rgb(gl.map((v) => v * .5), .34 * k); c.stroke(lo);
        c.strokeStyle = rgb(gl.map((v) => Math.min(255, v * 1.35 + 8)), .4 * k); c.stroke(hi);
        const pc = lit(ROCK, -.2, .7, -.3);
        st.peb.forEach(([x, z, s]) => { const q = PJ(x, 0, z); if (q[2] < 2.5) return; const r2 = s * F / q[2]; c.globalAlpha = near; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(q[0] + r2 * .5, q[1] + r2 * .1, r2 * 1.5, r2 * .45, 0, 0, TAU); c.fill(); c.fillStyle = rgb(pc); c.beginPath(); c.ellipse(q[0], q[1] - r2 * .35, r2, r2 * .68, 0, 0, TAU); c.fill(); });
        c.globalAlpha = 1;
      }

      // ---- how far each thing has grown ----
      const G = (a, b) => ease.out(seg(pp, a, b));
      const room = G(.652, .69), block = G(.7, .75), court = G(.715, .775), iwan = G(.745, .795), mina = G(.76, .828), dome = G(.775, .84), gild = seg(pp, .82, .885);
      const items = [], boxes = [];
      if (room > 0 && 12 * block < 8.6) boxes.push({ x0: -3.4, x1: 3.4, z0: -3.4, z1: 3.4, h: 4 * room, alb: PLASTER,  arch: [1, .9, 2.6], tag: 'room' });
      if (block > 0) boxes.push({ x0: -16, x1: 16, z0: -12, z1: 16, h: 12 * block, bare: 12 * block < 8.6, alb: PLASTER, arch: [6, 1.5, 9], rim: 1 });
      if (iwan > 0) boxes.push({ x0: -7, x1: 7, z0: -15, z1: -12, h: 17.5 * iwan, alb: PLASTER, big: [4, 14.5], gold: gild });
      if (court > 0) {
        const o = { h: 6.4 * court, alb: [.8, .72, .58], rim: 1 };
        boxes.push({ ...o, x0: -40, x1: 40, z0: 30, z1: 36, arch: [18, 1.5, 4.8] }, { ...o, x0: -40, x1: -34, z0: -29, z1: 30, arch: [13, 1.5, 4.8] }, { ...o, x0: 34, x1: 40, z0: -29, z1: 30, arch: [13, 1.5, 4.8] },
          { ...o, x0: -40, x1: -5.5, z0: -35, z1: -29, arch: [8, 1.5, 4.8] }, { ...o, x0: 5.5, x1: 40, z0: -35, z1: -29, arch: [8, 1.5, 4.8] }, { x0: -5.5, x1: 5.5, z0: -36, z1: -29, h: 10.5 * court, alb: [.44, .55, .53], big: [3, 8.2], gate: 1 });
      }
      if (pp > .72) st.town.forEach((b) => { const k = ease.out(seg(pp, b.at, b.at + .04)); if (k <= 0) return; const q = PJ(b.cx, 0, b.cz), nk = smooth(seg(q[2], dist * .5, dist * .62)); if (nk <= 0 || Math.abs(q[0] - W / 2) > W / 2 + 12 * F / q[2]) return; boxes.push({ ...b, h: b.h * k * nk, house: 1 }); });

      // ---- the pale floors, and the shadows on them ----
      if (court > 0) {
        const f = ground([[-40, -36], [40, -36], [40, 36], [-40, 36]]);
        if (f.length > 2) { poly(f); c.fillStyle = rgb(fg(lit(MARBLE, 0, 1, 0), dist), court); c.fill(); }
        ROADS.forEach(({ P }) => { // trodden roads, pale in the sand
          for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * 4.5, nz = (bx - ax) / l * 4.5, q = ground([[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]]); if (q.length > 2) { poly(q); c.fillStyle = rgb(lit([.76, .67, .53], 0, 1, 0), .5 * court); c.fill(); } }
        });
      }
      const shadows = (d, a, col) => { // one pass, so shadows that overlap do not stack
        if (a < .01) return;
        const ly = Math.max(.13, d[1]), ox = d[0] / ly, oz = d[2] / ly;
        const cast = (P) => { const q = ground(hull(P.map(([x, y, z]) => [x - ox * y, z - oz * y]))); if (q.length > 2) trace(q); };
        const ringAt = (x, z, r, y) => Array.from({ length: 10 }, (_, i) => [x + Math.cos(i / 10 * TAU) * r, y, z + Math.sin(i / 10 * TAU) * r]);
        c.beginPath();
        boxes.forEach((b) => { cast([[b.x0, 0, b.z0], [b.x1, 0, b.z0], [b.x1, 0, b.z1], [b.x0, 0, b.z1], [b.x0, b.h, b.z0], [b.x1, b.h, b.z0], [b.x1, b.h, b.z1], [b.x0, b.h, b.z1]]); });
        if (dome > .1) { cast(ringAt(0, 2, 8, 0).concat(ringAt(0, 2, 10 * dome, 24 * dome))); cast(ringAt(0, 2, 10 * dome, 24 * dome).concat([[0, 37 * dome, 2]])); }
        if (mina > .1) [-1, 1].forEach((s) => cast(ringAt(s * 17, -13, 1.6, 0).concat(ringAt(s * 17, -13, 1.2, 36 * mina))));
        if (room > .1 && block < .5) cast(ringAt(0, 0, 3, 3).concat([[0, 8 * room, 0]]));
        c.fillStyle = rgb(col, a); c.fill();
      };
      shadows(sun, .44 * sunK * seg(se, 0, .1), mixc([26, 18, 26], [44, 38, 48], day));
      shadows(moon, .4 * moonK * seg(me, 0, .12), [1, 2, 6]);

      // ---- the light of lamps on the ground at night ----
      if (court > 0) pool(st.fire, 0, -22, 42, .75 * lampK * court);
      if (room > 0) pool(st.fire, 0, -5.5, 9, .8 * lampK * room * (1 - court));

      // ---- everything that stands, far to near ----
      const env = (d) => { // what polished gold sees in a direction
        const up = d[1], W3 = (v) => { const l = (v[0] + v[1] + v[2]) / 3; return [mix(v[0], l * 1.25, .75), mix(v[1], l * 1.04, .75), mix(v[2], l * .8, .75)]; }, s = Math.max(0, d[0] * sun[0] + d[1] * sun[1] + d[2] * sun[2]) * sunK;
        const b = up > 0 ? W3(up < .35 ? mixc(skyHor, skyMid, up / .35) : mixc(skyMid, skyTop, Math.min(1, (up - .35) / .65))) : mixc(skyHor, gl.map((v) => v * .8 + 60 * lampK * c01(-up)), c01(-up * 5 + .15));
        const k = 260 * s ** 40 + 130 * s ** 6, w = 26 * lampK * (1 - Math.abs(up));
        return [b[0] + k * 1.05 + w * 2, b[1] + k * .86 + w * 1.2, b[2] + k * .6 + w * .4];
      };
      const goldOf = (nx, ny, nz, vy) => { const l = 1 / Math.hypot(1, vy), v = [fx * l, vy * l, fz * l], q = 2 * (v[0] * nx + v[1] * ny + v[2] * nz), e = env([v[0] - q * nx, v[1] - q * ny, v[2] - q * nz]), d = lit([.62, .42, .14], nx, ny, nz); return [Math.min(255, e[0] * .74 + d[0] * .42), Math.min(255, e[1] * .55 + d[1] * .42), Math.min(255, e[2] * .24 + d[2] * .42)]; };
      const US = [-1, -.92, -.78, -.58, -.34, -.08, .2, .46, .68, .85, .95, 1];
      const lathe = (x, z, P, k, mat) => { // a turned body: bands bottom to top, each lit round its curve
        const Q = P.map(([r, y]) => { const q = PJ(x, y * k, z), s = F / q[2]; return [q[0], q[1], r * s, r * s * (ch - y * k) / q[2], q[2]]; });
        if (Q[0][4] < 6) return;
        for (let i = 0; i < P.length - 1; i++) {
          const A = Q[i], B = Q[i + 1], dr = P[i][0] - P[i + 1][0], dy = (P[i + 1][1] - P[i][1]) * k, l = Math.hypot(dr, dy); if (l < .001) continue;
          const ny = dr / l, nh = dy / l, R = Math.max(A[2], B[2]), vy = ((P[i][1] + P[i + 1][1]) / 2 * k - ch) / A[4], g = c.createLinearGradient(A[0] - R, 0, A[0] + R, 0), full = R > 5 * dpr;
          US.forEach((u, j) => { if (!full && j % 3 && j < 11) return; const cs = Math.sqrt(1 - u * u); g.addColorStop((u + 1) / 2, rgb(mat((-fx * cs + rx * u) * nh, ny, (-fz * cs + rz * u) * nh, vy, i / (P.length - 1)))); });
          c.beginPath(); c.moveTo(A[0] - A[2], A[1] + .6); c.bezierCurveTo(A[0] - A[2], A[1] + A[3] * 1.33 + .6, A[0] + A[2], A[1] + A[3] * 1.33 + .6, A[0] + A[2], A[1] + .6);
          c.lineTo(B[0] + B[2], B[1]); c.bezierCurveTo(B[0] + B[2], B[1] + B[3] * 1.33, B[0] - B[2], B[1] + B[3] * 1.33, B[0] - B[2], B[1]); c.closePath();
          c.fillStyle = g; c.fill();
        }
      };
      const skin = (alb, k0) => (nx, ny, nz, vy, v) => { // plaster or tile, turning to gold from the foot up
        const k = smooth(c01(k0 * 1.6 - v * .6)); if (k >= 1) return fg(goldOf(nx, ny, nz, vy), dist);
        const a = lit(alb, nx, ny, nz), w = lampK * 34 * (1 - v * .7) * c01(.5 - ny), b = [a[0] + w * 1.5, a[1] + w, a[2] + w * .45];
        return fg(k <= 0 ? b : mixc(b, goldOf(nx, ny, nz, vy), k), dist);
      };
      const arch = (at, u, w, y0, ys2, yt) => { const a = at(u - w, y0), b = at(u - w, ys2), k1 = at(u - w * .92, mix(ys2, yt, .72)), tp = at(u, yt), k2 = at(u + w * .92, mix(ys2, yt, .72)), d = at(u + w, ys2), e = at(u + w, y0); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.quadraticCurveTo(k1[0], k1[1], tp[0], tp[1]); c.quadraticCurveTo(k2[0], k2[1], d[0], d[1]); c.lineTo(e[0], e[1]); c.closePath(); };

      function box(b, zc) {
        const { x0, x1, z0, z1, h, alb } = b;
        const S4 = [[[x0, z0], [x1, z0], [0, -1]], [[x1, z0], [x1, z1], [1, 0]], [[x1, z1], [x0, z1], [0, 1]], [[x0, z1], [x0, z0], [-1, 0]]];
        const lamp = b.house ? c01((lampK * .55 - b.win) * 6) * (.82 + .18 * Math.sin(t * (2.4 + b.fl * 3) + b.fl * 40)) : 0;
        S4.forEach(([[ax, az], [bx, bz], n], si) => {
          if ((cxw - (ax + bx) / 2) * n[0] + (czw - (az + bz) / 2) * n[1] <= 0) return;
          const at = (u, y) => PJ(mix(ax, bx, u), y, mix(az, bz, u)), P = [at(0, 0), at(1, 0), at(1, h), at(0, h)];
          if (P.some((v) => v[2] < NEAR)) return;
          const len = Math.hypot(bx - ax, bz - az), warm = b.house ? 0 : lampK * 44, col = fg(lit(alb, n[0], 0, n[1]), zc);
          poly(P);
          if (b.house) c.fillStyle = rgb(col);
          else {
            const lo = [col[0] + warm * 1.5, col[1] + warm, col[2] + warm * .4], g = c.createLinearGradient(0, Math.max(P[0][1], P[1][1]), 0, Math.min(P[2][1], P[3][1]));
            g.addColorStop(0, rgb(b.gold > 0 ? mixc(lo, goldOf(n[0] * .98, -.18, n[1] * .98, -.1), b.gold) : lo));
            g.addColorStop(1, rgb(b.gold > 0 ? mixc(col, goldOf(n[0] * .96, .26, n[1] * .96, -.1), b.gold) : col)); c.fillStyle = g;
          }
          c.fill();
          if (b.house) {
            if (lamp > .02 && (si + (b.fl * 4 | 0)) % 2 === 0) { const u = .2 + b.fl * .5, y0 = h * .5, w = [at(u, y0), at(u + .12, y0), at(u + .12, y0 + 1), at(u, y0 + 1)]; poly(w); c.fillStyle = `rgba(255,198,112,${(.95 * lamp).toFixed(3)})`; c.fill(); add(st.lamp, w[0][0], w[0][1], Math.max(6 * dpr, 4.5 * F / zc), .55 * lamp); }
            else if (zc < 260) { const u = .3 + b.fl * .35, y = Math.min(h, 2.2); poly([at(u, 0), at(u + .14, 0), at(u + .14, y), at(u, y)]); c.fillStyle = 'rgba(30,22,20,.45)'; c.fill(); if (h > 3.2) { c.beginPath(); for (let i = 0; i < 3; i++) { const v = .14 + i * .3; trace([at(v, h * .66), at(v + .07, h * .66), at(v + .07, h * .66 + .9), at(v, h * .66 + .9)]); } c.fill(); } }
            return;
          }
          if (b.arch) {
            const [n0, w, ah] = b.arch, nn = Math.max(1, Math.round(n0 * (b.tag ? 1 : len / Math.max(x1 - x0, z1 - z0)))), H1 = Math.min(ah, h * .82);
            c.beginPath(); for (let i = 0; i < nn; i++) arch(at, (i + .5) / nn, w / len, 0, H1 * .6, H1);
            c.fillStyle = rgb(mixc(fg(lit(b.tag ? [.2, .15, .1] : TILE, n[0], .1, n[1]).map((v) => v * .72), zc), [236, 158, 74], .62 * lampK)); c.fill();
            c.strokeStyle = rgb(col.map((v) => Math.min(255, v * 1.2 + 12)), .7); c.lineWidth = Math.max(.7, .16 * F / zc); c.stroke();
          }
          if (b.big && n[1] === -1) {
            const [w, ah] = b.big, k = h / (b.gate ? 10.5 : 17.5), ga = Math.max(.42, lampK);
            c.beginPath(); arch(at, .5, w / len, 0, ah * .62 * k, ah * k);
            const a0 = at(.5, 0), a1 = at(.5, ah * k), g = c.createLinearGradient(0, a0[1], 0, a1[1]);
            g.addColorStop(0, rgb(mixc([64, 42, 22], [255, 208, 128], ga))); g.addColorStop(.6, rgb(mixc([40, 28, 20], [206, 128, 56], ga * .8))); g.addColorStop(1, rgb(mixc([24, 34, 36], [70, 60, 44], ga)));
            c.fillStyle = g; c.fill();
            c.strokeStyle = rgb(mixc(col, b.gate ? [230, 214, 170] : [255, 232, 164], .3 + .5 * Math.max(b.gold || 0, day)), .9); c.lineWidth = Math.max(1, .2 * F / zc); c.stroke();
            [[.04, .965], [.1, .915]].forEach(([u, v]) => { const q = [at(u, 0), at(u, h * v), at(1 - u, h * v), at(1 - u, 0)]; c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) c.lineTo(q[i][0], q[i][1]); c.stroke(); });
            const door = at(.5, ah * .3 * k); add(st.fire, door[0], door[1], 9 * F / zc, .5 * ga);
          }
          if (b.rim) { const q0 = at(0, h - .5), q1 = at(1, h - .5); c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.strokeStyle = rgb(fg(mixc(lit(TILE, n[0], .2, n[1]), [226, 178, 84], .25 + .35 * gild), zc)); c.lineWidth = Math.max(1, .5 * F / zc); c.stroke(); }
        });
        if (ch > h && !b.bare) { const top = [PJ(x0, h, z0), PJ(x1, h, z0), PJ(x1, h, z1), PJ(x0, h, z1)]; if (top.every((v) => v[2] > NEAR)) { poly(top); c.fillStyle = rgb(fg(lit(alb.map((v) => v * 1.04), 0, 1, 0), zc)); c.fill(); } }
        if (b.tag) lathe(0, 0, SMALL, room, skin([.66, .62, .52], 0));
        c.globalAlpha = 1;
      }
      boxes.forEach((b) => { const zc = zOf((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2); items.push([b.tag ? (block > 0 ? zOf(0, 2) + 1 : zOf(0, 0) - 4.6) : b.big && !b.gate ? zOf(0, -12.5) - 3 : zc, () => box(b, zc)]); });
      if (dome > 0) items.push([zOf(0, 2) - .5, () => {
        const zc = zOf(0, 2), s = F / zc, lift = 26 * (1 - dome), up = (P) => P.map(([r, y]) => [r, y - lift]);
        c.save(); c.beginPath(); c.rect(0, 0, W, PJ(0, 11.9, 2)[1] + 9 * s * (ch - 12) / zc + 1); c.clip(); // it comes up through the roof
        lathe(0, 2, up(DRUM), 1, skin(PLASTER, gild));
        if (dome > .9) { // the windows of the drum
          c.fillStyle = rgb(mixc(mixc([30, 26, 26], [70, 56, 40], day), [255, 190, 104], Math.max(.25, lampK))); c.beginPath();
          for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, X = Math.sin(a), Z = Math.cos(a); if (X * -fx + Z * -fz < .12) continue; const q0 = PJ(X * 8.45 - Z * .5, 13.2 - lift, 2 + Z * 8.45 + X * .5), q1 = PJ(X * 8.45 + Z * .5, 13.2 - lift, 2 + Z * 8.45 - X * .5), hh = 3 * s; c.moveTo(q0[0], q0[1]); c.lineTo(q0[0], q0[1] - hh * .7); c.quadraticCurveTo((q0[0] + q1[0]) / 2, q0[1] - hh * 1.25, q1[0], q1[1] - hh * .7); c.lineTo(q1[0], q1[1]); c.closePath(); }
          c.fill();
        }
        lathe(0, 2, up(DOME), 1, skin(TILE, gild)); lathe(0, 2, up(FINIAL), 1, skin(PLASTER, gild * 1.6));
        if (s > 4 * dpr) { // the courses of the gold tiles
          c.lineWidth = Math.max(.6, .05 * s); c.strokeStyle = `rgba(70,38,6,${(.05 + .1 * day).toFixed(3)})`; c.beginPath();
          for (let i = 2; i < DOME.length - 6; i += 2) { const [r, y] = DOME[i], q = PJ(0, y - lift, 2), R = r * s, e = R * (ch - y + lift) / zc * 1.33; c.moveTo(q[0] - R, q[1]); c.bezierCurveTo(q[0] - R, q[1] + e, q[0] + R, q[1] + e, q[0] + R, q[1]); }
          c.stroke();
        }
        c.restore();
        const l = 1 / Math.hypot(sun[0] - fx, sun[1] + .02, sun[2] - fz), q = PJ((sun[0] - fx) * l * 10, 24 + sun[1] * l * 8 - lift, 2 + (sun[2] - fz) * l * 10); // where the sun flashes
        add(st.gold, q[0], q[1], 8 * s, .5 * sunK * gild); add(st.bloom, q[0], q[1], 26 * s, .26 * sunK * gild);
      }]);
      if (mina > 0) [-1, 1].forEach((sd) => items.push([zOf(sd * 17, -13), () => {
        const x = sd * 17, s = F / zOf(x, -13);
        lathe(x, -13, MINAR, mina, skin(PLASTER, gild));
        if (mina > .95) { const q = PJ(x, 26.6, -13); add(st.lamp, q[0], q[1], 5 * s, .8 * lampK); }
      }]));

      // ---- the grave ----
      const known = seg(pp, .485, .53), grown = smooth(seg(pp, .165, .215)), graveA = 1 - seg(pp, .662, .685);
      if (grown > 0 && graveA > 0) items.push([zOf(0, 0) + .05, () => {
        const fire = Math.max(1 - smooth(seg(pp, .198, .24)), .35 * known) * (1 - day), mh = .52 * grown * (1 - .32 * seg(pp, .24, .45)), k = F / dist, q = PJ(0, 0, 0), hw = Math.hypot(1.3 * rx, .62 * rz) * k, dp = Math.hypot(1.3 * fx, .62 * fz) * ch / dist * k, hh = mh * k;
        const sh = (d, s) => { if (s < .02) return; const ly = Math.max(.16, d[1]), P = []; for (let i = 0; i < 28; i++) { const u = i / 28 * TAU, X = Math.cos(u), Z = Math.sin(u); P.push([X * 1.25, Z * .34], [X * .7 - d[0] / ly * mh * .9, Z * .3 - d[2] / ly * mh * .9]); } const G2 = ground(hull(P)); if (G2.length > 2) { poly(G2); c.fillStyle = `rgba(8,7,14,${(s * graveA).toFixed(3)})`; c.fill(); } };
        sh(sun, .5 * sunK); sh(moon, .5 * moonK);
        c.globalAlpha = graveA;
        const shape = () => { c.beginPath(); c.moveTo(q[0] - hw * 1.12, q[1]); c.bezierCurveTo(q[0] - hw * .86, q[1] - hh * .16, q[0] - hw * .72, q[1] - hh, q[0] - hw * .16, q[1] - hh * 1.02); c.bezierCurveTo(q[0] + hw * .5, q[1] - hh * 1.04, q[0] + hw * .8, q[1] - hh * .3, q[0] + hw * 1.12, q[1]); c.bezierCurveTo(q[0] + hw * .7, q[1] + dp * .85, q[0] - hw * .7, q[1] + dp * .85, q[0] - hw * 1.12, q[1]); c.closePath(); };
        shape();
        const g = c.createLinearGradient(q[0] - hw, 0, q[0] + hw, 0), side = (u) => { const n = [rx * u * .7 - fx * .4, .62, rz * u * .7 - fz * .4], l = Math.hypot(...n); const v = lit(SAND, n[0] / l, n[1] / l, n[2] / l); return [v[0] + fire * 96, v[1] + fire * 58, v[2] + fire * 25]; };
        [-1, -.6, -.2, .25, .7, 1].forEach((u) => g.addColorStop((u + 1) / 2, rgb(side(u)))); c.fillStyle = g; c.fill();
        const g2 = c.createLinearGradient(0, q[1] - hh, 0, q[1] + dp); g2.addColorStop(0, rgb([gl[0] + fire * 110, gl[1] + fire * 68, gl[2] + fire * 30], .5)); g2.addColorStop(.4, rgb(gl, 0)); g2.addColorStop(.75, 'rgba(10,8,14,.16)'); g2.addColorStop(1, rgb([gl[0] + fire * 60, gl[1] + fire * 34, gl[2] + fire * 14], .9)); c.fillStyle = g2; c.fill();
        c.globalAlpha = 1;
        if (known > 0) { c.save(); shape(); c.clip(); add(st.fire, q[0], q[1] - hh * .6, hw * 1.5, .7 * known * graveA); c.restore(); }
      }]);
      const ringK = seg(pp, .6, .645);
      if (ringK > 0 && graveA > 0) st.ring.forEach(([x, z, s, a]) => { const k = smooth(c01(ringK * 2 - a)); if (k > 0) items.push([zOf(x, z), () => { const q = PJ(x, 0, z), R = s * 1.5 * F / q[2] * k; c.globalAlpha = graveA; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(q[0], q[1], R * 1.3, R * .4, 0, 0, TAU); c.fill(); const g = c.createLinearGradient(0, q[1] - R * 1.4, 0, q[1]); g.addColorStop(0, rgb(lit([.62, .58, .5], -.2, .9, -.2).map((v, i) => v + known * (1 - day) * [70, 48, 26][i]))); g.addColorStop(1, rgb(lit([.4, .36, .3], 0, .1, -.6))); c.fillStyle = g; c.beginPath(); c.ellipse(q[0], q[1] - R * .55, R, R * .8, a, 0, TAU); c.fill(); c.globalAlpha = 1; }]); });

      // ---- people ----
      const man = (x, z, hm, ri, a = 1, warm = 0) => {
        const q = PJ(x, 0, z); if (q[2] < NEAR * 2 || a <= 0) return null; const h = hm * F / q[2] / .976;
        c.globalAlpha = a; c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(q[0], q[1], h * .22, h * .05, 0, 0, TAU); c.fill();
        if (sunK > .05 && h > 5 * dpr) { const d = Math.max(.2, sun[1]), e = PJ(x - sun[0] / d * hm * .9, 0, z - sun[2] / d * hm * .9); if (e[2] > NEAR) { c.strokeStyle = `rgba(30,22,30,${(.34 * sunK).toFixed(3)})`; c.lineWidth = h * .2; c.lineCap = 'round'; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(e[0], e[1]); c.stroke(); } }
        cloak(c, q[0], q[1], h);
        const L = lit(ROBES[ri], -rx, .2, -rz), R = lit(ROBES[ri], rx, .2, rz), g = c.createLinearGradient(q[0] - h * .17, 0, q[0] + h * .17, 0), wc = [150, 92, 44];
        g.addColorStop(0, rgb(mixc(L, wc, warm))); g.addColorStop(.6, rgb(mixc(R, wc, warm * .35).map((v) => v * .85))); g.addColorStop(1, rgb(mixc(R, wc, warm * .2).map((v) => v * .7)));
        c.fillStyle = g; c.fill();
        if (h > 34 * dpr) { // folds, and the arms under the cloak
          c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = h * .009; c.beginPath();
          c.moveTo(q[0] - h * .085, q[1] - h * .72); c.quadraticCurveTo(q[0] - h * .1, q[1] - h * .5, q[0] - h * .02, q[1] - h * .46); c.quadraticCurveTo(q[0] + h * .1, q[1] - h * .5, q[0] + h * .09, q[1] - h * .72);
          c.moveTo(q[0] - h * .02, q[1] - h * .46); c.quadraticCurveTo(q[0] - h * .03, q[1] - h * .2, q[0] - h * .06, q[1] - h * .01); c.moveTo(q[0] + h * .06, q[1] - h * .42); c.quadraticCurveTo(q[0] + h * .08, q[1] - h * .2, q[0] + h * .1, q[1] - h * .01); c.stroke();
        }
        c.fillStyle = rgb(mixc(L, wc, warm).map((v) => v * .55)); c.beginPath(); c.ellipse(q[0], q[1] - h * .88, h * .056, h * .075, 0, 0, TAU); c.fill(); // the head, from behind
        turban(c, q[0], q[1], h); const HC = [.62, .57, .48], hg = c.createLinearGradient(q[0] - h * .09, 0, q[0] + h * .09, 0);
        hg.addColorStop(0, rgb(mixc(lit(HC, -rx, .4, -rz), [196, 136, 78], warm))); hg.addColorStop(1, rgb(mixc(lit(HC, rx, .3, rz), [120, 80, 46], warm).map((v) => v * .72))); c.fillStyle = hg; c.fill();
        if (h > 34 * dpr) { c.strokeStyle = 'rgba(30,20,14,.35)'; c.lineWidth = h * .007; c.beginPath(); for (let i = -1; i < 2; i++) { c.moveTo(q[0] - h * .07, q[1] - h * (.955 + i * .02)); c.quadraticCurveTo(q[0], q[1] - h * (.935 + i * .025), q[0] + h * .07, q[1] - h * (.965 + i * .02)); } c.stroke(); }
        c.globalAlpha = 1; return [q[0], q[1], h];
      };
      // the burial: al-Hasan before, al-Husayn behind, the bier on their shoulders, then set down
      const pa = 1 - smooth(seg(pp, .198, .24));
      if (pa > 0) {
        const go = 1 - (1 - seg(pp, -.03, .145)) ** 1.7, bx = mix(tall ? 7.5 : 11.5, 0, go), walk = go < 1 ? 'walk' : 'stand', down = smooth(seg(pp, .15, .185)), sway = Math.sin(go * 60) * .02 * (1 - go);
        const fl = .9 + .1 * Math.sin(t * 9) * Math.sin(t * 5.3 + 1), tx0 = tall ? 2.75 : 3.25, torch = [[bx - tx0, .9, 0], [bx + tx0, 1.1, 2]];
        torch.forEach(([x, z]) => pool(st.fire, x, z, 9, .85 * pa * fl));
        pool(st.fire, bx, -.4, 6, .5 * pa);
        const bear = (who, x, sd) => items.push([zOf(x, 0), () => { const q = PJ(x, 0, 0), h = 1.74 * F / q[2]; c.fillStyle = `rgba(0,0,0,${.35 * pa})`; c.beginPath(); c.ellipse(q[0], q[1], h * .24, h * .05, 0, 0, TAU); c.fill(); Holy.draw(c, { who, pose: walk, phase: go * 9 + (sd > 0 ? .5 : 0), x: q[0], y: q[1], h, t, amb: .42, glow: .6, alpha: pa, arms: [[sd * .13, mix(-.84, -.42, down)]] }); }]);
        bear('hasan', bx - 1.62, 1); bear('husayn', bx + 1.62, -1);
        items.push([zOf(bx, 0) + .02, () => {
          const q = PJ(bx, mix(1.46, .3, down) + sway, 0), k = F / q[2], a = pa * (1 - smooth(seg(pp, .185, .215)));
          if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(q[0], q[1]); c.scale(k, k);
          c.strokeStyle = '#3a2816'; c.lineWidth = .07; c.beginPath(); c.moveTo(-1.72, .02); c.lineTo(1.72, .02); c.stroke();
          c.beginPath(); c.moveTo(-1.08, .02); c.quadraticCurveTo(-1.1, -.3, -.8, -.33); c.quadraticCurveTo(0, -.4, .8, -.3); c.quadraticCurveTo(1.1, -.27, 1.08, .02); c.lineTo(1.1, .27);
          for (let i = 0; i < 8; i++) c.quadraticCurveTo(1.1 - (i + .5) * .275, i % 2 ? .23 : .32, 1.1 - (i + 1) * .275, .27);
          c.closePath();
          const g = c.createLinearGradient(0, -.4, 0, .3); g.addColorStop(0, '#4f9a72'); g.addColorStop(.35, '#2b6a4c'); g.addColorStop(1, '#123326'); c.fillStyle = g; c.fill();
          c.strokeStyle = 'rgba(8,30,20,.5)'; c.lineWidth = .02; c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(i * .23, -.1); c.quadraticCurveTo(i * .235 + .03, .1, i * .24, .26); } c.stroke();
          c.strokeStyle = 'rgba(232,192,96,.9)'; c.lineWidth = .03; c.beginPath(); c.moveTo(-1.09, .2); c.lineTo(1.09, .2); c.stroke(); c.restore();
        }]);
        torch.forEach(([x, z, ri], i) => items.push([zOf(x, z), () => {
          const f = man(x, z, 1.7, ri, pa, .55); if (!f) return; const [X, Y, h] = f, sd = i ? -1 : 1, tx = X + sd * h * .2, ty = Y - h * 1.12;
          c.globalAlpha = pa; c.strokeStyle = '#3a2615'; c.lineWidth = h * .028; c.lineCap = 'round'; c.beginPath(); c.moveTo(X + sd * h * .13, Y - h * .52); c.lineTo(tx, ty); c.stroke();
          c.fillStyle = 'rgba(255,196,96,.95)'; c.beginPath(); c.moveTo(tx - h * .035, ty); c.quadraticCurveTo(tx - h * .05, ty - h * .07, tx + h * .012 * Math.sin(t * 7 + i), ty - h * .17 * fl); c.quadraticCurveTo(tx + h * .055, ty - h * .06, tx + h * .035, ty); c.closePath(); c.fill();
          c.fillStyle = '#fff3cf'; c.beginPath(); c.ellipse(tx, ty - h * .035, h * .018, h * .04, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
          add(st.fire, tx, ty - h * .05, h * 1.5, .75 * pa * fl);
        }]));
        if (!tall) items.push([zOf(bx + 4.2, -.3), () => man(bx + 4.2, -.3, 1.68, 1, pa, .35)]);
      }
      // the visits that made it known, "more than once": the narrator, and beside him a standing light
      const v1 = smooth(seg(pp, .44, .49)) * (1 - smooth(seg(pp, .525, .55))), v2 = smooth(seg(pp, .55, .585)) * (1 - smooth(seg(pp, .625, .655))), v = Math.max(v1, v2);
      if (known > 0) pool(st.fire, 0, 0, 3.4, .55 * known * graveA);
      if (v > .01) {
        const fa = c01(v * 4), px = -4.4 * (1 - v) - (tall ? 1.05 : 1.75), w = (a, b) => [a * rx + b * fx, a * rz + b * fz], A = w(px, -.9), B = w(px - (tall ? .95 : 1.15), -1.4); // measured right of the view, and away from the camera
        pool(st.bloom, A[0], A[1], 5, .8 * fa);
        items.push([zOf(B[0], B[1]), () => man(B[0], B[1], 1.7, 1, fa, .4)]);
        items.push([zOf(A[0], A[1]), () => { const q = PJ(A[0], .95, A[1]), k = F / q[2]; add(st.bloom, q[0], q[1], 2.7 * k, .95 * fa); add(st.soft, q[0], q[1], .3 * k, .9 * fa, .98 * k); add(st.gold, q[0], q[1] - .3 * k, .85 * k, .6 * fa); }]);
      }
      if (pp > .62) st.folk.forEach(([x, z, hm, ri, at, big]) => {
        const k = ease.out(seg(pp, at, at + .06)), a = c01(k * 5) * (big ? 1 : 1 - seg(pp, .688, .702)); if (a <= 0) return;
        const X = big ? mix(x * .15, x, k) : x * (1 + 2.2 * (1 - k)), Z = big ? mix(-60, z, k) : z * (1 + 2.2 * (1 - k)); items.push([zOf(X, Z), () => man(X, Z, hm, ri, a, .4 * lampK)]);
      });
      items.sort((a, b) => b[0] - a[0]).forEach((it) => it[1]());

      // ---- the roads of lights, from every side to the gate ----
      const pk = smooth(seg(pp, .76, .86));
      if (pk > 0) st.pil.forEach(([ri, off, jit, sp, b]) => {
        const R = ROADS[ri], f = (off + (pp - .76) * sp * 1.6 + t * .004 * sp) % 1, [x, z, nx, nz] = onRoad(R, f * R.L), q = PJ(x + nx * jit * 4, 1.1, z + nz * jit * 4);
        if (q[2] < 20 || q[0] < 0 || q[0] > W || q[1] > H + 20) return;
        const s = Math.max(1.1 * dpr, .34 * F / q[2]), al = pk * Math.min(1, f * 8, (1 - f) * 14) * (.6 + .4 * b);
        c.globalAlpha = al * .5 * day; c.fillStyle = '#2c2019'; c.fillRect(q[0] - s * .6, q[1], s * 1.2, s * 3);
        add(st.lamp, q[0], q[1], s * 5.2, al * mix(.9, .7, day)); c.globalAlpha = al; c.fillStyle = '#fff3cf'; c.fillRect(q[0] - s / 2, q[1] - s / 2, s, s);
      });
      c.globalAlpha = 1;

      // ---- the wind over the empty years ----
      const bl = smooth(seg(pp, .22, .27)) * (1 - smooth(seg(pp, .42, .47)));
      if (bl > .01) {
        c.lineCap = 'round'; c.strokeStyle = rgb(gl.map((q) => Math.min(255, q * 1.25 + 12)));
        st.blow.forEach(([a, b, d, e]) => { const f = (a + pp * (5 + 4 * b) + t * (.06 + .05 * d)) % 1, y = H * mix((hy / H) + .03, .99, d * d), x = W * (1.25 - 1.5 * f), l = W * (.03 + .09 * e) * (.4 + d); c.globalAlpha = bl * .2 * Math.sin(Math.PI * f); c.lineWidth = (.8 + 2.2 * d) * dpr; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * .5, y - H * .006, x + l, y + H * .003 * Math.sin(a * 30)); c.stroke(); });
        c.globalAlpha = 1;
      }

      // ---- the frame: darker edges, a calm sky behind the words, a fine grain ----
      const vg = c.createRadialGradient(W / 2, H * .58, Math.max(W, H) * .38, W / 2, H * .58, Math.max(W, H) * .84);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${(.42 + .12 * day).toFixed(3)})`);
      c.fillStyle = vg; c.fillRect(0, 0, W, H);
      const tk = .1 + .42 * day + .24 * tw, tg = c.createLinearGradient(0, 0, 0, H * .5);
      tg.addColorStop(0, `rgba(6,9,22,${tk.toFixed(3)})`); tg.addColorStop(.5, `rgba(6,9,22,${(tk * .7).toFixed(3)})`); tg.addColorStop(1, 'rgba(6,9,22,0)');
      c.fillStyle = tg; c.fillRect(0, 0, W, H * .5);
      const dk = (1 - seg(pp, .85, .9)) * (.42 * day + .2 * tw);
      if (dk > .01 && !tall) { const g = c.createRadialGradient(W * .86, H * .16, 0, W * .86, H * .16, W * .42); g.addColorStop(0, `rgba(6,9,20,${dk.toFixed(3)})`); g.addColorStop(.5, `rgba(6,9,20,${(dk * .6).toFixed(3)})`); g.addColorStop(1, 'rgba(6,9,20,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      if (se >= .2) drawSun();
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    },
  };
})();
