import {
  GRUPOS,
  hubs,
  hubsPorGrupo,
  todosMensajes,
  nombreHub,
  hermanasDe,
  SITIO
} from './contenido';
import { PAISES_HITOS } from '../data/hitos-historicos';
import { GUIAS_EDITORIALES } from '../data/guias';
import { calcularFiltrosHub, clasificarMensaje } from './editorial';
import {
  TEMAS_TARJETA,
  ICONOS_TARJETA,
  TIPOGRAFIAS_TARJETA,
  FORMATOS_TARJETA
} from './personalizador';
import { AMBITOS_FAMOSOS, MESES_FAMOSOS, URL_BLOG_FAMOSOS } from './famosos';

export const TOTAL_HUBS = hubs.length;
export const TOTAL_CATEGORIAS_MESES_DIAS = 2;
export const TOTAL_CATEGORIAS = hubs.length + TOTAL_CATEGORIAS_MESES_DIAS;
export const TOTAL_MENSAJES_MESES_DIAS = 372;
export const TOTAL_PAISES = PAISES_HITOS.length;
export const TOTAL_GUIAS = GUIAS_EDITORIALES.length;
export const TOTAL_MENSAJES_FMT = (todosMensajes.length + TOTAL_MENSAJES_MESES_DIAS).toLocaleString('es-AR');

export function escHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatearParrafosHtml(texto: string): string {
  const bloques = String(texto || '').split('\n\n');
  let out = '';
  for (let i = 0; i < bloques.length; i++) {
    const lineas = bloques[i].split('\n');
    out += '<p>';
    for (let j = 0; j < lineas.length; j++) {
      if (j > 0) out += '<br />';
      out += escHtml(lineas[j]);
    }
    out += '</p>';
  }
  return out;
}

// =========================================================================
// 1. Sidebar HTML cache (441 hubs + 196 paises) — precomputado 1 sola vez
// =========================================================================

interface SidebarGrupoBlock {
  id: string;
  summary: string;
  body: string;
  slugs: Set<string>;
}

const SIDEBAR_HEADER = `<h2>Categorías (${TOTAL_CATEGORIAS})</h2>`;

const SIDEBAR_GRUPOS: SidebarGrupoBlock[] = [];
const SIDEBAR_GRUPOS_JSON: Record<string, Array<[string, string]>> = {};
for (const g of GRUPOS) {
  const lista = hubsPorGrupo.get(g.id) || [];
  if (!lista.length) continue;
  const slugs = new Set<string>();
  const jsonItems: Array<[string, string]> = [];
  let items = '';
  if (g.id === 'meses') {
    slugs.add('enero');
    jsonItems.push(['enero', 'Enero (1 al 31)']);
    items += `<li><a href="/enero/">Enero (1 al 31)</a></li>`;
    slugs.add('diciembre');
    jsonItems.push(['diciembre', 'Diciembre (1 al 31)']);
    items += `<li><a href="/diciembre/">Diciembre (1 al 31)</a></li>`;
  }
  for (const h of lista) {
    slugs.add(h.slug);
    const nom = nombreHub(h);
    jsonItems.push([h.slug, nom]);
    items += `<li><a href="/${h.slug}/">${escHtml(nom)}</a></li>`;
  }
  const cantGrupo = g.id === 'meses' ? lista.length + TOTAL_CATEGORIAS_MESES_DIAS : lista.length;
  const summary =
    `<summary><span>${escHtml(g.emoji)} ${escHtml(g.nombre)}</span>` +
    `<span class="sidebar-count">${cantGrupo}</span></summary>`;
  const body = `${summary}<ul>${items}</ul></details>`;
  SIDEBAR_GRUPOS.push({ id: g.id, summary, body, slugs });
  SIDEBAR_GRUPOS_JSON[g.id] = jsonItems;
}

let paisesHtml = '';
const SIDEBAR_PAISES_JSON: Array<[string, string, string]> = [];
for (const pais of PAISES_HITOS) {
  const paisNorm = pais.nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const label = `${pais.bandera} ${pais.nombre}`;
  SIDEBAR_PAISES_JSON.push([pais.slug, paisNorm, label]);
  paisesHtml +=
    `<li data-pais="${escHtml(paisNorm)}">` +
    `<a href="/hitos-historicos/${pais.slug}/">${escHtml(label)}</a>` +
    `</li>`;
}

const HITOS_SUMMARY =
  `<summary><span>🌍 Hitos históricos y calendario</span>` +
  `<span class="sidebar-count">${PAISES_HITOS.length}</span></summary>`;

