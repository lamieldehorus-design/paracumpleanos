import fs from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------------------
// Descanibaliza los 1.000 hubs existentes eliminando el patrón repetitivo
// "50 frases / 50 mensajes / 40 mensajes / 70 mensajes" de titulo, h1, meta,
// lead y seoTexto, usando sufijos editoriales naturales y variados.
// Respeta R6 de validador-titulos.cjs:
//   - titulo.length <= 60
//   - meta.length entre 120 y 158
// ---------------------------------------------------------------------------

function hashStr(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

const SUFIJOS_TITULO = [
  'dedicatorias originales',
  'palabras para dedicar',
  'saludos especiales',
  'mensajes cercanos',
  'textos listos para enviar',
  'ideas para compartir',
  'saludos emotivos',
  'palabras sinceras',
  'mensajes para tarjeta',
  'dedicatorias reales',
  'saludos cortos y lindos',
  'textos con cariño',
  'para WhatsApp y tarjetas',
  'inspiración y cariño',
  'palabras con afecto',
  'mensajes para dedicar hoy',
  'saludos inolvidables',
  'frases para emocionar'
];

const SUFIJOS_TITULO_DUELO = [
  'palabras de respeto',
  'mensajes serenos',
  'palabras de consuelo',
  'acompañamiento respetuoso',
  'recuerdos con afecto',
  'palabras sobrias'
];

const SUFIJOS_TITULO_CORTOS = [
  'dedicatorias',
  'saludos',
  'mensajes',
  'palabras',
  'textos',
  'ideas'
];

const SUFIJOS_H1 = [
  'mensajes y dedicatorias originales',
  'palabras sinceras para dedicar',
  'saludos especiales listos para enviar',
  'frases cercanas y emotivas',
  'ideas y textos para compartir',
  'dedicatorias reales para hoy',
  'saludos pensados para emocionar',
  'textos cálidos para WhatsApp y tarjetas',
  'palabras con cariño y estilo propio',
  'opciones originales para cada ocasión'
];

const SUFIJOS_H1_DUELO = [
  'palabras sobrias de respeto y consuelo',
  'mensajes serenos para acompañar',
  'recuerdos respetuosos y cercanos',
  'textos cuidados para momentos difíciles'
];

const METAS_CIERRES = [
  'Listos para copiar, personalizar con nombre y enviar por WhatsApp o en tarjeta.',
  'Elegí el tono ideal para dedicar hoy, imprimir en postal o compartir en redes.',
  'Incluye versiones cortas, cercanas y emotivas para adaptar con tu firma gratis.',
  'Palabras reales sin clichés, listas para editar, descargar en tarjeta o enviar.',
  'Ideales para WhatsApp, Instagram, estados o tarjetas escritas a mano.',
  'Textos originales que podés personalizar y compartir en segundos desde el celular.'
];

const METAS_CIERRES_DUELO = [
  'Palabras sobrias y respetuosas para acompañar sin frases hechas ni apuros.',
  'Mensajes serenos listos para compartir en privado, postal o saludo familiar.',
  'Textos cuidados para expresar apoyo verdadero y cercanía en momentos difíciles.'
];

const CANT_TITULO_RE = /\s*[:\-—–]\s*\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas|gu[ií]as|consejos|mensajes originales)[^|]*$/i;
const CANT_PAREN_RE = /\s*\(\s*\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas|gu[ií]as)[^)]*\)\s*$/i;
const CANT_INICIO_RE = /^\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas)\s+(?:de|para|sobre|cortas|largas|emotivas|bonitas|originales|cristianas)?\s*/i;

function limpiarBaseTitulo(t) {
  let s = String(t || '').trim();
  s = s.replace(CANT_PAREN_RE, '');
  s = s.replace(CANT_TITULO_RE, '');
  s = s.replace(/\s*\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas)\s+originales\s*$/i, '');
  s = s.replace(/\s*\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas)\s*$/i, '');
  s = s.replace(/[:\-—–]\s*$/, '').trim();
  return s;
}

