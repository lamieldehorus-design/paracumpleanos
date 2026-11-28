export interface RedireccionLegada {
  slugOrigen: string;
  destinoSlug: string;
  titulo: string;
  alternativoSlug?: string;
  alternativoTexto?: string;
}

export const REDIRECCIONES_POSTS: RedireccionLegada[] = [
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-papa',
    destinoSlug: 'feliz-cumpleanos-papa',
    titulo: 'Frases y felicitaciones de cumpleaños para mi papá',
    alternativoSlug: 'cumpleanos-para-un-papa',
    alternativoTexto: 'Ver también mensajes para un papá'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-abuelos',
    destinoSlug: 'feliz-cumpleanos-abuelo',
    titulo: 'Frases de cumpleaños para abuelos: abuelo y abuela',
    alternativoSlug: 'feliz-cumpleanos-abuela',
    alternativoTexto: 'Ir a frases de cumpleaños para mi abuela'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-hijo',
    destinoSlug: 'feliz-cumpleanos-hijo',
    titulo: 'Frases de cumpleaños para mi hijo'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-mama',
    destinoSlug: 'feliz-cumpleanos-mama',
    titulo: 'Frases de cumpleaños para mi mamá'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-hija',
    destinoSlug: 'feliz-cumpleanos-hija',
    titulo: 'Frases de cumpleaños para mi hija'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-una-amiga',
    destinoSlug: 'feliz-cumpleanos-amiga',
    titulo: 'Frases de cumpleaños para una amiga'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-amiga',
    destinoSlug: 'feliz-cumpleanos-amiga',
    titulo: 'Frases de cumpleaños para mi amiga'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-un-amigo',
    destinoSlug: 'feliz-cumpleanos-amigo',
    titulo: 'Frases de cumpleaños para un amigo'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-hermana',
    destinoSlug: 'feliz-cumpleanos-hermana',
    titulo: 'Frases de cumpleaños para mi hermana'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-hermano',
    destinoSlug: 'feliz-cumpleanos-para-un-hermano',
    titulo: 'Frases de cumpleaños para mi hermano'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-novia',
    destinoSlug: 'feliz-cumpleanos-novia',
    titulo: 'Frases de cumpleaños para mi novia'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-novio',
    destinoSlug: 'feliz-cumpleanos-novio',
    titulo: 'Frases de cumpleaños para mi novio'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-esposa',
    destinoSlug: 'feliz-cumpleanos-para-mi-esposa',
    titulo: 'Frases de cumpleaños para mi esposa'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-esposo',
    destinoSlug: 'feliz-cumpleanos-para-mi-esposo',
    titulo: 'Frases de cumpleaños para mi esposo'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-tia',
    destinoSlug: 'feliz-cumpleanos-para-una-tia',
    titulo: 'Frases de cumpleaños para mi tía'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-tio',
    destinoSlug: 'feliz-cumpleanos-para-mi-tio',
    titulo: 'Frases de cumpleaños para mi tío'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-prima',
    destinoSlug: 'feliz-cumpleanos-prima',
    titulo: 'Frases de cumpleaños para mi prima'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-primo',
    destinoSlug: 'feliz-cumpleanos-primo',
    titulo: 'Frases de cumpleaños para mi primo'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-un-primo',
    destinoSlug: 'feliz-cumpleanos-primo',
    titulo: 'Frases de cumpleaños para un primo',
    alternativoSlug: 'frases-para-un-primo',
    alternativoTexto: 'Ver frases breves para un primo'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-sobrina',
    destinoSlug: 'feliz-cumpleanos-para-una-sobrina',
    titulo: 'Frases de cumpleaños para mi sobrina'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-sobrino',
    destinoSlug: 'feliz-cumpleanos-para-un-sobrino',
    titulo: 'Frases de cumpleaños para mi sobrino'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-abuela',
    destinoSlug: 'feliz-cumpleanos-abuela',
    titulo: 'Frases de cumpleaños para mi abuela'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-abuelo',
    destinoSlug: 'feliz-cumpleanos-abuelo',
    titulo: 'Frases de cumpleaños para mi abuelo'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-jefe',
    destinoSlug: 'feliz-cumpleanos-jefe',
    titulo: 'Frases de cumpleaños para mi jefe'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-amor',
    destinoSlug: 'feliz-cumpleanos-mi-amor',
    titulo: 'Frases de cumpleaños para mi amor'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-cristianas',
    destinoSlug: 'feliz-cumpleanos-cristiano',
    titulo: 'Frases de cumpleaños cristianas'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-cortas',
    destinoSlug: 'frases-cortas-las-mas-bonitas',
    titulo: 'Frases cortas de cumpleaños'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-graciosas',
    destinoSlug: 'feliz-cumpleanos-gracioso',
    titulo: 'Frases graciosas de cumpleaños'
  },
  {
    slugOrigen: '30-plantillas-de-invitaciones-para-cumpleanos',
    destinoSlug: 'invitaciones-de-cumpleanos-para-editar-e-imprimir',
    titulo: 'Plantillas e invitaciones de cumpleaños para editar e imprimir',
    alternativoSlug: 'frases-para-invitacion-de-cumpleanos',
    alternativoTexto: 'Ver también frases para tarjetas de invitación'
  },
  {
    slugOrigen: '100-frases-de-cumpleanos-que-emocionan',
    destinoSlug: 'mensajes-de-cumpleanos-emotivos',
    titulo: 'Frases y mensajes de cumpleaños que emocionan',
    alternativoSlug: 'feliz-cumpleanos-hija',
    alternativoTexto: 'Ver dedicatorias emotivas para hija'
  },
  {
    slugOrigen: 'outfits-para-cumpleanos-2026',
    destinoSlug: 'frases-y-cumpleanos-para-mujeres',
    titulo: 'Ideas y dedicatorias para celebrar cumpleaños de mujeres',
    alternativoSlug: 'feliz-cumpleanos-amiga',
    alternativoTexto: 'Ver felicitaciones para amiga'
  },
  {
    slugOrigen: 'zenitsu-cumpleanos',
    destinoSlug: 'felicitaciones-de-cumpleanos-divertidas',
    titulo: 'Felicitaciones divertidas y temáticas de cumpleaños',
    alternativoSlug: 'banderines-de-cumpleanos-para-imprimir',
    alternativoTexto: 'Crear banderines temáticos para imprimir'
  },
  {
    slugOrigen: 'feliz-cumpleanos-querida-hija',
    destinoSlug: 'feliz-cumpleanos-hija',
    titulo: 'Feliz cumpleaños querida hija',
    alternativoSlug: 'carta-para-mi-hija',
    alternativoTexto: 'Ver cartas largas para mi hija'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-hermanos',
    destinoSlug: 'feliz-cumpleanos-para-un-hermano',
    titulo: 'Frases de cumpleaños para hermanos',
    alternativoSlug: 'feliz-cumpleanos-hermana',
    alternativoTexto: 'Ver dedicatorias para hermana'
  },
  {
    slugOrigen: 'como-organizar-un-cumpleanos-en-7-dias',
    destinoSlug: 'banderines-de-cumpleanos-para-imprimir',
    titulo: 'Cómo organizar y decorar un cumpleaños paso a paso',
    alternativoSlug: 'invitaciones-de-cumpleanos-para-editar-e-imprimir',
    alternativoTexto: 'Ver invitaciones listas para editar'
  },
  {
    slugOrigen: '20-ideas-de-tematicas-para-cumpleanos-que-nadie-mas-tiene',
    destinoSlug: 'banderines-de-cumpleanos-para-imprimir',
    titulo: 'Ideas de temáticas y decoración original para cumpleaños',
    alternativoSlug: 'invitaciones-de-cumpleanos-para-editar-e-imprimir',
    alternativoTexto: 'Ver invitaciones temáticas para imprimir'
  },
  {
    slugOrigen: '10-ideas-para-cumpleanos-inolvidables',
    destinoSlug: 'feliz-cumpleanos-amiga',
    titulo: 'Ideas y dedicatorias para un cumpleaños inolvidable',
    alternativoSlug: 'banderines-de-cumpleanos-para-imprimir',
    alternativoTexto: 'Diseñar guirnalda de cumpleaños A4'
  }
];