const HITOS_BODY =
  HITOS_SUMMARY +
  `<ul class="sidebar-hitos-accesos">` +
  `<li><a href="/hitos-historicos/">Atlas completo (${PAISES_HITOS.length} países)</a></li>` +
  `<li><a href="/calendario/">Calendario sin año (366 días)</a></li>` +
  `<li><a href="/enero/">Enero (1 al 31)</a></li>` +
  `<li><a href="/diciembre/">Diciembre (1 al 31)</a></li>` +
  `<li><a href="/herramientas/#banderines-imprimir">Banderines A4 para imprimir</a></li>` +
  `</ul>` +
  `<div class="sidebar-paises-buscador">` +
  `<label class="sr-only" for="sidebar-filtro-paises">Buscar entre los ${PAISES_HITOS.length} países</label>` +
  `<input type="search" id="sidebar-filtro-paises" class="sidebar-paises-filtro" placeholder="Buscar entre ${PAISES_HITOS.length} países…" autocomplete="off" />` +
  `</div>` +
  `<ul class="sidebar-paises-lista" id="sidebar-paises-lista" aria-label="Los ${PAISES_HITOS.length} países del mundo">${paisesHtml}</ul>` +
  `</details>`;

const FAMOSOS_SUMMARY =
  `<summary><span>🌟 Cumpleaños de famosos</span>` +
  `<span class="sidebar-count">366</span></summary>`;

const FAMOSOS_AMBITOS_HTML = AMBITOS_FAMOSOS.map(
  (a) =>
    `<li><a href="${URL_BLOG_FAMOSOS}?ambito=${a.id}#archivo-blog">${escHtml(a.nombre)}</a></li>`
).join('');

const FAMOSOS_MESES_HTML = MESES_FAMOSOS.map(
  (m) => `<li><a href="${URL_BLOG_FAMOSOS}#mes-${m.mes}">${escHtml(m.nombreCap)}</a></li>`
).join('');

const FAMOSOS_BODY =
  FAMOSOS_SUMMARY +
  `<ul class="sidebar-hitos-accesos fam-sidebar-lista">` +
  `<li><a href="${URL_BLOG_FAMOSOS}">Blog y calendario anual (366 días)</a></li>` +
  `</ul>` +
  `<p class="fam-sidebar-subtitulo">Por disciplina</p>` +
  `<ul class="fam-sidebar-lista">${FAMOSOS_AMBITOS_HTML}</ul>` +
  `<p class="fam-sidebar-subtitulo">Por mes</p>` +
  `<ul class="fam-sidebar-lista fam-sidebar-meses">${FAMOSOS_MESES_HTML}</ul>` +
  `</details>`;

let sidebarDatosJsonCache: string | null = null;
export function obtenerSidebarDatosJson(): string {
  if (sidebarDatosJsonCache === null) {
    sidebarDatosJsonCache = JSON.stringify({
      grupos: SIDEBAR_GRUPOS_JSON,
      paises: SIDEBAR_PAISES_JSON
    });
  }
  return sidebarDatosJsonCache;
}

const sidebarCache = new Map<string, string>();

export function obtenerSidebarHtml(
  grupoActual: string,
  slugActual: string,
  compacto = false
): string {
  const key = `${compacto ? '1' : '0'}\0${grupoActual}\0${slugActual}`;
  const cached = sidebarCache.get(key);
  if (cached !== undefined) return cached;

  let html = SIDEBAR_HEADER;
  for (let i = 0; i < SIDEBAR_GRUPOS.length; i++) {
    const g = SIDEBAR_GRUPOS[i];
    const esAbierto = g.id === grupoActual;
    if (compacto && !esAbierto) {
      html += `<details class="sidebar-grupo" data-sidebar-grupo="${escHtml(g.id)}">${g.summary}</details>`;
      continue;
    }
    const openAttr = esAbierto ? ' open' : '';
    let body = g.body;
    if (slugActual && g.slugs.has(slugActual)) {
      const target = `href="/${slugActual}/"`;
      body = body.replace(target, `${target} aria-current="page"`);
    }
    html += `<details class="sidebar-grupo"${openAttr}>${body}`;
  }

  const esHitosAbierto = grupoActual === 'hitos_calendario';
  if (compacto && !esHitosAbierto) {
    html += `<details class="sidebar-grupo sidebar-grupo--hitos" data-sidebar-hitos="1">${HITOS_SUMMARY}</details>`;
  } else {
    const hitosOpen = esHitosAbierto ? ' open' : '';
    let hb = HITOS_BODY;
    if (slugActual === 'hitos-historicos') {
      hb = hb.replace('href="/hitos-historicos/"', 'href="/hitos-historicos/" aria-current="page"');
    } else if (slugActual === 'calendario') {
      hb = hb.replace('href="/calendario/"', 'href="/calendario/" aria-current="page"');
    } else if (slugActual === 'enero') {
      hb = hb.replace('href="/enero/"', 'href="/enero/" aria-current="page"');
    } else if (slugActual === 'diciembre') {
      hb = hb.replace('href="/diciembre/"', 'href="/diciembre/" aria-current="page"');
    } else if (slugActual.startsWith('hito:')) {
      const ps = slugActual.slice(5);
      const target = `href="/hitos-historicos/${ps}/"`;
      hb = hb.replace(target, `${target} aria-current="page"`);
    }
    html += `<details class="sidebar-grupo sidebar-grupo--hitos"${hitosOpen}>${hb}`;
  }

  const esFamososAbierto = grupoActual === 'famosos';
  const famososOpen = esFamososAbierto ? ' open' : '';
  let fb = FAMOSOS_BODY;
  if (slugActual === 'cumpleanos-de-famosos') {
    fb = fb.replace(
      `href="${URL_BLOG_FAMOSOS}"`,
      `href="${URL_BLOG_FAMOSOS}" aria-current="page"`
    );
  }
  html += `<details class="sidebar-grupo sidebar-grupo--famosos"${famososOpen}>${fb}`;

  sidebarCache.set(key, html);
  return html;
}