function construirTituloSinNumero(tituloActual, h, esDuelo) {
  const seed = hashStr(h.slug + '|titulo');
  let base = limpiarBaseTitulo(tituloActual);

  // Si empieza con "50 frases de...", convertirlo a título natural sin número
  if (/^\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas)\b/i.test(base)) {
    base = base.replace(/^\d{1,3}\s+/i, '');
    base = base.charAt(0).toUpperCase() + base.slice(1);
  }
  // Quitar cualquier número suelto de cantidad en el medio como "con 50 frases" o "y 50 mensajes"
  base = base
    .replace(/\b(?:con|de|reúne|reune|incluye)\s+\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (base.length <= 58 && !/\b\d{2,3}\s+(frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas)\b/i.test(base)) {
    // Algunos títulos cortos quedan mejor con un subtítulo editorial variado
    if (base.length <= 36) {
      const pool = esDuelo ? SUFIJOS_TITULO_DUELO : SUFIJOS_TITULO;
      for (let i = 0; i < pool.length; i++) {
        const suf = pool[(seed + i) % pool.length];
        const cand = `${base}: ${suf}`;
        if (cand.length <= 60) return cand;
      }
      for (let i = 0; i < SUFIJOS_TITULO_CORTOS.length; i++) {
        const suf = SUFIJOS_TITULO_CORTOS[(seed + i) % SUFIJOS_TITULO_CORTOS.length];
        const cand = `${base}: ${suf}`;
        if (cand.length <= 60) return cand;
      }
    }
    return base;
  }

  return base.slice(0, 60).replace(/\s+\S*$/, '').trim();
}

function construirH1SinNumero(h1Actual, h, esDuelo) {
  const seed = hashStr(h.slug + '|h1');
  let base = limpiarBaseTitulo(h1Actual);
  if (/^\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas)\b/i.test(base)) {
    base = base.replace(/^\d{1,3}\s+/i, '');
    base = base.charAt(0).toUpperCase() + base.slice(1);
  }
  base = base
    .replace(/\b(?:con|de)\s+\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Si ya quedó muy corto o tenía ": 50 mensajes", agregar un complemento natural variado
  if (/: \d{1,3}\s+/i.test(h1Actual || '') || /\(\d{1,3}\s+/i.test(h1Actual || '') || base.length < 34) {
    const pool = esDuelo ? SUFIJOS_H1_DUELO : SUFIJOS_H1;
    const suf = pool[seed % pool.length];
    return `${base}: ${suf}`;
  }
  return base;
}

function construirMetaSinNumero(metaActual, h, esDuelo) {
  const seed = hashStr(h.slug + '|meta');
  let m = String(metaActual || '').trim();
  // Quitar aperturas y menciones tipo "50 frases de...", "50 mensajes originales sobre..."
  m = m
    .replace(/^\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas|gu[ií]as)(?:\s+originales|\s+in[eé]ditas|\s+cortas|\s+reales)?\s+(?:de|para|sobre)\s+/i, (match) => {
      const kw = (h.keyword || '').trim();
      return esDuelo
        ? 'Selección respetuosa de palabras sobre '
        : ['Dedicatorias y saludos sobre ', 'Mensajes cercanos sobre ', 'Textos originales sobre ', 'Palabras sinceras sobre ', 'Ideas y saludos sobre '][seed % 5];
    })
    .replace(/\b(?:las|los|sus|estos|estas)?\s*\d{1,3}\s+(frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas)\b/gi, (match, sust) => {
      if (esDuelo) return `palabras serenas`;
      return `colección de ${sust}`;
    })
    .replace(/\bcolecci[oó]n de\s+colecci[oó]n de\b/gi, 'colección de')
    .replace(/\s+/g, ' ')
    .replace(/\s+\./g, '.')
    .trim();

  if (m.length > 0) m = m.charAt(0).toUpperCase() + m.slice(1);

  const cierres = esDuelo ? METAS_CIERRES_DUELO : METAS_CIERRES;
  if (m.length < 120) {
    const extra = cierres[seed % cierres.length];
    m = m.replace(/\.$/, '') + '. ' + extra;
  }
  if (m.length < 120) {
    m = m.replace(/\.$/, '') + ' Sin registro ni límites.';
  }
  if (m.length > 160) {
    const cut = m.slice(0, 158);
    const lastDot = cut.lastIndexOf('.');
    if (lastDot >= 120) m = cut.slice(0, lastDot + 1);
    else m = cut.replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '') + '.';
  }
  return m;
}

