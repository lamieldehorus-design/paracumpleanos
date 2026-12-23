import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  crearCatalogo,
  ordenarMasRecientePrimero,
  GRUPOS,
  metaDe,
  nombreHub,
  migasLd,
  construirSetIndexables,
  generarUrlsSitio,
  construirUrlsPilaresCategorias,
  construirMapaPrioridadesSitemap,
  construirMapaLastmodSitemap,
  generarSitemapXml,
  POR_PAGINA,
  RELACIONADAS,
  HERMANAS
} from './catalogo';
import { GUIAS_EDITORIALES } from '../data/guias';
import { ZODIACOS, MESES_CON_SIGNOS } from './horoscopo';
import { PAISES_HITOS, HITOS_MUNDIALES, hitosPaisesPorDiaMes } from '../data/hitos-historicos';
import { TAROT_78_ARCANOS, TAROT_MAYORES_22, TAROT_TIRADAS } from '../data/tarot-egipcio';
import {
  DICIEMBRE_DIAS,
  DIAS_DICIEMBRE_NUMS,
  DICIEMBRE_HUB_FAQS,
  TODOS_MENSAJES_DICIEMBRE,
  URLS_PUBLICACIONES_DICIEMBRE
} from '../data/diciembre-dias';
import {
  ACTUALIZADO_DICIEMBRE,
  URL_CATEGORIA_DICIEMBRE,
  signoEsperadoDiciembre,
  estacionEsperadaDiciembre,
  urlDiaDiciembre,
  urlPublicacionDiciembre
} from './diciembre-dias';
import {
  ENERO_DIAS,
  DIAS_ENERO_NUMS,
  ENERO_HUB_FAQS,
  TODOS_MENSAJES_ENERO,
  URLS_PUBLICACIONES_ENERO
} from '../data/enero-dias';
import {
  ACTUALIZADO_ENERO,
  URL_CATEGORIA_ENERO,
  signoEsperadoEnero,
  estacionEsperadaEnero,
  urlDiaEnero,
  urlPublicacionEnero
} from './enero-dias';
import {
  obtenerResumenFechaSinAnio,
  generarIndiceCalendarioAnualSinAnio,
  generarPublicacionesPorMesCalendario
} from './calendario';
import {
  normalizarAniosAniversario,
  adaptarTextoAniosAniversario,
  construirEtiquetaAnios
} from './aniversario-personalizable';
import {
  rankearGuiasPorPopularidad,
  seleccionarPoolPopularMixto
} from './popularidad';
import {
  TEMAS_TARJETA,
  ICONOS_TARJETA,
  TIPOGRAFIAS_TARJETA,
  FORMATOS_TARJETA,
  limpiarCampoTexto,
  personalizarTexto,
  resumirTextoCard,
  prepararParrafosTarjeta
} from './personalizador';
import {
  clasificarMensaje,
  calcularFiltrosHub,
  extraerCitaDestacada,
  guiaRelacionadaParaHub,
  editorialHubCompleto,
  guiaAdaptacionMensaje,
  explicacionCosmicaMensaje,
  editorialPaginaHub
} from './editorial';
import {
  INDEXNOW_HOST,
  INDEXNOW_KEY,
  INDEXNOW_KEY_LOCATION,
  INDEXNOW_MAX_BATCH,
  extraerUrlsDeSitemap,
  construirPayloadsIndexNow
} from './indexnow';
import {
  WEBSUB_HUB,
  SITEMAP_URL,
  FEED_URL,
  generarRssXml,
  parsearCredencialesGsc,
  construirJwtGsc,
  construirEndpointsGsc
} from './google-notify';
import {
  REDIRECCIONES_POSTS,
  REDIRECCIONES_RAIZ_LEGADAS,
  REDIRECCIONES_PUBLICACIONES,
  sugerirHubParaRutaLegada
} from './redirecciones-legadas';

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

test('catalogo contiene 1000 categorias en 14 grupos (70 por mes, 40 en banderines, 50 en el resto) y 50230 mensajes todos unicos', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);

  assert.equal(GRUPOS.length, 14, `Se esperaban 14 grupos tematicos, hay ${GRUPOS.length}`);
  assert.equal(cat.hubs.length, 1000, `Se esperaban 1000 hubs, hay ${cat.hubs.length}`);
  assert.ok(cat.hubsPorSlug.has('motivaciones'), 'Debe existir el hub /motivaciones/');
  assert.ok(cat.hubsPorSlug.has('condolencias'), 'Debe existir el hub /condolencias/');
  assert.ok(cat.hubsPorSlug.has('frases-tristes-para-recordar-momentos'), 'Debe existir hub recuerdos tristes');
  assert.ok(cat.hubsPorSlug.has('frases-de-nostalgia-y-recuerdos'), 'Debe existir hub nostalgia y recuerdos');
  assert.ok(cat.hubsPorSlug.has('mensajes-cuando-extranas-a-alguien'), 'Debe existir hub cuando extranas a alguien');
  assert.ok(cat.hubsPorSlug.has('banderines-de-cumpleanos-para-imprimir'), 'Debe existir hub banderines');
  assert.ok(cat.hubsPorSlug.has('mas-de-10-anos-de-novios'), 'Debe existir hub personalizable +10 anos de novios');
  assert.ok(cat.hubsPorSlug.has('cumpleanos-en-junio'), 'Debe existir el hub /cumpleanos-en-junio/');
  assert.ok(cat.hubsPorSlug.has('feliz-san-valentin'), 'Debe existir el hub /feliz-san-valentin/');
  assert.ok(cat.hubsPorSlug.has('feliz-dia-de-la-virgen'), 'Debe existir el hub /feliz-dia-de-la-virgen/');
  assert.ok(cat.hubsPorSlug.has('frases-para-el-arbolito-de-navidad'), 'Debe existir el hub /frases-para-el-arbolito-de-navidad/');
  assert.ok(cat.hubsPorSlug.has('mensajes-de-feliz-navidad'), 'Debe existir el hub /mensajes-de-feliz-navidad/');
  assert.ok(cat.hubsPorSlug.has('frases-de-fin-de-ano'), 'Debe existir el hub /frases-de-fin-de-ano/');
  assert.ok(cat.hubsPorSlug.has('frases-comienzo-de-ano-nuevo'), 'Debe existir el hub /frases-comienzo-de-ano-nuevo/');
  assert.ok(cat.hubsPorSlug.has('feliz-cumpleanos-en-italiano'), 'Debe existir el hub /feliz-cumpleanos-en-italiano/');
  assert.ok(cat.hubsPorSlug.has('aniversario-luctuoso-recuerdos-serenos'), 'Debe existir el hub /aniversario-luctuoso-recuerdos-serenos/');
  assert.equal((cat.hubsPorGrupo.get('duelo_recuerdos') || []).length, 17, 'duelo_recuerdos debe tener 17 categorias');
  assert.equal((cat.hubsPorGrupo.get('aniversarios') || []).length, 27, 'aniversarios debe tener 27 categorias');
  assert.equal(cat.todosMensajes.length, 50230, `Se esperaban 50230 mensajes, hay ${cat.todosMensajes.length}`);
  assert.equal(
    new Set(cat.todosMensajes.map((m) => String(m.texto || '').trim())).size,
    50230,
    'Todos los 50230 mensajes deben tener cuerpo unico sin duplicados'
  );

  for (const hub of cat.hubs) {
    const msgs = cat.mensajesDe(hub.slug);
    const esperado =
      hub.slug === 'banderines-de-cumpleanos-para-imprimir'
        ? 40
        : hub.grupo === 'meses'
        ? 70
        : 50;
    assert.equal(msgs.length, esperado, `Hub ${hub.slug} debe tener ${esperado} mensajes, tiene ${msgs.length}`);
    assert.ok(hub.titulo.length <= 60, `Hub ${hub.slug} excede 60 chars en titulo: ${hub.titulo.length}`);
    assert.ok(hub.meta.length >= 120 && hub.meta.length <= 165, `Hub ${hub.slug} meta fuera de rango: ${hub.meta.length}`);
  }
});

test('interlinks garantizan 8 relacionadas y 6 hermanas por pagina', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const sampleMsg = cat.todosMensajes[0];
  const rels = cat.relacionadasDe(sampleMsg);
  assert.equal(rels.length, RELACIONADAS);
  assert.ok(!rels.some((r) => r.slug === sampleMsg.slug));

  const hub = cat.hubDe(sampleMsg);
  assert.ok(hub);
  const her = cat.hermanasDe(hub);
  assert.equal(her.length, HERMANAS);
  assert.ok(!her.some((h) => h.slug === hub.slug));

  const chips = cat.hubsPrincipales.slice(0, 25).map((h) => h.destinatario);
  assert.equal(new Set(chips).size, 25, 'hubsPrincipales debe tener 25 destinatarios unicos');

  assert.equal(Math.ceil(cat.mensajesDe(hub.slug).length / POR_PAGINA), 5);
});

test('helpers SEO metaDe, nombreHub y migasLd formatean correctamente', () => {
  const m = metaDe('Un texto de prueba '.repeat(15), 155);
  assert.ok(m.length <= 155);
  assert.ok(m.endsWith('…'));

  assert.equal(nombreHub({ keyword: 'feliz cumpleaños mamá', destinatario: 'mamá' }), 'Feliz cumpleaños mamá');

  const ld = migasLd([{ name: 'Inicio', url: 'https://paracumpleanos.com/' }]);
  assert.equal(ld['@type'], 'BreadcrumbList');
  assert.equal(ld.itemListElement[0].position, 1);
});

test('descripciones lead, seoTitulo y seoTexto son unicos y ningun titulo queda truncado', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);

  assert.equal(new Set(cat.hubs.map((h) => h.lead)).size, 1000, 'Cada categoria debe tener una descripcion lead unica');
  assert.equal(new Set(cat.hubs.map((h) => h.seoTitulo)).size, 1000, 'Cada categoria debe tener un seoTitulo unico');
  assert.equal(new Set(cat.hubs.map((h) => h.seoTexto)).size, 1000, 'Cada categoria debe tener un seoTexto unico');
  assert.equal(new Set(cat.hubs.map((h) => h.titulo)).size, 1000, 'Cada categoria debe tener un titulo unico');

  const cortePrep = /(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])(de|del|en|con|a|al|para|por|sin|y|el|la|los|las|un|una|tu|su)$/i;
  for (const h of cat.hubs) {
    assert.ok(!cortePrep.test(h.titulo.trim()), `Hub ${h.slug} termina en preposicion/articulo: "${h.titulo}"`);
    assert.ok((h.lead || '').length >= 300, `Hub ${h.slug} lead demasiado corto: ${(h.lead || '').length}`);
    assert.ok((h.lead || '').split('\n\n').length >= 2, `Hub ${h.slug} lead debe tener al menos 2 parrafos`);
    assert.ok((h.seoTexto || '').length >= 400, `Hub ${h.slug} seoTexto demasiado corto: ${(h.seoTexto || '').length}`);
    assert.ok((h.seoTexto || '').split('\n\n').length >= 3, `Hub ${h.slug} seoTexto debe tener 3 parrafos`);
    if (/fallecid|hasta-el-cielo|condolencias|pesame|consuelo|luctuoso|tristes|nostalgia|extranas/.test(h.slug) || h.grupo === 'duelo_recuerdos') {
      const seoBlob = `${h.lead} ${h.seoTitulo} ${h.seoTexto}`;
      assert.ok(!/(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])(torta|pastel|soplá|velas|fiesta|festej\w*|brindis|regalos)(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])/i.test(seoBlob), `Hub de duelo/recuerdos ${h.slug} contiene palabra festiva en lead/seo`);
    }
    if (/^(?!.*luctuoso).*(meses-de-novios|ano-de-novios|anos-de-novios|bodas-de-|aniversario)/.test(h.slug)) {
      const seoBlob = `${h.lead} ${h.seoTitulo} ${h.seoTexto}`;
      assert.ok(!/cumpleaños/i.test(seoBlob), `Hub de aniversario ${h.slug} menciona cumpleaños en lead/seo`);
    }
  }
  const rxBrokenPlantilla =
    /\([^)]*texto\s*\d+\)|^\s*Mi amor\s*\(|Al llegar a estos\s+(?:novios|pareja|novio|novia)|^Para\s+[^:\n]{1,35}\s+en su día:|tu lugar tan querida(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])|\bQuerida\s+(papá|papa|hermano|hijo|novio|esposo|amigo)(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])|\bQuerido\s+(mamá|mama|abuela|hermana|hija|novia|esposa|amiga)(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])|al cumplir\s+\d+\s+más\b|\bpara[ \t]+(mamá|papá|abuela|abuelo|hermana|hermano|hija|hijo|amiga|amigo|novia|novio|esposa|esposo|prima|primo|sobrina|sobrino|tía|tío)[ \t]+para\b/i;
  const rxSubjVerbPlural =
    /(Quienes te conocemos en lo cotidiano|Quienes vivimos de cerca tu día a día|Tu familia y quienes te eligen de verdad|Nuestros afectos más cercanos)\s+(sabe|nota|agradece|valora|reconoce|descansa|guarda|confirma|celebra|recuerda)\b/;
  const rxSlopCatalogo =
    /(hondo entusiasmo|sonrisa genuina|multiplica la chispa|multiplica nuestra plenitud|senderos claros|hermoso sendero|compartir sendero|impulso genuino|mirada serena|gratitud viva|gratitud genuina|vuelta al sol|salud firme|proyectos lindos)/i;
  const freqOraciones = new Map<string, number>();

  for (const m of cat.todosMensajes) {
    assert.ok(m.titulo.length <= 60, `Mensaje ${m.slug} excede 60 chars en titulo: ${m.titulo.length}`);
    assert.ok(
      !m.texto.trim().toLowerCase().startsWith(m.titulo.trim().toLowerCase()),
      `Mensaje ${m.slug} repite literalmente el titulo al inicio del texto`
    );
    assert.ok(!cortePrep.test(m.titulo.trim()), `Mensaje ${m.slug} termina en preposicion/articulo: "${m.titulo}"`);
    assert.ok(!/\{[a-zA-Z0-9_]+\}/.test(m.titulo + ' ' + m.texto), `Mensaje ${m.slug} contiene token sin resolver`);
    assert.ok(!/,\s*quien cumple\b|quien cumple\s+de\s+alma|\bpara quien cumple:/i.test(m.texto), `Mensaje ${m.slug} contiene vocativo literal "quien cumple"`);
    assert.ok(!/Querida persona especial/i.test(m.texto), `Mensaje ${m.slug} contiene saludo generico "Querida persona especial"`);
    assert.ok(!/\(\d+\/36 para [^)]+\)/.test(m.texto), `Mensaje ${m.slug} contiene marcador interno (/36 para ...)`);
    assert.ok(!/\b([a-záéíóúüñ]{2,})\s+\1\b/i.test(m.texto), `Mensaje ${m.slug} tiene palabra duplicada consecutiva`);
    assert.ok(!/de corazón\.\s+Deseo de corazón/i.test(m.texto), `Mensaje ${m.slug} repite "de corazon" pegado`);
    assert.ok(!/(,\s+(hija|hijo|mamá|papá|hermana|hermano|amiga|amigo|novia|novio|esposa|esposo|abuela|abuelo|prima|primo)\.\s+Cuando pienso en tu cumpleaños),\s+\2,/i.test(m.texto), `Mensaje ${m.slug} repite vocativo en oraciones seguidas`);
    assert.ok(!/^amor,\s*\n/.test(m.texto), `Mensaje ${m.slug} inicia con "amor," en minuscula`);
    assert.ok(!rxBrokenPlantilla.test(m.titulo) && !rxBrokenPlantilla.test(m.texto), `Mensaje ${m.slug} conserva error de plantilla`);
    assert.ok(!rxSubjVerbPlural.test(m.texto), `Mensaje ${m.slug} tiene discordancia sujeto-verbo plural`);
    assert.ok(!rxSlopCatalogo.test(m.titulo + ' ' + m.texto), `Mensaje ${m.slug} contiene cliche repetitivo prohibido`);

    const oraciones = String(m.texto || '')
      .replace(/\n+/g, ' ')
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 30);
    for (const s of new Set(oraciones)) {
      freqOraciones.set(s, (freqOraciones.get(s) || 0) + 1);
    }
  }
  const maxFreqOracion = Math.max(...freqOraciones.values());
  assert.ok(maxFreqOracion <= 140, `Oracion repetida en exceso (${maxFreqOracion} veces > 140) en el catalogo`);
});

