import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  normalizarUrlCanonica,
  formatearTituloSeo,
  contextoPublicacionDesdeHub,
  formatearTituloPublicacionSeo,
  formatearMetaSeo,
  enriquecerJsonLdGoogle,
  OG_IMAGE_URL,
  OG_IMAGE_WIDTH,
  OG_IMAGE_HEIGHT,
  LOGO_IMAGE_URL,
  LOGO_IMAGE_WIDTH,
  LOGO_IMAGE_HEIGHT
} from './seo';
import { crearCatalogo, nombreHub } from './catalogo';
import { GUIAS_EDITORIALES } from '../data/guias';
import { PAISES_HITOS, formatearAnioHistorico, formatearFechaHitoSinAnio } from '../data/hitos-historicos';
import { DICIEMBRE_DIAS } from '../data/diciembre-dias';
import { ENERO_DIAS } from '../data/enero-dias';

function cargarDatosCompletos() {
  const base = JSON.parse(fs.readFileSync(path.resolve('data/contenido.json'), 'utf8'));
  const dir = path.resolve('data/categorias');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  let all = [...base];
  for (const f of files) {
    all = all.concat(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  }
  return all;
}

test('normalizarUrlCanonica elimina query strings, hashes y asegura barra final consistente', () => {
  assert.equal(normalizarUrlCanonica('/'), 'https://paracumpleanos.com/');
  assert.equal(normalizarUrlCanonica('/calendario?mes=12&dia=25'), 'https://paracumpleanos.com/calendario/');
  assert.equal(normalizarUrlCanonica('/feliz-cumpleanos-mama#frases'), 'https://paracumpleanos.com/feliz-cumpleanos-mama/');
  assert.equal(normalizarUrlCanonica('guias//como-escribir'), 'https://paracumpleanos.com/guias/como-escribir/');
  assert.equal(normalizarUrlCanonica('/rss.xml'), 'https://paracumpleanos.com/rss.xml');
});

test('formatearTituloSeo mantiene marca cuando cabe, evita desbordes y nunca corta palabras a la mitad', () => {
  const corto = formatearTituloSeo('Feliz cumpleaños mamá');
  assert.equal(corto, 'Feliz cumpleaños mamá - ParaCumpleanos');
  assert.ok(corto.length <= 60);

  const largo = formatearTituloSeo(
    'Un brindis tranquilo por los años vividos con alegría en compañía de toda la familia querida'
  );
  assert.ok(largo.length <= 64, `Titulo largo excede 64 chars: ${largo.length}`);
  assert.ok(!/[-–—·|]$/.test(largo));
  assert.ok(!/(?<![a-záéíóúüñ])(de|del|en|con|a|al|para|por|sin|y|el|la)$/i.test(largo), `Termino en preposicion: ${largo}`);

  const conMarcaLarga = formatearTituloSeo('Herramientas: banderines A4, edad, acróstico y duelo - ParaCumpleanos');
  assert.ok(conMarcaLarga.length <= 64);
  assert.equal(conMarcaLarga, 'Herramientas: banderines A4, edad, acróstico y duelo');
});

test('contextoPublicacionDesdeHub y formatearTituloPublicacionSeo agregan contexto solo cuando falta y sin recortar el titulo base', () => {
  assert.equal(contextoPublicacionDesdeHub({ slug: 'feliz-cumpleanos-mama', grupo: 'familia', destinatario: 'mamá' }), 'Para mamá');
  assert.equal(contextoPublicacionDesdeHub({ slug: 'condolencias', grupo: 'duelo_recuerdos', destinatario: 'condolencias' }), 'Condolencias');
  assert.equal(contextoPublicacionDesdeHub({ slug: 'bodas-de-plata', grupo: 'aniversarios', destinatario: 'esposos' }), 'Bodas de Plata');
  assert.equal(contextoPublicacionDesdeHub({ slug: 'carta-para-mi-hija', grupo: 'cartas', destinatario: 'hija' }), 'Carta para hija');
  assert.equal(contextoPublicacionDesdeHub({ slug: 'motivaciones', grupo: 'frases', destinatario: 'general' }), 'Motivación diaria');

  const sinCtxConMarca = formatearTituloPublicacionSeo('Abrazos para cada mañana', 'Para mamá');
  assert.equal(sinCtxConMarca, 'Abrazos para cada mañana · Para mamá - ParaCumpleanos');
  assert.ok(sinCtxConMarca.length <= 60);

  const sinCtxSinMarca = formatearTituloPublicacionSeo('El abrazo que sostiene cada mañana', 'Para mamá');
  assert.equal(sinCtxSinMarca, 'El abrazo que sostiene cada mañana · Para mamá');
  assert.ok(sinCtxSinMarca.length <= 64);

  const yaTieneCtx = formatearTituloPublicacionSeo('Gracias por cada mañana, mamá', 'Para mamá');
  assert.equal(yaTieneCtx, 'Gracias por cada mañana, mamá - ParaCumpleanos');

  const largoSinCorte = formatearTituloPublicacionSeo(
    'Un brindis especial para celebrar este año junto a la familia',
    'Para mamá'
  );
  assert.equal(largoSinCorte, 'Un brindis especial para celebrar este año junto a la familia');
  assert.ok(!largoSinCorte.includes('· Para mamá'));
});

test('formatearMetaSeo prefiere oracion completa, enriquece textos breves y respeta limite 120-158', () => {
  const breve = formatearMetaSeo(
    'Feliz cumpleaños mamá, te quiero mucho.',
    'Feliz cumpleaños mamá. Editá nombre, posdata y firma gratis.'
  );
  assert.ok(breve.length >= 60 && breve.length <= 158);
  assert.ok(breve.includes('Feliz cumpleaños mamá, te quiero mucho.'));

  const dosOraciones = formatearMetaSeo(
    'Hoy celebramos tu vida con alegría enorme y gratitud profunda por cada día compartido en familia. Que nunca falten abrazos sinceros ni motivos para brindar en tu mesa junto a quienes más querés.'
  );
  assert.ok(dosOraciones.length >= 90 && dosOraciones.length <= 158);
  assert.ok(dosOraciones.endsWith('.'), `Debio cerrar en oracion completa: ${dosOraciones}`);
});

test('enriquecerJsonLdGoogle asegura image 1200x630 y logo ImageObject en Article y Organization', () => {
  const salida = enriquecerJsonLdGoogle([
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: 'Prueba SEO',
      publisher: { '@type': 'Organization', name: 'ParaCumpleanos' }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'ParaCumpleanos',
      logo: LOGO_IMAGE_URL
    }
  ]);

  assert.equal(salida[0].image.url, OG_IMAGE_URL);
  assert.equal(salida[0].image.width, OG_IMAGE_WIDTH);
  assert.equal(salida[0].image.height, OG_IMAGE_HEIGHT);
  assert.equal(salida[0].publisher.logo.url, LOGO_IMAGE_URL);
  assert.equal(salida[0].publisher.logo.width, LOGO_IMAGE_WIDTH);
  assert.equal(salida[0].publisher.logo.height, LOGO_IMAGE_HEIGHT);

  assert.equal(salida[1].logo['@type'], 'ImageObject');
  assert.equal(salida[1].logo.width, 422);
  assert.equal(salida[1].logo.height, 142);
});

