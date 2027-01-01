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
  hermanasDe,
  SITIO
} from '../lib/contenido.ts';
import { obtenerCategoriasBlog } from '../lib/blog.ts';
import {
  generarUrlsSitio,
  construirMapaLastmodSitemap,
  construirMapaPrioridadesSitemap,
  generarSitemapXml
} from '../lib/catalogo.ts';
import { GUIAS_EDITORIALES } from '../data/guias.ts';
import { PAISES_HITOS } from '../data/hitos-historicos.ts';
import { ZODIACOS } from '../lib/horoscopo.ts';
import { TAROT_MAYORES_22 } from '../data/tarot-egipcio.ts';
import { DIAS_DICIEMBRE_NUMS, URLS_PUBLICACIONES_DICIEMBRE } from '../data/diciembre-dias.ts';
import { ACTUALIZADO_DICIEMBRE } from '../lib/diciembre-dias.ts';
import { DIAS_ENERO_NUMS, URLS_PUBLICACIONES_ENERO } from '../data/enero-dias.ts';
import { ACTUALIZADO_ENERO } from '../lib/enero-dias.ts';
import { URLS_FAMOSOS_BLOG } from '../data/famosos/index.ts';
import { ACTUALIZADO_FAMOSOS } from '../lib/famosos.ts';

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

  const urls = generarUrlsSitio(
    catalogo,
    slugsGuias,
    slugsSignos,
    slugsPaises,
    slugsTarot,
    DIAS_DICIEMBRE_NUMS,
    URLS_PUBLICACIONES_DICIEMBRE,
    DIAS_ENERO_NUMS,
    URLS_PUBLICACIONES_ENERO,
    URLS_FAMOSOS_BLOG
  );
  const lastmodPorUrl = construirMapaLastmodSitemap(
    catalogo,
    GUIAS_EDITORIALES,
    slugsSignos,
    slugsPaises,
    '2026-11-22',
    '2026-12-09',
    slugsTarot,
    DIAS_DICIEMBRE_NUMS,
    ACTUALIZADO_DICIEMBRE,
    URLS_PUBLICACIONES_DICIEMBRE,
    DIAS_ENERO_NUMS,
    ACTUALIZADO_ENERO,
    URLS_PUBLICACIONES_ENERO,
    URLS_FAMOSOS_BLOG,
    ACTUALIZADO_FAMOSOS
  );
  const prioridadesPorUrl = construirMapaPrioridadesSitemap(
    catalogo,
    slugsGuias,
    slugsSignos,
    slugsPaises,
    slugsTarot,
    '0.9',
    DIAS_DICIEMBRE_NUMS,
    URLS_PUBLICACIONES_DICIEMBRE,
    DIAS_ENERO_NUMS,
    URLS_PUBLICACIONES_ENERO,
    URLS_FAMOSOS_BLOG
  );
  const categoriasBlog = obtenerCategoriasBlog();
  for (const c of categoriasBlog) {
    const u = `${SITIO}${c.url}`;
    if (!urls.includes(u)) urls.push(u);
    lastmodPorUrl[u] = c.ultimaFecha;
    prioridadesPorUrl[u] = { changefreq: 'weekly', priority: '0.9' };
  }
  const xml = generarSitemapXml(urls, lastmodPorUrl, prioridadesPorUrl);

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8'
    }
  });
};
