import {
  GRUPOS,
  hubs,
  hubsPorGrupo,
  mensajesDe,
  nombreHub,
  SITIO
} from './contenido';
import { TODOS_MENSAJES_ENERO } from '../data/enero-dias';
import { ACTUALIZADO_ENERO } from './enero-dias';
import { TODOS_MENSAJES_DICIEMBRE } from '../data/diciembre-dias';
import { ACTUALIZADO_DICIEMBRE } from './diciembre-dias';

export interface CategoriaBlogInfo {
  id: string;
  slug: string;
  url: string;
  nombre: string;
  emoji: string;
  descripcion: string;
  totalPublicaciones: number;
  totalFrases: number;
  ultimaFecha: string;
}

export interface PublicacionBlogItem {
  slug: string;
  url: string;
  titulo: string;
  h1: string;
  extracto: string;
  grupoId: string;
  catSlug: string;
  catNombre: string;
  catEmoji: string;
  fecha: string;
  fechaCreada: string;
  fechaCorta: string;
  numFrases: number;
  minLectura: number;
  emoji: string;
}

const SLUG_POR_GRUPO: Record<string, string> = {
  destinatarios: 'destinatarios',
  cartas: 'cartas',
  edades: 'edades',
  cristiano: 'cristiano',
  tono: 'tonos-y-estilos',
  distancia: 'a-distancia',
  familia: 'familia',
  profesionales: 'trabajo-y-profesion',
  aniversarios: 'aniversarios',
  meses: 'por-mes-y-signo',
  fechas_especiales: 'fechas-especiales',
  fechas_hitos: 'hitos-de-vida',
  duelo_recuerdos: 'condolencias-y-duelo',
  especiales: 'ocasiones-especiales'
};

const DESC_POR_GRUPO: Record<string, string> = {
  destinatarios: 'Publicaciones completas con frases de cumpleaños para mamá, papá, amigos, hermanos, pareja, hijos y abuelos.',
  cartas: 'Cartas largas y dedicatorias profundas listas para emocionar, personalizar y enviar o imprimir.',
  edades: 'Mensajes pensados para cada edad y década: desde el primer añito y los 15 hasta los 50, 60, 70 y 80.',
  cristiano: 'Bendiciones, salmos y saludos de cumpleaños con fe, gratitud y esperanza para cada vínculo.',
  tono: 'Frases cortas, divertidas, originales, elegantes, poéticas y adaptadas a WhatsApp, Instagram o estados.',
  distancia: 'Palabras para acortar kilómetros cuando un ser querido cumple años lejos o vive en otro país.',
  familia: 'Saludos para suegros, cuñados, tíos, primos, sobrinos, nietos, padrinos y familia extendida.',
  profesionales: 'Felicitaciones respetuosas para jefes, colegas, compañeros, maestros, médicos y distintas profesiones.',
  aniversarios: 'Dedicatorias para cada mes y año juntos: novios, bodas de papel, plata, oro y más de diez años.',
  meses: 'Publicaciones para cada mes del año y los 12 signos, incluyendo enero y diciembre completos día por día.',
  fechas_especiales: 'Navidad, Nochebuena, Fin de Año, Año Nuevo, Día de Reyes, Día de la Madre y celebraciones del calendario.',
  fechas_hitos: 'Mensajes para graduaciones, jubilaciones, nuevos comienzos, nacimientos y momentos importantes de la vida.',
  duelo_recuerdos: 'Palabras sobrias y respetuosas para condolencias, pésame, aniversarios luctuosos y recuerdos serenos.',
  especiales: 'Temáticas únicas, intereses, aficiones, mascotas, idiomas y ocasiones fuera de lo común.'
};

const MESES_CORTOS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic'
];

export function slugCategoriaDeGrupo(grupoId: string): string {
  return SLUG_POR_GRUPO[grupoId] || grupoId.replace(/_/g, '-');
}

export function urlCategoriaDeGrupo(grupoId: string): string {
  return `/categoria/${slugCategoriaDeGrupo(grupoId)}/`;
}

export function formatearFechaBlog(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
  if (!m) return String(iso || '');
  const anio = m[1];
  const mesIdx = Math.max(0, Math.min(11, Number(m[2]) - 1));
  const dia = Number(m[3]);
  return `${dia} ${MESES_CORTOS[mesIdx]} ${anio}`;
}

function crearExtracto(texto: string, maxLen = 165): string {
  const limpio = String(texto || '')
    .split('\n\n')[0]
    .replace(/\s+/g, ' ')
    .trim();
  if (limpio.length <= maxLen) return limpio;
  return limpio.slice(0, maxLen).replace(/\s+\S*$/, '') + '…';
}

const GRUPO_MAP = new Map(GRUPOS.map((g) => [g.id, g]));

let publicacionesCache: PublicacionBlogItem[] | null = null;
let categoriasCache: CategoriaBlogInfo[] | null = null;

