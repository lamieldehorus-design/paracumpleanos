export const SITIO = 'https://paracumpleanos.com';
export const MARCA = 'ParaCumpleanos';

export const POR_PAGINA = 12;
export const RELACIONADAS = 8;
export const HERMANAS = 6;

export interface GrupoInfo {
  id: string;
  nombre: string;
  emoji: string;
}

export const GRUPOS: GrupoInfo[] = [
  { id: 'destinatarios', nombre: 'Destinatarios principales', emoji: '🎂' },
  { id: 'cartas', nombre: 'Cartas de cumpleaños', emoji: '✉️' },
  { id: 'edades', nombre: 'Edades e hitos', emoji: '🎈' },
  { id: 'cristiano', nombre: 'Cristiano y bendiciones', emoji: '🙏' },
  { id: 'tono', nombre: 'Tonos, estilos y formatos', emoji: '🎉' },
  { id: 'distancia', nombre: 'A distancia / lejos', emoji: '🌍' },
  { id: 'familia', nombre: 'Familia política y extendida', emoji: '🏡' },
  { id: 'profesionales', nombre: 'Trabajo, escuela y profesión', emoji: '💼' },
  { id: 'aniversarios', nombre: 'Aniversarios y meses de novios', emoji: '💑' },
  { id: 'meses', nombre: 'Cumpleaños por mes y signo', emoji: '🗓️' },
  { id: 'fechas_especiales', nombre: 'Fechas especiales del año', emoji: '🎉' },
  { id: 'fechas_hitos', nombre: 'Hitos y momentos de vida', emoji: '💐' },
  { id: 'duelo_recuerdos', nombre: 'Condolencias, duelo y recuerdos', emoji: '🕊️' },
  { id: 'especiales', nombre: 'Ocasiones especiales', emoji: '✨' }
];

function fechaOrdenRegistro(r: any, fechaHub?: string): string {
  return String(r?.actualizado || r?.creado || fechaHub || '2026-11-15');
}

export function ordenarMasRecientePrimero<T extends Record<string, any>>(
  lista: T[],
  fechaPorItem?: (item: T) => string
): T[] {
  const indexMap = new Map<T, number>();
  for (let i = 0; i < lista.length; i++) indexMap.set(lista[i], i);
  return [...lista].sort((a, b) => {
    const fa = fechaPorItem ? fechaPorItem(a) : fechaOrdenRegistro(a);
    const fb = fechaPorItem ? fechaPorItem(b) : fechaOrdenRegistro(b);
    if (fb !== fa) return fb.localeCompare(fa);
    return (indexMap.get(b) ?? 0) - (indexMap.get(a) ?? 0);
  });
}