test('cartas largas, poemas en estrofas, duelo respetuoso y aniversarios coherentes', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);

  const cartasHubs = new Set(
    cat.hubs.filter((h) => h.grupo === 'cartas' || h.slug === 'feliz-cumpleanos-abuelita-cartas-hermosas').map((h) => h.slug)
  );
  const poemasHubs = new Set(
    cat.hubs.filter((h) => /^poema|poesia/.test(h.slug) || /-poema/.test(h.slug)).map((h) => h.slug)
  );
  const dueloHubs = new Set(
    cat.hubs.filter((h) => /fallecid|hasta-el-cielo|condolencias|pesame|consuelo|luctuoso|tristes|nostalgia|extranas/.test(h.slug) || h.grupo === 'duelo_recuerdos').map((h) => h.slug)
  );
  const anivHubs = new Set(
    cat.hubs.filter((h) => /^(?!.*luctuoso).*(meses-de-novios|ano-de-novios|anos-de-novios|bodas-de-|aniversario)/.test(h.slug)).map((h) => h.slug)
  );

  for (const m of cat.todosMensajes) {
    if (cartasHubs.has(m.categoria)) {
      const words = m.texto.trim().split(/\s+/).length;
      const paras = m.texto.split('\n\n').length;
      assert.ok(words >= 140, `Carta ${m.slug} (${m.categoria}) demasiado corta: ${words} palabras`);
      assert.ok(paras >= 5, `Carta ${m.slug} (${m.categoria}) requiere estructura epistolar (>=5 parrafos): ${paras}`);
    }
    if (poemasHubs.has(m.categoria)) {
      assert.ok(m.texto.includes('\n'), `Poema ${m.slug} no contiene saltos de verso`);
      assert.ok(m.texto.split('\n\n').length >= 2, `Poema ${m.slug} debe tener estrofas`);
    }
    if (dueloHubs.has(m.categoria)) {
      const txt = m.titulo + ' ' + m.texto;
      assert.ok(!/(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])(torta|pastel|soplá|velas|fiesta|festej\w*|brindis|regalos)(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])/i.test(txt), `Mensaje de duelo ${m.slug} contiene palabra festiva`);
    }
    if (anivHubs.has(m.categoria)) {
      const txt = m.titulo + ' ' + m.texto;
      assert.ok(!/cumpleaños/i.test(txt), `Mensaje de aniversario ${m.slug} (${m.categoria}) menciona cumpleaños`);
    }
    if (/hija|exnovia|hermana/.test(m.categoria) && cartasHubs.has(m.categoria)) {
      const sinAnio = m.texto.replace(/\b(un|este)\s+año\s+rodeado\b/gi, '');
      assert.ok(!/\b(tan chico|más chico|rodeado|esperado|amado)\b/i.test(sinAnio), `Carta femenina ${m.slug} (${m.categoria}) contiene concordancia masculina`);
    }
  }
});

test('modulo editorial genera 20 perfiles distintos, citas, FAQs y posdatas coherentes sin contaminacion de tono', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);

  const perfilesEncontrados = new Set<string>();
  const ejConcretos = new Set<string>();
  const pilaresDossierUnicos = new Set<string>();
  const pilaresFaqsUnicas = new Set<string>();

  for (const hub of cat.hubs) {
    const msgs = cat.mensajesDe(hub.slug);
    const ed = editorialHubCompleto(hub, msgs);
    perfilesEncontrados.add(ed.perfil);
    assert.equal(ed.tabla.length, 3);
    assert.equal(ed.faqs.length, 3);
    assert.equal(ed.escenariosUso.length, 3);
    assert.equal(ed.preguntasAmpliadas.length, 2);
    assert.ok(ed.resumenColeccion.length >= 40);
    assert.ok(ed.claves.length >= 3);
    assert.ok(ed.pilar, `Falta pilar de investigacion en ${hub.slug}`);
    assert.equal(ed.pilar.dossierParrafos.length, 3, `Pilar ${hub.slug} requiere 3 parrafos de dossier`);
    assert.ok(ed.pilar.comparativas.length >= 2, `Pilar ${hub.slug} requiere al menos 2 comparativas`);
    assert.ok(ed.pilar.ritualChecklist.length >= 3, `Pilar ${hub.slug} requiere checklist >= 3`);
    assert.ok(ed.pilar.rutasDestacadas.length >= 4, `Pilar ${hub.slug} requiere >= 4 rutas destacadas`);
    assert.ok(ed.pilar.faqsUnicas.length === 5, `Pilar ${hub.slug} requiere 5 FAQs unicas`);
    assert.ok(ed.pilar.rutasKicker && ed.pilar.rutasKicker !== ed.pilar.kicker, `Kicker duplicado en ${hub.slug}`);
    assert.ok(!/pilar temático|guía de fondo para elegir y adaptar|de este pilar|pilar técnico|pilar de /i.test(`${ed.pilar.kicker} ${ed.pilar.rutasKicker} ${ed.pilar.dossierTitulo} ${ed.pilar.dossierSubtitulo} ${ed.pilar.rutasDescripcion}`), `Etiqueta repetitiva expuesta en ${hub.slug}`);

    pilaresDossierUnicos.add(ed.pilar.dossierParrafos.join(' '));
    pilaresFaqsUnicas.add(ed.pilar.faqsUnicas.map((f) => `${f.pregunta} ${f.respuesta}`).join(' '));

    const isDuelo = /fallecid|hasta-el-cielo|condolencias|pesame|consuelo|luctuoso|tristes|nostalgia|extranas/.test(hub.slug) || hub.grupo === 'duelo_recuerdos';
    const isAniv = /^(?!.*luctuoso).*(meses-de-novios|ano-de-novios|anos-de-novios|bodas-de-|aniversario)/.test(hub.slug);
    const blobPilar = `${ed.pilar.dossierTitulo} ${ed.pilar.dossierSubtitulo} ${ed.pilar.dossierParrafos.join(' ')} ${ed.pilar.comparativas.map((c) => `${c.acierto} ${c.evitar}`).join(' ')} ${ed.pilar.ritualTitulo} ${ed.pilar.ritualDescripcion} ${ed.pilar.ritualChecklist.join(' ')} ${ed.pilar.clavesUnicas.join(' ')} ${ed.pilar.citaUnica} ${ed.pilar.faqsUnicas.map((f) => `${f.pregunta} ${f.respuesta}`).join(' ')}`;
    const blobExtraHub = `${ed.resumenColeccion} ${ed.escenariosUso.map((e) => `${e.momento} ${e.cuandoConviene} ${e.toqueExtra}`).join(' ')} ${ed.preguntasAmpliadas.map((f) => `${f.pregunta} ${f.respuesta}`).join(' ')}`;

    if (isDuelo) {
      assert.equal(ed.perfil, 'duelo', `Hub duelo mal clasificado: ${hub.slug}`);
      assert.ok(!/(torta|fiesta|pastel|festej\w*|brindis|velas)/i.test(ed.citaClave + ed.claves.join(' ') + ' ' + blobExtraHub), `Editorial duelo con fiesta: ${hub.slug}`);
      assert.ok(!/(torta|fiesta|pastel|festej\w*|celebr\w*|brindis|velas|regalos?|obsequios?)/i.test(blobPilar), `Pilar duelo con palabra festiva: ${hub.slug}`);
    }
    if (isAniv) {
      assert.ok(ed.perfil === 'aniv_meses' || ed.perfil === 'aniv_anos', `Hub aniversario mal clasificado: ${hub.slug}`);
      assert.ok(!/cumpleaños/i.test(ed.citaClave + ed.claves.join(' ') + ed.faqs.map((f) => f.pregunta + ' ' + f.respuesta).join(' ') + ' ' + blobExtraHub + ' ' + blobPilar), `Editorial aniversario menciona cumpleaños: ${hub.slug}`);
    }
    if (hub.slug === 'motivaciones') {
      assert.equal(ed.perfil, 'motivaciones', 'Hub motivaciones debe tener perfil propio');
      assert.ok(!/soplar velas|regalo de cumpleaños/i.test(ed.citaClave + ed.claves.join(' ')), 'Editorial motivaciones con contaminacion de cumpleaños');
    }
    if (hub.slug === 'banderines-de-cumpleanos-para-imprimir') {
      assert.equal(ed.perfil, 'banderines', 'Hub banderines debe tener perfil editorial propio');
      const blobBand = `${ed.subtituloClaves} ${ed.citaClave} ${ed.claves.join(' ')} ${ed.tabla.map((t) => t.consejo).join(' ')}`;
      assert.ok(!/tu banderines/i.test(blobBand), 'Editorial banderines no debe contener "tu banderines"');
    }

    const adapt0 = guiaAdaptacionMensaje(msgs[0], hub);
    ejConcretos.add(adapt0.ejemploConcreto);
    assert.ok(adapt0.posdataSugerida.length >= 25);
    assert.ok(adapt0.citaDestacada.length >= 20);
    assert.equal(adapt0.pasos.length, 3);
    if (isDuelo) {
      assert.ok(!/(torta|fiesta|pastel|festej\w*|velas)/i.test(adapt0.ejemploGenerico + ' ' + adapt0.ejemploConcreto + ' ' + adapt0.posdataSugerida));
    }
    if (isAniv) {
      assert.ok(!/cumpleaños/i.test(adapt0.ejemploGenerico + ' ' + adapt0.ejemploConcreto + ' ' + adapt0.posdataSugerida));
    }
  }

  assert.equal(pilaresDossierUnicos.size, cat.hubs.length, 'Cada una de las 1000 categorias debe tener un dossier singular');
  assert.equal(pilaresFaqsUnicas.size, cat.hubs.length, 'Cada una de las 1000 categorias debe tener FAQs unicas');
  assert.ok(perfilesEncontrados.size >= 22, `Se esperaban al menos 22 perfiles editoriales distintos, hay ${perfilesEncontrados.size}`);
  assert.ok(ejConcretos.size >= 30, `Se esperaban al menos 30 variaciones de ejemplos concretos, hay ${ejConcretos.size}`);

  const hubDuelo = cat.hubsPorSlug.get('felicitaciones-a-madre-fallecida');
  assert.equal(guiaRelacionadaParaHub(hubDuelo).slug, 'que-decir-en-un-cumpleanos-cuando-falta-un-ser-querido');
  const hubCondolencias = cat.hubsPorSlug.get('condolencias');
  assert.equal(guiaRelacionadaParaHub(hubCondolencias).slug, 'como-escribir-condolencias-y-palabras-de-pesame-respetuosas');
  assert.equal(guiaRelacionadaParaHub(cat.hubsPorSlug.get('feliz-dia-de-la-virgen')).slug, 'dia-de-la-virgen-y-arbolito-de-navidad-8-de-diciembre-mensajes-y-significado');
  assert.equal(guiaRelacionadaParaHub(cat.hubsPorSlug.get('mensajes-de-feliz-navidad')).slug, 'navidad-y-nochebuena-frases-mensajes-y-como-felicitar-sin-cadenas');
  assert.equal(guiaRelacionadaParaHub(cat.hubsPorSlug.get('frases-de-fin-de-ano')).slug, 'fin-de-ano-y-comienzo-de-ano-nuevo-frases-balance-y-brindis-reales');
  assert.equal(guiaRelacionadaParaHub(cat.hubsPorSlug.get('feliz-dia-de-reyes')).slug, 'dia-de-reyes-6-de-enero-mensajes-notitas-para-chicos-y-tradiciones');

  const msgMama = cat.mensajesDe('feliz-cumpleanos-mama')[0];
  assert.equal(clasificarMensaje(msgMama, cat.hubDe(msgMama)).palabras > 30, true);
  assert.ok(extraerCitaDestacada(msgMama).length > 15);

  const hubLuctuoso = cat.hubsPorSlug.get('aniversario-luctuoso-recuerdos-serenos');
  assert.equal(editorialHubCompleto(hubLuctuoso, cat.mensajesDe(hubLuctuoso.slug)).perfil, 'duelo', 'aniversario-luctuoso debe clasificarse como duelo');

  const edSrc = fs.readFileSync(path.resolve('src/lib/editorial.ts'), 'utf8');
  assert.ok(!/personalizador superior|personalizador de arriba/i.test(edSrc), 'editorial.ts no debe referenciar personalizador superior en paginas hub');

  for (const m of cat.todosMensajes) {
    const cita = extraerCitaDestacada(m);
    assert.ok(cita.length >= 15, `Cita muy corta en ${m.slug}: ${cita}`);
    assert.ok(!/^(Mensaje en (inglés|italiano|portugués|francés)|Traducción al español):/i.test(cita), `Cita expone etiqueta bilingue en ${m.slug}: ${cita}`);
    assert.ok(!/^(Hoy en tu cumpleaños|Querid[ao]\s+[^,]+|Mi amor|Amor mío|Con todo cariño|Para vos[^,]*),\s+[A-ZÁÉÍÓÚÜÑ]/u.test(cita), `Cita pega saludo con mayuscula en ${m.slug}: ${cita}`);
    const comillas = (cita.match(/"/g) || []).length;
    assert.equal(comillas % 2, 0, `Cita con comillas desparejas en ${m.slug}: ${cita}`);
  }
});

test('construirSetIndexables prioriza contenido real y unicidad sin minimo artificial de palabras', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const indexables = construirSetIndexables(cat.todosMensajes);

  assert.equal(indexables.size, 50230, `Se esperaban 50230 mensajes con contenido y slug unicos, hay ${indexables.size}`);
  const cuerpos = new Set<string>();
  for (const m of cat.todosMensajes) {
    assert.ok(indexables.has(m.slug), `Mensaje con contenido valido excluido: ${m.slug}`);
    const cuerpo = String(m.texto || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLocaleLowerCase('es');
    assert.ok(!cuerpos.has(cuerpo), `Mensaje indexable duplicado en texto: ${m.slug}`);
    cuerpos.add(cuerpo);
  }

  const breve = cat.todosMensajes.find((m) => String(m.texto || '').trim().split(/\s+/).filter(Boolean).length < 50);
  assert.ok(breve, 'La prueba debe incluir mensajes breves reales');
  assert.ok(indexables.has(breve.slug), 'Un mensaje breve y unico no se excluye solo por su extension');
});

