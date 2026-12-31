// أوّل الدين معرفته: five broad stone steps between two walls, climbing out of the dark from lower right to upper left.
// At the top there is only open sky and brightness: nothing stands there. Each step is lit as its line arrives.
// One-point perspective, the vanishing point upper left. The back edge of each tread is pinned to the bottom of its
// line's box (read from the page, so it holds at any width and with the English layer on); depth is counted in steps
// and the heights follow from the pins. x is in canvas pixels at the front of the first step, from the vanishing point.
// The camera's climb is the eye line rising and the first step coming nearer: treads widen, walls and joints slide.
(() => {
  const N = 5, AT = [.04, .2, .36, .52, .68], NT = 512;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${+a.toFixed(3)})`;
  const WARM = [255, 219, 158], COOL = [27, 37, 52], EDGE = [255, 232, 184];
  const lightC = (k) => mixc(COOL, WARM, 1 - Math.exp(-1.5 * k)); // the colour a stone is multiplied by
  // core.js's rng is a plain LCG and leaves a lattice in noise: this one does not
  const prng = (sd) => () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  const tile = () => { const c = document.createElement('canvas'); c.width = c.height = NT; return c; };
  function noise(seed, octs) { // tileable value noise, NT × NT; octs = [[cells across, cells down, weight]]
    const out = new Float32Array(NT * NT), r = prng(seed);
    octs.forEach(([nx, ny, w]) => {
      const g = Float32Array.from({ length: nx * ny }, () => r() - .5);
      for (let y = 0; y < NT; y++) {
        const v = y / NT * ny, j = v | 0, fv = smooth(v - j), r0 = j * nx, r1 = (j + 1) % ny * nx;
        for (let x = 0; x < NT; x++) { const u = x / NT * nx, i = u | 0, fu = smooth(u - i), i1 = (i + 1) % nx; out[y * NT + x] += w * mix(mix(g[r0 + i], g[r0 + i1], fu), mix(g[r1 + i], g[r1 + i1], fu), fv); }
      }
    });
    return out;
  }
  function bakeStone() { // hewn limestone: broad stains, bedding, pits
    const cv = tile(), g = cv.getContext('2d'), id = g.createImageData(NT, NT), r = prng(71);
    const a = noise(5, [[4, 4, .5], [9, 11, .4], [24, 30, .3], [70, 80, .28], [170, 170, .26]]), b = noise(9, [[3, 14, .7], [6, 40, .5]]);
    for (let i = 0; i < NT * NT; i++) {
      const l = 1 + .5 * a[i] + .2 * b[i] + (r() - .5) * .1 - .5 * Math.max(0, -.3 - a[i]), w = b[i] * 14;
      id.data[i * 4] = 196 * l + w; id.data[i * 4 + 1] = 180 * l; id.data[i * 4 + 2] = 154 * l - w; id.data[i * 4 + 3] = 255;
    }
    g.putImageData(id, 0, 0);
    for (let i = 0; i < 260; i++) { const x = r() * NT, y = r() * NT, s = .6 + r() * r() * 3; g.fillStyle = `rgba(40,30,22,${.2 + r() * .3})`; g.beginPath(); g.ellipse(x, y, s * 1.5, s, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,214,.22)'; g.fillRect(x - s, y + s, s * 2, 1); }
    return cv;
  }
  function bakeMist() {
    const cv = tile(), g = cv.getContext('2d'), id = g.createImageData(NT, NT), n = noise(33, [[2, 5, .9], [4, 11, .6], [9, 24, .32], [20, 50, .16]]);
    for (let i = 0; i < NT * NT; i++) { id.data[i * 4] = 255; id.data[i * 4 + 1] = 226; id.data[i * 4 + 2] = 184; id.data[i * 4 + 3] = 255 * c01(.06 + n[i] * 1.1); }
    g.putImageData(id, 0, 0);
    return cv;
  }

  const veil = (col, fn) => { // a soft shape 128 × 128, stretched where it is drawn: one draw, so nothing bands
    const cv = document.createElement('canvas'), n = cv.width = cv.height = 128, g = cv.getContext('2d'), id = g.createImageData(n, n);
    for (let i = 0; i < n * n; i++) { id.data.set(col, i * 4); id.data[i * 4 + 3] = 255 * fn((i % n) / (n - 1), (i / n | 0) / (n - 1)); }
    g.putImageData(id, 0, 0);
    return cv;
  };

  S.stair = {
    init(el, st) {
      st.cv = el.querySelector('canvas'); st.ctx = st.cv.getContext('2d');
      st.li = [...el.querySelectorAll('.sr-q li')]; st.text = [...st.li, el.querySelector('.sr-k')];
      st.stone = st.ctx.createPattern(bakeStone(), 'repeat'); st.mist = bakeMist();
      st.shaft = veil([255, 218, 156], (u, v) => Math.sin(Math.PI * u) ** 2 * smooth(seg(v, 0, .3)) * (1 - smooth(seg(v, .45, 1)))); // u across, v along
      st.bank = veil([30, 34, 46], (u, v) => smooth(seg(u, 0, .28)) * smooth(v));
      st.grain = st.ctx.createPattern(grainTile(), 'repeat');
      const r = prng(17);
      st.off = Array.from({ length: 12 }, () => [r() * NT, r() * NT]);
      st.joint = Array.from({ length: N }, (_, i) => Array.from({ length: 7 }, (_, j) => (j - 1 + (i % 2) * .5 + (r() - .5) * .3) * .23)); // slab joints, share of the frame's width
      st.chip = Array.from({ length: N }, () => Array.from({ length: 22 }, () => [r() * 1.35, .0015 + r() * r() * .009, .25 + r() * .5]));
      st.tone = Array.from({ length: 900 }, () => r());
      st.dust = Array.from({ length: 90 }, () => [r(), r(), r(), r()]);
    },

    frame(p, t, el, st) {
      fit(st.cv);
      const c = st.ctx, W = st.cv.width, H = st.cv.height, dpr = W / (st.cv.clientWidth || W), tall = W < H * .8, m = Math.min(W, H);
      const pp = Math.min(1.05, Math.max(-.05, p)), climb = smooth(seg(pp, -.05, 1.05));

      // ---- the geometry ----
      const hy = H * mix(.165, tall ? .095 : .085, climb), vx = W * mix(.235, .185, climb), Z1 = mix(tall ? 14 : 12.5, tall ? 11.5 : 10.2, climb);
      const R = tall ? W * 1.07 - vx : (W * .968 - vx) * (Z1 + 1) / Z1, L = (vx - W * .035) * (Z1 + N) / Z1; // the two walls
      const X = (x, z) => vx + x * Z1 / z;
      const step = st.li.map((l, i) => { const yb = (l.offsetTop + l.offsetHeight) * dpr, z = Z1 + i; return { yb, z, yf: hy + (yb - hy) * (z + 1) / z, tx: (l.offsetLeft + l.offsetWidth / 2) / (W / dpr) }; });
      const base = step[0].yf + (step[0].yf - step[1].yf) * .82; // the floor at the foot of the first riser
      const ts = Math.max(m, W * .6) * .62 / NT, dt = H * 1.2 / Z1 / ts; // canvas px per texel at the first step; texels per step of depth
      const zE = Z1 + N, xE = X(R, zE), xL = X(-L, zE), yE = step[N - 1].yb;
      const poly = (a) => { c.beginPath(); a.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
      const stopsOn = (g, stops) => { stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
      const lin = (x0, y0, x1, y1, stops) => stopsOn(c.createLinearGradient(x0, y0, x1, y1), stops);
      const rad = (x, y, r, stops) => stopsOn(c.createRadialGradient(x, y, 0, x, y, r), stops);
      const mode = (o, a = 1) => { c.globalCompositeOperation = o; c.globalAlpha = a; };
      const flatOut = () => c.setTransform(1, 0, 0, 1, 0, 0);

      // ---- the light: it grows as the lines climb; each step takes it when its line comes and keeps some of it ----
      const lit = AT.map((a, i) => smooth(seg(pp, a - .015, a + .07)) * (i < N - 1 ? 1 - .5 * smooth(seg(pp, AT[i + 1], AT[i + 1] + .08)) : 1));
      const G = mix(.3, 1, smooth(seg(pp, -.02, .82))), lx = W * (tall ? .06 : .1), ly = yE * (tall ? .5 : .62);

      // ---- the open sky ----
      flatOut(); mode('source-over');
      c.fillStyle = lin(0, 0, 0, yE, [[0, rgb(mixc([9, 15, 27], [28, 44, 66], G))], [1, rgb(mixc([20, 28, 42], [66, 74, 88], G))]]);
      c.fillRect(0, 0, W, yE + 2);
      c.fillStyle = rad(lx, ly, W * (tall ? 1.05 : .7), [[0, `rgba(255,236,204,${.86 * G})`], [.16, `rgba(246,210,164,${.68 * G})`], [.38, `rgba(214,164,122,${.42 * G})`], [.68, `rgba(140,112,108,${.14 * G})`], [1, 'rgba(100,90,100,0)']]);
      c.fillRect(0, 0, W, yE + 2);
      c.save(); c.beginPath(); c.rect(0, 0, W, yE); c.clip(); c.globalAlpha = .5 * G;
      c.drawImage(st.mist, -W * .2 * climb - W * .05 + Math.sin(t * .05) * W * .004, -H * .02, W * 1.3, yE * 1.15); c.globalAlpha = 1;
      const l5 = st.li[N - 1], a5 = l5.offsetLeft * dpr, h5 = l5.offsetHeight * dpr; // a low bank of dusk along the edge, deeper behind the last line
      const bx = a5 - W * (tall ? .22 : .18), by = yE - h5 * (tall ? 3 : 2.6);
      c.globalAlpha = (tall ? .95 : .82) * G; c.drawImage(st.bank, bx, by, W * (tall ? 1.4 : 1.2), yE - by);
      c.restore();

      // ---- stone laid on a face that looks at us, and on one that lies flat ----
      const face = (x0, x1, y0, y1, z, o) => { const s = ts * Z1 / z; c.setTransform(s, 0, 0, s, vx - o[0] * s, y0 - o[1] * s); c.fillStyle = st.stone; c.fillRect((x0 - vx) / s + o[0], o[1], (x1 - x0) / s, (y1 - y0) / s); flatOut(); };
      const flat = (y0, y1, z0, o, span) => { // y0 the far edge, y1 the near one at depth z0; span(z) = its two ends
        const n = Math.max(2, Math.ceil((y1 - y0) / (3 * dpr))), zy = (y) => z0 * (y1 - hy) / (y - hy);
        c.fillStyle = st.stone;
        for (let i = 0; i < n; i++) {
          const a = mix(y0, y1, i / n), b = mix(y0, y1, (i + 1) / n), za = zy(a), dz = (za - zy(b)) * dt, z = (za + zy(b)) / 2, sx = ts * Z1 / z, sy = (b - a) / dz, v0 = o[1] - za * dt, [x0, x1] = span(z);
          c.setTransform(sx, 0, 0, sy, vx - o[0] * sx, a - v0 * sy); c.fillRect((x0 - vx) / sx + o[0], v0, (x1 - x0) / sx, dz + .6 / sy);
        }
        flatOut();
      };
      const span = (z) => [Math.max(0, X(-L, z)), Math.min(W, X(R, z))];

      // ---- the two walls: courses of hewn blocks running to the vanishing point ----
      const wall = (sd) => {
        const xw = sd > 0 ? R : -L, x0 = sd > 0 ? xE : 0, x1 = sd > 0 ? W : xL; if (x1 <= x0) return;
        const zAt = (x) => xw * Z1 / (x - vx), zn = zAt(sd > 0 ? W : -1), n = Math.ceil((x1 - x0) / (7 * dpr));
        c.fillStyle = st.stone;
        for (let i = 0; i < n; i++) {
          const a = mix(x0, x1, i / n), b = mix(x0, x1, (i + 1) / n), s = ts * Z1 / zAt((a + b) / 2), za = zAt(a), w = Math.abs(za - zAt(b)) * dt, sx = (b - a) / w, u = -sd * za * dt;
          c.setTransform(sx, 0, 0, s, a - u * sx, hy); c.fillRect(u, -hy / s, w + .6 / sx, H / s);
        }
        flatOut();
        const ch = H * .118, y0 = step[0].yf - hy, V = (y, z) => hy + y * Z1 / z; // ch = one course, px at the first step
        c.save(); c.beginPath(); c.rect(x0, 0, x1 - x0, H); c.clip();
        for (let k = -3; k * ch < y0 + hy * 2.4; k++) {
          const ya = y0 - k * ch, yb = ya - ch, LB = 1.7;
          for (let j = -4; j < 10; j++) {
            const zj = Z1 + (j + (k & 1) * .5) * LB, za = Math.max(zn, zj), zb = Math.min(zE, zj + LB), tn = st.tone[(k + 3) * 31 + j + 4 + (sd > 0 ? 0 : 400)]; if (zb <= za) continue;
            const q = [[X(xw, za), V(ya, za)], [X(xw, zb), V(ya, zb)], [X(xw, zb), V(yb, zb)], [X(xw, za), V(yb, za)]];
            poly(q); c.fillStyle = tn < .5 ? `rgba(30,24,20,${(.5 - tn) * .55})` : `rgba(255,236,206,${(tn - .5) * .22})`; c.fill();
            c.strokeStyle = 'rgba(14,11,9,.75)'; c.lineWidth = Math.max(1, 2.2 * dpr * Z1 / za); c.stroke();
            c.strokeStyle = 'rgba(255,232,196,.2)'; c.lineWidth = Math.max(.6, .9 * dpr); c.beginPath(); c.moveTo(q[0][0], q[0][1] - 2 * dpr); c.lineTo(q[1][0], q[1][1] - 1.4 * dpr); c.stroke();
          }
        }
        mode('multiply');
        const g = sd > 0 ? G : G * .25;
        c.fillStyle = lin(sd > 0 ? xE : xL, 0, sd > 0 ? W * 1.02 : 0, 0, [[0, rgb(lightC(.62 * g))], [.25, rgb(lightC(.3 * g))], [.6, rgb(lightC(.1 * g))], [1, rgb(lightC(.02))]]); c.fillRect(x0, 0, x1 - x0, H);
        c.restore();
        // the end of the wall, its edge taking the light
        mode('lighter'); c.fillStyle = lin(0, 0, 0, yE, [[0, rgb(WARM, 0)], [.4, rgb(WARM, .06 * G)], [1, rgb(WARM, .6 * G)]]); const w = 2.2 * dpr; c.fillRect(sd > 0 ? xE : xL - w, 0, w, yE); mode('source-over');
      };
      wall(1); wall(-1);

      // ---- the floor at the foot, almost dark ----
      const zF = Z1 * (base - hy) / (H - hy);
      flat(base, H, zF, st.off[10], () => [0, W]);
      c.strokeStyle = 'rgba(8,8,9,.8)'; c.lineWidth = 2 * dpr; c.beginPath();
      for (let z = Z1 - 1.4; z > zF; z -= 1.6) { const y = hy + (base - hy) * Z1 / z; c.moveTo(0, y); c.lineTo(W, y); }
      for (let j = -3; j < 7; j++) { const x = (j * .23 + .05) * W; c.moveTo(X(x, Z1), base); c.lineTo(X(x, zF), H); }
      c.stroke();
      mode('multiply'); c.fillStyle = lin(0, base, 0, H, [[0, rgb(lightC(.09 + .16 * lit[0]))], [1, rgb(lightC(0))]]); c.fillRect(0, base, W, H - base); mode('source-over');

      // ---- the five steps, the farthest first ----
      for (let i = N - 1; i >= 0; i--) {
        const { yb, yf, z, tx } = step[i], bot = i ? step[i - 1].yb : base, [x0, x1] = span(z), [b0, b1] = span(z + 1), k = lit[i], below = i ? lit[i - 1] : 0, ps = Z1 / z;
        const across = (f) => lin(0, 0, W, 0, [[0, f(.42)], [c01(tx - .16), f(1)], [c01(tx + .1), f(.9)], [1, f(.25)]]); // the light falls round the line
        const joints = (draw) => { c.beginPath(); st.joint[i].forEach((j) => { const x = j * W; if (x < R && x > -L) draw(x); }); c.stroke(); };
        // the tread
        c.save(); poly([[b0, yb], [b1, yb], [x1, yf], [x0, yf]]); c.clip(); flat(yb, yf, z, st.off[i], (q) => { const [u, v] = span(q); return [u - 9 * dpr, v + 9 * dpr]; });
        c.strokeStyle = 'rgba(20,15,11,.6)'; c.lineWidth = 1.6 * dpr * ps; joints((x) => { c.moveTo(X(x, z + 1), yb); c.lineTo(X(x, z), yf); });
        const amb = .05 + .1 * G * (i + 1) / N;
        c.restore(); mode('multiply'); poly([[b0, yb], [b1, yb], [x1, yf], [x0, yf]]);
        c.fillStyle = across((f) => rgb(lightC(amb + 1.25 * k * f))); c.fill();
        if (i < N - 1) { c.fillStyle = lin(0, yb, 0, yf, [[0, 'rgb(26,26,34)'], [.3, 'rgb(70,62,62)'], [.62, '#fff'], [1, '#fff']]); c.fill(); } // the next step's own shadow
        // the riser, in its own shade, warmed from the tread below it
        mode('source-over'); face(x0, x1, yf, bot, z, st.off[i + 5]);
        c.strokeStyle = 'rgba(16,12,9,.65)'; c.lineWidth = 1.8 * dpr * ps; joints((x) => { c.moveTo(X(x, z), yf); c.lineTo(X(x, z), bot); });
        mode('multiply');
        c.fillStyle = lin(0, yf, 0, bot, [[0, rgb(lightC(.015))], [.18, rgb(lightC(.035 + .03 * G))], [.7, rgb(lightC(.05 + .04 * G + .06 * below))], [1, rgb(lightC(.05 + .04 * G + .2 * below))]]); c.fillRect(x0, yf, x1 - x0, bot - yf);
        c.fillStyle = lin(0, 0, W, 0, [[0, '#fff'], [.45, '#d8d8dc'], [1, '#8a8c94']]); c.fillRect(x0, yf, x1 - x0, bot - yf);
        // the worn front edge: a thin round that takes the light first, chipped here and there
        mode('source-over');
        const eh = 3.4 * dpr * ps, e = .1 + .12 * G + .78 * k;
        c.fillStyle = across((f) => rgb(EDGE, e * f)); c.fillRect(x0, yf - eh * .5, x1 - x0, eh);
        c.fillStyle = 'rgba(30,24,20,.62)';
        st.chip[i].forEach(([u, w, h]) => { const x = X(u * W - L, z); if (x > x0 && x < x1 - w * W) { c.beginPath(); c.ellipse(x, yf + eh * .5, w * W * .5, eh * h, 0, 0, TAU); c.fill(); } });
        // where the step meets the wall
        c.fillStyle = lin(x1, 0, x1 - W * .06, 0, [[0, 'rgba(4,6,9,.6)'], [1, 'rgba(4,6,9,0)']]); c.fillRect(x1 - W * .06, yf, W * .06, bot - yf);
      }

      // ---- light in the air: the glow over the last step, long soft shafts, dust ----
      mode('lighter');
      c.fillStyle = rad(lx, yE - H * .02, W * (tall ? .8 : .52), [[0, `rgba(255,222,172,${.12 * G})`], [.25, `rgba(255,206,146,${.075 * G})`], [.6, `rgba(230,170,110,${.045 * G})`], [1, 'rgba(230,170,110,0)']]); c.fillRect(0, 0, W, H);
      const ax = -W * .12, ay = -H * .5, len = Math.hypot(W - ax, H - ay); // the shafts come from far above, out of the frame
      [[.62, .07, .7], [.76, .1, 1], [.9, .06, .7], [1.03, .1, .95], [1.17, .07, .6]].forEach(([a, w, k], i) => {
        const q = a + Math.sin(t * .07 + i * 2) * .005 - climb * .04, wd = w * len;
        c.setTransform(Math.sin(q), -Math.cos(q), Math.cos(q), Math.sin(q), ax, ay); c.globalAlpha = .155 * k * G; c.drawImage(st.shaft, -wd / 2, len * .12, wd, len * 1.05);
      });
      flatOut();
      c.fillStyle = '#ffe6b4';
      st.dust.forEach(([a, b, d, e]) => {
        const s = (a + t * .006 * (.4 + d) + pp * .12 + 1) % 1, q = .5 + b * .75, x = ax + Math.cos(q) * s * len, y = ay + Math.sin(q) * s * len + Math.sin(t * .4 + e * 20) * 4 * dpr, near = st.text.some((l) => x > (l.offsetLeft - 14) * dpr && x < (l.offsetLeft + l.offsetWidth + 14) * dpr && y > (l.offsetTop - 6) * dpr && y < (l.offsetTop + l.offsetHeight + 8) * dpr);
        if (near) return; // a speck beside a letter would read as its dot
        c.globalAlpha = G * .55 * Math.sin(Math.PI * s) * (.3 + .7 * d); c.beginPath(); c.arc(x, y, (.6 + 1.1 * e * e) * dpr, 0, TAU); c.fill();
      });

      // ---- the frame: darker edges, a fine grain ----
      mode('source-over');
      c.fillStyle = rad(W * .4, H * .42, Math.hypot(W, H) * .72, [[0, 'rgba(0,0,0,0)'], [.5, 'rgba(2,4,8,.06)'], [1, 'rgba(2,4,8,.72)']]); c.fillRect(0, 0, W, H);
      { // a shade behind the source line; on a phone it hangs over the sky
        const k = st.text[N], kw = k.offsetWidth * dpr, o = tall ? .62 : .3;
        c.save(); c.translate((k.offsetLeft + k.offsetWidth * .5) * dpr, (k.offsetTop + k.offsetHeight / 2) * dpr); c.scale(1, tall ? .55 : .4);
        c.fillStyle = rad(0, 0, kw, [[0, `rgba(10,14,22,${o})`], [.5, `rgba(10,14,22,${o * .72})`], [1, 'rgba(10,14,22,0)']]); c.fillRect(-kw, -kw, kw * 2, kw * 2); c.restore();
      }
      mode('overlay', .075); c.fillStyle = st.grain; c.fillRect(0, 0, W, H); mode('source-over');
    },
  };
})();