// =========================================================================
// 2. Hermanas cache (441 hubs)
// =========================================================================

const hermanasCache = new Map<string, string>();

export function obtenerHermanasHtml(hub: any): string {
  const key = String(hub?.slug || '');
  const cached = hermanasCache.get(key);
  if (cached !== undefined) return cached;

  const lista = hermanasDe(hub);
  let chips = '';
  for (let i = 0; i < lista.length; i++) {
    const h = lista[i];
    chips += `<a class="chip" href="/${h.slug}/">${escHtml(h.emoji)} ${escHtml(nombreHub(h))}</a>`;
  }
  const html =
    `<section class="hermanas"><h2>Otras categorías que te pueden interesar</h2>` +
    `<div class="chips">${chips}</div></section>`;
  hermanasCache.set(key, html);
  return html;
}

// =========================================================================
// 3. FiltrosSegmentacion cache por hub (441 hubs)
// =========================================================================

const filtrosJsonCache = new Map<string, string>();
const filtrosToolbarCache = new Map<string, string>();

export function obtenerDatosFiltrosJson(hub: any, mensajesTodos: any[]): string {
  const slug = String(hub?.slug || '');
  const cached = filtrosJsonCache.get(slug);
  if (cached !== undefined) return cached;

  const emojiHub = hub?.emoji || '🎂';
  const datosCompactos = mensajesTodos.map((m) => {
    const c = clasificarMensaje(m, hub);
    const bloques = String(m.texto || '')
      .split('\n\n')
      .map((b) => b.trim())
      .filter(Boolean);
    const bloquePrincipal =
      bloques.find((b) => !(b.length < 55 && /[:,]$/.test(b))) || bloques[0] || '';
    const plano = bloquePrincipal.replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim();
    const resumen = plano.length <= 130 ? plano : plano.slice(0, 130).replace(/\s+\S*$/, '') + '…';
    return {
      slug: m.slug,
      titulo: m.titulo,
      texto: m.texto,
      resumen,
      tono: c.claseTono,
      segmentos: c.segmentos,
      tonoLabel: c.tonoLabel,
      canalLabel: c.canalLabel,
      palabras: c.palabras
    };
  });

  const slugLower = slug.toLowerCase();
  const esDuelo =
    hub?.grupo === 'duelo_recuerdos' ||
    /fallecid|hasta-el-cielo|condolencias|pesame|consuelo|luctuoso|tristes|nostalgia|extranas/.test(slugLower);
  const hubNom = hub ? nombreHub(hub) : '';
  const json = JSON.stringify({
    emoji: emojiHub,
    sitio: SITIO,
    hubNombre: hubNom,
    destinatario: hub?.destinatario || 'general',
    esDuelo,
    items: datosCompactos
  });
  filtrosJsonCache.set(slug, json);
  return json;
}

export function obtenerFiltrosToolbarHtml(
  hub: any,
  mensajesTodos: any[],
  cantPaginaActual: number
): string {
  const key = `${hub?.slug || ''}:${cantPaginaActual}`;
  const cached = filtrosToolbarCache.get(key);
  if (cached !== undefined) return cached;

  const filtros = calcularFiltrosHub(mensajesTodos, hub, cantPaginaActual);
  let btns = '';
  for (let idx = 0; idx < filtros.length; idx++) {
    const f = filtros[idx];
    const activo = idx === 0;
    btns +=
      `<button type="button" class="filtro-btn${activo ? ' activo' : ''}"` +
      ` data-filtro-segmento="${escHtml(f.id)}"` +
      ` data-filtro-label="${escHtml(f.label)}"` +
      ` aria-pressed="${activo ? 'true' : 'false'}">${escHtml(f.label)} (${f.count})</button>`;
  }
  const html =
    `<div class="filtros-tono" role="toolbar" aria-label="Filtrar dedicatorias de toda la categoría por tono o extensión">${btns}</div>` +
    `<p class="filtros-estado" id="pc-filtros-estado" aria-live="polite" hidden></p>`;
  filtrosToolbarCache.set(key, html);
  return html;
}

