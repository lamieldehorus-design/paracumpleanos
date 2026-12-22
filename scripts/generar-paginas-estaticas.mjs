import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build as esbuildCompile } from 'esbuild';

const distDir = path.resolve('dist');
const indexPath = path.join(distDir, 'index.html');
if (!fs.existsSync(indexPath)) {
  throw new Error(`No existe ${indexPath}; ejecutá astro build antes de generar páginas estáticas.`);
}

const indexHtml = fs.readFileSync(indexPath, 'utf8');
const cssLinks = indexHtml.match(/<link rel="stylesheet" href="\/_astro\/[^>]+>/g) || [];
const cssLinksHtml = cssLinks.join('');

const bundleOut = path.join(os.tmpdir(), `pc-static-renderer-${process.pid}-${Date.now()}.mjs`);
const catDirLiteral = JSON.stringify(path.resolve('data/categorias'));

const pluginContenido = {
  name: 'pc-contenido-fs',
  setup(buildCtx) {
    buildCtx.onLoad({ filter: /[/\\]src[/\\]lib[/\\]contenido\.ts$/ }, (args) => {
      let src = fs.readFileSync(args.path, 'utf8');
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
  const mod = await import(pathToFileURL(bundleOut).href);
  const res = mod.renderizarLoteEnWorker(distDir, cssLinksHtml, 0, 1);
  console.log(`Páginas estáticas generadas: ${res.mensajes} mensajes, ${res.paginas} páginas paginadas.`);
} finally {
  fs.rmSync(bundleOut, { force: true });
}
