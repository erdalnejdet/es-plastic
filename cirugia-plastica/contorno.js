/* Dibujo de contornos: una línea de perfil que se relaja en ondas hacia el interior.
   Cada zona tiene su perfil y cada intervención marca su tramo sobre la línea exterior. */
(() => {
  const N = 220, LINES = 34;
  const Z = {
    rostro: [[0,.02],[.07,.26],[.16,.43],[.25,.485],[.29,.475],[.325,.43],[.38,.53],[.43,.64],[.468,.715],[.488,.69],[.508,.545],[.535,.54],[.56,.592],[.578,.55],[.6,.585],[.628,.515],[.66,.545],[.69,.565],[.725,.52],[.752,.36],[.785,.19],[.84,.11],[.92,.08],[1,.1]],
    nariz: [[0,.2],[.12,.215],[.22,.16],[.29,.14],[.4,.29],[.52,.5],[.62,.68],[.68,.73],[.715,.69],[.75,.5],[.775,.4],[.83,.39],[.9,.45],[.94,.44],[.965,.38],[1,.42]],
    pecho: [[0,.16],[.1,.13],[.2,.13],[.27,.17],[.33,.32],[.38,.5],[.45,.64],[.55,.71],[.7,.725],[.85,.69],[1,.665]],
    cuerpo: [[0,.44],[.12,.47],[.25,.4],[.4,.25],[.47,.225],[.56,.29],[.7,.52],[.8,.585],[.9,.565],[1,.5]]
  };
  /* Interpolación cúbica monótona: respeta los puntos sin inventar bultos */
  const sample = p => {
    const n = p.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d[i] = (p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    const out = new Float32Array(N + 1);
    for (let k = 0, i = 0; k <= N; k++) {
      const y = k / N; while (i < n - 2 && y > p[i + 1][0]) i++;
      const h = p[i + 1][0] - p[i][0], t = (y - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
      out[k] = (2*t3-3*t2+1)*p[i][1] + (t3-2*t2+t)*h*m[i] + (-2*t3+3*t2)*p[i+1][1] + (t3-t2)*h*m[i+1];
    }
    return out;
  };
  const P = Object.fromEntries(Object.entries(Z).map(([k, v]) => [k, sample(v)]));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  window.Contorno = canvas => {
    const c = canvas.getContext('2d');
    let from = P.rostro, to = P.rostro, cur = P.rostro.slice(), t0 = 0, raf = 0, mark = null, a = 0;
    const draw = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return;
      const r = Math.min(devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
      c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); c.lineJoin = 'round'; c.lineCap = 'round';
      const amp = Math.min(h * .52, w * .72), x0 = Math.min(w * .52, amp * .8), step = (w - x0) / (LINES - 8);
      const at = (k, i) => { const q = i / (LINES - 1); return x0 + i * step - cur[k] * amp * Math.pow(1 - q, 1.7); };
      for (let i = LINES - 1; i >= 0; i--) {
        c.beginPath(); for (let k = 0; k <= N; k++) c.lineTo(at(k, i), k / N * h);
        c.strokeStyle = i ? `rgba(40,187,197,${.75 * Math.pow(1 - i / LINES, 1.15) + .06})` : '#fff'; c.lineWidth = i ? 1.1 : 2.6; c.stroke();
      }
      if (mark && a > 0) {
        const k0 = Math.round(mark[0] * N), k1 = Math.round(k0 + (mark[1] * N - k0) * a);
        c.beginPath(); for (let k = k0; k <= k1; k++) c.lineTo(at(k, 0), k / N * h);
        c.strokeStyle = '#4ad7df'; c.lineWidth = 7; c.stroke();
        c.setLineDash([2, 7]); c.lineWidth = 1.6; c.strokeStyle = '#fff';
        [k0, k1].forEach(k => { c.beginPath(); c.moveTo(Math.max(0, at(k, 0) - w * .2), k / N * h); c.lineTo(at(k, 0) - 9, k / N * h); c.stroke(); }); c.setLineDash([]);
      }
    };
    const tick = now => {
      const t = Math.min(1, (now - t0) / 850), e = 1 - Math.pow(1 - t, 4);
      for (let k = 0; k <= N; k++) cur[k] = from[k] + (to[k] - from[k]) * e;
      a = Math.min(1, Math.max(0, (now - t0 - 250) / 450)); draw();
      raf = t < 1 ? requestAnimationFrame(tick) : 0;
    };
    new ResizeObserver(draw).observe(canvas);
    return (zone, seg) => {
      cancelAnimationFrame(raf); from = cur.slice(); to = P[zone]; mark = seg;
      if (still.matches) { cur = to.slice(); a = 1; draw(); return; }
      t0 = performance.now(); raf = requestAnimationFrame(tick);
    };
  };
})();