// =========================================================================
// 4. PersonalizadorTarjeta inner HTML cache (solo 2 estados esDuelo true/false)
// =========================================================================

const personalizadorCache = new Map<boolean, string>();

export function obtenerPersonalizadorInnerHtml(esDuelo: boolean): string {
  const cached = personalizadorCache.get(esDuelo);
  if (cached !== undefined) return cached;

  const temas = Object.values(TEMAS_TARJETA);
  const tipografias = Object.values(TIPOGRAFIAS_TARJETA);
  const formatos = Object.values(FORMATOS_TARJETA);
  const iconosDisponibles = esDuelo ? ['🕊️', '🤍', '🌿', '🕯️', '🙏', '⭐'] : ICONOS_TARJETA;
  const temaDefaultId = esDuelo ? 'elegante' : 'rosa';

  let temasBtns = '';
  for (const t of temas) {
    const activoInit = t.id === temaDefaultId;
    temasBtns +=
      `<button type="button" class="pers-tema-btn${activoInit ? ' activo' : ''}"` +
      ` data-tema="${escHtml(t.id)}"` +
      ` data-fondo="${escHtml(t.fondoCss)}"` +
      ` data-inicio="${escHtml(t.gradInicio)}"` +
      ` data-medio="${escHtml(t.gradMedio)}"` +
      ` data-fin="${escHtml(t.gradFin)}"` +
      ` data-borde="${escHtml(t.borde)}"` +
      ` data-acento="${escHtml(t.acento)}"` +
      ` aria-pressed="${activoInit ? 'true' : 'false'}">` +
      `<span class="pers-swatch" style="background:${escHtml(t.fondoCss)};border-color:${escHtml(t.borde)}"></span>` +
      `<span>${escHtml(t.nombre)}</span></button>`;
  }

  let iconosBtns = '';
  for (let idx = 0; idx < iconosDisponibles.length; idx++) {
    const ic = iconosDisponibles[idx];
    const activo = idx === 0;
    iconosBtns +=
      `<button type="button" class="pers-chip-btn${activo ? ' activo' : ''}"` +
      ` data-pers-icono="${escHtml(ic)}"` +
      ` aria-pressed="${activo ? 'true' : 'false'}"` +
      ` title="Usar ícono ${escHtml(ic)}">${escHtml(ic)}</button>`;
  }

  let estiloBtns = '';
  for (let idx = 0; idx < tipografias.length; idx++) {
    const f = tipografias[idx];
    const activo = idx === 0;
    estiloBtns +=
      `<button type="button" class="pers-chip-btn pers-chip-texto${activo ? ' activo' : ''}"` +
      ` data-pers-fuente="${escHtml(f.id)}"` +
      ` aria-pressed="${activo ? 'true' : 'false'}">${escHtml(f.nombre)}</button>`;
  }
  for (let idx = 0; idx < formatos.length; idx++) {
    const fmt = formatos[idx];
    const activo = idx === 0;
    const label = fmt.id === 'story' ? '📱 Story IG 9:16' : '🖼️ Cuadrada 1:1';
    estiloBtns +=
      `<button type="button" class="pers-chip-btn pers-chip-texto${activo ? ' activo' : ''}"` +
      ` data-pers-formato="${escHtml(fmt.id)}"` +
      ` aria-pressed="${activo ? 'true' : 'false'}">${label}</button>`;
  }

  const titulo = esDuelo
    ? '🕊️ Personalizá esta dedicatoria y tarjeta serena al instante'
    : '✨ Personalizá tu tarjeta y dedicatoria al instante';
  const desc = esDuelo
    ? 'Ajustá nombre, firma, posdata, ícono sereno y formato: el texto, WhatsApp, Instagram, la copia y la tarjeta PNG sobria se actualizan en vivo.'
    : 'Ajustá nombre, firma, posdata, ícono, tipografía y formato (cuadrada o Story Instagram): el texto, WhatsApp, Instagram, la copia y el PNG se actualizan en vivo.';
  const phNombre = esDuelo ? 'Ej.: Mamá, Abuelo José, Laura' : 'Ej.: Laura, Mamá, Juampi';
  const phFirma = esDuelo ? 'Ej.: Tu familia, Tu amiga Sofi' : 'Ej.: Tu hija Sofi, Los chicos';
  const phSub = esDuelo ? 'Ej.: En tu memoria, Con todo respeto' : 'Ej.: Felices 30, Con todo cariño';
  const phPosdata = esDuelo ? 'Ej.: Los acompañamos hoy con todo cariño' : 'Ej.: Nos vemos el sábado para brindar';

  const html =
    `<div class="personalizador-cabecera">` +
    `<h2 class="personalizador-titulo">${titulo}</h2>` +
    `<p class="personalizador-desc">${desc}</p>` +
    `</div>` +
    `<div class="personalizador-controles">` +
    `<div class="pers-campo"><label for="pers-nombre">Nombre o apodo</label>` +
    `<input id="pers-nombre" type="text" maxlength="40" placeholder="${phNombre}" autocomplete="off" /></div>` +
    `<div class="pers-campo"><label for="pers-firma">Tu firma</label>` +
    `<input id="pers-firma" type="text" maxlength="40" placeholder="${phFirma}" autocomplete="off" /></div>` +
    `<div class="pers-campo"><label for="pers-subtitulo">Encabezado o motivo (opcional)</label>` +
    `<input id="pers-subtitulo" type="text" maxlength="45" placeholder="${phSub}" autocomplete="off" /></div>` +
    `<div class="pers-campo"><label for="pers-posdata">Posdata breve P.D. (opcional)</label>` +
    `<input id="pers-posdata" type="text" maxlength="120" placeholder="${phPosdata}" autocomplete="off" /></div>` +
    `<div class="pers-campo pers-campo-temas">` +
    `<span class="pers-etiqueta">Estilo visual de tarjeta (${temas.length} paletas)</span>` +
    `<div class="pers-temas" role="radiogroup" aria-label="Color de la tarjeta visual">${temasBtns}</div></div>` +
    `<div class="pers-campo"><span class="pers-etiqueta">Ícono de la tarjeta</span>` +
    `<div class="pers-opciones-inline" role="radiogroup" aria-label="Ícono decorativo de la tarjeta">${iconosBtns}</div></div>` +
    `<div class="pers-campo"><span class="pers-etiqueta">Tipografía y proporción de descarga</span>` +
    `<div class="pers-opciones-inline">${estiloBtns}</div></div>` +
    `<div class="pers-campo"><label for="pers-foto">Foto propia opcional (100% privada en tu dispositivo)</label>` +
    `<div class="pers-foto-fila"><input id="pers-foto" type="file" accept="image/*" class="pers-foto-input" />` +
    `<button type="button" id="pers-foto-quitar" class="pers-limpiar" hidden>Quitar foto</button></div></div>` +
    `<div class="pers-acciones"><button type="button" id="pers-limpiar" class="pers-limpiar">Restablecer todo</button></div>` +
    `</div><p class="personalizador-estado" id="pers-estado" aria-live="polite"></p>`;

  personalizadorCache.set(esDuelo, html);
  return html;
}