test('guias editoriales cumplen checklist completo SEO y GEO 2026 para guias actuales y futuras', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const norm = (s: string) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  assert.equal(GUIAS_EDITORIALES.length, 57, `Se esperaban 57 guias editoriales, hay ${GUIAS_EDITORIALES.length}`);
  const slugsGuias = new Set<string>();
  for (const g of GUIAS_EDITORIALES) {
    assert.ok(!slugsGuias.has(g.slug), `Slug de guia duplicado: ${g.slug}`);
    assert.match(g.slug, /^[a-z0-9-]+$/, `Slug invalido en guia: ${g.slug}`);
    slugsGuias.add(g.slug);

    assert.ok(g.seoTitle.length >= 50 && g.seoTitle.length <= 60, `Guia ${g.slug} seoTitle fuera de 50-60 chars: ${g.seoTitle.length}`);
    assert.ok(g.descripcion.length >= 150 && g.descripcion.length <= 160, `Guia ${g.slug} meta description fuera de 150-160 chars: ${g.descripcion.length}`);
    assert.ok(g.keywordPrincipal.trim().length >= 5, `Guia ${g.slug} requiere keywordPrincipal`);
    assert.ok(g.keywordsSecundarias.length >= 3 && g.keywordsSecundarias.length <= 6, `Guia ${g.slug} requiere 3-6 keywordsSecundarias`);

    const kw = norm(g.keywordPrincipal);
    assert.ok(norm(g.seoTitle).includes(kw), `Guia ${g.slug} debe incluir keywordPrincipal en seoTitle`);
    assert.ok(norm(g.h1).includes(kw), `Guia ${g.slug} debe incluir keywordPrincipal en h1`);
    assert.ok(norm(g.respuestaDirecta).includes(kw), `Guia ${g.slug} debe incluir keywordPrincipal en respuestaDirecta`);
    assert.ok(g.secciones.some((s) => norm(s.subtitulo).includes(kw)), `Guia ${g.slug} debe incluir keywordPrincipal en al menos un H2`);

    const rdWords = g.respuestaDirecta.trim().split(/\s+/).filter(Boolean).length;
    assert.ok(rdWords >= 40 && rdWords <= 100, `Guia ${g.slug} respuestaDirecta fuera de 40-100 palabras: ${rdWords}`);

    assert.ok(g.secciones.length >= 3, `Guia ${g.slug} requiere al menos 3 secciones`);
    assert.ok(g.secciones.every((s) => /^¿.+\?$/.test(s.subtitulo.trim())), `Guia ${g.slug} debe tener todos los H2 de secciones en forma de pregunta`);
    assert.ok(g.citaDestacada.length >= 40, `Guia ${g.slug} requiere citaDestacada`);
    assert.ok(g.comparacionPractica.evitar.length >= 30 && g.comparacionPractica.mejor.length >= 30);
    assert.equal(g.tablaComparativa.columnas.length, 3);
    assert.ok(g.tablaComparativa.filas.length >= 3, `Guia ${g.slug} tabla con pocas filas`);
    assert.ok(g.ejemplosAdaptables.length >= 10, `Guia ${g.slug} requiere al menos 10 plantillas adaptables, tiene ${g.ejemplosAdaptables.length}`);
    assert.equal(
      new Set(g.ejemplosAdaptables.map((e) => e.etiqueta.trim().toLowerCase())).size,
      g.ejemplosAdaptables.length,
      `Guia ${g.slug} tiene etiquetas de plantillas duplicadas`
    );
    assert.equal(
      new Set(g.ejemplosAdaptables.map((e) => e.texto.trim().toLowerCase())).size,
      g.ejemplosAdaptables.length,
      `Guia ${g.slug} tiene textos de plantillas duplicados`
    );
    assert.ok(
      g.ejemplosAdaptables.every((e) => e.etiqueta.trim().length >= 8 && e.texto.trim().length >= 35),
      `Guia ${g.slug} contiene alguna plantilla demasiado corta`
    );
    assert.equal(g.faqs.length, 3, `Guia ${g.slug} requiere 3 FAQs`);

    assert.match(g.fechaPublicacion, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(g.fechaActualizacion, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(g.autor.length >= 5 && g.autorRol.length >= 10 && g.autorBio.length >= 40, `Guia ${g.slug} requiere autor con rol y bio E-E-A-T`);
    assert.ok(g.datosPropios.dato.length >= 40 && g.datosPropios.fuente.length >= 15, `Guia ${g.slug} requiere datosPropios con fuente`);
    assert.ok(g.fuentesAutoridad.length >= 2 && g.fuentesAutoridad.length <= 3, `Guia ${g.slug} requiere 2-3 fuentes externas de autoridad`);
    assert.ok(g.fuentesAutoridad.every((f) => /^https:\/\//.test(f.url)), `Guia ${g.slug} tiene fuente externa sin https`);
    assert.ok(g.categoriasRelacionadas.length >= 3 && g.categoriasRelacionadas.length <= 5, `Guia ${g.slug} requiere 3-5 enlaces internos`);

    const textoTotal = [
      g.h1,
      g.resumen,
      g.respuestaDirecta,
      g.citaDestacada,
      g.datosPropios.dato,
      g.comparacionPractica.evitar,
      g.comparacionPractica.mejor,
      g.tablaComparativa.titulo,
      ...g.tablaComparativa.filas.flat(),
      ...g.ejemplosAdaptables.map((e) => `${e.etiqueta} ${e.texto}`),
      ...g.faqs.map((f) => `${f.pregunta} ${f.respuesta}`),
      ...g.secciones.map((s) => `${s.subtitulo} ${s.parrafos.join(' ')} ${(s.lista || []).join(' ')}`),
      ...g.checklistPractica
    ]
      .join(' ')
      .split(/\s+/).length;
    assert.ok(g.checklistPractica.length >= 4, `Guia ${g.slug} requiere checklist practica de al menos 4 pasos`);
    assert.ok(textoTotal >= 900, `Guia ${g.slug} demasiado corta (${textoTotal} palabras; minimo 900 en articulo informativo)`);

    for (const rel of g.categoriasRelacionadas) {
      assert.ok(cat.hubsPorSlug.has(rel.slug), `Guia ${g.slug} enlaza a categoria inexistente: ${rel.slug}`);
    }
  }

  const robots = fs.readFileSync(path.resolve('public/robots.txt'), 'utf8');
  for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
    assert.ok(robots.includes(bot), `Falta crawler IA ${bot} en public/robots.txt`);
  }
});

test('personalizador adapta saludos, cartas, bilingues, poemas y firma sin cortar texto ni perder cuerpo en grillas', () => {
  assert.equal(limpiarCampoTexto('  Laura \n Perez  '), 'Laura Perez');
  const salida = personalizarTexto('Hoy celebramos tu vida con enorme alegría.', {
    nombre: 'Laura',
    firma: 'Sofi',
    posdata: 'Nos vemos a la noche.'
  });
  assert.equal(salida, 'Laura, hoy celebramos tu vida con enorme alegría.\n\nP.D.: Nos vemos a la noche.\n\n— Sofi');

  const conNombreYaPresente = personalizarTexto('Laura, hoy te deseamos lo mejor del mundo.', {
    nombre: 'Laura',
    firma: '— Tus amigos'
  });
  assert.equal(conNombreYaPresente, 'Laura, hoy te deseamos lo mejor del mundo.\n\n— Tus amigos');

  const cartaAmor = personalizarTexto('Mi amor,\n\nHoy celebramos un mes más caminando juntos.', {
    nombre: 'Laura',
    firma: 'Martín'
  });
  assert.equal(cartaAmor, 'Laura, mi amor,\n\nHoy celebramos un mes más caminando juntos.\n\n— Martín');

  const cartaMama = personalizarTexto('Querida mamá,\n\nGracias por estar cada día en nuestra mesa.', {
    nombre: 'Mami'
  });
  assert.equal(cartaMama, 'Mami,\n\nGracias por estar cada día en nuestra mesa.');
  assert.ok(!/persona especial/i.test(cartaMama));

  const resumenGrilla = resumirTextoCard(cartaMama);
  assert.equal(resumenGrilla, 'Mami, gracias por estar cada día en nuestra mesa.');

  const bilingue = personalizarTexto('Mensaje en inglés:\n"Happy birthday!"\n\nTraducción al español:\n"¡Feliz cumpleaños!"', {
    nombre: 'Laura'
  });
  assert.equal(
    bilingue,
    'Para Laura:\n\nMensaje en inglés:\n"Happy birthday!"\n\nTraducción al español:\n"¡Feliz cumpleaños!"'
  );

  const poema = personalizarTexto('Hoy brillan las luces\nen tu caminar.\n\nQue sigas sumando\nmotivos para amar.', {
    nombre: 'Laura'
  });
  assert.equal(
    poema,
    'Para Laura:\n\nHoy brillan las luces\nen tu caminar.\n\nQue sigas sumando\nmotivos para amar.'
  );

  const exclam = personalizarTexto('¡Qué alegría festejar tu día!', { nombre: 'Laura' });
  assert.equal(exclam, 'Laura, ¡qué alegría festejar tu día!');

  const cartaLarga = Array.from({ length: 5 }, (_, i) => `Párrafo ${i + 1} lleno de recuerdos hermosos compartidos juntos en familia.`).join('\n\n') + '\n\n— Sofi';
  const bloquesCanvas = prepararParrafosTarjeta(cartaLarga, (s) => s.length * 14, 860);
  const textoReconstruido = bloquesCanvas.map((b) => b.lineas.join(' ')).join(' ');
  assert.ok(textoReconstruido.includes('Párrafo 5'));
  assert.ok(textoReconstruido.includes('— Sofi'));
  assert.ok(!textoReconstruido.includes('…'));
  assert.equal(bloquesCanvas[bloquesCanvas.length - 1].esFirma, true);
  assert.equal(Object.keys(TEMAS_TARJETA).length, 6);
  assert.equal(ICONOS_TARJETA.length, 8);
  assert.equal(Object.keys(TIPOGRAFIAS_TARJETA).length, 3);
  assert.equal(Object.keys(FORMATOS_TARJETA).length, 2);
});

test('generarUrlsSitio y generarSitemapXml incluyen solo categorias y paginas principales (1363 URLs sin publicaciones) y omiten paginacion', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const slugsGuias = GUIAS_EDITORIALES.map((g) => g.slug);
  const slugsSignos = ZODIACOS.map((s) => s.slug);
  const slugsPaises = PAISES_HITOS.map((p) => p.slug);
  const slugsTarot = TAROT_MAYORES_22.map((a) => a.slug);
  const urls = generarUrlsSitio(
    cat,
    slugsGuias,
    slugsSignos,
    slugsPaises,
    slugsTarot,
    DIAS_DICIEMBRE_NUMS,
    URLS_PUBLICACIONES_DICIEMBRE,
    DIAS_ENERO_NUMS,
    URLS_PUBLICACIONES_ENERO
  );

  assert.equal(TAROT_78_ARCANOS.length, 78);
  assert.equal(TAROT_MAYORES_22.length, 22);
  assert.equal(TAROT_TIRADAS.length, 4);
  assert.equal(DIAS_DICIEMBRE_NUMS.length, 31);
  assert.equal(URLS_PUBLICACIONES_DICIEMBRE.length, 186);
  assert.equal(DIAS_ENERO_NUMS.length, 31);
  assert.equal(URLS_PUBLICACIONES_ENERO.length, 186);
  assert.equal(urls.length, 1363, `Se esperaban 1363 URLs de categorias y paginas principales, se obtuvieron ${urls.length}`);
  assert.equal(new Set(urls).size, 1363, 'Las URLs del sitemap deben ser todas unicas');
  assert.ok(urls.every((url) => url.startsWith('https://paracumpleanos.com/')));
  assert.ok(urls.every((url) => !/[?#]/.test(url)));
  assert.ok(urls.includes('https://paracumpleanos.com/'));
  assert.ok(urls.includes('https://paracumpleanos.com/tarot-egipcio/'));
  assert.ok(urls.includes('https://paracumpleanos.com/tarot-egipcio/el-mago/'));
  assert.ok(urls.includes('https://paracumpleanos.com/tarot-egipcio/el-loco/'));
  assert.ok(urls.includes('https://paracumpleanos.com/diciembre/'));
  assert.ok(urls.includes('https://paracumpleanos.com/diciembre/1/'));
  assert.ok(urls.includes('https://paracumpleanos.com/diciembre/8/'));
  assert.ok(urls.includes('https://paracumpleanos.com/diciembre/24/'));
  assert.ok(!urls.includes('https://paracumpleanos.com/diciembre/24/saludo-corto-para-el-24-de-diciembre/'), 'No deben incluirse publicaciones individuales de diciembre en sitemap.xml');
  assert.ok(urls.includes('https://paracumpleanos.com/diciembre/31/'));
  assert.ok(urls.includes('https://paracumpleanos.com/enero/'));
  assert.ok(urls.includes('https://paracumpleanos.com/enero/1/'));
  assert.ok(urls.includes('https://paracumpleanos.com/enero/6/'));
  assert.ok(!urls.includes('https://paracumpleanos.com/enero/6/saludo-corto-para-el-6-de-enero/'), 'No deben incluirse publicaciones individuales de enero en sitemap.xml');
  assert.ok(urls.includes('https://paracumpleanos.com/enero/20/'));
  assert.ok(urls.includes('https://paracumpleanos.com/enero/31/'));
  assert.ok(urls.includes('https://paracumpleanos.com/feliz-dia-de-la-virgen/'));
  assert.ok(urls.includes('https://paracumpleanos.com/frases-para-el-arbolito-de-navidad/'));
  assert.ok(urls.includes('https://paracumpleanos.com/mensajes-de-feliz-navidad/'));
  assert.ok(urls.includes('https://paracumpleanos.com/frases-de-fin-de-ano/'));
  assert.ok(urls.includes('https://paracumpleanos.com/frases-comienzo-de-ano-nuevo/'));
  assert.ok(urls.includes('https://paracumpleanos.com/guias/navidad-y-nochebuena-frases-mensajes-y-como-felicitar-sin-cadenas/'));
  assert.ok(urls.includes('https://paracumpleanos.com/guias/dia-de-la-virgen-y-arbolito-de-navidad-8-de-diciembre-mensajes-y-significado/'));
  assert.ok(urls.includes('https://paracumpleanos.com/guias/fin-de-ano-y-comienzo-de-ano-nuevo-frases-balance-y-brindis-reales/'));
  assert.ok(urls.includes('https://paracumpleanos.com/guias/dia-de-reyes-6-de-enero-mensajes-notitas-para-chicos-y-tradiciones/'));
  assert.ok(urls.includes('https://paracumpleanos.com/guias/como-celebrar-y-escribir-por-el-cumpleanos-de-perros-y-gatos/'));
  assert.ok(urls.includes('https://paracumpleanos.com/categorias/'));
  assert.ok(urls.includes('https://paracumpleanos.com/calendario/'));
  assert.ok(urls.includes('https://paracumpleanos.com/hitos-historicos/'));
  assert.ok(urls.includes('https://paracumpleanos.com/hitos-historicos/argentina/'));
  assert.ok(urls.includes('https://paracumpleanos.com/hitos-historicos/espana/'));
  assert.ok(urls.includes('https://paracumpleanos.com/hitos-historicos/japon/'));
  assert.ok(urls.includes('https://paracumpleanos.com/hitos-historicos/taiwan/'));
  assert.ok(urls.includes('https://paracumpleanos.com/condolencias/'));
  assert.ok(urls.includes('https://paracumpleanos.com/frases-tristes-para-recordar-momentos/'));
  assert.ok(urls.includes('https://paracumpleanos.com/mas-de-10-anos-de-novios/'));
  assert.ok(urls.includes('https://paracumpleanos.com/banderines-de-cumpleanos-para-imprimir/'));
  assert.ok(urls.includes('https://paracumpleanos.com/herramientas/'));
  assert.ok(urls.includes('https://paracumpleanos.com/horoscopo/'));
  assert.ok(urls.includes('https://paracumpleanos.com/horoscopo/geminis/'));
  assert.ok(urls.includes('https://paracumpleanos.com/cumpleanos-en-junio/'));
  assert.ok(!urls.includes('https://paracumpleanos.com/cumpleanos-en-junio/5/'), 'No deben incluirse URLs paginadas en sitemap.xml');
  assert.ok(urls.includes('https://paracumpleanos.com/feliz-san-valentin/'));
  assert.ok(urls.includes('https://paracumpleanos.com/felices-pascuas/'));
  assert.ok(urls.includes('https://paracumpleanos.com/motivaciones/'));
  assert.ok(urls.includes('https://paracumpleanos.com/guias/'));
  assert.ok(urls.includes('https://paracumpleanos.com/sobre-nosotros/'));
  assert.ok(urls.includes('https://paracumpleanos.com/contacto/'));
  assert.ok(urls.includes('https://paracumpleanos.com/privacidad/'));
  assert.ok(urls.includes('https://paracumpleanos.com/terminos-de-uso/'));
  assert.ok(urls.includes('https://paracumpleanos.com/guias/como-escribir-una-carta-de-cumpleanos-que-emocione/'));
  assert.ok(urls.includes('https://paracumpleanos.com/guias/banderines-de-cumpleanos-para-imprimir-medidas-y-plantillas/'));
  assert.ok(urls.includes('https://paracumpleanos.com/feliz-cumpleanos-mama/'));
  assert.ok(!urls.includes('https://paracumpleanos.com/feliz-cumpleanos-mama/2/'));
  assert.ok(!urls.includes('https://paracumpleanos.com/feliz-cumpleanos-mama/4/'));
  assert.ok(!urls.includes('https://paracumpleanos.com/hoy-celebramos-tu-autenticidad-tu-fuerza-tranquila-y-tu-enorme-corazon/'), 'No deben incluirse publicaciones individuales dentro de categorias en sitemap.xml');

  assert.equal(urls[0], 'https://paracumpleanos.com/');
  assert.equal(urls[1], 'https://paracumpleanos.com/categorias/');
  assert.ok(cat.hubs.every((h) => urls.includes(`https://paracumpleanos.com/${h.slug}/`)), 'Las 1000 categorias pilar deben estar en sitemap.xml');
  const setUrls = new Set(urls);
  assert.equal(cat.todosMensajes.filter((m) => setUrls.has(`https://paracumpleanos.com/${m.slug}/`)).length, 0, 'Ninguna publicacion individual de categoria debe estar en sitemap.xml');

  const urlsPilares = construirUrlsPilaresCategorias(cat, true);
  assert.equal(urlsPilares.length, 2 + cat.hubs.length + 6);
  assert.ok(urlsPilares.includes('https://paracumpleanos.com/feliz-cumpleanos-mama/'));

  const urlsPilaresConDicYEne = construirUrlsPilaresCategorias(cat, true, true, true);
  assert.equal(urlsPilaresConDicYEne.length, 2 + cat.hubs.length + 8);
  assert.ok(urlsPilaresConDicYEne.includes('https://paracumpleanos.com/diciembre/'));
  assert.ok(urlsPilaresConDicYEne.includes('https://paracumpleanos.com/enero/'));

  const mapaPrioridades = construirMapaPrioridadesSitemap(
    cat,
    slugsGuias,
    slugsSignos,
    slugsPaises,
    slugsTarot,
    '0.9',
    DIAS_DICIEMBRE_NUMS,
    URLS_PUBLICACIONES_DICIEMBRE,
    DIAS_ENERO_NUMS,
    URLS_PUBLICACIONES_ENERO
  );
  assert.equal(mapaPrioridades['https://paracumpleanos.com/'].priority, '1.0');
  assert.equal(mapaPrioridades['https://paracumpleanos.com/categorias/'].priority, '1.0');
  assert.equal(mapaPrioridades['https://paracumpleanos.com/diciembre/'].priority, '0.9');
  assert.equal(mapaPrioridades['https://paracumpleanos.com/diciembre/24/'].priority, '0.85');
  assert.equal(mapaPrioridades['https://paracumpleanos.com/diciembre/24/saludo-corto-para-el-24-de-diciembre/'].priority, '0.65');
  assert.equal(mapaPrioridades['https://paracumpleanos.com/enero/'].priority, '0.9');
  assert.equal(mapaPrioridades['https://paracumpleanos.com/enero/6/'].priority, '0.85');
  assert.equal(mapaPrioridades['https://paracumpleanos.com/enero/6/saludo-corto-para-el-6-de-enero/'].priority, '0.65');
  assert.equal(mapaPrioridades['https://paracumpleanos.com/feliz-cumpleanos-mama/'].priority, '0.9');
  assert.equal(mapaPrioridades[`https://paracumpleanos.com/${cat.todosMensajes[0].slug}/`].priority, '0.6');
  assert.equal(mapaPrioridades['https://paracumpleanos.com/feliz-cumpleanos-mama/2/'].priority, '0.4');

  for (const s of ZODIACOS) {
    for (const mSlug of s.mesesSlugs) {
      assert.ok(cat.hubsPorSlug.has(mSlug), `Signo ${s.slug} enlaza a mes inexistente: ${mSlug}`);
    }
  }
  for (const m of MESES_CON_SIGNOS) {
    assert.ok(cat.hubsPorSlug.has(m.slug), `Falta categoria mensual ${m.slug}`);
  }

  const indexables = construirSetIndexables(cat.todosMensajes);
  assert.equal(indexables.size, 50230);

  const xmlSinLastmod = generarSitemapXml(urls);
  assert.ok(xmlSinLastmod.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xmlSinLastmod.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  const locs = xmlSinLastmod.match(/<loc>/g) || [];
  assert.equal(locs.length, 1363);
  assert.ok(!xmlSinLastmod.includes('<lastmod>'), 'Sin mapa lastmod no debe emitir etiquetas lastmod');

  const mapaLastmod = construirMapaLastmodSitemap(
    cat,
    GUIAS_EDITORIALES,
    slugsSignos,
    slugsPaises,
    '2026-11-22',
    undefined,
    slugsTarot,
    DIAS_DICIEMBRE_NUMS,
    ACTUALIZADO_DICIEMBRE,
    URLS_PUBLICACIONES_DICIEMBRE,
    DIAS_ENERO_NUMS,
    ACTUALIZADO_ENERO,
    URLS_PUBLICACIONES_ENERO
  );
  const xmlConLastmod = generarSitemapXml(urls, mapaLastmod, mapaPrioridades);
  const lastmods = xmlConLastmod.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g) || [];
  assert.equal(lastmods.length, 1363, 'Cada una de las 1363 URLs debe recibir su lastmod real YYYY-MM-DD');
  assert.ok(
    xmlConLastmod.includes('<loc>https://paracumpleanos.com/banderines-de-cumpleanos-para-imprimir/</loc><lastmod>2026-11-22</lastmod><changefreq>weekly</changefreq><priority>0.9</priority>'),
    'El sitemap debe reflejar lastmod y prioridad 0.9 en banderines'
  );
  assert.throws(() => generarSitemapXml(['https://paracumpleanos.com/'], { 'https://paracumpleanos.com/': '2026-02-31' }));
});

test('Bing IndexNow cubre las 1363 URLs del sitemap compacto en 1 lote valido de hasta 10000 y tiene archivo de clave valido', () => {
  const keyFile = path.resolve('public', `${INDEXNOW_KEY}.txt`);
  assert.ok(fs.existsSync(keyFile), `Falta archivo de clave IndexNow: ${keyFile}`);
  assert.equal(fs.readFileSync(keyFile, 'utf8'), INDEXNOW_KEY);
  assert.match(INDEXNOW_KEY, /^[a-f0-9]{32}$/);

  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const slugsGuias = GUIAS_EDITORIALES.map((g) => g.slug);
  const slugsSignos = ZODIACOS.map((s) => s.slug);
  const slugsPaises = PAISES_HITOS.map((p) => p.slug);
  const slugsTarot = TAROT_MAYORES_22.map((a) => a.slug);
  const xml = generarSitemapXml(
    generarUrlsSitio(
      cat,
      slugsGuias,
      slugsSignos,
      slugsPaises,
      slugsTarot,
      DIAS_DICIEMBRE_NUMS,
      URLS_PUBLICACIONES_DICIEMBRE,
      DIAS_ENERO_NUMS,
      URLS_PUBLICACIONES_ENERO
    )
  );
  const extraidas = extraerUrlsDeSitemap(xml);
  assert.equal(extraidas.length, 1363);

  const payloads = construirPayloadsIndexNow(extraidas);
  assert.equal(payloads.length, 1);
  assert.equal(payloads.reduce((total, p) => total + p.urlList.length, 0), 1363);
  assert.equal(payloads[0].urlList.length, 1363);
  for (const p of payloads) {
    assert.equal(p.host, INDEXNOW_HOST);
    assert.equal(p.key, INDEXNOW_KEY);
    assert.equal(p.keyLocation, INDEXNOW_KEY_LOCATION);
    assert.ok(p.urlList.length <= INDEXNOW_MAX_BATCH);
  }
});

test('Google RSS + WebSub y Search Console Sitemaps API generan feed y JWT validos y Pages incluye CNAME/.nojekyll', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const rssDefault = generarRssXml(cat.hubs, cat.mensajesDe, new Date('2026-11-16T18:00:00Z'));
  assert.equal((rssDefault.match(/<item>/g) || []).length, 60);

  const rssConGuias = generarRssXml(cat.hubs, cat.mensajesDe, new Date('2026-11-16T18:00:00Z'), GUIAS_EDITORIALES);
  assert.ok(rssConGuias.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(rssConGuias.includes('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">'));
  assert.ok(rssConGuias.includes(`<atom:link rel="hub" href="${WEBSUB_HUB}" />`));
  assert.ok(rssConGuias.includes(`<atom:link rel="self" type="application/rss+xml" href="${FEED_URL}" />`));
  assert.equal((rssConGuias.match(/<item>/g) || []).length, 70);

  const { privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' }
  });
  const creds = parsearCredencialesGsc(
    JSON.stringify({
      client_email: 'bot@test-project.iam.gserviceaccount.com',
      private_key: privateKey
    })
  );
  const jwt = construirJwtGsc(creds, 1700000000);
  const partes = jwt.split('.');
  assert.equal(partes.length, 3);
  const claims = JSON.parse(Buffer.from(partes[1], 'base64url').toString('utf8'));
  assert.equal(claims.iss, 'bot@test-project.iam.gserviceaccount.com');
  assert.equal(claims.exp, 1700003600);

  const endpoints = construirEndpointsGsc(SITEMAP_URL);
  assert.equal(endpoints.length, 2);
  assert.ok(endpoints[0].includes(encodeURIComponent(SITEMAP_URL)));

  assert.equal(fs.readFileSync(path.resolve('public/CNAME'), 'utf8').trim(), 'paracumpleanos.com');
  assert.ok(fs.existsSync(path.resolve('public/.nojekyll')));
  const robots = fs.readFileSync(path.resolve('public/robots.txt'), 'utf8');
  assert.ok(robots.includes('Sitemap: https://paracumpleanos.com/sitemap.xml'));
  assert.ok(robots.includes('Sitemap: https://paracumpleanos.com/sitemap-categorias.xml'));
  assert.ok(!robots.includes('sitemap-index.xml'));
});

test('redirecciones legadas GSC resuelven a hubs reales sin colisiones y titulos/metas reflejan 40 textos', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const todosSlugsExistentes = new Set(datos.map((r: any) => r.slug));

  for (const r of REDIRECCIONES_POSTS) {
    assert.ok(cat.hubsPorSlug.has(r.destinoSlug), `Destino faltante para /posts/${r.slugOrigen}: ${r.destinoSlug}`);
    if (r.alternativoSlug) {
      assert.ok(cat.hubsPorSlug.has(r.alternativoSlug), `Alternativo faltante: ${r.alternativoSlug}`);
    }
  }
  for (const r of REDIRECCIONES_RAIZ_LEGADAS) {
    assert.ok(!todosSlugsExistentes.has(r.slugOrigen), `Alias raiz colisiona con slug existente: ${r.slugOrigen}`);
    assert.ok(cat.hubsPorSlug.has(r.destinoSlug), `Destino faltante para /${r.slugOrigen}: ${r.destinoSlug}`);
    if (r.alternativoSlug) {
      assert.ok(cat.hubsPorSlug.has(r.alternativoSlug), `Alternativo faltante: ${r.alternativoSlug}`);
    }
  }

  for (const r of REDIRECCIONES_PUBLICACIONES) {
    assert.ok(cat.hubsPorSlug.has(r.destinoSlug), `Destino faltante para /publicaciones/${r.slugOrigen}: ${r.destinoSlug}`);
    if (r.alternativoSlug) {
      assert.ok(cat.hubsPorSlug.has(r.alternativoSlug), `Alternativo faltante: ${r.alternativoSlug}`);
    }
  }

  assert.equal(sugerirHubParaRutaLegada('/posts/frases-de-cumpleanos-para-mi-papa', cat.hubs), 'feliz-cumpleanos-papa');
  assert.equal(sugerirHubParaRutaLegada('/posts/frases-de-cumpleanos-para-abuelos/', cat.hubs), 'feliz-cumpleanos-abuelo');
  assert.equal(sugerirHubParaRutaLegada('/posts/frases-de-cumpleanos-para-mi-hijo/', cat.hubs), 'feliz-cumpleanos-hijo');
  assert.equal(sugerirHubParaRutaLegada('/posts/frases-de-cumpleanos-para-mi-mama', cat.hubs), 'feliz-cumpleanos-mama');
  assert.equal(sugerirHubParaRutaLegada('/publicaciones/frases-de-cumpleanos-para-mi-mama/', cat.hubs), 'feliz-cumpleanos-mama');
  assert.equal(sugerirHubParaRutaLegada('/mensajes-de-cumpleanos-para-un-primo/', cat.hubs), 'feliz-cumpleanos-primo');
  assert.equal(sugerirHubParaRutaLegada('/mensajes-de-cumpleanos-para-papa/', cat.hubs), 'feliz-cumpleanos-papa');

  for (const hub of cat.hubs) {
    const slugNums = hub.slug.match(/\d+/g) || [];
    for (const numEdad of hub.slug.match(/\b\d+(?=-anos|-meses|-ano)\b/g) || []) {
      assert.ok(hub.titulo.includes(numEdad), `Hub ${hub.slug} perdio el numero ${numEdad} en titulo: ${hub.titulo}`);
      assert.ok(hub.h1.includes(numEdad), `Hub ${hub.slug} perdio el numero ${numEdad} en h1: ${hub.h1}`);
      assert.ok(hub.meta.includes(numEdad), `Hub ${hub.slug} perdio el numero ${numEdad} en meta: ${hub.meta}`);
    }
    if (!slugNums.includes('36')) {
      assert.ok(!/\b36\b/.test(hub.titulo), `Hub ${hub.slug} aun muestra 36 en titulo: ${hub.titulo}`);
      assert.ok(!/\b36\b/.test(hub.meta), `Hub ${hub.slug} aun muestra 36 en meta: ${hub.meta}`);
      assert.ok(!/\b36\s+publicaciones\b/.test(hub.seoTexto || ''), `Hub ${hub.slug} aun dice 36 publicaciones`);
    }
    if (!slugNums.includes('30')) {
      assert.ok(!/\b30\b/.test(hub.titulo), `Hub ${hub.slug} aun muestra 30 en titulo: ${hub.titulo}`);
    }
    assert.ok(!/cartas largas y sentidas listos/i.test(hub.meta), `Hub ${hub.slug} con concordancia listos errónea`);
  }
});

test('Statcounter 13334162 cubre todas las paginas Astro con respaldo anti-rebote sin perdida de visitas', () => {
  const baseSrc = fs.readFileSync(path.resolve('src/layouts/Base.astro'), 'utf8');
  const puenteSrc = fs.readFileSync(path.resolve('src/components/PuenteRedireccion.astro'), 'utf8');

  for (const [nombre, src] of [
    ['Base.astro', baseSrc],
    ['PuenteRedireccion.astro', puenteSrc]
  ]) {
    assert.ok(src.includes('13334162'), `${nombre} debe incluir sc_project 13334162`);
    assert.ok(src.includes('3e891d7b'), `${nombre} debe incluir sc_security 3e891d7b`);
    assert.ok(src.includes('https://www.statcounter.com/counter/counter.js'), `${nombre} debe cargar counter.js`);
    assert.ok(src.includes('https://c.statcounter.com/13334162/0/3e891d7b/1/'), `${nombre} debe incluir pixel keepalive/noscript`);
  }

  // En PuenteRedireccion.astro usa define:vars, asi que sc_project debe quedar en window.
  assert.ok(puenteSrc.includes('window.sc_project = 13334162'), 'PuenteRedireccion debe asignar window.sc_project');
  assert.ok(!puenteSrc.includes('352 categorías'), 'PuenteRedireccion no debe hardcodear 352 categorias');

  const paginasDir = path.resolve('src/pages');
  const recolectarAstro = (dir: string): string[] => {
    const out: string[] = [];
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) out.push(...recolectarAstro(full));
      else if (ent.name.endsWith('.astro')) out.push(full);
    }
    return out;
  };
  const paginasAstro = recolectarAstro(paginasDir);
  assert.ok(paginasAstro.length >= 16, `Se esperaban >= 16 plantillas .astro en src/pages, hay ${paginasAstro.length}`);

  for (const archivo of paginasAstro) {
    const contenidoArchivo = fs.readFileSync(archivo, 'utf8');
    const usaLayoutConStatcounter =
      contenidoArchivo.includes('layouts/Base.astro') ||
      contenidoArchivo.includes('components/PuenteRedireccion.astro');
    assert.ok(usaLayoutConStatcounter, `Pagina sin Statcounter (no importa Base ni PuenteRedireccion): ${archivo}`);
  }
});

