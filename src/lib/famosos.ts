import { DIAS_POR_MES_EVERGREEN, SLUGS_MESES } from './calendario.ts';
import { resolverSignoPorDiaMes } from './horoscopo.ts';
import { MESES_NOMBRES_HITOS } from '../data/hitos-historicos.ts';

export type AmbitoFamoso =
  | 'cine'
  | 'musica'
  | 'deporte'
  | 'politica'
  | 'activismo'
  | 'ciencia'
  | 'literatura';

export interface InfoAmbitoFamoso {
  id: AmbitoFamoso;
  nombre: string;
  nombreCorto: string;
  descripcion: string;
}

export const AMBITOS_FAMOSOS: readonly InfoAmbitoFamoso[] = [
  {
    id: 'cine',
    nombre: 'Cine y actuación',
    nombreCorto: 'Cine',
    descripcion: 'Intérpretes, cineastas y figuras escénicas con trayectoria internacional.'
  },
  {
    id: 'musica',
    nombre: 'Música',
    nombreCorto: 'Música',
    descripcion: 'Compositores, cantantes, instrumentistas y referentes de la música global.'
  },
  {
    id: 'deporte',
    nombre: 'Deportes',
    nombreCorto: 'Deportes',
    descripcion: 'Atletas, futbolistas, tenistas, campeones olímpicos y leyendas deportivas.'
  },
  {
    id: 'politica',
    nombre: 'Política y liderazgo',
    nombreCorto: 'Política',
    descripcion: 'Jefes de Estado, estadistas, diplomáticos y líderes históricos.'
  },
  {
    id: 'activismo',
    nombre: 'Activismo y derechos',
    nombreCorto: 'Activismo',
    descripcion: 'Defensores de derechos civiles, causas sociales, educación y ambiente.'
  },
  {
    id: 'ciencia',
    nombre: 'Ciencia e invención',
    nombreCorto: 'Ciencia',
    descripcion: 'Científicos, inventores, pioneros de la informática y premios Nobel.'
  },
  {
    id: 'literatura',
    nombre: 'Literatura y arte',
    nombreCorto: 'Literatura y arte',
    descripcion: 'Escritores, poetas, pintores, arquitectos y creadores visuales.'
  }
];

export const MAPA_AMBITOS_FAMOSOS: Record<AmbitoFamoso, InfoAmbitoFamoso> = Object.fromEntries(
  AMBITOS_FAMOSOS.map((a) => [a.id, a])
) as Record<AmbitoFamoso, InfoAmbitoFamoso>;

export interface HitoFamosoItem {
  negrita: string;
  detalle: string;
}

export interface SeccionArticuloFamoso {
  intertitulo: string;
  parrafos: [string, string];
}

export interface FraseCelebreFamoso {
  texto: string;
  contexto: string;
}

export interface PerfilFamoso {
  nombre: string;
  anioNacimiento: number;
  anioFallecimiento?: number;
  pais: string;
  paisSlug?: string;
  ambito: AmbitoFamoso;
  ocupacion: string;
  lead: [string, string];
  secciones: [SeccionArticuloFamoso, SeccionArticuloFamoso];
  hitosClave: [HitoFamosoItem, HitoFamosoItem, HitoFamosoItem];
  fraseCelebre?: FraseCelebreFamoso;
}

export interface FamosoSecundario {
  nombre: string;
  anioNacimiento: number;
  anioFallecimiento?: number;
  pais: string;
  paisSlug?: string;
  ambito: AmbitoFamoso;
  ocupacion: string;
  resena: string;
  lead?: [string, string];
  secciones?: [SeccionArticuloFamoso, SeccionArticuloFamoso];
  hitosClave?: [HitoFamosoItem, HitoFamosoItem, HitoFamosoItem];
  fraseCelebre?: FraseCelebreFamoso;
}

export interface FiguraFamosoDia {
  orden: number;
  esProtagonista: boolean;
  slugPersona: string;
  urlPersona: string;
  tieneBlogCompleto: boolean;
  nombre: string;
  anioNacimiento: number;
  anioFallecimiento?: number;
  pais: string;
  paisSlug?: string;
  ambito: AmbitoFamoso;
  ocupacion: string;
  resena?: string;
  lead?: [string, string];
  secciones?: [SeccionArticuloFamoso, SeccionArticuloFamoso];
  hitosClave?: [HitoFamosoItem, HitoFamosoItem, HitoFamosoItem];
  fraseCelebre?: FraseCelebreFamoso;
}

