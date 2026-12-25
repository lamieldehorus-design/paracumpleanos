import fs from 'node:fs';
import path from 'node:path';
import {
  contenido,
  POR_PAGINA,
  SITIO,
  MARCA,
  mensajesDe,
  hubDe,
  relacionadasDe,
  metaDe,
  nombreHub,
  migasLd,
  esMensajeIndexable,
  hubs
} from './contenido.ts';
import {
  clasificarMensaje,
  guiaAdaptacionMensaje,
  explicacionCosmicaMensaje,
  guiaRelacionadaParaHub,
  editorialPaginaHub
} from './editorial.ts';
import {
  TOTAL_CATEGORIAS,
  TOTAL_PAISES,
  TOTAL_GUIAS,
  TOTAL_MENSAJES_FMT,
  escHtml,
  formatearParrafosHtml,
  obtenerSidebarHtml,
  obtenerHermanasHtml,
  obtenerDatosFiltrosJson,
  obtenerFiltrosToolbarHtml,
  obtenerPersonalizadorInnerHtml,
  construirEtiquetasPin,
  renderCompartirHtml,
  renderFollowPinterestHtml,
  renderOpinionesModeradasHtml,
  renderJsonLdHtml,
  renderNavLinksHtml,
  renderContextoCosmicoInnerHtml,
  renderMensajeDetalleInnerHtml,
  renderMensajePostDetalleHtml
} from './layout-cache.ts';
import {
  normalizarUrlCanonica,
  formatearTituloSeo,
  formatearTituloPublicacionSeo,
  contextoPublicacionDesdeHub,
  formatearMetaSeo,
  enriquecerJsonLdGoogle,
  OG_IMAGE_URL,
  OG_IMAGE_WIDTH,
  OG_IMAGE_HEIGHT
} from './seo.ts';

const HEAD_ICONS_FONTS_CONSENT_GTM =
  `<meta name="yandex-verification" content="3c0fa054dfa66068" />` +
  `<meta name="google-adsense-account" content="ca-pub-7756135514831267" />` +
  `<meta name="business-profile-verification" content="y9JWQm1F05qaBsfuqxyjTAy17bi9zDw8GzH2za13PSM" />` +
  `<meta name="p:domain_verify" content="70d0bdb183fd17d90ab42812b2861676" />` +
  `<link rel="icon" href="/favicon.ico" sizes="any" />` +
  `<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />` +
  `<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />` +
  `<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />` +
  `<link rel="manifest" href="/site.webmanifest" />` +
  `<meta name="theme-color" content="#9f1239" />` +
  `<link rel="alternate" type="application/rss+xml" title="ParaCumpleanos RSS" href="https://paracumpleanos.com/rss.xml" />` +
  `<link rel="preconnect" href="https://fonts.googleapis.com" />` +
  `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />` +
  `<link rel="preconnect" href="https://pagead2.googlesyndication.com" crossorigin />` +
  `<link rel="preconnect" href="https://www.statcounter.com" crossorigin />` +
  `<link rel="preconnect" href="https://c.statcounter.com" crossorigin />` +
  `<link rel="preconnect" href="https://www.googletagmanager.com" crossorigin />` +
  `<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;1,9..144,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />` +
  `<script>` +
  `window.dataLayer = window.dataLayer || [];` +
  `function gtag() { window.dataLayer.push(arguments); }` +
  `window.gtag = gtag;` +
  `gtag('consent', 'default', {` +
  `ad_storage: 'denied',ad_user_data: 'denied',ad_personalization: 'denied',analytics_storage: 'denied',functionality_storage: 'granted',security_storage: 'granted',` +
  `region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH'],` +
  `wait_for_update: 500});` +
  `gtag('consent', 'default', {ad_storage: 'granted',ad_user_data: 'granted',ad_personalization: 'granted',analytics_storage: 'granted',functionality_storage: 'granted',security_storage: 'granted'});` +
  `gtag('set', 'ads_data_redaction', true);` +
  `try{var pcConsentRaw=localStorage.getItem('pc_consentimiento_v1');if(pcConsentRaw){var pcConsentSaved=JSON.parse(pcConsentRaw);var pubEstado=pcConsentSaved&&pcConsentSaved.publicidad?'granted':'denied';var anaEstado=pcConsentSaved&&pcConsentSaved.analitica?'granted':'denied';gtag('consent','update',{ad_storage:pubEstado,ad_user_data:pubEstado,ad_personalization:pubEstado,analytics_storage:anaEstado,functionality_storage:'granted',security_storage:'granted'});}}catch(_){}` +
  `</script>` +
  `<script>window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});gtag('js',new Date());</script>` +
  `<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-NKFBN6X5"></script>` +
  `<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-WKC77GT5"></script>` +
  `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7756135514831267" crossorigin="anonymous"></script>`;

