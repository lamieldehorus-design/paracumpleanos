import { DICIEMBRE_DIAS_1_8 } from './diciembre-dias-1-8.ts';
import { DICIEMBRE_DIAS_9_16 } from './diciembre-dias-9-16.ts';
import { DICIEMBRE_DIAS_17_24 } from './diciembre-dias-17-24.ts';
import { DICIEMBRE_DIAS_25_31 } from './diciembre-dias-25-31.ts';
import {
  urlPublicacionDiciembre,
  type MensajeDiaDiciembre,
  type PublicacionDiaDiciembre
} from '../lib/diciembre-dias.ts';

export const DICIEMBRE_DIAS: PublicacionDiaDiciembre[] = [
  ...DICIEMBRE_DIAS_1_8,
  ...DICIEMBRE_DIAS_9_16,
  ...DICIEMBRE_DIAS_17_24,
  ...DICIEMBRE_DIAS_25_31
];

export const DIAS_DICIEMBRE_NUMS: number[] = DICIEMBRE_DIAS.map((d) => d.dia);

const MAPA_DICIEMBRE_POR_DIA = new Map<number, PublicacionDiaDiciembre>(
  DICIEMBRE_DIAS.map((d) => [d.dia, d])
);

export function obtenerDiaDiciembre(dia: number): PublicacionDiaDiciembre | undefined {
  return MAPA_DICIEMBRE_POR_DIA.get(dia);
}

export interface EntradaPublicacionDiciembre {
  dia: number;
  fechaCorta: string;
  signoSlug: 'sagitario' | 'capricornio';
  signoNombre: string;
  signoSimbolo: string;
  mensaje: MensajeDiaDiciembre;
  url: string;
}

export const TODOS_MENSAJES_DICIEMBRE: EntradaPublicacionDiciembre[] = DICIEMBRE_DIAS.flatMap((d) =>
  d.mensajes.map((mensaje) => ({
    dia: d.dia,
    fechaCorta: d.fechaCorta,
    signoSlug: d.signoSlug,
    signoNombre: d.signoNombre,
    signoSimbolo: d.signoSimbolo,
    mensaje,
    url: urlPublicacionDiciembre(d.dia, mensaje.slug)
  }))
);

export const URLS_PUBLICACIONES_DICIEMBRE: string[] = TODOS_MENSAJES_DICIEMBRE.map((e) => e.url);

const MAPA_PUBLICACION_DICIEMBRE = new Map<string, EntradaPublicacionDiciembre>(
  TODOS_MENSAJES_DICIEMBRE.map((e) => [`${e.dia}/${e.mensaje.slug}`, e])
);

export function obtenerPublicacionDiciembre(
  dia: number,
  slug: string
): EntradaPublicacionDiciembre | undefined {
  return MAPA_PUBLICACION_DICIEMBRE.get(`${dia}/${slug}`);
}

export const DICIEMBRE_HUB_FAQS = [
  {
    pregunta: '¿Qué signo zodiacal corresponde a quienes cumplen años en diciembre?',
    respuesta:
      'Quienes nacen entre el 1 y el 21 de diciembre pertenecen a Sagitario (Fuego, regido por Júpiter). Del 22 al 31 de diciembre rige Capricornio (Tierra, regido por Saturno).'
  },
  {
    pregunta: '¿Cuántas publicaciones trae la categoría Diciembre?',
    respuesta:
      'Incluye los 31 días del mes con 6 publicaciones pensadas para cada fecha, sumando 186 textos en total. Trae saludo corto para WhatsApp, mensaje emotivo, familia, pareja, humor y carta larga.'
  },
  {
    pregunta: '¿Cómo evitar que un cumpleaños de diciembre se mezcle con Navidad o Fin de Año?',
    respuesta:
      'Conviene reservar un momento propio durante el día en fechas como el 8, 24, 25 o 31. Además ayuda envolver con papel liso y mandar felicitaciones sin frases navideñas.'
  },
  {
    pregunta: '¿Se pueden personalizar las publicaciones antes de enviarlas?',
    respuesta:
      'Sí. Tanto en cada día como dentro de cada publicación individual podés sumar el nombre, tu firma y una posdata breve para bajar la tarjeta PNG o mandarla directo por WhatsApp.'
  }
] as const;
