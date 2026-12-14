import test from 'node:test';
import assert from 'node:assert/strict';
import { DIAS_POR_MES_EVERGREEN } from '../lib/calendario.ts';
import {
  AMBITOS_FAMOSOS,
  auditarRedaccionFrancoDia,
  figurasDelDia,
  filtrarDiasFamosos,
  interlinksParaDiaFamosos,
  normalizarTextoBusqueda,
  vecinosDiaFamosos
} from '../lib/famosos.ts';
import {
  FAMOSOS_366,
  FAMOSOS_INDIVIDUALES,
  FAMOSOS_POR_MES,
  FAMOSOS_POR_MES_DIA,
  FAMOSOS_POR_SLUG,
  URLS_FAMOSOS_BLOG,
  obtenerDiaFamosos,
  resumenConteoPorAmbito,
  totalPersonalidadesFamosas
} from '../data/famosos/index.ts';
import { PAIS_HITO_POR_SLUG } from '../data/hitos-historicos.ts';

test('FAMOSOS_366 cubre los 366 días del año sin saltos ni duplicados', () => {
  assert.equal(FAMOSOS_366.length, 366, 'Debe cubrir exactamente 366 días (incluyendo 29 de febrero)');
  assert.equal(FAMOSOS_POR_MES.length, 12);

  for (let m = 1; m <= 12; m++) {
    const diasEsperados = DIAS_POR_MES_EVERGREEN[m - 1];
    const listaMes = FAMOSOS_POR_MES[m - 1];
    assert.equal(listaMes.length, diasEsperados, `Mes ${m} debe tener ${diasEsperados} días`);
    for (let d = 1; d <= diasEsperados; d++) {
      const registro = obtenerDiaFamosos(m, d);
      assert.ok(registro, `Falta el día ${d}/${m}`);
      assert.equal(registro.mes, m);
      assert.equal(registro.dia, d);
    }
  }

  assert.equal(FAMOSOS_POR_SLUG.size, 366);
  assert.equal(FAMOSOS_POR_MES_DIA.size, 366);
  assert.equal(URLS_FAMOSOS_BLOG.length, 1 + 366 + FAMOSOS_INDIVIDUALES.length);
  assert.equal(new Set(URLS_FAMOSOS_BLOG).size, URLS_FAMOSOS_BLOG.length);
});

test('Todos los títulos SEO, H1, metadescripciones y resúmenes son únicos y nombran a cada figura del día', () => {
  const titulos = new Set<string>();
  const h1s = new Set<string>();
  const metas = new Set<string>();
  const resumenes = new Set<string>();

  for (const d of FAMOSOS_366) {
    assert.ok(!titulos.has(d.seoTitle), `seoTitle duplicado: ${d.seoTitle}`);
    assert.ok(!h1s.has(d.h1), `h1 duplicado: ${d.h1}`);
    assert.ok(!metas.has(d.meta), `meta duplicado: ${d.meta}`);
    assert.ok(!resumenes.has(d.resumenPortada), `resumenPortada duplicado en ${d.slug}`);
    titulos.add(d.seoTitle);
    h1s.add(d.h1);
    metas.add(d.meta);
    resumenes.add(d.resumenPortada);

    const h1Norm = normalizarTextoBusqueda(d.h1);
    const seoNorm = normalizarTextoBusqueda(d.seoTitle);
    assert.ok(
      !/\b(y referentes|figuras del mundo|y otros|y más)\b/i.test(d.seoTitle),
      `seoTitle de ${d.slug} usa etiqueta vaga o excluyente: ${d.seoTitle}`
    );
    for (const fig of figurasDelDia(d)) {
      assert.ok(
        h1Norm.includes(normalizarTextoBusqueda(fig.nombre)),
        `El H1 de ${d.slug} debe incluir a "${fig.nombre}": ${d.h1}`
      );
      if (d.mes === 12 && d.dia === 23) {
        assert.ok(
          seoNorm.includes(normalizarTextoBusqueda(fig.nombre)),
          `El seoTitle de 23-de-diciembre debe incluir a "${fig.nombre}": ${d.seoTitle}`
        );
      }
    }
  }
});

test('Todos los 1044 famosos tienen ficha y biografía completa sin favoritismos', () => {
  assert.equal(FAMOSOS_INDIVIDUALES.length, totalPersonalidadesFamosas());
  assert.equal(FAMOSOS_INDIVIDUALES.length, 1044);

  const dic23 = obtenerDiaFamosos(12, 23);
  assert.ok(dic23);
  const figsDic23 = figurasDelDia(dic23);
  assert.equal(figsDic23.length, 3);
  for (const fig of figsDic23) {
    assert.equal(fig.tieneBlogCompleto, true, `${fig.nombre} en 23-de-diciembre debe tener biografía completa`);
    assert.ok(URLS_FAMOSOS_BLOG.includes(fig.urlPersona), `Falta ${fig.urlPersona}`);
  }
});