test('favicons completos presentes en public, copia sin titulo en componentes y grupo fechas_especiales conectado', () => {
  for (const asset of [
    'favicon.ico',
    'favicon-16x16.png',
    'favicon-32x32.png',
    'apple-touch-icon.png',
    'android-chrome-192x192.png',
    'android-chrome-512x512.png',
    'site.webmanifest'
  ]) {
    assert.ok(fs.existsSync(path.resolve('public', asset)), `Falta activo public/${asset}`);
  }

  const baseSrc = fs.readFileSync(path.resolve('src/layouts/Base.astro'), 'utf8');
  assert.ok(baseSrc.includes('/favicon.ico'));
  assert.ok(baseSrc.includes('/favicon-32x32.png'));
  assert.ok(baseSrc.includes('/site.webmanifest'));

  const cardSrc = fs.readFileSync(path.resolve('src/components/TarjetaMensaje.astro'), 'utf8');
  assert.ok(cardSrc.includes('texto={m.texto}'), 'TarjetaMensaje debe enviar solo el cuerpo del mensaje sin titulo');

  const slugSrc = fs.readFileSync(path.resolve('src/pages/[slug].astro'), 'utf8');
  assert.ok(slugSrc.includes('const textoEnviar = esHub ? \'\' : registro.texto;'), '[slug].astro debe enviar solo registro.texto sin titulo');

  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const fechasEsp = cat.hubsPorGrupo.get('fechas_especiales') || [];
  assert.equal(fechasEsp.length, 22, `Se esperaban 22 hubs en fechas_especiales, hay ${fechasEsp.length}`);
  const dudaMsg = cat.todosMensajes.find((m) => m.slug === 'converti-las-dudas-en-preguntas-concretas-hoy');
  assert.ok(dudaMsg && dudaMsg.texto.split(/\s+/).length >= 90, 'El mensaje de dudas concretas debe tener desarrollo accionable amplio');
});

