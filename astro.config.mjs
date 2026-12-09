import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
import { build as esbuildCompile } from 'esbuild';
import { defineConfig } from 'astro/config';

function asegurarActivosPublicos() {
  const archivos = [
    'logopc.png',
    'favicon.ico',
    'favicon-16x16.png',
    'favicon-32x32.png',
    'apple-touch-icon.png',
    'android-chrome-192x192.png',
    'android-chrome-512x512.png',
    'site.webmanifest',
    'ads.txt'
  ];
  return {
    name: 'asegurar-activos-publicos',
    hooks: {
      'astro:config:setup': ({ command }) => {
        if (command === 'build') {
          process.env.PC_FAST_BUILD = '1';
        }
        const dirPublico = path.resolve('public');
        if (!fs.existsSync(dirPublico)) fs.mkdirSync(dirPublico, { recursive: true });
        for (const archivo of archivos) {
          const origen = path.resolve(archivo);
          const destino = path.resolve(dirPublico, archivo);
          if (!fs.existsSync(origen)) continue;
          const mtimeOrigen = fs.statSync(origen).mtimeMs;
          const mtimeDestino = fs.existsSync(destino) ? fs.statSync(destino).mtimeMs : 0;
          if (!fs.existsSync(destino) || mtimeOrigen > mtimeDestino) {
            fs.copyFileSync(origen, destino);
          }
        }
      },
      'astro:build:done': async ({ dir }) => {
        if (process.env.PC_FAST_BUILD !== '1') return;
        const distDir = fileURLToPath(dir);
        const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
        const cssLinks = indexHtml.match(/<link rel="stylesheet" href="\/_astro\/[^>]+>/g) || [];
        const cssLinksHtml = cssLinks.join('');

        const bundleOut = path.join(os.tmpdir(), `pc-static-renderer-${process.pid}-${Date.now()}.mjs`);
        const pluginContenido = {
          name: 'pc-contenido-fs',
          setup(buildCtx) {
            buildCtx.onLoad({ filter: /[/\\]src[/\\]lib[/\\]contenido\.ts$/ }, (args) => {
              let src = fs.readFileSync(args.path, 'utf8');
              const catDirLiteral = JSON.stringify(path.resolve('data/categorias'));
              src =
                `import fsNode from 'node:fs';\nimport pathNode from 'node:path';\n` +
                src.replace(
                  /const modulos = import\.meta\.glob\([^)]+\);[\s\S]*?\n\}\);/,
                  `const extras = [];\nfor (const f of fsNode.readdirSync(${catDirLiteral}).filter((n) => n.endsWith('.json')).sort()) {\n  extras.push(...JSON.parse(fsNode.readFileSync(pathNode.join(${catDirLiteral}, f), 'utf8')));\n}`
                );
              return { contents: src, loader: 'ts', resolveDir: path.dirname(args.path) };
            });
          }
        };

        await esbuildCompile({
          entryPoints: [path.resolve('src/lib/static-renderer.ts')],
          outfile: bundleOut,
          bundle: true,
          platform: 'node',
          format: 'esm',
          target: 'node20',
          plugins: [pluginContenido]
        });

        try {
          const totalWorkers = Math.max(1, Math.min(os.cpus().length, 4));
          const workerUrl = new URL('./scripts/worker-estaticas.mjs', import.meta.url);
          const bundleUrl = pathToFileURL(bundleOut).href;
          await Promise.all(
            Array.from({ length: totalWorkers }, (_, workerId) => {
              return new Promise((resolve, reject) => {
                const w = new Worker(workerUrl, {
                  workerData: {
                    bundlePath: bundleUrl,
                    distDir,
                    cssLinksHtml,
                    workerId,
                    totalWorkers
                  }
                });
                w.on('message', resolve);
                w.on('error', reject);
                w.on('exit', (code) => {
                  if (code !== 0) reject(new Error(`Worker ${workerId} exited with code ${code}`));
                });
              });
            })
          );
        } finally {
          fs.rmSync(bundleOut, { force: true });
        }
      }
    }
  };
}

export default defineConfig({
  site: 'https://paracumpleanos.com',
  trailingSlash: 'always',
  compressHTML: false,
  build: {
    concurrency: 16
  },
  devToolbar: {
    enabled: false
  },
  integrations: [asegurarActivosPublicos()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true
  },
  vite: {
    server: {
      allowedHosts: true
    },
    preview: {
      allowedHosts: true
    }
  }
});