// =========================================================================
// 5. Compartir y OpinionesModeradas HTML builders (cero overhead JSX en 24k+ paginas)
// =========================================================================

export interface OpcionesPin {
  descripcion?: string;
  etiquetas?: string;
  media?: string;
}

export function construirEtiquetasPin(
  hub: any,
  tonoLabel = '',
  canalLabel = ''
): string {
  const lista: string[] = [];
  const vistas = new Set<string>();
  const agregar = (val?: string) => {
    const limpio = String(val || '').replace(/\s+/g, ' ').trim();
    if (!limpio) return;
    const key = limpio.toLowerCase();
    if (vistas.has(key)) return;
    vistas.add(key);
    lista.push(limpio);
  };
  const nombre = hub ? nombreHub(hub) : '';
  const slugHub = String(hub?.slug || '').toLowerCase();
  const esDuelo =
    hub?.grupo === 'duelo_recuerdos' ||
    /fallecid|hasta-el-cielo|condolencias|pesame|consuelo|luctuoso|tristes|nostalgia|extranas/.test(slugHub);
  agregar(nombre);
  if (hub?.destinatario && hub.destinatario !== 'general') {
    agregar(
      esDuelo
        ? `Mensajes de ${hub.destinatario}`
        : `Tarjetas de cumpleaños ${hub.destinatario}`
    );
  }
  agregar(tonoLabel);
  agregar(canalLabel);
  agregar(esDuelo ? 'Tarjetas de condolencias' : 'Tarjetas para compartir');
  agregar(esDuelo ? 'Palabras de consuelo' : 'Frases de cumpleaños');
  return lista.slice(0, 6).join(', ');
}

