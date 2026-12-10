import type { APIRoute } from 'astro';
import {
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
} from '../lib/contenido.ts';
import {
  construirUrlsPilaresCategorias,
  construirMapaLastmodSitemap,
  construirMapaPrioridadesSitemap,
  generarSitemapXml
} from '../lib/catalogo.ts';
import { GUIAS_EDITORIALES } from '../data/guias.ts';
import { PAISES_HITOS } from '../data/hitos-historicos.ts';
import { ZODIACOS } from '../lib/horoscopo.ts';
import { TAROT_MAYORES_22 } from '../data/tarot-egipcio.ts';
import { DIAS_DICIEMBRE_NUMS } from '../data/diciembre-dias.ts';
import { ACTUALIZADO_DICIEMBRE } from '../lib/diciembre-dias.ts';

export const GET: APIRoute = () => {
  const catalogo = {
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
  };
  const slugsGuias = GUIAS_EDITORIALES.map((g) => g.slug);
  const slugsSignos = ZODIACOS.map((s) => s.slug);
  const slugsPaises = PAISES_HITOS.map((p) => p.slug);
  const slugsTarot = TAROT_MAYORES_22.map((a) => a.slug);

  const urlsPilares = construirUrlsPilaresCategorias(catalogo, true, true);
  const lastmodPorUrl = construirMapaLastmodSitemap(
    catalogo,
    GUIAS_EDITORIALES,
    slugsSignos,
    slugsPaises,
    '2026-11-22',
    '2026-12-09',
    slugsTarot,
    DIAS_DICIEMBRE_NUMS,
    ACTUALIZADO_DICIEMBRE
  );
  const prioridadesPilares = construirMapaPrioridadesSitemap(
    catalogo,
    slugsGuias,
    slugsSignos,
    slugsPaises,
    slugsTarot,
    '0.95',
    DIAS_DICIEMBRE_NUMS
  );
  const xml = generarSitemapXml(urlsPilares, lastmodPorUrl, prioridadesPilares);

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8'
    }
  });
};
