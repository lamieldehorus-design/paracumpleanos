export interface PuntoEscaneableDiciembre {
  negrita: string;
  texto: string;
}

export type TonoMensajeDiciembre = 'corto' | 'emotivo' | 'familia' | 'pareja' | 'humor' | 'carta';

export interface EnlaceEspecialDiciembre {
  href: string;
  label: string;
}

export interface MensajeDiaDiciembre {
  slug: string;
  tono: TonoMensajeDiciembre;
  tonoLabel: string;
  destinatario: string;
  titulo: string;
  texto: string;
  cuandoUsar: string;
  consejoPersonalizar: string;
  enlacesRelacionados: EnlaceEspecialDiciembre[];
}

export interface EfemerideDiaDiciembre {
  etiqueta: string;
  detalle: string;
}

export interface FaqDiaDiciembre {
  pregunta: string;
  respuesta: string;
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
    MensajeDiaDiciembre,
    MensajeDiaDiciembre,
    MensajeDiaDiciembre
  ];
  faqs: [FaqDiaDiciembre, FaqDiaDiciembre, FaqDiaDiciembre];
  enlacesFestivos?: EnlaceEspecialDiciembre[];
}

export const URL_CATEGORIA_DICIEMBRE = '/diciembre/';

export const TONOS_ORDEN_DICIEMBRE: readonly TonoMensajeDiciembre[] = [
  'corto',
  'emotivo',
  'familia',
  'pareja',
  'humor',
  'carta'
];

export const ETIQUETAS_TONO_DICIEMBRE: Record<TonoMensajeDiciembre, string> = {
  corto: 'Corto WhatsApp',
  emotivo: 'Emotivo y cercano',
  familia: 'En familia',
  pareja: 'Pareja y amor',
  humor: 'Humor sano',
  carta: 'Carta larga'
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
    return 'Fin de primavera en el Cono Sur y fin de otoño en el Hemisferio Norte';
  }
  if (dia === 21 || dia === 22) {
    return 'Solsticio de diciembre: arranque del verano al sur y del invierno al norte';
  }
  return 'Inicio de verano en el Cono Sur e invierno en el Hemisferio Norte';
}

export function urlDiaDiciembre(dia: number): string {
  return `/diciembre/${dia}/`;
}

export function urlPublicacionDiciembre(dia: number, slug: string): string {
  return `/diciembre/${dia}/${slug}/`;
}