const BODY_TOP_ANTES_NAV =
  `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-NKFBN6X5" height="0" width="0" style="display:none;visibility:hidden"></iframe><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-WKC77GT5" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>` +
  `<script type="text/javascript">` +
  `var sc_project=13334162;var sc_invisible=1;var sc_security="3e891d7b";` +
  `var sc_download_type="7z|aac|avi|csv|doc|docx|exe|flv|gif|gz|ics|jpeg|jpg|mov|mp3|mp4|mpeg|mpg|pdf|png|ppt|pptx|rar|tar|torrent|txt|wma|wmv|xls|xlsx|xml|zip";` +
  `(function(){if(window.__pcScInicializado)return;window.__pcScInicializado=true;window.__pcScFallbackEnviado=false;` +
  `function scYaRegistro(){return !!(window._statcounter&&window._statcounter._security_codes&&window._statcounter._security_codes[13334162]);}` +
  `window.__pcScEnviarFallback=function(){if(window.__pcScFallbackEnviado||scYaRegistro())return;window.__pcScFallbackEnviado=true;var pixelUrl='https://c.statcounter.com/13334162/0/3e891d7b/1/';try{if(typeof fetch==='function'){fetch(pixelUrl,{mode:'no-cors',keepalive:true,credentials:'omit',referrerPolicy:'no-referrer-when-downgrade'}).catch(function(){});return;}}catch(_){}try{var img=new Image();img.referrerPolicy='no-referrer-when-downgrade';img.src=pixelUrl;}catch(_){}};` +
  `window.addEventListener('pagehide',function(){window.__pcScEnviarFallback();});` +
  `document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')window.__pcScEnviarFallback();});})();` +
  `</script>` +
  `<script type="text/javascript" src="https://www.statcounter.com/counter/counter.js" async onerror="window.__pcScEnviarFallback && window.__pcScEnviarFallback()"></script>` +
  `<noscript><div class="statcounter"><a title="Web Analytics Made Easy - Statcounter" href="https://statcounter.com/" target="_blank" rel="noopener noreferrer nofollow"><img class="statcounter" src="https://c.statcounter.com/13334162/0/3e891d7b/1/" alt="Web Analytics Made Easy - Statcounter" width="1" height="1" referrerpolicy="no-referrer-when-downgrade" /></a></div></noscript>` +
  `<header class="cabecera"><div class="cabecera-inner">` +
  `<a href="/" class="logo" aria-label="ParaCumpleanos — Inicio">` +
  `<img src="/logopc.png" alt="ParaCumpleanos" class="logo-img" width="143" height="48" decoding="async" fetchpriority="high" onerror="this.style.display='none';var f=this.nextElementSibling;if(f)f.style.display='inline-flex';" />` +
  `<span class="logo-fallback" style="display:none">ParaCumpleanos 🎂</span></a>` +
  `<div class="cabecera-acciones-movil"><button type="button" id="nav-mobile-btn" class="nav-mobile-btn" aria-expanded="false" aria-controls="nav-principal-menu">Menú <span aria-hidden="true">▾</span></button>` +
  `<a class="nav-cta" href="/categorias/">${TOTAL_CATEGORIAS} categorías</a></div>` +
  `<nav id="nav-principal-menu" class="nav-principal" aria-label="Navegación principal">` +
  renderNavLinksHtml('/__pc_default__/');

const BODY_TOP_DESPUES_NAV =
  `<div class="nav-dropdown" id="nav-dropdown-secciones">` +
  `<button type="button" id="nav-explorar-btn" class="nav-dropdown-btn" aria-expanded="false" aria-controls="nav-explorar-menu">Secciones <span aria-hidden="true">▾</span></button>` +
  `<div id="nav-explorar-menu" class="nav-dropdown-menu" hidden>` +
  `<a href="/categorias/#destinatarios">🎂 Destinatarios principales</a>` +
  `<a href="/categorias/#cartas">✉️ Cartas de cumpleaños</a>` +
  `<a href="/categorias/#edades">🎈 Edades e hitos</a>` +
  `<a href="/mas-de-10-anos-de-novios/">💑 Aniversarios personalizables</a>` +
  `<a href="/categorias/#meses">📅 Cumpleaños por mes</a>` +
  `<a href="/enero/">🗓️ Enero</a>` +
  `<a href="/diciembre/">🗓️ Diciembre</a>` +
  `<a href="/cumpleanos-de-famosos/">🌟 Cumpleaños de famosos</a>` +
  `<a href="/categorias/#fechas_especiales">🎉 Fechas especiales</a>` +
  `<a href="/motivaciones/">✨ Motivaciones diarias</a>` +
  `<a href="/sobre-nosotros/">ℹ️ Sobre nosotros</a>` +
  `<a href="/contacto/">✉️ Contacto y sugerencias</a>` +
  `</div></div></nav></div></header>`;

