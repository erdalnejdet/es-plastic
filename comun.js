/* Lógica común de las páginas en español: formularios, ventana de contacto, menú y vídeo. */
(() => {
  'use strict';
  const ROOT = new URL('.', document.currentScript.src).href;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const track = (event, data = {}) => (window.dataLayer = window.dataLayer || []).push({ event, page_lang: 'es', ...data });
  const FAIL = 'No hemos podido enviar su solicitud. Escríbanos por WhatsApp o llámenos al +90 212 296 94 50.';

  /* Todos los países con prefijo: código ISO, prefijo y nombre. Primero los de habla hispana, después el resto por orden alfabético */
  const TODOS = `af,93,Afganistán|al,355,Albania|de,49,Alemania|ad,376,Andorra|ao,244,Angola|ai,1,Anguila|ag,1,Antigua y Barbuda|sa,966,Arabia Saudí|dz,213,Argelia|ar,54,Argentina|am,374,Armenia|aw,297,Aruba|au,61,Australia|at,43,Austria|az,994,Azerbaiyán|bs,1,Bahamas|bd,880,Bangladés|bb,1,Barbados|bh,973,Baréin|be,32,Bélgica|bz,501,Belice|bj,229,Benín|bm,1,Bermudas|by,375,Bielorrusia|bo,591,Bolivia|ba,387,Bosnia y Herzegovina|bw,267,Botsuana|br,55,Brasil|bn,673,Brunéi|bg,359,Bulgaria|bf,226,Burkina Faso|bi,257,Burundi|bt,975,Bután|cv,238,Cabo Verde|kh,855,Camboya|cm,237,Camerún|ca,1,Canadá|bq,599,Caribe neerlandés|qa,974,Catar|td,235,Chad|cz,420,Chequia|cl,56,Chile|cn,86,China|cy,357,Chipre|va,39,Ciudad del Vaticano|co,57,Colombia|km,269,Comoras|cd,243,Congo (Rep. Dem.)|cg,242,Congo (Rep.)|kp,850,Corea del Norte|kr,82,Corea del Sur|cr,506,Costa Rica|ci,225,Costa de Marfil|hr,385,Croacia|cu,53,Cuba|cw,599,Curazao|dk,45,Dinamarca|dm,1,Dominica|ec,593,Ecuador|eg,20,Egipto|sv,503,El Salvador|ae,971,Emiratos Árabes Unidos|er,291,Eritrea|sk,421,Eslovaquia|si,386,Eslovenia|es,34,España|us,1,Estados Unidos|ee,372,Estonia|sz,268,Esuatini|et,251,Etiopía|ph,63,Filipinas|fi,358,Finlandia|fj,679,Fiyi|fr,33,Francia|ga,241,Gabón|gm,220,Gambia|ge,995,Georgia|gh,233,Ghana|gi,350,Gibraltar|gd,1,Granada|gr,30,Grecia|gl,299,Groenlandia|gp,590,Guadalupe|gu,1,Guam|gt,502,Guatemala|gf,594,Guayana Francesa|gg,44,Guernesey|gn,224,Guinea|gq,240,Guinea Ecuatorial|gw,245,Guinea-Bisáu|gy,592,Guyana|ht,509,Haití|hn,504,Honduras|hk,852,Hong Kong|hu,36,Hungría|in,91,India|id,62,Indonesia|iq,964,Irak|ir,98,Irán|ie,353,Irlanda|im,44,Isla de Man|cx,61,Isla de Navidad|nf,672,Isla Norfolk|is,354,Islandia|ax,358,Islas Aland|ky,1,Islas Caimán|cc,61,Islas Cocos|ck,682,Islas Cook|fo,298,Islas Feroe|fk,500,Islas Malvinas|mp,1,Islas Marianas del Norte|mh,692,Islas Marshall|sb,677,Islas Salomón|tc,1,Islas Turcas y Caicos|vg,1,Islas Vírgenes Británicas|vi,1,Islas Vírgenes de EE. UU.|il,972,Israel|it,39,Italia|jm,1,Jamaica|jp,81,Japón|je,44,Jersey|jo,962,Jordania|kz,7,Kazajistán|ke,254,Kenia|kg,996,Kirguistán|ki,686,Kiribati|xk,383,Kosovo|kw,965,Kuwait|la,856,Laos|ls,266,Lesoto|lv,371,Letonia|lb,961,Líbano|lr,231,Liberia|ly,218,Libia|li,423,Liechtenstein|lt,370,Lituania|lu,352,Luxemburgo|mo,853,Macao|mk,389,Macedonia del Norte|mg,261,Madagascar|my,60,Malasia|mw,265,Malaui|mv,960,Maldivas|ml,223,Mali|mt,356,Malta|ma,212,Marruecos|mq,596,Martinica|mu,230,Mauricio|mr,222,Mauritania|yt,262,Mayotte|mx,52,México|fm,691,Micronesia|md,373,Moldavia|mc,377,Mónaco|mn,976,Mongolia|me,382,Montenegro|ms,1,Montserrat|mz,258,Mozambique|mm,95,Myanmar (Birmania)|na,264,Namibia|nr,674,Nauru|np,977,Nepal|ni,505,Nicaragua|ne,227,Níger|ng,234,Nigeria|nu,683,Niue|no,47,Noruega|nc,687,Nueva Caledonia|nz,64,Nueva Zelanda|om,968,Omán|nl,31,Países Bajos|pk,92,Pakistán|pw,680,Palaos|ps,970,Palestina|pa,507,Panamá|pg,675,Papúa Nueva Guinea|py,595,Paraguay|pe,51,Perú|pf,689,Polinesia Francesa|pl,48,Polonia|pt,351,Portugal|pr,1,Puerto Rico|gb,44,Reino Unido|cf,236,República Centroafricana|do,1,República Dominicana|re,262,Reunión|rw,250,Ruanda|ro,40,Rumanía|ru,7,Rusia|eh,212,Sáhara Occidental|ws,685,Samoa|as,1,Samoa Americana|bl,590,San Bartolomé|kn,1,San Cristóbal y Nieves|sm,378,San Marino|mf,590,San Martín|pm,508,San Pedro y Miquelón|vc,1,San Vicente y las Granadinas|sh,290,Santa Elena|lc,1,Santa Lucía|st,239,Santo Tomé y Príncipe|sn,221,Senegal|rs,381,Serbia|sc,248,Seychelles|sl,232,Sierra Leona|sg,65,Singapur|sx,1,Sint Maarten|sy,963,Siria|so,252,Somalia|lk,94,Sri Lanka|za,27,Sudáfrica|sd,249,Sudán|ss,211,Sudán del Sur|se,46,Suecia|ch,41,Suiza|sr,597,Surinam|sj,47,Svalbard y Jan Mayen|th,66,Tailandia|tw,886,Taiwán|tz,255,Tanzania|tj,992,Tayikistán|io,246,Territorio Británico del Océano Índico|tl,670,Timor-Leste|tg,228,Togo|tk,690,Tokelau|to,676,Tonga|tt,1,Trinidad y Tobago|tn,216,Túnez|tm,993,Turkmenistán|tr,90,Turquía|tv,688,Tuvalu|ua,380,Ucrania|ug,256,Uganda|uy,598,Uruguay|uz,998,Uzbekistán|vu,678,Vanuatu|ve,58,Venezuela|vn,84,Vietnam|wf,681,Wallis y Futuna|ye,967,Yemen|dj,253,Yibuti|zm,260,Zambia|zw,263,Zimbabue`
    .split('|').map(x => x.split(','));
  const ANTES = ['es', 'ar', 'bo', 'cl', 'co', 'cr', 'cu', 'ec', 'sv', 'us', 'gt', 'gq', 'hn', 'mx', 'ni', 'pa', 'py', 'pe', 'pr', 'do', 'uy', 've'];
  const PAISES = [...ANTES.map(c => TODOS.find(p => p[0] === c)), ...TODOS.filter(p => !ANTES.includes(p[0]))];
  const ALIAS = { us: 'usa eeuu ee uu norteamerica', gb: 'inglaterra escocia gales gran bretana uk', nl: 'holanda', ae: 'dubai abu dabi', cz: 'republica checa', mm: 'birmania', by: 'belarus', va: 'vaticano' };
  const flag = c => `<img src="${ROOT}assets/banderas/${c}.webp" alt="" width="26" height="18" loading="lazy">`;
  const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const KEYS = PAISES.map(([i, c, n]) => ` ${plain(n)} ${ALIAS[i] || ''} ${c}`);
  /* El <select> sigue enviando el valor; encima va una lista propia con buscador, porque las opciones nativas no admiten imágenes */
  $$('select[name="prefijo"]').forEach((s, k) => {
    s.innerHTML = PAISES.map(([, c, n]) => `<option value="+${c}">+${c} ${n}</option>`).join('');
    s.hidden = true;
    const name = Object.assign(document.createElement('input'), { type: 'hidden', name: 'pais' });
    const box = document.createElement('div'); box.className = 'pais';
    box.innerHTML = `<button class="pais__b" type="button" aria-haspopup="listbox" aria-expanded="false" aria-controls="pais-${k}"></button><div class="pais__p" hidden><input class="pais__q" type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="pais-${k}" aria-label="Buscar país o prefijo" placeholder="Buscar país o prefijo" autocomplete="off" spellcheck="false" enterkeyhint="done"><ul class="pais__l" id="pais-${k}" role="listbox" aria-label="País"></ul><p class="pais__no" role="status" hidden>No encontramos ese país.</p></div>`;
    s.after(name, box);
    const btn = $('button', box), pop = $('.pais__p', box), q = $('.pais__q', box), list = $('ul', box), none = $('.pais__no', box);
    let opts = [], shown = [], cur = 0;
    const paint = () => {
      const [i, c, n] = PAISES[s.selectedIndex];
      btn.innerHTML = `${flag(i)}<span>+${c}</span>`; btn.setAttribute('aria-label', `País: ${n}, prefijo +${c}`);
      name.value = n;
      opts.forEach((o, x) => o.setAttribute('aria-selected', x === s.selectedIndex));
    };
    /* La lista se crea la primera vez que se abre: así la página no carga todas las banderas de entrada */
    const build = () => {
      list.innerHTML = PAISES.map(([i, c, n], x) => `<li role="option" id="pais-${k}-${x}"${x === ANTES.length ? ' class="is-sep"' : ''}>${flag(i)}<span>${n}</span><b>+${c}</b></li>`).join('');
      opts = $$('li', list); paint();
    };
    const move = x => {
      if (!shown.length) { q.removeAttribute('aria-activedescendant'); return; }
      cur = Math.max(0, Math.min(shown.length - 1, x));
      const o = opts[shown[cur]];
      opts.forEach(y => y.classList.toggle('is-cur', y === o));
      q.setAttribute('aria-activedescendant', o.id);
      if (o.offsetTop < list.scrollTop) list.scrollTop = o.offsetTop; /* solo se mueve la lista, no la página */
      else if (o.offsetTop + o.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = o.offsetTop + o.offsetHeight - list.clientHeight;
    };
    const filter = () => {
      const w = plain(q.value);
      shown = PAISES.map((_, x) => x).filter(x => !w || KEYS[x].includes(' ' + w));
      const set = new Set(shown);
      opts.forEach((o, x) => { o.hidden = !set.has(x); });
      list.classList.toggle('is-find', !!w); none.hidden = shown.length > 0; list.scrollTop = 0;
      move(w ? Math.max(0, shown.findIndex(x => PAISES[x][1] === w || plain(PAISES[x][2]) === w)) : s.selectedIndex);
    };
    const show = on => {
      if (on === !pop.hidden) return;
      if (on && !opts.length) build();
      pop.hidden = !on; btn.setAttribute('aria-expanded', on);
      if (on) { q.value = ''; filter(); if (matchMedia('(hover:hover)').matches) q.focus({ preventScroll: true }); }
    };
    const pick = x => { s.selectedIndex = x; paint(); show(false); btn.focus({ preventScroll: true }); };
    btn.addEventListener('click', () => show(pop.hidden));
    btn.addEventListener('keydown', e => { if (/^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); show(true); q.focus({ preventScroll: true }); } });
    /* Sin esto, pulsar en la lista quitaría el foco al buscador */
    list.addEventListener('mousedown', e => e.preventDefault());
    list.addEventListener('click', e => { const o = e.target.closest('li'); if (o) pick(opts.indexOf(o)); });
    q.addEventListener('input', filter);
    box.addEventListener('keydown', e => {
      if (pop.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); show(false); btn.focus(); return; }
      if (e.target !== q) return;
      const go = { ArrowDown: cur + 1, ArrowUp: cur - 1, PageDown: cur + 6, PageUp: cur - 6 }[e.key];
      if (go !== undefined) { e.preventDefault(); move(go); }
      else if (e.key === 'Enter') { e.preventDefault(); if (shown.length) pick(shown[cur]); }
    });
    box.addEventListener('focusout', e => { if (e.relatedTarget && !box.contains(e.relatedTarget)) show(false); });
    document.addEventListener('pointerdown', e => { if (!box.contains(e.target)) show(false); });
    s.form.addEventListener('reset', () => setTimeout(paint));
    paint();
  });

  /* ---- Ventana de contacto ---- */
  const modal = $('#contacto-modal');
  const open = (branch = '') => {
    if (branch) $('[name="branch"]', modal).value = branch;
    const topic = $('[data-topic]', modal);
    if (topic) { topic.textContent = $('[name="branch"]', modal).value; topic.hidden = !topic.textContent; }
    if (!modal.open) modal.showModal();
    track('form_open', { item: branch });
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-modal]');
    if (b) { e.preventDefault(); open(b.dataset.branch || ''); }
    const tel = e.target.closest('a[href^="tel:"],a[href*="wa.me"]');
    if (tel) track(tel.href.startsWith('tel') ? 'phone_click' : 'whatsapp_click');
  });
  $$('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  });
  window.ICH = { open, track };

  /* ---- Envío ---- */
  $$('.lead').forEach(f => {
    const msg = $('.lead__msg', f);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      msg.className = 'lead__msg';
      const bad = $$('input:not(.pais__q),select', f).filter(i => {
        const no = !i.checkValidity() || (i.name === 'tel' && i.value.replace(/\D/g, '').length < 7);
        i.setAttribute('aria-invalid', no);
        return no;
      });
      if (bad.length) {
        const text = { name: 'Escriba su nombre y apellidos.', tel: 'Escriba un teléfono válido.', mail: 'Revise el correo electrónico o déjelo en blanco.', kvkk: 'Acepte la política de privacidad para continuar.' };
        msg.textContent = text[bad[0].name] || 'Revise los campos marcados.';
        msg.classList.add('is-bad'); bad[0].focus();
        return;
      }
      const btn = $('[type="submit"]', f), label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Enviando…'; msg.textContent = '';
      const q = new URLSearchParams(location.search);
      const body = new FormData(f);
      body.set('page', location.href);
      body.set('utm', ['utm_source', 'utm_medium', 'utm_campaign'].map(k => q.get(k)).filter(Boolean).join(' / '));
      try {
        const res = await fetch(ROOT + 'mail.php', { method: 'POST', headers: { Accept: 'application/json' }, body });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.ok) throw new Error(data?.message || FAIL);
        track('generate_lead', { form: body.get('type'), item: body.get('branch') });
        msg.textContent = data.message; msg.classList.add('is-ok');
        f.reset();
      } catch (err) {
        msg.textContent = err instanceof TypeError ? FAIL : err.message;
        msg.classList.add('is-bad');
      } finally { btn.disabled = false; btn.textContent = label; }
    });
    f.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
  });

  /* ---- Menú móvil ---- */
  const burger = $('.burger'), nav = $('#nav');
  const setNav = on => { burger.setAttribute('aria-expanded', on); nav.classList.toggle('is-open', on); };
  burger?.addEventListener('click', () => setNav(burger.getAttribute('aria-expanded') !== 'true'));
  nav?.addEventListener('click', e => { if (e.target.closest('a,button')) setNav(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && burger) setNav(false); });

  /* ---- Vídeo del hospital ---- */
  const vbox = $('#video-modal');
  $$('[data-video]').forEach(b => b.addEventListener('click', () => {
    const v = $('video', vbox);
    v.src = `${ROOT}assets/video/${b.dataset.video}.mp4`; v.poster = `${ROOT}assets/video/${b.dataset.video}.jpg`;
    vbox.classList.toggle('is-v', 'vertical' in b.dataset);
    vbox.showModal(); v.play().catch(() => {}); track('video_open', { video: b.dataset.video });
  }));
  vbox?.addEventListener('close', () => $('video', vbox).pause());

  /* ---- Cifras que cuentan, barras que crecen y vídeo de ambiente ---- */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = (els, fn) => { const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { io.unobserve(x.target); fn(x.target); } }), { threshold: .2 }); els.forEach(x => io.observe(x)); };
  const num = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  if (!still) seen($$('[data-cuenta]'), el => {
    const to = +el.dataset.cuenta, t0 = performance.now();
    const tick = t => { const k = Math.min(1, Math.max(0, (t - t0) / 1300)); el.textContent = num(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  seen($$('.tpo'), el => el.setAttribute('data-visto', ''));
  const amb = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting && !still) x.target.play().catch(() => {}); else x.target.pause(); }));
  $$('[data-ambiente]').forEach(v => amb.observe(v));

  /* La barra inferior del móvil se retira cuando el formulario ya está a la vista */
  const dock = $('.dock');
  if (dock) { const io = new IntersectionObserver(es => {
    es.forEach(x => x.target.toggleAttribute('data-seen', x.isIntersecting));
    const seen = !!$('.lead--page[data-seen],[data-hero-form][data-seen]');
    dock.classList.toggle('is-off', seen); document.body.classList.toggle('en-formulario', seen);
  }, { threshold: .25 }); $$('.lead--page,[data-hero-form]').forEach(x => io.observe(x)); }
})();
