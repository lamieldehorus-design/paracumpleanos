// Carga contenido.json + todos los archivos de data/categorias/*.json mediante node:fs
// (mantiene bajo consumo de RAM y compilacion rapida incluso con 1.000+ categorias y 50.000+ textos)
import fs from 'node:fs';
import path from 'node:path';
import {
  crearCatalogo,
  SITIO,
  MARCA,
  POR_PAGINA,
  RELACIONADAS,
  HERMANAS,
  GRUPOS,
  metaDe,
  nombreHub,
  migasLd,
  construirSetIndexables
} from './catalogo';

const dataDir = path.resolve(process.cwd(), 'data');
const basePath = path.join(dataDir, 'contenido.json');
const catDir = path.join(dataDir, 'categorias');

const base: any[] = JSON.parse(fs.readFileSync(basePath, 'utf8'));
const extras: any[] = [];
if (fs.existsSync(catDir)) {
  const files = fs
    .readdirSync(catDir)
    .filter((n) => n.endsWith('.json'))
    .sort();
  for (const f of files) {
    extras.push(...JSON.parse(fs.readFileSync(path.join(catDir, f), 'utf8')));
  }
}

const catalogo = crearCatalogo(base.concat(extras));

export const indexablesSet = construirSetIndexables(catalogo.todosMensajes);

export function esMensajeIndexable(registro: any): boolean {
  return Boolean(registro && registro.tipo === 'mensaje' && indexablesSet.has(registro.slug));
}

export const {
  contenido,
  hubs,
  todosMensajes,
  hubsPorSlug,
  mensajesPorCategoria,
  hubsPorGrupo,
  hubsPorDestinatario,
  hubsPrincipales,
  mensajesDe,
  hubDe,
  relacionadasDe,
  hermanasDe
} = catalogo;

export {
  catalogo,
  SITIO,
  MARCA,
  POR_PAGINA,
  RELACIONADAS,
  HERMANAS,
  GRUPOS,
  metaDe,
  nombreHub,
  migasLd,
};