test('hitos historicos cubre los 196 paises y calendario sin anio solo enlaza publicaciones reales sin inventar URLs', () => {
  assert.equal(PAISES_HITOS.length, 196, `Se esperaban 196 paises, hay ${PAISES_HITOS.length}`);
  assert.equal(new Set(PAISES_HITOS.map((p) => p.slug)).size, 196, 'Todos los slugs de paises deben ser unicos');
  assert.ok(PAISES_HITOS.some((p) => p.slug === 'taiwan'), 'Debe incluir Taiwan entre los 196 paises');
  assert.ok(HITOS_MUNDIALES.length >= 14, `Se esperaban >= 14 hitos mundiales, hay ${HITOS_MUNDIALES.length}`);

  for (const p of PAISES_HITOS) {
    assert.match(p.slug, /^[a-z0-9-]+$/, `Slug de pais invalido: ${p.slug}`);
    assert.ok(p.hitoPrincipal.mes >= 1 && p.hitoPrincipal.mes <= 12, `Mes invalido en ${p.slug}: ${p.hitoPrincipal.mes}`);
    assert.ok(p.hitoPrincipal.dia >= 1 && p.hitoPrincipal.dia <= 31, `Dia invalido en ${p.slug}: ${p.hitoPrincipal.dia}`);
    assert.ok(p.hitoPrincipal.contextoHistorico.length >= 100, `Explicacion historica muy corta en ${p.slug}`);
    assert.ok(p.hitoPrincipal.comoSeFesteja.length >= 50, `Tradiciones muy cortas en ${p.slug}`);
    assert.ok(p.hitoPrincipal.saludoSugerido.length >= 25, `Saludo conmemorativo muy corto en ${p.slug}`);
  }

  assert.ok(hitosPaisesPorDiaMes(7, 9).some((h) => h.pais.slug === 'argentina'));
  assert.ok(hitosPaisesPorDiaMes(9, 16).some((h) => h.pais.slug === 'mexico'));
  assert.ok(hitosPaisesPorDiaMes(10, 10).some((h) => h.pais.slug === 'taiwan'));
  assert.ok(hitosPaisesPorDiaMes(10, 12).some((h) => h.pais.slug === 'espana'));

  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const urlsReales = new Set(
    generarUrlsSitio(
      cat,
      GUIAS_EDITORIALES.map((g) => g.slug),
      ZODIACOS.map((s) => s.slug),
      PAISES_HITOS.map((p) => p.slug)
    )
  );

  // Dia con celebracion exacta (14 de febrero - San Valentin): incluye publicaciones reales
  const resumenFeb14 = obtenerResumenFechaSinAnio(2, 14, cat.hubsPorSlug, cat.mensajesDe);
  assert.ok(resumenFeb14.fechasEspecialesExactas.some((f) => f.slug === 'feliz-san-valentin'));
  assert.ok(resumenFeb14.publicacionesExactas.length > 0, 'El 14 de febrero debe mostrar publicaciones reales de San Valentin');

  // Dia sin celebracion puntual (14 de enero): no inventa publicaciones falsas
  const resumenEne14 = obtenerResumenFechaSinAnio(1, 14, cat.hubsPorSlug, cat.mensajesDe);
  assert.equal(resumenEne14.fechasEspecialesExactas.length, 0);
  assert.equal(resumenEne14.publicacionesExactas.length, 0, 'Un dia sin efemeride puntual no debe inventar publicaciones');

  const resumenJul9 = obtenerResumenFechaSinAnio(7, 9, cat.hubsPorSlug, cat.mensajesDe);
  assert.equal(resumenJul9.etiquetaSinAnio, '9 de julio');
  assert.ok(!/\b20\d{2}\b/.test(resumenJul9.etiquetaSinAnio), 'El calendario no debe mostrar anio');
  assert.ok(resumenJul9.hitosPaises.some((h) => h.pais.slug === 'argentina'));
  assert.equal(resumenJul9.signo?.slug, 'cancer');
  assert.equal(resumenJul9.hubMes?.slug, 'cumpleanos-en-julio');

  const resumenFeb29 = obtenerResumenFechaSinAnio(2, 29, cat.hubsPorSlug, cat.mensajesDe);
  assert.equal(resumenFeb29.etiquetaSinAnio, '29 de febrero');
  assert.equal(resumenFeb29.signo?.slug, 'piscis');

  const indice = generarIndiceCalendarioAnualSinAnio(cat.hubsPorSlug, cat.mensajesDe);
  assert.equal(Object.keys(indice).length, 366, 'El indice anual sin anio debe cubrir los 366 dias (incl. 29/2)');

  // 100% de las URLs referenciadas en los 366 dias deben existir en el sitio real
  const mensajesReales = new Set(cat.todosMensajes.map((m) => `https://paracumpleanos.com/${m.slug}/`));
  for (const [clave, dia] of Object.entries(indice)) {
    assert.ok(urlsReales.has(`https://paracumpleanos.com/${dia.hubMesSlug}/`), `Hub mes inexistente en ${clave}: ${dia.hubMesSlug}`);
    assert.ok(urlsReales.has(`https://paracumpleanos.com/horoscopo/${dia.signoSlug}/`), `Signo inexistente en ${clave}: ${dia.signoSlug}`);
    for (const h of dia.hitosPaises) {
      assert.ok(urlsReales.has(`https://paracumpleanos.com/hitos-historicos/${h.paisSlug}/`), `Pais inexistente en ${clave}: ${h.paisSlug}`);
    }
    for (const f of [...dia.fechasEspecialesExactas, ...dia.fechasEspecialesDelMes]) {
      assert.ok(urlsReales.has(`https://paracumpleanos.com/${f.slug}/`), `Fecha especial inexistente en ${clave}: ${f.slug}`);
    }
    for (const p of dia.publicacionesExactas) {
      assert.ok(mensajesReales.has(`https://paracumpleanos.com/${p.slug}/`), `Publicacion inexistente en ${clave}: ${p.slug}`);
    }
  }

  const pubsMes = generarPublicacionesPorMesCalendario(cat.mensajesDe);
  for (let m = 1; m <= 12; m++) {
    assert.equal(pubsMes[m].length, 3, `El mes ${m} debe incluir 3 publicaciones reales`);
    for (const p of pubsMes[m]) {
      assert.ok(mensajesReales.has(`https://paracumpleanos.com/${p.slug}/`), `Publicacion mensual inexistente en mes ${m}: ${p.slug}`);
    }
  }
});

test('calidad editorial SEO en Trabajo/Profesion (g08) y Condolencias/Recuerdos sin repeticiones ni errores de genero', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);

  // 1. Condolencias y recuerdos sin muletillas repetitivas en titulos
  const dueloSlugs = [
    'condolencias',
    'frases-tristes-para-recordar-momentos',
    'frases-de-nostalgia-y-recuerdos',
    'mensajes-cuando-extranas-a-alguien'
  ];
  for (const slug of dueloSlugs) {
    const msgs = cat.mensajesDe(slug);
    assert.equal(msgs.length, 50, `Esperados 50 mensajes en ${slug}`);
    for (const m of msgs) {
      assert.ok(!/cuando se extrañ/i.test(m.titulo), `Titulo repetitivo con "cuando se extraña" en ${slug}: ${m.titulo}`);
      assert.ok(!/en momentos tristes$/i.test(m.titulo), `Sufijo mecanico en ${slug}: ${m.titulo}`);
      assert.ok(!/entre nostalgias$/i.test(m.titulo), `Sufijo mecanico en ${slug}: ${m.titulo}`);
    }
  }

  // 2. Trabajo, escuela y profesion sin errores de genero ni plantillas sin sentido
  const profFem = [
    'feliz-cumpleanos-para-doctora',
    'feliz-cumpleanos-para-mi-jefa',
    'feliz-cumpleanos-maestra',
    'feliz-cumpleanos-para-una-profesora-muy-especial',
    'feliz-cumpleanos-vecina'
  ];
  for (const slug of profFem) {
    const msgs = cat.mensajesDe(slug);
    assert.equal(msgs.length, 50);
    for (const m of msgs) {
      assert.ok(!/\b(saludarlo|lo rodean|rodeado de|compañero querido)\b/i.test(m.texto), `Concordancia masculina indebida en ${slug}: ${m.slug}`);
      assert.ok(!/En este día especial quiero destacar especialmente/i.test(m.texto), `Plantilla repetitiva en ${slug}: ${m.slug}`);
      assert.ok(!/Siempre encontrará en casa un lugar cálido para volver/i.test(m.titulo), `Titulo fuera de contexto en ${slug}: ${m.titulo}`);
    }
  }
  const profMasc = [
    'feliz-cumpleanos-doctor',
    'feliz-cumpleanos-jefe',
    'feliz-cumpleanos-profesor',
    'feliz-cumpleanos-pastor-imagenes-y-palabras',
    'feliz-cumpleanos-para-un-companero-de-trabajo',
    'frases-de-feliz-cumpleanos-para-un-alumno'
  ];
  for (const slug of profMasc) {
    const msgs = cat.mensajesDe(slug);
    assert.equal(msgs.length, 50);
    for (const m of msgs) {
      assert.ok(!/En este día especial quiero destacar especialmente/i.test(m.texto), `Plantilla repetitiva en ${slug}: ${m.slug}`);
      assert.ok(!/bajo cielo claro|en esta nueva etapa en esta nueva etapa/i.test(m.titulo), `Titulo artificial en ${slug}: ${m.titulo}`);
    }
  }
});

test('orden mas reciente primero, filtros universales en las 1000 categorias, aniversario +10 anos personalizable y popularidad dinamica', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);

  // 1. Orden mas reciente primero
  const ordenPrueba = ordenarMasRecientePrimero([
    { id: 'viejo', actualizado: '2026-11-15' },
    { id: 'medio', actualizado: '2026-11-19' },
    { id: 'nuevo1', actualizado: '2026-11-20' },
    { id: 'nuevo2', actualizado: '2026-11-20' }
  ]);
  assert.deepEqual(
    ordenPrueba.map((x) => x.id),
    ['nuevo2', 'nuevo1', 'medio', 'viejo'],
    'Las publicaciones mas recientes deben aparecer primero de arriba hacia abajo'
  );
  assert.equal(cat.hubs[0].actualizado, '2026-12-23', 'El primer hub del catalogo debe ser de la fecha mas reciente');

  // 2. Filtros de segmentacion en TODAS las 1000 categorias (incluyendo cartas, cristiano, profesionales y duelo_recuerdos)
  for (const hub of cat.hubs) {
    const msgs = cat.mensajesDe(hub.slug);
    const filtros = calcularFiltrosHub(msgs, hub, Math.min(12, msgs.length));
    assert.ok(filtros.length >= 2, `La categoria ${hub.slug} debe tener filtros de segmentacion visibles, tiene ${filtros.length}`);
  }
  const filtrosCartas = calcularFiltrosHub(cat.mensajesDe('cartas-para-mi-madre'), cat.hubsPorSlug.get('cartas-para-mi-madre'), 12);
  assert.ok(filtrosCartas.length >= 4, `cartas-para-mi-madre debe tener >= 4 segmentos activos, tiene ${filtrosCartas.length}`);

  // 3. Aniversarios completos: meses 2..11, anos 1..10 y +10 anos personalizable
  for (let m = 2; m <= 11; m++) {
    assert.ok(cat.hubsPorSlug.has(`felices-${m}-meses-de-novios`), `Falta hub felices-${m}-meses-de-novios`);
  }
  assert.ok(cat.hubsPorSlug.has('feliz-1-ano-de-novios'), 'Falta hub feliz-1-ano-de-novios');
  for (let a = 2; a <= 10; a++) {
    assert.ok(cat.hubsPorSlug.has(`felices-${a}-anos-de-novios`), `Falta hub felices-${a}-anos-de-novios`);
  }
  const msgsMas10 = cat.mensajesDe('mas-de-10-anos-de-novios');
  assert.equal(msgsMas10.length, 50);
  for (const m of msgsMas10) {
    assert.ok(m.titulo.includes('12 años') && m.texto.includes('12 años'), `Mensaje ${m.slug} debe contener "12 años" para adaptarse en vivo`);
    const adaptado = adaptarTextoAniosAniversario(m.texto, 25);
    assert.ok(adaptado.includes('25 años') && !adaptado.includes('12 años'), `Adaptacion a 25 anos fallo en ${m.slug}`);
  }
  assert.equal(normalizarAniosAniversario(5), 11);
  assert.equal(normalizarAniosAniversario(99), 80);
  assert.equal(normalizarAniosAniversario(20), 20);
  assert.equal(construirEtiquetaAnios(25), '25 años de novios (Bodas de Plata)');

  // 4. Ranking dinamico de guias mas visitadas y pool mixto popular en portada
  const baseGuias = rankearGuiasPorPopularidad(GUIAS_EDITORIALES);
  const ultimaGuia = baseGuias[baseGuias.length - 1];
  const conVisitas = rankearGuiasPorPopularidad(GUIAS_EDITORIALES, { [ultimaGuia.slug]: 20 });
  assert.equal(conVisitas[0].slug, ultimaGuia.slug, 'Una guia con mas visitas acumuladas debe subir al puesto #1');

  const poolMixto = seleccionarPoolPopularMixto(cat, 32);
  assert.equal(poolMixto.length, 32, 'El pool popular de portada debe traer 32 publicaciones');
  const gruposEnPool = new Set(poolMixto.map((it) => it.hub.grupo));
  assert.ok(gruposEnPool.size >= 8, `El pool popular debe mezclar >= 8 secciones distintas, mezcla ${gruposEnPool.size}`);
  assert.ok(gruposEnPool.has('duelo_recuerdos'), 'El pool popular debe incluir publicaciones de condolencias/recuerdos');
  assert.ok(gruposEnPool.has('aniversarios'), 'El pool popular debe incluir publicaciones de aniversarios');
});

