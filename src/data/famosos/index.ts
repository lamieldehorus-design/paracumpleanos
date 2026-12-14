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
import { PERFILES_M01, type PerfilExtraFamoso } from './perfiles-m01.ts';
import { PERFILES_M02 } from './perfiles-m02.ts';
import { PERFILES_M03 } from './perfiles-m03.ts';
import { PERFILES_M04 } from './perfiles-m04.ts';
import { PERFILES_M05 } from './perfiles-m05.ts';
import { PERFILES_M06 } from './perfiles-m06.ts';
import { PERFILES_M07 } from './perfiles-m07.ts';
import { PERFILES_M08 } from './perfiles-m08.ts';
import { PERFILES_M09 } from './perfiles-m09.ts';
import { PERFILES_M10 } from './perfiles-m10.ts';
import { PERFILES_M11 } from './perfiles-m11.ts';
import { PERFILES_M12 } from './perfiles-m12.ts';
import {
  AMBITOS_FAMOSOS,
  MESES_FAMOSOS,
  URL_BLOG_FAMOSOS,
  figurasDelDia,
  unirNombresEnEspanol,
  urlDiaFamosos,
  type DiaFamosos,
  type FiguraFamosoDia
} from '../../lib/famosos.ts';

function nombreCortoParaSeo(nombre: string): string {
  const parts = nombre.trim().split(/\s+/);
  if (parts.length <= 1) return nombre;
  const last = parts[parts.length - 1];
  const prev = parts[parts.length - 2]?.toLowerCase() ?? '';
  if (['jr.', 'ii', 'iii', 'iv'].includes(last.toLowerCase())) {
    return parts[parts.length - 2] ?? nombre;
  }
  if (['de', 'del', 'la', 'van', 'von', 'di', 'da'].includes(prev)) {
    return parts.slice(-2).join(' ');
  }
  return last;
}

export function construirSeoTitleIgualitario(d: DiaFamosos): string {
  const todos = [d.protagonista, ...d.acompanantes];
  const completos = todos.map((p) => p.nombre);
  const cortos = todos.map((p) => nombreCortoParaSeo(p.nombre));
  const candidatos = [
    `${d.fechaCorta}: cumpleaños de ${unirNombresEnEspanol(completos)}`,
    `${d.fechaCorta}: ${unirNombresEnEspanol(completos)} (cumpleaños)`,
    `${d.fechaCorta}: ${unirNombresEnEspanol(completos)}`,
    `${d.fechaCorta}: cumpleaños de ${unirNombresEnEspanol(cortos)}`,
    `${d.fechaCorta}: ${unirNombresEnEspanol(cortos)} (cumpleaños)`,
    `${d.fechaCorta}: ${unirNombresEnEspanol(cortos)}`,
    `${d.fechaCorta}: cumpleaños de ${todos.length} famosos y fichas completas`
  ];
  for (const cand of candidatos) {
    if (cand.length >= 30 && cand.length <= 64) {
      return cand;
    }
  }
  return candidatos[candidatos.length - 1].slice(0, 64);
}

function enriquecerMes(
  dias: readonly DiaFamosos[],
  perfiles: Record<string, PerfilExtraFamoso>
): readonly DiaFamosos[] {
  return dias.map((d) => {
    const actualizado: DiaFamosos = {
      ...d,
      acompanantes: d.acompanantes.map((a) => {
        const extra = perfiles[`${d.mes}-${d.dia}:${a.nombre}`];
        if (!extra) return a;
        return {
          ...a,
          lead: a.lead ?? extra.lead,
          secciones: a.secciones ?? extra.secciones,
          hitosClave: a.hitosClave ?? extra.hitosClave,
          fraseCelebre: a.fraseCelebre ?? extra.fraseCelebre
        };
      })
    };
    return {
      ...actualizado,
      seoTitle: construirSeoTitleIgualitario(actualizado)
    };
  });
}

export const FAMOSOS_POR_MES: readonly (readonly DiaFamosos[])[] = [
  enriquecerMes(FAMOSOS_ENERO, PERFILES_M01),
  enriquecerMes(FAMOSOS_FEBRERO, PERFILES_M02),
  enriquecerMes(FAMOSOS_MARZO, PERFILES_M03),
  enriquecerMes(FAMOSOS_ABRIL, PERFILES_M04),
  enriquecerMes(FAMOSOS_MAYO, PERFILES_M05),
  enriquecerMes(FAMOSOS_JUNIO, PERFILES_M06),
  enriquecerMes(FAMOSOS_JULIO, PERFILES_M07),
  enriquecerMes(FAMOSOS_AGOSTO, PERFILES_M08),
  enriquecerMes(FAMOSOS_SEPTIEMBRE, PERFILES_M09),
  enriquecerMes(FAMOSOS_OCTUBRE, PERFILES_M10),
  enriquecerMes(FAMOSOS_NOVIEMBRE, PERFILES_M11),
  enriquecerMes(FAMOSOS_DICIEMBRE, PERFILES_M12)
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
