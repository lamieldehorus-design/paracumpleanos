import fs from 'node:fs';
import path from 'node:path';
import { MESES_BANCO } from './lib/banco-meses.mjs';
import { HITOS_Y_ANUALES_BANCO } from './lib/banco-hitos-y-anuales.mjs';

function contarPalabras(s) {
  const m = String(s || '').match(/[a-z0-9áàäéèëíìïóòöúùüñ]+/gi);
  return m ? m.length : 0;
}

function normalizarClave(s) {
  return String(s || '')
    .normalize('NFC')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('es');
}

function detectarSignoEnTitulo(titulo, signos) {
  const normTit = String(titulo || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  for (const s of signos) {
    const sNorm = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (normTit.includes(sNorm)) return s;
  }
  return null;
}

function construirTextoMes(m, idxEnHub, hubIdx, usados) {
  const b = MESES_BANCO[m.categoria];
  if (!b) throw new Error(`Falta MESES_BANCO para ${m.categoria}`);

  const nAp = b.aperturas.length;
  const nCtx = b.contextos.length;
  const nMed = b.medios.length;
  const nCie = b.cierres.length;

  let intento = 0;
  while (intento < 40) {
    const k = idxEnHub + intento * 7;
    const ap = b.aperturas[(k + hubIdx) % nAp];
    const ctx = b.contextos[(k * 3 + hubIdx * 2 + Math.floor(k / nAp)) % nCtx];
    const med = b.medios[(k * 5 + hubIdx + Math.floor(k / (nAp * 2))) % nMed];
    const medAlt = b.medios[(k * 5 + hubIdx + 3 + intento) % nMed];
    const cie = b.cierres[(k * 7 + hubIdx * 5 + Math.floor(k / 5)) % nCie];

    const signo = detectarSignoEnTitulo(m.titulo, b.signos);
    const rasgo = signo
      ? b.signoRasgos[signo][(idxEnHub + intento) % b.signoRasgos[signo].length]
      : null;

    // Alternar orden apertura/contexto para que ningun bloque se sienta calcado
    const p1 = (idxEnHub + intento) % 2 === 0 ? `${ap} ${ctx}` : `${ctx} ${ap}`;
    let p2 = rasgo ? `${rasgo} ${med}` : `${med}`;
    let p3 = cie;

    let texto = `${p1}\n\n${p2}\n\n${p3}`;
    if (contarPalabras(texto) < 44) {
      p2 = `${p2} ${medAlt !== med ? medAlt : b.contextos[(k + 2) % nCtx]}`;
      texto = `${p1}\n\n${p2}\n\n${p3}`;
    }

    const clave = normalizarClave(texto);
    if (!usados.has(clave) && !texto.startsWith(m.titulo)) {
      usados.add(clave);
      return texto;
    }
    intento++;
  }
  throw new Error(`No se pudo generar texto único para ${m.slug}`);
}

function construirTextoHito(m, idxEnHub, hubIdx, usados) {
  const b = HITOS_Y_ANUALES_BANCO[m.categoria];
  if (!b) throw new Error(`Falta HITOS_Y_ANUALES_BANCO para ${m.categoria}`);

  const nAp = b.aperturas.length;
  const nDet = b.detalles.length;
  const nMed = b.medios.length;
  const nCie = b.cierres.length;

  let intento = 0;
  while (intento < 40) {
    const k = idxEnHub + intento * 11;
    const ap = b.aperturas[(k + hubIdx) % nAp];
    const det = b.detalles[(k * 3 + hubIdx * 2 + Math.floor(k / nAp)) % nDet];
    const det2 = b.detalles[(k * 3 + hubIdx * 2 + 2 + intento) % nDet];
    const med = b.medios[(k * 5 + hubIdx * 3 + Math.floor(k / 8)) % nMed];
    const cie = b.cierres[(k * 7 + hubIdx + Math.floor(k / 6)) % nCie];

    const p1 = (idxEnHub + intento) % 2 === 0 ? `${ap} ${det}` : `${det} ${ap}`;
    let p2 = med;
    if (contarPalabras(`${p1}\n\n${p2}\n\n${cie}`) < 44) {
      const med2 = b.medios[(k * 5 + hubIdx * 3 + 1 + intento) % nMed];
      p2 = med2 !== med ? `${med} ${det2 !== det ? det2 : med2}` : `${med} ${det2}`;
    }

    let texto = `${p1}\n\n${p2}\n\n${cie}`;
    if (contarPalabras(texto) < 42) {
      texto = `${p1}\n\n${p2} ${b.medios[(k + 3) % nMed]}\n\n${cie}`;
    }

    const clave = normalizarClave(texto);
    if (!usados.has(clave) && !texto.startsWith(m.titulo)) {
      usados.add(clave);
      return texto;
    }
    intento++;
  }
  throw new Error(`No se pudo generar texto único para ${m.slug}`);
}

function corregirYIlusion(str) {
  return String(str || '')
    .replace(/(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])Y\s+ilusi([oó])n/g, 'E ilusi$1n')
    .replace(/(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])y\s+ilusi([oó])n/g, 'e ilusi$1n');
}

