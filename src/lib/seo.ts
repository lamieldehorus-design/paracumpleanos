export const URL_SITIO = 'https://paracumpleanos.com';
export const MARCA_SITIO = 'ParaCumpleanos';
export const OG_IMAGE_URL = `${URL_SITIO}/og-paracumpleanos.png`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const LOGO_IMAGE_URL = `${URL_SITIO}/logopc.png`;
export const LOGO_IMAGE_WIDTH = 422;
export const LOGO_IMAGE_HEIGHT = 142;

const PREP_FINAL_RE =
  /(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])(de|del|en|con|a|al|para|por|sin|y|o|e|el|la|los|las|un|una|tu|su)$/i;

export function normalizarUrlCanonica(pathname: string, sitio: string = URL_SITIO): string {
  const baseSitio = String(sitio || URL_SITIO).replace(/\/+$/, '');
  const sinQuery = String(pathname || '/').split(/[?#]/)[0] || '/';
  let limpia = ('/' + sinQuery).replace(/\/+/g, '/');
  if (!limpia.endsWith('/') && !/\.[a-z0-9]{2,5}$/i.test(limpia)) {
    limpia += '/';
  }
  return baseSitio + limpia;
}

function recortarEnLimitePalabra(texto: string, max: number): string {
  let corte = texto.slice(0, max).replace(/\s+\S*$/, '').trim();
  if (!corte) {
    corte = texto.slice(0, max).trim();
  }
  while (corte && PREP_FINAL_RE.test(corte)) {
    const siguiente = corte.replace(PREP_FINAL_RE, '').trim();
    if (!siguiente || siguiente.length < 18) break;
    corte = siguiente;
  }
  return corte.replace(/[,:;\-·—\s]+$/, '').trim();
}

export function formatearTituloSeo(
  tituloBase: string,
  marca: string = MARCA_SITIO,
  maxConMarca: number = 60,
  maxAbsoluto: number = 64
): string {
  const limpio = String(tituloBase || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!limpio) return marca;

  const escMarca = marca.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const sufijoMarcaRe = new RegExp(`\\s*(?:-|—|·|\\|)\\s*${escMarca}$`, 'i');
  const tieneMarca = sufijoMarcaRe.test(limpio);

  if (tieneMarca) {
    if (limpio.length <= maxAbsoluto) return limpio;
    const sinMarca = limpio.replace(sufijoMarcaRe, '').trim();
    if (sinMarca.length <= maxAbsoluto) return sinMarca;
    return recortarEnLimitePalabra(sinMarca, maxAbsoluto);
  }

  const conMarca = `${limpio} - ${marca}`;
  if (conMarca.length <= maxConMarca) {
    return conMarca;
  }
  if (limpio.length <= maxAbsoluto) {
    return limpio;
  }
  return recortarEnLimitePalabra(limpio, maxAbsoluto);
}

const CTX_STOPWORDS = new Set([
  'para', 'de', 'del', 'en', 'el', 'la', 'los', 'las', 'mi', 'tu', 'su', 'por', 'con', 'un', 'una', 'y', 'o'
]);

function normalizarParaTituloMatch(s: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tituloYaIncluyeContexto(tituloBase: string, contexto: string): boolean {
  const normTit = normalizarParaTituloMatch(tituloBase);
  const normCtx = normalizarParaTituloMatch(contexto);
  if (!normCtx) return true;
  if (normTit.includes(normCtx)) return true;

  const tokensCtx = normCtx.split(' ').filter((w) => w && !CTX_STOPWORDS.has(w) && w !== 'cumpleanos');
  if (!tokensCtx.length) {
    return /\bcumple(anos)?\b/.test(normTit);
  }
  const palabrasTit = new Set(normTit.split(' '));
  return tokensCtx.every((tok) => palabrasTit.has(tok));
}

export function contextoPublicacionDesdeHub(hub?: {
  slug?: string;
  grupo?: string;
  destinatario?: string;
}): string {
  if (!hub) return 'Cumpleaños';
  const slug = String(hub.slug || '').toLowerCase();
  const grupo = String(hub.grupo || '').toLowerCase();
  const destRaw = String(hub.destinatario || '').trim();
  const dest = destRaw.toLowerCase();

  if (slug === 'banderines-de-cumpleanos-para-imprimir') return 'Banderines para imprimir';
  if (slug === 'motivaciones') return 'Motivación diaria';

  if (grupo === 'meses' || /^cumpleanos-en-/.test(slug)) {
    const mes = slug.replace(/^cumpleanos-en-/, '');
    if (mes) return `Cumpleaños en ${mes}`;
  }

  if (grupo === 'fechas_especiales') {
    if (slug.includes('arbolito')) return 'Arbolito de Navidad';
    if (slug.includes('navidad')) return 'Navidad';
    if (slug.includes('nochebuena')) return 'Nochebuena';
    if (slug.includes('fin-de-ano')) return 'Fin de año';
    if (slug.includes('comienzo-de-ano') || slug.includes('ano-nuevo')) return 'Año Nuevo';
    if (slug.includes('virgen')) return '8 de diciembre';
    if (slug.includes('reyes')) return 'Día de Reyes';
    if (slug.includes('san-valentin')) return 'San Valentín';
    if (slug.includes('pascuas')) return 'Pascuas';
    if (slug.includes('madre')) return 'Día de la Madre';
    if (slug.includes('padre')) return 'Día del Padre';
    if (slug.includes('del-amigo')) return 'Día del Amigo';
    if (slug.includes('abuelos')) return 'Día de los Abuelos';
    if (slug.includes('del-nino')) return 'Día del Niño';
    if (slug.includes('mujer')) return 'Día de la Mujer';
    if (slug.includes('trabajador')) return 'Día del Trabajador';
    if (slug.includes('primavera')) return 'Día de la Primavera';
    if (slug.includes('halloween')) return 'Halloween';
  }

  if (grupo === 'duelo_recuerdos' || /fallecid|hasta-el-cielo|condolencias|pesame|consuelo|luctuoso|nostalgia|tristes|extranas/.test(slug)) {
    if (/condolencias|pesame|duelo/.test(slug)) return 'Condolencias';
    if (/luctuoso/.test(slug)) return 'Aniversario luctuoso';
    if (/madre|mama/.test(slug)) return 'Mamá en el cielo';
    if (/padre|papa/.test(slug)) return 'Papá en el cielo';
    if (/hermana/.test(slug)) return 'Hermana en el cielo';
    if (/nostalgia|tristes|extranas/.test(slug)) return 'Recuerdo y nostalgia';
    return 'En el cielo';
  }

  if (grupo === 'aniversarios' || /^(?!.*luctuoso).*(meses-de-novios|ano-de-novios|anos-de-novios|bodas-de-|aniversario)/.test(slug)) {
    const mMeses = slug.match(/(\d+)-meses-de-novios/);
    if (mMeses) return `${mMeses[1]} meses de novios`;
    if (slug.includes('primer-mes-de-novios')) return '1 mes de novios';
    const mAnos = slug.match(/(\d+)-anos-de-novios/);
    if (mAnos) return `${mAnos[1]} años de novios`;
    if (slug.includes('bodas-de-plata')) return 'Bodas de Plata';
    if (slug.includes('bodas-de-oro')) return 'Bodas de Oro';
    return 'Aniversario';
  }

  if (slug.includes('-en-ingles')) return 'En inglés';
  if (slug.includes('-en-italiano')) return 'En italiano';
  if (slug.includes('-en-portugues')) return 'En portugués';
  if (slug.includes('-en-frances')) return 'En francés';

  const mEdad = slug.match(/(?:^|-)(\d+)-anos(?:-|$)/);
  if (mEdad && (!dest || dest === 'general')) {
    return `Cumpleaños ${mEdad[1]} años`;
  }
  if (slug.includes('quince') || dest === 'quinceañera') return 'Para quinceañera';
  if (dest === 'para mí') return 'Mi cumpleaños';
  if (dest === 'amor') return 'Para mi amor';

  const genericos = new Set(['', 'general', 'corto', 'divertido', 'formal', 'whatsapp', 'facebook', 'cristianos', 'poemas', 'cartas', 'felicitaciones', 'bilingüe']);
  if (genericos.has(dest)) {
    if (grupo === 'cartas' || slug.startsWith('carta')) return 'Carta de cumpleaños';
    if (slug.includes('poema') || slug.includes('poesia')) return 'Poema de cumpleaños';
    if (grupo === 'cristiano' || slug.includes('cristian')) return 'Cumpleaños cristiano';
    return 'Cumpleaños';
  }

  if (grupo === 'cartas' || slug.startsWith('carta')) {
    return `Carta para ${destRaw}`;
  }
  return `Para ${destRaw}`;
}

export function formatearTituloPublicacionSeo(
  tituloBase: string,
  contexto?: string,
  marca: string = MARCA_SITIO,
  maxConMarca: number = 60,
  maxAbsoluto: number = 64
): string {
  const limpio = String(tituloBase || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!limpio) return marca;

  const ctxLimpio = String(contexto || '')
    .replace(/\s+/g, ' ')
    .trim();

  if (ctxLimpio && !tituloYaIncluyeContexto(limpio, ctxLimpio)) {
    const conContexto = `${limpio} · ${ctxLimpio}`;
    if (conContexto.length <= maxAbsoluto) {
      return formatearTituloSeo(conContexto, marca, maxConMarca, maxAbsoluto);
    }
  }

  return formatearTituloSeo(limpio, marca, maxConMarca, maxAbsoluto);
}

export function formatearMetaSeo(
  texto: string,
  sufijo: string = '',
  min: number = 120,
  max: number = 158
): string {
  const plano = String(texto || '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const sufijoLimpio = String(sufijo || '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!plano) {
    return sufijoLimpio.length <= max ? sufijoLimpio : recortarConPuntos(sufijoLimpio, max);
  }

  let candidato = plano;
  if (candidato.length < min && sufijoLimpio) {
    const sep = /[.!?…]$/.test(candidato) ? ' ' : '. ';
    const combinado = `${candidato}${sep}${sufijoLimpio}`;
    if (combinado.length <= max) {
      return combinado;
    }
    candidato = combinado;
  }

  if (candidato.length <= max) {
    return candidato;
  }

  // Preferir cerrar en una oracion completa natural entre (min - 30) y max para evitar cortes con "..."
  const rangoMin = Math.max(85, min - 30);
  const ventana = candidato.slice(0, max + 1);
  let mejorFin = -1;
  const finOracionRe = /[.!?](?=\s|$)/g;
  let match: RegExpExecArray | null;
  while ((match = finOracionRe.exec(ventana)) !== null) {
    const pos = match.index + 1;
    if (pos >= rangoMin && pos <= max) {
      mejorFin = pos;
    }
  }
  if (mejorFin !== -1) {
    return candidato.slice(0, mejorFin).trim();
  }

  return recortarConPuntos(candidato, max);
}

function recortarConPuntos(texto: string, max: number): string {
  const cuerpo = recortarEnLimitePalabra(texto, max - 1).replace(/[.…]+$/, '').trim();
  return `${cuerpo}…`;
}

export function enriquecerJsonLdGoogle(jsonld: any[]): any[] {
  if (!Array.isArray(jsonld)) return [];
  return jsonld.map((nodo) => {
    if (!nodo || typeof nodo !== 'object') return nodo;
    const tipo = nodo['@type'];
    const esArticulo =
      tipo === 'Article' ||
      tipo === 'NewsArticle' ||
      tipo === 'BlogPosting' ||
      (Array.isArray(tipo) && tipo.includes('Article'));
    if (esArticulo) {
      const pubActual = nodo.publisher && typeof nodo.publisher === 'object' ? nodo.publisher : {};
      const logoActual = pubActual.logo && typeof pubActual.logo === 'object' ? pubActual.logo : null;
      const imageActual = nodo.image;
      return {
        ...nodo,
        image: imageActual || {
          '@type': 'ImageObject',
          url: OG_IMAGE_URL,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT
        },
        author: nodo.author || {
          '@type': 'Organization',
          name: MARCA_SITIO,
          url: `${URL_SITIO}/sobre-nosotros/`
        },
        publisher: {
          '@type': 'Organization',
          name: MARCA_SITIO,
          url: `${URL_SITIO}/`,
          ...pubActual,
          logo: logoActual
            ? {
                '@type': 'ImageObject',
                width: LOGO_IMAGE_WIDTH,
                height: LOGO_IMAGE_HEIGHT,
                ...logoActual
              }
            : {
                '@type': 'ImageObject',
                url: LOGO_IMAGE_URL,
                width: LOGO_IMAGE_WIDTH,
                height: LOGO_IMAGE_HEIGHT
              }
        }
      };
    }

    if (tipo === 'Organization') {
      const logoOrg =
        typeof nodo.logo === 'string'
          ? {
              '@type': 'ImageObject',
              url: nodo.logo,
              width: LOGO_IMAGE_WIDTH,
              height: LOGO_IMAGE_HEIGHT
            }
          : nodo.logo || {
              '@type': 'ImageObject',
              url: LOGO_IMAGE_URL,
              width: LOGO_IMAGE_WIDTH,
              height: LOGO_IMAGE_HEIGHT
            };
      return {
        ...nodo,
        logo: logoOrg
      };
    }

    return nodo;
  });
}