export function crearCatalogo(contenido: any[]) {
  const hubsRaw: any[] = [];
  const todosMensajesRaw: any[] = [];
  const hubsPorSlug = new Map<string, any>();
  const mensajesPorCategoriaRaw = new Map<string, any[]>();
  const hubsPorGrupoRaw = new Map<string, any[]>();
  const hubsPorDestinatario = new Map<string, any[]>();

  for (let i = 0; i < contenido.length; i++) {
    const r = contenido[i];
    if (r.tipo === 'hub') {
      hubsRaw.push(r);
      hubsPorSlug.set(r.slug, r);
      const g = r.grupo || 'destinatarios';
      if (!hubsPorGrupoRaw.has(g)) hubsPorGrupoRaw.set(g, []);
      hubsPorGrupoRaw.get(g)!.push(r);
      const d = r.destinatario || '';
      if (!hubsPorDestinatario.has(d)) hubsPorDestinatario.set(d, []);
      hubsPorDestinatario.get(d)!.push(r);
    } else if (r.tipo === 'mensaje') {
      todosMensajesRaw.push(r);
      if (!mensajesPorCategoriaRaw.has(r.categoria)) mensajesPorCategoriaRaw.set(r.categoria, []);
      mensajesPorCategoriaRaw.get(r.categoria)!.push(r);
    }
  }

  // Ordenar siempre de mas reciente a mas antiguo (arriba hacia abajo)
  const hubs = ordenarMasRecientePrimero(hubsRaw);
  const hubsPorGrupo = new Map<string, any[]>();
  for (const [g, arr] of hubsPorGrupoRaw.entries()) {
    hubsPorGrupo.set(g, ordenarMasRecientePrimero(arr));
  }
  const fechaDeMsg = (m: any) => {
    const h = hubsPorSlug.get(m.categoria);
    return fechaOrdenRegistro(m, h ? fechaOrdenRegistro(h) : undefined);
  };
  const todosMensajes = ordenarMasRecientePrimero(todosMensajesRaw, fechaDeMsg);
  const mensajesPorCategoria = new Map<string, any[]>();
  for (const [catSlug, arr] of mensajesPorCategoriaRaw.entries()) {
    mensajesPorCategoria.set(catSlug, ordenarMasRecientePrimero(arr, fechaDeMsg));
  }

  const ordenPreferido = [
    'feliz-cumpleanos-mama', 'feliz-cumpleanos-papa', 'feliz-cumpleanos-amiga',
    'feliz-cumpleanos-amigo', 'feliz-cumpleanos-hermana', 'feliz-cumpleanos-para-un-hermano',
    'feliz-cumpleanos-hija', 'feliz-cumpleanos-hijo', 'feliz-cumpleanos-novia',
    'feliz-cumpleanos-novio', 'feliz-cumpleanos-mi-amor', 'feliz-cumpleanos-para-mi-esposa',
    'feliz-cumpleanos-para-mi-esposo', 'feliz-cumpleanos-abuela', 'feliz-cumpleanos-abuelo',
    'feliz-cumpleanos-para-una-tia', 'feliz-cumpleanos-para-mi-tio', 'feliz-cumpleanos-prima',
    'feliz-cumpleanos-primo', 'feliz-cumpleanos-para-una-sobrina', 'feliz-cumpleanos-para-un-sobrino',
    'feliz-cumpleanos-para-una-cunada', 'feliz-cumpleanos-para-un-cunado', 'feliz-cumpleanos-suegra',
    'feliz-cumpleanos-mujer', 'feliz-cumpleanos-para-hombre', 'feliz-cumpleanos-alguien-especial'
  ];
  const hubsPrincipales: any[] = [];
  const destVistos = new Set<string>();
  for (let i = 0; i < ordenPreferido.length; i++) {
    const h = hubsPorSlug.get(ordenPreferido[i]);
    if (h && !destVistos.has(h.destinatario)) {
      destVistos.add(h.destinatario);
      hubsPrincipales.push(h);
    }
  }
  const delGrupoDest = hubsPorGrupo.get('destinatarios') || [];
  for (let i = 0; i < delGrupoDest.length; i++) {
    const h = delGrupoDest[i];
    if (!destVistos.has(h.destinatario)) {
      destVistos.add(h.destinatario);
      hubsPrincipales.push(h);
    }
  }

  function mensajesDe(slugHub: string): any[] {
    return mensajesPorCategoria.get(slugHub) || [];
  }

  function hubDe(registro: any): any {
    return registro.tipo === 'hub' ? registro : hubsPorSlug.get(registro.categoria);
  }

  function relacionadasDe(m: any, n: number = RELACIONADAS): any[] {
    const lista = mensajesDe(m.categoria);
    const i = lista.findIndex(function (x) { return x.slug === m.slug; });
    const out: any[] = [];
    for (let k = 1; k < lista.length && out.length < n; k++) out.push(lista[(i + k) % lista.length]);
    return out;
  }

  function hermanasDe(hub: any, n: number = HERMANAS): any[] {
    if (!hub) return hubs.slice(0, n);
    const delDest = (hubsPorDestinatario.get(hub.destinatario) || []).filter(function (h) { return h.slug !== hub.slug; });
    const delGrupo = (hubsPorGrupo.get(hub.grupo || 'destinatarios') || []).filter(function (h) { return h.slug !== hub.slug; });
    const vistos = new Set<string>([hub.slug]);
    const out: any[] = [];
    const candidatos = delDest.concat(delGrupo);
    for (let i = 0; i < candidatos.length && out.length < n; i++) {
      const h = candidatos[i];
      if (!vistos.has(h.slug)) {
        vistos.add(h.slug);
        out.push(h);
      }
    }
    const idx = hubs.findIndex(function (h) { return h.slug === hub.slug; });
    for (let k = 1; k < hubs.length && out.length < n; k++) {
      const h = hubs[(idx + k) % hubs.length];
      if (!vistos.has(h.slug)) {
        vistos.add(h.slug);
        out.push(h);
      }
    }
    return out;
  }

  return {
    contenido,
    hubs,
    todosMensajes,
    hubsPorSlug,
    mensajesPorCategoria,
    hubsPorGrupo,
    hubsPorDestinatario,
    hubsPrincipales,
    mensajesDe,
    hubDe,
    relacionadasDe,
    hermanasDe
  };
}

