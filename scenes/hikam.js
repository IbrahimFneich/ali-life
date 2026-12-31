// الحكمة: the mosque of Kufa by night, the hall scenes/kufa.js paints (same columns, lamps, niche and measures). Ali sits
// on the pulpit beside the mihrab (scenes/holy.js; no face is ever drawn), his light the brightest in the hall; the
// people sit on the mats before him, faceless robed shapes seen from behind. The first 16 sayings of the page's own
// list leave from his light and come over their heads towards the reader, and each one's light runs over the rows as it
// passes, while the camera drifts down the nave. World in metres as in kufa.js: x right, y up, z towards the qibla.
(() => {
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const tone = (x) => 255 * (1 - Math.exp(-1.1 * x));
  const sprite = (stops, n = 128) => {
    const c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'), gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, n, n);
    return c;
  };

  // ---- the sayings: when each one flies, and where it is at phase u of its flight ----
  const N = 16, DUR = .16, startOf = (i) => .1 + (i / N) * .78;
  // Screen place of saying i as shares of the frame, and its scale. Wide: they fan out to the two sides, right first, so
  // the nave stays clear. Phone: one lane straight down. The lane spreads as they grow, so neighbours never touch.
  const flight = (i, u, tall) => {
    const k = (u + .4 * u * u) / 1.4;
    if (tall) return { x: .5, y: mix(.4, .875, k), s: mix(.74, 1.04, k) };
    return { x: .5 + (i % 2 ? -1 : 1) * mix(.17, .245, ease.out(Math.min(1, u * 1.3))), y: mix(.5, .86, k), s: mix(.66, 1.1, k) };
  };
  // the cards are made here, before app.js reads data-fx; the text is copied from the page's own list
  const box = document.getElementById('hikam-fly'), grid = document.getElementById('hk-grid');
  const cards = box && grid ? [...grid.children].slice(0, N).map((li, i) => {
    const c = document.createElement('div'), a = startOf(i), f = (v) => v.toFixed(4);
    c.className = 'hikam-c';
    c.innerHTML = li.innerHTML;
    c.dataset.fx = `o 0 1 ${f(a)} ${f(a + DUR * .3)} | o 1 0 ${f(a + DUR * .72)} ${f(a + DUR)}`;
    box.append(c);
    return c;
  }) : [];

  // ---- the hall, as in kufa.js ----
  const ZN = 78, ZQ = 109.8, CEIL = 7.2, COLH = 6.3, CR = .3;
  const ROWS = [103.5, 97.5, 91.5, 85.5, 79.5];
  const COLX = []; for (let i = 0; i < 5; i++) COLX.push(-3 - 6 * i, 3 + 6 * i);
  const LAMPS = []; [106.5, 94.5, 82.5].forEach((z) => [0, -12, 12, -24, 24].forEach((x) => LAMPS.push({ x, z, y: 4.6 })));
  const NICHE = { w: 1.15, spring: 2.7 };
  const PX = 1.95, SEAT = 1.62, PZ = 106.5; // the pulpit, on the right of the mihrab
  const EYE = 2.62; // the camera's height: level with his head, so he stays on the horizon all the way

  // one seated listener from behind on a 220 x 260 tile, U px to the metre; lit = the pulpit's light round his edges
  const TW = 220, TH = 260, U = 236;
  function listener(kind, robe, wrap, lit) {
    const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
    const g = cv.getContext('2d'), X = (v) => TW / 2 + v * U, Y = (v) => TH - 6 - v * U, k = lit ? .5 : .15;
    const dark = (c, m) => [c[0] * m, c[1] * m, c[2] * m * (lit ? .9 : 1.25)];
    const body = new Path2D(), lean = kind * .012 - .02;
    body.moveTo(X(-.41), Y(0));
    body.bezierCurveTo(X(-.44), Y(.12), X(-.31), Y(.24), X(-.27), Y(.42));
    body.bezierCurveTo(X(-.26), Y(.58), X(-.16), Y(.64), X(-.06 + lean), Y(.69));
    body.lineTo(X(.06 + lean), Y(.69));
    body.bezierCurveTo(X(.16), Y(.64), X(.26), Y(.58), X(.27), Y(.42));
    body.bezierCurveTo(X(.31), Y(.24), X(.44), Y(.12), X(.41), Y(0));
    body.closePath();
    const head = new Path2D(), hx = X(lean);
    if (kind % 3 === 1) { // a cloth over the head, falling on the shoulders
      head.moveTo(hx - .17 * U, Y(.55)); head.bezierCurveTo(hx - .15 * U, Y(.72), hx - .15 * U, Y(.95), hx, Y(.95));
      head.bezierCurveTo(hx + .15 * U, Y(.95), hx + .15 * U, Y(.72), hx + .17 * U, Y(.55)); head.quadraticCurveTo(hx, Y(.5), hx - .17 * U, Y(.55));
    } else head.ellipse(hx, Y(.825), .13 * U, .1 * U, lean, 0, TAU); // a wound turban
    const paint = (path, col, edge) => {
      const q = g.createLinearGradient(0, Y(.95), 0, Y(0));
      q.addColorStop(0, rgb(dark(col, k * 1.5))); q.addColorStop(.55, rgb(dark(col, k))); q.addColorStop(1, rgb(dark(col, k * .3)));
      g.fillStyle = q; g.fill(path);
      if (!lit) return;
      // the light comes from in front of him and above: only the upward edges catch it. A soft shade of the same shape, set
      // a little lower, leaves the bright line on the crown and the shoulders and lets it die away down the sides
      const e = g.createLinearGradient(0, Y(.95), 0, Y(.2));
      e.addColorStop(0, 'rgba(255,222,162,.85)'); e.addColorStop(.5, 'rgba(255,200,130,.5)'); e.addColorStop(1, 'rgba(255,180,100,0)');
      g.save(); g.clip(path);
      const out = new Path2D(); out.rect(-TW, -TH, TW * 3, TH * 3); out.addPath(path, new DOMMatrix().translate(0, edge));
      g.shadowColor = 'rgba(255,196,120,.55)'; g.shadowBlur = 9; g.fillStyle = e; g.fill(out, 'evenodd'); g.restore();
    };
    if (kind % 3 !== 1) { // the nape, wrapped in the tail of the turban
      const nape = new Path2D(); nape.moveTo(hx - .1 * U, Y(.84)); nape.lineTo(hx + .1 * U, Y(.84)); nape.lineTo(hx + .17 * U, Y(.58)); nape.lineTo(hx - .17 * U, Y(.58)); nape.closePath();
      g.fillStyle = rgb(dark(robe, k * 1.05)); g.fill(nape);
    }
    paint(body, robe, 9);
    g.save(); g.clip(body); g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,.16)'; g.beginPath(); // folds of the cloak
    [-.14, -.03, .1].forEach((x, i) => { g.moveTo(X(x * .7), Y(.6)); g.quadraticCurveTo(X(x * 1.1), Y(.3), X(x * (2 - i * .1)), Y(0)); }); g.stroke(); g.restore();
    paint(head, wrap, 11);
    if (kind % 3 !== 1) { g.save(); g.clip(head); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 3; g.beginPath(); [.88, .835, .79].forEach((y, i) => { g.moveTo(hx - .15 * U, Y(y - .03)); g.quadraticCurveTo(hx, Y(y + .035 - i * .01), hx + .15 * U, Y(y - .01)); }); g.stroke(); g.restore(); }
    return cv;
  }

  S.hikam = {
    init(el, st) {
      st.cv = el.querySelector('canvas'); st.ctx = st.cv.getContext('2d');
      st.glow = sprite([[0, 'rgba(255,255,255,1)'], [.18, 'rgba(255,255,255,.55)'], [.45, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']]);
      st.fire = sprite([[0, 'rgba(255,214,150,1)'], [.25, 'rgba(255,150,60,.5)'], [.6, 'rgba(220,90,30,.12)'], [1, 'rgba(200,70,20,0)']]);
      st.pale = sprite([[0, 'rgba(255,246,222,1)'], [.2, 'rgba(255,236,196,.5)'], [.55, 'rgba(240,214,160,.12)'], [1, 'rgba(240,214,160,0)']], 256);
      // its own generator: core.js's rng falls on a lattice
      let sd = 0x5bd1e995;
      const r = () => { sd = sd + 0x6d2b79f5 | 0; let q = Math.imul(sd ^ sd >>> 15, 1 | sd); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
      const ROBES = [[150, 120, 88], [104, 88, 78], [172, 150, 116], [92, 100, 104], [128, 84, 62], [138, 134, 122]];
      const WRAPS = [[226, 214, 188], [170, 140, 104], [206, 196, 176], [218, 204, 170], [120, 104, 92], [196, 178, 146]];
      st.tiles = ROBES.map((c, i) => [listener(i, c, WRAPS[i], false), listener(i, c, WRAPS[i], true)]);
      // the people: rows on the mats facing the pulpit, a way left clear down the middle, nobody inside a column
      st.folk = [];
      for (let z = 102.6; z > 80; z -= 1.42) for (let x = -19; x < 21; x += 1.12) {
        const fx = x + (r() - .5) * .5, fz = z + (r() - .5) * .55;
        if (r() < .1 || Math.abs(fx - 1.45) < .95) continue;
        if (ROWS.some((rz) => Math.abs(fz - rz) < .75) && COLX.some((cx) => Math.abs(fx - cx) < .85)) continue;
        st.folk.push({ x: fx, z: fz, h: .94 + r() * .14, k: r() * 6 | 0, f: r() < .5 });
      }
      st.dark = sprite([[0, 'rgba(7,6,8,.92)'], [.5, 'rgba(7,6,8,.74)'], [1, 'rgba(7,6,8,0)']]);
      st.motes = Array.from({ length: 70 }, () => [r(), r(), r(), r()]);
    },

    frame(p, t, el, st) {
      fit(st.cv);
      const c = st.ctx, W = st.cv.width, H = st.cv.height, W2 = W / 2, dpr = W / (st.cv.clientWidth || W);
      const tall = W < H * .8, pc = Math.min(1.05, Math.max(-.05, p)), go = seg(pc, -.05, 1.05);
      // ---- the sayings in the air: moved here, so the cards and the light under them share one path ----
      const air = [];
      cards.forEach((card, i) => {
        const u = (p - startOf(i)) / DUR;
        if (u < -.1 || u > 1.1) return;
        const f = flight(i, c01(u), tall);
        card.style.transform = `translate(${(f.x * W / dpr).toFixed(2)}px, ${(f.y * H / dpr).toFixed(2)}px) translate(-50%, -50%) scale(${f.s.toFixed(4)})`;
        if (u > 0 && u < 1) air.push({ i, u, s: f.s, x: f.x * W, y: f.y * H, a: Math.min(1, u / .3, (1 - u) / .28) });
      });
      // ---- camera: a slow drift down the nave ----
      const cx = mix(.45, 1.35, smooth(go)), cy = EYE, cz = mix(78.7, tall ? 90.8 : 93.2, go);
      const F = tall ? W * 1.95 : Math.min(H * 1.22, W * 1.2);
      const hy = (tall ? .255 : .345) * H;
      const X = (x, z) => W2 + (x - cx) * F / (z - cz), Y = (y, z) => hy + (cy - y) * F / (z - cz);
      const beat = air.reduce((s, q) => s + Math.exp(-(((q.u - .06) / .09) ** 2)), 0); // his light lifts as each saying leaves
      const aliI = 1 + .22 * Math.min(1, beat);

      // ---- lights ----
      const lamps = LAMPS.map((l, j) => ({ ...l, fk: .88 + .12 * Math.sin(t * 7.3 + j * 2.1) * Math.sin(t * 3.1 + j) }));
      const L = [{ x: PX, y: 2.7, z: PZ - .5, c: [1, .88, .66], i: 2.3 * aliI, r2: 9 }];
      lamps.forEach((l) => L.push({ x: l.x, y: l.y - .1, z: l.z, c: [1, .6, .28], i: .8 * l.fk, r2: 7 }));
      const shade = (alb, a, nx, ny, nz, px, py, pz) => {
        let R = a[0], G = a[1], B = a[2];
        for (const l of L) {
          const dx = l.x - px, dy = l.y - py, dz = l.z - pz, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) || 1;
          const lam = ((nx * dx + ny * dy + nz * dz) / d + .15) / 1.15;
          if (lam <= 0) continue;
          const e = l.i * lam / (1 + d2 / l.r2);
          R += l.c[0] * e; G += l.c[1] * e; B += l.c[2] * e;
        }
        return [tone(alb[0] * R), tone(alb[1] * G), tone(alb[2] * B)];
      };
      const cool = (z) => .2 + .8 * Math.exp(-(z - ZN) / 13); // the night of the courtyard behind us, on what looks back at it
      const front = (z) => { const k = cool(z); return [.02 + .07 * k, .025 + .11 * k, .05 + .26 * k]; };
      const poly = (pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
      const halo = (x, y, R, img, a) => { if (a <= .01 || x + R < 0 || x - R > W || y + R < 0 || y - R > H) return; c.globalAlpha = Math.min(1, a); c.drawImage(img, x - R, y - R, R * 2, R * 2); c.globalAlpha = 1; };
      const pool = (x, z, R, img, a, y = 0) => {
        const d = z - cz; if (d < 1 || a <= .01) return;
        const sx = X(x, z), sy = Y(y, z), rx = R * F / d, ry = Math.max(2, Math.abs(Y(y, Math.max(cz + .6, z - R)) - Y(y, z + R)) / 2);
        if (sx + rx < 0 || sx - rx > W || sy - ry > H || sy + ry < 0) return;
        c.globalAlpha = Math.min(1, a * Math.min(1, W * .35 / rx)); c.drawImage(img, sx - rx, sy - ry, rx * 2, ry * 2); c.globalAlpha = 1;
      };
      const add = (on) => { c.globalCompositeOperation = on ? 'lighter' : 'source-over'; };

      c.setTransform(1, 0, 0, 1, 0, 0); add(false); c.globalAlpha = 1;
      c.fillStyle = '#08070a'; c.fillRect(0, 0, W, H);
      // ---- the mats and the ceiling ----
      const z0 = cz + .4;
      {
        const yq = Y(0, ZQ), g = c.createLinearGradient(0, yq, 0, H);
        g.addColorStop(0, '#2b2013'); g.addColorStop(.3, '#1a140f'); g.addColorStop(1, '#0d0c10');
        c.fillStyle = g; c.fillRect(0, yq, W, H - yq);
        c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = dpr; c.beginPath();
        for (let z = Math.ceil(z0 / 1.42) * 1.42; z < ZQ; z += 1.42) { const y = Y(0, z); if (y < H) { c.moveTo(0, y); c.lineTo(W, y); } }
        c.stroke();
        const yc = Y(CEIL, ZQ);
        c.fillStyle = '#120c09'; c.fillRect(0, 0, W, yc);
        c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath();
        for (let x = -30; x < 32; x += 1.5) { c.moveTo(X(x, z0), Y(CEIL, z0)); c.lineTo(X(x, ZQ), yc); }
        c.stroke();
      }
      add(true);
      lamps.forEach((l) => { pool(l.x, l.z, 6, st.fire, .34 * l.fk); pool(l.x, l.z, 4, st.fire, .22 * l.fk, CEIL); });
      pool(PX - .4, 103, 8, st.pale, .6 * aliI); pool(PX, 105, 6, st.pale, .16 * aliI, CEIL);
      add(false);
      qibla();
      // ---- far to near: the pulpit, the lamps, the people, the rows of columns ----
      const wave = air.map((q) => [106 - (106 - cz - 2.4) * Math.min(1, q.u * 1.15) ** .75, .75 * q.a]); // where each saying's light runs over the rows
      const items = [[PZ, pulpit]];
      lamps.forEach((l) => items.push([l.z, () => lamp(l)]));
      st.folk.forEach((f) => { if (f.z - cz > 1.3) items.push([f.z, () => seated(f)]); });
      ROWS.forEach((z) => { if (z - cz > .5) items.push([z, () => row(z)]); });
      items.sort((a, b) => b[0] - a[0]).forEach((it) => it[1]());

      // ---- the air: his light, and the sayings leaving it ----
      const hd = PZ - cz, ax = X(PX, PZ), ayy = Y(SEAT + .95, PZ), s = F / hd;
      add(true);
      halo(ax, ayy, 7.5 * s, st.pale, .17 * aliI);
      add(false);
      air.forEach((q) => { // shade under each saying: there before its letters show, gone after they have
        const card = cards[q.i], w = card.offsetWidth * dpr * q.s * .88, h = (card.offsetHeight * q.s * .62 + 34) * dpr;
        c.globalAlpha = .95 * smooth(Math.min(1, q.u / .08, (1 - q.u) / .07)); c.drawImage(st.dark, q.x - w, q.y - h, w * 2, h * 2);
      });
      add(true);
      air.forEach((q) => { // a spark goes out from him and becomes the saying
        if (q.u > .17) return;
        const k = smooth(q.u / .17);
        halo(mix(ax, q.x, k), mix(ayy + .4 * s, q.y, k), (tall ? .1 : .08) * H * mix(.4, 1, k), st.pale, .5 * Math.sin(Math.PI * q.u / .17));
      });
      st.motes.forEach(([a, b, d, e]) => { // dust carried on the light, over the heads and out past us
        const age = (a + pc * 3 + t * .012 * (.6 + d) + 1) % 1, z = mix(PZ - .5, cz + 1.2, age ** .8), x = PX + (b - .5) * (1 + age * 9), y = 2.4 + (e - .45) * (1 + age * 3);
        halo(X(x, z), Y(y, z), (1.6 + 2.6 * d) * dpr, st.pale, Math.sin(Math.PI * age) * (.3 + .5 * e));
      });
      c.globalAlpha = 1; add(false);

      // ---- the frame: the lower hall falls into shade for the words, darker edges, a fine grain ----
      const sg = c.createLinearGradient(0, hy + (H - hy) * .12, 0, H);
      sg.addColorStop(0, 'rgba(6,5,8,0)'); sg.addColorStop(.45, 'rgba(6,5,8,.3)'); sg.addColorStop(1, 'rgba(6,5,8,.62)');
      c.fillStyle = sg; c.fillRect(0, hy, W, H - hy);
      const vg = c.createRadialGradient(W2, hy + H * .08, Math.min(W, H) * .3, W2, hy + H * .08, Math.hypot(W, H) * .68);
      vg.addColorStop(0, 'rgba(4,4,8,0)'); vg.addColorStop(1, 'rgba(4,4,8,.72)');
      c.fillStyle = vg; c.fillRect(0, 0, W, H);
      st.pat = st.pat || c.createPattern(grainTile(), 'repeat');
      c.globalCompositeOperation = 'overlay'; c.globalAlpha = .075; c.fillStyle = st.pat; c.fillRect(0, 0, W, H);
      add(false); c.globalAlpha = 1;

      function qibla() { // the wall and the mihrab, as in kufa.js
        const z = ZQ, k = F / (z - cz), y0 = Y(CEIL, z), y1 = Y(0, z), pl = [.7, .6, .48], g = c.createLinearGradient(0, 0, W, 0);
        for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, rgb(shade(pl, front(z), 0, 0, -1, cx + (i / 16 - .5) * W / k, 2.4, z)));
        c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
        const v = c.createLinearGradient(0, y0, 0, y1); v.addColorStop(0, 'rgba(8,6,8,.7)'); v.addColorStop(.4, 'rgba(8,6,8,.05)'); v.addColorStop(.8, 'rgba(8,6,8,0)'); v.addColorStop(1, 'rgba(8,6,8,.5)');
        c.fillStyle = v; c.fillRect(0, y0, W, y1 - y0);
        const x0 = X(-NICHE.w, z), x1 = X(NICHE.w, z), ys = Y(NICHE.spring, z), R = NICHE.w * k;
        const arch = (o) => { c.beginPath(); c.moveTo(x0 - o, y1); c.lineTo(x0 - o, ys); c.arc((x0 + x1) / 2, ys, R + o, Math.PI, 0); c.lineTo(x1 + o, y1); c.closePath(); };
        arch(.18 * k); c.fillStyle = rgb(mixc(shade(pl, front(z), 0, 0, -1, 0, 2, z - .3), [255, 226, 170], .08)); c.fill();
        arch(0); const inn = shade([.5, .42, .34], front(z), .4, 0, -1, 0, 1.6, z + .6), ng = c.createLinearGradient(x0, 0, x1, 0);
        ng.addColorStop(0, rgb(mixc(inn, [0, 0, 0], .25))); ng.addColorStop(1, rgb(mixc(inn, [0, 0, 0], .72))); c.fillStyle = ng; c.fill();
        const nv = c.createLinearGradient(0, ys - R, 0, y1); nv.addColorStop(0, 'rgba(8,6,8,.6)'); nv.addColorStop(.55, 'rgba(8,6,8,.12)'); nv.addColorStop(1, 'rgba(8,6,8,.45)'); c.fillStyle = nv; c.fill();
        add(true); halo(X(PX, z), Y(2.9, z), 5.6 * k, st.pale, .24 * aliI); add(false); // his light on the wall behind him
      }
      function pulpit() { // plain wood: four steps up to a seat, a low back, two posts at the foot
        const w = .72, wood = [.46, .3, .17], n = 5, zS = (k) => PZ - .55 - (n - k) * .36;
        const quad = (x0, x1, ya, za, yb, zb, col) => { poly([[X(x0, za), Y(ya, za)], [X(x1, za), Y(ya, za)], [X(x1, zb), Y(yb, zb)], [X(x0, zb), Y(yb, zb)]]); c.fillStyle = col; c.fill(); };
        const wd = (m, ny, nz, y, z) => rgb(shade(wood.map((v) => v * m), front(z), 0, ny, nz, PX, y, z));
        quad(PX - w, PX + w, 0, PZ + .5, SEAT + .72, PZ + .5, wd(.8, .3, -1, 2, PZ + .5)); // the back
        quad(PX - w - .06, PX + w + .06, SEAT + .72, PZ + .5, SEAT + .8, PZ + .5, wd(1.5, .6, -1, 2.4, PZ + .5));
        quad(PX - w, PX + w, SEAT, PZ - .55, SEAT, PZ + .5, wd(1.2, 1, 0, SEAT, PZ));
        add(true); halo(X(PX, PZ), Y(SEAT + .85, PZ), 2.1 * F / (PZ - cz), st.pale, .36 * aliI); add(false);
        Holy.draw(c, { who: 'ali', pose: 'sit', x: X(PX, PZ), y: Y(SEAT, PZ), h: 1.8 * F / (PZ - cz), t, amb: .42, glow: .8 });
        for (let k = n; k >= 1; k--) { // the steps, the top one first
          const z = zS(k), y = SEAT * k / n, yl = SEAT * (k - 1) / n, lit = 1 + .7 * k / n;
          if (k < n) quad(PX - w, PX + w, y, z, y, zS(k + 1), rgb(mixc(shade(wood, [.02, .02, .03], 0, 1, .5, PX, y, z), [255, 214, 150], .14 * k / n)));
          quad(PX - w, PX + w, yl, z, y, z, wd(lit, 0, -1, y, z));
          c.fillStyle = `rgba(255,216,150,${(.2 + .3 * k / n).toFixed(3)})`; c.fillRect(X(PX - w, z), Y(y, z), 2 * w * F / (z - cz), Math.max(1, .022 * F / (z - cz))); // the lit nosing
        }
        [-1, 1].forEach((d) => { // the rails and their posts
          const xr = PX + d * w, zf = zS(1), za = PZ - .5;
          poly([[X(xr, zf), Y(.1, zf)], [X(xr, zf), Y(.95, zf)], [X(xr, za), Y(SEAT + .5, za)], [X(xr, za), Y(SEAT - .1, za)]]); c.fillStyle = 'rgba(30,19,12,.9)'; c.fill();
          c.strokeStyle = 'rgba(214,160,92,.6)'; c.lineWidth = Math.max(1, .05 * F / (zf - cz)); c.beginPath(); c.moveTo(X(xr, zf), Y(.95, zf)); c.lineTo(X(xr, za), Y(SEAT + .5, za)); c.stroke();
          const q = F / (zf - cz); c.fillStyle = '#3a2516'; c.fillRect(X(xr, zf) - .06 * q, Y(1.08, zf), .12 * q, 1.08 * q);
          c.fillStyle = '#a87842'; c.beginPath(); c.arc(X(xr, zf), Y(1.13, zf), .085 * q, 0, TAU); c.fill();
        });
      }
      function seated(f) {
        const d = f.z - cz, q = F / d, h = f.h * q * TH / U, w = h * TW / TH, x = X(f.x, f.z), y = Y(0, f.z) + 6 / U * q;
        if (x + w < 0 || x - w > W || y - h > H) return;
        const [dk, li] = st.tiles[f.k], da = Math.hypot(f.x - PX, f.z - PZ);
        let k = .95 / (1 + (da / 7.5) ** 2);
        for (const l of lamps) k += .2 / (1 + ((f.x - l.x) ** 2 + (f.z - l.z) ** 2) / 5);
        for (const [wz, wa] of wave) k += wa * .5 * Math.exp(-(((f.z - wz) / 1.3) ** 2)) * Math.exp(-(((f.x - 1.45) / 7) ** 2));
        const put = (im) => { if (f.f) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(im, -w / 2, y - h, w, h); c.restore(); } else c.drawImage(im, x - w / 2, y - h, w, h); };
        put(dk); c.globalAlpha = c01(k * .9); put(li); c.globalAlpha = 1;
      }
      function row(rz) {
        const s = F / (rz - cz), yb = Y(0, rz), yt = Y(COLH, rz), marble = [.8, .74, .64], a = front(rz), side = a.map((v) => v * .5);
        for (const x of COLX) {
          const x0 = X(x - CR, rz), x1 = X(x + CR, rz); if (x1 < -s || x0 > W + s) continue;
          const cl = shade(marble, side, -1, 0, .35, x - CR, 2.4, rz), cm = shade(marble, a, 0, 0, -1, x, 2.4, rz - CR), cr = shade(marble, side, 1, 0, .35, x + CR, 2.4, rz);
          const g = c.createLinearGradient(x0, 0, x1, 0);
          g.addColorStop(0, rgb(cl)); g.addColorStop(.28, rgb(mixc(cl, cm, .7))); g.addColorStop(.6, rgb(cm)); g.addColorStop(.85, rgb(mixc(cm, cr, .6))); g.addColorStop(1, rgb(cr));
          c.fillStyle = g; c.fillRect(x0, yt, x1 - x0, yb - yt);
          const w = (x1 - x0) * .32;
          c.fillRect(x0 - w, yb - .35 * s, x1 - x0 + 2 * w, .35 * s); c.fillRect(x0 - w * 1.2, yt, x1 - x0 + 2.4 * w, .4 * s);
          c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0, yt + .4 * s, x1 - x0, Math.max(1, .06 * s)); c.fillRect(x0, yb - .41 * s, x1 - x0, Math.max(1, .06 * s));
        }
        const n = .22, zf = rz - n; // the beam on the column heads: its under side, then its face
        if (zf - cz < .3) return;
        const u = Y(COLH, rz + n), v = Y(COLH, zf);
        c.fillStyle = rgb(shade([.42, .3, .2], [.01, .01, .02], 0, -1, 0, cx, COLH, rz)); c.fillRect(0, v, W, u - v);
        c.fillStyle = rgb(shade([.4, .29, .2], a, 0, 0, -1, cx, 6.7, zf)); c.fillRect(0, Y(CEIL, zf), W, v - Y(CEIL, zf));
      }
      function lamp(l) {
        const d = l.z - cz; if (d < .8) return;
        const s = F / d, x = X(l.x, l.z), y = Y(l.y, l.z); if (x < -3 * s || x > W + 3 * s) return;
        c.strokeStyle = 'rgba(70,52,34,.8)'; c.lineWidth = Math.max(.6, .025 * s); c.beginPath(); c.moveTo(x, Y(CEIL, l.z)); c.lineTo(x, y - .12 * s); c.stroke();
        c.fillStyle = '#5a4022'; c.beginPath(); c.ellipse(x, y, .16 * s, .07 * s, 0, 0, Math.PI); c.fill();
        add(true); halo(x, y - .08 * s, Math.max(3, .9 * s), st.fire, .7 * l.fk); halo(x, y - .06 * s, Math.max(1.5, .13 * s), st.glow, .85); halo(x, y, Math.min(W * .3, 3 * s), st.fire, .1 * l.fk); add(false);
      }
    },
  };
})();
