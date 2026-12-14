import { FAMOSOS_ENERO } from './m01-enero.ts';
import { FAMOSOS_FEBRERO } from './m02-febrero.ts';
import { FAMOSOS_MARZO } from './m03-marzo.ts';
import { FAMOSOS_ABRIL } from './m04-abril.ts';
import { FAMOSOS_MAYO } from './m05-mayo.ts';
import { FAMOSOS_JUNIO } from './m06-junio.ts';
import { FAMOSOS_JULIO } from './m07-julio.ts';
import { FAMOSOS_AGOSTO } from './m08-agosto.ts';
import { FAMOSOS_SEPTIEMBRE } from './m09-septiembre.ts';
import { FAMOSOS_OCTUBRE } from './m10-octubre.ts';
import { FAMOSOS_NOVIEMBRE } from './m11-noviembre.ts';
import { FAMOSOS_DICIEMBRE } from './m12-diciembre.ts';
import {
  AMBITOS_FAMOSOS,
  MESES_FAMOSOS,
  URL_BLOG_FAMOSOS,
  figurasDelDia,
  urlDiaFamosos,
  type DiaFamosos,
  type FiguraFamosoDia
} from '../../lib/famosos.ts';

export const FAMOSOS_POR_MES: readonly (readonly DiaFamosos[])[] = [
  FAMOSOS_ENERO,
  FAMOSOS_FEBRERO,
  FAMOSOS_MARZO,
  FAMOSOS_ABRIL,
  FAMOSOS_MAYO,
  FAMOSOS_JUNIO,
  FAMOSOS_JULIO,
  FAMOSOS_AGOSTO,
  FAMOSOS_SEPTIEMBRE,
  FAMOSOS_OCTUBRE,
  FAMOSOS_NOVIEMBRE,
  FAMOSOS_DICIEMBRE
];

export const FAMOSOS_366: DiaFamosos[] = FAMOSOS_POR_MES.flat();

export const FAMOSOS_POR_SLUG = new Map<string, DiaFamosos>(
  FAMOSOS_366.map((d) => [d.slug, d])
);

export const FAMOSOS_POR_MES_DIA = new Map<string, DiaFamosos>(
  FAMOSOS_366.map((d) => [`${d.mes}-${d.dia}`, d])
);

export interface FamosoIndividualEntry {
  dia: DiaFamosos;
  figura: FiguraFamosoDia;
}

export const FAMOSOS_INDIVIDUALES: FamosoIndividualEntry[] = FAMOSOS_366.flatMap((dia) =>
  figurasDelDia(dia)
    .filter((figura) => figura.tieneBlogCompleto)
    .map((figura) => ({ dia, figura }))
);

export function obtenerDiaFamosos(mes: number, dia: number): DiaFamosos | undefined {
  return FAMOSOS_POR_MES_DIA.get(`${mes}-${dia}`);
}

export function obtenerDiaFamososPorSlug(slug: string): DiaFamosos | undefined {
  return FAMOSOS_POR_SLUG.get(slug);
}

export function obtenerFamososPorMes(mes: number): readonly DiaFamosos[] {
  return FAMOSOS_POR_MES[mes - 1] ?? [];
}

export function resumenConteoPorAmbito(): Record<string, number> {
  const conteo: Record<string, number> = Object.fromEntries(
    AMBITOS_FAMOSOS.map((a) => [a.id, 0])
  );
  for (const dia of FAMOSOS_366) {
    conteo[dia.protagonista.ambito] = (conteo[dia.protagonista.ambito] ?? 0) + 1;
    for (const ac of dia.acompanantes) {
      conteo[ac.ambito] = (conteo[ac.ambito] ?? 0) + 1;
    }
  }
  return conteo;
}

export function totalPersonalidadesFamosas(): number {
  return FAMOSOS_366.reduce((acc, d) => acc + 1 + d.acompanantes.length, 0);
}

export const URLS_FAMOSOS_BLOG: string[] = [
  URL_BLOG_FAMOSOS,
  ...FAMOSOS_366.map((d) => urlDiaFamosos(d.mes, d.dia)),
  ...FAMOSOS_INDIVIDUALES.map((e) => e.figura.urlPersona)
];

export { MESES_FAMOSOS, URL_BLOG_FAMOSOS };
