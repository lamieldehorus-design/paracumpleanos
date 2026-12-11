#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const HOST = 'paracumpleanos.com';
const KEY = 'e7b49c1a6d024f839c5b2e1d84a70f63';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT_BING = 'https://www.bing.com/indexnow';
const MAX_BATCH = 10000;
const POR_PAGINA = 12;

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    fromCatalog: false,
    endpoint: ENDPOINT_BING,
    waitKeySeconds: 0
  };
  for (const arg of argv) {
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--from-catalog') opts.fromCatalog = true;
    else if (arg.startsWith('--endpoint=')) opts.endpoint = arg.slice('--endpoint='.length);
    else if (arg.startsWith('--wait-key=')) opts.waitKeySeconds = Number(arg.slice('--wait-key='.length)) || 0;
  }
  return opts;
}

function cargarUrlsDesdeSitemap(sitemapPath) {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const prefijo = `https://${HOST}/`;
  const vistos = new Set();
  const urls = [];
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const u = m[1].replace(/&amp;/g, '&').trim();
    if (u.startsWith(prefijo) && !vistos.has(u)) {
      vistos.add(u);
      urls.push(u);
    }
  }
  return urls;
}

function cargarSlugsGuias() {
  const dataDir = path.resolve('src/data');
  if (!fs.existsSync(dataDir)) return [];
  const files = fs.readdirSync(dataDir).filter((f) => /^guias-parte\d+\.ts$/.test(f)).sort();
  const slugs = new Set();
  for (const f of files) {
    const src = fs.readFileSync(path.join(dataDir, f), 'utf8');
    for (const m of src.matchAll(/\n\s{2,4}(?:"slug"|slug):\s*['"]([^'"]+)['"]/g)) {
      slugs.add(m[1]);
    }
  }
  return Array.from(slugs);
}

function cargarSlugsPaises() {
  const files = ['hitos-america.ts', 'hitos-europa.ts', 'hitos-asia.ts', 'hitos-africa.ts', 'hitos-oceania.ts'];
  const slugs = [];
  for (const f of files) {
    const p = path.resolve('src/data', f);
    if (!fs.existsSync(p)) continue;
    const src = fs.readFileSync(p, 'utf8');
    for (const m of src.matchAll(/\n  \{\n    slug: '([^']+)'/g)) {
      slugs.push(m[1]);
    }
  }
  return slugs;
}

function cargarSlugsSignos() {
  const p = path.resolve('src/lib/horoscopo.ts');
  if (!fs.existsSync(p)) return [];
  const src = fs.readFileSync(p, 'utf8');
  const bloque = src.split('export const ZODIACOS:')[1]?.split('export const MESES_CON_SIGNOS:')[0] || '';
  const slugs = [];
  for (const m of bloque.matchAll(/\n  \{\n    slug: '([^']+)'/g)) {
    slugs.push(m[1]);
  }
  return slugs;
}

function cargarSlugsTarot() {
  const p = path.resolve('src/data/tarot-egipcio.ts');
  if (!fs.existsSync(p)) return [];
  const src = fs.readFileSync(p, 'utf8');
  const bloque = src.split('export const TAROT_MAYORES_22')[1]?.split('export const TAROT_FAQS_INDEX')[0] || '';
  const slugs = [];
  for (const m of bloque.matchAll(/"slug":\s*"([^"]+)"/g)) {
    slugs.push(m[1]);
  }
  return Array.from(new Set(slugs));
}

function cargarPublicacionesMes(prefijo) {
  const files = [
    `${prefijo}-dias-1-8.ts`,
    `${prefijo}-dias-9-16.ts`,
    `${prefijo}-dias-17-24.ts`,
    `${prefijo}-dias-25-31.ts`
  ];
  const diasSet = new Set();
  const pubs = [];
  for (const f of files) {
    const p = path.resolve('src/data', f);
    if (!fs.existsSync(p)) continue;
    const src = fs.readFileSync(p, 'utf8');
    const bloques = src.split(/\n  \{\n\s{2,4}dia:\s*(\d+)/);
    for (let i = 1; i < bloques.length; i += 2) {
      const dia = Number(bloques[i]);
      const cuerpo = bloques[i + 1] || '';
      diasSet.add(dia);
      const msgsParte = cuerpo.split('mensajes:')[1]?.split(/\n\s{2,4}faqs:/)[0] || '';
      for (const m of msgsParte.matchAll(/\n\s{6,10}slug:\s*'([^']+)'/g)) {
        pubs.push({ dia, slug: m[1] });
      }
    }
  }
  return {
    dias: Array.from(diasSet).sort((a, b) => a - b),
    pubs
  };
}