export function metaDe(texto: string, max: number = 155): string {
  const plano = texto.replace(/\s+/g, ' ').trim();
  if (plano.length <= max) return plano;
  const corte = plano.slice(0, max - 1);
  return corte.slice(0, corte.lastIndexOf(' ')).replace(/[,;:.]$/, '') + '…';
}

export function nombreHub(hub: any): string {
  const k = hub.keyword || hub.destinatario;
  return k.charAt(0).toUpperCase() + k.slice(1);
}

export function migasLd(items: { name: string; url: string }[]): any {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(function (it, i) { return { '@type': 'ListItem', position: i + 1, name: it.name, item: it.url }; })
  };
}

export function construirSetIndexables(todosMensajes: any[]): Set<string> {
  const indexables = new Set<string>();
  const cuerposVistos = new Set<string>();

  for (const m of todosMensajes) {
    const slug = String(m.slug || '').trim();
    const titulo = String(m.titulo || '').trim();
    const texto = String(m.texto || '').replace(/\s+/g, ' ').trim();
    const categoria = String(m.categoria || '').trim();
    const claveTexto = texto.toLowerCase();

    // La indexabilidad depende de señales editoriales básicas, no de un
    // mínimo arbitrario de palabras: contenido, título, categoría y unicidad.
    if (slug && titulo && texto && categoria && !cuerposVistos.has(claveTexto)) {
      cuerposVistos.add(claveTexto);
      indexables.add(slug);
    }
  }

  return indexables;
}

function ordenarHubsPorPilar(catalogo: ReturnType<typeof crearCatalogo>): any[] {
  const vistos = new Set<string>();
  const ordenados: any[] = [];
  for (const h of catalogo.hubsPrincipales) {
    if (h && !vistos.has(h.slug)) {
      vistos.add(h.slug);
      ordenados.push(h);
    }
  }
  for (const h of catalogo.hubs) {
    if (h && !vistos.has(h.slug)) {
      vistos.add(h.slug);
      ordenados.push(h);
    }
  }
  return ordenados;
}

export function construirUrlsPilaresCategorias(
  catalogo: ReturnType<typeof crearCatalogo>,
  incluirPortalesPrincipales: boolean = true,
  incluirCategoriaDiciembre: boolean = false,
  incluirCategoriaEnero: boolean = false,
  incluirBlogFamosos: boolean = false
): string[] {
  const hubsOrdenados = ordenarHubsPorPilar(catalogo);
  const urls: string[] = incluirPortalesPrincipales
    ? [
        `${SITIO}/`,
        `${SITIO}/categorias/`,
        ...hubsOrdenados.map((h) => `${SITIO}/${h.slug}/`),
        ...(incluirCategoriaEnero ? [`${SITIO}/enero/`] : []),
        ...(incluirCategoriaDiciembre ? [`${SITIO}/diciembre/`] : []),
        ...(incluirBlogFamosos ? [`${SITIO}/cumpleanos-de-famosos/`] : []),
        `${SITIO}/guias/`,
        `${SITIO}/calendario/`,
        `${SITIO}/horoscopo/`,
        `${SITIO}/hitos-historicos/`,
        `${SITIO}/herramientas/`,
        `${SITIO}/tarot-egipcio/`
      ]
    : hubsOrdenados.map((h) => `${SITIO}/${h.slug}/`);
  return urls;
}