export function obtenerPublicacionesBlog(): PublicacionBlogItem[] {
  if (publicacionesCache) return publicacionesCache;

  const items: PublicacionBlogItem[] = [];

  for (let i = 0; i < hubs.length; i++) {
    const h = hubs[i];
    const gId = h.grupo || 'destinatarios';
    const g = GRUPO_MAP.get(gId) || GRUPOS[0];
    const msj = mensajesDe(h.slug);
    const fecha = String(h.actualizado || h.creado || '2026-11-15');
    const fechaCreada = String(h.creado || fecha);
    const palabras = msj.reduce(
      (acc, m) => acc + String(m.texto || '').trim().split(/\s+/).filter(Boolean).length,
      0
    );
    const extractoBase = h.lead || h.meta || '';
    items.push({
      slug: h.slug,
      url: `/${h.slug}/`,
      titulo: nombreHub(h),
      h1: h.h1 || h.titulo || nombreHub(h),
      extracto: crearExtracto(extractoBase),
      grupoId: gId,
      catSlug: slugCategoriaDeGrupo(gId),
      catNombre: g.nombre,
      catEmoji: g.emoji,
      fecha,
      fechaCreada,
      fechaCorta: formatearFechaBlog(fecha),
      numFrases: msj.length,
      minLectura: Math.max(2, Math.round((palabras + 180) / 200)),
      emoji: h.emoji || g.emoji || '🎂'
    });
  }

  const gMeses = GRUPO_MAP.get('meses') || {
    id: 'meses',
    nombre: 'Cumpleaños por mes y signo',
    emoji: '🗓️'
  };

  items.push({
    slug: 'enero',
    url: '/enero/',
    titulo: 'Enero: cumpleaños del 1 al 31',
    h1: 'Enero: publicaciones de cumpleaños del 1 al 31',
    extracto: crearExtracto(
      `Las ${TODOS_MENSAJES_ENERO.length} frases completas de cumpleaños del 1 al 31 de enero (6 por día), organizadas por signo Capricornio y Acuario con ideas y efemérides.`
    ),
    grupoId: 'meses',
    catSlug: slugCategoriaDeGrupo('meses'),
    catNombre: gMeses.nombre,
    catEmoji: gMeses.emoji,
    fecha: ACTUALIZADO_ENERO,
    fechaCreada: ACTUALIZADO_ENERO,
    fechaCorta: formatearFechaBlog(ACTUALIZADO_ENERO),
    numFrases: TODOS_MENSAJES_ENERO.length,
    minLectura: 24,
    emoji: '🗓️'
  });

  items.push({
    slug: 'diciembre',
    url: '/diciembre/',
    titulo: 'Diciembre: cumpleaños del 1 al 31',
    h1: 'Diciembre: publicaciones de cumpleaños del 1 al 31',
    extracto: crearExtracto(
      `Las ${TODOS_MENSAJES_DICIEMBRE.length} frases completas de cumpleaños del 1 al 31 de diciembre (6 por día), organizadas por signo Sagitario y Capricornio con ideas para las fiestas.`
    ),
    grupoId: 'meses',
    catSlug: slugCategoriaDeGrupo('meses'),
    catNombre: gMeses.nombre,
    catEmoji: gMeses.emoji,
    fecha: ACTUALIZADO_DICIEMBRE,
    fechaCreada: ACTUALIZADO_DICIEMBRE,
    fechaCorta: formatearFechaBlog(ACTUALIZADO_DICIEMBRE),
    numFrases: TODOS_MENSAJES_DICIEMBRE.length,
    minLectura: 24,
    emoji: '🗓️'
  });

  // Orden estrictamente cronológico: de la publicación más nueva a la más vieja
  const origIdx = new Map<PublicacionBlogItem, number>();
  for (let i = 0; i < items.length; i++) origIdx.set(items[i], i);

  items.sort((a, b) => {
    if (b.fecha !== a.fecha) return b.fecha.localeCompare(a.fecha);
    if (b.fechaCreada !== a.fechaCreada) return b.fechaCreada.localeCompare(a.fechaCreada);
    return (origIdx.get(a) ?? 0) - (origIdx.get(b) ?? 0);
  });

  publicacionesCache = items;
  return items;
}

export function obtenerCategoriasBlog(): CategoriaBlogInfo[] {
  if (categoriasCache) return categoriasCache;

  const pubs = obtenerPublicacionesBlog();
  const res: CategoriaBlogInfo[] = [];

  for (const g of GRUPOS) {
    const lista = pubs.filter((p) => p.grupoId === g.id);
    if (!lista.length) continue;
    const totalFrases = lista.reduce((acc, p) => acc + p.numFrases, 0);
    const ultimaFecha = lista[0]?.fecha || '2026-11-15';
    res.push({
      id: g.id,
      slug: slugCategoriaDeGrupo(g.id),
      url: urlCategoriaDeGrupo(g.id),
      nombre: g.nombre,
      emoji: g.emoji,
      descripcion: DESC_POR_GRUPO[g.id] || `Publicaciones completas sobre ${g.nombre.toLowerCase()}.`,
      totalPublicaciones: lista.length,
      totalFrases,
      ultimaFecha
    });
  }

  categoriasCache = res;
  return res;
}

export function obtenerCategoriaPorSlug(slug: string): CategoriaBlogInfo | undefined {
  return obtenerCategoriasBlog().find((c) => c.slug === slug);
}

export function obtenerCategoriaPorGrupoId(grupoId: string): CategoriaBlogInfo | undefined {
  return obtenerCategoriasBlog().find((c) => c.id === grupoId);
}

export function obtenerPublicacionesDeCategoria(grupoId: string): PublicacionBlogItem[] {
  return obtenerPublicacionesBlog().filter((p) => p.grupoId === grupoId);
}

export function obtenerUrlsCategoriasBlog(): string[] {
  return obtenerCategoriasBlog().map((c) => `${SITIO}${c.url}`);
}

export function resumenTotalBlog(): {
  totalPublicaciones: number;
  totalFrases: number;
  totalCategorias: number;
} {
  const pubs = obtenerPublicacionesBlog();
  const cats = obtenerCategoriasBlog();
  return {
    totalPublicaciones: pubs.length,
    totalFrases: pubs.reduce((acc, p) => acc + p.numFrases, 0),
    totalCategorias: cats.length
  };
}

export { hubsPorGrupo };
