// في حجر رسول الله: the edge of Mecca's valley just after sunrise, a low camera travelling up a track in the sand,
// from the right of the frame to the left. Beat 1: the Prophet walks ahead with the child held to his chest, so the
// track is one man's prints, laid one by one. Beat 2: the child is on the ground and follows; his prints land inside
// the man's, each with a small warmth that fades. In the middle distance a she-camel walks and her calf keeps to her
// track. World in metres: x right, y up, z into the picture; the camera never turns, so a screen row is one depth.
// Both persons are drawn only by scenes/holy.js. The prints are drawn a little over life size so they read.
(() => {
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed ? a.toFixed(3) : a})`;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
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
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j);
    return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
  };

  // [p, how far the Prophet has walked (z, m), the camera's z, the camera's height]
  const WAY = [[-.05, 7.6, 0, 1.2], [0, 8.4, .6, 1.2], [.25, 12.6, 4.8, 1.22], [.5, 17, 9, 1.3], [.7, 23.4, 13.8, 1.4], [.9, 30, 19.2, 1.62], [1.05, 34, 22.4, 1.7]];
  const DOWN = .495, STEP = .72, FOOT = .36, TILE = .6, COT = 2.9; // where he is set down; a step, a print and its tile in metres; the length of a shadow
  // the same picture framed for a wide screen and for a phone: the track's drift to the left, where the sun stands
  const VIEW = [
    { slope: -.5, off: .72, sun: .15, hy: .55, f: 1.1, camel: [[.42, 23, 30], [.92, 7.6, 23], [1.05, 5.4, 22]] },
    { slope: -.2, off: .3, sun: .1, hy: .5, f: .95, camel: [[.42, 10.5, 40], [.92, 3, 33], [1.05, 2.2, 32]] },
  ];
  const CAMEL = [[-1.3, 1.72], [-1.18, 1.93], [-.85, 1.98], [-.5, 2.1], [-.22, 2.4], [0, 2.5], [.2, 2.4], [.48, 2.06], [.85, 1.95], [1.15, 1.76], [1.42, 1.7], [1.66, 1.88], [1.8, 2.22], [1.88, 2.52], [1.97, 2.7], [2.12, 2.74], [2.38, 2.62], [2.6, 2.5], [2.58, 2.38], [2.35, 2.34], [2.17, 2.38], [2.1, 2.12], [2.02, 1.75], [1.8, 1.4], [1.45, 1.2], [1.15, 1.13], [.9, 1.08], [.4, 1.12], [-.2, 1.2], [-.7, 1.3], [-1.05, 1.3], [-1.28, 1.45]];
  const TOES = [[.44, -.1, .075, .055], [.47, -.015, .05, .036], [.445, .05, .045, .033], [.4, .1, .04, .031], [.345, .145, .037, .029]];
  // how deep the sand is pressed at (a along the foot, b towards its outer side), both in foot lengths
  const press = (a, b) => {
    if (Math.abs(a) > .75 || Math.abs(b) > .4) return 0;
    const g = (x, y, rx, ry) => { const q = ((a - x) / rx) ** 2 + ((b - y) / ry) ** 2; return q > 6 ? 0 : Math.exp(-q * .85); };
    let f = Math.max(g(-.33, 0, .16, .135), g(.19, 0, .19, .185)) + .75 * g(-.07, .05, .22, .1);
    for (const [x, y, rx, ry] of TOES) f = Math.max(f, g(x, y, rx, ry));
    return f;
  };
  const footH = (a, b, L, depth, rim) => { const f = press(a / L, b / L); return -depth * smooth(seg(f, .34, .62)) + rim * Math.exp(-(((f - .2) / .11) ** 2)); };

  S.steps = {
    init(el, st) {
      st.cv = el.querySelector('canvas');
      st.ctx = st.cv.getContext('2d');
      st.gold = sprite([[0, 'rgba(255,252,240,1)'], [.12, 'rgba(255,236,184,.62)'], [.36, 'rgba(255,206,128,.18)'], [1, 'rgba(255,180,100,0)']]);
      st.warm = sprite([[0, 'rgba(255,206,118,.95)'], [.3, 'rgba(255,190,98,.55)'], [.65, 'rgba(255,172,82,.16)'], [1, 'rgba(255,160,70,0)']]);
      st.ember = sprite([[0, 'rgba(255,150,52,.75)'], [.35, 'rgba(255,128,40,.34)'], [.7, 'rgba(255,110,30,.08)'], [1, 'rgba(255,100,20,0)']]);
      st.cloud = sprite([[0, 'rgba(255,255,255,.9)'], [.4, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);
      const r = rng(77);
      st.stones = Array.from({ length: 130 }, () => ({ x: -26 + r() * 44, z: 2 + r() * 62, s: .035 + .13 * r() ** 3, a: r() * 9, sh: Array.from({ length: 9 }, () => .75 + r() * .4) }));
      st.tufts = Array.from({ length: 20 }, () => ({ x: -24 + r() * 40, z: 5 + r() * 60, h: .22 + r() * .3, bl: Array.from({ length: 16 }, () => [(r() - .5) * 1.5, .5 + r() * .5, (r() - .5) * .5]) }));
      st.huts = Array.from({ length: 17 }, (_, i) => ({ x: 12 + i * 5.6 + r() * 3, z: 165 + r() * 45, w: 5 + r() * 5, h: 3 + r() * 3.2, d: r() }));
      st.clouds = Array.from({ length: 15 }, () => [r() * 1.3 - .15, .3 + r() * .62, .1 + r() * .2, .006 + r() * .012, .25 + r() * .6]);
      st.map = -1;
    },

    // everything that hangs on where the sun stands: made once per framing
    bake(st, tall) {
      const V = VIEW[+tall], aspect = tall ? .46 : 1.6, sx = (V.sun - .5) * aspect / V.f, l = Math.hypot(sx, 1);
      st.map = +tall; st.dir = [sx / l, 1 / l]; st.prints = {}; st.hills = null;
      // the sand: 4 m of wind ripples and grain as brightness against flat sand, tiling, with its smaller copies
      const N = 1024, hgt = new Float32Array(N * N), lev = new Uint8Array(N * N), amp = new Float32Array(N);
      const rnd = rng(5), n64 = Float32Array.from({ length: 4096 }, rnd);
      const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j), at = (a, b) => n64[(b & 63) * 64 + (a & 63)]; return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v); };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = i / N * TAU, v = j / N * TAU;
        const w = 1.5 * Math.sin(u + 2 * v + 1) + 1.1 * Math.sin(3 * u - 2 * v + 2) + .7 * Math.sin(5 * u + 3 * v + 4);
        const q = Math.sin(29 * v + 4 * u + w), am = .55 + .45 * Math.sin(2 * u + v + 3 + .8 * w);
        hgt[j * N + i] = .0024 * am * (q + .28 * Math.sin(2 * (29 * v + 4 * u + w) + 1)) + .003 * vn(i / 16, j / 16) + .0011 * vn(i / 4 + 9, j / 4);
      }
      const e = 2, ox = Math.round(st.dir[0] * e), oz = Math.round(st.dir[1] * e), len = Math.hypot(ox, oz) * 2 * 4 / N, M = N - 1;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const d = (hgt[((j + oz) & M) * N + ((i + ox) & M)] - hgt[((j - oz) & M) * N + ((i - ox) & M)]) / len;
        lev[j * N + i] = Math.min(255, Math.max(20, 128 * (1 - 1.5 * d) + (hash(i, j) - .5) * 26));
      }
      st.mips = [lev];
      for (let n = N / 2, a = lev; n >= 16; n /= 2) {
        const b = new Uint8Array(n * n);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = j * 2 * n * 2 + i * 2; b[j * n + i] = (a[o] + a[o + 1] + a[o + n * 2] + a[o + n * 2 + 1]) / 4; }
        st.mips.push(b); a = b;
      }
    },

    // a print as a square of ground seen from above: shadow and lit rim over whatever sand is under it
    print(st, k, child, head) {
      const key = k * 2 + child; if (st.prints[key]) return st.prints[key];
      const n = 176, cv = document.createElement('canvas'); cv.width = cv.height = n;
      const g = cv.getContext('2d'), id = g.createImageData(n, n), D = id.data, h = new Float32Array(n * n), side = k % 2 ? 1 : -1, ch = Math.cos(head), sh = Math.sin(head), px = TILE / n;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const x = (i - n / 2) * px, z = (n / 2 - j) * px, a = x * sh + z * ch, b = (x * ch - z * sh) * side;
        let v = footH(a, b, FOOT, child ? .0125 : .021, .0075) + (hash(i >> 1, j >> 1) - .5) * .0008 + .002 * (noise(i / 9 + k * 7, j / 9) - .5);
        if (child) v += footH(a + .035, b, FOOT * .6, .025, .0015);
        h[j * n + i] = v;
      }
      const dx = st.dir[0], dz = -st.dir[1], at = (x, y) => h[Math.min(n - 1, Math.max(0, y | 0)) * n + Math.min(n - 1, Math.max(0, x | 0))];
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const h0 = h[j * n + i], gd = (at(i + dx * 1.6 + .5, j + dz * 1.6 + .5) - at(i - dx * 1.6 + .5, j - dz * 1.6 + .5)) / (3.2 * px);
        let s = Math.max(0, 1 - 1.9 * gd), sd = 0;
        for (let q = 2; q < 26; q += 2) { const o = at(i + dx * q + .5, j + dz * q + .5) - h0 - q * px / COT; if (o > sd) sd = o; }
        s *= 1 - .85 * c01(sd / .004); s *= 1 - .22 * c01(-h0 / .03);
        const e = c01(4.2 * (1 - 2 * Math.max(Math.abs(i / n - .5), Math.abs(j / n - .5)))), o = (j * n + i) * 4;
        if (s < 1) { D[o] = 46; D[o + 1] = 24; D[o + 2] = 30; D[o + 3] = 255 * e * .8 * (1 - s); }
        else { D[o] = 255; D[o + 1] = 222; D[o + 2] = 164; D[o + 3] = 255 * e * Math.min(.85, .55 * (s - 1)); }
      }
      g.putImageData(id, 0, 0);
      return st.prints[key] = cv;
    },

    // the hills behind the valley, painted once per screen size: rock spurs lit from the sun's side, paler with distance
    paintHills(st, W, H, hy, sunX) {
      const q = Math.min(1, 1100 / W, 1700 / H), w = Math.ceil(W * q) + 24;
      st.hills = { W, H, q, L: [[.165, 5.2, .74, 11, [118, 92, 104], [226, 160, 122]], [.108, 8, .5, 41, [92, 68, 80], [226, 150, 104]], [.05, 5, .3, 73, [104, 70, 66], [236, 164, 108]]].map(([hh, f, fog, sd, dk, lt], li) => {
        const T = Math.ceil(H * q * hh * 1.25), cv = document.createElement('canvas'); cv.width = w; cv.height = T;
        const g = cv.getContext('2d'), id = g.createImageData(w, T), D = id.data, asp = W / H;
        for (let i = 0; i < w; i++) {
          const u = i / q / W * asp, su = i / q / W - sunX;
          let n = 0, am = .56, fr = f * .5;
          for (let o = 0; o < 6; o++) { n += am * (o < 2 ? noise(u * fr + sd, sd + o * 7) : 1 - Math.abs(2 * noise(u * fr + sd, sd + o * 7) - 1)); am *= .47; fr *= 2.1; }
          const top = T * (1 - c01(li === 2 ? .02 + .75 * n * n : .06 + .9 * n * (1 - .42 * Math.exp(-((su / .13) ** 2)))));
          for (let j = Math.max(0, Math.floor(top)); j < T; j++) {
            const t = (j - top) / Math.max(1, T - top), y = (j - top) / T * hh * 34, X = u * f * 2.6 + .55 * noise(u * 7 + sd, y * .7) + y * .22 * Math.sin(u * 6 + sd);
            const a = noise(X * 1.4 + sd, y + 3) + .5 * noise(X * 3.6, y * 2.4 + sd) + .28 * noise(X * 9, y * 7), b = noise(X * 1.4 + .16 + sd, y + 3) + .5 * noise(X * 3.6 + .3, y * 2.4 + sd) + .28 * noise(X * 9 + .5, y * 7);
            const lit = c01(.3 + (b - a) * Math.sign(su || 1) * 1.3 + .3 * Math.exp(-Math.max(0, j - top) / (T * .035)));
            const hz = [246, 184, 132], col = mixc(mixc(dk, lt, lit), hz, c01(fog * .55 + (li === 2 ? .35 : .5) * t * t)), o = (j * w + i) * 4;
            D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = 255 * c01(j + 1 - top);
          }
        }
        g.putImageData(id, 0, 0);
        return { cv, par: [2, 5, 12][li] };
      }) };
    },

    frame(p, t, el, st) {
      fit(st.cv);
      const c = st.ctx, W = st.cv.width, H = st.cv.height, W2 = W / 2, pp = Math.min(1.05, Math.max(-.05, p));
      const dpr = W / (st.cv.clientWidth || W), tall = W < H * .8, V = VIEW[+tall];
      if (st.map !== +tall) this.bake(st, tall);
      const F = H * V.f, hy = H * V.hy, [sP, cz, ch] = spline(WAY, pp);
      const line = (z) => V.slope * z, trackX = (z) => line(z) + (tall ? .1 : .26) * Math.sin(z * .42), head = (z) => Math.atan2(trackX(z + .3) - trackX(z - .3), .6);
      const cx = line(cz + 2.7) - V.off;
      const PJ = (x, y, z) => { const d = z - cz; return [W2 + (x - cx) * F / d, hy + (ch - y) * F / d, d]; };
      const day = smooth(seg(pp, -.05, .6)), [dx, dz] = st.dir, sunX = V.sun * W, sunY = hy - H * mix(tall ? .085 : .095, tall ? .15 : .185, smooth(seg(pp, -.05, 1.05)));
      const hor = mixc([214, 128, 92], [250, 190, 128], day);
      const near = .7;

      // ---- sky, thin cloud, the sun ----
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      let g = c.createLinearGradient(0, 0, 0, hy);
      g.addColorStop(0, rgb(mixc([20, 22, 48], [38, 52, 92], day))); g.addColorStop(.42, rgb(mixc([54, 44, 80], [92, 88, 122], day)));
      g.addColorStop(.75, rgb(mixc([136, 82, 92], [186, 134, 126], day))); g.addColorStop(1, rgb(hor));
      c.fillStyle = g; c.fillRect(0, 0, W, hy + 2);
      const span = Math.max(W, H * .7);
      g = c.createRadialGradient(sunX, sunY, 0, sunX, sunY, span * .75);
      g.addColorStop(0, `rgba(255,206,128,${.62 + .2 * day})`); g.addColorStop(.2, 'rgba(255,170,96,.38)'); g.addColorStop(.55, 'rgba(226,122,92,.12)'); g.addColorStop(1, 'rgba(200,100,100,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, hy + 2);
      st.clouds.forEach(([x, y, w, h, a]) => {
        const X = x * W + (t * .5 - pp * 26) * dpr, Y = y * hy, d = Math.hypot(X - sunX, Y - sunY) / span;
        c.globalAlpha = a * (.1 + .42 * Math.exp(-d * 2.6)); c.globalCompositeOperation = 'lighter';
        c.save(); c.translate(X, Y); c.rotate(-.05); c.scale(w * span, h * H * 1.6); c.drawImage(st.cloud, -.5, -.5, 1, 1); c.drawImage(st.cloud, -.1, -.9, .8, 1); c.restore();
      });
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; // a deeper sky behind the words, laid before the sun so it never dims the disc
      if (tall) { g = c.createLinearGradient(0, 0, 0, H * .46); g.addColorStop(0, 'rgba(16,14,34,.6)'); g.addColorStop(.6, 'rgba(16,14,34,.4)'); g.addColorStop(1, 'rgba(16,14,34,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * .46); }
      else { g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(16,14,34,.6)'); g.addColorStop(.5, 'rgba(16,14,34,.4)'); g.addColorStop(1, 'rgba(16,14,34,0)'); c.save(); c.translate(W * .84, H * .14); c.scale(W * .5, H * .4); c.fillStyle = g; c.fillRect(-2, -1, 4, 2); c.restore(); }
      const R = Math.min(H * .017, W * .032);
      c.globalAlpha = .9; c.drawImage(st.gold, sunX - R * 11, sunY - R * 11, R * 22, R * 22);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; g = c.createRadialGradient(sunX, sunY, 0, sunX, sunY, R * 3.4); // the disc, its edge lost in its own light
      g.addColorStop(0, 'rgba(255,253,246,1)'); g.addColorStop(.27, 'rgba(255,252,240,1)'); g.addColorStop(.34, 'rgba(255,244,212,.8)'); g.addColorStop(.6, 'rgba(255,230,170,.3)'); g.addColorStop(1, 'rgba(255,214,140,0)');
      c.fillStyle = g; c.fillRect(sunX - R * 4, sunY - R * 4, R * 8, R * 8);

      // ---- hills, and the first low houses of the town at their foot ----
      if (!st.hills || st.hills.W !== W || st.hills.H !== H) this.paintHills(st, W, H, hy, V.sun);
      const HL = st.hills;
      HL.L.forEach(({ cv, par }, i) => {
        c.drawImage(cv, (-12 - (cx + 6) * par * .12) * 1, hy - cv.height / HL.q + 1, cv.width / HL.q, cv.height / HL.q);
        if (i === 1) { g = c.createLinearGradient(0, hy - H * .07, 0, hy); g.addColorStop(0, rgb(hor, 0)); g.addColorStop(1, rgb(hor, .5)); c.fillStyle = g; c.fillRect(0, hy - H * .07, W, H * .07 + 1); }
      });
      st.huts.forEach((b) => {
        const k = F / b.z, x = W2 + (b.x * (tall ? .55 : 1) - cx * .25 - 4) * k, w = b.w * k, h = b.h * k, y = hy + 1;
        const f = mixc([92, 60, 58], hor, .34), l = mixc([232, 168, 112], hor, .3);
        c.fillStyle = rgb(f); c.fillRect(x, y - h, w, h);
        c.fillStyle = rgb(l); c.fillRect(x - w * .16, y - h, w * .16, h); c.fillRect(x - w * .16, y - h, w * 1.16, Math.max(1, h * .05));
        c.fillStyle = rgb([58, 36, 40], .6); c.fillRect(x + w * (.2 + .5 * b.d), y - h * .45, w * .13, h * .45);
      });

      // low drifts of sand break the line where the plain meets the hills
      [[.017, 3.1, 2, .74], [.01, 5.3, 5, .6]].forEach(([a, f, o, k]) => {
        const at = (x) => { const u = x / span + cx * .004; return hy + 2 - H * a * Math.max(0, .35 + .65 * Math.sin(u * f * 2.2 + o) + .25 * Math.sin(u * f * 5 + o * 2)); };
        c.beginPath(); c.moveTo(0, hy + 2); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, at(x)); c.lineTo(W + 12, hy + 2); c.closePath();
        const q = c.createLinearGradient(0, hy - H * a, 0, hy + 2); q.addColorStop(0, rgb(mixc([240, 176, 116], hor, k * .6))); q.addColorStop(.5, rgb(mixc([186, 120, 88], hor, k * .8))); q.addColorStop(1, rgb(hor)); c.fillStyle = q; c.fill();
      });

      // ---- the sand ----
      this.sand(st, c, W, H, hy, F, ch, cx, cz, day, hor);
      g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(255,216,152,${.5 + .16 * day})`); g.addColorStop(.35, 'rgba(255,196,122,.24)'); g.addColorStop(1, 'rgba(255,170,90,0)');
      c.save(); c.beginPath(); c.rect(0, hy, W, H - hy); c.clip(); c.translate(sunX, hy); c.scale(span * .5, H * .34); c.fillStyle = g; c.fillRect(-1, 0, 2, 1); c.restore();

      // a shape standing at (x, z), given as [u across, v up], thrown on the ground away from the sun
      const cast = (P, x, z, top, a, soft) => {
        const q = [];
        for (const [u, v] of P) { const X = x + u - dx * v * COT, Z = Math.max(cz + near, z - dz * v * COT); q.push(PJ(X, 0, Z)); }
        const b = PJ(x, 0, z), e = PJ(x - dx * top * COT, 0, Math.max(cz + near, z - dz * top * COT)), gr = c.createLinearGradient(b[0], b[1], e[0], e[1]);
        gr.addColorStop(0, `rgba(44,22,34,${a})`); gr.addColorStop(1, `rgba(44,22,34,${a * .35})`);
        c.fillStyle = gr; c.beginPath(); q.forEach((v, i) => { const n = q[(i + 1) % q.length]; if (!soft) i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]); else if (i) c.quadraticCurveTo(v[0], v[1], (v[0] + n[0]) / 2, (v[1] + n[1]) / 2); else c.moveTo(v[0], v[1]); }); c.closePath(); c.fill();
      };
      const shA = mix(.34, .56, day);

      // ---- stones and dry tufts ----
      const small = [];
      st.stones.forEach((s) => { const d = s.z - cz; if (d > 1.9 && Math.abs(s.x - trackX(s.z)) > .5) small.push([d, s, 0]); });
      st.tufts.forEach((s) => { const d = s.z - cz; if (d > 3.4 && Math.abs(s.x - trackX(s.z)) > 1.1) small.push([d, s, 1]); });
      small.sort((a, b) => b[0] - a[0]).forEach(([d, s, k]) => {
        const v = PJ(s.x, 0, s.z), u = F / d; if (v[0] < -80 * dpr || v[0] > W + 80 * dpr) return;
        const fk = c01(d / 95), fadeIn = c01((d - 1.9) / .5);
        if (!k) {
          const w = s.s * u; if (w < .7) return;
          c.globalAlpha = fadeIn; cast([[-s.s, 0], [-s.s * .8, s.s * .8], [0, s.s * 1.1], [s.s * .8, s.s * .8], [s.s, 0]], s.x, s.z, s.s * 1.1, shA);
          const blob = (ox, oy, m) => { c.beginPath(); s.sh.forEach((q, i) => { const a = i / 9 * TAU + s.a, X = v[0] + Math.cos(a) * w * q * m + ox, Y = v[1] - w * .36 - Math.sin(a) * w * .62 * q * m + oy; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); };
          blob(0, 0, 1); c.fillStyle = rgb(mixc([244, 188, 124], hor, fk)); c.fill();
          blob(w * .13, w * .12, .9); c.fillStyle = rgb(mixc([112, 76, 66], hor, fk)); c.fill();
        } else {
          c.globalAlpha = 1; cast([[-.07, 0], [-.3, .55], [-.42, .95], [0, 1], [.42, .95], [.3, .55], [.07, 0]].map(([u, v]) => [u * s.h, v * s.h]), s.x, s.z, s.h, shA * .7, 1);
          const sw = Math.sin(t * .9 + s.x) * .05;
          [[mixc([84, 64, 48], hor, fk), 0], [mixc([222, 172, 104], hor, fk), 1]].forEach(([col, o]) => {
            c.strokeStyle = rgb(col); c.lineWidth = Math.max(.7, .011 * u); c.beginPath();
            s.bl.forEach(([a, l, b], i) => { if (o && i % 3) return; const X = v[0] + a * .12 * s.h * u, L = s.h * l * u; c.moveTo(X, v[1]); c.quadraticCurveTo(X + a * .25 * L, v[1] - L * .6, X + (a * .75 + b * .3 + sw) * L, v[1] - L * .95); }); c.stroke();
          });
        }
        c.globalAlpha = 1;
      });

      // ---- the she-camel and her calf ----
      if (pp > .42) {
        const [xr, zr] = spline(V.camel, pp), X = cx + xr, Z = cz + zr, gone = -X / 1.35;
        [[X + 3.55, Z + .3, .52, .6, 1.7], [X, Z, 1, 1, 0]].forEach(([x, z, su, sv, ph]) => {
          const a = gone / su * 1.0 + ph, body = CAMEL.map(([u, v]) => [-u * su, v * sv + Math.sin(a * 2) * .015]);
          const legs = [[.88, 1.35, .9, 0, 0], [-1, 1.5, -1.12, 0, 1], [.76, 1.35, .8, Math.PI, 0], [-.9, 1.5, -1.02, Math.PI, 1]].map(([hx, hv, kx, o, hind]) => {
            const s = Math.sin(a + o + (hind ? -.5 : 0)), lift = Math.max(0, Math.cos(a + o + (hind ? -.5 : 0))) * .13, fx = hx + s * .34, k = kx + s * .17 + (hind ? -.03 : .05);
            return { far: o > 0, P: [[hx - .19, hv], [k - .075, .72 + lift], [fx - .06, .12 + lift], [fx - .1, lift], [fx + .14, lift], [fx + .055, .13 + lift], [k + .075, .72 + lift], [hx + .19, hv]].map(([u, v]) => [-u * su, v * sv]) };
          });
          const b = PJ(x, 0, z), k = F / b[2], fk = c01(b[2] / 95);
          if (b[0] < -4 * k || b[0] > W + 4 * k) return;
          cast(body, x, z, 2.6 * sv, shA * .8); legs.forEach((l) => cast(l.P, x, z, 2.6 * sv, shA * .8));
          const path = (P, ox = 0, oy = 0) => { const at = ([u, v]) => [b[0] + u * k + ox, b[1] - v * k + oy]; c.beginPath(); P.forEach((v, i) => { const A = at(v), B = at(P[(i + 1) % P.length]), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; i ? c.quadraticCurveTo(A[0], A[1], M[0], M[1]) : c.moveTo(M[0], M[1]); }); const A = at(P[0]), B = at(P[1]); c.quadraticCurveTo(A[0], A[1], (A[0] + B[0]) / 2, (A[1] + B[1]) / 2); c.closePath(); };
          const poly = (P) => { c.beginPath(); P.forEach(([u, v], i) => (i ? c.lineTo(b[0] + u * k, b[1] - v * k) : c.moveTo(b[0] + u * k, b[1] - v * k))); c.closePath(); };
          const dk = mixc([104, 62, 40], hor, fk * .6), lt = mixc([250, 194, 126], hor, fk * .6);
          legs.filter((l) => l.far).forEach((l) => { poly(l.P); c.fillStyle = rgb(mixc(dk, [40, 24, 28], .3)); c.fill(); });
          const rim = Math.max(1, .05 * k * sv);
          path(body, -rim * .8, -rim * .7); c.fillStyle = rgb(lt); c.fill();
          const gb = c.createLinearGradient(b[0], b[1] - 2.6 * sv * k, b[0], b[1] - 1 * sv * k); gb.addColorStop(0, rgb(mixc(dk, lt, .3))); gb.addColorStop(1, rgb(dk));
          path(body); c.fillStyle = gb; c.fill();
          legs.filter((l) => !l.far).forEach((l) => { poly(l.P); c.fillStyle = gb; c.fill(); });
          c.save(); path(body); c.clip(); // the light on the hump and flank, the shade under the belly and at the shoulder
          [[-.1, 2.25, .75, .42, lt, .55], [-.95, 1.8, .45, .35, lt, .3], [1.95, 2.3, .3, .5, lt, .35], [.1, 1.1, 1.5, .34, [48, 28, 30], .55], [1.2, 1.45, .3, .55, [48, 28, 30], .32], [-.55, 1.6, .22, .5, [48, 28, 30], .2]].forEach(([u, v, ru, rv, col, al]) => {
            c.save(); c.translate(b[0] - u * su * k, b[1] - v * sv * k); c.scale(ru * su * k, rv * sv * k); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, rgb(col, al)); q.addColorStop(1, rgb(col, 0)); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore();
          });
          c.restore();
          c.strokeStyle = rgb(dk); c.lineWidth = Math.max(1, .06 * k * sv); c.beginPath(); c.moveTo(b[0] + 1.27 * su * k, b[1] - 1.75 * sv * k); c.quadraticCurveTo(b[0] + 1.45 * su * k, b[1] - 1.5 * sv * k, b[0] + (1.38 + .05 * Math.sin(t * 2 + ph)) * su * k, b[1] - 1.05 * sv * k); c.stroke();
        });
      }

      // ---- the two of them: he carries the child until DOWN; then the child follows in his steps ----
      const sD = spline(WAY, DOWN)[0], lag = 2.8 * smooth(seg(pp, DOWN, .66)), sA = sP - lag, onFoot = smooth(seg(pp, DOWN, DOWN + .02));

      // ---- the prints ----
      const place = (k) => { const z = k * STEP, h = head(z), s = (k % 2 ? 1 : -1) * .13; return [trackX(z) + Math.cos(h) * s, z - Math.sin(h) * s, h]; };
      const warm = [];
      for (let k = Math.floor(sP / STEP); k * STEP > cz + 1.7; k--) {
        const [x, z, h] = place(k), v = PJ(x, 0, z), m = TILE * F / v[2]; if (v[0] < -m || v[0] > W + m) continue;
        const a = seg(sP - z, 0, .16), kid = z > sD - .1 ? seg(sA - z, 0, .16) : 0;
        c.setTransform(m, 0, (x - cx) * m / v[2], ch * m / v[2], v[0], v[1]);
        if (kid < 1) { c.globalAlpha = a * (1 - kid); c.drawImage(this.print(st, k, 0, h), -.5, -.5, 1, 1); }
        if (kid > 0) { c.globalAlpha = kid; c.drawImage(this.print(st, k, 1, h), -.5, -.5, 1, 1); }
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (kid > 0) { // the warmth of a small step
          const w = kid * Math.max(.1 * seg(sA - z, 9, 6), 1 - smooth(seg(sA - z, .3, 5.6))), r = .52 * F / v[2], sq = Math.max(.12, ch / v[2] * 1.3);
          warm.push([w, v[0] - r, v[1] - r * sq, r * 2, r * 2 * sq]);
        }
        c.globalAlpha = 1;
      }

      const robe = (h) => [[-.2, 0], [-.2, .2], [-.17, .5], [-.15, .74], [-.1, .83], [-.09, .9], [-.09, 1], [0, 1.03], [.09, 1], [.09, .9], [.1, .83], [.15, .74], [.17, .5], [.2, .2], [.2, 0]].map(([u, v]) => [u * h, v * h]);
      const xP = trackX(sP), xA = trackX(sA) + .5 * (1 - smooth(seg(pp, DOWN, .56))), hA = 1.08;
      cast(robe(1.75), xP, sP, 1.75, shA, 1);
      if (onFoot > 0) cast(robe(hA), xA, sA, hA, shA * onFoot * .8, 1);
      warm.forEach(([w, ...q]) => { // over the shadows, so it reads as light coming up out of the sand
        c.globalAlpha = .34 * w; c.drawImage(st.warm, ...q); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8 * w; c.drawImage(st.ember, ...q); c.globalCompositeOperation = 'source-over';
      });
      c.globalAlpha = 1;
      const P = PJ(xP, 0, sP), h = 1.75 * F / P[2], amb = .82, glow = .4;
      Holy.draw(c, { who: 'prophet', pose: 'walk', phase: sP / STEP / 2, x: P[0], y: P[1], h, t, amb, glow, seed: 2, arms: onFoot < 1 ? [[-.07, -.44], [.07, -.44]] : [] });
      if (onFoot < 1) Holy.draw(c, { who: 'ali', child: true, pose: 'sit', x: P[0] + h * .02, y: P[1] - h * .4, h: h * .5, t: 0, amb, glow, alpha: 1 - onFoot });
      if (onFoot > 0) { const A = PJ(xA, 0, sA); Holy.draw(c, { who: 'ali', child: true, pose: 'walk', phase: sA / STEP / 2 + .25, x: A[0], y: A[1], h: hA * F / A[2], t, amb, glow, alpha: onFoot }); }

      // ---- the frame: darker edges, a fine grain ----
      g = c.createRadialGradient(W * .45, H * .55, span * .34, W * .45, H * .55, span * .8);
      g.addColorStop(0, 'rgba(18,8,16,0)'); g.addColorStop(1, 'rgba(18,8,16,.52)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    },

    // the ground, row by row into a small buffer: ripples near, swells far, haze at the end of it
    sand(st, c, W, H, hy, F, ch, cx, cz, day, hor) {
      const gh = H - hy, q = Math.min(.8, Math.sqrt(3e5 / (W * gh))), BW = Math.ceil(W * q), BH = Math.ceil(gh * q);
      let B = st.buf;
      if (!B || B.cv.width !== BW || B.cv.height !== BH) {
        const cv = document.createElement('canvas'); cv.width = BW; cv.height = BH;
        const g = cv.getContext('2d'), img = g.createImageData(BW, BH); B = st.buf = { cv, g, img, px: new Uint32Array(img.data.buffer), lr: new Float32Array(512), lg: new Float32Array(512), lb: new Float32Array(512) };
      }
      const { px, lr, lg, lb } = B, Fq = F * q, sh = mixc([62, 40, 52], [84, 56, 58], day), lt = mixc([150, 96, 70], [206, 146, 94], day);
      for (let i = 0; i < 512; i++) { const s = i / 128; for (const [a, k] of [[lr, 0], [lg, 1], [lb, 2]]) a[i] = s < 1 ? sh[k] + (lt[k] - sh[k]) * s : lt[k] + (255 - lt[k]) * (1 - Math.exp(-(s - 1) * .85)) * [1, .82, .6][k]; }
      for (let j = 0; j < BH; j++) {
        const z = ch * Fq / (j + .5), wpp = z / Fq, Z = z + cz, x0 = cx + (.5 - BW / 2) * wpp;
        const lv = Math.min(5.99, Math.max(0, Math.log2(Math.sqrt(wpp * z / (j + .5)) * 256))), l0 = lv | 0, lf = lv - l0, l1 = l0 + 1;
        const A = st.mips[l0], C = st.mips[l1], n0 = 1024 >> l0, n1 = 1024 >> l1, r0 = (Math.floor(Z * 256 / (1 << l0)) & (n0 - 1)) * n0, r1 = (Math.floor(Z * 256 / (1 << l1)) & (n1 - 1)) * n1;
        const s0 = 256 / (1 << l0), s1 = 256 / (1 << l1), m0 = n0 - 1, m1 = n1 - 1, am = 1 / (1 + (z / 15) ** 2), f = .94 * (1 - Math.exp(-z / 62)), g1 = 1 - f, hr = hor[0] * f, hg = hor[1] * f, hb = hor[2] * f;
        // the swells of the ground: slow, taken every 16 pixels
        const sw = (x) => 1 + .3 * Math.sin(Z * .8 + 1.1 * Math.sin(x * .33 + Z * .1) + x * .22) * Math.sin(x * .17 + Z * .29 + 1) + .2 * Math.sin(x * .55 - Z * .47 + 2);
        let a = sw(x0);
        for (let i = 0, o = j * BW; i < BW; i += 16) {
          const b = sw(x0 + (i + 16) * wpp), e = Math.min(16, BW - i), da = (b - a) / 16; let s = a, x = x0 + i * wpp + 4096;
          for (let k = 0; k < e; k++, o++, s += da, x += wpp) {
            const v = A[r0 + ((x * s0) & m0)] * (1 - lf) + C[r1 + ((x * s1) & m1)] * lf, L = Math.max(0, Math.min(511, (128 + (v - 128) * am) * s)) | 0;
            px[o] = 0xff000000 | (lb[L] * g1 + hb) << 16 | (lg[L] * g1 + hg) << 8 | (lr[L] * g1 + hr);
          }
          a = b;
        }
      }
      B.g.putImageData(B.img, 0, 0);
      c.drawImage(B.cv, 0, hy, W, gh);
    },
  };
})();