export interface DiaFamosos {
  mes: number;
  dia: number;
  slug: string;
  fechaCorta: string;
  seoTitle: string;
  h1: string;
  meta: string;
  resumenPortada: string;
  protagonista: PerfilFamoso;
  acompanantes: FamosoSecundario[];
}

export interface InterlinkFamosos {
  href: string;
  label: string;
  contexto: string;
}

export const URL_BLOG_FAMOSOS = '/cumpleanos-de-famosos/';
export const ACTUALIZADO_FAMOSOS = '2026-12-14';

export const MESES_FAMOSOS = MESES_NOMBRES_HITOS.map((nombre, idx) => ({
  mes: idx + 1,
  nombre,
  nombreCap: nombre.charAt(0).toUpperCase() + nombre.slice(1),
  dias: DIAS_POR_MES_EVERGREEN[idx] ?? 31,
  slugHubMes: SLUGS_MESES[idx]
}));

export function fechaCortaFamosos(mes: number, dia: number): string {
  const nombreMes = MESES_NOMBRES_HITOS[mes - 1] ?? 'enero';
  return `${dia} de ${nombreMes}`;
}

export function slugFechaFamosos(mes: number, dia: number): string {
  const nombreMes = MESES_NOMBRES_HITOS[mes - 1] ?? 'enero';
  return `${dia}-de-${nombreMes}`;
}

export function urlDiaFamosos(mes: number, dia: number): string {
  return `${URL_BLOG_FAMOSOS}${slugFechaFamosos(mes, dia)}/`;
}

