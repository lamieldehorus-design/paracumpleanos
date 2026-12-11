import { ENERO_DIAS_1_8 } from './enero-dias-1-8.ts';
import { ENERO_DIAS_9_16 } from './enero-dias-9-16.ts';
import { ENERO_DIAS_17_24 } from './enero-dias-17-24.ts';
import { ENERO_DIAS_25_31 } from './enero-dias-25-31.ts';
import {
  urlPublicacionEnero,
  type MensajeDiaEnero,
  type PublicacionDiaEnero
} from '../lib/enero-dias.ts';

export const ENERO_DIAS: PublicacionDiaEnero[] = [
  ...ENERO_DIAS_1_8,
  ...ENERO_DIAS_9_16,
  ...ENERO_DIAS_17_24,
  ...ENERO_DIAS_25_31
];

export const DIAS_ENERO_NUMS: number[] = ENERO_DIAS.map((d) => d.dia);

const MAPA_ENERO_POR_DIA = new Map<number, PublicacionDiaEnero>(
  ENERO_DIAS.map((d) => [d.dia, d])
);

export function obtenerDiaEnero(dia: number): PublicacionDiaEnero | undefined {
  return MAPA_ENERO_POR_DIA.get(dia);
}

export interface EntradaPublicacionEnero {
  dia: number;
  fechaCorta: string;
  signoSlug: 'capricornio' | 'acuario';
  signoNombre: string;
  signoSimbolo: string;
  mensaje: MensajeDiaEnero;
  url: string;
}

export const TODOS_MENSAJES_ENERO: EntradaPublicacionEnero[] = ENERO_DIAS.flatMap((d) =>
  d.mensajes.map((mensaje) => ({
    dia: d.dia,
    fechaCorta: d.fechaCorta,
    signoSlug: d.signoSlug,
    signoNombre: d.signoNombre,
    signoSimbolo: d.signoSimbolo,
    mensaje,
    url: urlPublicacionEnero(d.dia, mensaje.slug)
  }))
);

export const URLS_PUBLICACIONES_ENERO: string[] = TODOS_MENSAJES_ENERO.map((e) => e.url);

const MAPA_PUBLICACION_ENERO = new Map<string, EntradaPublicacionEnero>(
  TODOS_MENSAJES_ENERO.map((e) => [`${e.dia}/${e.mensaje.slug}`, e])
);

export function obtenerPublicacionEnero(
  dia: number,
  slug: string
): EntradaPublicacionEnero | undefined {
  return MAPA_PUBLICACION_ENERO.get(`${dia}/${slug}`);
}

export const ENERO_HUB_FAQS = [
  {
    pregunta: '¿Qué signo zodiacal corresponde a quienes cumplen años en enero?',
    respuesta:
      'Quienes nacen entre el 1 y el 19 de enero pertenecen a Capricornio (Tierra, regido por Saturno). Del 20 al 31 de enero rige Acuario (Aire, regido por Saturno y Urano).'
  },
  {
    pregunta: '¿Cuántas publicaciones trae la categoría Enero?',
    respuesta:
      'Incluye los 31 días del mes con 6 publicaciones pensadas para cada fecha, sumando 186 textos en total. Trae saludo corto para WhatsApp, mensaje emotivo, familia, pareja, humor y carta larga.'
  },
  {
    pregunta: '¿Cómo celebrar un cumpleaños en enero cuando muchos están de vacaciones?',
    respuesta:
      'Conviene avisar con unos días de margen en fechas como el 1, el 6 de Reyes o la primera quincena. También ayuda separar el saludo del brindis de Año Nuevo y buscar un horario fresco.'
  },
  {
    pregunta: '¿Se pueden personalizar las publicaciones de enero antes de enviarlas?',
    respuesta:
      'Sí. Tanto en cada día como dentro de cada publicación individual podés sumar el nombre, tu firma y una posdata breve para bajar la tarjeta PNG o mandarla directo por WhatsApp.'
  }
] as const;
