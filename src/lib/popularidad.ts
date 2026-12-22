// Ranking de popularidad de guias y pool mixto popular para la portada.
// Combina pesos editoriales reales (clics Bing + consultas IA) con visitas/acciones locales del navegador.

import { clasificarMensaje, type SegmentoTono } from './editorial.ts';
import type { GuiaEditorial } from '../data/guias-tipos.ts';
import type { crearCatalogo } from './catalogo.ts';

export const BASE_POPULARIDAD_GUIAS: Record<string, number> = {
  'navidad-y-nochebuena-frases-mensajes-y-como-felicitar-sin-cadenas': 210,
  'fin-de-ano-y-comienzo-de-ano-nuevo-frases-balance-y-brindis-reales': 202,
  'dia-de-la-virgen-y-arbolito-de-navidad-8-de-diciembre-mensajes-y-significado': 194,
  'dia-de-reyes-6-de-enero-mensajes-notitas-para-chicos-y-tradiciones': 188,
  'banderines-de-cumpleanos-para-imprimir-medidas-y-plantillas': 185,
  'invitaciones-y-postales-de-cumpleanos-para-imprimir-y-editar': 170,
  'tematicas-de-cumpleanos-ideas-originales-para-fiestas': 162,
  'como-escribir-una-carta-de-cumpleanos-que-emocione': 155,
  'como-escribir-condolencias-y-palabras-de-pesame-respetuosas': 148,
  'como-felicitar-por-whatsapp-sin-sonar-automatico': 142,
  'como-personalizar-tarjetas-y-dedicatorias-whatsapp': 136,
  'cumpleanos-de-15-anos-dedicatorias-y-reglas-del-festejo': 130,
  'que-regalar-segun-la-edad-guia-practica': 125,
  'como-celebrar-meses-de-novios-y-aniversarios-sin-caer-en-cliches': 122,
  'ideas-para-cumpleanos-de-18-anos-regalos-y-dedicatorias': 118,
  'como-escribir-una-carta-de-cumpleanos-a-tu-pareja': 114,
  'como-celebrar-cumpleanos-de-50-anos-homenajes-y-palabras': 110,
  'frases-de-cumpleanos-graciosas-sin-incomodar': 106,
  'como-felicitar-en-el-trabajo-jefe-companeros-clientes': 102,
  'que-decir-en-un-cumpleanos-cuando-falta-un-ser-querido': 98,
  'mensajes-de-cumpleanos-en-ingles-y-espanol-bilingues': 95,
  'feliz-cumpleanos-en-otros-idiomas-ingles-italiano-frances-y-portugues': 94,
  'como-agradecer-los-mensajes-de-cumpleanos-por-whatsapp-y-redes': 93,
  'como-escribir-frases-motivacionales-diarias-que-inspiren': 92,
  'que-regalar-y-como-decorar-un-cumpleanos-con-presupuesto-inteligente': 91,
  'canciones-de-cumpleanos-las-mananitas-feliz-cumpleanos-y-tradiciones': 90,
  'cumpleanos-solo-o-en-momentos-dificiles-ideas-para-pasar-el-dia-con-calma': 89
};

