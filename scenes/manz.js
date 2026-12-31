// حديث المنزلة: the edge of Medina at dusk. The army goes out for Tabuk along the road, on foot and on camels with
// its torches and dust, and climbs the far hills until it is a string of lights; night comes, the lamps of the city
// are lit one by one, and Ali stands on a rise at its edge, the city behind him in his keeping.
// World in metres: x right (east), y up, z away from the camera (north), so the sunset is on the left. The camera
// never turns; a shift lens lowers the horizon until it lies under the table. Ali is drawn by scenes/holy.js; the
// marchers are faceless shapes and none of them is anyone in particular. The mosque is mud brick and palm trunks.
(() => {
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const tone = (x) => 255 * (1 - Math.exp(-1.15 * x));
  const keys = (K, p) => { // eased from key to key
    const n = K.length;
    if (p <= K[0][0]) return K[0].slice(1);
    if (p >= K[n - 1][0]) return K[n - 1].slice(1);
    let i = 0;
    while (p > K[i + 1][0]) i++;
    const u = smooth((p - K[i][0]) / (K[i + 1][0] - K[i][0]));
    return K[i].slice(1).map((v, j) => mix(v, K[i + 1][j + 1], u));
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
  // [p, the camera's z, its height, how far the lens has come down to the foot of the table]
  const CAM = [[-.05, -13, 11.5, 0], [.1, -10, 11, 0], [.2, -5, 10, 1], [.62, 0, 9, 1], [1.05, 1, 9, 1]];
  const SUN = [[-.05, .07], [.1, -.01], [.2, -.13], [.38, -.25], [.62, -.36], [1.05, -.38]]; // the sun's height
  const MARCH = [[-.05, .2], [.18, .4], [.42, .66], [.68, .84], [1.05, .97]]; // the head of the column, as a share of the road
  const ROAD = [[34, 84], [16, 66], [-4, 52], [-22, 52], [-35, 72], [-45, 108], [-63, 170], [-97, 260], [-150, 380], [-216, 520], [-318, 700], [-318, 850], [-440, 1000], [-440, 1150], [-575, 1310], [-590, 1420]];
  const ROBES = [[.42, .34, .26], [.58, .52, .43], [.26, .22, .23], [.36, .24, .18], [.5, .4, .28]];

  // the land and the town are built twice: for a wide frame, and squeezed sideways for a phone
  function build(tall) {
    const q = tall ? .41 : 1, r = rng(tall ? 77 : 41);
    const ali = tall ? { x: 2.1, y: 6, z: 15 } : { x: 6.3, y: 6.8, z: 17.5 };
    const mosque = tall ? { x: 10.6, z: 98, w: 15 } : { x: 23, z: 98, w: 23 };
    const hgt = (x, z) => {
      const X = x / q, knoll = ali.y * Math.exp(-((((x - ali.x) / 8.5) ** 2 + ((z - ali.z) / 7.5) ** 2) ** 1.5)) * (1 + .035 * Math.sin(x * 1.7 + z * .6) + .03 * Math.sin(z * 1.9 - x * .8) + .05 * Math.sin(x * .55 + 2)) + .22 * Math.sin(x * .31 + z * .17) * Math.sin(z * .23 - x * .09) * (1 - seg(z, 44, 60));
      if (z < 380) return knoll;
      const n = .56 + .2 * Math.sin(X * .0052 + 2.4) + .16 * Math.sin(X * .0113 + z * .0041) + .15 * Math.abs(Math.sin(X * .019 - z * .0053 + 1)) + .06 * Math.sin(X * .047 + z * .021) + .03 * Math.sin(X * .11 - z * .05);
      return knoll + (tall ? .58 : 1) * smooth(seg(z, 380, 1450)) * (118 - 38 * smooth(seg(X / z, -.2, .25))) * n + (tall ? .7 : 1) * smooth(seg(z, 1600, 2500)) * 130 * (.6 + .4 * Math.sin(X * .0021 + 1) + .14 * Math.sin(X * .0074));
    };
    // the road, smoothed, with its length
    const P = ROAD.map(([x, z], i) => [tall && i > 8 ? z * [-.17, -.185, -.075, -.165, -.045, -.14, -.1][i - 9] : x * q, z]), road = [];
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 12; k++) {
      const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], u = k / 12;
      const f = (j) => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3);
      road.push([f(0), f(1)]);
    }
    const cum = [0]; for (let i = 1; i < road.length; i++) cum.push(cum[i - 1] + Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]));
    const len = cum[cum.length - 1];
    const nearRoad = (x, z) => { let d = 1e9; for (const [a, b] of road) d = Math.min(d, Math.hypot(a - x, b - z)); return d; };
    // what of the road can be seen past the hills in front of it, from where the camera ends
    const seen = road.map(([x, z]) => { if (z < 400) return 1; const s = (hgt(x, z) + 3 - 9) / z; for (let k = .3; k < .99; k += .012) if ((hgt(x * k, z * k) - 9) / (z * k) > s) return 0; return 1; });
    // the land: bands from far to near, each a fan of points; per colour point: normal, own colour, the mosque's light, Ali's
    const NS = 84, NK = 144, ST = 2, NC = NK / ST + 1, R = tall ? .4 : 1.05;
    const pos = new Float32Array(NS * (NK + 1) * 2), zs = [], col = new Float32Array(NS * NC * 8);
    for (let i = 0; i < NS; i++) {
      const z = 2700 * (3.4 / 2700) ** (i / (NS - 1)); zs.push(z);
      for (let k = 0; k <= NK; k++) { const x = (k / NK * 2 - 1) * R * (z + 16); pos[(i * (NK + 1) + k) * 2] = x; pos[(i * (NK + 1) + k) * 2 + 1] = hgt(x, z); }
      for (let k = 0; k < NC; k++) {
        const x = (k * ST / NK * 2 - 1) * R * (z + 16), e = Math.max(.6, z * .012), dx = (hgt(x + e, z) - hgt(x - e, z)) / (2 * e), dz = (hgt(x, z + e) - hgt(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz);
        const pat = .5 + .5 * Math.sin(x * .13 + Math.sin(z * .09) * 2) * Math.sin(z * .11 + x * .04);
        let a = mixc([.5, .42, .33], [.4, .34, .27], pat);
        const field = smooth(seg(x / q / z, -.12, .06)) * seg(z, 70, 120) * (1 - seg(z, 330, 460)); a = mixc(a, [.24, .29, .17], .7 * field);
        if (z > 380) a = mixc(a, [.4, .33, .3], smooth(seg(z, 380, 700)));
        if (z < 700) a = mixc(a, [.72, .61, .47], .75 * (1 - smooth(seg(nearRoad(x, z), 2 + z * .004, 5 + z * .012))));
        col.set([-dx / l, 1 / l, -dz / l, a[0], a[1], a[2], Math.exp(-(((x - mosque.x) / (mosque.w * .75)) ** 2) - ((z - mosque.z + 8) / 13) ** 2), Math.exp(-(((x - ali.x) / 6) ** 2) - ((z - ali.z) / 5) ** 2)], (i * NC + k) * 8);
      }
    }
    // the town: flat-roofed houses, low walls round the groves, palms
    const boxes = [], palms = [], L0 = .07 * q, L1 = tall ? .3 : .72;
    const palm = (x, z, h) => palms.push({ x, z, h, ph: r() * 9, fr: Array.from({ length: 13 }, (_, k) => [k / 13 * TAU + r() * .3, .8 + r() * .35, r() * .4]) });
    for (let z = 68; z < 215;) {
      const dz = 8 + r() * 3;
      for (let x = L0 * z + r() * 5; x < L1 * z;) {
        const w = 6.5 + r() * 5, xc = x + w / 2, zc = z + dz / 2;
        x += w + (r() < .3 ? 2.4 : .3);
        if (nearRoad(xc, zc) < 7 || (Math.abs(xc - mosque.x) < mosque.w / 2 + w / 2 + 1.5 && zc < mosque.z + 9)) continue;
        if (r() < .24) { palm(xc, zc, 7 + r() * 4); if (r() < .5) palm(xc + 3, zc + 2, 6 + r() * 4); continue; }
        boxes.push({ x0: xc - w / 2, x1: xc + w / 2, z0: z, z1: z + dz - .6, h: 3.1 + r() * 1.2 + (r() < .22 ? 2.6 : 0), alb: [.62 + r() * .12, .5 + r() * .1, .37 + r() * .08], win: Array.from({ length: 1 + (r() * 2.4 | 0) }, () => [.12 + r() * .7, r(), r()]), door: .15 + r() * .6 });
      }
      z += dz + (r() < .4 ? 3 : 0);
    }
    for (let x = L0 * 60 + 3; x < L1 * 62; x += 5) { // the low wall at the town's edge
      if (nearRoad(x + 2.5, 60) < 6.5 || Math.abs(x + 2.5 - mosque.x) < mosque.w * .56) continue;
      boxes.push({ x0: x, x1: x + 5.02, z0: 59.6, z1: 60.4, h: 1.5 + .12 * Math.sin(x), alb: [.6, .49, .36], wall: 1 });
    }
    for (let i = 0; i < (tall ? 46 : 110); i++) { const z = 130 + r() * 230, x = (-.17 + r() * (tall ? .75 : .8)) * q * z; if (nearRoad(x, z) > 7) palm(x, z, 7 + r() * 5); } // the groves
    if (!tall) { palm(17.6, 35, 12.2); palm(20.4, 39, 10.6); palm(21.6, 36, 12.6); } // near ones, in the strip beside the table
    const scrub = Array.from({ length: tall ? 60 : 150 }, () => { const z = 21 + r() ** 1.4 * 70, x = (r() * 2 - 1) * (tall ? .3 : .62) * (z + 8); return { x, z, k: .16 + r() * .42, sh: r() < .55, ph: r() * 9 }; }).filter((v) => nearRoad(v.x, v.z) > 5 && v.z < 60); // stones and dry bushes
    // the column: files of men, a camel every few ranks, a torch every fourth man
    const N = 236, rk = rng(905);
    const men = Array.from({ length: N }, (_, i) => ({ s: i * 2.5 + rk() * 1.6, d: (rk() - .5) * 4.4, camel: i % 7 === 3, rider: rk() < .55, torch: i % 4 === 1, robe: rk() * 5 | 0, h: 1.62 + rk() * .2, ph: rk() * 9 }));
    return { q, ali, mosque, hgt, road, cum, len, seen, NS, NK, ST, NC, pos, zs, col, boxes, palms, scrub, men, TX: new Float32Array(NS * (NK + 1)), TY: new Float32Array(NS * (NK + 1)), TC: new Float32Array(NS * NC * 3) };
  }

  function robe(c, x, y, h, step) { // a man walking: a robe and a head, no face
    const w = h * .15, s = h * .115, top = y - h * .86, r = h * .078, k = step * h * .05;
    c.beginPath(); c.moveTo(x - w + k, y);
    c.quadraticCurveTo(x - w, y - h * .42, x - s, top); c.quadraticCurveTo(x, top - h * .06, x + s, top);
    c.quadraticCurveTo(x + w, y - h * .42, x + w + k, y); c.closePath();
    c.moveTo(x + r, top - r * .5); c.arc(x, top - r * .5, r, 0, TAU);
  }
  function camel(c, x, y, h, ph) { // a camel walking left; h = the height of its hump
    const X = (v) => x + v * h, Y = (v) => y - v * h;
    c.beginPath();
    c.moveTo(X(-.42), Y(.6)); c.bezierCurveTo(X(-.36), Y(.8), X(-.16), Y(.8), X(-.1), Y(.92)); // the back and the hump
    c.bezierCurveTo(X(-.03), Y(1.03), X(.06), Y(1.02), X(.12), Y(.88)); c.bezierCurveTo(X(.22), Y(.78), X(.38), Y(.78), X(.4), Y(.58));
    c.bezierCurveTo(X(.36), Y(.44), X(.1), Y(.42), X(-.12), Y(.44)); c.bezierCurveTo(X(-.24), Y(.45), X(-.36), Y(.44), X(-.46), Y(.5)); // the belly
    c.bezierCurveTo(X(-.6), Y(.5), X(-.68), Y(.62), X(-.68), Y(.86)); c.lineTo(X(-.86), Y(.86)); c.quadraticCurveTo(X(-.88), Y(.93), X(-.78), Y(.96)); // the neck and the head
    c.lineTo(X(-.64), Y(1)); c.bezierCurveTo(X(-.56), Y(.92), X(-.56), Y(.68), X(-.42), Y(.6)); c.closePath(); c.fill();
    c.lineWidth = h * .055; c.lineCap = 'round'; c.beginPath();
    [[-.32, 0], [-.24, Math.PI], [.26, Math.PI * .5], [.34, Math.PI * 1.5]].forEach(([lx, a]) => { const k = Math.sin(ph + a) * .09; c.moveTo(X(lx), Y(.5)); c.lineTo(X(lx + k * .5 + .015), Y(.26)); c.lineTo(X(lx + k), Y(.02)); });
    c.stroke();
  }

  S.manz = {
    init(el, st) {
      st.cv = el.querySelector('canvas');
      st.ctx = st.cv.getContext('2d');
      st.table = el.querySelector('.mz');
      st.dust = sprite([[0, 'rgba(214,160,118,.5)'], [.45, 'rgba(200,146,110,.22)'], [1, 'rgba(190,136,104,0)']]);
      st.bloom = sprite([[0, 'rgba(255,240,206,1)'], [.12, 'rgba(255,222,156,.42)'], [.35, 'rgba(243,200,112,.12)'], [.65, 'rgba(243,190,100,.03)'], [1, 'rgba(243,190,100,0)']], 256);
      st.lamp = sprite([[0, 'rgba(255,214,140,.95)'], [.3, 'rgba(255,170,80,.3)'], [1, 'rgba(255,150,60,0)']], 64);
      let sd = 0x51f15e; // the stars have a generator of their own: rng() in core.js falls on a lattice
      const rs = () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
      st.stars = Array.from({ length: 900 }, () => [rs() * 2 - 1, rs(), rs() ** 2.6, rs()]);
      st.worlds = [];
    },

    frame(p, t, el, st) {
      fit(st.cv);
      const c = st.ctx, W = st.cv.width, H = st.cv.height, W2 = W / 2, dpr = W / (st.cv.clientWidth || W);
      const pp = Math.min(1.05, Math.max(-.05, p)), tall = W < H * .8;
      const w = st.worlds[+tall] = st.worlds[+tall] || build(tall), A = w.ali;
      // the table's box: the horizon comes to rest at its foot, whatever the language and the window
      const tb = st.table, box = { x: (tb.offsetLeft + tb.offsetWidth / 2) * dpr, y: (tb.offsetTop + tb.offsetHeight / 2) * dpr, w: tb.offsetWidth / 2 * dpr, h: tb.offsetHeight / 2 * dpr };
      const foot = (box.y + box.h) / H;
      let [cz, ch, down] = keys(CAM, pp);
      const F = Math.min(H * 1.5, W * 2.3), hy = mix(tall ? .56 : .565, Math.min(.8, Math.max(tall ? .7 : .75, foot + (tall ? .07 : -.015))), down) * H;
      ch = Math.min(ch, A.y + ((tall ? .915 : .935) * H - hy) * (A.z - cz) / F); // Ali's ground stays in the frame, above the site's buttons
      const PJ = (x, y, z) => { const k = F / Math.max(1.2, z - cz); return [W2 + x * k, hy + (ch - y) * k, k]; };
      const poly = (pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };

      // ---- the hour ----
      const [se] = keys(SUN, pp), sl = Math.hypot(.62, .78, se), sun = [-.62 / sl, se / sl, .78 / sl];
      const day = smooth(seg(se, -.16, .2)), sunK = smooth(seg(se, -.03, .07)), night = 1 - smooth(seg(se, -.3, -.05));
      const tw = Math.exp(-(((se - .01) / .12) ** 2)); // the glow of dusk
      const amb = [mix(.135, .5, day) + .06 * tw, mix(.175, .5, day) + .03 * tw, mix(.3, .6, day) + .03 * tw];
      const mosqueK = .35 + .65 * smooth(seg(pp, .02, .3)), lampsK = smooth(seg(pp, -.02, .64)), keep = smooth(seg(pp, .58, .68));
      const lit = (a, nx, ny, nz) => { const s = Math.max(0, nx * sun[0] + ny * (sun[1] + .12) + nz * sun[2]) * sunK * 1.5 + .16 * tw * Math.max(0, -nx), k = .62 + .38 * ny; return [tone(a[0] * (amb[0] * k + 1.2 * s)), tone(a[1] * (amb[1] * k + .66 * s)), tone(a[2] * (amb[2] * k + .34 * s))]; };
      const fogC = mixc([19, 25, 48], [150, 98, 96], Math.min(1, tw * .9 + .3 * day));
      const fogOf = (d) => c01(1 - Math.exp(-Math.max(0, d - 60) / 1050)) * .86;
      const fg = (col, d) => mixc(col, fogC, fogOf(d));

      // ---- sky ----
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      const g = c.createLinearGradient(0, 0, 0, hy);
      g.addColorStop(0, rgb(mixc([4, 7, 18], [22, 32, 70], tw))); g.addColorStop(.55, rgb(mixc([8, 13, 31], [66, 60, 104], tw))); g.addColorStop(1, rgb(mixc([20, 27, 54], [176, 112, 104], tw)));
      c.fillStyle = g; c.fillRect(0, 0, W, hy + 2);
      const gx = W2 - .46 * w.q * F, glow = Math.max(tw, .2 * (1 - seg(pp, .2, .75)));
      [[W * .95, '255,140,76', .62], [W * .42, '255,214,140', .62]].forEach(([R, col, a]) => { const q = c.createRadialGradient(gx, hy, 0, gx, hy, tall ? R * 1.3 : R); q.addColorStop(0, `rgba(${col},${(a * glow).toFixed(3)})`); q.addColorStop(.45, `rgba(${col},${(a * .3 * glow).toFixed(3)})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(0, 0, W, hy + 2); });
      if (night > .01) {
        c.fillStyle = '#eee9dc';
        for (const [a, b, mg, ph] of st.stars) {
          // no star stands among the words: it would read as a dot of a letter
          const x = W2 + (a + pp * .03) * W * .56, y = b * hy, inT = Math.max(Math.abs(x - box.x) / (box.w * 1.04), Math.abs(y - box.y) / (box.h * 1.1));
          if (inT < 1) continue;
          const sz = (.7 + 1.7 * mg) * dpr; c.globalAlpha = night * (.25 + .7 * mg) * (.78 + .22 * Math.sin(t * (1 + ph * 2) + ph * 60)) * c01((inT - 1) * 12) * c01((hy - y) / (H * .16)); c.fillRect(x, y, sz, sz);
        }
        c.globalAlpha = 1;
      }

      // ---- the land ----
      const { NS, NK, NC, pos, col, TX, TY, TC } = w;
      for (let i = 0; i < NS; i++) {
        const d = w.zs[i] - cz, k = F / Math.max(1.2, d), fo = fogOf(d);
        for (let j = 0, o = i * (NK + 1); j <= NK; j++, o++) { TX[o] = W2 + pos[o * 2] * k; TY[o] = hy + (ch - pos[o * 2 + 1]) * k; }
        for (let j = 0; j < NC; j++) {
          const o = (i * NC + j) * 8, u = (i * NC + j) * 3, nx = col[o], ny = col[o + 1], nz = col[o + 2], s = Math.max(0, nx * sun[0] + ny * (sun[1] + .12) + nz * sun[2]) * sunK * 1.5 + .5 * tw * Math.max(0, -nx), kk = (.62 + .38 * ny) * (1 - .6 * Math.max(0, nx) + .35 * Math.max(0, -nx)), wm = col[o + 6] * mosqueK * .62 + col[o + 7] * (.16 + .3 * keep);
          TC[u] = mix(tone(col[o + 3] * (amb[0] * kk + 1.2 * s + wm)), fogC[0], fo); TC[u + 1] = mix(tone(col[o + 4] * (amb[1] * kk + .66 * s + wm * .66)), fogC[1], fo); TC[u + 2] = mix(tone(col[o + 5] * (amb[2] * kk + .34 * s + wm * .32)), fogC[2], fo);
        }
      }
      terrainRaster(st, c, W, H, NS, NK, w.ST, TX, TY, TC, .16);

      // ---- shadows of the houses, long to the right while the sun is on the hills ----
      if (sunK > .02) {
        const ly = Math.max(.16, sun[1] + .1), ox = sun[0] / ly, oz = sun[2] / ly; c.beginPath();
        w.boxes.forEach((b) => { const cs = [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]], q = hull(cs.concat(cs.map(([x, z]) => [x - ox * b.h * .8, z - oz * b.h * .8]))); q.forEach(([x, z], i) => { const v = PJ(x, 0, Math.max(z, cz + 20)); i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1]); }); c.closePath(); });
        c.fillStyle = `rgba(28,20,34,${(.42 * sunK).toFixed(3)})`; c.fill();
      }

      // ---- everything that stands, far to near ----
      const items = [], lights = [];
      w.boxes.forEach((b) => items.push([b.z0, () => house(b)]));
      w.palms.forEach((b) => items.push([b.z, () => palm(b)]));
      w.scrub.forEach((b) => items.push([b.z, () => scrub(b)]));
      items.push([w.mosque.z, mosque], [A.z, ali]);
      const [headS] = keys(MARCH, pp), dustK = mix(.14, 1, Math.max(day, tw)), torchK = mix(.45, 1, smooth(seg(pp, -.05, .2)));
      let ri = w.road.length - 1;
      w.men.forEach((man, i) => {
        const s = headS * w.len - man.s; if (s < 0) return;
        while (ri > 1 && w.cum[ri - 1] > s) ri--;
        const a = w.road[ri - 1], b = w.road[ri], L = w.cum[ri] - w.cum[ri - 1], k = c01((s - w.cum[ri - 1]) / L);
        const x = mix(a[0], b[0], k) - (b[1] - a[1]) / L * man.d, z = mix(a[1], b[1], k) + (b[0] - a[0]) / L * man.d;
        const al = c01(s / 14) * mix(w.seen[ri - 1], w.seen[ri], k); if (al < .02) return;
        items.push([z, () => march(man, x, z, s, al, i)]);
      });
      items.sort((a, b) => b[0] - a[0]).forEach((it) => it[1]());

      function house(b) {
        const d = b.z0 - cz, P0 = PJ(b.x0, 0, b.z0), P1 = PJ(b.x1, b.h, b.z0); if (P0[0] > W + 9 || P1[0] < -9) return;
        const warm = Math.exp(-Math.abs((b.x0 + b.x1) / 2 - w.mosque.x) / 20 - Math.abs(b.z0 - w.mosque.z) / 26) * mosqueK * .26 + .2 * lampsK * (1 - day), add = (v) => [v[0] + 120 * warm, v[1] + 72 * warm, v[2] + 28 * warm];
        const q0 = PJ(b.x0, 0, b.z1), q1 = PJ(b.x1, b.h, b.z1);
        if (b.x0 > 0) { poly([[P0[0], P0[1]], [q0[0], q0[1]], [q0[0], q1[1]], [P0[0], P1[1]]]); c.fillStyle = rgb(fg(lit(b.alb, -1, 0, 0), d)); c.fill(); }
        if (ch > b.h) { poly([[P0[0], P1[1]], [P1[0], P1[1]], [q1[0], q1[1]], [q0[0], q1[1]]]); c.fillStyle = rgb(fg(add(lit(b.alb, 0, 1, 0)), d)); c.fill(); }
        const fh = P0[1] - P1[1], fw = P1[0] - P0[0], fr = add(lit(b.alb.map((v) => v * .74), 0, 0, -1)), gg = c.createLinearGradient(0, P1[1], 0, P0[1]);
        gg.addColorStop(0, rgb(fg(fr, d))); gg.addColorStop(1, rgb(fg(fr.map((v) => v * .66), d))); c.fillStyle = gg; c.fillRect(P0[0], P1[1], fw + .6, fh);
        c.fillStyle = rgb(fg(lit(b.alb, 0, 1, 0), d).map((v) => v * 1.16)); c.fillRect(P0[0], P1[1], fw, Math.max(1, fh * .035)); // the lip of the roof
        if (b.wall) return;
        const k = P0[2]; c.fillStyle = rgb(fg([14, 11, 14], d)); c.fillRect(P0[0] + b.door * fw, P0[1] - 2 * k, 1.05 * k, 2 * k);
        b.win.forEach(([u, on, fl]) => {
          const x = P0[0] + u * fw, y = P1[1] + fh * (.26 + .14 * fl), ww = .72 * k, wh = .85 * k, o = c01((lampsK * 1.12 - on) * 7) * (.86 + .14 * Math.sin(t * (2 + fl * 3) + fl * 40));
          c.fillStyle = rgb(mixc(fg([14, 11, 14], d), [255, 196, 112], o)); c.fillRect(x, y, ww, wh);
          if (o > .02) lights.push([x + ww / 2, y + wh / 2, Math.max(4 * dpr, 1.7 * k), .5 * o]);
        });
      }

      function mosque() { // a portico on palm trunks, roofed with fronds, its lamps lit; a mud-brick wall on each side
        const M = w.mosque, x0 = M.x - M.w / 2, x1 = M.x + M.w / 2, hh = 3.9, d = M.z - cz, a = PJ(x0, 0, M.z), b = PJ(x1, hh, M.z), k = a[2], alb = [.68, .55, .4];
        const r0 = PJ(x0, hh, M.z + 7), r1 = PJ(x1, hh, M.z + 7), I = mosqueK * (.95 + .05 * Math.sin(t * 5.1)), n = tall ? 5 : 8;
        const bk = c.createLinearGradient(0, b[1], 0, a[1]);
        bk.addColorStop(0, rgb([52 * I + 14, 29 * I + 12, 14 * I + 14])); bk.addColorStop(.5, rgb([104 * I + 12, 60 * I + 10, 28 * I + 12])); bk.addColorStop(1, rgb([74 * I + 12, 43 * I + 10, 21 * I + 12]));
        c.fillStyle = bk; c.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]);
        for (let i = 0; i < n; i++) { // the trunks of the back row, small against the lit wall
          const v = PJ(mix(x0, x1, (i + .5) / n), 0, M.z + 4); c.fillStyle = 'rgba(70,38,18,.75)'; c.fillRect(v[0] - .16 * v[2], b[1], .32 * v[2], v[1] - b[1]);
        }
        for (let i = tall ? 0 : 1; i < n; i += 2) { // the hanging lamps
          const v = PJ(mix(x0, x1, (i + .5) / n), 2.55, M.z + 1.4); c.strokeStyle = 'rgba(30,18,10,.8)'; c.lineWidth = Math.max(1, .04 * k); c.beginPath(); c.moveTo(v[0], b[1]); c.lineTo(v[0], v[1]); c.stroke();
          c.fillStyle = '#fff0c4'; c.beginPath(); c.arc(v[0], v[1], Math.max(1.4 * dpr, .15 * k), 0, TAU); c.fill(); lights.push([v[0], v[1] + .5 * k, 3.1 * k, .72 * I]);
        }
        for (let i = 0; i <= n; i++) { const v = mix(a[0], b[0], i / n); c.fillStyle = rgb(fg([26, 18, 15], d)); c.fillRect(v - .24 * k, b[1], .48 * k, a[1] - b[1]); c.fillStyle = `rgba(255,186,104,${(.3 * I).toFixed(3)})`; c.fillRect(v + (i < n / 2 ? .14 : -.24) * k, b[1], .1 * k, a[1] - b[1]); }
        poly([[a[0] - .6 * k, b[1]], [b[0] + .6 * k, b[1]], [r1[0], r1[1]], [r0[0], r0[1]]]); c.fillStyle = rgb(fg(lit([.42, .39, .25], 0, 1, 0), d)); c.fill();
        c.fillStyle = rgb(fg(lit([.44, .37, .24], 0, .3, -.8), d)); c.fillRect(a[0] - .6 * k, b[1] - .1 * k, b[0] - a[0] + 1.2 * k, .42 * k);
        c.strokeStyle = 'rgba(20,16,12,.7)'; c.lineWidth = Math.max(1, .06 * k); c.beginPath(); // the ragged fronds of the eave
        for (let i = 0; i < M.w * 3; i++) { const x = a[0] - .5 * k + i / (M.w * 3) * (b[0] - a[0] + k); c.moveTo(x, b[1] + .2 * k); c.lineTo(x + ((i * 7) % 5 - 2) * .06 * k, b[1] + (.42 + (i * 13 % 7) * .05) * k); }
        c.stroke();
        [[x0 - 2.6, x0], [x1, x1 + 2.6]].forEach(([u0, u1]) => { const u = PJ(u0, 4.2, M.z - .3), v = PJ(u1, 0, M.z - .3); c.fillStyle = rgb(fg(lit(alb, 0, .1, -1), d)); c.fillRect(u[0], u[1], v[0] - u[0], v[1] - u[1]); });
      }

      function scrub(b) {
        const v = PJ(b.x, w.hgt(b.x, b.z), b.z), k = v[2] * b.k, d = b.z - cz; if (v[0] < -40 || v[0] > W + 40 || v[1] > H + 40) return;
        if (b.sh) { c.strokeStyle = rgb(fg(lit([.3, .29, .19], -.3, .5, -.5), d)); c.lineWidth = Math.max(1, .09 * k); c.beginPath(); for (let i = 0; i < 9; i++) { const a = -Math.PI * (.08 + .84 * i / 8), l = k * (.75 + .3 * Math.sin(i * 2.3 + b.ph)); c.moveTo(v[0], v[1]); c.quadraticCurveTo(v[0] + Math.cos(a) * l * .4, v[1] + Math.sin(a) * l * .8, v[0] + Math.cos(a) * l * 1.2, v[1] + Math.sin(a) * l * .8); } c.stroke(); return; }
        c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, l = k * .62 * (.82 + .24 * Math.sin(i * 2.7 + b.ph)); c.lineTo(v[0] + Math.cos(a) * l * 1.3, v[1] - k * .2 + Math.sin(a) * l * .7); } c.closePath();
        const q = c.createLinearGradient(v[0] - k, v[1] - k * .6, v[0] + k * .7, v[1] + k * .2); q.addColorStop(0, rgb(fg(lit([.62, .52, .42], -.7, .6, -.3), d))); q.addColorStop(1, rgb(fg(lit([.24, .19, .16], .5, .1, -.6), d))); c.fillStyle = q; c.fill();
      }

      function palm(b) {
        const v = PJ(b.x, 0, b.z), s = v[2], d = b.z - cz; if (v[0] < -5 * s || v[0] > W + 5 * s) return;
        const tx = v[0] + Math.sin(b.ph) * .07 * b.h * s, ty = v[1] - b.h * s, nr = Math.exp(-Math.hypot(b.x - w.mosque.x, b.z - w.mosque.z) / 16) * mosqueK;
        c.strokeStyle = rgb(fg(lit([.3, .24, .18], -.5, .3, -.5), d)); c.lineCap = 'round'; c.lineWidth = Math.max(1, .34 * s); c.beginPath(); c.moveTo(v[0], v[1]); c.quadraticCurveTo(v[0], (v[1] + ty) / 2, tx, ty); c.stroke();
        c.fillStyle = rgb(mixc(fg(lit([.2, .25, .14], -.4, .6, -.4), d), [120, 86, 36], .4 * nr));
        c.beginPath();
        b.fr.forEach(([a, l, dr]) => { // a frond: a thin leaf that arches out and hangs
          const ca = Math.cos(a) + .02 * Math.sin(t * .8 + b.ph + a), L = 3.1 * l * s, ex = tx + ca * L, ey = ty - Math.sin(a) * .54 * L + (.45 + dr) * L * Math.abs(ca) + .25 * L, mx = tx + ca * L * .55, my = ty - .42 * L - Math.sin(a) * .3 * L;
          c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, ex, ey); c.quadraticCurveTo(mx, my + (s < 16 * dpr ? .3 : .12) * L, tx, ty);
        });
        c.fill();
        if (s < 16 * dpr) return;
        c.strokeStyle = c.fillStyle; c.lineWidth = Math.max(1, .045 * s); c.beginPath(); // near ones: the leaflets along each frond
        b.fr.forEach(([a, l, dr]) => {
          const ca = Math.cos(a) + .02 * Math.sin(t * .8 + b.ph + a), L = 3.1 * l * s, ex = ca * L, ey = -Math.sin(a) * .54 * L + (.45 + dr) * L * Math.abs(ca) + .25 * L, mx = ca * L * .55, my = -.42 * L - Math.sin(a) * .3 * L;
          for (let u = .16; u < 1; u += .045) { const x = tx + 2 * u * (1 - u) * mx + u * u * ex, y = ty + 2 * u * (1 - u) * my + u * u * ey, gx = (1 - 2 * u) * mx + u * ex, gy = (1 - 2 * u) * my + u * ey, gl = Math.hypot(gx, gy) || 1, q = L * .27 * Math.sin(Math.PI * (.16 + .8 * u)); c.moveTo(x, y); c.lineTo(x + gx / gl * q * .8, y + gy / gl * q * .8 + q * .6); c.moveTo(x, y); c.lineTo(x + gx / gl * q * .95 + gy / gl * q * .3 * Math.sign(ca), y + gy / gl * q * .95 - Math.abs(gx) / gl * q * .3); }
        });
        c.stroke();
      }

      function march(man, x, z, s, al, i) {
        const y = w.hgt(x, z), v = PJ(x, y, z), k = v[2], d = z - cz, css = k / dpr; if (v[0] < -3 * k || v[0] > W + 3 * k) return;
        if (down > 0) al *= 1 - down * c01((1 - Math.max((Math.abs(v[0] - box.x) - box.w) / (12 * dpr), (Math.abs(v[1] - 2 * k - box.y) - box.h) / (10 * dpr)))); // no light of theirs behind a word of the table
        if (al < .02) return;
        if (i % 3 === 0) { // the dust they raise
          const R = Math.max(3.4, 40 / css) * k * (tall ? .6 : 1) * (css > 8 ? 1 : .4); c.globalAlpha = al * dustK * .34 * (.8 + .2 * Math.sin(i * 3.1)); c.drawImage(st.dust, v[0] - R + .8 * k, v[1] - R * .62 - .5 * k, R * 2, R * 1.1); c.globalAlpha = 1;
        }
        if (css > 2) {
          c.globalAlpha = al; c.fillStyle = c.strokeStyle = rgb(fg(lit(ROBES[man.robe].map((q) => q * .62), -.5, .4, -.6), d));
          if (man.camel) {
            camel(c, v[0], v[1], 2.15 * k, s * 1.3 + man.ph);
            if (man.rider) { robe(c, v[0], v[1] - 1.55 * k, 1.35 * k, 0); c.fillStyle = rgb(fg(lit([.4, .3, .22], -.5, .4, -.6), d)); c.fill(); }
            else { c.fillStyle = rgb(fg(lit([.44, .24, .16], -.4, .5, -.6), d)); c.beginPath(); c.ellipse(v[0] - .02 * k, v[1] - 1.62 * k, .62 * k, .46 * k, 0, 0, TAU); c.fill(); }
          } else { robe(c, v[0], v[1], man.h * k, Math.sin(s * 2.4 + man.ph)); c.fill(); }
          c.globalAlpha = 1;
        }
        if (!man.torch) return;
        const fl = .84 + .16 * Math.sin(t * (6 + man.ph) + man.ph * 7), ty = v[1] - (man.camel ? 2.7 : 2.25) * k, tx = v[0] - .3 * k;
        if (css > 5) { c.globalAlpha = al; c.strokeStyle = 'rgba(30,20,14,.9)'; c.lineWidth = Math.max(1, .06 * k); c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + .1 * k, ty + 1.1 * k); c.stroke(); c.fillStyle = '#ffd287'; c.beginPath(); c.ellipse(tx, ty - .1 * k, .11 * k, .27 * k * fl, 0, 0, TAU); c.fill(); }
        else { const q = 1.5 * dpr; c.globalAlpha = al * torchK; c.fillStyle = '#ffd58e'; c.fillRect(tx - q / 2, ty - q / 2, q, q); }
        c.globalAlpha = 1;
        lights.push([tx, ty, Math.max((tall ? 4 : 5.5) * dpr, 2.5 * k), .72 * al * torchK * fl]);
      }

      function ali() {
        const v = PJ(Math.min(A.x, (tall ? .4 : .24) * W / F * (A.z - cz)), A.y, A.z), h = 1.8 * v[2], R = h * mix(1.3, 1.9, keep);
        flush(); // the lights behind him are laid before he is, so they do not wash over him
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = .2 + .34 * keep; c.drawImage(st.bloom, v[0] - R, v[1] - h * .84 - R, R * 2, R * 2);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        c.fillStyle = 'rgba(0,0,0,.34)'; c.beginPath(); c.ellipse(v[0] + h * .06, v[1], h * .26, h * .035, 0, 0, TAU); c.fill();
        Holy.draw(c, { who: 'ali', x: v[0], y: v[1], h, pose: 'stand', t, amb: mix(.36, .8, Math.max(day, tw * .8)) });
      }
      function flush() { c.globalCompositeOperation = 'lighter'; lights.forEach(([x, y, R, a]) => { c.globalAlpha = c01(a); c.drawImage(st.lamp, x - R, y - R, R * 2, R * 2); }); lights.length = 0; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      flush();

      // ---- the frame: a calm dark behind the words, darker edges, a fine grain ----
      const inK = 1 - seg(pp, .14, .19), tK = smooth(seg(pp, .13, .21));
      const shade = (x, y, rx, ry, a, hold) => { if (a < .01) return; c.save(); c.translate(x, y); c.scale(rx, ry); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(5,8,20,${a.toFixed(3)})`); q.addColorStop(hold, `rgba(5,8,20,${(a * .86).toFixed(3)})`); q.addColorStop(1, 'rgba(5,8,20,0)'); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); };
      shade(W * (tall ? .6 : .84), H * .22, W * (tall ? .95 : .5), H * .4, .55 * inK, .3);
      shade(box.x, box.y, box.w * (tall ? 1.7 : 1.3), box.h * (tall ? 1.3 : 1.36), .66 * tK, .62);
      const vg = c.createRadialGradient(W2, H * .6, Math.max(W, H) * .4, W2, H * .6, Math.max(W, H) * .85);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.32)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    },
  };
})();