export function generarUrlsSitio(
  catalogo: ReturnType<typeof crearCatalogo>,
  slugsGuias: string[] = [],
  slugsSignos: string[] = [],
  slugsPaises: string[] = [],
  slugsTarot: string[] = [],
  diasDiciembre: number[] = [],
  urlsPubsDiciembre: string[] = [],
  diasEnero: number[] = [],
  urlsPubsEnero: string[] = [],
  urlsBlogFamosos: string[] = []
): string[] {
  const hubsOrdenados = ordenarHubsPorPilar(catalogo);

  // Jerarquia centrada en pilares: primero portada, directorio maestro y las 446 categorias pilar
  const urls: string[] = [
    `${SITIO}/`,
    `${SITIO}/categorias/`
  ];

  for (const h of hubsOrdenados) {
    urls.push(`${SITIO}/${h.slug}/`);
  }

  urls.push(
    `${SITIO}/calendario/`,
    `${SITIO}/guias/`,
    `${SITIO}/horoscopo/`,
    `${SITIO}/hitos-historicos/`,
    `${SITIO}/herramientas/`
  );

  if (slugsTarot.length > 0) {
    urls.push(`${SITIO}/tarot-egipcio/`);
  }

  if (diasEnero.length > 0) {
    urls.push(`${SITIO}/enero/`);
  }

  if (diasDiciembre.length > 0) {
    urls.push(`${SITIO}/diciembre/`);
  }

  for (const relFam of urlsBlogFamosos) {
    const rutaNorm = relFam.startsWith('/') ? relFam : `/${relFam}`;
    if (rutaNorm === '/cumpleanos-de-famosos/') {
      urls.push(`${SITIO}${rutaNorm}`);
    }
  }

  for (const slugGuia of slugsGuias) {
    urls.push(`${SITIO}/guias/${slugGuia}/`);
  }

  for (const slugSigno of slugsSignos) {
    urls.push(`${SITIO}/horoscopo/${slugSigno}/`);
  }

  for (const slugPais of slugsPaises) {
    urls.push(`${SITIO}/hitos-historicos/${slugPais}/`);
  }

  if (slugsTarot.length > 0) {
    for (const slugTarot of slugsTarot) {
      urls.push(`${SITIO}/tarot-egipcio/${slugTarot}/`);
    }
  }

  if (diasEnero.length > 0) {
    for (const dia of diasEnero) {
      urls.push(`${SITIO}/enero/${dia}/`);
    }
  }

  for (const relPub of urlsPubsEnero) {
    const rutaNorm = relPub.startsWith('/') ? relPub : `/${relPub}`;
    urls.push(`${SITIO}${rutaNorm}`);
  }

  if (diasDiciembre.length > 0) {
    for (const dia of diasDiciembre) {
      urls.push(`${SITIO}/diciembre/${dia}/`);
    }
  }

  for (const relPub of urlsPubsDiciembre) {
    const rutaNorm = relPub.startsWith('/') ? relPub : `/${relPub}`;
    urls.push(`${SITIO}${rutaNorm}`);
  }

  for (const relFam of urlsBlogFamosos) {
    const rutaNorm = relFam.startsWith('/') ? relFam : `/${relFam}`;
    if (rutaNorm !== '/cumpleanos-de-famosos/') {
      urls.push(`${SITIO}${rutaNorm}`);
    }
  }

  const indexables = construirSetIndexables(catalogo.todosMensajes);
  for (const m of catalogo.todosMensajes) {
    if (indexables.has(m.slug)) {
      urls.push(`${SITIO}/${m.slug}/`);
    }
  }

  urls.push(
    `${SITIO}/sobre-nosotros/`,
    `${SITIO}/contacto/`,
    `${SITIO}/privacidad/`,
    `${SITIO}/terminos-de-uso/`
  );

  for (const h of hubsOrdenados) {
    const total = Math.ceil(catalogo.mensajesDe(h.slug).length / POR_PAGINA);
    for (let p = 2; p <= total; p++) {
      urls.push(`${SITIO}/${h.slug}/${p}/`);
    }
  }

  return urls;
}

