export interface PuntoEscaneableEnero {
  negrita: string;
  texto: string;
}

export type TonoMensajeEnero = 'corto' | 'emotivo' | 'familia' | 'pareja' | 'humor' | 'carta';

export interface EnlaceEspecialEnero {
  href: string;
  label: string;
}

export interface MensajeDiaEnero {
  slug: string;
  tono: TonoMensajeEnero;
  tonoLabel: string;
  destinatario: string;
  titulo: string;
  texto: string;
  cuandoUsar: string;
  consejoPersonalizar: string;
  enlacesRelacionados: EnlaceEspecialEnero[];
}

export interface EfemerideDiaEnero {
  etiqueta: string;
  detalle: string;
}

export interface FaqDiaEnero {
  pregunta: string;
  respuesta: string;
}

export interface PublicacionDiaEnero {
  dia: number;
  slugNumero: string;
  fechaCorta: string;
  signoSlug: 'capricornio' | 'acuario';
  signoNombre: 'Capricornio' | 'Acuario';
  signoSimbolo: '♑' | '♒';
  decano: string;
  estacionSurNorte: string;
  seoTitle: string;
  h1: string;
  meta: string;
  pulsoCalendario: string;
  lead: [string, string];
  perfilTitulo: string;
  perfilIntro: string;
  perfilClaves: [PuntoEscaneableEnero, PuntoEscaneableEnero, PuntoEscaneableEnero];
  efemeridesTitulo: string;
  efemeridesIntro: string;
  efemeridesLista: EfemerideDiaEnero[];
  celebrarTitulo: string;
  celebrarIntro: string;
  celebrarTips: [PuntoEscaneableEnero, PuntoEscaneableEnero, PuntoEscaneableEnero];
  mensajes: [
    MensajeDiaEnero,
    MensajeDiaEnero,
    MensajeDiaEnero,
    MensajeDiaEnero,
    MensajeDiaEnero,
    MensajeDiaEnero
  ];
  faqs: [FaqDiaEnero, FaqDiaEnero, FaqDiaEnero];
  enlacesFestivos?: EnlaceEspecialEnero[];
}

export const URL_CATEGORIA_ENERO = '/enero/';

export const TONOS_ORDEN_ENERO: readonly TonoMensajeEnero[] = [
  'corto',
  'emotivo',
  'familia',
  'pareja',
  'humor',
  'carta'
];

export const ETIQUETAS_TONO_ENERO: Record<TonoMensajeEnero, string> = {
  corto: 'Corto WhatsApp',
  emotivo: 'Emotivo y cercano',
  familia: 'En familia',
  pareja: 'Pareja y amor',
  humor: 'Humor sano',
  carta: 'Carta larga'
};

export const ACTUALIZADO_ENERO = '2026-12-11';

export function signoEsperadoEnero(dia: number): {
  slug: 'capricornio' | 'acuario';
  nombre: 'Capricornio' | 'Acuario';
  simbolo: '♑' | '♒';
} {
  if (dia <= 19) {
    return { slug: 'capricornio', nombre: 'Capricornio', simbolo: '♑' };
  }
  return { slug: 'acuario', nombre: 'Acuario', simbolo: '♒' };
}

export function estacionEsperadaEnero(dia: number): string {
  if (dia <= 19) {
    return 'Pleno verano en el Cono Sur y pleno invierno en el Hemisferio Norte';
  }
  return 'Verano alto en el Cono Sur e invierno pleno en el Hemisferio Norte';
}

export function urlDiaEnero(dia: number): string {
  return `/enero/${dia}/`;
}

export function urlPublicacionEnero(dia: number, slug: string): string {
  return `/enero/${dia}/${slug}/`;
}
