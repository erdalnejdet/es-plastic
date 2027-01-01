#!/usr/bin/env python3
"""Sincroniza el SEO con el contenido de las páginas.

  python3 tools/seo.py             regenera datos estructurados, metadatos y sitemap.xml
  python3 tools/seo.py --publicar  además abre las páginas a los buscadores

--publicar se niega a continuar mientras queden datos de ejemplo (data-mock).
"""
import datetime, html, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://istanbulcerrahi.com/es/'      # cambiar si las páginas se publican en otra dirección
SITE = 'https://istanbulcerrahi.com/'
HOY = datetime.date.today().isoformat()
HOSPITAL = {'@id': SITE + '#hospital'}

PAGES = {
    'cirugia-plastica': {
        'name': 'Cirugía plástica en Estambul', 'type': 'MedicalWebPage',
        'about': [{'@type': 'Thing', 'name': 'Cirugía plástica, reconstructiva y estética'}],
        'procedures': None,                    # se leen de la propia página
        'people': [],                          # añadir al cirujano cuando su nombre sea definitivo
        'citation': [('FDA: What to Know About Breast Implants', 'https://www.fda.gov/consumers/consumer-updates/what-know-about-breast-implants')],
    },
}

text = lambda h: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', h))).strip()
find = lambda rx, s: re.search(rx, s, re.S).group(1)


def graph(slug, cfg, s):
    url = f'{BASE}{slug}/'
    procs = cfg['procedures']
    if procs is None:
        procs = [(text(n), None, text(d)) for n, d in re.findall(r'<button class="it__n"[^>]*>(.*?)</button></h3><div class="it__b"><p>(.*?)</p>', s, re.S)]
    faq = re.findall(r'<details[^>]*><summary>(.*?)</summary><div class="qa">.*?<p>(.*?)</p></div></details>', s, re.S)
    nodes = [
        {'@type': cfg['type'], '@id': url + '#webpage', 'url': url, 'name': cfg['name'], 'inLanguage': 'es',
         'description': html.unescape(find(r'<meta name="description" content="([^"]+)"', s)),
         'dateModified': HOY, 'about': cfg['about'], 'publisher': HOSPITAL, 'mainEntity': {'@id': url + '#faq'},
         'breadcrumb': {'@id': url + '#breadcrumb'}, 'primaryImageOfPage': f'{BASE}{slug}/compartir.jpg',
         'speakable': {'@type': 'SpeakableSpecification', 'cssSelector': ['h1', '.res__p']},
         'mentions': [{'@id': f'{url}#proc-{i}'} for i in range(1, len(procs) + 1)],
         'citation': [{'@type': 'CreativeWork', 'name': n, 'url': u} for n, u in cfg['citation']]},
        {'@type': 'Hospital', '@id': HOSPITAL['@id'], 'name': 'İstanbul Cerrahi Hastanesi', 'url': SITE,
         'logo': BASE + 'assets/logo.webp', 'image': BASE + 'assets/video/hastane.jpg', 'telephone': '+902122969450',
         'address': {'@type': 'PostalAddress', 'streetAddress': 'Fulya, Ferah Sokağı No: 22', 'addressLocality': 'Şişli',
                     'addressRegion': 'İstanbul', 'postalCode': '34365', 'addressCountry': 'TR'},
         'hasMap': 'https://www.google.com/maps/search/?api=1&query=%C4%B0stanbul+Cerrahi+Hastanesi+Ferah+Sokak+22+%C5%9Ei%C5%9Fli',
         'sameAs': ['https://www.instagram.com/istanbulcerrahihastanesi/', 'https://www.facebook.com/istanbulcerrahihastanesi', 'https://www.youtube.com/@istanbulcerrahi']},
        {'@type': 'BreadcrumbList', '@id': url + '#breadcrumb', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'İstanbul Cerrahi', 'item': SITE},
            {'@type': 'ListItem', 'position': 2, 'name': cfg['name'], 'item': url}]},
    ]
    for i, (n, alt, d) in enumerate(procs, 1):
        nodes.append({'@type': 'MedicalProcedure', '@id': f'{url}#proc-{i}', 'name': n, **({'alternateName': alt} if alt else {}),
                      'description': d, 'procedureType': 'https://schema.org/SurgicalProcedure'})
    for pid, n, job, knows in cfg['people']:
        nodes.append({'@type': 'Person', '@id': f'{SITE}#{pid}', 'name': n, 'honorificPrefix': 'Prof. Dr.', 'jobTitle': job,
                      'worksFor': HOSPITAL, 'knowsAbout': knows})
    nodes.append({'@type': 'FAQPage', '@id': url + '#faq', 'inLanguage': 'es', 'mainEntity': [
        {'@type': 'Question', 'name': text(q), 'acceptedAnswer': {'@type': 'Answer', 'text': text(a)}} for q, a in faq]})
    return {'@context': 'https://schema.org', '@graph': nodes}


