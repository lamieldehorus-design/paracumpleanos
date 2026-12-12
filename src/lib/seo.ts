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