const BODY_FOOTER_TAIL =
  `<footer class="pie">` +
  `<div class="pie-marca"><a href="/" class="pie-logo" aria-label="ParaCumpleanos — Volver al inicio">` +
  `<img src="/logopc.png" alt="ParaCumpleanos" class="pie-logo-img" width="131" height="44" loading="lazy" decoding="async" onerror="this.style.display='none';var f=this.nextElementSibling;if(f)f.style.display='inline-flex';" />` +
  `<span class="logo-fallback" style="display:none">ParaCumpleanos 🎂</span></a></div>` +
  `<div class="pie-pinterest-follow"><span class="pie-pinterest-label">Seguinos en Pinterest:</span>` +
  `<a href="https://www.pinterest.com/paracumpleanos/" data-pin-do="buttonFollow" target="_blank" rel="noopener noreferrer">Para&nbsp;Cumpleaños</a></div>` +
  `<p>ParaCumpleanos — ${TOTAL_CATEGORIAS} colecciones, ${TOTAL_PAISES} hitos históricos mundiales, ${TOTAL_GUIAS} guías prácticas y ${TOTAL_MENSAJES_FMT} textos originales en español · Contacto directo: <a href="mailto:lamieldehorus@gmail.com">lamieldehorus@gmail.com</a></p>` +
  `<div class="pie-gsc-strip" aria-label="Colecciones más buscadas"><p class="pie-gsc-titulo">Colecciones más buscadas:</p><div class="pie-gsc-links">` +
  `<a href="/feliz-cumpleanos-prima-dios-te-bendiga/">Prima, Dios te bendiga</a>` +
  `<a href="/feliz-cumpleanos-sobrina-dios-te-bendiga/">Sobrina, Dios te bendiga</a>` +
  `<a href="/cartas-para-mi-papa-que-lo-haga-llorar/">Papá (cartas para llorar)</a>` +
  `<a href="/feliz-cumpleanos-papa/">Frases para papá</a>` +
  `<a href="/frases-para-un-hijo-que-esta-lejos/">Hijo que está lejos</a>` +
  `<a href="/feliz-cumpleanos-para-mi-esposa/">Feliz cumpleaños esposa</a>` +
  `<a href="/feliz-cumpleanos-para-mi-esposo/">Feliz cumpleaños esposo</a>` +
  `<a href="/feliz-cumpleanos-amigo-dios-te-bendiga/">Amigo, Dios te bendiga</a>` +
  `<a href="/feliz-cumpleanos-amiga-dios-te-bendiga/">Amiga, Dios te bendiga</a>` +
  `<a href="/palabras-de-agradecimiento-a-dios-por-mi-cumpleanos/">Agradecimiento a Dios</a>` +
  `<a href="/carta-para-mi-hermana-menor-que-la-haga-llorar/">Carta hermana menor</a>` +
  `<a href="/feliz-cumpleanos-abuelo/">Feliz cumpleaños abuelo</a>` +
  `</div></div>` +
  `<nav aria-label="Páginas institucionales">` +
  `<a href="/">Inicio</a><a href="/calendario/">Calendario sin año</a><a href="/hitos-historicos/">Hitos históricos</a>` +
  `<a href="/condolencias/">Condolencias</a><a href="/herramientas/">Herramientas</a><a href="/horoscopo/">Horóscopo</a>` +
  `<a href="/tarot-egipcio/">Tarot Egipcio</a><a href="/categorias/#meses">Meses</a><a href="/categorias/#fechas_especiales">Fechas especiales</a>` +
  `<a href="/categorias/">Categorías</a><a href="/motivaciones/">Motivaciones</a><a href="/guias/">Guías</a>` +
  `<a href="/sobre-nosotros/">Sobre nosotros</a><a href="/contacto/">Contacto</a><a href="/privacidad/">Privacidad</a>` +
  `<a href="/terminos-de-uso/">Términos de uso</a>` +
  `<button type="button" class="pie-link-btn" data-abrir-cmp>Preferencias de cookies</button>` +
  `</nav></footer>` +
  `<button type="button" id="pc-favoritas-barra" class="pc-favoritas-barra" aria-label="Abrir dedicatorias guardadas y más compartidos" hidden>` +
  `<span aria-hidden="true">♥</span><span id="pc-favoritas-barra-label">Guardadas</span>` +
  `<span id="pc-favoritas-count" class="pc-favoritas-count">0</span></button>` +
  `<dialog id="pc-favoritas-dialog" class="pc-favoritas-dialog" aria-labelledby="pc-fav-titulo">` +
  `<div class="pc-fav-head"><div><h2 id="pc-fav-titulo">Tus guardadas y más compartidos</h2>` +
  `<p class="pc-fav-sub">Compará tus dedicatorias favoritas y revisá tus compartidos por red (WhatsApp, Instagram, Facebook y Copiar).</p></div>` +
  `<button type="button" id="pc-fav-cerrar" class="pc-fav-cerrar" aria-label="Cerrar guardadas y estadísticas">×</button></div>` +
  `<div class="pc-fav-tabs" role="tablist" aria-label="Secciones de tu actividad">` +
  `<button type="button" role="tab" id="pc-tab-favs" class="pc-fav-tab activo" aria-selected="true" aria-controls="pc-panel-favs">♥ Guardadas (<span id="pc-tab-favs-count">0</span>)</button>` +
  `<button type="button" role="tab" id="pc-tab-comp" class="pc-fav-tab" aria-selected="false" aria-controls="pc-panel-comp">📊 Más compartidos (<span id="pc-tab-comp-count">0</span>)</button></div>` +
  `<div class="pc-aviso-local pc-aviso-local--modal" role="note"><strong>Aviso importante:</strong> tus dedicatorias guardadas se almacenan solo en este navegador. Si borrás cookies o datos del sitio, limpiás el navegador o usás modo incógnito, tus guardadas se perderán (usá <em>Copiar respaldo</em>). Las estadísticas e historial de compartidos son públicos para todo visitante en <a href="/compartidos-historial.json" target="_blank" rel="noopener noreferrer nofollow"><code>/compartidos-historial.json</code></a>.</div>` +
  `<div id="pc-panel-favs" class="pc-fav-panel" role="tabpanel" aria-labelledby="pc-tab-favs"><div id="pc-fav-lista" class="pc-fav-lista"></div></div>` +
  `<div id="pc-panel-comp" class="pc-fav-panel" role="tabpanel" aria-labelledby="pc-tab-comp" hidden>` +
  `<div class="pc-comp-modal-resumen" id="pc-modal-comp-redes"></div><div id="pc-modal-comp-lista" class="pc-fav-lista"></div>` +
  `<div class="pc-modal-hist-wrap"><p class="pc-modal-hist-titulo">Historial reciente de cada compartido</p><ol id="pc-modal-comp-historial" class="comp-historial-lista"></ol></div></div>` +
  `<div class="pc-fav-pie"><div class="pc-fav-pie-izq">` +
  `<button type="button" id="pc-fav-respaldo" class="btn-leer-mas">Copiar respaldo</button>` +
  `<button type="button" id="pc-fav-vaciar" class="btn-leer-mas">Vaciar lista</button>` +
  `<a href="/compartidos-historial.json" target="_blank" rel="noopener noreferrer nofollow" id="pc-modal-comp-archivo" class="btn-leer-mas comp-archivo-link" hidden>Ver archivo (.json)</a>` +
  `<button type="button" id="pc-modal-comp-descargar" class="btn-leer-mas" hidden>Descargar (.json)</button></div>` +
  `<button type="button" id="pc-fav-listo" class="btn btn-copiar">Seguir explorando</button></div></dialog>` +
  `<aside id="pc-cmp-banner" class="pc-cmp-banner" role="region" aria-label="Aviso de privacidad y cookies RGPD" hidden>` +
  `<div class="pc-cmp-banner-inner"><div class="pc-cmp-texto"><p class="pc-cmp-titulo">Tu privacidad en ParaCumpleanos (RGPD)</p>` +
  `<p class="pc-cmp-desc">Usamos almacenamiento esencial para el funcionamiento del sitio y, solo si lo autorizás, cookies de analítica (Google Tag Manager) y publicidad (Google AdSense) para mantener gratis el catálogo. <a href="/privacidad/">Ver política de privacidad</a>.</p></div>` +
  `<div class="pc-cmp-acciones"><button type="button" id="pc-cmp-rechazar" class="pc-cmp-btn pc-cmp-btn--sec">Rechazar opcionales</button>` +
  `<button type="button" id="pc-cmp-configurar" class="pc-cmp-btn pc-cmp-btn--sec">Configurar</button>` +
  `<button type="button" id="pc-cmp-aceptar" class="pc-cmp-btn pc-cmp-btn--pri">Aceptar todo</button></div></div></aside>` +
  `<dialog id="pc-cmp-dialog" class="pc-cmp-dialog" aria-labelledby="pc-cmp-titulo">` +
  `<div class="pc-fav-head"><div><h2 id="pc-cmp-titulo">Preferencias de privacidad y cookies (RGPD)</h2>` +
  `<p class="pc-fav-sub">Elegí qué categorías querés permitir en este navegador. Tu elección actualiza Google Consent Mode v2 al instante.</p></div>` +
  `<button type="button" id="pc-cmp-cerrar" class="pc-fav-cerrar" aria-label="Cerrar preferencias de privacidad">×</button></div>` +
  `<div class="pc-cmp-cuerpo">` +
  `<label class="pc-cmp-opcion pc-cmp-opcion--fija"><span class="pc-cmp-opcion-info"><strong>Almacenamiento esencial (siempre activo)</strong><span>Necesario para recordar tus dedicatorias guardadas, tu elección de privacidad y el correcto funcionamiento de las herramientas.</span></span><input type="checkbox" checked disabled aria-label="Almacenamiento esencial siempre activo" /></label>` +
  `<label class="pc-cmp-opcion" for="pc-cmp-chk-analitica"><span class="pc-cmp-opcion-info"><strong>Analítica y medición (Google Tag Manager)</strong><span>Nos ayuda a entender qué categorías son más útiles mediante métricas agregadas (<code>analytics_storage</code>).</span></span><input type="checkbox" id="pc-cmp-chk-analitica" /></label>` +
  `<label class="pc-cmp-opcion" for="pc-cmp-chk-publicidad"><span class="pc-cmp-opcion-info"><strong>Publicidad personalizada (Google AdSense)</strong><span>Permite mostrar anuncios relevantes para sostener el acceso gratuito al sitio (<code>ad_storage</code>, <code>ad_user_data</code>, <code>ad_personalization</code>).</span></span><input type="checkbox" id="pc-cmp-chk-publicidad" /></label>` +
  `<p class="pc-cmp-legal-nota">Consultá el detalle completo de cookies, proveedores y contacto en nuestra <a href="/privacidad/">Política de privacidad</a>.</p></div>` +
  `<div class="pc-cmp-modal-pie"><button type="button" id="pc-cmp-modal-rechazar" class="pc-cmp-btn pc-cmp-btn--sec">Solo esenciales</button>` +
  `<button type="button" id="pc-cmp-modal-guardar" class="pc-cmp-btn pc-cmp-btn--sec">Guardar preferencias</button>` +
  `<button type="button" id="pc-cmp-modal-aceptar" class="pc-cmp-btn pc-cmp-btn--pri">Aceptar todo</button></div></dialog>` +
  `<div id="pc-toast" class="pc-toast" role="status" aria-live="polite" hidden></div>` +
  `<script src="/pc-app.js"></script>` +
  `<script type="text/javascript" async defer src="https://assets.pinterest.com/js/pinit.js"></script></body></html>`;

