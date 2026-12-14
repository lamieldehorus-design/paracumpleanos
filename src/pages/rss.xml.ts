import type { APIRoute } from 'astro';
import { hubs, mensajesDe } from '../lib/contenido.ts';
import { GUIAS_EDITORIALES } from '../data/guias.ts';
import { FAMOSOS_366, URL_BLOG_FAMOSOS } from '../data/famosos/index.ts';
import { ACTUALIZADO_FAMOSOS, urlDiaFamosos } from '../lib/famosos.ts';
import { generarRssXml } from '../lib/google-notify.ts';

export const GET: APIRoute = () => {
  const itemsFamosos = [
    {
      url: URL_BLOG_FAMOSOS,
      titulo: 'Cumpleaños de famosos: calendario anual de 366 días y biografías',
      descripcion:
        'Archivo editorial con figuras mundiales del cine, música, deporte, política, activismo, ciencia y literatura para cada día del año.',
      fecha: ACTUALIZADO_FAMOSOS
    },
    ...FAMOSOS_366.filter((d) => d.dia === 1 || d.dia === 15)
      .slice(0, 19)
      .map((d) => ({
        url: urlDiaFamosos(d.mes, d.dia),
        titulo: d.seoTitle,
        descripcion: d.meta,
        fecha: ACTUALIZADO_FAMOSOS
      }))
  ];
  const xml = generarRssXml(hubs, mensajesDe, new Date(), GUIAS_EDITORIALES, itemsFamosos);
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8'
    }
  });
};