export function renderCompartirHtml(
  texto: string,
  url: string,
  tituloCard = '',
  cuerpoCard = '',
  emojiCard = '🎂',
  mostrarDescarga = false,
  pinOpts?: OpcionesPin
): string {
  const txtEsc = escHtml(texto);
  const titEsc = escHtml(tituloCard);
  const bodyEsc = escHtml(cuerpoCard);
  const emojiEsc = escHtml(emojiCard);
  const urlEsc = escHtml(url);
  const pinDesc = String(pinOpts?.descripcion || texto || cuerpoCard).trim();
  const pinTags = String(pinOpts?.etiquetas || 'Tarjetas para compartir, Frases de cumpleaños').trim();
  const pinMedia = String(pinOpts?.media || SITIO + '/og-paracumpleanos.png').trim();
  const pinDescEsc = escHtml(pinDesc);
  const pinTagsEsc = escHtml(pinTags);
  const pinMediaEsc = escHtml(pinMedia);
  const waHref = 'https://wa.me/?text=' + encodeURIComponent(texto);
  const fbHref = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  const descHtml = mostrarDescarga
    ? `<button class="btn btn-descargar" type="button" data-title="${titEsc}" data-body="${bodyEsc}" data-emoji="${emojiEsc}">Descargar tarjeta</button>` +
      `<button class="btn btn-imprimir" type="button">Imprimir postal</button>`
    : '';
  return (
    `<div class="acciones">` +
    `<a class="btn btn-wa" data-red="whatsapp" href="${waHref}" target="_blank" rel="noopener noreferrer nofollow">WhatsApp</a>` +
    `<button class="btn btn-ig" type="button" data-red="instagram" data-ig-title="${titEsc}" data-ig-body="${bodyEsc}" data-ig-emoji="${emojiEsc}" data-ig-text="${txtEsc}" data-ig-url="${urlEsc}">Instagram</button>` +
    `<button class="btn btn-pin" type="button" data-red="pinterest" data-pin-title="${titEsc}" data-pin-body="${bodyEsc}" data-pin-emoji="${emojiEsc}" data-pin-text="${txtEsc}" data-pin-desc="${pinDescEsc}" data-pin-tags="${pinTagsEsc}" data-pin-url="${urlEsc}" data-pin-media="${pinMediaEsc}">Pinterest</button>` +
    `<a class="btn btn-fb" data-red="facebook" href="${fbHref}" target="_blank" rel="noopener noreferrer nofollow">Facebook</a>` +
    `<button class="btn btn-copiar" type="button" data-red="copiar" data-text="${txtEsc}">Copiar</button>` +
    descHtml +
    `</div><p class="acciones-stats" data-share-resumen hidden aria-live="polite"></p>`
  );
}

export function renderOpinionesModeradasHtml(
  idPagina: string,
  tituloPagina: string,
  rutaPagina: string,
  tipoLabel = 'contenido'
): string {
  const uid = escHtml(String(idPagina || 'pagina').replace(/[^a-z0-9_-]/gi, '-'));
  const idEsc = escHtml(idPagina);
  const titEsc = escHtml(tituloPagina);
  const rutaEsc = escHtml(rutaPagina);
  const tipoEsc = escHtml(tipoLabel);
  return (
    `<section class="opiniones-moderadas" aria-labelledby="op-tit-${uid}" data-opiniones-root="${idEsc}" data-op-titulo="${titEsc}" data-op-ruta="${rutaEsc}">` +
    `<div class="opiniones-head"><div><h2 id="op-tit-${uid}">¿Te sirvió este ${tipoEsc}? Contanos o sugerí una frase</h2></div>` +
    `<div class="opiniones-votos" role="group" aria-label="Valorar utilidad de esta página">` +
    `<button type="button" class="btn-leer-mas op-btn-util" data-op-voto="util" aria-pressed="false">👍 Me resultó útil</button>` +
    `<button type="button" class="btn-leer-mas op-btn-abrir-form" aria-expanded="false" aria-controls="op-form-wrap-${uid}">✍️ Dejar opinión o sugerencia</button>` +
    `</div></div>` +
    `<p class="opiniones-estado" aria-live="polite" hidden></p>` +
    `<p class="opiniones-nota-moderacion">Tus comentarios y sugerencias se revisan antes de publicarse para cuidar el respeto en la comunidad.</p>` +
    `<div id="op-form-wrap-${uid}" class="opiniones-form-wrap" hidden><form class="opiniones-form" novalidate>` +
    `<div class="opiniones-form-grid">` +
    `<div class="form-fila"><label for="op-nombre-${uid}">Tu nombre o apodo</label>` +
    `<input id="op-nombre-${uid}" class="op-input-nombre" type="text" maxlength="70" placeholder="Ej.: Lucía" required /></div>` +
    `<div class="form-fila"><label for="op-tipo-${uid}">Motivo</label>` +
    `<select id="op-tipo-${uid}" class="op-select-tipo">` +
    `<option value="Opinión sobre el texto">Opinión sobre el texto</option>` +
    `<option value="Sugerencia de nueva frase">Sugerencia de nueva frase</option>` +
    `<option value="Corrección o detalle">Corrección o detalle</option>` +
    `</select></div></div>` +
    `<div class="form-fila"><label for="op-texto-${uid}">Tu comentario o sugerencia</label>` +
    `<textarea id="op-texto-${uid}" class="op-input-texto" rows="3" maxlength="900" placeholder="Contanos si te sirvió o qué frase te gustaría sumar..." required></textarea></div>` +
    `<div class="opiniones-form-acciones"><button type="submit" class="btn btn-copiar">Enviar comentario</button>` +
    `<a class="opiniones-contacto-link" href="/contacto/">Ir a contacto →</a></div>` +
    `<div class="contacto-resultado op-form-resultado" aria-live="polite" hidden></div>` +
    `</form></div></section>`
  );
}