export interface SitemapMetaUrl {
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export function construirMapaPrioridadesSitemap(
  catalogo: ReturnType<typeof crearCatalogo>,
  slugsGuias: string[] = [],
  slugsSignos: string[] = [],
  slugsPaises: string[] = [],
  slugsTarot: string[] = [],
  prioridadHub: string = '0.9',
  diasDiciembre: number[] = [],
  urlsPubsDiciembre: string[] = [],
  diasEnero: number[] = [],
  urlsPubsEnero: string[] = [],
  urlsBlogFamosos: string[] = []
): Record<string, SitemapMetaUrl> {
  const mapa: Record<string, SitemapMetaUrl> = {
    [`${SITIO}/`]: { changefreq: 'weekly', priority: '1.0' },
    [`${SITIO}/categorias/`]: { changefreq: 'weekly', priority: '1.0' },
    [`${SITIO}/calendario/`]: { changefreq: 'weekly', priority: '0.8' },
    [`${SITIO}/guias/`]: { changefreq: 'weekly', priority: '0.8' },
    [`${SITIO}/horoscopo/`]: { changefreq: 'weekly', priority: '0.8' },
    [`${SITIO}/hitos-historicos/`]: { changefreq: 'weekly', priority: '0.8' },
    [`${SITIO}/herramientas/`]: { changefreq: 'weekly', priority: '0.8' }
  };

  if (slugsTarot.length > 0) {
    mapa[`${SITIO}/tarot-egipcio/`] = { changefreq: 'weekly', priority: '0.8' };
    for (const s of slugsTarot) {
      mapa[`${SITIO}/tarot-egipcio/${s}/`] = { changefreq: 'monthly', priority: '0.7' };
    }
  }

  if (diasEnero.length > 0) {
    mapa[`${SITIO}/enero/`] = { changefreq: 'weekly', priority: '0.9' };
    for (const d of diasEnero) {
      mapa[`${SITIO}/enero/${d}/`] = { changefreq: 'weekly', priority: '0.85' };
    }
  }

  for (const relPub of urlsPubsEnero) {
    const rutaNorm = relPub.startsWith('/') ? relPub : `/${relPub}`;
    mapa[`${SITIO}${rutaNorm}`] = { changefreq: 'monthly', priority: '0.65' };
  }

  if (diasDiciembre.length > 0) {
    mapa[`${SITIO}/diciembre/`] = { changefreq: 'weekly', priority: '0.9' };
    for (const d of diasDiciembre) {
      mapa[`${SITIO}/diciembre/${d}/`] = { changefreq: 'weekly', priority: '0.85' };
    }
  }

  for (const relPub of urlsPubsDiciembre) {
    const rutaNorm = relPub.startsWith('/') ? relPub : `/${relPub}`;
    mapa[`${SITIO}${rutaNorm}`] = { changefreq: 'monthly', priority: '0.65' };
  }

  for (const relFam of urlsBlogFamosos) {
    const rutaNorm = relFam.startsWith('/') ? relFam : `/${relFam}`;
    mapa[`${SITIO}${rutaNorm}`] =
      rutaNorm === '/cumpleanos-de-famosos/'
        ? { changefreq: 'weekly', priority: '0.9' }
        : { changefreq: 'monthly', priority: '0.8' };
  }

  for (const h of catalogo.hubs) {
    mapa[`${SITIO}/${h.slug}/`] = { changefreq: 'weekly', priority: prioridadHub };
    const totalPags = Math.ceil(catalogo.mensajesDe(h.slug).length / POR_PAGINA);
    for (let p = 2; p <= totalPags; p++) {
      mapa[`${SITIO}/${h.slug}/${p}/`] = { changefreq: 'monthly', priority: '0.4' };
    }
  }

  for (const g of slugsGuias) {
    mapa[`${SITIO}/guias/${g}/`] = { changefreq: 'weekly', priority: '0.8' };
  }
  for (const s of slugsSignos) {
    mapa[`${SITIO}/horoscopo/${s}/`] = { changefreq: 'monthly', priority: '0.7' };
  }
  for (const p of slugsPaises) {
    mapa[`${SITIO}/hitos-historicos/${p}/`] = { changefreq: 'monthly', priority: '0.7' };
  }

  const indexables = construirSetIndexables(catalogo.todosMensajes);
  for (const m of catalogo.todosMensajes) {
    if (indexables.has(m.slug)) {
      mapa[`${SITIO}/${m.slug}/`] = { changefreq: 'monthly', priority: '0.6' };
    }
  }

  for (const u of [`${SITIO}/sobre-nosotros/`, `${SITIO}/contacto/`, `${SITIO}/privacidad/`, `${SITIO}/terminos-de-uso/`]) {
    mapa[u] = { changefreq: 'monthly', priority: '0.4' };
  }

  return mapa;
}

function escaparXml(valor: string): string {
  return valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function esFechaIsoValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fechaParseada = new Date(`${valor}T00:00:00.000Z`);
  return !Number.isNaN(fechaParseada.getTime()) && fechaParseada.toISOString().slice(0, 10) === valor;
}

export function construirMapaLastmodSitemap(
  catalogo: ReturnType<typeof crearCatalogo>,
  guias: { slug: string; fechaActualizacion?: string; fechaPublicacion?: string }[] = [],
  slugsSignos: string[] = [],
  slugsPaises: string[] = [],
  fechaBaseSitio: string = '2026-11-20',
  fechaEdicionCatalogo?: string,
  slugsTarot: string[] = [],
  diasDiciembre: number[] = [],
  fechaDiciembre?: string,
  urlsPubsDiciembre: string[] = [],
  diasEnero: number[] = [],
  fechaEnero?: string,
  urlsPubsEnero: string[] = [],
  urlsBlogFamosos: string[] = [],
  fechaBlogFamosos?: string
): Record<string, string> {
  if (!esFechaIsoValida(fechaBaseSitio)) {
    throw new Error(`Fecha base lastmod inválida: ${fechaBaseSitio}`);
  }
  if (fechaEdicionCatalogo !== undefined && !esFechaIsoValida(fechaEdicionCatalogo)) {
    throw new Error(`Fecha edición catálogo lastmod inválida: ${fechaEdicionCatalogo}`);
  }
  if (fechaDiciembre !== undefined && !esFechaIsoValida(fechaDiciembre)) {
    throw new Error(`Fecha diciembre lastmod inválida: ${fechaDiciembre}`);
  }
  if (fechaEnero !== undefined && !esFechaIsoValida(fechaEnero)) {
    throw new Error(`Fecha enero lastmod inválida: ${fechaEnero}`);
  }
  if (fechaBlogFamosos !== undefined && !esFechaIsoValida(fechaBlogFamosos)) {
    throw new Error(`Fecha famosos lastmod inválida: ${fechaBlogFamosos}`);
  }

  const aplicarEdicion = (fecha: string): string =>
    fechaEdicionCatalogo && fechaEdicionCatalogo > fecha ? fechaEdicionCatalogo : fecha;

  const mapa: Record<string, string> = {};
  const fechasGlobales: string[] = [fechaBaseSitio];

  for (const g of guias) {
    const f = g.fechaActualizacion || g.fechaPublicacion || fechaBaseSitio;
    const valida = esFechaIsoValida(f) ? f : fechaBaseSitio;
    mapa[`${SITIO}/guias/${g.slug}/`] = valida;
    fechasGlobales.push(valida);
  }

  const maxFechaHub = new Map<string, string>();
  for (const h of catalogo.hubs) {
    const fHub = esFechaIsoValida(String(h.actualizado || ''))
      ? String(h.actualizado)
      : esFechaIsoValida(String(h.creado || ''))
      ? String(h.creado)
      : fechaBaseSitio;
    let maxF = fHub;
    const msgs = catalogo.mensajesDe(h.slug);
    for (const m of msgs) {
      const fMsg = esFechaIsoValida(String(m.actualizado || ''))
        ? String(m.actualizado)
        : esFechaIsoValida(String(m.creado || ''))
        ? String(m.creado)
        : fHub;
      if (fMsg > maxF) maxF = fMsg;
    }
    const maxFConEdicion = aplicarEdicion(maxF);
    maxFechaHub.set(h.slug, maxFConEdicion);
    mapa[`${SITIO}/${h.slug}/`] = maxFConEdicion;
    fechasGlobales.push(maxFConEdicion);

    const totalPags = Math.ceil(msgs.length / POR_PAGINA);
    for (let p = 2; p <= totalPags; p++) {
      mapa[`${SITIO}/${h.slug}/${p}/`] = maxFConEdicion;
    }
  }

  const indexables = construirSetIndexables(catalogo.todosMensajes);
  for (const m of catalogo.todosMensajes) {
    if (!indexables.has(m.slug)) continue;
    const fallbackHub = maxFechaHub.get(m.categoria) || fechaBaseSitio;
    const fMsg = esFechaIsoValida(String(m.actualizado || ''))
      ? String(m.actualizado)
      : esFechaIsoValida(String(m.creado || ''))
      ? String(m.creado)
      : fallbackHub;
    const fFinal = aplicarEdicion(fMsg);
    mapa[`${SITIO}/${m.slug}/`] = fFinal;
    fechasGlobales.push(fFinal);
  }

  if (diasDiciembre.length > 0 || urlsPubsDiciembre.length > 0) {
    const fDic = fechaDiciembre || fechaEdicionCatalogo || fechaBaseSitio;
    fechasGlobales.push(fDic);
    if (diasDiciembre.length > 0) {
      mapa[`${SITIO}/diciembre/`] = fDic;
      for (const d of diasDiciembre) {
        mapa[`${SITIO}/diciembre/${d}/`] = fDic;
      }
    }
    for (const relPub of urlsPubsDiciembre) {
      const rutaNorm = relPub.startsWith('/') ? relPub : `/${relPub}`;
      mapa[`${SITIO}${rutaNorm}`] = fDic;
    }
  }

  if (diasEnero.length > 0 || urlsPubsEnero.length > 0) {
    const fEne = fechaEnero || fechaEdicionCatalogo || fechaBaseSitio;
    fechasGlobales.push(fEne);
    if (diasEnero.length > 0) {
      mapa[`${SITIO}/enero/`] = fEne;
      for (const d of diasEnero) {
        mapa[`${SITIO}/enero/${d}/`] = fEne;
      }
    }
    for (const relPub of urlsPubsEnero) {
      const rutaNorm = relPub.startsWith('/') ? relPub : `/${relPub}`;
      mapa[`${SITIO}${rutaNorm}`] = fEne;
    }
  }

  if (urlsBlogFamosos.length > 0) {
    const fFam = fechaBlogFamosos || fechaEdicionCatalogo || fechaBaseSitio;
    fechasGlobales.push(fFam);
    for (const relFam of urlsBlogFamosos) {
      const rutaNorm = relFam.startsWith('/') ? relFam : `/${relFam}`;
      mapa[`${SITIO}${rutaNorm}`] = fFam;
    }
  }

  const fechaMasRecienteSitio = fechasGlobales.sort().slice(-1)[0] || fechaBaseSitio;

  for (const slugPais of slugsPaises) {
    mapa[`${SITIO}/hitos-historicos/${slugPais}/`] = fechaBaseSitio;
  }
  for (const slugSigno of slugsSignos) {
    mapa[`${SITIO}/horoscopo/${slugSigno}/`] = fechaBaseSitio;
  }
  if (slugsTarot.length > 0) {
    const fechaTarot = fechaEdicionCatalogo || fechaBaseSitio;
    mapa[`${SITIO}/tarot-egipcio/`] = fechaTarot;
    for (const slugTarot of slugsTarot) {
      mapa[`${SITIO}/tarot-egipcio/${slugTarot}/`] = fechaTarot;
    }
  }

  const estaticas = [
    `${SITIO}/`,
    `${SITIO}/calendario/`,
    `${SITIO}/hitos-historicos/`,
    `${SITIO}/categorias/`,
    `${SITIO}/herramientas/`,
    `${SITIO}/horoscopo/`,
    `${SITIO}/guias/`,
    `${SITIO}/sobre-nosotros/`,
    `${SITIO}/contacto/`,
    `${SITIO}/privacidad/`,
    `${SITIO}/terminos-de-uso/`
  ];
  for (const u of estaticas) {
    mapa[u] = fechaMasRecienteSitio;
  }

  return mapa;
}

export function generarSitemapXml(
  urls: string[],
  lastmod?: string | Record<string, string>,
  prioridades?: Record<string, SitemapMetaUrl>
): string {
  let fechaGlobal: string | undefined;
  let mapaFechas: Record<string, string> | undefined;

  if (typeof lastmod === 'string') {
    if (!esFechaIsoValida(lastmod)) {
      throw new Error(`Fecha lastmod inválida: ${lastmod}. Usá YYYY-MM-DD o no envíes lastmod.`);
    }
    fechaGlobal = lastmod;
  } else if (lastmod && typeof lastmod === 'object') {
    mapaFechas = lastmod;
  }

  const bloques = urls.map((u) => {
    const loc = `<loc>${escaparXml(u)}</loc>`;
    const fechaUrl = mapaFechas ? mapaFechas[u] : fechaGlobal;
    if (fechaUrl !== undefined && !esFechaIsoValida(fechaUrl)) {
      throw new Error(`Fecha lastmod inválida para ${u}: ${fechaUrl}. Usá YYYY-MM-DD.`);
    }
    const modificacion = fechaUrl ? `<lastmod>${escaparXml(fechaUrl)}</lastmod>` : '';
    const metaPrio = prioridades ? prioridades[u] : undefined;
    const metaTags = metaPrio
      ? `<changefreq>${escaparXml(metaPrio.changefreq)}</changefreq><priority>${escaparXml(metaPrio.priority)}</priority>`
      : '';
    return `  <url>${loc}${modificacion}${metaTags}</url>`;
  });

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    bloques.join('\n') +
    '\n</urlset>\n'
  );
}