test('impresion aisla solo la postal o banderines, descargas omiten titulo SEO y personalizador general queda intacto', () => {
  const baseSrc = fs.readFileSync(path.resolve('src/layouts/Base.astro'), 'utf8');
  const pcAppSrc = fs.readFileSync(path.resolve('public/pc-app.js'), 'utf8');
  const slugSrc = fs.readFileSync(path.resolve('src/pages/[slug].astro'), 'utf8');
  const cssSrc = fs.readFileSync(path.resolve('src/styles/global.css'), 'utf8');
  const persSrc = fs.readFileSync(path.resolve('src/components/PersonalizadorTarjeta.astro'), 'utf8');

  assert.ok(baseSrc.includes('/pc-app.js'), 'Base.astro debe cargar /pc-app.js');

  // 1. Descarga PNG / Instagram omite titulo SEO salvo mostrarTitulo explicito (Acrostico)
  assert.ok(
    pcAppSrc.includes('var mostrarTitulo = Boolean(opts.mostrarTitulo);') &&
      pcAppSrc.includes("var tituloCard = mostrarTitulo ? String(opts.title || '').trim() : '';"),
    'generarCanvasTarjeta debe omitir el titulo SEO por defecto al descargar tarjetas'
  );
  assert.ok(
    pcAppSrc.includes("dl.getAttribute('data-mostrar-titulo') === '1'") &&
      pcAppSrc.includes("ig.getAttribute('data-mostrar-titulo') === '1'"),
    'Los handlers de descarga PNG e Instagram deben activar titulo solo cuando data-mostrar-titulo="1"'
  );

  // 2. Vista postal en [slug].astro no imprime titulo SEO dentro de .tarjeta-visual
  assert.ok(
    !slugSrc.includes('<p class="tarjeta-visual-titulo">{registro.titulo}</p>'),
    'La postal de detalle no debe mostrar el titulo SEO dentro de .tarjeta-visual'
  );

  // 3. EstudioBanderines solo en la categoria banderines; PersonalizadorTarjeta SOLO dentro de publicaciones (!esHub), nunca en hubs ni paginacion
  const pagSrc = fs.readFileSync(path.resolve('src/pages/[slug]/[pagina].astro'), 'utf8');
  assert.ok(slugSrc.includes("const esBanderines = hub.slug === 'banderines-de-cumpleanos-para-imprimir';"));
  assert.ok(slugSrc.includes('<EstudioBanderines'));
  assert.ok(slugSrc.includes('<PersonalizadorTarjeta'));
  const idxRamaHub = slugSrc.indexOf('{esHub && editorialHub ?');
  const idxRamaMsg = slugSrc.indexOf(') : guiaMsg ?');
  const idxPers = slugSrc.indexOf('<PersonalizadorTarjeta');
  assert.ok(idxRamaHub !== -1 && idxRamaMsg > idxRamaHub && idxPers > idxRamaMsg, 'PersonalizadorTarjeta debe vivir unicamente dentro de la rama de publicacion individual (!esHub)');
  assert.equal((slugSrc.match(/<PersonalizadorTarjeta/g) || []).length, 1, 'Solo debe existir un PersonalizadorTarjeta en [slug].astro');
  assert.ok(!pagSrc.includes('PersonalizadorTarjeta'), 'Las paginas de paginacion de categorias no deben incluir PersonalizadorTarjeta');
  assert.ok(persSrc.includes('class="personalizador"'), 'PersonalizadorTarjeta debe seguir intacto para las publicaciones individuales');

  // 4. @media print oculta h1, meta, selectores y formularios dejando solo postal o hojas A4 de banderines
  assert.ok(cssSrc.includes('@media print'), 'Debe existir bloque @media print');
  assert.ok(cssSrc.includes('.selector-anios-aniv'), '@media print debe ocultar .selector-anios-aniv');
  assert.ok(cssSrc.includes('.meta-linea-editorial'), '@media print debe ocultar .meta-linea-editorial');
  assert.ok(cssSrc.includes('.banderines-print-area'), '@media print debe formatear las hojas A4 de banderines');
});

test('AdSense pub-7756135514831267 etiqueta todas las paginas, ads.txt y robots.txt permiten bots, header es accesible y existe OpinionesModeradas', () => {
  const baseSrc = fs.readFileSync(path.resolve('src/layouts/Base.astro'), 'utf8');
  assert.ok(baseSrc.includes('content="ca-pub-7756135514831267"'), 'Base.astro debe incluir meta google-adsense-account');
  assert.ok(
    baseSrc.includes('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7756135514831267'),
    'Base.astro debe cargar adsbygoogle.js con ca-pub-7756135514831267 en todas las paginas'
  );
  assert.ok(baseSrc.includes('id="nav-explorar-btn"') && baseSrc.includes('id="nav-explorar-menu"'), 'Base.astro debe incluir menu desplegable de secciones');
  assert.ok(baseSrc.includes('id="nav-mobile-btn"'), 'Base.astro debe incluir boton de menu movil');

  const privSrc = fs.readFileSync(path.resolve('src/pages/privacidad.astro'), 'utf8');
  assert.ok(privSrc.includes('ca-pub-7756135514831267'), 'privacidad.astro debe indicar ca-pub-7756135514831267');

  const adsRoot = fs.readFileSync(path.resolve('ads.txt'), 'utf8').trim();
  const adsPublic = fs.readFileSync(path.resolve('public/ads.txt'), 'utf8').trim();
  assert.equal(adsRoot, 'google.com, pub-7756135514831267, DIRECT, f08c47fec0942fa0', 'ads.txt raiz debe coincidir con el formato exacto de AdSense');
  assert.equal(adsPublic, adsRoot, 'public/ads.txt debe coincidir exactamente con ads.txt');

  const robots = fs.readFileSync(path.resolve('public/robots.txt'), 'utf8');
  for (const bot of ['Mediapartners-Google', 'Google-Display-Ads-Bot', 'AdsBot-Google', 'Allow: /ads.txt']) {
    assert.ok(robots.includes(bot), `public/robots.txt debe permitir ${bot}`);
  }

  assert.ok(fs.existsSync(path.resolve('src/components/OpinionesModeradas.astro')), 'Debe existir src/components/OpinionesModeradas.astro');
  const slugSrc = fs.readFileSync(path.resolve('src/pages/[slug].astro'), 'utf8');
  const guiaSrc = fs.readFileSync(path.resolve('src/pages/guias/[slug].astro'), 'utf8');
  assert.ok(slugSrc.includes('<OpinionesModeradas'), '[slug].astro debe incluir <OpinionesModeradas>');
  assert.ok(guiaSrc.includes('<OpinionesModeradas'), 'guias/[slug].astro debe incluir <OpinionesModeradas>');

  const indexSrc = fs.readFileSync(path.resolve('src/pages/index.astro'), 'utf8');
  assert.ok(!indexSrc.includes('Prueba en vivo') && !indexSrc.includes('id="portal-preview-card"'), 'index.astro no debe incluir el cartel Prueba en vivo ni portal-preview-card');
  for (const enlace of [
    'id="portal-buscador"',
    'id="sobre-esta-web"',
    'id="faq-portal"',
    'id="secciones-portal"',
    'id="portal-guias-populares"',
    'id="home-muestra-grilla"',
    '/calendario/',
    '/hitos-historicos/',
    '/condolencias/',
    '/mas-de-10-anos-de-novios/',
    '/herramientas/#banderines-imprimir',
    '/herramientas/',
    '/horoscopo/',
    '/guias/',
    '/categorias/',
    '/sobre-nosotros/',
    '/privacidad/'
  ]) {
    assert.ok(indexSrc.includes(enlace), `index.astro debe conservar el modulo/enlace ${enlace}`);
  }

  assert.ok(fs.existsSync(path.resolve('scripts/verificar-svd.mjs')), 'Debe existir scripts/verificar-svd.mjs');

  for (const archivo of [
    'src/layouts/Base.astro',
    'src/pages/index.astro',
    'src/pages/contacto.astro',
    'src/pages/sobre-nosotros.astro',
    'src/pages/privacidad.astro'
  ]) {
    const src = fs.readFileSync(path.resolve(archivo), 'utf8');
    assert.ok(src.includes('lamieldehorus@gmail.com'), `${archivo} debe incluir el contacto lamieldehorus@gmail.com`);
  }

  assert.ok(baseSrc.includes('GTM-NKFBN6X5') && baseSrc.includes('GTM-WKC77GT5'), 'Base.astro debe incluir contenedores GTM');
  assert.ok(baseSrc.includes('pc-cmp-banner') && baseSrc.includes('pc_consentimiento_v1'), 'Base.astro debe incluir RGPD CMP y Consent Mode v2');
  assert.ok(baseSrc.includes('pc-favoritas-barra') && baseSrc.includes('/tarot-egipcio/'), 'Base.astro debe incluir barra de guardadas y enlace a /tarot-egipcio/');
  assert.ok(fs.existsSync(path.resolve('public/compartidos-historial.json')), 'Debe existir public/compartidos-historial.json');
  assert.ok(indexSrc.includes('id="lo-mas-compartido"') && indexSrc.includes('/tarot-egipcio/'), 'index.astro debe incluir #lo-mas-compartido y /tarot-egipcio/');
  for (const enlaceFiestas of [
    'id="especial-fiestas-temporada"',
    '/feliz-dia-de-la-virgen/',
    '/frases-para-el-arbolito-de-navidad/',
    '/mensajes-de-feliz-navidad/',
    '/frases-de-fin-de-ano/',
    '/frases-comienzo-de-ano-nuevo/',
    '/feliz-dia-de-reyes/'
  ]) {
    assert.ok(indexSrc.includes(enlaceFiestas), `index.astro debe destacar en portada ${enlaceFiestas}`);
  }
});

test('GSC noindex/rastreada: 0 mensajes en noindex, robots bloquea .json, /posts/* GSC resuelven, explicacionCosmica (50230) y paginacion 100% unicas', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);

  // 1. Solo 404.astro emite noindex={true}; paginacion nunca emite noindex; robots.txt bloquea /*.json$
  const robots = fs.readFileSync(path.resolve('public/robots.txt'), 'utf8');
  assert.ok(robots.includes('Disallow: /*.json$'), 'robots.txt debe bloquear endpoints legacy .json');
  const pagSrc = fs.readFileSync(path.resolve('src/pages/[slug]/[pagina].astro'), 'utf8');
  assert.ok(!pagSrc.includes('noindex'), '[slug]/[pagina].astro nunca debe emitir noindex');
  const pag404 = fs.readFileSync(path.resolve('src/pages/404.astro'), 'utf8');
  assert.ok(pag404.includes('noindex={true}'), '404.astro debe mantener noindex={true}');

  // 2. Los 9 slugs /posts/* detectados en GSC resuelven a hubs reales
  const postsGsc = [
    '30-plantillas-de-invitaciones-para-cumpleanos',
    '100-frases-de-cumpleanos-que-emocionan',
    'outfits-para-cumpleanos-2026',
    'zenitsu-cumpleanos',
    'feliz-cumpleanos-querida-hija',
    'frases-de-cumpleanos-para-hermanos',
    'como-organizar-un-cumpleanos-en-7-dias',
    '20-ideas-de-tematicas-para-cumpleanos-que-nadie-mas-tiene',
    '10-ideas-para-cumpleanos-inolvidables'
  ];
  for (const pSlug of postsGsc) {
    assert.ok(
      REDIRECCIONES_POSTS.some((r) => r.slugOrigen === pSlug),
      `Falta redireccion en REDIRECCIONES_POSTS para /posts/${pSlug}/`
    );
    const destino = sugerirHubParaRutaLegada(`/posts/${pSlug}/`, cat.hubs);
    assert.ok(destino && cat.hubsPorSlug.has(destino), `/posts/${pSlug}/ debe resolver a hub real, resolvio: ${destino}`);
  }

  // 3. [slug].astro renderiza .contexto-frase-cosmico ANTES de #mensaje-detalle-bloque
  const slugSrc = fs.readFileSync(path.resolve('src/pages/[slug].astro'), 'utf8');
  const idxCtx = slugSrc.indexOf('class="contexto-frase-cosmico"');
  const idxDetalle = slugSrc.indexOf('id="mensaje-detalle-bloque"');
  const idxBanderin = slugSrc.indexOf('class="guia-banderin-articulo"');
  assert.ok(idxCtx !== -1 && idxDetalle > idxCtx && idxBanderin > idxCtx, 'La explicacion cosmica debe renderizarse antes de la frase/guia');

  // 4. explicacionCosmicaMensaje: 50230/50230 unicas y sin contaminacion de tono ni duelo con "Festeja"
  const explicaciones = new Set<string>();
  for (const m of cat.todosMensajes) {
    const hub = cat.hubDe(m)!;
    const ex = explicacionCosmicaMensaje(m, hub);
    assert.ok(ex.titulo.length >= 12 && ex.parrafos.length === 2);
    assert.ok(ex.cuandoUsar.length >= 25 && ex.detallePersonalizar.length >= 25 && ex.faqMensaje.pregunta.length >= 12);
    const blob = `${ex.titulo} | ${ex.parrafos.join(' ')}`;
    const blobCompleto = `${blob} ${ex.cuandoUsar} ${ex.detallePersonalizar} ${ex.faqMensaje.pregunta} ${ex.faqMensaje.respuesta}`;
    assert.ok(
      !/(seg de lectura|Leer más|sin cortes de|apertura en|bajo el eje|en el personalizador|extensión de \d+|párrafos epistolares|en español rioplatense|\d+\s+palabras)/i.test(
        `${ex.enfoqueLabel} ${blob}`
      ),
      `Explicacion robotica de redaccion detectada en ${m.slug}`
    );
    explicaciones.add(blob);

    const isDuelo = /fallecid|hasta-el-cielo|condolencias|pesame|consuelo|luctuoso|tristes|nostalgia|extranas/.test(hub.slug) || hub.grupo === 'duelo_recuerdos';
    const isAniv = /^(?!.*luctuoso).*(meses-de-novios|ano-de-novios|anos-de-novios|bodas-de-|aniversario)/.test(hub.slug);
    if (isDuelo) {
      assert.ok(!/(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])(torta|pastel|sopl[aá]|velas|fiesta|festej[a-záéíóú]*|brindis|regalos)(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])/i.test(`${m.titulo} ${blobCompleto}`), `Contaminacion festiva en duelo ${m.slug}`);
    }
    if (isAniv) {
      assert.ok(!/cumpleaños/i.test(blobCompleto), `Explicacion de aniversario menciona cumpleanos en ${m.slug}`);
    }
  }
  assert.equal(explicaciones.size, 50230, `Las 50230 explicaciones deben ser unicas, hay ${explicaciones.size}`);

  // 5. editorialPaginaHub: meta y lead unicos en todas las paginas /2/..total
  const pagMetas = new Set<string>();
  const pagLeads = new Set<string>();
  let totalPags = 0;
  for (const hub of cat.hubs) {
    const msgs = cat.mensajesDe(hub.slug);
    const total = Math.ceil(msgs.length / POR_PAGINA);
    for (let p = 2; p <= total; p++) {
      totalPags++;
      const lote = msgs.slice((p - 1) * POR_PAGINA, p * POR_PAGINA);
      const ep = editorialPaginaHub(hub, lote, p, total);
      assert.ok(ep.metaDescripcion.length >= 100 && ep.metaDescripcion.length <= 165);
      pagMetas.add(ep.metaDescripcion);
      pagLeads.add(ep.leadParrafos.join(' '));
    }
  }
  assert.equal(pagMetas.size, totalPags, 'Cada pagina /2/..N debe tener metaDescripcion unica');
  assert.equal(pagLeads.size, totalPags, 'Cada pagina /2/..N debe tener lead unico');
});

test('sitemap.xml.ts y sitemap-categorias.xml.ts actualizan lastmod con edicion 2026-12-09 y diciembre 2026-12-10 sin fechas obsoletas ni validacion PR rota', () => {
  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const slugsGuias = GUIAS_EDITORIALES.map((g) => g.slug);
  const slugsSignos = ZODIACOS.map((s) => s.slug);
  const slugsPaises = PAISES_HITOS.map((p) => p.slug);
  const slugsTarot = TAROT_MAYORES_22.map((a) => a.slug);
  const urls = generarUrlsSitio(
    cat,
    slugsGuias,
    slugsSignos,
    slugsPaises,
    slugsTarot,
    DIAS_DICIEMBRE_NUMS,
    URLS_PUBLICACIONES_DICIEMBRE
  );
  const mapaActual = construirMapaLastmodSitemap(
    cat,
    GUIAS_EDITORIALES,
    slugsSignos,
    slugsPaises,
    '2026-11-22',
    '2026-12-09',
    slugsTarot,
    DIAS_DICIEMBRE_NUMS,
    ACTUALIZADO_DICIEMBRE,
    URLS_PUBLICACIONES_DICIEMBRE
  );

  assert.equal(mapaActual['https://paracumpleanos.com/'], '2026-12-23');
  assert.equal(mapaActual['https://paracumpleanos.com/calendario/'], '2026-12-23');
  assert.equal(mapaActual['https://paracumpleanos.com/diciembre/'], '2026-12-10');
  assert.equal(mapaActual['https://paracumpleanos.com/diciembre/1/'], '2026-12-10');
  assert.equal(mapaActual['https://paracumpleanos.com/diciembre/24/saludo-corto-para-el-24-de-diciembre/'], '2026-12-10');
  assert.equal(mapaActual['https://paracumpleanos.com/diciembre/31/'], '2026-12-10');
  assert.equal(mapaActual['https://paracumpleanos.com/tarot-egipcio/'], '2026-12-09');
  assert.equal(mapaActual['https://paracumpleanos.com/tarot-egipcio/el-mago/'], '2026-12-09');
  assert.equal(mapaActual['https://paracumpleanos.com/feliz-cumpleanos-mama/'], '2026-12-09');
  assert.equal(mapaActual['https://paracumpleanos.com/feliz-cumpleanos-mama/2/'], '2026-12-09');
  assert.equal(mapaActual['https://paracumpleanos.com/feliz-dia-de-la-virgen/'], '2026-12-09');
  assert.equal(mapaActual['https://paracumpleanos.com/frases-de-fin-de-ano/'], '2026-12-09');
  assert.equal(mapaActual['https://paracumpleanos.com/hitos-historicos/argentina/'], '2026-11-22');
  assert.equal(mapaActual['https://paracumpleanos.com/horoscopo/geminis/'], '2026-11-22');
  for (const m of cat.todosMensajes) {
    const esperado = m.actualizado && m.actualizado > '2026-12-09' ? m.actualizado : '2026-12-09';
    assert.equal(mapaActual[`https://paracumpleanos.com/${m.slug}/`], esperado, `Mensaje ${m.slug} debe reflejar ${esperado}`);
  }
  for (const g of GUIAS_EDITORIALES) {
    assert.equal(mapaActual[`https://paracumpleanos.com/guias/${g.slug}/`], g.fechaActualizacion || g.fechaPublicacion);
  }
  assert.equal(urls.filter((u) => !mapaActual[u]).length, 0, 'Todas las URLs del sitemap deben tener lastmod');

  const sitemapSrc = fs.readFileSync(path.resolve('src/pages/sitemap.xml.ts'), 'utf8');
  assert.ok(
    sitemapSrc.includes("'2026-12-09'") &&
      sitemapSrc.includes('DIAS_DICIEMBRE_NUMS') &&
      sitemapSrc.includes('URLS_PUBLICACIONES_DICIEMBRE'),
    'sitemap.xml.ts debe incluir fecha 2026-12-09, DIAS_DICIEMBRE_NUMS y URLS_PUBLICACIONES_DICIEMBRE'
  );

  const sitemapCatSrc = fs.readFileSync(path.resolve('src/pages/sitemap-categorias.xml.ts'), 'utf8');
  assert.ok(
    sitemapCatSrc.includes("'2026-12-09'") &&
      sitemapCatSrc.includes('DIAS_DICIEMBRE_NUMS') &&
      sitemapCatSrc.includes('URLS_PUBLICACIONES_DICIEMBRE'),
    'sitemap-categorias.xml.ts debe incluir fecha 2026-12-09, DIAS_DICIEMBRE_NUMS y URLS_PUBLICACIONES_DICIEMBRE'
  );

  const slugSrc = fs.readFileSync(path.resolve('src/pages/[slug].astro'), 'utf8');
  assert.ok(slugSrc.includes("'2026-12-09'"), '[slug].astro debe alinear actualizado con 2026-12-09');

  const prWf = fs.readFileSync(path.resolve('.github/workflows/validate-pr.yml'), 'utf8');
  assert.ok(!prWf.includes('18814'), 'validate-pr.yml no debe hardcodear 18814 URLs');
  assert.ok(!prWf.includes('No usar lastmod'), 'validate-pr.yml debe validar lastmod ISO en lugar de prohibirlo');
});