const PERSONALIZADOR_HTML_DUELO =
  `<section class="personalizador" aria-label="Personalizar felicitación en vivo" data-modo="mensaje" data-duelo="1" data-tema-default="elegante">` +
  obtenerPersonalizadorInnerHtml(true) +
  `</section><script src="/pc-personalizador.js"></script>`;

const PERSONALIZADOR_HTML_NORMAL =
  `<section class="personalizador" aria-label="Personalizar felicitación en vivo" data-modo="mensaje" data-duelo="0" data-tema-default="rosa">` +
  obtenerPersonalizadorInnerHtml(false) +
  `</section><script src="/pc-personalizador.js"></script>`;

const POP_SCRIPT_HTML =
  `<script>(function(){var det=document.getElementById('mensaje-cuerpo');if(det){var slug=det.getAttribute('data-slug')||'';if(slug&&window.pcRegistrarPopularidadPub){window.pcRegistrarPopularidadPub(slug,1);}}})();</script>`;

function renderBaseHtml(opts: {
  titulo: string;
  descripcion: string;
  pathname: string;
  jsonld: any[];
  grupoActual: string;
  slugActual: string;
  noindex?: boolean;
  ogType: 'website' | 'article';
  relPrev?: string;
  relNext?: string;
  cssLinksHtml: string;
  mainHtml: string;
}): string {
  const titEsc = escHtml(formatearTituloSeo(opts.titulo));
  const descEsc = escHtml(formatearMetaSeo(opts.descripcion));
  const urlCanonica = normalizarUrlCanonica(opts.pathname);
  const urlEsc = escHtml(urlCanonica);
  const robots = opts.noindex
    ? 'noindex, follow'
    : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';
  const canonicalHtml = opts.noindex ? '' : `<link rel="canonical" href="${urlEsc}" />`;
  const relPrevHtml = opts.relPrev ? `<link rel="prev" href="${escHtml(normalizarUrlCanonica(opts.relPrev))}" />` : '';
  const relNextHtml = opts.relNext ? `<link rel="next" href="${escHtml(normalizarUrlCanonica(opts.relNext))}" />` : '';
  const jsonldFinal = enriquecerJsonLdGoogle(opts.jsonld);

  return (
    `<!doctype html><html lang="es"><head>` +
    `<meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />` +
    `<meta name="robots" content="${robots}" />` +
    `<title>${titEsc}</title><meta name="description" content="${descEsc}" />` +
    canonicalHtml +
    relPrevHtml +
    relNextHtml +
    HEAD_ICONS_FONTS_CONSENT_GTM +
    `<meta property="og:title" content="${titEsc}" /><meta property="og:description" content="${descEsc}" />` +
    `<meta property="og:type" content="${opts.ogType}" /><meta property="og:url" content="${urlEsc}" />` +
    `<meta property="og:image" content="${OG_IMAGE_URL}" />` +
    `<meta property="og:image:width" content="${OG_IMAGE_WIDTH}" /><meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />` +
    `<meta property="og:image:type" content="image/png" /><meta property="og:image:alt" content="${titEsc}" />` +
    `<meta property="og:site_name" content="ParaCumpleanos" /><meta property="og:locale" content="es_AR" />` +
    `<meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="${titEsc}" />` +
    `<meta name="twitter:description" content="${descEsc}" /><meta name="twitter:image" content="${OG_IMAGE_URL}" />` +
    `<meta name="twitter:image:alt" content="${titEsc}" />` +
    renderJsonLdHtml(jsonldFinal) +
    opts.cssLinksHtml +
    `</head><body>` +
    BODY_TOP_ANTES_NAV +
    BODY_TOP_DESPUES_NAV +
    `<div class="contenedor">` +
    `<aside class="sidebar" aria-label="Todas las categorías">${obtenerSidebarHtml(opts.grupoActual, opts.slugActual, true)}</aside>` +
    `<main class="contenido">${opts.mainHtml}</main>` +
    `</div>` +
    BODY_FOOTER_TAIL
  );
}

