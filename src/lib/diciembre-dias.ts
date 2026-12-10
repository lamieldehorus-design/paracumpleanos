export interface PuntoEscaneableDiciembre {
  negrita: string;
  texto: string;
}

export type TonoMensajeDiciembre = 'breve' | 'emotivo' | 'humor' | 'carta';

export interface MensajeDiaDiciembre {
  slug: string;
  tono: TonoMensajeDiciembre;
  tonoLabel: string;
  titulo: string;
  texto: string;
}

export interface EfemerideDiaDiciembre {
  etiqueta: string;
  detalle: string;
}

export interface FaqDiaDiciembre {
  pregunta: string;
  respuesta: string;
}

export interface EnlaceEspecialDiciembre {
  href: string;
  label: string;
}

export interface PublicacionDiaDiciembre {
  dia: number;
  slugNumero: string;
  fechaCorta: string;
  signoSlug: 'sagitario' | 'capricornio';
  signoNombre: 'Sagitario' | 'Capricornio';
  signoSimbolo: '♐' | '♑';
  decano: string;
  estacionSurNorte: string;
  seoTitle: string;
  h1: string;
  meta: string;
  pulsoCalendario: string;
  lead: [string, string];
  perfilTitulo: string;
  perfilIntro: string;
  perfilClaves: [PuntoEscaneableDiciembre, PuntoEscaneableDiciembre, PuntoEscaneableDiciembre];
  efemeridesTitulo: string;
  efemeridesIntro: string;
  efemeridesLista: EfemerideDiaDiciembre[];
  celebrarTitulo: string;
  celebrarIntro: string;
  celebrarTips: [PuntoEscaneableDiciembre, PuntoEscaneableDiciembre, PuntoEscaneableDiciembre];
  mensajes: [
    MensajeDiaDiciembre,
    MensajeDiaDiciembre,
    MensajeDiaDiciembre,
    MensajeDiaDiciembre
  ];
  faqs: [FaqDiaDiciembre, FaqDiaDiciembre, FaqDiaDiciembre];
  enlacesFestivos?: EnlaceEspecialDiciembre[];
}

export const URL_CATEGORIA_DICIEMBRE = '/diciembre/';

export const ETIQUETAS_TONO_DICIEMBRE: Record<TonoMensajeDiciembre, string> = {
  breve: 'Breve WhatsApp',
  emotivo: 'Emotivo y cercano',
  humor: 'Con humor sano',
  carta: 'Tarjeta o carta'
};

export const ACTUALIZADO_DICIEMBRE = '2026-12-10';

export function signoEsperadoDiciembre(dia: number): {
  slug: 'sagitario' | 'capricornio';
  nombre: 'Sagitario' | 'Capricornio';
  simbolo: '♐' | '♑';
} {
  if (dia <= 21) {
    return { slug: 'sagitario', nombre: 'Sagitario', simbolo: '♐' };
  }
  return { slug: 'capricornio', nombre: 'Capricornio', simbolo: '♑' };
}

export function estacionEsperadaDiciembre(dia: number): string {
  if (dia <= 20) {
    return 'Fin de primavera (Cono Sur) · Fin de otoño (Hemisferio Norte)';
  }
  if (dia === 21 || dia === 22) {
    return 'Solsticio: inicio de verano (Sur) e invierno (Norte)';
  }
  return 'Inicio de verano (Cono Sur) · Inicio de invierno (Hemisferio Norte)';
}

export function urlDiaDiciembre(dia: number): string {
  return `/diciembre/${dia}/`;
}