export const BASE_POPULARIDAD_CATEGORIAS: Record<string, number> = {
  'mensajes-de-feliz-navidad': 205,
  'feliz-cumpleanos-amiga': 200,
  'frases-de-fin-de-ano': 198,
  'feliz-cumpleanos-mama': 195,
  'feliz-dia-de-la-virgen': 192,
  'feliz-cumpleanos-papa': 190,
  'frases-para-el-arbolito-de-navidad': 188,
  'frases-para-un-hijo-que-esta-lejos': 187,
  'feliz-cumpleanos-para-mi-esposo': 186,
  'carta-para-mi-hermana-menor-que-la-haga-llorar': 185,
  'frases-comienzo-de-ano-nuevo': 184,
  'feliz-cumpleanos-para-un-yerno': 183,
  'feliz-cumpleanos-para-mi-esposa': 182,
  'feliz-15-anos-hijo': 181,
  'feliz-dia-de-reyes': 180,
  'feliz-cumpleanos-mi-amor': 179,
  'feliz-cumpleanos-hermana': 178,
  'feliz-cumpleanos-gemelas': 176,
  'feliz-cumpleanos-papa-de-tu-hija': 175,
  'feliz-cumpleanos-para-un-hermano': 174,
  'feliz-cumpleanos-para-doctora': 173,
  'feliz-cumpleanos-sobrina-dios-te-bendiga': 172,
  'feliz-cumpleanos-para-el-padre-de-mi-hija': 171,
  'banderines-de-cumpleanos-para-imprimir': 170,
  'feliz-cumpleanos-amigo-especial': 169,
  'condolencias': 168,
  'feliz-cumpleanos-para-mi-madrina-querida': 167,
  'frases-para-felicitar-a-un-nieto': 166,
  'mas-de-10-anos-de-novios': 165,
  'feliz-cumpleanos-gemelas-hermosas': 164,
  'feliz-cumpleanos-hijo-en-otro-pais': 163,
  'feliz-cumpleanos-hija': 162,
  'feliz-cumpleanos-hijo': 158,
  'frases-tristes-para-recordar-momentos': 155,
  'feliz-aniversario-mi-amor': 152,
  'feliz-cumpleanos-gracioso': 149,
  'feliz-cumpleanos-cristiano': 146,
  'cartas-para-mi-madre': 144,
  'feliz-cumpleanos-a-distancia': 142,
  'invitaciones-de-cumpleanos-para-editar-e-imprimir': 140,
  'feliz-cumpleanos-jefe': 138,
  'motivaciones': 136,
  'feliz-1-ano-de-novios': 134,
  'felices-6-meses-de-novios': 132,
  'condolencias-por-fallecimiento-de-madre': 131,
  'frases-de-nostalgia-y-recuerdos': 130,
  'feliz-cumpleanos-15-anos': 128,
  'feliz-cumpleanos-50-anos': 126,
  'feliz-cumpleanos-abuela': 124,
  'feliz-cumpleanos-novia': 122,
  'feliz-cumpleanos-novio': 120,
  'feliz-cumpleanos-para-mi': 118,
  'feliz-dia-del-amigo': 116,
  'feliz-san-valentin': 114,
  'mensajes-cuando-extranas-a-alguien': 112,
  'decoracion-y-regalos-de-cumpleanos': 111,
  'carta-para-mi-hija': 110,
  'canciones-y-mananitas-de-cumpleanos': 109,
  'frases-para-invitacion-de-cumpleanos': 108,
  'oracion-de-cumpleanos-cristiana': 107,
  'poemas-para-mi-mama': 106,
  'feliz-cumpleanos-en-italiano': 105,
  'feliz-cumpleanos-atrasado': 104,
  'agradecimiento-por-saludos-cumpleanos': 103,
  'cumpleanos-en-la-oficina-y-equipo': 102,
  'aniversario-luctuoso-recuerdos-serenos': 101,
  'feliz-cumpleanos-a-mi-mismo-frases': 196,
  'vintage-feliz-cumpleanos-prima': 177,
  'feliz-cumpleanos-prima': 166,
  'feliz-no-cumpleanos': 161,
  'dedicatorias-con-mariachi-y-las-mananitas': 160,
  'como-se-escribe-feliz-cumpleanos-en-ingles': 159,
  'feliz-cumpleanos-primo-querido': 157,
  'feliz-cumpleanos-en-coreano': 154,
  'frases-de-cumpleanos-para-memes': 153,
  'cumpleanos-feliz-para-adultos': 151,
  'feliz-cumpleanos-letras-bonitas-y-cursivas': 150
};

export interface GuiaRankeada extends GuiaEditorial {
  scorePopularidad: number;
}

export function rankearGuiasPorPopularidad(
  guias: GuiaEditorial[],
  visitasLocales: Record<string, number> = {}
): GuiaRankeada[] {
  return guias
    .map((g, idx) => {
      const base = BASE_POPULARIDAD_GUIAS[g.slug] ?? Math.max(40, 88 - idx);
      const visitas = Math.max(0, Number(visitasLocales[g.slug] || 0));
      return {
        ...g,
        scorePopularidad: base + visitas * 25
      };
    })
    .sort((a, b) => {
      if (b.scorePopularidad !== a.scorePopularidad) {
        return b.scorePopularidad - a.scorePopularidad;
      }
      return b.fechaActualizacion.localeCompare(a.fechaActualizacion);
    });
}

export interface ItemPopularMixto {
  mensaje: any;
  hub: any;
  scoreBase: number;
  segmentos: SegmentoTono[];
  claseTono: string;
  tonoLabel: string;
  canalLabel: string;
  palabras: number;
}

export function seleccionarPoolPopularMixto(
  catalogo: ReturnType<typeof crearCatalogo>,
  limite: number = 32
): ItemPopularMixto[] {
  const slugsOrdenados = Object.keys(BASE_POPULARIDAD_CATEGORIAS).sort(
    (a, b) => (BASE_POPULARIDAD_CATEGORIAS[b] || 0) - (BASE_POPULARIDAD_CATEGORIAS[a] || 0)
  );

  const items: ItemPopularMixto[] = [];
  const slugsUsados = new Set<string>();

  for (const slugHub of slugsOrdenados) {
    if (items.length >= limite) break;
    const hub = catalogo.hubsPorSlug.get(slugHub);
    if (!hub) continue;
    const lista = catalogo.mensajesDe(slugHub);
    if (!lista.length) continue;
    // Tomamos la publicacion mas reciente de cada categoria popular
    const m = lista[0];
    if (!m || slugsUsados.has(m.slug)) continue;
    slugsUsados.add(m.slug);
    const clasif = clasificarMensaje(m, hub);
    items.push({
      mensaje: m,
      hub,
      scoreBase: BASE_POPULARIDAD_CATEGORIAS[slugHub] || 100,
      segmentos: clasif.segmentos,
      claseTono: clasif.claseTono,
      tonoLabel: clasif.tonoLabel,
      canalLabel: clasif.canalLabel,
      palabras: clasif.palabras
    });
  }

  return items;
}