export function renderParrafosSimpleHtml(parrafos: string[]): string {
  let out = '';
  for (let i = 0; i < parrafos.length; i++) {
    out += `<p>${escHtml(parrafos[i])}</p>`;
  }
  return out;
}

export function renderListaLiHtml(items: string[]): string {
  let out = '';
  for (let i = 0; i < items.length; i++) {
    out += `<li>${escHtml(items[i])}</li>`;
  }
  return out;
}

export function renderRelacionadasLiHtml(lista: Array<{ slug: string; titulo: string }>): string {
  let out = '';
  for (let i = 0; i < lista.length; i++) {
    const m = lista[i];
    out += `<li><a href="/${escHtml(m.slug)}/">${escHtml(m.titulo)}</a></li>`;
  }
  return out;
}

export function renderJsonLdHtml(jsonld: any[]): string {
  let out = '';
  for (let i = 0; i < jsonld.length; i++) {
    out += `<script type="application/ld+json">${JSON.stringify(jsonld[i])}</script>`;
  }
  return out;
}

const NAV_LINKS = [
  ['/calendario', '/calendario/', 'Calendario'],
  ['/hitos-historicos', '/hitos-historicos/', 'Hitos históricos'],
  ['/condolencias', '/condolencias/', 'Condolencias'],
  ['/herramientas', '/herramientas/', 'Herramientas'],
  ['/horoscopo', '/horoscopo/', 'Horóscopo'],
  ['/tarot-egipcio', '/tarot-egipcio/', 'Tarot Egipcio'],
  ['/guias', '/guias/', 'Guías']
] as const;

const NAV_DEFAULT_HTML = NAV_LINKS.map(([, href, label]) => `<a href="${href}">${label}</a>`).join('');

export function renderNavLinksHtml(pathname: string): string {
  for (let i = 0; i < NAV_LINKS.length; i++) {
    if (pathname.startsWith(NAV_LINKS[i][0])) {
      let out = '';
      for (let j = 0; j < NAV_LINKS.length; j++) {
        const [, href, label] = NAV_LINKS[j];
        out += j === i ? `<a href="${href}" aria-current="page">${label}</a>` : `<a href="${href}">${label}</a>`;
      }
      return out;
    }
  }
  return NAV_DEFAULT_HTML;
}

export function renderContextoCosmicoInnerHtml(explMsg: any): string {
  return (
    `<p class="contexto-frase-kicker">${escHtml(explMsg.enfoqueLabel)}</p>` +
    `<h2 id="contexto-frase-titulo">${escHtml(explMsg.titulo)}</h2>` +
    renderParrafosSimpleHtml(explMsg.parrafos) +
    `<div class="contexto-claves-grid">` +
    `<div class="contexto-clave-item"><span class="contexto-clave-etiqueta">Cuándo funciona mejor</span><p>${escHtml(explMsg.cuandoUsar)}</p></div>` +
    `<div class="contexto-clave-item"><span class="contexto-clave-etiqueta">Cómo hacerla tuya</span><p>${escHtml(explMsg.detallePersonalizar)}</p></div>` +
    `</div>`
  );
}

export function renderFollowPinterestHtml(
  texto = '¿Te gustó esta tarjeta? Seguinos en Pinterest para ver nuevas dedicatorias cada semana.'
): string {
  return (
    `<aside class="pc-pin-follow-bar" aria-label="Seguir a Para Cumpleaños en Pinterest">` +
    `<span class="pc-pin-follow-texto">${escHtml(texto)}</span>` +
    `<a href="https://www.pinterest.com/paracumpleanos/" data-pin-do="buttonFollow" target="_blank" rel="noopener noreferrer">Para&nbsp;Cumpleaños</a>` +
    `</aside>`
  );
}