function renderTarjetaMensajeHtml(m: any, hub: any): string {
  const clasif = clasificarMensaje(m, hub);
  const textoStr = String(m.texto || '');
  const bloques = textoStr.split('\n\n').map((b: string) => b.trim()).filter(Boolean);
  const bloquePrincipal = bloques.find((b: string) => !(b.length < 55 && /[:,]$/.test(b))) || bloques[0] || '';
  const plano = bloquePrincipal.replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const resumen = plano.length <= 130 ? plano : plano.slice(0, 130).replace(/\s+\S*$/, '') + '…';

  const slugEsc = escHtml(m.slug);
  const titEsc = escHtml(m.titulo);
  const origTxtEsc = escHtml(textoStr);
  const resEsc = escHtml(resumen);
  const emojiEsc = escHtml(hub.emoji || '🎂');

  return (
    `<article class="card" data-card-personalizable="1" data-slug="${slugEsc}" data-tono="${escHtml(clasif.claseTono)}" ` +
    `data-segmentos="${escHtml(clasif.segmentos.join(','))}" data-palabras="${clasif.palabras}" ` +
    `data-orig-titulo="${titEsc}" data-orig-texto="${origTxtEsc}" data-orig-resumen="${resEsc}">` +
    `<p class="card-meta"><span>${escHtml(clasif.tonoLabel)}</span><span aria-hidden="true">·</span>` +
    `<span>${escHtml(clasif.canalLabel)}</span><span aria-hidden="true">·</span><span>${clasif.palabras} palabras</span></p>` +
    `<h3><a href="/${slugEsc}/">${titEsc}</a></h3>` +
    `<p class="card-resumen">${resEsc}</p>` +
    `<div class="card-texto-completo" hidden>${formatearParrafosHtml(textoStr)}</div>` +
    `<div class="card-expand-row"><div class="card-expand-izq">` +
    `<button type="button" class="btn-leer-mas" aria-expanded="false" aria-label="Leer completo: ${titEsc}">Leer completo ▾</button>` +
    `<button type="button" class="btn-favorita" aria-pressed="false" data-fav-slug="${slugEsc}" data-fav-titulo="${titEsc}" data-fav-emoji="${emojiEsc}" aria-label="Guardar en favoritas: ${titEsc}">♡ Guardar</button>` +
    `</div><a class="card-cta-tarjeta" href="/${slugEsc}/" aria-label="Abrir tarjeta PNG de: ${titEsc}">Tarjeta PNG / Story →</a></div>` +
    renderCompartirHtml(textoStr, SITIO + '/' + m.slug + '/', m.titulo, textoStr, hub.emoji || '🎂', false, {
      descripcion: textoStr,
      etiquetas: construirEtiquetasPin(hub, clasif.tonoLabel, clasif.canalLabel),
      media: SITIO + '/og-paracumpleanos.png'
    }) +
    `</article>`
  );
}

