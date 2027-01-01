/* Selector de zona, ficha de la intervención y lista de la consulta. */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const show = Contorno($('#contorno')), picked = new Set();
  const tabs = $$('.zona'), panels = $$('.proc');
  const card = li => {
    const p = li.closest('.proc');
    $$('.it', p).forEach(x => { const on = x === li; x.classList.toggle('is-on', on); $('.it__n', x).setAttribute('aria-expanded', on); });
    show(p.dataset.zona, li.dataset.seg.split(',').map(Number));
  };
  const zone = (z, focus) => {
    tabs.forEach(t => { const on = t.dataset.zona === z; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    panels.forEach(p => { p.hidden = p.dataset.zona !== z; if (!p.hidden) card($('.it.is-on', p) || $('.it', p)); });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => zone(t.dataset.zona));
    t.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); zone(tabs[(i + d + tabs.length) % tabs.length].dataset.zona, true); }
    });
  });
  const bar = $('.lista');
  const sync = () => {
    const names = [...picked];
    bar.hidden = !names.length; document.body.classList.toggle('con-lista', !!names.length);
    $('.lista__t').textContent = names.join(', ');
    $('.lista .btn').dataset.branch = names.join(', ').slice(0, 118);
    $('.lead--page [name="branch"]').value = names.join(', ').slice(0, 118) || 'Formulario final';
    $$('.add').forEach(b => { const on = picked.has(b.value); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Añadida a su consulta' : 'Añadir a mi consulta'; });
  };
  document.addEventListener('click', e => {
    const n = e.target.closest('.it__n'); if (n) card(n.closest('.it'));
    const b = e.target.closest('.add');
    if (b) { picked.has(b.value) ? picked.delete(b.value) : picked.add(b.value); window.ICH.track('procedure_toggle', { item: b.value, on: picked.has(b.value) }); sync(); }
    if (e.target.closest('.lista__x')) { picked.clear(); sync(); }
  });
  /* El botón flotante espera a que la portada salga de la pantalla */
  new IntersectionObserver(([x]) => document.body.classList.toggle('en-portada', x.isIntersecting), { threshold: .3 }).observe($('.hero'));
  zone('rostro');
})();