export const REDIRECCIONES_RAIZ_LEGADAS: RedireccionLegada[] = [
  {
    slugOrigen: 'mensajes-de-cumpleanos-para-un-primo',
    destinoSlug: 'feliz-cumpleanos-primo',
    titulo: 'Mensajes de cumpleaños para un primo',
    alternativoSlug: 'frases-para-un-primo',
    alternativoTexto: 'Ver también frases cortas para un primo'
  },
  {
    slugOrigen: 'mensajes-de-cumpleanos-para-papa',
    destinoSlug: 'feliz-cumpleanos-papa',
    titulo: 'Mensajes de cumpleaños para papá',
    alternativoSlug: 'cumpleanos-para-un-papa',
    alternativoTexto: 'Ver también dedicatorias para un papá'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-abuelos',
    destinoSlug: 'feliz-cumpleanos-abuelo',
    titulo: 'Frases de cumpleaños para abuelos',
    alternativoSlug: 'feliz-cumpleanos-abuela',
    alternativoTexto: 'Ir a frases de cumpleaños para mi abuela'
  },
  {
    slugOrigen: 'felices-20-anos-para-mi',
    destinoSlug: 'feliz-cumpleanos-20-anos',
    titulo: 'Felices 20 años para mí y mensajes de 20 años',
    alternativoSlug: 'feliz-cumpleanos-para-mi',
    alternativoTexto: 'Ver mensajes de auto-felicitación para mí'
  },
  {
    slugOrigen: 'dedicatoria-para-mi-hija-de-5-anos',
    destinoSlug: 'frases-para-mi-hija-de-5-anos',
    titulo: 'Dedicatoria para mi hija de 5 años',
    alternativoSlug: 'feliz-cumpleanos-hija',
    alternativoTexto: 'Ver todas las dedicatorias para mi hija'
  }
];