function limpiarLeadYSeo(texto, esDuelo) {
  if (!texto) return texto;
  return String(texto)
    .replace(/\bEncontrá\s+\d{1,3}\s+(dedicatorias|frases|mensajes|textos|saludos|gu[ií]as)(?:\s+in[eé]dit[ao]s|\s+originales|\s+reales)?\b/gi, (_, sust) =>
      esDuelo ? `Reunimos ${sust} respetuosas` : `Encontrá una selección de ${sust} originales`
    )
    .replace(/\b(?:Al personalizar cualquiera de los|Explorá los|Elegí entre los|Descubrí los|Leé las|Estos|Estas)\s+\d{1,3}\s+(textos|mensajes|frases|dedicatorias|saludos|gu[ií]as)\b/gi, (match, sust) => {
      const verb = match.split(/\s+/)[0];
      if (/^al$/i.test(verb)) return `Al personalizar cualquiera de los ${sust}`;
      if (/^explor/i.test(verb)) return `Explorá nuestros ${sust}`;
      if (/^eleg/i.test(verb)) return `Elegí entre todos los ${sust}`;
      if (/^descubr/i.test(verb)) return `Descubrí estos ${sust}`;
      if (/^le/i.test(verb)) return `Leé las ${sust}`;
      return `Estos ${sust}`;
    })
    .replace(/\b(?:las|los)\s+\d{1,3}\s+(frases|mensajes|dedicatorias|textos|saludos)\b/gi, (_, sust) => {
      const art = /^(frases|dedicatorias)$/i.test(sust) ? 'las' : 'los';
      return `${art} ${sust}`;
    })
    .replace(/\b\d{1,3}\s+(frases|mensajes|dedicatorias|textos|saludos|gu[ií]as)(?:\s+originales|\s+in[eé]dit[ao]s)?\b/gi, (_, sust) => {
      const art = /^(frases|dedicatorias|gu[ií]as)$/i.test(sust) ? 'varias' : 'varios';
      return `${art} ${sust}`;
    })
    .replace(/\bvari[ao]s\s+(frases|mensajes|dedicatorias|textos|saludos)\s+(de|para)\b/gi, '$1 $2')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

const archivos = [
  path.resolve('data/contenido.json'),
  ...fs
    .readdirSync(path.resolve('data/categorias'))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => path.resolve('data/categorias', f))
];

let titulosCambiados = 0;
let h1Cambiados = 0;
let metasCambiados = 0;
let leadsCambiados = 0;
let seoCambiados = 0;
let hubsProcesados = 0;

for (const ruta of archivos) {
  const arr = JSON.parse(fs.readFileSync(ruta, 'utf8'));
  let dirty = false;

  for (const r of arr) {
    if (r.tipo !== 'hub') continue;
    hubsProcesados++;
    const esDuelo = r.grupo === 'duelo_recuerdos' || /fallecid|condolenc|pesame|duelo|luctuos/i.test(r.slug);

    // Excepción legítima: "50 años" es edad, NO cantidad de frases!
    if (/\b\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas|gu[ií]as)\b/i.test(r.titulo || '')) {
      const nt = construirTituloSinNumero(r.titulo, r, esDuelo);
      if (nt !== r.titulo) { r.titulo = nt; titulosCambiados++; dirty = true; }
    }
    if (/\b\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas|gu[ií]as)\b/i.test(r.h1 || '')) {
      const nh = construirH1SinNumero(r.h1, r, esDuelo);
      if (nh !== r.h1) { r.h1 = nh; h1Cambiados++; dirty = true; }
    }
    if (/\b\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|ideas|cartas|poemas|gu[ií]as)\b/i.test(r.meta || '')) {
      const nm = construirMetaSinNumero(r.meta, r, esDuelo);
      if (nm !== r.meta) { r.meta = nm; metasCambiados++; dirty = true; }
    }
    if (/\b\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|gu[ií]as)\b/i.test(r.lead || '')) {
      const nl = limpiarLeadYSeo(r.lead, esDuelo);
      if (nl !== r.lead) { r.lead = nl; leadsCambiados++; dirty = true; }
    }
    if (/\b\d{1,3}\s+(?:frases|mensajes|dedicatorias|textos|saludos|gu[ií]as)\b/i.test(r.seoTexto || '')) {
      const ns = limpiarLeadYSeo(r.seoTexto, esDuelo);
      if (ns !== r.seoTexto) { r.seoTexto = ns; seoCambiados++; dirty = true; }
    }
  }

  if (dirty) {
    fs.writeFileSync(ruta, JSON.stringify(arr, null, 2), 'utf8');
  }
}

console.log(JSON.stringify({
  hubsProcesados,
  titulosCambiados,
  h1Cambiados,
  metasCambiados,
  leadsCambiados,
  seoCambiados
}, null, 2));
