// الولادة في الكعبة: old Mecca by night, the House in its court, the lamps of the town and the hills round it.
// Fatima bint Asad stands at the back wall; the wall splits near the Yemeni corner, light pours out, she goes in
// and the wall seals. Then four days as a time-lapse while the camera goes once round the House the way of tawaf,
// past the locked door; back at the wall it opens again at the dawn after the fourth and she comes out with the
// newborn. World in metres: the back wall faces -z, the door wall +z, x to the right seen from the back, y up.
// She is a faceless veiled silhouette (not one of the five); he is a white swaddled bundle, the face wrapped, a
// small gold disc behind his head in the colours of scenes/holy.js. The onlookers are faceless robed shapes.
// The sky is composed for the picture, not surveyed: the moon stands left of the House on the first night and the
// sun comes up to its right on the last morning.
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
  // camera: [p, angle° round the House (0 = square on the back wall, growing the way of tawaf), distance, height,
  // screen row of the ground at the aim point, focal, aim x, aim z]. One full turn is added over p .36–.70.
  const CAM = [
    [-.05, 33, 54, 6.5, .735, 1, 1.5, 0], [0, 33, 54, 6.5, .735, 1, 1.5, 0], [.12, 30, 50, 6.2, .74, 1.03, 1.5, 0],
    [.215, 26, 39, 4.6, .78, 1.12, 4, -2.4], [.3, 25, 45, 5.6, .76, 1.05, 2.5, -1], [.36, 24, 52, 6.5, .74, 1, 1.5, 0],
    [.53, 24, 56, 7.5, .735, .98, 0, 0], [.7, 24, 52, 6.5, .74, 1, 1.5, 0],
    [.79, 15, 27, 2.7, .84, 1.1, 7, -4.4], [.85, 15, 28, 2.7, .84, 1.1, 7, -4.4],
    [.93, 19, 50, 5.5, .78, 1, 1, 0], [1.05, 21, 52, 5.5, .78, 1, 1, 0],
  ];
  const KA = { hw: 5.6, hd: 4.9, h: 13.1, b0: 8.3, b1: 9.25 };
  const FACES = [ // ground edge a → b, left to right seen from outside; n = the outward normal [x, z]
    { a: [-KA.hw, -KA.hd], b: [KA.hw, -KA.hd], n: [0, -1], back: 1 },
    { a: [KA.hw, -KA.hd], b: [KA.hw, KA.hd], n: [1, 0] },
    { a: [KA.hw, KA.hd], b: [-KA.hw, KA.hd], n: [0, 1], door: 1 },
    { a: [-KA.hw, KA.hd], b: [-KA.hw, -KA.hd], n: [-1, 0] },
  ];
  // the split in the back wall: where it stands, how high it runs, and its zig-zag as [share of the height, x offset m]
  const SPLIT = { x: 3.1, h: 7.4, pts: [[0, 0], [.09, .1], [.17, -.16], [.26, .07], [.35, -.12], [.44, .14], [.54, -.08], [.63, .1], [.73, -.12], [.83, .06], [.92, -.05], [1, .02]] };
  // On a phone the frame is narrow, so both bodies stand a little nearer the House to stay in it.
  const SKY = [{ sun: arcOf(3, 28), moon: arcOf(-52, 20) }, { sun: arcOf(-9, 28), moon: arcOf(-43, 20) }];
  const CLOTH = [.052, .05, .054], GOLD = [.95, .72, .3], STONE = [.6, .55, .47], GROUND = [.6, .52, .41], ROCK = [.44, .38, .33];
  const ROBES = [[.32, .27, .22], [.5, .45, .37], [.2, .18, .2]];
  const NEAR = 1.5;

  // a veiled woman from head to ground, faceless: x, y = her ground point, h = her height
  function chador(c, x, y, h) {
    const hy = y - h * .9;
    c.beginPath(); c.moveTo(x - h * .05, hy - h * .07);
    c.quadraticCurveTo(x - h * .12, hy - h * .05, x - h * .13, hy + h * .1);
    c.bezierCurveTo(x - h * .2, y - h * .45, x - h * .22, y - h * .15, x - h * .24, y);
    c.quadraticCurveTo(x, y + h * .02, x + h * .24, y);
    c.bezierCurveTo(x + h * .22, y - h * .15, x + h * .2, y - h * .45, x + h * .13, hy + h * .1);
    c.quadraticCurveTo(x + h * .12, hy - h * .05, x + h * .05, hy - h * .07);
    c.quadraticCurveTo(x, hy - h * .1, x - h * .05, hy - h * .07); c.closePath();
  }
  // the newborn in her arms: a white swaddled bundle, his head to the right, a gold disc behind it
  function bundle(c, x, y, h) {
    const bx = x + h * .01, by = y - h * .57, hx = bx + h * .13, hb = by - h * .045, R = h * .09;
    const dq = c.createRadialGradient(hx, hb, 0, hx, hb, R); dq.addColorStop(0, '#f8e6a8'); dq.addColorStop(.72, '#d9ad52'); dq.addColorStop(1, '#a87c2c');
    c.beginPath(); c.arc(hx, hb, R, 0, TAU); c.fillStyle = dq; c.fill(); c.strokeStyle = '#fbe7ad'; c.lineWidth = R * .06; c.stroke();
    c.strokeStyle = 'rgba(120,85,30,.45)'; c.lineWidth = R * .02; c.beginPath(); c.arc(hx, hb, R * .84, 0, TAU); c.stroke();
    const wq = c.createLinearGradient(0, by - h * .06, 0, by + h * .06); wq.addColorStop(0, '#fbf6ea'); wq.addColorStop(1, '#d8cfbc'); c.fillStyle = wq;
    c.beginPath(); c.ellipse(bx, by, h * .17, h * .06, -.28, 0, TAU); c.fill();
    c.beginPath(); c.arc(hx, hb, h * .052, 0, TAU); c.fill(); // the wrapped head
    c.strokeStyle = 'rgba(150,135,110,.5)'; c.lineWidth = h * .0045; c.beginPath();
    for (let k = -1; k <= 1; k++) { c.moveTo(bx - h * .05 + k * h * .045, by - h * .04); c.quadraticCurveTo(bx - h * .035 + k * h * .045, by, bx - h * .055 + k * h * .045, by + h * .04); }
    c.stroke();
    c.fillStyle = '#251b22'; c.beginPath(); c.ellipse(bx - h * .02, by + h * .045, h * .18, h * .035, -.2, 0, Math.PI); c.fill(); // her sleeves under him
  }
  // an onlooker: a robe and a head, no face; standing, or seated on the ground
  function robe(c, x, y, h, sit) {
    const w = h * (sit ? .4 : .17), s = h * (sit ? .2 : .12), top = y - h * (sit ? .76 : .86), r = h * (sit ? .115 : .075);
    c.beginPath(); c.moveTo(x - w, y);
    c.quadraticCurveTo(x - w * 1.04, y - h * .42, x - s, top);
    c.quadraticCurveTo(x, top - h * .05, x + s, top);
    c.quadraticCurveTo(x + w * 1.04, y - h * .42, x + w, y); c.closePath();
    c.moveTo(x + r, top - r * .55); c.arc(x, top - r * .55, r, 0, TAU);
  }

  S.kaaba = {
    init(el, st) {
      st.cv = el.querySelector('canvas');
      st.ctx = st.cv.getContext('2d');
      st.day = el.querySelector('#kb-day');
      const r = rng(13);
      st.gold = sprite([[0, 'rgba(255,250,232,1)'], [.14, 'rgba(255,232,170,.6)'], [.4, 'rgba(243,205,120,.16)'], [1, 'rgba(243,205,120,0)']]);
      st.soft = sprite([[0, 'rgba(255,255,255,1)'], [.22, 'rgba(255,255,255,.42)'], [.55, 'rgba(255,255,255,.09)'], [1, 'rgba(255,255,255,0)']]);
      st.bloom = sprite([[0, 'rgba(255,246,220,1)'], [.09, 'rgba(255,228,164,.52)'], [.28, 'rgba(243,200,112,.12)'], [.6, 'rgba(243,190,100,.03)'], [1, 'rgba(243,190,100,0)']], 256);
      st.lamp = sprite([[0, 'rgba(255,214,140,.95)'], [.3, 'rgba(255,170,80,.3)'], [1, 'rgba(255,150,60,0)']], 64);
      // the stars over the whole sphere, two in five gathered along one band; they turn with the sky.
      // They get a generator of their own: core.js's rng is a plain LCG, and nine thousand points placed with it fall on a lattice.
      let sd = 0x9e3779b9;
      const rs = () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
      const NS = 9000; st.stars = new Float32Array(NS * 5);
      for (let i = 0; i < NS; i++) {
        const r = rs;
        let v;
        if (i % 5 < 2) { const u = r() * TAU, n = (r() + r() + r() - 1.5) * .2; v = [Math.cos(u), Math.sin(u) * .5 - n * .866, Math.sin(u) * .866 + n * .5]; }
        else { const z = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - z * z); v = [q * Math.cos(a), q * Math.sin(a), z]; }
        const l = Math.hypot(v[0], v[1], v[2]);
        st.stars.set([v[0] / l, v[1] / l, v[2] / l, r() ** 2.4, r()], i * 5);
      }
      // the hills in three rings round the valley, lower where the sun will come up
      st.ridges = [[520, 96, .74], [1000, 170, .52], [1750, 265, .3]].map(([D, hh, gap], li) => {
        const ph = [r() * 9, r() * 9, r() * 9, r() * 9], N = 240, hs = [];
        for (let i = 0; i < N; i++) {
          const a = i / N * TAU;
          const n = .52 + .24 * Math.sin(a * 3 + ph[0]) + .14 * Math.sin(a * 7 + ph[1]) + .1 * Math.abs(Math.sin(a * 11 + ph[2])) + .05 * Math.sin(a * 23 + ph[3]);
          const d = Math.atan2(Math.sin(a + 3 * D2R), Math.cos(a + 3 * D2R));
          hs.push(hh * Math.max(.12, n) * (1 - gap * Math.exp(-((d / .34) ** 2))));
        }
        return { D, hs, li };
      });
      // the town: flat-roofed houses in rings beyond the court, clear of the camera's round
      st.boxes = [];
      [64, 76, 89, 103, 118, 135, 154, 176].forEach((R, k) => {
        const n = Math.floor(TAU * R / 13.5);
        for (let i = 0; i < n; i++) {
          if (r() < .16) continue;
          const a = (i + r() * .35) / n * TAU, rad = R + (r() - .5) * 3, x = Math.sin(a) * rad, z = Math.cos(a) * rad, w = 5.5 + r() * 3.2, d = 5.5 + r() * 3.2;
          st.boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h: 3.2 + r() * 2.8 + (r() < .2 ? 2.6 : 0) + k * .25, alb: [.66 + r() * .12, .55 + r() * .1, .42 + r() * .08], door: r(), win: r(), fl: r() });
        }
      });
      // the onlookers by the back wall, and those who tried the lock of the door: [x, z, height m, seated, robe]
      st.folk = [
        [-10.5, -17.5, 1.72, 0, 0], [-9.2, -18.6, 1.66, 0, 1], [-11.8, -18.9, 1.7, 0, 2], [-8.4, -16.8, 1.02, 1, 1], [-12.6, -16.9, 1.04, 1, 0], [-10.2, -20.4, 1, 1, 2], [-7.6, -19.6, 1.68, 0, 0],
        [2.7, 6.2, 1.72, 0, 1], [4, 6.6, 1.66, 0, 0], [1.5, 7.3, 1.7, 0, 2],
      ];
      st.folds = FACES.map(() => Array.from({ length: 11 }, () => r()));
      st.motes = Array.from({ length: 46 }, () => [r(), r(), r(), r()]);
    },

    frame(p, t, el, st) {
      fit(st.cv);
      const c = st.ctx, W = st.cv.width, H = st.cv.height, W2 = W / 2, m = Math.min(W, H);
      const dpr = W / (st.cv.clientWidth || W);
      const pp = Math.min(1.05, Math.max(-.05, p));
      const tall = W < H * .8;
      let [th, dist, ch, ys, kf, tx, tz] = spline(CAM, pp);
      const ok = seg(pp, .36, .7);
      th = (th + 360 * mix(ok, smooth(ok), .6)) * D2R;
      if (tall) tx *= .5;
      const F = Math.min(H * 1.5, W * 2.3) * kf;
      const fx = -Math.sin(th), fz = Math.cos(th), rx = fz, rz = -fx;
      const cxw = tx - dist * fx, czw = tz - dist * fz;
      const hy = ys * H - ch * F / dist;
      const PJ = (x, y, z) => { const dx = x - cxw, dz = z - czw, zc = dx * fx + dz * fz; return [W2 + (dx * rx + dz * rz) * F / zc, hy + (ch - y) * F / zc, zc]; };
      const zOf = (x, z) => (x - cxw) * fx + (z - czw) * fz;
      const DIR = (d) => { const zc = d[0] * fx + d[2] * fz; return zc < .1 ? null : [W2 + (d[0] * rx + d[2] * rz) / zc * F, hy - d[1] / zc * F]; };
      function poly(pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); }
      const ground = (P) => { // a polygon lying on the ground, cut at the camera's near plane, then projected
        const out = [];
        for (let i = 0; i < P.length; i++) {
          const A = P[i], B = P[(i + 1) % P.length], za = zOf(A[0], A[1]) - NEAR, zb = zOf(B[0], B[1]) - NEAR;
          if (za >= 0) out.push(PJ(A[0], 0, A[1]));
          if ((za >= 0) !== (zb >= 0)) { const k = za / (za - zb); out.push(PJ(A[0] + (B[0] - A[0]) * k, 0, A[1] + (B[1] - A[1]) * k)); }
        }
        return out;
      };

      // ---- the hour: T in days, .25 sunrise, .75 sunset. One evening, four days in a rush, then the dawn after ----
      const T = pp < .36 ? .842 + .028 * seg(pp, -.05, .36) : pp < .7 ? mix(.87, 5.19, ok) : 5.19 + .322 * (pp - .7);
      setText(st.day, arNum(Math.min(4, Math.max(1, Math.floor(T - .75) + 1)))); // a day begins at sunset
      const SUN = SKY[+tall].sun, sun = SUN.at((T - .25) * TAU), moon = SKY[+tall].moon.at((T - .816) * TAU * .966);
      const se = sun[1], me = moon[1];
      const day = smooth(seg(se, -.12, .22)), sunK = smooth(seg(se, -.02, .12)), low = 1 - seg(se, 0, .5);
      const moonK = smooth(seg(me, -.02, .12)) * (1 - day);
      const tw = Math.exp(-(((se + .03) / .15) ** 2)); // the glow of dawn and dusk
      const sunC = mixc([1.02, .95, .84], [1.2, .6, .26], low ** 1.6);
      const amb = [mix(.04, .5, day) + .1 * tw, mix(.056, .54, day) + .055 * tw, mix(.11, .6, day) + .05 * tw];
      const MOONC = [.3, .38, .56];
      const lit = (alb, nx, ny, nz) => {
        const sd = Math.max(0, nx * sun[0] + ny * sun[1] + nz * sun[2]) * sunK * 1.25, md = Math.max(0, nx * moon[0] + ny * moon[1] + nz * moon[2]) * moonK, sk = .62 + .38 * ny;
        return [tone(alb[0] * (amb[0] * sk + sunC[0] * sd + MOONC[0] * md)), tone(alb[1] * (amb[1] * sk + sunC[1] * sd + MOONC[1] * md)), tone(alb[2] * (amb[2] * sk + sunC[2] * sd + MOONC[2] * md))];
      };
      const kN = smooth(seg(se, -.34, -.04)), kD = smooth(seg(se, -.04, .3));
      const skyTop = mixc(mixc([3, 5, 14], [18, 27, 60], kN), [52, 96, 150], kD);
      const skyMid = mixc(mixc([7, 11, 27], [56, 58, 98], kN), [128, 160, 190], kD);
      const skyHor = mixc(mixc([15 + 7 * moonK, 21 + 9 * moonK, 44 + 14 * moonK], [156, 112, 108], kN), [230, 214, 184], kD);
      const fogC = skyHor;
      const fogOf = (zc) => c01((1 - Math.exp(-Math.max(0, zc - 30) / 380)) * .92);
      const fg = (col, zc) => mixc(col, fogC, fogOf(zc));

      // ---- the wall: the split runs up it, opens, seals to a pale thread, and opens again ----
      const topK = pp < .5 ? ease.out(seg(pp, .13, .2)) : 1;
      const open = Math.max(smooth(seg(pp, .17, .235)) * (1 - smooth(seg(pp, .28, .35))), smooth(seg(pp, .705, .775)) * (1 - .78 * smooth(seg(pp, .845, .93))));
      const heat = Math.max(seg(pp, .13, .17) * (1 - smooth(seg(pp, .31, .38))), smooth(seg(pp, .685, .72)));
      const L = Math.max(open, heat * .22); // how much light the split gives the court

      // ---- sky ----
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      const g0 = Math.max(0, Math.min(H, hy));
      if (hy > 0) {
        const g = c.createLinearGradient(0, 0, 0, hy);
        g.addColorStop(0, rgb(skyTop)); g.addColorStop(.6, rgb(skyMid)); g.addColorStop(1, rgb(skyHor));
        c.fillStyle = g; c.fillRect(0, 0, W, g0 + 1);
        const sa = Math.atan2(sun[0] * rx + sun[2] * rz, sun[0] * fx + sun[2] * fz); // the sun's bearing, right of the view
        if (tw > .02 && Math.abs(sa) < 1.3) {
          const x = W2 + Math.tan(sa) * F, k = tw * Math.cos(sa);
          let q = c.createRadialGradient(x, hy, 0, x, hy, W * .95);
          q.addColorStop(0, `rgba(255,150,84,${(.78 * k).toFixed(3)})`); q.addColorStop(.45, `rgba(214,104,96,${(.26 * k).toFixed(3)})`); q.addColorStop(1, 'rgba(160,90,110,0)');
          c.fillStyle = q; c.fillRect(0, 0, W, g0 + 1);
          q = c.createRadialGradient(x, hy, 0, x, hy, W * .36);
          q.addColorStop(0, `rgba(255,226,160,${(.7 * k).toFixed(3)})`); q.addColorStop(1, 'rgba(255,200,130,0)');
          c.fillStyle = q; c.fillRect(0, 0, W, g0 + 1);
        }
        const sA = 1 - smooth(seg(se, -.3, -.06));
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
        // the moon, near full on the thirteenth night, and the sun
        let q = DIR(moon);
        if (q && me > -.05 && q[1] > -m * .2 && q[0] > -m * .2 && q[0] < W + m * .2) {
          const R = m * .017, a = .28 + .72 * (1 - day);
          c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55 * (1 - day);
          c.drawImage(st.soft, q[0] - R * 9, q[1] - R * 9, R * 18, R * 18);
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = a;
          c.fillStyle = '#efe9d6'; c.beginPath(); c.arc(q[0], q[1], R, 0, TAU); c.fill();
          c.fillStyle = 'rgba(150,152,160,.2)';
          [[-.3, -.25, .3], [.2, -.4, .2], [.3, .2, .34], [-.25, .35, .22]].forEach(([dx, dy, k]) => { c.beginPath(); c.arc(q[0] + dx * R, q[1] + dy * R, k * R, 0, TAU); c.fill(); });
          c.globalAlpha = 1;
        }
        q = DIR(sun);
        if (q && se > -.05 && q[1] > -m * .3 && q[0] > -m * .3 && q[0] < W + m * .3) {
          const R = m * .02, col = mixc([255, 244, 214], [255, 252, 244], seg(se, 0, .3));
          c.globalCompositeOperation = 'lighter'; c.globalAlpha = .34 * day;
          c.drawImage(st.soft, q[0] - R * 34, q[1] - R * 34, R * 68, R * 68);
          c.globalAlpha = .9;
          c.drawImage(st.gold, q[0] - R * 11, q[1] - R * 11, R * 22, R * 22);
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
          c.fillStyle = rgb(col); c.beginPath(); c.arc(q[0], q[1], R, 0, TAU); c.fill();
        }
        // the hills, far ring first, each paler than the one in front of it
        const a0 = Math.atan2(-fx, -fz);
        st.ridges.slice().reverse().forEach((rd) => {
          const N = rd.hs.length, i0 = Math.round(((a0 / TAU) % 1 + 1) % 1 * N), pts = [], fk = [.46, .66, .82][rd.li];
          let top = hy;
          for (let k = 0; k <= N; k++) {
            const i = (i0 + k) % N, a = i / N * TAU, sa2 = Math.sin(a), ca2 = Math.cos(a);
            if (zOf(sa2 * rd.D, ca2 * rd.D) < rd.D * .2) continue;
            const v = PJ(sa2 * rd.D, rd.hs[i], ca2 * rd.D); v[3] = rgb(mixc(lit(ROCK, -sa2 * .75, .66, -ca2 * .75), fogC, fk)); pts.push(v); top = Math.min(top, v[1]);
          }
          if (pts.length < 2) return;
          for (let k = 0; k < pts.length - 1; k++) { // the slope that faces the light is the brighter
            const A = pts[k], B = pts[k + 1];
            c.beginPath(); c.moveTo(A[0], hy + 2); c.lineTo(A[0], A[1]); c.lineTo(B[0] + .7, B[1]); c.lineTo(B[0] + .7, hy + 2); c.closePath(); c.fillStyle = A[3]; c.fill();
          }
          c.beginPath(); c.moveTo(pts[0][0], hy + 2); pts.forEach((v) => c.lineTo(v[0], v[1])); c.lineTo(pts[pts.length - 1][0], hy + 2); c.closePath();
          const g2 = c.createLinearGradient(0, top, 0, hy);
          g2.addColorStop(0, rgb(fogC, 0)); g2.addColorStop(1, rgb(fogC, .55));
          c.fillStyle = g2; c.fill();
        });
      }

      // ---- the ground: the court's packed sand running out into the haze, the paved round by the House ----
      const gl = lit(GROUND, 0, 1, 0);
      if (g0 < H) {
        const gg = c.createLinearGradient(0, g0, 0, H), span = H - hy;
        gg.addColorStop(0, rgb(fogC));
        [600, 260, 120, 64, 36, 20].forEach((d) => { const o = ch * F / (d * span); if (o < 1) gg.addColorStop(o, rgb(fg(gl, d))); });
        gg.addColorStop(1, rgb(gl));
        c.fillStyle = gg; c.fillRect(0, g0, W, H - g0);
      }
      const ring = (R) => Array.from({ length: 56 }, (_, i) => [Math.cos(i / 56 * TAU) * R, Math.sin(i / 56 * TAU) * R]);
      let pv = ground(ring(20));
      if (pv.length > 2) { poly(pv); c.fillStyle = rgb(fg(lit([.72, .64, .52], 0, 1, 0), dist), .5); c.fill(); }
      pv = ground(ring(13.4));
      if (pv.length > 2) { poly(pv); c.strokeStyle = rgb(fg(lit([.4, .35, .28], 0, 1, 0), dist), .35); c.lineWidth = Math.max(1, .1 * F / dist); c.stroke(); }

      // ---- the House's shadow, thrown by the sun, or by the moon at night ----
      const corners = FACES.map((f) => f.a);
      const vis = []; // the houses in view
      st.boxes.forEach((b) => { const zc = zOf((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2); if (zc < 8) return; const q = PJ((b.x0 + b.x1) / 2, b.h / 2, (b.z0 + b.z1) / 2); if (q[0] > -9 * F / zc && q[0] < W + 9 * F / zc) vis.push([zc, b]); });
      const shadows = (d, a, col) => { // one pass, so shadows that overlap do not stack
        if (a < .01) return;
        const ly = Math.max(.07, d[1]), ox = d[0] / ly, oz = d[2] / ly, hk = ly / Math.max(.2, ly);
        const cast = (cs, h) => { const q = ground(hull(cs.concat(cs.map(([x, z]) => [x - ox * h, z - oz * h])))); if (q.length < 3) return; c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); };
        c.beginPath(); cast(corners, KA.h);
        vis.forEach(([, b]) => cast([[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]], b.h * hk));
        c.fillStyle = rgb(col, a); c.fill();
      };
      shadows(sun, .46 * sunK * seg(se, 0, .1), mixc([20, 16, 24], [44, 38, 48], day));
      shadows(moon, .4 * moonK * seg(me, 0, .12), [1, 2, 6]);
      { // where it meets the ground
        const q = ground(corners.map(([x, z]) => [x * 1.06, z * 1.06]));
        if (q.length > 2) { c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = .9 * F / dist; poly(q); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill(); c.restore(); }
      }

      // ---- everything that stands, far to near ----
      const tod = ((T % 1) + 1.25) % 1; // 0 at sunset, .5 at sunrise
      const lampsOn = (1 - day) * mix(.16, .62, 1 - smooth(seg(tod, .1, .3)));
      const sxw = SPLIT.x, szw = -KA.hd;
      const warm = (x, z) => L * Math.exp(-Math.hypot(x - sxw, z - szw - 2) / 12) * (z < szw + .5 ? 1 : 0); // the split's light on a thing in the court
      const items = [];
      vis.forEach(([zc, b]) => items.push([zc, () => box(b, zc)]));
      items.push([zOf(0, 0), house]);
      st.folk.forEach((f) => items.push([zOf(f[0], f[1]), () => onlooker(f)]));
      const inK = 1 - smooth(seg(pp, .235, .275)), goK = smooth(seg(pp, .21, .265));
      if (pp < .28 && inK > .01) { const z = szw - mix(1.15, .15, goK); items.push([zOf(sxw, z), () => mother(sxw - .25 * (1 - goK), z, inK, 0)]); }
      const outK = ease.out(seg(pp, .76, .9)), outA = seg(pp, .76, .8);
      if (outA > 0) { const d = mix(.1, 2.8, outK), x = sxw + .36 * d, z = szw - .93 * d; items.push([zOf(x, z) - .01, () => mother(x, z, outA, 1)]); }
      items.sort((a, b) => b[0] - a[0]).forEach((it) => it[1]());

      function box(b, zc) {
        const { x0, x1, z0, z1, h, alb } = b;
        const sides = [[[x0, z0], [x1, z0], [0, -1]], [[x1, z0], [x1, z1], [1, 0]], [[x1, z1], [x0, z1], [0, 1]], [[x0, z1], [x0, z0], [-1, 0]]];
        const lamp = c01((lampsOn - b.win) * 6) * (.82 + .18 * Math.sin(t * (2.4 + b.fl * 3) + b.fl * 40));
        sides.forEach(([[ax, az], [bx, bz], n], si) => {
          if ((cxw - (ax + bx) / 2) * n[0] + (czw - (az + bz) / 2) * n[1] <= 0) return;
          const pts = [PJ(ax, 0, az), PJ(bx, 0, bz), PJ(bx, h, bz), PJ(ax, h, az)];
          if (pts.some((v) => v[2] < NEAR)) return;
          poly(pts); c.fillStyle = rgb(fg(lit(alb, n[0], 0, n[1]), zc)); c.fill();
          const at = (u, y) => PJ(mix(ax, bx, u), y, mix(az, bz, u));
          if (zc < 190) { const u = .25 + b.door * .4; poly([at(u, 0), at(u + .16, 0), at(u + .16, 2.1), at(u, 2.1)]); c.fillStyle = rgb(fg([34, 26, 22], zc), .8); c.fill(); }
          if (lamp > .02 && (si + (b.fl * 4 | 0)) % 2 === 0) { // a lamp behind a small window
            const u = .2 + b.fl * .5, y0 = h * .52, w = [at(u, y0), at(u + .1, y0), at(u + .1, y0 + .8), at(u, y0 + .8)];
            poly(w); c.fillStyle = `rgba(255,198,112,${(.95 * lamp).toFixed(3)})`; c.fill();
            const gs = Math.max(7 * dpr, 4.5 * F / zc), mx = (w[0][0] + w[2][0]) / 2, my = (w[0][1] + w[2][1]) / 2;
            c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6 * lamp; c.drawImage(st.lamp, mx - gs, my - gs, gs * 2, gs * 2);
            c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
          }
        });
        if (ch > h) { const top = [PJ(x0, h, z0), PJ(x1, h, z0), PJ(x1, h, z1), PJ(x0, h, z1)]; if (top.every((v) => v[2] > NEAR)) { poly(top); c.fillStyle = rgb(fg(lit(alb.map((v) => v * 1.08), 0, 1, 0), zc)); c.fill(); } }
      }

      function house() { // the Kaaba: black cloth in folds, the gold band, the stone course at its foot, the door
        const zc0 = zOf(0, 0);
        FACES.forEach((f, fi) => {
          const [ax, az] = f.a, [bx, bz] = f.b, n = f.n;
          if ((cxw - (ax + bx) / 2) * n[0] + (czw - (az + bz) / 2) * n[1] <= 0) return;
          const at = (u, y) => PJ(mix(ax, bx, u), y, mix(az, bz, u));
          const quad = (u0, u1, y0, y1) => [at(u0, y0), at(u1, y0), at(u1, y1), at(u0, y1)];
          const P = quad(0, 1, 0, KA.h);
          const sd = Math.max(0, n[0] * sun[0] + n[1] * sun[2]) * sunK, md = Math.max(0, n[0] * moon[0] + n[1] * moon[2]) * moonK;
          const wl = f.back ? L : 0; // the split lights its own wall
          poly(P); c.fillStyle = rgb(lit(CLOTH, n[0], 0, n[1])); c.fill();
          const sh = c.createLinearGradient(P[0][0], 0, P[1][0], 0), sc = sd > md * .4 ? '255,232,196' : '196,212,255';
          sh.addColorStop(0, `rgba(${sc},${(.03 + .15 * sd + .1 * md).toFixed(3)})`); sh.addColorStop(1, `rgba(${sc},${(.008 + .04 * sd + .03 * md).toFixed(3)})`);
          c.fillStyle = sh; c.fill();
          // the folds of the cloth: a lit edge and its shade, hanging from the band to the ground and above it
          const fl = st.folds[fi], la = .016 + .07 * sd + .05 * md + .03 * day;
          c.beginPath();
          fl.forEach((j, i) => { const u = (i + .2 + j * .6) / fl.length, q = quad(u, u + .009, .32, KA.h); c.moveTo(q[0][0], q[0][1]); for (let k = 1; k < 4; k++) c.lineTo(q[k][0], q[k][1]); c.closePath(); });
          c.fillStyle = `rgba(255,240,214,${la.toFixed(3)})`; c.fill();
          c.beginPath();
          fl.forEach((j, i) => { const u = (i + .2 + j * .6) / fl.length + .009, q = quad(u, u + .01 + .012 * j, .32, KA.h); c.moveTo(q[0][0], q[0][1]); for (let k = 1; k < 4; k++) c.lineTo(q[k][0], q[k][1]); c.closePath(); });
          c.fillStyle = 'rgba(0,0,0,.2)'; c.fill();
          poly(quad(0, 1, 0, .32)); c.fillStyle = rgb(lit(STONE, n[0], .25, n[1])); c.fill(); // the stone course
          // the gold band, its panels of script as dark dashes
          const B = quad(0, 1, KA.b0, KA.b1), gk = c01(.1 + .8 * sd + .5 * md + .3 * day + .5 * wl);
          poly(B); c.fillStyle = rgb(mixc(mixc(lit(GOLD, n[0], 0, n[1]), [168, 132, 60], .32 * (1 - day) + .06), [250, 218, 140], .55 * gk * (.3 + .7 * Math.max(day, wl)))); c.fill();
          const m0 = at(0, (KA.b0 + KA.b1) / 2), m1 = at(1, (KA.b0 + KA.b1) / 2), bw = Math.abs(B[3][1] - B[0][1]);
          if (bw > 4) { c.setLineDash([bw * .5, bw * .22, bw * .15, bw * .3]); c.strokeStyle = `rgba(52,34,8,${(.5 - .2 * gk).toFixed(3)})`; c.lineWidth = bw * .42; c.beginPath(); c.moveTo(m0[0], m0[1]); c.lineTo(m1[0], m1[1]); c.stroke(); c.setLineDash([]); }
          c.strokeStyle = `rgba(255,232,170,${(.22 + .5 * gk).toFixed(3)})`; c.lineWidth = Math.max(1, bw * .07);
          c.beginPath(); c.moveTo(B[3][0], B[3][1]); c.lineTo(B[2][0], B[2][1]); c.moveTo(B[0][0], B[0][1]); c.lineTo(B[1][0], B[1][1]); c.stroke();
          { const ra = .1 + .34 * Math.max(moonK, sunK * low, tw * .6), rc = moonK > sunK ? '190,206,255' : '255,214,160';
            c.strokeStyle = `rgba(${rc},${ra.toFixed(3)})`; c.lineWidth = Math.max(1, .07 * F / zc0); c.beginPath(); c.moveTo(P[3][0], P[3][1]); c.lineTo(P[2][0], P[2][1]); c.stroke(); }
          if (f.door) { // the door, a man's height off the ground, near the corner of the Black Stone
            const D = quad(.17, .36, 2.1, 5.3), dk = c01(.18 + .8 * sd + .5 * md + .35 * day);
            const dg = c.createLinearGradient(D[0][0], 0, D[1][0], 0), g1 = rgb(mixc([70, 52, 20], [150, 112, 44], dk)), g2 = rgb(mixc([120, 94, 40], [244, 208, 124], dk));
            dg.addColorStop(0, g1); dg.addColorStop(.5, g2); dg.addColorStop(1, g1);
            poly(D); c.fillStyle = dg; c.fill();
            c.strokeStyle = `rgba(255,232,170,${(.3 + .5 * dk).toFixed(3)})`; c.lineWidth = Math.max(1, .09 * F / zc0); c.stroke();
            c.strokeStyle = 'rgba(40,26,6,.55)'; c.lineWidth = Math.max(1, .05 * F / zc0); c.beginPath();
            const d0 = at(.265, 2.1), d1 = at(.265, 5.3); c.moveTo(d0[0], d0[1]); c.lineTo(d1[0], d1[1]);
            [2.9, 3.7, 4.5].forEach((y) => { const l = at(.17, y), r2 = at(.36, y); c.moveTo(l[0], l[1]); c.lineTo(r2[0], r2[1]); });
            c.stroke();
            const lk = at(.265, 3.3); c.fillStyle = 'rgba(30,20,6,.8)'; c.beginPath(); c.arc(lk[0], lk[1], Math.max(1.5, .16 * F / zc0), 0, TAU); c.fill(); // the lock
          }
          if (f.back && topK > 0) split(at);
          if (f.back) glow();
        });
      }

      function split(at) {
        const u = (x) => (x + KA.hw) / (KA.hw * 2), yt = SPLIT.h * topK, k = F / zOf(sxw, szw);
        const mid = [];
        for (let i = 0; i < SPLIT.pts.length; i++) {
          const [yf, dx] = SPLIT.pts[i], y = yf * SPLIT.h;
          if (y <= yt) { mid.push([sxw + dx, y]); continue; }
          const [pf, pd] = SPLIT.pts[i - 1], kk = (yt - pf * SPLIT.h) / ((yf - pf) * SPLIT.h); mid.push([sxw + mix(pd, dx, kk), yt]); break;
        }
        const wOf = (y) => open * (.5 * (1 - (y / SPLIT.h) ** 1.4) + .04) * c01((yt - y) / .6 + .05);
        if (open > .004) { // the wall parted: the light inside
          const lf = mid.map(([x, y]) => at(u(x - wOf(y)), y)), rt = mid.map(([x, y]) => at(u(x + wOf(y)), y)).reverse(), pts = lf.concat(rt);
          const b = at(u(sxw), 0), tp = at(u(sxw), yt), g = c.createLinearGradient(0, b[1], 0, tp[1]);
          g.addColorStop(0, 'rgba(255,253,244,1)'); g.addColorStop(.6, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,214,140,1)');
          c.save(); c.shadowColor = 'rgba(255,226,160,.95)'; c.shadowBlur = (.5 + open) * k * .8; poly(pts); c.fillStyle = g; c.fill(); c.restore();
        }
        const a = Math.max(heat, .2 * (1 - open)); // the thread of the seam: hot while it runs, pale when sealed
        c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
        if (heat > .01) { c.shadowColor = 'rgba(243,217,143,.9)'; c.shadowBlur = 9 * dpr * heat; }
        c.strokeStyle = `rgba(255,243,207,${a.toFixed(3)})`; c.lineWidth = Math.max(1, (.035 + .05 * heat) * k);
        c.beginPath(); mid.forEach(([x, y], i) => { const q = at(u(x), y); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); c.restore();
      }

      function onlooker(f) {
        const [x, z, hm, sit, ri] = f, q = PJ(x, 0, z); if (q[2] < NEAR * 2) return;
        const h = hm * F / q[2] / (sit ? .938 : .976), wk = warm(x, z), s = PJ(sxw, 0, szw);
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(q[0], q[1], h * (sit ? .44 : .2), h * .05, 0, 0, TAU); c.fill();
        if (wk > .02) { robe(c, q[0] + Math.sign(s[0] - q[0]) * Math.max(1, h * .03), q[1], h, sit); c.fillStyle = `rgba(255,214,150,${(.9 * wk).toFixed(3)})`; c.fill(); } // the rim the light catches
        robe(c, q[0], q[1], h, sit);
        c.fillStyle = rgb(fg(mixc(lit(ROBES[ri], -fx * .7, .5, -fz * .7), [150, 110, 62], .3 * wk), q[2])); c.fill();
      }

      function mother(x, z, a, child) {
        const q = PJ(x, 0, z), h = 1.62 * F / q[2] * (child ? mix(.84, 1, outK) : 1);
        c.globalAlpha = a;
        if (child) { // the light she carries: on the ground round her, and in the air
          const rx2 = 5.5 * F / q[2], sq = Math.min(1, ch / q[2] * 1.25);
          c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .55; c.translate(q[0], q[1]); c.scale(1, sq); c.drawImage(st.bloom, -rx2, -rx2, rx2 * 2, rx2 * 2); c.restore();
        }
        if (child) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .8; c.drawImage(st.bloom, q[0] - h * 2.4, q[1] - h * 2.95, h * 4.8, h * 4.8); c.globalCompositeOperation = 'source-over'; c.globalAlpha = a; }
        else { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(q[0], q[1], h * .24, h * .05, 0, 0, TAU); c.fill(); }
        if (!child && moonK > .05) { const ms = PJ(x + moon[0] * 40, 0, z + moon[2] * 40); chador(c, q[0] + Math.sign(ms[0] - q[0]) * Math.max(1, h * .03), q[1], h); c.fillStyle = `rgba(170,190,240,${(.5 * moonK * (1 - L)).toFixed(3)})`; c.fill(); }
        chador(c, q[0], q[1], h);
        const g = c.createLinearGradient(q[0] - h * .24, 0, q[0] + h * .24, 0);
        g.addColorStop(0, child ? '#120e14' : rgb(mixc([13, 14, 24], [18, 14, 20], day))); g.addColorStop(1, child ? '#2c2129' : rgb(mixc([19, 20, 33], [44, 33, 41], Math.max(day, L))));
        c.fillStyle = g; c.fill();
        const rim = child ? .7 : .8 * L;
        if (rim > .02) { c.strokeStyle = `rgba(255,224,170,${rim.toFixed(3)})`; c.lineWidth = Math.max(1, h * .0091); c.stroke(); }
        if (child) bundle(c, q[0], q[1], h);
        c.globalAlpha = 1;
      }

      function glow() { // the light from inside the House: on the ground before the wall, and in the air
        if (L < .005) return;
        c.globalCompositeOperation = 'lighter';
        const b = PJ(sxw, 0, szw), far = PJ(sxw, 0, szw - 17), w0 = .25 + .45 * open;
        const front = ground([[-70, szw], [70, szw], [70, szw - 90], [-70, szw - 90]]), pc = PJ(sxw, 0, szw - 2.5);
        if (front.length > 2 && pc[2] > NEAR) { // a round of light lying on the ground, seen at the camera's slant
          const rx2 = (9 + 7 * open) * F / pc[2], sq = Math.min(1, ch / pc[2] * 1.25);
          c.save(); poly(front); c.clip(); c.translate(pc[0], pc[1]); c.scale(1, sq);
          const g = c.createRadialGradient(0, 0, 0, 0, 0, rx2);
          g.addColorStop(0, `rgba(255,236,180,${(.62 * L).toFixed(3)})`); g.addColorStop(.3, `rgba(255,216,146,${(.26 * L).toFixed(3)})`); g.addColorStop(.65, `rgba(250,200,124,${(.07 * L).toFixed(3)})`); g.addColorStop(1, 'rgba(250,196,120,0)');
          c.fillStyle = g; c.fillRect(-rx2, -rx2, rx2 * 2, rx2 * 2); c.restore();
        }
        [[5.6, .05], [3.2, .07], [1.5, .1]].forEach(([sp, al]) => {
          const q = ground([[sxw - w0, szw], [sxw + w0, szw], [sxw + sp, szw - 17], [sxw - sp, szw - 17]]);
          if (q.length < 3) return;
          const g = c.createLinearGradient(b[0], b[1], far[0], Math.min(H * 1.5, far[1]));
          g.addColorStop(0, `rgba(255,232,172,${(al * 2 * L).toFixed(3)})`); g.addColorStop(.5, `rgba(255,214,140,${(al * L).toFixed(3)})`); g.addColorStop(1, 'rgba(255,200,120,0)');
          poly(q); c.fillStyle = g; c.fill();
        });
        const mid = PJ(sxw, SPLIT.h * .34, szw), k = F / mid[2], R = (7 + 13 * open) * k;
        c.globalAlpha = .9 * L; c.drawImage(st.bloom, mid[0] - R, mid[1] - R, R * 2, R * 2);
        c.globalAlpha = .5 * L; c.drawImage(st.bloom, mid[0] - 2.4 * k, mid[1] - SPLIT.h * .9 * k, 4.8 * k, SPLIT.h * 1.8 * k);
        if (open > .05) { // motes drifting out on the light
          c.fillStyle = '#ffe9b4';
          st.motes.forEach(([a, b2, d, e]) => {
            const age = (t * (.05 + .06 * d) + a) % 1, q = PJ(sxw + (b2 - .5) * (1 + age * 7), .3 + e * 3.2 + age * 1.6 + Math.sin(t * .8 + a * 20) * .15, szw - .4 - age * 11);
            if (q[2] < NEAR) return;
            const sz = (1 + 1.6 * d) * dpr; c.globalAlpha = open * Math.sin(Math.PI * age) * (.35 + .5 * e); c.fillRect(q[0] - sz / 2, q[1] - sz / 2, sz, sz);
          });
        }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      }

      // ---- the frame: darker edges, a deeper sky and corner behind the words, a fine grain ----
      const vg = c.createRadialGradient(W2, H * .56, Math.max(W, H) * .36, W2, H * .56, Math.max(W, H) * .82);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${(.42 + .14 * day).toFixed(3)})`);
      c.fillStyle = vg; c.fillRect(0, 0, W, H);
      const tg = c.createLinearGradient(0, 0, 0, H * .46);
      tg.addColorStop(0, `rgba(4,7,18,${(.08 + .3 * day + .2 * tw).toFixed(3)})`); tg.addColorStop(1, 'rgba(4,7,18,0)');
      c.fillStyle = tg; c.fillRect(0, 0, W, H * .46);
      const dk = seg(pp, .34, .38) * (1 - seg(pp, .66, .7)) * (.2 + .5 * day);
      if (dk > .01 && !tall) { const bg = c.createRadialGradient(W, H, 0, W, H, W * .62); bg.addColorStop(0, `rgba(8,7,6,${dk.toFixed(3)})`); bg.addColorStop(.55, `rgba(8,7,6,${(dk * .55).toFixed(3)})`); bg.addColorStop(1, 'rgba(8,7,6,0)'); c.fillStyle = bg; c.fillRect(0, 0, W, H); }
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    },
  };
})();