test('calidad de prosa natural: 0 y ilusion, 0 duplicaciones lexicas y g11/g12/g13/g18 sin cliches ni eco literal del titulo', () => {
  const cat = crearCatalogo(cargarDatosCompletos());
  const rxYIlusion = /(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])y\s+ilusi[oó]n/i;
  const rxRaizDupe = /celebr\w+\s+celebr\w+|brind\w+\s+brind\w+|salud\w+\s+salud\w+|alegr[ií]a\s+alegr[ií]a|serenidad,\s+serenidad|logros\s+lograd/i;
  const rxClichesEstacionales = /(certeza tranquila|dejan raíz honda|deja huella duradera|empeño diario|en su sentido profundo|en tiempos apurados donde casi todo se responde)/i;

  for (const m of cat.todosMensajes) {
    const tit = String(m.titulo || '');
    const txt = String(m.texto || '');
    assert.ok(!rxYIlusion.test(`${tit} ${txt}`), `Error ortografico y ilusion en ${m.slug}`);
    assert.ok(!rxRaizDupe.test(`${tit} ${txt}`), `Duplicacion de raiz en ${m.slug}`);
  }

  const archivosEstacionales = ['g11-meses.json', 'g12-fechas-hitos.json', 'g13-fechas-anuales.json', 'g18-navidad-fiestas-fin-de-ano.json'];
  for (const archivo of archivosEstacionales) {
    const regs = JSON.parse(fs.readFileSync(path.resolve('data/categorias', archivo), 'utf8'));
    for (const r of regs) {
      if (r.tipo !== 'mensaje') continue;
      assert.ok(!r.texto.startsWith(r.titulo), `${archivo}/${r.slug} repite su titulo al inicio`);
      assert.ok(!rxClichesEstacionales.test(r.texto), `${archivo}/${r.slug} contiene frase hecha mecanica`);
    }
  }

  const rxPoseRoto = /\b(tu (?:fin de año|día (?:de la|de los|de reyes|del trabajador|del niño|del amigo|del maestro)|arbolito|recién nacido|para mí|año nuevo|comienzo de año|navidad|nochebuena|pascuas|halloween|motivaciones|banderines|invitaciones|estados de whatsapp|respuesta a saludos|brindis en fiesta)|orientados a tu\b|apodo (?:real|habitual) de tu cumpleaños\b|quien celebra (?:para mí|bebé|pareja 25)|apodo (?:real|habitual) de esta ocasión|apodo de celebrar|obsequio hacia tu (?:fin de año|navidad|día|arbolito|pascuas|halloween))/i;
  for (const h of cat.hubs) {
    const ed = editorialHubCompleto(h, cat.mensajesDe(h.slug));
    assert.ok(!rxPoseRoto.test(ed.resumenColeccion + ' ' + ed.claves.join(' ')), `Pose o destinatario roto en hub ${h.slug}: ${ed.resumenColeccion}`);
    assert.ok(!/(0 intermedios|0 cartas|promedio de \d+ palabras|breves whatsapp|poéticos \/ en verso)/i.test(ed.resumenColeccion), `Telemetria robotica en resumenColeccion de ${h.slug}: ${ed.resumenColeccion}`);
  }
  for (const m of cat.todosMensajes) {
    const h = cat.hubDe(m)!;
    const ex = explicacionCosmicaMensaje(m, h);
    const titLower = String(m.titulo || '').trim().toLowerCase();
    const pSinTitulo = ex.parrafos.join(' ').replace(titLower, '').replace(String(m.titulo || ''), '');
    const blobEx = `${ex.titulo} ${pSinTitulo} ${ex.cuandoUsar} ${ex.detallePersonalizar} ${ex.faqMensaje.pregunta}`;
    assert.ok(!rxPoseRoto.test(blobEx), `Pose roto en explicacion de ${m.slug}: ${blobEx}`);
  }
});

test('categoria Diciembre (1 al 31): portada limpia, redaccion natural, 186 publicaciones interconectadas e interlinking verificado', () => {
  assert.equal(DICIEMBRE_DIAS.length, 31, 'Debe haber exactamente 31 dias de diciembre');
  assert.equal(TODOS_MENSAJES_DICIEMBRE.length, 186, 'Debe haber 186 publicaciones individuales (6 por dia)');
  assert.deepEqual(
    DIAS_DICIEMBRE_NUMS,
    Array.from({ length: 31 }, (_, i) => i + 1),
    'Los dias deben ser contiguos del 1 al 31'
  );
  assert.equal(URL_CATEGORIA_DICIEMBRE, '/diciembre/');

  const cat = crearCatalogo(cargarDatosCompletos());
  const guiasSet = new Set(GUIAS_EDITORIALES.map((g) => g.slug));
  const paisesSet = new Set(PAISES_HITOS.map((p) => p.slug));
  const signosSet = new Set(ZODIACOS.map((s) => s.slug));

  const seoTitles = new Set<string>();
  const h1s = new Set<string>();
  const metas = new Set<string>();
  const pulsos = new Set<string>();
  const leads = new Set<string>();
  const msgSlugs = new Set<string>();
  const msgTitulos = new Set<string>();
  const msgTextos = new Set<string>();

  const rxCliches =
    /(vuelta al sol|proyectos lindos|salud firme|nuevo año personal|descanso reparador|brindamos por vos|certeza tranquila|dejan raíz honda|deja huella duradera|empeño diario|Para vos hoy,|y\s+ilusi[oó]n)/i;
  const rxMuletillaInicio =
    /^(Sin embargo|Además|Por otro lado|Por su parte|Asimismo|Cabe destacar|Cabe señalar|En resumen|En conclusión|Aunque|De hecho|A modo de cierre|Igualmente|Por lo tanto|No obstante)\b/;

  function assertNaturalYClaro(ctx: string, texto: string) {
    const limpio = texto.trim();
    assert.ok(!rxMuletillaInicio.test(limpio), `Muletilla prohibida al inicio (${ctx}): ${limpio}`);
    assert.ok(!rxCliches.test(limpio), `Cliché detectado (${ctx}): ${limpio}`);
    assert.ok(!/\b\d\.\d{3}\b/.test(limpio), `Año con punto de miles (${ctx}): ${limpio}`);
    assert.ok(!/\{[a-zA-Z0-9_]+\}/.test(limpio), `Placeholder sin resolver (${ctx}): ${limpio}`);
    for (const oracion of limpio.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean)) {
      const cantPalabras = oracion.split(/\s+/).length;
      assert.ok(cantPalabras <= 30, `Oración larga (${cantPalabras} palabras) en ${ctx}: ${oracion}`);
    }
  }

  function assertHrefReal(ctx: string, href: string) {
    const clean = href.replace(/^\/|\/$/g, '');
    const parts = clean.split('/');
    let ok = false;
    if (parts[0] === 'diciembre' && (parts.length === 1 || (parts.length === 2 && Number(parts[1]) >= 1 && Number(parts[1]) <= 31))) {
      ok = true;
    } else if (parts[0] === 'horoscopo' && signosSet.has(parts[1])) {
      ok = true;
    } else if (parts[0] === 'hitos-historicos' && (!parts[1] || paisesSet.has(parts[1]))) {
      ok = true;
    } else if (parts[0] === 'calendario') {
      ok = true;
    } else if (parts[0] === 'guias' && guiasSet.has(parts[1])) {
      ok = true;
    } else if (parts.length === 1 && cat.hubsPorSlug.has(parts[0])) {
      ok = true;
    }
    assert.ok(ok, `Enlace interno roto o no registrado (${ctx}): ${href}`);
  }

  for (const faqHub of DICIEMBRE_HUB_FAQS) {
    assertNaturalYClaro('hubFaqP', faqHub.pregunta);
    assertNaturalYClaro('hubFaqR', faqHub.respuesta);
  }

  const tonosEsperados = ['corto', 'emotivo', 'familia', 'pareja', 'humor', 'carta'];

  for (const d of DICIEMBRE_DIAS) {
    const signoExp = signoEsperadoDiciembre(d.dia);
    const estExp = estacionEsperadaDiciembre(d.dia);
    assert.equal(d.signoSlug, signoExp.slug, `Signo incorrecto en dia ${d.dia}`);
    assert.equal(d.signoNombre, signoExp.nombre, `Nombre signo incorrecto en dia ${d.dia}`);
    assert.equal(d.signoSimbolo, signoExp.simbolo, `Simbolo signo incorrecto en dia ${d.dia}`);
    assert.equal(d.estacionSurNorte, estExp, `Estacion incorrecta en dia ${d.dia}`);
    assert.equal(urlDiaDiciembre(d.dia), `/diciembre/${d.dia}/`);

    assert.ok(d.seoTitle.length >= 42 && d.seoTitle.length <= 68, `seoTitle fuera de rango en dia ${d.dia}: ${d.seoTitle.length}`);
    assert.ok(d.meta.length >= 120 && d.meta.length <= 165, `meta fuera de rango en dia ${d.dia}: ${d.meta.length}`);
    assert.ok(!d.lead[0].startsWith(d.h1), `El lead repite el h1 en dia ${d.dia}`);
    assert.equal(d.lead.length, 2);
    assert.equal(d.perfilClaves.length, 3);
    assert.ok(d.efemeridesLista.length >= 3, `Faltan efemerides en dia ${d.dia}`);
    assert.equal(d.celebrarTips.length, 3);
    assert.equal(d.mensajes.length, 6, `El dia ${d.dia} debe tener 6 publicaciones`);
    assert.equal(d.faqs.length, 3);

    for (const en of d.enlacesFestivos || []) {
      assertHrefReal(`dia${d.dia}.festivo`, en.href);
    }

    seoTitles.add(d.seoTitle);
    h1s.add(d.h1);
    metas.add(d.meta);
    pulsos.add(d.pulsoCalendario);
    leads.add(d.lead.join(' '));

    for (const [k, p] of [
      ['seoTitle', d.seoTitle],
      ['h1', d.h1],
      ['meta', d.meta],
      ['pulso', d.pulsoCalendario],
      ['lead0', d.lead[0]],
      ['lead1', d.lead[1]],
      ['perfilTit', d.perfilTitulo],
      ['perfilIntro', d.perfilIntro],
      ['efemTit', d.efemeridesTitulo],
      ['efemIntro', d.efemeridesIntro],
      ['celTit', d.celebrarTitulo],
      ['celIntro', d.celebrarIntro]
    ] as const) {
      assertNaturalYClaro(`dia${d.dia}.${k}`, p);
    }

    const pkInicio = new Set<string>();
    d.perfilClaves.forEach((c, idx) => {
      assertNaturalYClaro(`dia${d.dia}.pkN${idx}`, c.negrita);
      assertNaturalYClaro(`dia${d.dia}.pkT${idx}`, c.texto);
      pkInicio.add(c.negrita.split(/\s+/)[0].toLowerCase());
    });
    assert.equal(pkInicio.size, 3, `perfilClaves repite palabra inicial en dia ${d.dia}`);

    const ctInicio = new Set<string>();
    d.celebrarTips.forEach((c, idx) => {
      assertNaturalYClaro(`dia${d.dia}.ctN${idx}`, c.negrita);
      assertNaturalYClaro(`dia${d.dia}.ctT${idx}`, c.texto);
      ctInicio.add(c.negrita.split(/\s+/)[0].toLowerCase());
    });
    assert.equal(ctInicio.size, 3, `celebrarTips repite palabra inicial en dia ${d.dia}`);

    d.efemeridesLista.forEach((ef, idx) => {
      assertNaturalYClaro(`dia${d.dia}.efE${idx}`, ef.etiqueta);
      assertNaturalYClaro(`dia${d.dia}.efD${idx}`, ef.detalle);
    });

    d.faqs.forEach((faq, idx) => {
      assertNaturalYClaro(`dia${d.dia}.faqP${idx}`, faq.pregunta);
      assertNaturalYClaro(`dia${d.dia}.faqR${idx}`, faq.respuesta);
    });

    assert.deepEqual(
      d.mensajes.map((m) => m.tono),
      tonosEsperados,
      `Tonos faltantes u orden inesperado en dia ${d.dia}`
    );

    for (const m of d.mensajes) {
      assert.ok(m.titulo.length >= 10 && m.texto.length >= 40, `Mensaje corto en dia ${d.dia}/${m.tono}`);
      assert.ok(m.cuandoUsar.length >= 15 && m.consejoPersonalizar.length >= 15, `Faltan notas de uso en ${d.dia}/${m.slug}`);
      assert.ok(m.enlacesRelacionados.length >= 2, `Faltan interlinks en ${d.dia}/${m.slug}`);
      for (const rel of m.enlacesRelacionados) {
        assertHrefReal(`dia${d.dia}.${m.slug}`, rel.href);
      }
      assertNaturalYClaro(`dia${d.dia}.${m.slug}.tit`, m.titulo);
      assertNaturalYClaro(`dia${d.dia}.${m.slug}.uso`, m.cuandoUsar);
      assertNaturalYClaro(`dia${d.dia}.${m.slug}.pers`, m.consejoPersonalizar);
      m.texto.split('\n\n').forEach((parr, pIdx) => assertNaturalYClaro(`dia${d.dia}.${m.slug}.p${pIdx}`, parr));
      assert.equal(urlPublicacionDiciembre(d.dia, m.slug), `/diciembre/${d.dia}/${m.slug}/`);
      msgSlugs.add(`${d.dia}/${m.slug}`);
      msgTitulos.add(m.titulo);
      msgTextos.add(m.texto);
    }
  }

  assert.equal(seoTitles.size, 31);
  assert.equal(h1s.size, 31);
  assert.equal(metas.size, 31);
  assert.equal(pulsos.size, 31);
  assert.equal(leads.size, 31);
  assert.equal(msgSlugs.size, 186);
  assert.equal(msgTitulos.size, 186);
  assert.equal(msgTextos.size, 186);

  const portadaSrc = fs.readFileSync(path.resolve('src/pages/index.astro'), 'utf8');
  assert.ok(!portadaSrc.includes('dic-strip-portal'), 'La portada NO debe tener la tira de chips del 1 al 31');
  assert.ok(!portadaSrc.includes('dic-mini-grid'), 'La portada NO debe tener grilla de botones del 1 al 31');
  assert.ok(portadaSrc.includes('href="/diciembre/"'), 'La portada debe enlazar a /diciembre/ dentro de sus categorias');

  for (const archivo of [
    'src/pages/index.astro',
    'src/pages/categorias.astro',
    'src/pages/[slug].astro',
    'src/pages/calendario/index.astro',
    'src/pages/horoscopo/[signo].astro',
    'src/lib/layout-cache.ts',
    'src/lib/pares-contextuales.ts',
    'src/layouts/Base.astro',
    'src/lib/static-renderer.ts',
    'scripts/enviar-indexnow.mjs'
  ]) {
    const src = fs.readFileSync(path.resolve(archivo), 'utf8');
    assert.ok(src.includes('/diciembre/'), `${archivo} debe enlazar o cargar /diciembre/`);
    assert.ok(!src.includes('/calendario/diciembre'), `${archivo} no debe conservar ruta obsoleta /calendario/diciembre`);
  }

  assert.ok(!fs.existsSync(path.resolve('src/pages/calendario/diciembre/index.astro')));
  assert.ok(!fs.existsSync(path.resolve('src/pages/calendario/diciembre/[dia].astro')));

  const dicIndexTemplate = fs.readFileSync(path.resolve('src/pages/diciembre/index.astro'), 'utf8');
  assert.ok(!dicIndexTemplate.includes('dic-dia-badge') && !dicIndexTemplate.includes('dic-signo-pill'));

  const diaTemplate = fs.readFileSync(path.resolve('src/pages/diciembre/[dia].astro'), 'utf8');
  assert.ok(diaTemplate.includes('hp.pais.slug') && diaTemplate.includes('hp.evento.titulo'), '[dia].astro debe leer hp.pais y hp.evento');
  assert.ok(!diaTemplate.includes('hp.paisSlug') && !diaTemplate.includes('hg.anio}'), '[dia].astro no debe usar campos inexistentes de hitos');
  assert.ok(diaTemplate.includes('urlPublicacionDiciembre') && diaTemplate.includes('ETIQUETAS_TONO_DICIEMBRE[t]'), '[dia].astro debe enlazar a las páginas individuales y etiquetar los filtros');

  const pubTemplate = fs.readFileSync(path.resolve('src/pages/diciembre/[dia]/[slug].astro'), 'utf8');
  assert.ok(pubTemplate.includes('<Base') && pubTemplate.includes('<PersonalizadorTarjeta') && pubTemplate.includes('<Compartir') && pubTemplate.includes('<OpinionesModeradas'), '[dia]/[slug].astro debe usar la plantilla completa');
});