function renderMensajeEstandar(registro: any, cssLinksHtml: string): string {
  const hub = hubDe(registro);
  const urlHub = SITIO + '/' + hub.slug + '/';
  const totalMensajesHub = mensajesDe(hub.slug).length;
  const relacionadas = relacionadasDe(registro);
  const titulo = formatearTituloPublicacionSeo(registro.titulo, contextoPublicacionDesdeHub(hub), MARCA);
  const guiaMsg = guiaAdaptacionMensaje(registro, hub);
  const explMsg = explicacionCosmicaMensaje(registro, hub);
  const descripcionFinal = formatearMetaSeo(
    registro.texto,
    `${nombreHub(hub)}. Editá nombre, posdata y firma gratis.`,
    120,
    158
  );

  const creado = hub.creado || '2026-11-15';
  const actualizadoBase = hub.actualizado || '2026-11-22';
  const actualizado = actualizadoBase > '2026-12-09' ? actualizadoBase : '2026-12-09';
  const urlMsg = SITIO + '/' + registro.slug + '/';
  const nomHubEsc = escHtml(nombreHub(hub));
  const titMsgEsc = escHtml(registro.titulo);

  const jsonld: any[] = [
    migasLd([
      { name: 'Inicio', url: SITIO + '/' },
      { name: nombreHub(hub), url: urlHub },
      { name: registro.titulo, url: urlMsg }
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: registro.titulo,
      description: descripcionFinal,
      url: urlMsg,
      inLanguage: 'es-AR',
      articleSection: nombreHub(hub),
      wordCount: guiaMsg.clasificacion.palabras,
      datePublished: creado,
      dateModified: actualizado,
      mainEntityOfPage: { '@type': 'WebPage', '@id': urlMsg },
      author: { '@type': 'Organization', name: MARCA, url: SITIO + '/sobre-nosotros/#criterio-editorial' },
      publisher: {
        '@type': 'Organization',
        name: MARCA,
        url: SITIO + '/',
        logo: { '@type': 'ImageObject', url: SITIO + '/logopc.png' }
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: explMsg.faqMensaje.pregunta,
          acceptedAnswer: { '@type': 'Answer', text: explMsg.faqMensaje.respuesta }
        },
        {
          '@type': 'Question',
          name: `¿Cuál es el mejor momento para compartir "${registro.titulo}"?`,
          acceptedAnswer: { '@type': 'Answer', text: guiaMsg.mejorHorario }
        }
      ]
    }
  ];

  const parrafosMsgHtml = formatearParrafosHtml(registro.texto);
  const persHtml = guiaMsg.perfil === 'duelo' ? PERSONALIZADOR_HTML_DUELO : PERSONALIZADOR_HTML_NORMAL;

  const mainHtml =
    `<nav class="migas" aria-label="Migas de pan"><a href="/">Inicio</a> › <a href="/${escHtml(hub.slug)}/">${nomHubEsc}</a><span> › ${titMsgEsc}</span></nav>` +
    `<div><h1>${titMsgEsc}</h1>` +
    `<p class="meta-linea-editorial">` +
    `<a href="/${escHtml(hub.slug)}/">${escHtml(guiaMsg.destinatarioNombre)}</a>` +
    `<span aria-hidden="true">·</span><span>${escHtml(guiaMsg.clasificacion.tonoLabel)}</span>` +
    `<span aria-hidden="true">·</span><span>${escHtml(guiaMsg.clasificacion.canalLabel)}</span>` +
    `<span aria-hidden="true">·</span><span>${guiaMsg.clasificacion.palabras} palabras (${escHtml(guiaMsg.clasificacion.tiempoLectura)})</span>` +
    `</p>` +
    `<section class="contexto-frase-cosmico" aria-labelledby="contexto-frase-titulo">${renderContextoCosmicoInnerHtml(explMsg)}</section>` +
    `<div id="mensaje-detalle-bloque">${renderMensajeDetalleInnerHtml(registro, hub, parrafosMsgHtml, registro.texto, explMsg)}</div>` +
    persHtml +
    renderMensajePostDetalleHtml(guiaMsg, explMsg, relacionadas) +
    renderOpinionesModeradasHtml(`msg:${registro.slug}`, registro.titulo, `/${registro.slug}/`, 'texto') +
    `<p class="ver-tambien">Ver las ${totalMensajesHub} opciones completas en <a href="/${escHtml(hub.slug)}/">${escHtml(hub.titulo)} →</a></p>` +
    obtenerHermanasHtml(hub) +
    `</div>` +
    POP_SCRIPT_HTML;

  return renderBaseHtml({
    titulo,
    descripcion: descripcionFinal,
    pathname: '/' + registro.slug + '/',
    jsonld,
    grupoActual: hub.grupo || 'destinatarios',
    slugActual: hub.slug,
    noindex: !esMensajeIndexable(registro),
    ogType: 'article',
    cssLinksHtml,
    mainHtml
  });
}

