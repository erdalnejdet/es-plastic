/* Comparador antes / después: arrastrar, tocar o usar las flechas del teclado.
   Cada caso lleva una o varias parejas de imágenes en data-fotos (una línea por pareja). */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-ba]').forEach(ba => {
    const $ = s => ba.querySelector(s);
    const f = $('.ba__f'), r = $('input[type=range]'), bar = $('.ba__m'), d = $('.ba__d'), a = $('.ba__a');
    const tabs = [...ba.querySelectorAll('[data-caso]')], info = [...ba.querySelectorAll('[data-info]')];
    const base = +(ba.dataset.ba || 50); /* posición de reposo del divisor, en % */
    let raf = 0, used = false, fotos = [], cur = 0, rest = base, turn = 0;
    const parse = t => t.dataset.fotos.trim().split('\n').map(l => {
      const [antes, despues, name, x] = l.split('|').map(v => v.trim());
      return { antes, despues, name, x: +(x || base) };
    });
    const set = v => { r.value = v; f.style.setProperty('--x', v + '%'); };
    /* Un gesto breve al aparecer enseña que la imagen se puede mover */
    const hint = () => {
      cancelAnimationFrame(raf); if (still) return set(rest);
      const t0 = performance.now();
      const step = n => { const t = Math.min(1, (n - t0) / 1500); set(rest + 34 * Math.cos(t * Math.PI * 1.5) * (1 - t)); if (t < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    r.addEventListener('input', () => { cancelAnimationFrame(raf); set(r.value); if (!used) { used = true; window.ICH?.track('before_after_used'); } });
    r.addEventListener('pointerdown', () => { cancelAnimationFrame(raf); f.classList.add('is-used'); });

    const load = src => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); };
    const photo = async (i, first) => {
      cur = (i + fotos.length) % fotos.length;
      const p = fotos[cur], mine = ++turn;
      if (fotos.length > 1) {
        bar.querySelector('output').textContent = `${p.name}, ${cur + 1} de ${fotos.length}`;
        const list = bar.querySelector('.ba__th');
        [...list.children].forEach((b, k) => b.setAttribute('aria-pressed', k === cur));
        const b = list.children[cur]; /* solo se mueve la tira, no la página */
        list.scrollTo({ left: b.offsetLeft - (list.clientWidth - b.offsetWidth) / 2, behavior: still || first ? 'auto' : 'smooth' });
      }
      await Promise.all([load(p.antes), load(p.despues)]);
      if (mine !== turn) return; /* mientras cargaba se eligió otra */
      a.src = p.antes; d.src = p.despues;
      a.alt = `Antes, ${p.name.toLowerCase()} (ilustración de ejemplo)`; d.alt = `Después, ${p.name.toLowerCase()} (ilustración de ejemplo)`;
      rest = p.x; if (first) set(rest); else hint();
    };
    const build = () => {
      bar.hidden = fotos.length < 2; if (bar.hidden) return;
      bar.innerHTML = '<div class="ba__th" role="group" aria-label="Imágenes del caso"></div><div class="ba__nav"><output></output><button type="button" aria-label="Imagen anterior"></button><button type="button" aria-label="Imagen siguiente"></button></div>';
      const list = bar.firstChild;
      fotos.forEach((p, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Ver ${p.name.toLowerCase()}`);
        [p.antes, p.despues].forEach(src => b.append(Object.assign(new Image(), { src, alt: '', draggable: false })));
        b.addEventListener('click', () => photo(i)); list.append(b);
      });
      const [prev, next] = bar.querySelectorAll('.ba__nav button');
      prev.addEventListener('click', () => photo(cur - 1)); next.addEventListener('click', () => photo(cur + 1));
    };
    const show = (t, first) => {
      tabs.forEach(b => b.setAttribute('aria-pressed', b === t));
      info.forEach(i => { i.hidden = i.dataset.info !== t.dataset.caso; });
      fotos = parse(t); build(); photo(0, first);
    };
    tabs.forEach(t => t.addEventListener('click', () => show(t)));
    show(tabs[0], true);
    const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); hint(); } }, { threshold: .5 });
    io.observe(f);
  });
})();