function corregirAislados(m) {
  if (/\bbrindis brindamos\b/i.test(m.titulo) || /\bbrindis brindamos\b/i.test(m.texto)) {
    m.titulo = m.titulo.replace(/\bbrindis brindamos\b/gi, 'brindis celebramos');
    m.texto = m.texto.replace(/\bbrindis brindamos\b/gi, 'brindis celebramos');
  }
  if (m.slug === 'siguen-multiplicandose-los-motivos-hermosos-para-agradecer-tu-compania-bajo-cielo-limpio') {
    m.titulo = m.titulo.replace(/^Saludamos salud firme\b/, 'Saludamos bienestar firme');
  }
  if (m.slug === 'forja-cada-instante-con-nuevas-metas-para-todo-el-ano') {
    m.titulo = m.titulo.replace(/^Saludamos salud firme\b/, 'Saludamos tu energía firme');
  }
  if (m.slug === 'saludamos-salud-y-paz-al-estrenar-7-anos') {
    m.titulo = m.titulo.replace(/^Saludamos salud y paz\b/, 'Saludamos calma y paz');
  }
  if (/\bserenidad,\s+serenidad\b/i.test(m.titulo) || /\bserenidad,\s+serenidad\b/i.test(m.texto)) {
    m.titulo = m.titulo.replace(/\bserenidad,\s+serenidad\b/gi, 'calma, serenidad');
    m.texto = m.texto.replace(/\bserenidad,\s+serenidad\b/gi, 'calma, serenidad');
  }
}

function main() {
  const dir = path.resolve('data/categorias');
  const usados = new Set();

  // Sembrar usados con textos que NO se reescriben (g01..g10, g14..g18, sueltos)
  const archivos = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  let totalYIl = 0;

  for (const f of archivos) {
    if (/^g1[123]-/.test(f)) continue;
    const full = path.join(dir, f);
    const data = JSON.parse(fs.readFileSync(full, 'utf8'));
    let modificado = false;
    for (const reg of data) {
      if (reg.tipo !== 'mensaje') continue;
      const titAntes = reg.titulo;
      const txtAntes = reg.texto;
      reg.titulo = corregirYIlusion(reg.titulo);
      reg.texto = corregirYIlusion(reg.texto);
      corregirAislados(reg);
      if (reg.titulo !== titAntes || reg.texto !== txtAntes) {
        modificado = true;
        if (titAntes !== reg.titulo || txtAntes !== reg.texto) totalYIl++;
      }
      usados.add(normalizarClave(reg.texto));
    }
    if (modificado) {
      fs.writeFileSync(full, JSON.stringify(data));
    }
  }

  // Reescribir g11, g12, g13 conservando 100% de hubs, slugs y cantidades
  const objetivos = ['g11-meses.json', 'g12-fechas-hitos.json', 'g13-fechas-anuales.json'];
  let reescritos = 0;

  for (const f of objetivos) {
    const full = path.join(dir, f);
    const data = JSON.parse(fs.readFileSync(full, 'utf8'));
    const hubIndexMap = new Map();
    let hubCounter = 0;
    const countPerHub = new Map();

    for (const reg of data) {
      if (reg.tipo === 'hub') {
        if (!hubIndexMap.has(reg.slug)) hubIndexMap.set(reg.slug, hubCounter++);
        continue;
      }
      if (!hubIndexMap.has(reg.categoria)) hubIndexMap.set(reg.categoria, hubCounter++);
      const hIdx = hubIndexMap.get(reg.categoria);
      const idxEnHub = countPerHub.get(reg.categoria) || 0;
      countPerHub.set(reg.categoria, idxEnHub + 1);

      if (f === 'g11-meses.json') {
        reg.titulo = reg.titulo.replace(/\blogros logrados\b/i, 'logros alcanzados');
        reg.texto = construirTextoMes(reg, idxEnHub, hIdx, usados);
      } else {
        reg.texto = construirTextoHito(reg, idxEnHub, hIdx, usados);
      }
      reescritos++;
    }

    fs.writeFileSync(full, JSON.stringify(data));
  }

  console.log(`Reescritos ${reescritos} mensajes naturales en g11/g12/g13 y limpiados ${totalYIl} registros en el resto del catálogo.`);
}

main();