def head(slug, s):
    """Etiquetas para compartir y para idiomas, escritas entre dos marcas para poder regenerarlas."""
    url, img = f'{BASE}{slug}/', f'{BASE}{slug}/compartir.jpg'
    t = find(r'<meta property="og:title" content="([^"]+)"', s)
    d = find(r'<meta property="og:description" content="([^"]+)"', s)
    tags = [f'<link rel="alternate" hreflang="es" href="{url}">']
    tags += ['<meta property="og:site_name" content="İstanbul Cerrahi Hastanesi">', f'<meta property="og:image" content="{img}">',
             '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
             f'<meta property="og:image:alt" content="{t}">', '<meta name="twitter:card" content="summary_large_image">',
             f'<meta name="twitter:title" content="{t}"><meta name="twitter:description" content="{d}"><meta name="twitter:image" content="{img}">',
             f'<link rel="alternate" type="text/plain" href="{BASE}llms.txt" title="Resumen para asistentes de IA">']
    block = '<!-- seo -->\n' + '\n'.join(tags) + '\n<!-- /seo -->'
    if '<!-- seo -->' in s:
        return re.sub(r'<!-- seo -->.*?<!-- /seo -->', lambda _: block, s, flags=re.S)
    return s.replace('<link rel="icon"', block + '\n<link rel="icon"', 1)


def main():
    publish, pending = '--publicar' in sys.argv, []
    files = {slug: ROOT / slug / 'index.html' for slug in PAGES}
    if publish:
        for slug, f in files.items():
            s = f.read_text(encoding='utf-8')
            n = s.count('data-mock') + s.count('Texto de ejemplo') + s.count('class="muestra"')
            if n: pending.append(f'{slug}: {n} datos de ejemplo')
        if pending:
            sys.exit('No se publica. Quedan datos de ejemplo:\n  ' + '\n  '.join(pending))
    for slug, f in files.items():
        s = head(slug, f.read_text(encoding='utf-8'))
        ld = json.dumps(graph(slug, PAGES[slug], s), ensure_ascii=False).replace('</', '<\\/')
        s, n = re.subn(r'(<script type="application/ld\+json">).*?(</script>)', lambda m: m[1] + ld + m[2], s, count=1, flags=re.S)
        assert n == 1, slug
        if publish:
            s = re.sub(r'<!-- Datos de ejemplo:.*?-->\n', '', s)
            s = s.replace('content="noindex, nofollow"', 'content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"')
        f.write_text(s, encoding='utf-8')
    urls = ''.join(f'''  <url>
    <loc>{BASE}{slug}/</loc>
    <lastmod>{HOY}</lastmod>
    <image:image><image:loc>{BASE}{slug}/compartir.jpg</image:loc></image:image>
  </url>
''' for slug in PAGES)
    (ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + urls + '</urlset>\n', encoding='utf-8')
    print('Listo.', 'Páginas abiertas a los buscadores.' if publish else 'Siguen en noindex.')


main()
