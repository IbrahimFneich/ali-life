// قاضياً في اليمن: one flight due south through one world. Medina at first light, the Prophet's sleeve to Ali's
// chest; from that touch the morning runs out over the land, and the camera rises and follows it across the desert
// into the mountains; then a court on a ledge in the green highlands, Ali seated and two men before him.
// World in metres: x to the right (west), y up, z ahead (south); the sun stands low on the left. The distance is
// drawn in, not surveyed. The land is a height map baked once and cast in columns every frame, so ridges hide what is
// behind them; its terraces are cut while casting. The two men are faceless robed shapes.
(() => {
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const tone = (x) => 255 * (1 - Math.exp(-1.25 * x));
  const spline = (K, p) => {
    const n = K.length;
    if (p <= K[0][0]) return K[0].slice(1);
    if (p >= K[n - 1][0]) return K[n - 1].slice(1);
    let i = 0;
    while (p > K[i + 1][0]) i++;
    const h = K[i + 1][0] - K[i][0], u = (p - K[i][0]) / h, A = K[Math.max(0, i - 1)], B = K[i], C = K[i + 1], D = K[Math.min(n - 1, i + 2)];
    return B.slice(1).map((_, j) => { // monotone cubic: it never dips below a key, so the camera never goes under the ground
      j++;
      const d = (C[j] - B[j]) / h, d0 = A === B ? 0 : (B[j] - A[j]) / (B[0] - A[0]), d1 = C === D ? 0 : (D[j] - C[j]) / (D[0] - C[0]);
      const m0 = d0 * d <= 0 ? 0 : 2 * d0 * d / (d0 + d), m1 = d1 * d <= 0 ? 0 : 2 * d1 * d / (d1 + d);
      const u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * B[j] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * C[j] + (u3 - u2) * h * m1;
    });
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

  const SUN = [-.7, .5, .51];                    // towards the sun
  const ZP = 8.5, ZC = 2480, HC = 268;           // the pair in Medina; the court in Yemen and its height
  const TS = 7;                                  // a terrace step
  // camera: [p, x, z, height, screen row of the horizon, focal]; on a phone x is scaled down so the subject is centred
  const CAM = [
    [-.05, 2.2, -1.6, 2.5, .5, 1], [0, 2.2, -1.5, 2.5, .5, 1], [.2, 2, .4, 2.3, .5, 1], [.3, 1.9, .8, 2.3, .5, 1],
    [.36, 1.4, -9, 7.4, .24, 1], [.42, 0, 24, 58, .28, 1], [.5, 0, 700, 210, .27, 1], [.58, 0, 1700, 410, .26, 1],
    [.64, 1, 2345, 334, .22, 1], [.69, 2.2, 2432, 286, .32, 1], [.75, 2.5, 2460, 274.2, .42, 1], [.84, 2.5, 2464, 273, .44, 1], [1.05, 2.3, 2466, 272.6, .44, 1.03],
  ].map((k) => { k[3] = Math.log(k[3]); return k; });
  const FRONT = [[.24, 6], [.3, 16], [.36, 90], [.42, 520], [.5, 1700], [.58, 3000], [.66, 6500]]; // how far south the light has come

  // ---------- the land ----------
  const NX = 512, NZ = 1152, CELL = 4, Z0 = -150, PER = NX * CELL, CH = 6; // it repeats every PER metres in x
  let land = null;
  const hash = (i, j, s) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const noise = (x, z, L, s) => {
    const n = PER / L, u = x / L, v = z / L, i = Math.floor(u), j = Math.floor(v), a = smooth(u - i), b = smooth(v - j), i0 = ((i % n) + n) % n, i1 = (i0 + 1) % n;
    return mix(mix(hash(i0, j, s), hash(i1, j, s), a), mix(hash(i0, j + 1, s), hash(i1, j + 1, s), a), b);
  };
  function bake() {
    const H = new Float32Array(NX * NZ), T = new Uint8ClampedArray(NX * NZ * CH), sh = new Float32Array(NX * NZ);
    for (let j = 0; j < NZ; j++) {
      const z = Z0 + j * CELL;
      const base = 262 * smooth(seg(z, 1250, 2300)) - 190 * smooth(seg(z, 2478, 2680)) + 150 * smooth(seg(z, 3000, 4200));
      const amp = 60 * smooth(seg(z, 300, 800)) + 330 * smooth(seg(z, 1250, 2200)) - 130 * smooth(seg(z, 2350, 2650)) + 60 * smooth(seg(z, 3300, 4100)), far = smooth(seg(z, 3000, 3900)), wd = mix(480, 700, seg(z, 2300, 2600));
      for (let i = 0; i < NX; i++) {
        const x = (i - NX / 2) * CELL, wx = x + 90 * (noise(x, z, 256, 9) - .5);
        const side = mix(.1 + .9 * smooth(c01((Math.abs(x) - 30) / wd)), 1, far);
        const n1 = 1 - Math.abs(2 * noise(wx, z, 512, 1) - 1), n2 = 1 - Math.abs(2 * noise(wx, z, 256, 2) - 1), n3 = 1 - Math.abs(2 * noise(x, z, 128, 3) - 1);
        const east = 1 - .62 * Math.exp(-(((x + 380) / 330) ** 2)) * smooth(seg(z, 2200, 2450)) * (1 - smooth(seg(z, 3000, 3500)));
        const R = .5 * n1 * n1 + .34 * n2 * n2 + .14 * n3 + .08 * noise(x, z, 64, 4) + .05 * noise(x, z, 32, 5);
        const h = base + amp * side * east * R * 1.15 + 2.5 * noise(x, z, 128, 6) * seg(z, 60, 260) + 9 * noise(x, z, 256, 7) * seg(z, 200, 500)
          + 20 * (1 - Math.abs(2 * noise(x + 40 * noise(x, z, 128, 17), z, 128, 14) - 1)) ** 2 * seg(z, 420, 620) * (1 - seg(z, 1500, 2100));
        const w = Math.exp(-(((x / 38) ** 2 + ((z - ZC + 4) / (z < ZC - 4 ? 88 : 17)) ** 2) ** 2)); // the ledge the court stands on, long to the north: the camera comes in low over it
        H[j * NX + i] = mix(h, HC - .15, c01(w * 1.25));
      }
    }
    // sun and shadow: the shadow's height is carried away from the sun one column at a time, more than once round the repeat
    const dz = -SUN[2] / SUN[0], drop = CELL * Math.hypot(1, dz) * SUN[1] / Math.hypot(SUN[0], SUN[2]), jz = Math.floor(dz), fz = dz - jz;
    sh.set(H);
    for (let q = 1; q < NX * 1.6; q++) {
      const i = q & (NX - 1), pr = (q - 1) & (NX - 1);
      for (let j = 0; j < NZ; j++) {
        const a = Math.min(NZ - 1, j + jz), b = Math.min(NZ - 1, a + 1), v = mix(sh[a * NX + pr], sh[b * NX + pr], fz) - drop, o = j * NX + i;
        if (v > sh[o]) sh[o] = v;
      }
    }
    const at = (i, j) => H[Math.min(NZ - 1, Math.max(0, j)) * NX + (i & (NX - 1))];
    for (let j = 0; j < NZ; j++) {
      const z = Z0 + j * CELL, south = smooth(seg(z, 1450, 2000));
      for (let i = 0; i < NX; i++) {
        const o = j * NX + i, h = H[o], x = (i - NX / 2) * CELL;
        const gx = (at(i + 1, j) - at(i - 1, j)) / (2 * CELL), gz = (at(i, j + 1) - at(i, j - 1)) / (2 * CELL), l = 1 / Math.hypot(gx, 1, gz);
        const nl = Math.max(0, (-gx * SUN[0] + SUN[1] - gz * SUN[2]) * l), clear = 1 - c01((sh[o] - h) / 7);
        const cav = (at(i + 7, j) + at(i - 7, j) + at(i, j + 7) + at(i, j - 7)) / 4 - h;
        const steep = 1 - l, nz = noise(x, z, 64, 11), n2 = noise(x, z, 16, 12);
        const ledge = Math.exp(-(((x / 90) ** 2 + ((z - 2462) / 56) ** 2) ** 2)); // the plain ground round the court
        const green = south * smooth(c01(1.25 - steep * 2.1 + (nz - .5) * .9)) * (1 - .75 * smooth(seg(h, 330, 470))) * (1 - .3 * ledge);
        const rock = c01(steep * 3.2 + seg(h, 60, 260) * .55 + (nz - .5) * .4), k = .86 + .28 * n2 * mix(.35, 1, south) + .34 * south * (noise(x, z, 8, 16) - .5);
        let col = mixc(mixc([.74, .58, .4], [.62, .47, .33], nz), [.47, .38, .32], rock);
        col = mixc(col, [.4, .36, .32], .85 * south);
        col = mixc(col, mixc([.27, .36, .15], [.38, .42, .2], nz).map((v) => v * (1 - .4 * ledge)), green);
        T.set([nl * clear, Math.min(1, Math.max(.55, .86 - cav * .007)) * (.72 + .28 * l), col[0] * k, col[1] * k, col[2] * k, green].map((v) => v * 255), o * CH);
      }
    }
    const peak = Float32Array.from({ length: NZ }, (_, j) => { let v = 0; for (let i = 0; i < NX; i++) v = Math.max(v, H[j * NX + i]); return v; }); // the highest point of each row
    // the highest point of every block of 8 by 8 cells and the blocks either side: a ray can jump a block it cannot see
    const tall = new Float32Array(64 * 144);
    for (let j = 0; j < 144; j++) for (let i = 0; i < 64; i++) { let v = 0; for (let b = 0; b <= 8; b++) for (let a = -8; a <= 16; a++) v = Math.max(v, at(i * 8 + a, j * 8 + b)); tall[j * 64 + i] = v; }
    return { H, T, tall, peak, vary: new Float32Array(1024).map((_, i) => hash(i, 3, 77)) };
  }
  const heightAt = (x, z) => {
    const u = x / CELL + NX / 2, v = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / CELL)), i = Math.floor(u), j = v | 0, a = u - i, b = v - j, M = NX - 1, H = land.H;
    return mix(mix(H[j * NX + (i & M)], H[j * NX + (i + 1 & M)], a), mix(H[j * NX + NX + (i & M)], H[j * NX + NX + (i + 1 & M)], a), b);
  };

  // Cast the land into a small buffer, one screen column at a time from near to far, and lay it over the sky.
  const VH = new Float64Array(32), VF = new Float64Array(32), VT = new Float64Array(32), VV = new Float64Array(32);
  function cast(st, c, v) {
    const q = Math.min(1, Math.sqrt(v.budget / (v.W * v.H))), BW = Math.ceil(v.W * q * .92), BH = Math.ceil(v.H * q), qy = BH / v.H;
    const bufs = st.ras = st.ras || {}; let R = bufs[v.budget];
    if (!R || R.BW !== BW || R.BH !== BH) { // stored on its side: a screen column is a row of the buffer
      const cv = document.createElement('canvas'); cv.width = BH; cv.height = BW;
      const g = cv.getContext('2d'), img = g.createImageData(BH, BW);
      R = bufs[v.budget] = { BW, BH, cv, g, img, px: new Uint32Array(img.data.buffer) };
    }
    const px = R.px, F = v.F * qy, hy = v.hy * qy, H = land.H, T = land.T, VA = land.vary, M = NX - 1, cy = v.cy, P = st.rows = st.rows || new Float64Array(15 * 3000), SK = st.sink = st.sink || new Float64Array(3000), TOP = st.top = st.top || new Float64Array(3000), LAST = st.last = st.last || new Int32Array(3000), BIG = land.tall;
    px.fill(0);
    const zn = Math.max(2.5, v.from, Math.min(60, (cy - heightAt(v.cx, v.cz + 12)) * F / Math.max(20, BH - hy) * .8));
    let n = 0;
    for (let z = zn; z < 2700; z += Math.max(.2, z * (z < 260 ? v.grain : v.distant)), n += 15) { // one row of the land per step, finer than a screen row
      const wz = v.cz + z, g = Math.min(NZ - 1.001, Math.max(0, (wz - Z0) / CELL)), j = g | 0, L = v.front(wz), f = 1 - Math.exp(-Math.max(0, z - 60) / v.air), D = 1 - L;
      P[n] = z; P[n + 1] = j * NX; P[n + 2] = g - j; P[n + 3] = F / z; P[n + 4] = L; P[n + 5] = f;
      for (let i = 0; i < 3; i++) { P[n + 6 + i] = v.amb0[i] * D + v.amb1[i] * L; P[n + 9 + i] = (v.fog0[i] * D + v.fog1[i] * L) * f; }
      P[n + 12] = (1 - seg(z, 600, 1500)) * seg(TS * F / z, 2.5, 6) * mix(v.steps, 1, smooth(seg(z, 90, 330))); // the steps soften under the camera, and far off where one is only a few pixels high
      P[n + 13] = smooth(seg(wz, 2540, 2680)) * L; P[n + 14] = v.wash(wz); SK[n / 15] = v.sink * (Math.max(0, z - 400) / 1000) ** 2;
    }
    for (let o = n - 15, y = 1e9; o >= 0; o -= 15) { const j = P[o + 1] / NX; y = Math.min(y, hy + (cy - Math.max(land.peak[j], land.peak[j + 1]) - 1 + SK[o / 15]) * P[o + 3]); TOP[o / 15] = y; const e = o + 15 < n && P[o + 16] / NX >> 3 === j >> 3 ? LAST[o / 15 + 1] : o; LAST[o / 15] = e; } // how high anything from here on can reach
    const [sr, sg, sb] = v.sun, [mr, mg, mb] = v.mistC;
    for (let bx = 0; bx < BW; bx++) {
      const u = ((bx + .5) / BW - .5) * v.W / v.F, row = bx * BH, hz = v.haze((bx + .5) / BW), hr = hz * 58, hg = hz * 40, hb = hz * 14;
      let yb = Math.min(BH, v.floor * qy), has = false, hp = 0, qp = 0, last = -99, po = 0, wait = -1, wy = 1e9, force = -1, lr = 0, lg = 0, ll = 0, er = 0, eg = 0, el = 0; // yb: how high the land stands so far; p: the row before; e: the colour at the edge
      for (let o = 0; o < n; o += 15) {
        const z = P[o], sc = P[o + 3];
        if (TOP[o / 15] >= yb) break; // nothing farther stands higher than this
        const gx = (v.cx + u * z) / CELL + NX / 2, ix = Math.floor(gx), fx = gx - ix, fz = P[o + 2];
        const a = P[o + 1] + (ix & M), b = P[o + 1] + (ix + 1 & M);
        const w11 = fx * fz, w01 = fz - w11, w10 = fx - w11, w00 = 1 - fx - w01;
        const h = H[a] * w00 + H[b] * w10 + H[a + NX] * w01 + H[b + NX] * w11, sk = SK[o / 15], qh = h / TS, fresh = !o || hp < 0, h0 = fresh ? h : hp, q0 = fresh ? qh : qp, ys = hy + (cy - h + sk) * sc;
        if (ys < yb && yb - ys < (z > 700 ? 3.2 : v.rise) && o !== force && has && o < n - 15) { if (ys < wy) { wait = o; wy = ys; } continue; } // it rose by about a pixel: wait for more before shading
        if (wait >= 0 && ys >= yb && o !== force) { o = force = wait; o -= 15; wait = -1; wy = 1e9; continue; } // it falls away again: that was a crest, so go back and paint it
        wait = -1; wy = 1e9;
        hp = h; qp = qh;
        const from = po; po = o;
        if (ys >= yb) { // hidden: if the whole block is, go on to its last row
          const e = LAST[o / 15];
          if (e > o + 45) { const d = cy - BIG[(P[o + 1] / NX >> 3) * 64 + (ix >> 3 & 63)]; if (hy + (d + sk) * (d + sk > 0 ? P[e + 3] : sc) >= yb) { o = e - 15; last = -99; hp = -1; } }
          continue;
        }
        const A = a * CH, B = b * CH, C = A + NX * CH, D = B + NX * CH;
        const tw = P[o + 12] * Math.min(1, (T[A + 5] * w00 + T[B + 5] * w10 + T[C + 5] * w01 + T[D + 5] * w11) * .0086);
        const s = (T[A] * w00 + T[B] * w10 + T[C] * w01 + T[D] * w11) * P[o + 4] / 255, ao = (T[A + 1] * w00 + T[B + 1] * w10 + T[C + 1] * w01 + T[D + 1] * w11) / 255;
        const wa = P[o + 14], hf = P[o + 5] * (.6 + .4 * P[o + 4]);
        let ar = P[o + 9] + hr * hf, ag = P[o + 10] + hg * hf, al = P[o + 11] + hb * hf, f1 = 1 - P[o + 5]; // a: the air in front of the land
        if (P[o + 13] > 0 && h < v.mist + 38) { // mist lying in the valley
          let k = (v.mist + 22 * Math.sin(gx * .045 + z * .004) + 16 * Math.sin(gx * .13 - z * .011) - h) / 62; k = k < 0 ? 0 : k > 1 ? 1 : k; k = k * k * (3 - 2 * k) * P[o + 13] * .66;
          ar += (mr + hr - ar) * k; ag += (mg + hg - ag) * k; al += (mb + hb - al) * k; f1 *= 1 - k;
        }
        const r = (T[A + 2] * w00 + T[B + 2] * w10 + T[C + 2] * w01 + T[D + 2] * w11) * (P[o + 6] * ao + sr * s + wa) * f1;
        const g = (T[A + 3] * w00 + T[B + 3] * w10 + T[C + 3] * w01 + T[D + 3] * w11) * (P[o + 7] * ao + sg * s + wa * .8) * f1;
        const l = (T[A + 4] * w00 + T[B + 4] * w10 + T[C + 4] * w01 + T[D + 4] * w11) * (P[o + 8] * ao + sb * s + wa * .5) * f1;
        if (last !== from || !o) { lr = r; lg = g; ll = l; } // the row before was hidden: no colour to run on from
        last = o;
        // the terraces: a lit lip, a flat tread, a stone riser. Every edge between this row and the one before is solved
        // where the ray meets it, so it runs smoothly from one column to the next instead of jumping from row to row.
        let m = 0; const dq = qh - q0;
        if (tw > .02 && dq < 2.6 && dq > -2.6) {
          const gc = gx / 9 + .6 * Math.sin(gx * .02 + (v.cz + z) * .017), gi = Math.floor(gc), gf = smooth(c01((gc - gi - .35) / .3)), vk = tw * Math.min(1, .35 + z / 500); // which field, and how far into the next
          const up = dq >= 0; let k = Math.floor(q0), i = q0 - k < .13 ? 0 : q0 - k < .72 ? 1 : 2;
          for (;;) { // i: the part we stand in, 0 lip, 1 tread, 2 riser
            const e = up ? k + (i === 0 ? .13 : i === 1 ? .72 : 1) : k + (i === 0 ? 0 : i === 1 ? .13 : .72), end = up ? e >= qh : e <= qh, qe = end ? qh : e;
            const fe = qe - k, he = (fe <= .72 ? k : k + (fe - .72) / .28) * TS, t = end || !dq ? 1 : (qe - q0) / dq, hs = h0 + (h - h0) * t;
            VF[m] = t; VH[m] = hs + (he - hs) * tw; VT[m] = 1 + tw * (i === 2 ? -.42 : i === 0 ? .3 : -.05);
            const c0 = VA[(k * 57 + gi) & 1023]; VV[m++] = (c0 + (VA[(k * 57 + gi + 1) & 1023] - c0) * gf - .5) * vk;
            if (end || m > 30) break;
            if (up) { if (++i > 2) { i = 0; k++; } } else if (--i < 0) { i = 2; k--; }
          }
        } else { VF[0] = 1; VH[0] = h; VT[0] = 1 - .1 * tw; VV[0] = 0; m = 1; }
        const isc = 1 / P[(fresh ? o : from) + 3], dsc = 1 / sc - isc;
        let cr = lr, cg = lg, cl = ll;
        for (let i = 0; i < m; i++) {
          const t = VF[i], y = hy + (cy - VH[i] + sk) / (isc + dsc * t), nr = lr + (r - lr) * t, ng = lg + (g - lg) * t, nl = ll + (l - ll) * t;
          if (y < yb) {
            const tk = VT[i], va = VV[i], kr = tk * (1 + va * .5), kg = tk * (1 + va * .4), kl = tk * (1 - va * .3);
            let r0 = cr * kr + ar, g0 = cg * kg + ag, l0 = cl * kl + al, r1 = nr * kr + ar, g1 = ng * kg + ag, l1 = nl * kl + al;
            if (r0 > 254) r0 = 254; if (g0 > 254) g0 = 254; if (l0 > 254) l0 = 254; if (r1 > 254) r1 = 254; if (g1 > 254) g1 = 254; if (l1 > 254) l1 = 254;
            const top = y < 0 ? 0 : y, i0 = Math.ceil(top), i1 = Math.ceil(yb);
            if (i1 === i0 && has) { // inside one pixel: its share of the colour there
              const w = yb - top; er += (r1 - er) * w; eg += (g1 - eg) * w; el += (l1 - el) * w;
            } else {
              let end = i1;
              if (has) { end--; const k = yb - end; px[row + end] = 0xff000000 | ((l0 * k + el * (1 - k)) << 16) | ((g0 * k + eg * (1 - k)) << 8) | (r0 * k + er * (1 - k)); } // the edge pixel is shared with the nearer land
              const inv = 1 / Math.max(.5, yb - y), dr = (r1 - r0) * inv, dg = (g1 - g0) * inv, dl = (l1 - l0) * inv;
              for (let yy = i0; yy < end; yy++) { const k = Math.max(0, yb - yy - .5), dt = BAYER[(yy & 3) * 4 + (bx & 3)]; px[row + yy] = 0xff000000 | ((l0 + dl * k + dt) << 16) | ((g0 + dg * k + dt) << 8) | (r0 + dr * k + dt); }
              er = r1; eg = g1; el = l1;
            }
            if (i0 > 0) px[row + i0 - 1] = ((i0 - top) * 255) << 24 | (el << 16) | (eg << 8) | er; // the skyline covers part of its pixel
            yb = top; has = true;
          }
          cr = nr; cg = ng; cl = nl;
        }
        lr = r; lg = g; ll = l;
        if (yb <= 0) break;
      }
    }
    R.g.putImageData(R.img, 0, 0);
    c.setTransform(0, v.H / BH, v.W / BW, 0, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(R.cv, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
  }

  // a date palm, painted once: the trunk and a crown of fronds, their left side catching the light
  function palmSprite(seed) {
    const cv = document.createElement('canvas'); cv.width = 260; cv.height = 360;
    const c = cv.getContext('2d'), r = rng(seed), bend = (r() - .5) * 26, X = 130 + bend, Y = 120;
    for (let k = 0; k < 40; k++) { const u = k / 40, x = 130 + bend * u * u, y = 356 - u * 236; c.fillStyle = k % 2 ? '#3d2f25' : '#554233'; c.fillRect(x - 6 + u * 1.5, y - 6, 12 - u * 3, 7); c.fillStyle = 'rgba(255,214,160,.22)'; c.fillRect(x - 6 + u * 1.5, y - 6, 2.5, 7); }
    for (let k = 0; k < 30; k++) {
      const a = -Math.PI * 1.24 + (k * .618 % 1) * Math.PI * 1.48, L = 74 + r() * 30, ex = X + Math.cos(a) * L, ey = Y + Math.sin(a) * L * .72 + L * .34, mx = X + Math.cos(a) * L * .55, my = Y + Math.sin(a) * L * .95 - 8;
      const lt = (Math.cos(a) < 0 ? 1 : .55) * k / 30;
      c.strokeStyle = rgb([mix(34, 92, lt), mix(46, 104, lt), mix(30, 52, lt)]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      c.lineWidth = 1.1; c.beginPath();
      for (let q = .14; q < 1; q += .045) {
        const x = (1 - q) ** 2 * X + 2 * q * (1 - q) * mx + q * q * ex, y = (1 - q) ** 2 * Y + 2 * q * (1 - q) * my + q * q * ey, l = 22 * Math.sin(Math.PI * Math.min(1, q * .8 + .2)) + 4, dx = Math.cos(a);
        c.moveTo(x, y); c.lineTo(x + dx * l * .5 - 5, y + l); c.moveTo(x, y); c.lineTo(x + dx * l * .7 + 4, y + l * .75);
      }
      c.stroke();
    }
    return cv;
  }

  S.yemen = {
    init(el, st) {
      st.cv = el.querySelector('canvas'); st.ctx = st.cv.getContext('2d');
      st.soft = sprite([[0, 'rgba(255,255,255,1)'], [.22, 'rgba(255,255,255,.5)'], [.55, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']]);
      st.bloom = sprite([[0, 'rgba(255,246,220,1)'], [.09, 'rgba(255,228,164,.52)'], [.28, 'rgba(243,200,112,.13)'], [.6, 'rgba(243,190,100,.03)'], [1, 'rgba(243,190,100,0)']], 256);
      (window.requestIdleCallback || setTimeout)(() => { land = land || bake(); }); // about a fifth of a second: before the scroll gets here, not during it
      st.palm = [3, 8, 21].map(palmSprite);
      st.palmDawn = st.palm.map((q) => { const cv = document.createElement('canvas'); cv.width = q.width; cv.height = q.height; const g = cv.getContext('2d'); g.drawImage(q, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(44,40,66,.62)'; g.fillRect(0, 0, cv.width, cv.height); return cv; });
      const r = rng(71);
      // Medina: low mud-brick houses either side of a lane, palm groves past them
      st.town = [];
      for (let k = 0; k < 9; k++) [-1, 1].forEach((sd) => { for (let j = 0; j < 4; j++) { if (r() < .2) continue; const w = 6 + r() * 5, x = sd * (11 + j * 14 + r() * 5 + (k < 2 ? 3 : 0)), z = 24 + k * 15 + r() * 6; st.town.push({ x0: x - w / 2, x1: x + w / 2, z0: z, z1: z + 6 + r() * 4, y: 0, h: 3 + r() * 1.6 + (r() < .2 ? 2.4 : 0), alb: [.68 + r() * .1, .5 + r() * .06, .36 + r() * .05], k: r() }); } });
      st.trees = Array.from({ length: 78 }, (_, i) => { // sixteen among the houses, the rest in groves outside the town
        if (i < 16) return { x: (i % 2 ? 1 : -1) * (9 + r() * 40), z: 26 + r() * 60, h: 7.5 + r() * 5, s: i % 3 };
        const [gx, gz] = [[-62, 200], [58, 185], [-120, 280], [112, 262], [22, 330]][i % 5]; return { x: gx + (r() + r() - 1) * 34, z: gz + (r() + r() - 1) * 30, h: 8 + r() * 5, s: i % 3 };
      });
    },

    frame(p, t, el, st) {
      fit(st.cv);
      land = land || bake();
      const c = st.ctx, W = st.cv.width, H = st.cv.height, dpr = W / (st.cv.clientWidth || W), W2 = W / 2, m = Math.min(W, H), pp = Math.min(1.05, Math.max(-.05, p)), tall = W < H * .8;
      if (!st.vil) { // the tower villages: on crests and spurs of the green slopes, away from the court's own ledge
        const r = rng(19), v = []; let tries = 0;
        while (v.length < 15 && tries++ < 3000) {
          const z = 2640 + r() * 1150, x = (r() - .5) * z * .55 * (.4 + (z - 2460) / 1500), h = heightAt(x, z);
          const crest = h - (heightAt(x + 45, z) + heightAt(x - 45, z) + heightAt(x, z - 45)) / 3;
          if (crest < 5 || h < 175 || v.some((q) => Math.hypot(q[0] - x, q[1] - z) < 120)) continue;
          v.push([x, z]);
        }
        st.vil = v.flatMap(([x, z]) => Array.from({ length: 4 + r() * 5 | 0 }, () => { const w = 9 + r() * 4, a = x + (r() - .5) * 62, b = z + (r() - .5) * 34; return { x0: a - w / 2, x1: a + w / 2, z0: b, z1: b + w, y: heightAt(a, b) - 2, h: 17 + r() * 15, alb: [.74 + r() * .12, .56 + r() * .08, .4 + r() * .06], k: r(), far: 1 }; }));
      }
      let [cx, cz, cy, ys, kf] = spline(CAM, pp); cy = Math.exp(cy);
      if (tall) cx *= .12;
      const F = Math.min(H * 1.5, W * 2.3) * kf, hy = ys * H;
      const PJ = (x, y, z) => { const zc = z - cz; return [W2 + (x - cx) * F / zc, hy + (cy - y) * F / zc, zc]; };
      const poly = (P) => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); };
      const flat = (P, y) => { // a polygon lying at height y, cut at the near plane, then projected
        const out = [];
        P.forEach((A, i) => { const B = P[(i + 1) % P.length], za = A[1] - cz - 1.5, zb = B[1] - cz - 1.5; if (za >= 0) out.push(PJ(A[0], y, A[1])); if ((za >= 0) !== (zb >= 0)) { const k = za / (za - zb); out.push(PJ(mix(A[0], B[0], k), y, mix(A[1], B[1], k))); } });
        return out;
      };

      // ---- the light: it starts at the touch and runs south; before it the land is still blue ----
      const near = smooth(seg(pp, .1, .19)), touch = smooth(seg(pp, .17, .235)), zf = pp < .24 ? -1e4 : spline(FRONT, pp)[0], wid = 6 + .5 * Math.max(0, zf);
      const front = (z) => (pp < .24 ? 0 : smooth(c01((zf - z) / wid + .5)) * smooth(seg(pp, .24, .34)));
      const wash = (z) => (zf < 0 || pp > .7 ? 0 : .62 * Math.exp(-(((z - zf) / (wid * .55)) ** 2)) * seg(pp, .25, .33) * (1 - seg(pp, .6, .7)));
      const day = smooth(seg(pp, .3, .68)), AMB0 = [.62, .56, .62], AMB1 = [.52, .54, .62], SUNC = [mix(1.5, 1.95, day), mix(1.2, 1.56, day), mix(.86, 1.02, day)];
      const lit = (alb, nl, z, k = 1) => { const L = front(z), a = mixc(AMB0, AMB1, L), w = wash(z); return [0, 1, 2].map((i) => tone(alb[i] * k * (a[i] + SUNC[i] * nl * L + w * [1, .8, .5][i]))); };
      const FOG0 = [138, 124, 140], FOG1 = [166, 188, 214], air = mix(700, 2500, day);
      const fg = (col, z) => mixc(col, mixc(FOG0, FOG1, front(z)), 1 - Math.exp(-Math.max(0, z - cz - 60) / air));
      const sx = W2 + (tall ? -.2 : -.47) * F, sy = hy - F * mix(-.02, .13, day); // where the sun shows

      // ---- sky ----
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      let g = c.createLinearGradient(0, Math.min(0, hy - H * .5), 0, hy);
      g.addColorStop(0, rgb(mixc([28, 38, 76], [62, 108, 160], day))); g.addColorStop(.55, rgb(mixc([78, 80, 122], [140, 170, 196], day))); g.addColorStop(.86, rgb(mixc([164, 126, 132], [214, 200, 184], day))); g.addColorStop(1, rgb(mixc([206, 156, 132], [232, 208, 176], day)));
      c.fillStyle = g; c.fillRect(0, 0, W, hy + H * .3);
      g = c.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * .8);
      g.addColorStop(0, `rgba(255,214,140,${mix(.75, .8, day)})`); g.addColorStop(.25, 'rgba(255,186,120,.41)'); g.addColorStop(1, 'rgba(255,170,120,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, hy + H * .3);
      const rc = rng(5);
      for (let i = 0; i < 13; i++) { // long thin clouds, warm towards the sun
        const a = rc() * 1.9 - .95, e = .07 + rc() * .3, w = F * (.12 + rc() * .3), x = W2 + a * F, y = hy - e * F, hh = w * (.05 + rc() * .05), k = c01(1 - Math.abs(x - sx) / W);
        c.globalAlpha = (.08 + .26 * k) * (1 - e) * (.5 + .5 * day); c.drawImage(st.soft, x - w, y - hh, w * 2, hh * 2);
      }
      c.globalAlpha = 1;
      if (day > .15) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = day; const R = m * .5; c.drawImage(st.bloom, sx - R, sy - R, R * 2, R * 2); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(sx, sy, m * .021, 0, TAU); c.fill(); c.globalAlpha = 1; }

      // ---- the land ----
      const haze = (u) => Math.exp(-Math.abs(u * W - sx) / (W * .42));
      cast(st, c, { W, H, F, hy, cx, cy, cz, front, wash, air, amb0: AMB0, amb1: AMB1, sun: SUNC, fog0: FOG0, fog1: FOG1, haze, steps: mix(.12, 1, smooth(seg(pp, .68, .76))), budget: pp < .345 ? 18e4 : pp > .53 && pp < .69 ? 19e4 : 24e4, rise: pp < .345 ? 1.8 : 2.4, grain: pp < .345 ? .018 : .0085, distant: pp < .345 ? .011 : .0056, from: pp > .78 ? ZC + 12 - cz : 0, floor: pp > .78 ? PJ(0, HC + 1, ZC + 12)[1] + 4 : H, // the court hides the land below its wall
        sink: 135 * (1 - smooth(seg(pp, .38, .53))), mist: 158, mistC: [186, 190, 202] });

      if (day > .3) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 * day; const R = Math.max(W, H) * .75; c.drawImage(st.bloom, sx - R, sy + H * .06 - R, R * 2, R * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } // the morning's glare over the hills

      // ---- what stands on it, far to near ----
      const items = [], hide = (x, z) => { // the lowest screen row of a thing at (x, z) that nearer land leaves in view
        let y = 1e9; const zc = z - cz;
        for (let k = 1; k < 50; k++) { const u = (k / 50) ** 1.3; if (u * zc < 3) continue; y = Math.min(y, hy + (cy - heightAt(cx + (x - cx) * u, cz + zc * u)) / (u * zc) * F); }
        return y;
      };
      const boxAt = (b, clip) => {
        const zc = b.z0 - cz, x = W2 + ((b.x0 + b.x1) / 2 - cx) * F / zc, w = (b.x1 - b.x0 + b.z1 - b.z0) * F / zc;
        if (zc < 3 || x < -w || x > W + w) return;
        items.push([zc, () => { if (b.far) return farTower(b, zc); if (!clip) return box(b, zc); const y = hide((b.x0 + b.x1) / 2, b.z0); if (y < PJ(0, b.y + b.h, b.z0)[1]) return; c.save(); c.beginPath(); c.rect(0, 0, W, y + 1); c.clip(); box(b, zc); c.restore(); }]);
      };
      if (cz < 800) {
        st.town.forEach((b) => boxAt(b));
        st.trees.forEach((q) => { const zc = q.z - cz, s = q.h * F / zc; if (zc < 4) return; const v = PJ(q.x, heightAt(q.x, q.z), q.z); if (v[0] < -s || v[0] > W + s) return; items.push([zc, () => { c.fillStyle = 'rgba(20,18,30,.25)'; c.beginPath(); c.ellipse(v[0] + s * .12, v[1], s * .3, s * .3 * Math.min(.5, cy / zc), 0, 0, TAU); c.fill(); const al = Math.exp(-Math.max(0, zc - 60) / 700), L = front(q.z); [[st.palmDawn, 1], [st.palm, L]].forEach(([im, k]) => { if (k > 0) { c.globalAlpha = al * k; c.drawImage(im[q.s], v[0] - s * .361, v[1] - s, s * .722, s); } }); c.globalAlpha = 1; }]); });
        if (ZP - cz > 2) items.push([ZP - cz, pair]);
        items.push([400, () => { for (let i = 0; i < 90; i++) { const z = 3 + 45 * hash(i, 1, 8) ** 1.6, x = (hash(i, 2, 8) - .5) * 26, w = .03 + .09 * hash(i, 3, 8) ** 3; if (z - cz < 3) continue; const v = PJ(x, 0, z), r = w * F / v[2], L = front(z); c.fillStyle = `rgba(28,18,22,${.25 + .15 * L})`; c.beginPath(); c.ellipse(v[0] + r * .8, v[1] + r * .1, r * 1.7, r * .4, 0, 0, TAU); c.fill(); c.fillStyle = rgb(lit([.5, .41, .33], .3, z)); c.beginPath(); c.ellipse(v[0], v[1] - r * .3, r, r * .6, 0, 0, TAU); c.fill(); } }]);
      }
      if (cz > 900) st.vil.forEach((b) => boxAt(b, 1));
      if (cz > 1500) {
        court();
        [[-150, 2760, 128], [120, 2700, 118], [-20, 2960, 150], [260, 2900, 160], [-330, 3080, 190], [120, 3260, 205], [-120, 3420, 235]].forEach(([x, z, y], i) => { // banks of mist over the valley
          const zc = z - cz, q = PJ(x + Math.sin(t * .05 + i * 2) * 14, y, z), w = 230 * F / zc; if (zc < 160) return;
          items.push([zc, () => { c.globalAlpha = .4 * seg(zc, 160, 260) * front(z) * seg(pp, .62, .74); c.drawImage(st.soft, q[0] - w, q[1] - w * .13, w * 2, w * .26); c.globalAlpha = 1; }]);
        });
      }
      items.sort((a, b) => b[0] - a[0]).forEach((i) => i[1]());

      // a tower house across the valley: battered stone walls, the side to the sun lit, white bands, a white crown, rows of windows
      function farTower(b, zc) {
        const k = F / zc, X = W2 + ((b.x0 + b.x1) / 2 - cx) * k, w = (b.x1 - b.x0) * k * .5, by = PJ(0, b.y, b.z0)[1], h = b.h * k, ty = by - h, cut = hide((b.x0 + b.x1) / 2, b.z0);
        if (cut < ty) return;
        const far = 1 - Math.exp(-zc / 2600), L = front(b.z0), fog = mixc(FOG0, FOG1, L), col = (al, nl, q = 1) => rgb(mixc(lit(al, nl, b.z0, q), fog, far)), tw = w * .86, e = -w * .34; // e: the corner between the lit side and the front
        const X0 = (v) => X - mix(w, tw, v), X1 = (v) => X + mix(w, tw, v), XE = (v) => X + mix(e, e * .86, v), Y = (v) => by - h * v;
        const part = (l, r, v0, v1) => { c.moveTo(l(v0), Y(v0)); c.lineTo(r(v0), Y(v0)); c.lineTo(r(v1), Y(v1)); c.lineTo(l(v1), Y(v1)); c.closePath(); };
        const hid = cut + 2 * dpr < by; if (hid) { c.save(); c.beginPath(); c.rect(0, 0, W, cut + 2 * dpr); c.clip(); }
        c.beginPath(); part(X0, XE, 0, 1); c.fillStyle = col(b.alb, .95); c.fill();
        c.beginPath(); part(XE, X1, 0, 1); c.fillStyle = col(b.alb, .2, .86); c.fill();
        const fl = Math.max(3, Math.round(b.h / 5.5)), white = [.95, .9, .8];
        [[X0, XE, .8], [XE, X1, .24]].forEach(([l, r, nl]) => { c.beginPath(); for (let i = 1; i < fl; i++) part(l, r, i / fl, i / fl + .022); part(l, r, .955, 1); c.fillStyle = col(white, nl); c.fill(); });
        c.beginPath(); // a stepped crown at the corners
        [[X0(1), 1], [X1(1), -1], [XE(1), 0]].forEach(([x, d]) => { const s = w * .26; c.rect(d < 0 ? x - s : d ? x : x - s / 2, ty - h * .035, s, h * .04); });
        c.fillStyle = col(white, .4); c.fill();
        c.beginPath();
        for (let i = 1; i < fl; i++) for (const u of [-.62, .12, .62]) { const v = (i + .3) / fl, ww = w * (u < -.5 ? .15 : .2), hh = h / fl * .46, x = X + u * mix(w, tw, v); c.rect(x - ww / 2, Y(v) - hh, ww, hh); if (ww > 1.6) { c.moveTo(x + ww / 2, Y(v) - hh); c.arc(x, Y(v) - hh, ww / 2, 0, Math.PI, true); } }
        c.fillStyle = rgb(mixc([46, 34, 32], fog, far * .8)); c.fill();
        if (hid) c.restore();
      }

      // a flat-roofed house, or a tall stone tower with its white bands and window arches
      function box(b, zc) {
        const { x0, x1, z0, z1, y, h, alb } = b, top = y + h, px = F / zc;
        const face = (A, B, nl) => {
          const at = (u, v) => PJ(mix(A[0], B[0], u), y + v, mix(A[1], B[1], u)), P = [at(0, 0), at(1, 0), at(1, h), at(0, h)], col = (al, k = 1) => rgb(fg(lit(al, nl, z0, k), z0));
          poly(P);
          const gr = c.createLinearGradient(0, P[3][1], 0, P[0][1]); gr.addColorStop(0, col(alb, 1.08)); gr.addColorStop(1, col(alb, b.tower ? .74 : .84));
          c.fillStyle = gr; c.fill();
          const quad = (u0, u1, v0, v1) => { const q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]; c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); };
          const courses = (s, a) => { c.beginPath(); for (let v = s; v < h - .1; v += s) { const l = at(0, v), d = at(1, v); c.moveTo(l[0], l[1]); c.lineTo(d[0], d[1]); } c.strokeStyle = `rgba(36,22,12,${a})`; c.lineWidth = Math.max(.6, px * .035); c.stroke(); };
          const wide = Math.hypot(A[0] - B[0], A[1] - B[1]), win = Math.max(2, Math.round(wide / 2.6)), id = b.k * 99 | 0;
          if (b.wall) { courses(.33, .2); c.beginPath(); quad(0, 1, h - .14, h); c.fillStyle = col(alb, 1.35); c.fill(); return; }
          if (b.tower) {
            const fl = Math.max(3, Math.round(h / 3.4)), fh = h / fl;
            if (px > 7) { // courses of stone, some blocks paler
              courses(.45, .13);
              c.beginPath(); for (let i = 0; i < h * 5; i++) { const u = hash(i, 1, id) * .94, v = Math.floor(hash(i, 2, id) * h / .45) * .45; quad(u, u + .05, v, v + .45); } c.fillStyle = 'rgba(255,226,186,.06)'; c.fill();
            }
            c.beginPath(); for (let f = 1; f < fl; f++) quad(0, 1, f * fh - .16, f * fh + .06); quad(0, 1, h - .5, h); c.fillStyle = col([.86, .82, .74]); c.fill();
            if (px > 1.1) for (let pass = 0; pass < 2; pass++) { // a white surround, then the dark window
              c.beginPath();
              for (let f = 1; f < fl; f++) for (let w = 0; w < win; w++) { const u = (w + .5) / win, e = (pass ? .34 : .56) / wide, v = f * fh + .7, v1 = v + (pass ? 1.25 : 1.42); quad(u - e, u + e, v - (pass ? 0 : .14), v1); if (px > 7) { const l = at(u - e, v1), d = at(u + e, v1), q = at(u, v1 + e * wide * 2); c.moveTo(l[0], l[1]); c.quadraticCurveTo(q[0], q[1], d[0], d[1]); } }
              c.fillStyle = pass ? rgb(fg([36, 28, 28], z0)) : col([.86, .82, .74]); c.fill();
            }
          } else {
            if (px > 5) courses(.5, .09);
            const d = .3 + b.k * .3; c.beginPath(); quad(d, d + 1.1 / wide, 0, 2); quad(.14, .14 + .5 / wide, h * .6, h * .6 + .5); c.fillStyle = rgb(fg([40, 30, 30], z0), .85); c.fill();
            c.beginPath(); quad(0, 1, h - .18, h); c.fillStyle = col(alb, 1.22); c.fill();
          }
        };
        if (cx < x0) face([x0, z1], [x0, z0], .7); else if (cx > x1) face([x1, z0], [x1, z1], 0);
        if (cy > top) { poly([PJ(x0, top, z0), PJ(x1, top, z0), PJ(x1, top, z1), PJ(x0, top, z1)]); c.fillStyle = rgb(fg(lit(alb, .42, z0, 1.1), z0)); c.fill(); }
        face([x0, z0], [x1, z0], .13);
        if (cx < x0 && px > 2) { const a = PJ(x0, y, z0), d = PJ(x0, top, z0); c.strokeStyle = `rgba(255,226,170,${.55 * front(z0)})`; c.lineWidth = Math.max(1, px * .06); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(d[0], d[1]); c.stroke(); } // the edge the sun catches
      }

      function shade(x, z, h, w, y, a) { // the long shadow of one who stands: away from the sun, towards us
        const ox = -SUN[0] / SUN[1] * h, oz = -SUN[2] / SUN[1] * h, P = flat(hull([[x - w, z], [x + w, z], [x, z + w], [x + ox * .8 - w * .8, z + oz * .8], [x + ox * .8 + w * .8, z + oz * .8], [x + ox, z + oz]]), y);
        if (P.length > 2) { poly(P); c.fillStyle = `rgba(30,20,28,${a})`; c.fill(); }
      }

      // ---- Medina: the pair; he steps near, and the sleeve comes to his chest ----
      function pair() {
        const a = PJ(-.52, 0, ZP), b = PJ(mix(1.5, .5, near), 0, ZP), h = 1.75 * F / a[2], L = front(ZP), amb = mix(.66, 1, L);
        [a, b].forEach((q) => { c.fillStyle = 'rgba(16,12,22,.32)'; c.beginPath(); c.ellipse(q[0], q[1], h * .24, h * .035, 0, 0, TAU); c.fill(); });
        if (L > .02) { shade(-.52, ZP, 1.75, .24, 0, .3 * L); shade(.5, ZP, 1.75, .24, 0, .3 * L); }
        const X = b[0] - h * .045, Y = b[1] - h * .66, k = touch * (.35 + .65 * smooth(seg(pp, .2, .32)));
        if (k > 0) { c.globalCompositeOperation = 'lighter'; const R = h * mix(.5, 1.5, k); c.globalAlpha = .75 * k; c.drawImage(st.bloom, X - R, Y - R, R * 2, R * 2); c.globalAlpha = .5 * k; c.save(); c.translate((a[0] + b[0]) / 2, a[1]); c.scale(1, .2); c.drawImage(st.bloom, -h * 2, -h * 2, h * 4, h * 4); c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
        Holy.draw(c, { who: 'ali', pose: near > 0 && near < 1 ? 'walk' : 'stand', phase: near * 1.5, x: b[0], y: b[1], h, t, amb });
        Holy.draw(c, { who: 'prophet', x: a[0], y: a[1], h, t, amb, arms: touch > 0 ? [[mix(.16, (X - a[0]) / h, touch), mix(-.42, -.66, touch)]] : undefined });
        if (k > 0) { c.globalCompositeOperation = 'lighter'; const R = h * .3; c.globalAlpha = .8 * k; c.drawImage(st.bloom, X - R, Y - R, R * 2, R * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      }

      // ---- Yemen: the court on its ledge ----
      function court() {
        const zc = ZC - cz, sc = tall ? .56 : 1, box2 = (x0, x1, z0, z1, h, alb, o) => ({ x0: x0 * sc, x1: x1 * sc, z0: ZC + z0, z1: ZC + z1, y: HC, h, alb, k: .4, ...o });
        const B = [
          box2(-20, -11, 12, 20, 13.5, [.66, .51, .37], { tower: 1, k: .3 }), box2(12.8, 22, 12, 20, 7.6, [.68, .54, .4], { tower: 1, k: .7 }),
          box2(-11, 12.8, 12, 12.6, 1, [.62, .52, .41], { wall: 1 }),
        ];
        items.push([zc + 11.99, () => { // the paving and what lies on it
          let P = flat([[-22 * sc, ZC - 14], [24 * sc, ZC - 14], [24 * sc, ZC + 12], [-22 * sc, ZC + 12]], HC); if (P.length < 3) return;
          c.save(); poly(P); c.clip();
          c.fillStyle = rgb(fg(lit([.68, .56, .43], .42, ZC, .92), ZC)); c.fill();
          if (zc < 200) for (let b = 0; b < 8; b++) { // the stones, in eight tones, each tone filled at once
            c.beginPath();
            for (let j = 0; j < 22; j++) {
              const z0 = Math.max(ZC - 14 + j * 1.2 + .03, cz + 1.5), z1 = ZC - 14 + j * 1.2 + 1.17; if (z1 <= z0) continue;
              const k0 = F / (z0 - cz), k1 = F / (z1 - cz), y0 = hy + (cy - HC) * k0, y1 = hy + (cy - HC) * k1; if (y1 > H) continue;
              for (let i = 0; i < 36; i++) {
                if ((hash(i, j, 5) * 8 | 0) !== b) continue;
                const x = -25 + i * 1.4 + (j & 1) * .7 - cx, l = W2 + (x + .03) * k0, r = W2 + (x + 1.37) * k0, l1 = W2 + (x + .03) * k1, r1 = W2 + (x + 1.37) * k1;
                if (Math.min(l, l1) > W || Math.max(r, r1) < 0) continue;
                c.moveTo(l, y0); c.lineTo(r, y0); c.lineTo(r1, y1); c.lineTo(l1, y1); c.closePath();
              }
            }
            const v = (b + .5) / 8; c.fillStyle = v < .5 ? `rgba(50,30,20,${.14 * (1 - v * 2) + .02})` : `rgba(255,236,200,${.16 * (v - .5) * 2})`; c.fill();
          }
          c.beginPath();
          B.forEach((b) => { const bh = b.h * .42, // the towers' shadows are drawn short, to leave the judgment in the sun
            ox = -SUN[0] / SUN[1] * bh, oz = -SUN[2] / SUN[1] * bh, cs = [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]], q = flat(hull(cs.concat(cs.map(([x, z]) => [x + ox, z + oz]))), HC); if (q.length > 2) { c.moveTo(q[0][0], q[0][1]); q.slice(1).forEach((v) => c.lineTo(v[0], v[1])); c.closePath(); } });
          c.fillStyle = `rgba(38,26,36,${.42 * front(ZC)})`; c.fill();
          c.restore();
        }]);
        B.forEach((b) => items.push([b.z0 - cz, () => box(b, b.z0 - cz)]));
        items.push([zc, judgment]);
      }
      function judgment() {
        const D = ZC + 1.3, y = HC + .5, q = PJ(0, y, D), h = 1.75 * F / q[2], x0 = -1.35, x1 = 1.35, z0 = D - .75, z1 = D + .75;
        // a low stone seat with a woven cloth over it
        shade(0, D, .9, 1.1, HC, .3);
        poly([PJ(x0, HC, z0), PJ(x1, HC, z0), PJ(x1, y, z0), PJ(x0, y, z0)]); c.fillStyle = rgb(lit([.55, .45, .36], 0, ZC)); c.fill();
        poly([PJ(x0, y, z0), PJ(x1, y, z0), PJ(x1, y, z1), PJ(x0, y, z1)]); c.fillStyle = rgb(lit([.4, .15, .12], .42, ZC)); c.fill();
        c.strokeStyle = 'rgba(240,206,140,.6)'; c.lineWidth = Math.max(1, h * .012); c.beginPath(); [.12, .18].forEach((d) => [PJ(x0 + d, y, z0 + d), PJ(x1 - d, y, z0 + d), PJ(x1 - d, y, z1 - d), PJ(x0 + d, y, z1 - d), PJ(x0 + d, y, z0 + d)].forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])))); c.stroke();
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; const R = h * 1.7; c.drawImage(st.bloom, q[0] - R, q[1] - h * .5 - R, R * 2, R * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        Holy.draw(c, { who: 'ali', pose: 'sit', x: q[0], y: q[1], h, t, amb: 1 });
        [[-2.05, -1.2, [94, 74, 58], 1], [2.15, -1, [70, 78, 92], 2]].forEach(([x, z, col, s]) => {
          const v = PJ(x, HC, ZC + z);
          shade(x, ZC + z, 1.72, .26, HC, .38); man(v[0], v[1], 1.72 * F / v[2], col, x < 0 ? 1 : -1, s);
        });
      }
      // a man seen from behind, turned a little to the middle: robe, shoulder cloth, wrapped head; no face
      function man(x, y, h, col, turn, seed) {
        const w = h * .155, s = h * .125, ny = y - h * .84, r = h * .068, sw = Math.sin(t * .8 + seed) * h * .006;
        c.beginPath(); c.moveTo(x - r * .7, ny); c.quadraticCurveTo(x - s, ny + h * .01, x - s * 1.08, ny + h * .1);
        c.bezierCurveTo(x - s * 1.25, y - h * .45, x - w + sw, y - h * .2, x - w + sw, y); c.quadraticCurveTo(x, y + h * .015, x + w + sw, y);
        c.bezierCurveTo(x + w + sw, y - h * .2, x + s * 1.25, y - h * .45, x + s * 1.08, ny + h * .1); c.quadraticCurveTo(x + s, ny + h * .01, x + r * .7, ny); c.closePath();
        const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, rgb(mixc(col, [255, 214, 150], .5))); g.addColorStop(.2, rgb(col)); g.addColorStop(1, rgb(mixc(col, [18, 14, 24], .52)));
        c.fillStyle = g; c.fill(); c.save(); c.clip();
        c.strokeStyle = 'rgba(12,8,14,.3)'; c.lineWidth = h * .008; c.beginPath(); [-.07, -.015, .04, .085].forEach((d, i) => { c.moveTo(x + d * h * .6, y - h * (.62 - i * .03)); c.quadraticCurveTo(x + d * h * 1.1, y - h * .3, x + d * h * 1.4 + sw, y); }); c.stroke();
        c.beginPath(); c.moveTo(x - s * 1.2, ny); c.lineTo(x + s * 1.2, ny); c.quadraticCurveTo(x + s, ny + h * .2, x + turn * h * .02, ny + h * .24); c.quadraticCurveTo(x - s, ny + h * .2, x - s * 1.2, ny); c.fillStyle = 'rgba(12,8,14,.18)'; c.fill(); // the shoulder cloth
        c.restore();
        const hx = x + turn * h * .008, hY = ny - r * .75, hg = c.createLinearGradient(hx - r, 0, hx + r, 0); const hc = seed === 1 ? [168, 132, 92] : [150, 84, 62]; hg.addColorStop(0, rgb(mixc(hc, [255, 226, 170], .6))); hg.addColorStop(.35, rgb(hc)); hg.addColorStop(1, rgb(mixc(hc, [24, 16, 22], .55)));
        c.fillStyle = hg; c.beginPath(); c.ellipse(hx, hY, r * .98, r * 1.12, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(hx - r * .9, hY); c.bezierCurveTo(hx - r * 1.15, ny + r * .2, hx - r * 1.95, ny + r * .5, hx - r * 1.9, ny + h * .13); c.quadraticCurveTo(hx, ny + h * .24, hx + r * 1.9, ny + h * .13); c.bezierCurveTo(hx + r * 1.95, ny + r * .5, hx + r * 1.15, ny + r * .2, hx + r * .9, hY); c.fill();
        c.strokeStyle = 'rgba(40,28,22,.5)'; c.lineWidth = r * .24; c.beginPath(); c.ellipse(hx, hY - r * .3, r * .96, r * .3, 0, 0, Math.PI); c.stroke();
      }

      // ---- the frame: darker edges, a deeper sky behind the words, a fine grain ----
      const vg = c.createRadialGradient(W2, H * .56, Math.max(W, H) * .36, W2, H * .56, Math.max(W, H) * .82);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,5,12,.5)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      const words = 1 - seg(pp, .32, .38) + seg(pp, .64, .72), scrim = (x, y, rx, ry, a) => { if (a < .01) return; c.save(); c.translate(x, y); c.scale(rx, ry); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(12,14,30,${a})`); q.addColorStop(.5, `rgba(12,14,30,${a * .62})`); q.addColorStop(1, 'rgba(12,14,30,0)'); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); };
      if (tall) scrim(W * .55, H * .2, W * 1.1, H * .3, .66 * words); else scrim(W * .87, H * .15, W * .42, H * .42, .74 * words);
      scrim(W2, H * .5, W * (tall ? .95 : .5), H * (tall ? .24 : .34), .5 * seg(pp, .34, .4) * (1 - seg(pp, .6, .66)));
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    },
  };
})();