test('recurso public/og-paracumpleanos.png existe con dimensiones PNG validas 1200x630', () => {
  const ogPath = path.resolve('public/og-paracumpleanos.png');
  assert.ok(fs.existsSync(ogPath), 'Falta public/og-paracumpleanos.png');
  const buf = fs.readFileSync(ogPath);
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Debe ser PNG valido');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  assert.equal(width, 1200);
  assert.equal(height, 630);
});

test('auditoria global de titulos y meta descriptions en todo el catalogo, paises, guias, diciembre y enero', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);

  for (const h of cat.hubs) {
    const t = formatearTituloSeo(h.titulo);
    const d = formatearMetaSeo(h.meta);
    assert.ok(t.length >= 18 && t.length <= 64, `Titulo hub fuera de rango (${h.slug}): ${t.length}`);
    assert.ok(d.length >= 100 && d.length <= 165, `Meta hub fuera de rango (${h.slug}): ${d.length}`);
  }

  for (const m of cat.todosMensajes) {
    const h = cat.hubDe(m);
    const t = formatearTituloPublicacionSeo(m.titulo, contextoPublicacionDesdeHub(h));
    const d = formatearMetaSeo(m.texto, `${nombreHub(h)}. Editá nombre, posdata y firma gratis.`);
    assert.ok(t.length >= 15 && t.length <= 64, `Titulo msg excede 64 (${m.slug}): ${t.length}`);
    assert.ok(d.length >= 90 && d.length <= 158, `Meta msg fuera de rango (${m.slug}): ${d.length}`);
  }

  for (const p of PAISES_HITOS) {
    const fecha = formatearFechaHitoSinAnio(p.hitoPrincipal.dia, p.hitoPrincipal.mes);
    const anio = formatearAnioHistorico(p.hitoPrincipal.anioHistorico);
    const baseTit = `${p.nombre}: qué se festeja el ${fecha} (${anio})`;
    const t = formatearTituloSeo(baseTit);
    assert.ok(t.length <= 64, `Pais titulo excede 64 (${p.slug}): ${t.length}`);
    assert.ok(!/^[a-z]/i.test(t) || !t.endsWith('d') || t.length === baseTit.length, `Revision corte limpio en ${p.slug}`);
  }

  for (const g of GUIAS_EDITORIALES) {
    const t = formatearTituloSeo(g.seoTitle);
    const d = formatearMetaSeo(g.descripcion);
    assert.ok(t.length >= 40 && t.length <= 64, `Guia titulo fuera de rango (${g.slug}): ${t.length}`);
    assert.ok(d.length >= 120 && d.length <= 160, `Guia meta fuera de rango (${g.slug}): ${d.length}`);
  }

  for (const dia of [...DICIEMBRE_DIAS, ...ENERO_DIAS]) {
    const tDia = formatearTituloSeo(dia.seoTitle);
    assert.ok(tDia.length <= 64, `Dia ${dia.fechaCorta} titulo excede 64: ${tDia.length}`);
    for (const m of dia.mensajes) {
      const tPub = formatearTituloPublicacionSeo(m.titulo, dia.fechaCorta);
      const dPub = formatearMetaSeo(m.texto, `${dia.fechaCorta} · ${m.tonoLabel}. Editá nombre y descargá la tarjeta gratis.`);
      assert.ok(tPub.length <= 64, `Pub ${m.slug} titulo excede 64: ${tPub.length}`);
      assert.ok(dPub.length >= 90 && dPub.length <= 158, `Pub ${m.slug} meta fuera de rango: ${dPub.length}`);
    }
  }
});