function renderPaginaEstandar(hub: any, pagina: number, total: number, cssLinksHtml: string): string {
  const msj = mensajesDe(hub.slug);
  const lote = msj.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const prev = pagina - 1;
  const next = pagina + 1;
  const urlPrev = prev === 1 ? '/' + hub.slug + '/' : '/' + hub.slug + '/' + prev + '/';
  const edPag = editorialPaginaHub(hub, lote, pagina, total);
  const nomHubStr = nombreHub(hub);
  const titulo = formatearTituloSeo(`${nomHubStr} (página ${pagina})`, MARCA);
  const descripcion = formatearMetaSeo(edPag.metaDescripcion);
  const guia = guiaRelacionadaParaHub(hub);
  const urlPagina = SITIO + '/' + hub.slug + '/' + pagina + '/';

  const jsonld = [
    migasLd([
      { name: 'Inicio', url: SITIO + '/' },
      { name: nomHubStr, url: SITIO + '/' + hub.slug + '/' },
      { name: 'Página ' + pagina, url: urlPagina }
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: titulo,
      description: descripcion,
      url: urlPagina,
      inLanguage: 'es-AR',
      isPartOf: { '@type': 'CollectionPage', name: nomHubStr, url: SITIO + '/' + hub.slug + '/' },
      numberOfItems: lote.length
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: titulo,
      numberOfItems: lote.length,
      itemListElement: lote.map((m: any, i: number) => ({
        '@type': 'ListItem',
        position: (pagina - 1) * POR_PAGINA + i + 1,
        name: m.titulo,
        url: SITIO + '/' + m.slug + '/'
      }))
    }
  ];

  const slugHubEsc = escHtml(hub.slug);
  const nomHubEsc = escHtml(nomHubStr);
  let leadHtml = '';
  for (const p of edPag.leadParrafos) leadHtml += `<p class="lead">${escHtml(p)}</p>`;

  const toolbarHtml = obtenerFiltrosToolbarHtml(hub, msj, lote.length);
  const payloadJson = obtenerDatosFiltrosJson(hub, msj).replace(/<\/script/gi, '<\\/script');

  let cardsHtml = '';
  for (const m of lote) cardsHtml += renderTarjetaMensajeHtml(m, hub);

  let pagHtml = `<a href="${escHtml(urlPrev)}">‹ Anterior</a>`;
  for (let p = 1; p <= total; p++) {
    if (p === pagina) {
      pagHtml += `<span class="pag-actual" aria-current="page">${p}</span>`;
    } else {
      const hrefP = p === 1 ? '/' + hub.slug + '/' : '/' + hub.slug + '/' + p + '/';
      pagHtml += `<a class="pag-num" href="${escHtml(hrefP)}">${p}</a>`;
    }
  }
  if (next <= total) pagHtml += `<a href="/${slugHubEsc}/${next}/">Siguiente ›</a>`;

  let guiaParrafosHtml = '';
  for (const p of edPag.guiaParrafos) guiaParrafosHtml += `<p>${escHtml(p)}</p>`;
  let critHtml = '';
  for (const c of edPag.criteriosLote) critHtml += `<li>${escHtml(c)}</li>`;

  const mainHtml =
    `<nav class="migas" aria-label="Migas de pan"><a href="/">Inicio</a> › <a href="/${slugHubEsc}/">${nomHubEsc}</a> › <span>Página ${pagina}</span></nav>` +
    `<h1>${escHtml(hub.h1)} (página ${pagina})</h1>` +
    `<p class="meta-linea-editorial"><span>Página ${pagina} de ${total}</span><span aria-hidden="true">·</span>` +
    `<span>${msj.length} dedicatorias inéditas</span><span aria-hidden="true">·</span>` +
    `<span>Abrí cada texto para personalizar su tarjeta</span></p>` +
    `<div class="lead-bloque">${leadHtml}</div>` +
    renderFollowPinterestHtml('Guardá nuevas tarjetas y frases cada semana: seguinos en Pinterest.') +
    `<section class="filtros-segmentacion-wrap" aria-label="Filtrar todas las publicaciones de esta categoría">${toolbarHtml}</section>` +
    `<script id="pc-cat-mensajes-json" type="application/json">${payloadJson}</script>` +
    `<script src="/pc-filtros.js"></script>` +
    `<div class="grilla" id="grilla-mensajes">${cardsHtml}</div>` +
    `<nav class="paginacion" aria-label="Paginación">${pagHtml}</nav>` +
    `<section class="guia-categoria" aria-labelledby="guia-pag-titulo">` +
    `<h2 id="guia-pag-titulo">${escHtml(edPag.guiaSubtitulo)}</h2>` +
    guiaParrafosHtml +
    `<ul class="lista-editorial">${critHtml}</ul>` +
    `<p class="ver-tambien"><a href="/${slugHubEsc}/">Ver tabla comparativa, preguntas frecuentes y guía completa de ${nomHubEsc} →</a></p>` +
    `<p class="ver-tambien">Lectura complementaria: <a href="/guias/${escHtml(guia.slug)}/">${escHtml(guia.titulo)} →</a></p>` +
    `</section>` +
    obtenerHermanasHtml(hub);

  return renderBaseHtml({
    titulo,
    descripcion,
    pathname: '/' + hub.slug + '/' + pagina + '/',
    jsonld,
    grupoActual: hub.grupo || 'destinatarios',
    slugActual: hub.slug,
    ogType: 'website',
    relPrev: urlPrev,
    relNext: next <= total ? '/' + hub.slug + '/' + next + '/' : undefined,
    cssLinksHtml,
    mainHtml
  });
}

export function renderizarLoteEnWorker(
  distDir: string,
  cssLinksHtml: string,
  workerId: number,
  totalWorkers: number
): { mensajes: number; paginas: number } {
  let mensajes = 0;
  let paginas = 0;

  // 1. Mensajes estandar (!esHub && categoria no especial)
  let msgIdx = 0;
  for (let i = 0; i < contenido.length; i++) {
    const r = contenido[i];
    if (r.tipo === 'hub') continue;
    if (
      r.categoria === 'mas-de-10-anos-de-novios' ||
      r.categoria === 'banderines-de-cumpleanos-para-imprimir'
    ) {
      continue;
    }
    if (msgIdx % totalWorkers === workerId) {
      const outDir = path.join(distDir, r.slug);
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'index.html'), renderMensajeEstandar(r, cssLinksHtml));
      mensajes++;
    }
    msgIdx++;
  }

  // 2. Paginacion estandar (todas excepto mas-de-10-anos-de-novios y banderines)
  let pagIdx = 0;
  for (let i = 0; i < hubs.length; i++) {
    const h = hubs[i];
    if (
      h.slug === 'mas-de-10-anos-de-novios' ||
      h.slug === 'banderines-de-cumpleanos-para-imprimir'
    ) {
      continue;
    }
    const total = Math.ceil(mensajesDe(h.slug).length / POR_PAGINA);
    for (let p = 2; p <= total; p++) {
      if (pagIdx % totalWorkers === workerId) {
        const outDir = path.join(distDir, h.slug, String(p));
        fs.mkdirSync(outDir, { recursive: true });
        fs.writeFileSync(path.join(outDir, 'index.html'), renderPaginaEstandar(h, p, total, cssLinksHtml));
        paginas++;
      }
      pagIdx++;
    }
  }

  return { mensajes, paginas };
}
