import type { APIRoute } from 'astro';
import { obtenerSidebarDatosJson } from '../lib/layout-cache.ts';

export const GET: APIRoute = () => {
  return new Response(obtenerSidebarDatosJson(), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8'
    }
  });
};