export function renderMensajeDetalleInnerHtml(
  registro: any,
  hub: any,
  parrafosMsgHtml: string,
  textoEnviar: string,
  explMsg?: any
): string {
  const slugEsc = escHtml(registro.slug);
  const titEsc = escHtml(registro.titulo);
  const origTxtEsc = escHtml(registro.texto);
  const urlMsg = SITIO + '/' + registro.slug + '/';
  const clasif = clasificarMensaje(registro, hub);
  const pinDescripcion =
    explMsg && Array.isArray(explMsg.parrafos) && explMsg.parrafos.length
      ? explMsg.parrafos.join('\n\n')
      : registro.texto;
  const pinEtiquetas = construirEtiquetasPin(hub, clasif.tonoLabel, clasif.canalLabel);
  const compartirHtml = renderCompartirHtml(
    textoEnviar,
    urlMsg,
    registro.titulo,
    registro.texto,
    hub.emoji,
    true,
    {
      descripcion: pinDescripcion,
      etiquetas: pinEtiquetas,
      media: SITIO + '/og-paracumpleanos.png'
    }
  );
  return (
    `<div id="mensaje-cuerpo" class="mensaje" data-slug="${slugEsc}" data-orig-texto="${origTxtEsc}" data-orig-titulo="${titEsc}">${parrafosMsgHtml}</div>` +
    `<div class="tarjeta-visual" role="img" aria-label="Tarjeta lista para compartir: ${titEsc}">` +
    `<div class="tarjeta-visual-emoji">${escHtml(hub.emoji)}</div>` +
    `<p class="tarjeta-visual-subtitulo" hidden></p>` +
    `<div class="tarjeta-visual-foto-wrap" hidden><img class="tarjeta-visual-foto" alt="Foto personalizada para la tarjeta" /></div>` +
    `<div class="tarjeta-visual-extracto">${parrafosMsgHtml}</div>` +
    `<p class="tarjeta-visual-marca">paracumpleanos.com</p></div>` +
    compartirHtml +
    renderFollowPinterestHtml()
  );
}

export function renderMensajePostDetalleHtml(
  guiaMsg: any,
  explMsg: any,
  relacionadas: any[]
): string {
  const esMotiv = guiaMsg.perfil === 'motivaciones';
  const esDuelo = guiaMsg.perfil === 'duelo';
  const avisoDueloHtml = esDuelo
    ? `<aside class="aviso-editorial-nota" role="note"><strong>Acompañamiento respetuoso:</strong> estas líneas buscan acercar palabras serenas en momentos de pérdida y no sustituyen orientación psicológica o terapéutica profesional.</aside>`
    : '';
  const faqHtml = explMsg
    ? `<details class="faq-item faq-item--mensaje" open><summary>${escHtml(explMsg.faqMensaje.pregunta)}</summary><p>${escHtml(explMsg.faqMensaje.respuesta)}</p></details>`
    : '';
  return (
    avisoDueloHtml +
    `<blockquote class="cita-editorial">${escHtml(guiaMsg.citaDestacada)}</blockquote>` +
    `<section class="consejo-mensaje" aria-labelledby="consejo-adaptar-titulo">` +
    `<h2 id="consejo-adaptar-titulo">${esMotiv ? 'Cómo aplicar esta idea en tu día' : 'Personalizá este mensaje antes de enviarlo'}</h2>` +
    `<div class="comparacion-concreta">` +
    `<div class="comp-item comp-evitar"><span class="comp-etiqueta">${esMotiv ? 'Frase general' : 'Saludo breve'}</span><p>«${escHtml(guiaMsg.ejemploGenerico)}»</p></div>` +
    `<div class="comp-item comp-mejor"><span class="comp-etiqueta">${esMotiv ? 'Paso práctico para hoy' : 'Con tu toque personal'}</span><p>«${escHtml(guiaMsg.ejemploConcreto)}»</p></div>` +
    `</div>` +
    `<p class="consejo-horario"><strong>Momento ideal para enviarlo:</strong> ${escHtml(guiaMsg.mejorHorario)}</p>` +
    `<p class="posdata-sugerida">${escHtml(guiaMsg.posdataSugerida)}</p>` +
    `<ol class="lista-editorial lista-numerada">${renderListaLiHtml(guiaMsg.pasos)}</ol>` +
    faqHtml +
    `<p class="ver-tambien">Guía relacionada: <a href="/guias/${escHtml(guiaMsg.guia.slug)}/">${escHtml(guiaMsg.guia.titulo)} →</a></p>` +
    `<p class="fechas-meta">Revisado bajo nuestro <a href="/sobre-nosotros/#criterio-editorial">criterio editorial</a> · <a href="/contacto/">Sugerir corrección</a></p>` +
    `</section>` +
    `<section class="relacionadas"><h2>Otras dedicatorias únicas de ${escHtml(guiaMsg.destinatarioNombre)}</h2><ul>${renderRelacionadasLiHtml(relacionadas)}</ul></section>`
  );
}



