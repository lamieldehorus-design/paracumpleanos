import { DICIEMBRE_DIAS_1_15 } from './diciembre-dias-1-15.ts';
import { DICIEMBRE_DIAS_16_31 } from './diciembre-dias-16-31.ts';
import type { PublicacionDiaDiciembre } from '../lib/diciembre-dias.ts';

export const DICIEMBRE_DIAS: PublicacionDiaDiciembre[] = [
  ...DICIEMBRE_DIAS_1_15,
  ...DICIEMBRE_DIAS_16_31
];

export const DIAS_DICIEMBRE_NUMS: number[] = DICIEMBRE_DIAS.map((d) => d.dia);

const MAPA_DICIEMBRE_POR_DIA = new Map<number, PublicacionDiaDiciembre>(
  DICIEMBRE_DIAS.map((d) => [d.dia, d])
);

export function obtenerDiaDiciembre(dia: number): PublicacionDiaDiciembre | undefined {
  return MAPA_DICIEMBRE_POR_DIA.get(dia);
}

export const DICIEMBRE_HUB_FAQS = [
  {
    pregunta: '¿Qué signo zodiacal corresponde a quienes cumplen años en diciembre?',
    respuesta:
      'Quienes nacen entre el 1 y el 21 de diciembre pertenecen a Sagitario (Fuego, regido por Júpiter). Del 22 al 31 de diciembre rige Capricornio (Tierra, regido por Saturno).'
  },
  {
    pregunta: '¿Cómo evitar que un cumpleaños de diciembre se mezcle con Navidad o Fin de Año?',
    respuesta:
      'Conviene reservar un momento propio durante el día en fechas como el 8, 24, 25 o 31, envolver regalos con papel liso y redactar saludos exclusivos sin frases de fiestas.'
  },
  {
    pregunta: '¿Se pueden personalizar las dedicatorias de cada día antes de enviarlas?',
    respuesta:
      'Cada publicación del 1 al 31 incluye personalizador en vivo para sumar nombre, firma y posdata breve, con descarga directa de tarjeta PNG o envío por WhatsApp.'
  }
] as const;