test('El 30 de enero incluye a todas sus figuras con ficha completa y blog individual verificado', () => {
  const ene30 = obtenerDiaFamosos(1, 30);
  assert.ok(ene30);
  const figuras = figurasDelDia(ene30);
  assert.equal(figuras.length, 7);
  const nombres = figuras.map((f) => f.nombre);
  for (const esperado of [
    'Franklin D. Roosevelt',
    'Christian Bale',
    'Phil Collins',
    'Gene Hackman',
    'Vanessa Redgrave',
    'Olivia Colman',
    'Boris Spassky'
  ]) {
    assert.ok(nombres.includes(esperado), `Falta ${esperado} en el 30 de enero`);
  }
  for (const fig of figuras) {
    assert.equal(fig.tieneBlogCompleto, true, `${fig.nombre} debe tener blog completo y ficha`);
    assert.ok(URLS_FAMOSOS_BLOG.includes(fig.urlPersona), `Falta ${fig.urlPersona} en URLS_FAMOSOS_BLOG`);
  }
});

test('Todos los 366 artículos cumplen las reglas editoriales y SEO de Guillermo Franco', () => {
  const todosErrores: string[] = [];
  for (const d of FAMOSOS_366) {
    const errs = auditarRedaccionFrancoDia(d);
    todosErrores.push(...errs);
  }
  assert.deepEqual(todosErrores, [], `Errores editoriales detectados:\n${todosErrores.join('\n')}`);
});

test('Todos los paisSlug referenciados existen en hitos-historicos y están representados los 7 ámbitos', () => {
  const invalidos: string[] = [];
  for (const d of FAMOSOS_366) {
    if (d.protagonista.paisSlug && !PAIS_HITO_POR_SLUG.has(d.protagonista.paisSlug)) {
      invalidos.push(`${d.slug} protagonista: ${d.protagonista.paisSlug}`);
    }
    for (const ac of d.acompanantes) {
      if (ac.paisSlug && !PAIS_HITO_POR_SLUG.has(ac.paisSlug)) {
        invalidos.push(`${d.slug} acompañante (${ac.nombre}): ${ac.paisSlug}`);
      }
    }
  }
  assert.deepEqual(invalidos, [], `paisSlug inválidos:\n${invalidos.join('\n')}`);

  const conteos = resumenConteoPorAmbito();
  for (const amb of AMBITOS_FAMOSOS) {
    assert.ok((conteos[amb.id] ?? 0) >= 20, `Ámbito ${amb.id} tiene muy pocas figuras (${conteos[amb.id]})`);
  }
  assert.ok(totalPersonalidadesFamosas() >= 732, 'Debe haber al menos 2 personalidades por día');
});

test('Filtrado por mes, ámbito, búsqueda textual, vecinos e interlinks funcionan', () => {
  const feb = filtrarDiasFamosos(FAMOSOS_366, { mes: 2 });
  assert.equal(feb.length, 29);

  const borges = filtrarDiasFamosos(FAMOSOS_366, { query: 'borges' });
  assert.ok(borges.some((d) => d.slug === '24-de-agosto'));

  const phil = filtrarDiasFamosos(FAMOSOS_366, { query: 'phil collins' });
  assert.ok(phil.some((d) => d.slug === '30-de-enero'));

  const musica = filtrarDiasFamosos(FAMOSOS_366, { ambito: 'musica' });
  assert.ok(musica.length >= 60);

  const vecinosEne1 = vecinosDiaFamosos(FAMOSOS_366, 1, 1);
  assert.equal(vecinosEne1.anterior.slug, '31-de-diciembre');
  assert.equal(vecinosEne1.siguiente.slug, '2-de-enero');

  const feb29 = obtenerDiaFamosos(2, 29);
  assert.ok(feb29);
  const links = interlinksParaDiaFamosos(feb29);
  assert.ok(links.some((l) => l.href === '/calendario/?mes=2&dia=29'));
  assert.ok(links.some((l) => l.href.startsWith('/horoscopo/')));
  assert.ok(URLS_FAMOSOS_BLOG[0] === '/cumpleanos-de-famosos/');
  assert.ok(URLS_FAMOSOS_BLOG.includes('/cumpleanos-de-famosos/29-de-febrero/'));
  assert.ok(URLS_FAMOSOS_BLOG.includes('/cumpleanos-de-famosos/24-de-diciembre/'));
  assert.ok(URLS_FAMOSOS_BLOG.includes('/cumpleanos-de-famosos/30-de-enero/phil-collins/'));
});

test('Integración de RSS incluye la portada del blog de famosos y entradas diarias', async () => {
  const { generarRssXml } = await import('./google-notify.ts');
  const rss = generarRssXml([], () => [], new Date('2026-12-14T12:00:00Z'), [], [
    {
      url: '/cumpleanos-de-famosos/',
      titulo: 'Cumpleaños de famosos: calendario 366 días y blog biográfico',
      descripcion: 'Archivo editorial completo.'
    },
    {
      url: '/cumpleanos-de-famosos/15-de-enero/',
      titulo: FAMOSOS_POR_SLUG.get('15-de-enero')!.h1,
      descripcion: FAMOSOS_POR_SLUG.get('15-de-enero')!.meta
    }
  ]);
  assert.ok(rss.includes('https://paracumpleanos.com/cumpleanos-de-famosos/'));
  assert.ok(rss.includes('https://paracumpleanos.com/cumpleanos-de-famosos/15-de-enero/'));
});