test('Enero (1 al 31) y la barra lateral suman ambas categorias (1002) con 186 publicaciones unicas y bien redactadas', () => {
  const datosPre = cargarDatosCompletos();
  const catPre = crearCatalogo(datosPre);
  assert.equal(catPre.hubs.length + 2, 1002);
  assert.equal((catPre.hubsPorGrupo.get('meses')?.length || 0) + 2, 14);

  const lcSrc = fs.readFileSync(path.resolve('src/lib/layout-cache.ts'), 'utf8');
  assert.ok(lcSrc.includes('export const TOTAL_CATEGORIAS_MESES_DIAS = 2;'));
  assert.ok(lcSrc.includes('export const TOTAL_CATEGORIAS = hubs.length + TOTAL_CATEGORIAS_MESES_DIAS;'));
  assert.ok(lcSrc.includes('export const TOTAL_MENSAJES_MESES_DIAS = 372;'));
  assert.ok(lcSrc.includes('<h2>Categorías (${TOTAL_CATEGORIAS})</h2>'));
  assert.ok(lcSrc.includes('href="/enero/">Enero (1 al 31)</a>'));
  assert.ok(lcSrc.includes('href="/diciembre/">Diciembre (1 al 31)</a>'));
  assert.ok(lcSrc.includes("g.id === 'meses' ? lista.length + TOTAL_CATEGORIAS_MESES_DIAS : lista.length"));

  assert.equal(URL_CATEGORIA_ENERO, '/enero/');
  assert.equal(ENERO_DIAS.length, 31);
  assert.equal(DIAS_ENERO_NUMS.length, 31);
  assert.equal(TODOS_MENSAJES_ENERO.length, 186);
  assert.equal(URLS_PUBLICACIONES_ENERO.length, 186);
  assert.deepEqual(ENERO_DIAS.map((d) => d.dia), DIAS_ENERO_NUMS);

  const datos = cargarDatosCompletos();
  const cat = crearCatalogo(datos);
  const signosSet = new Set(ZODIACOS.map((z) => z.slug));
  const paisesSet = new Set(PAISES_HITOS.map((p) => p.slug));
  const guiasSet = new Set(GUIAS_EDITORIALES.map((g) => g.slug));

  const seoTitles = new Set<string>();
  const h1s = new Set<string>();
  const metas = new Set<string>();
  const pulsos = new Set<string>();
  const leads = new Set<string>();
  const msgSlugs = new Set<string>();
  const msgTitulos = new Set<string>();
  const msgTextos = new Set<string>();

  const rxCliches =
    /(vuelta al sol|proyectos lindos|salud firme|nuevo año personal|descanso reparador|brindamos por vos|certeza tranquila|dejan raíz honda|deja huella duradera|empeño diario|Para vos hoy,|y\s+ilusi[oó]n)/i;
  const rxMuletillaInicio =
    /^(Sin embargo|Además|Por otro lado|Por su parte|Asimismo|Cabe destacar|Cabe señalar|En resumen|En conclusión|Aunque|De hecho|A modo de cierre|Igualmente|Por lo tanto|No obstante)\b/;

  function assertNaturalYClaro(ctx: string, texto: string) {
    const limpio = texto.trim();
    assert.ok(!rxMuletillaInicio.test(limpio), `Muletilla prohibida al inicio (${ctx}): ${limpio}`);
    assert.ok(!rxCliches.test(limpio), `Cliché detectado (${ctx}): ${limpio}`);
    assert.ok(!/\b\d\.\d{3}\b/.test(limpio), `Año con punto de miles (${ctx}): ${limpio}`);
    assert.ok(!/\{[a-zA-Z0-9_]+\}/.test(limpio), `Placeholder sin resolver (${ctx}): ${limpio}`);
    for (const oracion of limpio.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean)) {
      const cantPalabras = oracion.split(/\s+/).length;
      assert.ok(cantPalabras <= 30, `Oración larga (${cantPalabras} palabras) en ${ctx}: ${oracion}`);
    }
  }

  function assertHrefReal(ctx: string, href: string) {
    const clean = href.replace(/^\/|\/$/g, '');
    const parts = clean.split('/');
    let ok = false;
    if (parts[0] === 'enero' && (parts.length === 1 || (parts.length === 2 && Number(parts[1]) >= 1 && Number(parts[1]) <= 31))) {
      ok = true;
    } else if (parts[0] === 'diciembre' && (parts.length === 1 || (parts.length === 2 && Number(parts[1]) >= 1 && Number(parts[1]) <= 31))) {
      ok = true;
    } else if (parts[0] === 'horoscopo' && signosSet.has(parts[1])) {
      ok = true;
    } else if (parts[0] === 'hitos-historicos' && (!parts[1] || paisesSet.has(parts[1]))) {
      ok = true;
    } else if (parts[0] === 'calendario') {
      ok = true;
    } else if (parts[0] === 'guias' && guiasSet.has(parts[1])) {
      ok = true;
    } else if (parts.length === 1 && cat.hubsPorSlug.has(parts[0])) {
      ok = true;
    }
    assert.ok(ok, `Enlace interno roto o no registrado (${ctx}): ${href}`);
  }

  for (const faqHub of ENERO_HUB_FAQS) {
    assertNaturalYClaro('eneroHubFaqP', faqHub.pregunta);
    assertNaturalYClaro('eneroHubFaqR', faqHub.respuesta);
  }

  const tonosEsperados = ['corto', 'emotivo', 'familia', 'pareja', 'humor', 'carta'];

  for (const d of ENERO_DIAS) {
    const signoExp = signoEsperadoEnero(d.dia);
    const estExp = estacionEsperadaEnero(d.dia);
    assert.equal(d.signoSlug, signoExp.slug, `Signo incorrecto en dia ${d.dia}`);
    assert.equal(d.signoNombre, signoExp.nombre, `Nombre signo incorrecto en dia ${d.dia}`);
    assert.equal(d.signoSimbolo, signoExp.simbolo, `Simbolo signo incorrecto en dia ${d.dia}`);
    assert.equal(d.estacionSurNorte, estExp, `Estacion incorrecta en dia ${d.dia}`);
    assert.equal(urlDiaEnero(d.dia), `/enero/${d.dia}/`);

    assert.ok(d.seoTitle.length >= 42 && d.seoTitle.length <= 68, `seoTitle fuera de rango en enero dia ${d.dia}: ${d.seoTitle.length}`);
    assert.ok(d.meta.length >= 120 && d.meta.length <= 165, `meta fuera de rango en enero dia ${d.dia}: ${d.meta.length}`);
    assert.ok(!d.lead[0].startsWith(d.h1), `El lead repite el h1 en enero dia ${d.dia}`);
    assert.equal(d.lead.length, 2);
    assert.equal(d.perfilClaves.length, 3);
    assert.ok(d.efemeridesLista.length >= 3, `Faltan efemerides en enero dia ${d.dia}`);
    assert.equal(d.celebrarTips.length, 3);
    assert.equal(d.mensajes.length, 6, `El dia ${d.dia} de enero debe tener 6 publicaciones`);
    assert.equal(d.faqs.length, 3);

    for (const en of d.enlacesFestivos || []) {
      assertHrefReal(`eneroDia${d.dia}.festivo`, en.href);
    }

    seoTitles.add(d.seoTitle);
    h1s.add(d.h1);
    metas.add(d.meta);
    pulsos.add(d.pulsoCalendario);
    leads.add(d.lead.join(' '));

    for (const [k, p] of [
      ['seoTitle', d.seoTitle],
      ['h1', d.h1],
      ['meta', d.meta],
      ['pulso', d.pulsoCalendario],
      ['lead0', d.lead[0]],
      ['lead1', d.lead[1]],
      ['perfilTit', d.perfilTitulo],
      ['perfilIntro', d.perfilIntro],
      ['efemTit', d.efemeridesTitulo],
      ['efemIntro', d.efemeridesIntro],
      ['celTit', d.celebrarTitulo],
      ['celIntro', d.celebrarIntro]
    ] as const) {
      assertNaturalYClaro(`eneroDia${d.dia}.${k}`, p);
    }

    const pkInicio = new Set<string>();
    d.perfilClaves.forEach((c, idx) => {
      assertNaturalYClaro(`eneroDia${d.dia}.pkN${idx}`, c.negrita);
      assertNaturalYClaro(`eneroDia${d.dia}.pkT${idx}`, c.texto);
      pkInicio.add(c.negrita.split(/\s+/)[0].toLowerCase());
    });
    assert.equal(pkInicio.size, 3, `perfilClaves repite palabra inicial en enero dia ${d.dia}`);

    const ctInicio = new Set<string>();
    d.celebrarTips.forEach((c, idx) => {
      assertNaturalYClaro(`eneroDia${d.dia}.ctN${idx}`, c.negrita);
      assertNaturalYClaro(`eneroDia${d.dia}.ctT${idx}`, c.texto);
      ctInicio.add(c.negrita.split(/\s+/)[0].toLowerCase());
    });
    assert.equal(ctInicio.size, 3, `celebrarTips repite palabra inicial en enero dia ${d.dia}`);

    d.efemeridesLista.forEach((ef, idx) => {
      assertNaturalYClaro(`eneroDia${d.dia}.efE${idx}`, ef.etiqueta);
      assertNaturalYClaro(`eneroDia${d.dia}.efD${idx}`, ef.detalle);
    });

    d.faqs.forEach((faq, idx) => {
      assertNaturalYClaro(`eneroDia${d.dia}.faqP${idx}`, faq.pregunta);
      assertNaturalYClaro(`eneroDia${d.dia}.faqR${idx}`, faq.respuesta);
    });

    assert.deepEqual(
      d.mensajes.map((m) => m.tono),
      tonosEsperados,
      `Tonos faltantes u orden inesperado en enero dia ${d.dia}`
    );

    for (const m of d.mensajes) {
      assert.ok(m.titulo.length >= 10 && m.texto.length >= 40, `Mensaje corto en enero dia ${d.dia}/${m.tono}`);
      assert.ok(m.cuandoUsar.length >= 15 && m.consejoPersonalizar.length >= 15, `Faltan notas de uso en enero ${d.dia}/${m.slug}`);
      assert.ok(m.enlacesRelacionados.length >= 2, `Faltan interlinks en enero ${d.dia}/${m.slug}`);
      for (const rel of m.enlacesRelacionados) {
        assertHrefReal(`eneroDia${d.dia}.${m.slug}`, rel.href);
      }
      assertNaturalYClaro(`eneroDia${d.dia}.${m.slug}.tit`, m.titulo);
      assertNaturalYClaro(`eneroDia${d.dia}.${m.slug}.uso`, m.cuandoUsar);
      assertNaturalYClaro(`eneroDia${d.dia}.${m.slug}.pers`, m.consejoPersonalizar);
      m.texto.split('\n\n').forEach((parr, pIdx) => assertNaturalYClaro(`eneroDia${d.dia}.${m.slug}.p${pIdx}`, parr));
      assert.equal(urlPublicacionEnero(d.dia, m.slug), `/enero/${d.dia}/${m.slug}/`);
      msgSlugs.add(`${d.dia}/${m.slug}`);
      msgTitulos.add(m.titulo);
      msgTextos.add(m.texto);
    }
  }

  assert.equal(seoTitles.size, 31);
  assert.equal(h1s.size, 31);
  assert.equal(metas.size, 31);
  assert.equal(pulsos.size, 31);
  assert.equal(leads.size, 31);
  assert.equal(msgSlugs.size, 186);
  assert.equal(msgTitulos.size, 186);
  assert.equal(msgTextos.size, 186);

  const portadaSrc = fs.readFileSync(path.resolve('src/pages/index.astro'), 'utf8');
  assert.ok(!portadaSrc.includes('ene-strip-portal'), 'La portada NO debe tener tira de chips del 1 al 31');
  assert.ok(!portadaSrc.includes('ene-mini-grid'), 'La portada NO debe tener grilla de botones del 1 al 31');
  assert.ok(portadaSrc.includes('href="/enero/"'), 'La portada debe enlazar a /enero/ dentro de sus categorias');

  for (const archivo of [
    'src/pages/index.astro',
    'src/pages/categorias.astro',
    'src/pages/[slug].astro',
    'src/pages/calendario/index.astro',
    'src/pages/horoscopo/[signo].astro',
    'src/lib/layout-cache.ts',
    'src/lib/pares-contextuales.ts',
    'src/layouts/Base.astro',
    'src/lib/static-renderer.ts',
    'scripts/enviar-indexnow.mjs'
  ]) {
    const src = fs.readFileSync(path.resolve(archivo), 'utf8');
    assert.ok(src.includes('/enero/'), `${archivo} debe enlazar o cargar /enero/`);
  }

  const eneDiaTemplate = fs.readFileSync(path.resolve('src/pages/enero/[dia].astro'), 'utf8');
  assert.ok(eneDiaTemplate.includes('hp.pais.slug') && eneDiaTemplate.includes('hp.evento.titulo'), 'enero/[dia].astro debe leer hp.pais y hp.evento');
  assert.ok(eneDiaTemplate.includes('urlPublicacionEnero') && eneDiaTemplate.includes('ETIQUETAS_TONO_ENERO[t]'), 'enero/[dia].astro debe enlazar a las paginas individuales y etiquetar filtros');

  const enePubTemplate = fs.readFileSync(path.resolve('src/pages/enero/[dia]/[slug].astro'), 'utf8');
  assert.ok(enePubTemplate.includes('<Base') && enePubTemplate.includes('<PersonalizadorTarjeta') && enePubTemplate.includes('<Compartir') && enePubTemplate.includes('<OpinionesModeradas'), 'enero/[dia]/[slug].astro debe usar la plantilla completa');
});