function cargarUrlsDesdeCatalogo() {
  const base = JSON.parse(fs.readFileSync(path.resolve('data/contenido.json'), 'utf8'));
  const catDir = path.resolve('data/categorias');
  const files = fs.readdirSync(catDir).filter((f) => f.endsWith('.json')).sort();
  let todos = [...base];
  for (const f of files) {
    todos = todos.concat(JSON.parse(fs.readFileSync(path.join(catDir, f), 'utf8')));
  }

  const hubs = [];
  const mensajes = [];
  const porCat = new Map();

  for (const r of todos) {
    if (r.tipo === 'hub') {
      hubs.push(r);
    } else if (r.tipo === 'mensaje') {
      mensajes.push(r);
      if (!porCat.has(r.categoria)) porCat.set(r.categoria, []);
      porCat.get(r.categoria).push(r);
    }
  }

  const urls = [
    `https://${HOST}/`,
    `https://${HOST}/calendario/`,
    `https://${HOST}/hitos-historicos/`,
    `https://${HOST}/categorias/`,
    `https://${HOST}/herramientas/`,
    `https://${HOST}/horoscopo/`,
    `https://${HOST}/guias/`,
    `https://${HOST}/sobre-nosotros/`,
    `https://${HOST}/contacto/`,
    `https://${HOST}/privacidad/`,
    `https://${HOST}/terminos-de-uso/`
  ];

  const slugsTarot = cargarSlugsTarot();
  if (slugsTarot.length > 0) {
    urls.push(`https://${HOST}/tarot-egipcio/`);
    for (const slugTarot of slugsTarot) {
      urls.push(`https://${HOST}/tarot-egipcio/${slugTarot}/`);
    }
  }

  const { dias: diasEnero, pubs: pubsEnero } = cargarPublicacionesMes('enero');
  if (diasEnero.length > 0) {
    urls.push(`https://${HOST}/enero/`);
    for (const dia of diasEnero) {
      urls.push(`https://${HOST}/enero/${dia}/`);
    }
    for (const pub of pubsEnero) {
      urls.push(`https://${HOST}/enero/${pub.dia}/${pub.slug}/`);
    }
  }

  const { dias: diasDiciembre, pubs: pubsDiciembre } = cargarPublicacionesMes('diciembre');
  if (diasDiciembre.length > 0) {
    urls.push(`https://${HOST}/diciembre/`);
    for (const dia of diasDiciembre) {
      urls.push(`https://${HOST}/diciembre/${dia}/`);
    }
    for (const pub of pubsDiciembre) {
      urls.push(`https://${HOST}/diciembre/${pub.dia}/${pub.slug}/`);
    }
  }

  for (const slugPais of cargarSlugsPaises()) {
    urls.push(`https://${HOST}/hitos-historicos/${slugPais}/`);
  }

  for (const slugSigno of cargarSlugsSignos()) {
    urls.push(`https://${HOST}/horoscopo/${slugSigno}/`);
  }

  for (const slugGuia of cargarSlugsGuias()) {
    urls.push(`https://${HOST}/guias/${slugGuia}/`);
  }

  for (const h of hubs) {
    urls.push(`https://${HOST}/${h.slug}/`);
  }

  const cuerposVistos = new Set();
  for (const m of mensajes) {
    const slug = String(m.slug || '').trim();
    const titulo = String(m.titulo || '').trim();
    const texto = String(m.texto || '').normalize('NFC').replace(/\s+/g, ' ').trim();
    const categoria = String(m.categoria || '').trim();
    const claveTexto = texto.toLocaleLowerCase('es');
    if (slug && titulo && texto && categoria && !cuerposVistos.has(claveTexto)) {
      cuerposVistos.add(claveTexto);
      urls.push(`https://${HOST}/${slug}/`);
    }
  }

  for (const h of hubs) {
    const total = Math.ceil((porCat.get(h.slug) || []).length / POR_PAGINA);
    for (let p = 2; p <= total; p++) {
      urls.push(`https://${HOST}/${h.slug}/${p}/`);
    }
  }

  return Array.from(new Set(urls));
}

async function esperarClavePublicada(maxSeconds) {
  const deadline = Date.now() + maxSeconds * 1000;
  let intento = 0;
  while (true) {
    intento++;
    try {
      const res = await fetch(KEY_LOCATION, { method: 'GET' });
      const body = (await res.text()).trim();
      if (res.ok && body === KEY) {
        console.log(`Clave IndexNow verificada en ${KEY_LOCATION} (intento ${intento}).`);
        return true;
      }
      console.log(`Clave aun no disponible (HTTP ${res.status}, intento ${intento}).`);
    } catch (err) {
      console.log(`Error consultando ${KEY_LOCATION} (intento ${intento}): ${err.message}`);
    }
    if (Date.now() >= deadline) return false;
    await new Promise((r) => setTimeout(r, 5000));
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const keyLocal = path.resolve('public', `${KEY}.txt`);
  if (!fs.existsSync(keyLocal) || fs.readFileSync(keyLocal, 'utf8').trim() !== KEY) {
    throw new Error(`Falta o no coincide el archivo de clave local: ${keyLocal}`);
  }

  const sitemapPath = path.resolve('dist/sitemap.xml');
  const urls =
    !opts.fromCatalog && fs.existsSync(sitemapPath)
      ? cargarUrlsDesdeSitemap(sitemapPath)
      : cargarUrlsDesdeCatalogo();

  const lotes = [];
  for (let i = 0; i < urls.length; i += MAX_BATCH) {
    lotes.push(urls.slice(i, i + MAX_BATCH));
  }

  console.log(`IndexNow preparado: ${urls.length} URLs en ${lotes.length} lote(s) -> ${opts.endpoint}`);

  if (opts.dryRun) {
    lotes.forEach((lote, idx) => {
      console.log(`  [dry-run] Lote ${idx + 1}/${lotes.length}: ${lote.length} URLs (primera=${lote[0]}, ultima=${lote[lote.length - 1]})`);
    });
    return;
  }

  const disponible = await esperarClavePublicada(opts.waitKeySeconds);
  if (!disponible) {
    throw new Error(`La clave ${KEY_LOCATION} no responde todavia con el valor esperado; publica primero los cambios en ${HOST}.`);
  }

  for (let idx = 0; idx < lotes.length; idx++) {
    const payload = {
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: lotes[idx]
    };
    const res = await fetch(opts.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const texto = await res.text();
    if (!res.ok) {
      throw new Error(`Fallo lote ${idx + 1}/${lotes.length} (HTTP ${res.status}): ${texto}`);
    }
    console.log(`  Lote ${idx + 1}/${lotes.length} enviado (${lotes[idx].length} URLs) -> HTTP ${res.status}`);
  }
}

main().catch((err) => {
  console.error('Error IndexNow:', err.message);
  process.exit(1);
});