export const REDIRECCIONES_PUBLICACIONES: RedireccionLegada[] = [
  {
    slugOrigen: 'mensajes-de-cumpleanos-para-alguien-que-esta-lejos',
    destinoSlug: 'feliz-cumpleanos-a-distancia',
    titulo: 'Mensajes de cumpleaños para alguien que está lejos',
    alternativoSlug: 'frases-para-alguien-especial-que-esta-lejos',
    alternativoTexto: 'Ver frases para alguien especial que está lejos'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-alguien-que-esta-lejos',
    destinoSlug: 'frases-para-alguien-especial-que-esta-lejos',
    titulo: 'Frases de cumpleaños para alguien que está lejos',
    alternativoSlug: 'feliz-cumpleanos-a-distancia',
    alternativoTexto: 'Ver todos los saludos de cumpleaños a la distancia'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-esposa',
    destinoSlug: 'feliz-cumpleanos-para-mi-esposa',
    titulo: 'Frases de cumpleaños para mi esposa',
    alternativoSlug: 'frases-para-mi-esposa',
    alternativoTexto: 'Ver frases románticas para mi esposa'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-esposo',
    destinoSlug: 'feliz-cumpleanos-para-mi-esposo',
    titulo: 'Frases de cumpleaños para mi esposo',
    alternativoSlug: 'frases-para-mi-esposo',
    alternativoTexto: 'Ver frases cortas para mi esposo'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-mama',
    destinoSlug: 'feliz-cumpleanos-mama',
    titulo: 'Frases de cumpleaños para mi mamá',
    alternativoSlug: 'feliz-cumpleanos-mama-texto-largo',
    alternativoTexto: 'Ver cartas y textos largos para mamá'
  },
  {
    slugOrigen: 'frases-de-cumpleanos-para-mi-papa',
    destinoSlug: 'feliz-cumpleanos-papa',
    titulo: 'Frases de cumpleaños para mi papá',
    alternativoSlug: 'cumpleanos-para-un-papa',
    alternativoTexto: 'Ver saludos para un padre'
  }
];

const STOPWORDS_SLUG = new Set([
  'posts', 'post', 'publicaciones', 'publicacion', 'frases', 'mensajes', 'mensaje', 'frase', 'dedicatorias', 'dedicatoria',
  'cumpleanos', 'cumple', 'feliz', 'felices', 'para', 'de', 'del', 'la', 'el', 'los', 'las',
  'un', 'una', 'mi', 'tu', 'su', 'que', 'con', 'por', 'en', 'y', 'a', 'al', 'esta'
]);

function normTokens(texto: string): string[] {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !STOPWORDS_SLUG.has(t));
}

export function sugerirHubParaRutaLegada(
  ruta: string,
  hubsDisponibles: { slug: string; keyword?: string; destinatario?: string }[]
): string | null {
  const limpio = String(ruta || '')
    .toLowerCase()
    .replace(/^https?:\/\/[^/]+/, '')
    .replace(/^\/+|\/+$/g, '')
    .replace(/\.(html?|php)$/i, '');

  if (!limpio) return null;

  const sinPrefijo = limpio.replace(/^(posts|publicaciones)\//, '');
  if (limpio.startsWith('publicaciones/')) {
    for (const r of REDIRECCIONES_PUBLICACIONES) {
      if (r.slugOrigen === sinPrefijo) return r.destinoSlug;
    }
  }
  for (const r of REDIRECCIONES_POSTS) {
    if (r.slugOrigen === sinPrefijo) return r.destinoSlug;
  }
  for (const r of REDIRECCIONES_PUBLICACIONES) {
    if (r.slugOrigen === sinPrefijo) return r.destinoSlug;
  }
  for (const r of REDIRECCIONES_RAIZ_LEGADAS) {
    if (r.slugOrigen === sinPrefijo) return r.destinoSlug;
  }

  const tokens = normTokens(sinPrefijo);
  if (!tokens.length) return null;

  let mejorSlug: string | null = null;
  let mejorPuntaje = 0;

  for (const hub of hubsDisponibles) {
    const hubTokens = new Set(normTokens(`${hub.slug} ${hub.keyword || ''} ${hub.destinatario || ''}`));
    let aciertos = 0;
    for (const t of tokens) {
      if (hubTokens.has(t)) aciertos += 2;
      else if (t === 'abuelos' && (hubTokens.has('abuelo') || hubTokens.has('abuela'))) aciertos += 2;
      else if (t === 'lejos' && hubTokens.has('distancia')) aciertos += 2;
    }
    if (aciertos > mejorPuntaje) {
      mejorPuntaje = aciertos;
      mejorSlug = hub.slug;
    }
  }

  return mejorPuntaje >= 2 ? mejorSlug : null;
}