test('Base.astro y static-renderer.ts no emiten meta keywords y exponen og:image 1200x630', () => {
  const baseSrc = fs.readFileSync(path.resolve('src/layouts/Base.astro'), 'utf8');
  const staticSrc = fs.readFileSync(path.resolve('src/lib/static-renderer.ts'), 'utf8');
  assert.ok(!/meta name="keywords"/i.test(baseSrc));
  assert.ok(!/meta name="keywords"/i.test(staticSrc));
  assert.ok(baseSrc.includes('og:image:width'));
  assert.ok(staticSrc.includes('og:image:width'));
  assert.ok(baseSrc.includes('{!noindex ? <link rel="canonical" href={url} /> : null}'));
  assert.ok(staticSrc.includes("opts.noindex ? '' : `<link rel=\"canonical\" href=\"${urlEsc}\" />`"));
  assert.ok(baseSrc.includes('<meta name="business-profile-verification" content="y9JWQm1F05qaBsfuqxyjTAy17bi9zDw8GzH2za13PSM" />'));
  assert.ok(staticSrc.includes('<meta name="business-profile-verification" content="y9JWQm1F05qaBsfuqxyjTAy17bi9zDw8GzH2za13PSM" />'));
  assert.ok(baseSrc.includes('<meta name="p:domain_verify" content="70d0bdb183fd17d90ab42812b2861676" />'));
  assert.ok(staticSrc.includes('<meta name="p:domain_verify" content="70d0bdb183fd17d90ab42812b2861676" />'));
  assert.ok(baseSrc.includes('href="https://www.pinterest.com/paracumpleanos/"'));
  assert.ok(staticSrc.includes('href="https://www.pinterest.com/paracumpleanos/"'));
  assert.ok(baseSrc.includes('data-pin-do="buttonFollow"'));
  assert.ok(staticSrc.includes('data-pin-do="buttonFollow"'));
  assert.equal((baseSrc.match(/assets\.pinterest\.com\/js\/pinit\.js/g) || []).length, 1);
  assert.equal((staticSrc.match(/assets\.pinterest\.com\/js\/pinit\.js/g) || []).length, 1);
});

test('sobre-nosotros.astro cumple transparencia SQEG sin inventar autores ficticios', () => {
  const src = fs.readFileSync(path.resolve('src/pages/sobre-nosotros.astro'), 'utf8');
  assert.ok(src.includes("'@type': 'AboutPage'"));
  assert.ok(src.includes('publishingPrinciples'));
  assert.ok(src.includes('id="criterio-editorial"'));
  assert.ok(src.includes('ca-pub-7756135514831267'));
  assert.ok(src.includes('lamieldehorus@gmail.com'));
  assert.ok(src.includes('/tarot-egipcio/') && src.includes('/horoscopo/'));
  assert.ok(src.includes('/condolencias/'));
  assert.ok(!/Lic\.|Dr\.|Dra\.|Psic\.|Astrólogo/i.test(src));
});