export function slugPersonaFamoso(nombre: string): string {
  return String(nombre || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function urlPersonaFamoso(mes: number, dia: number, nombre: string): string {
  return `${urlDiaFamosos(mes, dia)}${slugPersonaFamoso(nombre)}/`;
}

export function unirNombresEnEspanol(nombres: readonly string[]): string {
  const lista = nombres.map((n) => n.trim()).filter(Boolean);
  if (lista.length === 0) return '';
  if (lista.length === 1) return lista[0];
  const ultimo = lista[lista.length - 1];
  const normUlt = ultimo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const conj = /^h?i(?![ae])/.test(normUlt) ? 'e' : 'y';
  if (lista.length === 2) {
    return `${lista[0]} ${conj} ${ultimo}`;
  }
  return `${lista.slice(0, -1).join(', ')} ${conj} ${ultimo}`;
}

export function tienePerfilCompleto(p: PerfilFamoso | FamosoSecundario): boolean {
  const cand = p as Partial<PerfilFamoso>;
  return Boolean(cand.lead && cand.secciones && cand.hitosClave);
}

export function figurasDelDia(d: DiaFamosos): FiguraFamosoDia[] {
  const todos: (PerfilFamoso | FamosoSecundario)[] = [d.protagonista, ...d.acompanantes];
  return todos.map((p, idx) => ({
    orden: idx + 1,
    esProtagonista: idx === 0,
    slugPersona: slugPersonaFamoso(p.nombre),
    urlPersona: urlPersonaFamoso(d.mes, d.dia, p.nombre),
    tieneBlogCompleto: tienePerfilCompleto(p),
    nombre: p.nombre,
    anioNacimiento: p.anioNacimiento,
    anioFallecimiento: p.anioFallecimiento,
    pais: p.pais,
    paisSlug: p.paisSlug,
    ambito: p.ambito,
    ocupacion: p.ocupacion,
    resena: 'resena' in p ? p.resena : undefined,
    lead: p.lead,
    secciones: p.secciones,
    hitosClave: p.hitosClave,
    fraseCelebre: p.fraseCelebre
  }));
}

export function formatearVidaFamoso(anioNac: number, anioFall?: number): string {
  if (anioFall !== undefined) {
    return `${anioNac}–${anioFall}`;
  }
  return `n. ${anioNac}`;
}

export function normalizarTextoBusqueda(s: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function ambitosEnDia(d: DiaFamosos): AmbitoFamoso[] {
  const set = new Set<AmbitoFamoso>([d.protagonista.ambito]);
  for (const a of d.acompanantes) set.add(a.ambito);
  return Array.from(set);
}

export function filtrarDiasFamosos(
  dias: readonly DiaFamosos[],
  opts: { mes?: number; ambito?: AmbitoFamoso | 'todos'; query?: string }
): DiaFamosos[] {
  const q = normalizarTextoBusqueda(opts.query || '');
  return dias.filter((d) => {
    if (opts.mes && d.mes !== opts.mes) return false;
    if (opts.ambito && opts.ambito !== 'todos') {
      const ams = ambitosEnDia(d);
      if (!ams.includes(opts.ambito)) return false;
    }
    if (q) {
      const hay = normalizarTextoBusqueda(
        [
          d.fechaCorta,
          d.h1,
          d.protagonista.nombre,
          d.protagonista.pais,
          d.protagonista.ocupacion,
          ...d.acompanantes.flatMap((a) => [a.nombre, a.pais, a.ocupacion])
        ].join(' ')
      );
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function vecinosDiaFamosos(
  dias: readonly DiaFamosos[],
  mes: number,
  dia: number
): { anterior: DiaFamosos; siguiente: DiaFamosos } {
  const idx = dias.findIndex((d) => d.mes === mes && d.dia === dia);
  if (idx === -1) {
    return { anterior: dias[dias.length - 1], siguiente: dias[0] };
  }
  const prevIdx = (idx - 1 + dias.length) % dias.length;
  const nextIdx = (idx + 1) % dias.length;
  return {
    anterior: dias[prevIdx],
    siguiente: dias[nextIdx]
  };
}

export function interlinksParaDiaFamosos(
  d: DiaFamosos,
  hubsPorSlug?: Map<string, any>
): InterlinkFamosos[] {
  const links: InterlinkFamosos[] = [];
  const signo = resolverSignoPorDiaMes(d.mes, d.dia);
  const slugMes = SLUGS_MESES[d.mes - 1];
  const nombreMes = MESES_NOMBRES_HITOS[d.mes - 1] ?? 'enero';

  links.push({
    href: `/calendario/?mes=${d.mes}&dia=${d.dia}`,
    label: `Efemérides e hitos del ${d.fechaCorta}`,
    contexto: 'Calendario perpetuo'
  });

  if (d.mes === 1) {
    links.push({
      href: `/enero/${d.dia}/`,
      label: `Mensajes de cumpleaños para el ${d.fechaCorta}`,
      contexto: 'Categoría Enero (1 al 31)'
    });
  } else if (d.mes === 12) {
    links.push({
      href: `/diciembre/${d.dia}/`,
      label: `Mensajes de cumpleaños para el ${d.fechaCorta}`,
      contexto: 'Categoría Diciembre (1 al 31)'
    });
  } else if (slugMes) {
    links.push({
      href: `/${slugMes}/`,
      label: `Dedicatorias para nacidos en ${nombreMes}`,
      contexto: 'Colección del mes'
    });
  }

  if (signo) {
    links.push({
      href: `/horoscopo/${signo.slug}/`,
      label: `${signo.simbolo} Perfil y saludos para ${signo.nombre}`,
      contexto: 'Horóscopo de cumpleaños'
    });
  }

  const paisesVistos = new Set<string>();
  const candidatosPais = [d.protagonista, ...d.acompanantes];
  for (const p of candidatosPais) {
    if (p.paisSlug && !paisesVistos.has(p.paisSlug)) {
      paisesVistos.add(p.paisSlug);
      links.push({
        href: `/hitos-historicos/${p.paisSlug}/`,
        label: `Historia nacional y efemérides de ${p.pais}`,
        contexto: 'Hitos históricos'
      });
      if (paisesVistos.size >= 2) break;
    }
  }

  const hubPorAmbito: Record<AmbitoFamoso, { slug: string; label: string; contexto: string }> = {
    cine: { slug: 'feliz-cumpleanos-amigo', label: 'Dedicatorias creativas para amigos', contexto: 'Frases por vínculo' },
    musica: { slug: 'frases-de-cumpleanos-cortas', label: 'Frases breves con ritmo para felicitar', contexto: 'Frases cortas' },
    deporte: { slug: 'feliz-cumpleanos-para-un-hermano', label: 'Saludos con fuerza para un hermano', contexto: 'Familia y equipo' },
    politica: { slug: 'feliz-cumpleanos-formal', label: 'Felicitaciones formales y respetuosas', contexto: 'Tono institucional' },
    activismo: { slug: 'motivaciones', label: 'Reflexiones y frases motivacionales', contexto: 'Inspiración diaria' },
    ciencia: { slug: 'feliz-cumpleanos-profesor', label: 'Mensajes de admiración para maestros y mentores', contexto: 'Mentores y estudio' },
    literatura: { slug: 'carta-de-cumpleanos-emotiva', label: 'Cartas largas de cumpleaños para emocionar', contexto: 'Escritura larga' }
  };

  const rec = hubPorAmbito[d.protagonista.ambito];
  if (rec && (!hubsPorSlug || hubsPorSlug.has(rec.slug))) {
    links.push({
      href: `/${rec.slug}/`,
      label: rec.label,
      contexto: rec.contexto
    });
  }

  return links;
}

const RX_INICIO_DEBIL =
  /^(El|La|Los|Las|Un|Una|Unos|Unas|Sin embargo|Además|Por otro lado|Por su parte|Asimismo|Cabe destacar|En conclusión|En resumen|No obstante|Aunque)\b/i;

const RX_ANIO_CON_PUNTO = /\b\d\.\d{3}\b/;
const RX_PLACEHOLDER = /\{[a-zA-Z0-9_]+\}/;
const RX_SLOP =
  /(sin lugar a dudas|marcó un antes y un después|dejó una huella imborrable|brilló con luz propia|vuelta al sol|proyectos lindos|en este sentido)/i;

function auditarBloqueBiografico(
  ctx: string,
  perfil: Pick<PerfilFamoso, 'nombre' | 'lead' | 'secciones' | 'hitosClave'>
): string[] {
  const errores: string[] = [];

  for (const [label, txt] of [
    ['lead0', perfil.lead[0]],
    ['lead1', perfil.lead[1]]
  ] as const) {
    if (RX_ANIO_CON_PUNTO.test(txt)) errores.push(`[${ctx}] ${label} usa año con punto`);
    if (RX_PLACEHOLDER.test(txt)) errores.push(`[${ctx}] ${label} contiene placeholder`);
    if (RX_SLOP.test(txt)) errores.push(`[${ctx}] ${label} contiene cliché vacío`);
    if (RX_INICIO_DEBIL.test(txt.trim())) {
      errores.push(`[${ctx}] ${label} inicia con artículo o muletilla débil: ${txt.slice(0, 45)}`);
    }
  }

  perfil.secciones.forEach((sec, idx) => {
    const palInter = sec.intertitulo.trim().split(/\s+/).filter(Boolean).length;
    if (palInter < 4 || sec.intertitulo.trim().length < 22) {
      errores.push(`[${ctx}] sección ${idx} intertitulo demasiado breve (debe ser frase explicativa): "${sec.intertitulo}"`);
    }
    if (RX_INICIO_DEBIL.test(sec.intertitulo.trim())) {
      errores.push(`[${ctx}] sección ${idx} intertitulo inicia con palabra débil: "${sec.intertitulo}"`);
    }
    sec.parrafos.forEach((p, pIdx) => {
      const words = p.trim().split(/\s+/).filter(Boolean).length;
      if (words < 18 || words > 85) {
        errores.push(`[${ctx}] sección ${idx} p${pIdx} extensión ${words} palabras fuera de 18–85`);
      }
      if (RX_INICIO_DEBIL.test(p.trim())) {
        errores.push(`[${ctx}] sección ${idx} p${pIdx} inicia con muletilla/artículo débil: "${p.slice(0, 45)}"`);
      }
      if (RX_ANIO_CON_PUNTO.test(p) || RX_SLOP.test(p) || RX_PLACEHOLDER.test(p)) {
        errores.push(`[${ctx}] sección ${idx} p${pIdx} falla validación de estilo`);
      }
    });
  });

  const iniciosHitos = new Set<string>();
  perfil.hitosClave.forEach((h, idx) => {
    if (RX_INICIO_DEBIL.test(h.negrita.trim())) {
      errores.push(`[${ctx}] hito ${idx} inicia con palabra débil: "${h.negrita}"`);
    }
    iniciosHitos.add(h.negrita.trim().split(/\s+/)[0].toLowerCase());
    if (RX_ANIO_CON_PUNTO.test(h.detalle) || RX_SLOP.test(h.detalle)) {
      errores.push(`[${ctx}] hito ${idx} detalle falla estilo`);
    }
  });
  if (iniciosHitos.size < 3) {
    errores.push(`[${ctx}] hitosClave repiten la misma palabra inicial`);
  }

  return errores;
}

export function auditarRedaccionFrancoDia(d: DiaFamosos): string[] {
  const errores: string[] = [];
  const ctx = `${d.mes}-${d.dia}`;

  if (d.slug !== slugFechaFamosos(d.mes, d.dia)) {
    errores.push(`[${ctx}] Slug esperado ${slugFechaFamosos(d.mes, d.dia)}, recibido ${d.slug}`);
  }
  if (d.fechaCorta !== fechaCortaFamosos(d.mes, d.dia)) {
    errores.push(`[${ctx}] fechaCorta esperada "${fechaCortaFamosos(d.mes, d.dia)}", recibida "${d.fechaCorta}"`);
  }
  if (d.seoTitle.length < 30 || d.seoTitle.length > 64) {
    errores.push(`[${ctx}] seoTitle longitud ${d.seoTitle.length} fuera de 30–64: ${d.seoTitle}`);
  }
  if (d.meta.length < 115 || d.meta.length > 162) {
    errores.push(`[${ctx}] meta longitud ${d.meta.length} fuera de 115–162: ${d.meta}`);
  }
  if (RX_INICIO_DEBIL.test(d.seoTitle.trim())) {
    errores.push(`[${ctx}] seoTitle inicia con palabra débil (pirámide horizontal): ${d.seoTitle}`);
  }
  if (RX_INICIO_DEBIL.test(d.h1.trim())) {
    errores.push(`[${ctx}] h1 inicia con palabra débil (pirámide horizontal): ${d.h1}`);
  }
  if (d.protagonista.lead[0].trim().toLowerCase().startsWith(d.h1.trim().toLowerCase())) {
    errores.push(`[${ctx}] lead[0] repite literalmente el H1`);
  }

  for (const [label, txt] of [
    ['seoTitle', d.seoTitle],
    ['h1', d.h1],
    ['meta', d.meta],
    ['resumenPortada', d.resumenPortada]
  ] as const) {
    if (RX_ANIO_CON_PUNTO.test(txt)) errores.push(`[${ctx}] ${label} usa año con punto`);
    if (RX_PLACEHOLDER.test(txt)) errores.push(`[${ctx}] ${label} contiene placeholder`);
    if (RX_SLOP.test(txt)) errores.push(`[${ctx}] ${label} contiene cliché vacío`);
  }

  errores.push(...auditarBloqueBiografico(ctx, d.protagonista));

  if (d.acompanantes.length < 1) {
    errores.push(`[${ctx}] Debe tener al menos 1 acompañante verificado`);
  }

  const slugsDia = new Set<string>([slugPersonaFamoso(d.protagonista.nombre)]);
  const h1Norm = normalizarTextoBusqueda(d.h1);
  if (!h1Norm.includes(normalizarTextoBusqueda(d.protagonista.nombre))) {
    errores.push(`[${ctx}] h1 omite al protagonista "${d.protagonista.nombre}": ${d.h1}`);
  }

  d.acompanantes.forEach((ac, idx) => {
    if (ac.nombre.trim().toLowerCase() === d.protagonista.nombre.trim().toLowerCase()) {
      errores.push(`[${ctx}] Acompañante ${idx} duplica al protagonista`);
    }
    const sl = slugPersonaFamoso(ac.nombre);
    if (slugsDia.has(sl)) {
      errores.push(`[${ctx}] Slug de persona duplicado en el día: ${sl}`);
    }
    slugsDia.add(sl);

    if (!h1Norm.includes(normalizarTextoBusqueda(ac.nombre))) {
      errores.push(`[${ctx}] h1 omite a "${ac.nombre}": ${d.h1}`);
    }

    if (ac.resena.trim().split(/\s+/).filter(Boolean).length < 22) {
      errores.push(`[${ctx}] Acompañante ${idx} reseña muy corta`);
    }
    if (RX_ANIO_CON_PUNTO.test(ac.resena) || RX_SLOP.test(ac.resena) || RX_INICIO_DEBIL.test(ac.resena.trim())) {
      errores.push(`[${ctx}] Acompañante ${idx} falla reglas de estilo/inicio`);
    }

    if (ac.lead || ac.secciones || ac.hitosClave) {
      if (!ac.lead || !ac.secciones || !ac.hitosClave) {
        errores.push(`[${ctx}] Acompañante ${idx} (${ac.nombre}) tiene perfil completo parcial; requiere lead, secciones e hitosClave`);
      } else {
        errores.push(
          ...auditarBloqueBiografico(`${ctx}:${ac.nombre}`, {
            nombre: ac.nombre,
            lead: ac.lead,
            secciones: ac.secciones,
            hitosClave: ac.hitosClave
          })
        );
      }
    }
  });

  return errores;
}