test('404.astro indexa todas las secciones clave y mantiene noindex', () => {
  const src = fs.readFileSync(path.resolve('src/pages/404.astro'), 'utf8');
  assert.ok(src.includes('noindex={true}'));
  for (const sym of ['PAISES_HITOS', 'GUIAS_EDITORIALES', 'ZODIACOS', 'TAROT_MAYORES_22', '/calendario/', '/herramientas/', '/contacto/']) {
    assert.ok(src.includes(sym), `404.astro debe incluir ${sym}`);
  }
  assert.ok(src.includes('/categorias/?q='));
});

test('categorias.astro incluye estado de filtro, fallback sin resultados, Tarot Egipcio y soporte ?q=', () => {
  const src = fs.readFileSync(path.resolve('src/pages/categorias.astro'), 'utf8');
  assert.ok(src.includes('id="cats-filtro-estado"'));
  assert.ok(src.includes('id="cats-vacio"'));
  assert.ok(src.includes('id="cats-vacio-reset"'));
  assert.ok(src.includes('/tarot-egipcio/'));
  assert.ok(src.includes("params.get('q')"));
});

test('tarot-egipcio, horoscopo y hitos-historicos exponen alcance editorial, respuesta rapida y grilla antes del personalizador', () => {
  const tarotIdx = fs.readFileSync(path.resolve('src/pages/tarot-egipcio/index.astro'), 'utf8');
  const tarotArc = fs.readFileSync(path.resolve('src/pages/tarot-egipcio/[arcano].astro'), 'utf8');
  const horIdx = fs.readFileSync(path.resolve('src/pages/horoscopo/index.astro'), 'utf8');
  const horSig = fs.readFileSync(path.resolve('src/pages/horoscopo/[signo].astro'), 'utf8');
  const hitosIdx = fs.readFileSync(path.resolve('src/pages/hitos-historicos/index.astro'), 'utf8');
  const hitosPais = fs.readFileSync(path.resolve('src/pages/hitos-historicos/[pais].astro'), 'utf8');

  for (const s of [tarotIdx, tarotArc, horIdx, horSig, hitosIdx]) {
    assert.ok(s.includes('aviso-editorial-nota'));
  }
  for (const s of [tarotIdx, tarotArc, horIdx, horSig, hitosPais]) {
    assert.ok(s.includes('autor-bio-box'));
    assert.ok(s.includes('/sobre-nosotros/#criterio-editorial'));
  }
  assert.ok(hitosPais.includes('class="respuesta-directa"'));
  assert.ok(tarotArc.indexOf('id="tarot-grilla-dedicatorias"') < tarotArc.indexOf('id="personalizar-arcano"'));
  assert.ok(horSig.indexOf('id="hor-grilla-signo"') < horSig.indexOf('id="personalizar-signo"'));
});

test('paginas de detalle priorizan el mensaje principal antes del personalizador y portada destaca MC', () => {
  const slugAstro = fs.readFileSync(path.resolve('src/pages/[slug].astro'), 'utf8');
  const staticTs = fs.readFileSync(path.resolve('src/lib/static-renderer.ts'), 'utf8');
  const dicMsg = fs.readFileSync(path.resolve('src/pages/diciembre/[dia]/[slug].astro'), 'utf8');
  const eneMsg = fs.readFileSync(path.resolve('src/pages/enero/[dia]/[slug].astro'), 'utf8');
  const indexAstro = fs.readFileSync(path.resolve('src/pages/index.astro'), 'utf8');

  assert.ok(slugAstro.indexOf('class="contexto-frase-cosmico"') < slugAstro.indexOf('id="mensaje-detalle-bloque"'));
  assert.ok(slugAstro.indexOf('id="mensaje-detalle-bloque"') < slugAstro.indexOf('<PersonalizadorTarjeta modo="mensaje"'));
  assert.ok(staticTs.indexOf('id="mensaje-detalle-bloque"') < staticTs.indexOf('${persHtml}') || staticTs.indexOf('id="mensaje-detalle-bloque"') < staticTs.indexOf('persHtml +'));
  assert.ok(dicMsg.indexOf('id="mensaje-detalle-bloque"') < dicMsg.indexOf('<PersonalizadorTarjeta modo="mensaje"'));
  assert.ok(eneMsg.indexOf('id="mensaje-detalle-bloque"') < eneMsg.indexOf('<PersonalizadorTarjeta modo="mensaje"'));

  assert.ok(indexAstro.indexOf('id="frases-destacadas"') < indexAstro.indexOf('id="sobre-esta-web"'));
  assert.ok(indexAstro.includes('/sobre-nosotros/#criterio-editorial'));
  assert.ok(indexAstro.includes("'/categorias/?q='"));
});

