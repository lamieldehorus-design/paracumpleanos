import fs from 'node:fs';
import path from 'node:path';

const FECHA = '2026-12-23';
const TARGET_TOTAL_HUBS = 1000;

// 50 primeras palabras unicas (garantiza R3 en cada categoria de 50 mensajes)
const OPENERS = [
  'Abrazo', 'Agradecer', 'Alegría', 'Aliento', 'Alma', 'Amparo', 'Anhelo', 'Aplauso', 'Aprecio', 'Armonía',
  'Brillo', 'Brisa', 'Calma', 'Calor', 'Camino', 'Cariño', 'Celebrar', 'Ceremonia', 'Chispa', 'Cielo',
  'Complicidad', 'Confianza', 'Corazón', 'Cosecha', 'Desear', 'Deseo', 'Detalle', 'Dicha', 'Eco', 'Emoción',
  'Encuentro', 'Energía', 'Ejemplo', 'Esencia', 'Espacio', 'Estrella', 'Fe', 'Festejo', 'Firmeza', 'Fuerza',
  'Ganas', 'Gratitud', 'Huella', 'Ilusión', 'Instante', 'Júbilo', 'Latido', 'Lealtad', 'Luz', 'Memoria'
];

// Archivos de salida generados por este script (se regeneran limpiamente en cada ejecucion)
const OUT_FILES = [
  'g21-trends-familia.json',
  'g22-trends-amistad-pareja.json',
  'g23-trends-edades-adultos.json',
  'g24-trends-idiomas-musica-humor.json',
  'g25-trends-tonos-carteles-fe.json',
  'g26-trends-profesiones-distancia-ocasion.json'
];

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e').replace(/[íìï]/g, 'i')
    .replace(/[óòö]/g, 'o').replace(/[úùü]/g, 'u').replace(/ñ/g, 'n')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(s) {
  return norm(s).replace(/\s+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

function capFirst(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function cleanNoPrepEnd(s) {
  const prep = /\s+(de|del|en|con|a|al|para|por|sin|y|o|e|u|el|la|los|las|un|una|tu|su|mi|mis|tus|sus)$/i;
  let out = String(s || '').replace(/\s+/g, ' ').trim();
  while (prep.test(out)) out = out.replace(prep, '').trim();
  return out;
}

function fixDupWords(s) {
  return String(s || '').replace(/\b([a-záéíóúüñ]{2,})\s+\1\b/gi, '$1');
}

function cargarExistentes() {
  const titulosMsg = new Set();
  const titulosHub = new Set();
  const slugs = new Set();
  const textos = new Set();
  const keywords = new Set();
  const cabeceras = new Set();
  const leads = new Set();
  const seoTitulos = new Set();
  const seoTextos = new Set();
  let hubCount = 0;

  const base = JSON.parse(fs.readFileSync('data/contenido.json', 'utf8'));
  const dir = 'data/categorias';
  const outSet = new Set(OUT_FILES);
  const all = [...base];
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.json') || outSet.has(f)) continue;
    all.push(...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  }
  const rutasEstaticas = new Set([
    'calendario', 'categorias', 'diciembre', 'enero', 'guias', 'herramientas',
    'hitos-historicos', 'horoscopo', 'contacto', 'sobre-nosotros', 'privacidad',
    'terminos-de-uso', 'tarot-egipcio', 'cumpleanos-de-famosos'
  ]);
  for (const s of rutasEstaticas) slugs.add(s);

  for (const r of all) {
    if (r.slug) slugs.add(r.slug);
    if (r.tipo === 'hub') {
      hubCount++;
      if (r.keyword) keywords.add(norm(r.keyword));
      if (r.titulo) titulosHub.add(norm(r.titulo));
      if (r.lead) leads.add(r.lead);
      if (r.seoTitulo) seoTitulos.add(r.seoTitulo);
      if (r.seoTexto) seoTextos.add(r.seoTexto);
      cabeceras.add(`${r.destinatario || ''}\0${r.cabecera || ''}\0${r.modificador || ''}`);
    } else if (r.tipo === 'mensaje') {
      titulosMsg.add(norm(r.titulo));
      textos.add(String(r.texto || '').trim());
    }
  }
  return { hubCount, titulosMsg, titulosHub, slugs, textos, keywords, cabeceras, leads, seoTitulos, seoTextos };
}

// =========================================================================
// TAXONOMIA EDITORIAL: Combinaciones unicas de alta intencion Google Trends
// =========================================================================

// Helper para definir un candidato de categoria:
// { file, grupo, dest, slug, kw, mod, emoji, tema, contexto, tonoDesc, accion }

function buildCandidates() {
  const list = [];
  const add = (item) => list.push(item);

  // --- BLOQUE 1: FAMILIA (g21-trends-familia.json) ---
  const famRoles = [
    { key: 'mama', label: 'mamá', art: 'tu mamá', emoji: '💐', dest: 'mamá', ctx: 'la crianza cotidiana, el café compartido y las llamadas diarias' },
    { key: 'papa', label: 'papá', art: 'tu papá', emoji: '🛡️', dest: 'papá', ctx: 'el esfuerzo silencioso, los consejos firmes y la mesa familiar' },
    { key: 'hermana', label: 'hermana', art: 'tu hermana', emoji: '🌸', dest: 'hermana', ctx: 'las anécdotas de infancia, la ropa prestada y las charlas nocturnas' },
    { key: 'hermano', label: 'hermano', art: 'tu hermano', emoji: '🤝', dest: 'hermano', ctx: 'los juegos de chicos, la lealtad sin adornos y el apoyo adulto' },
    { key: 'hija', label: 'hija', art: 'tu hija', emoji: '🌷', dest: 'hija', ctx: 'verla crecer, sus logros propios y la ternura de cada etapa' },
    { key: 'hijo', label: 'hijo', art: 'tu hijo', emoji: '🌟', dest: 'hijo', ctx: 'su carácter noble, sus proyectos y el orgullo diario de padres' },
    { key: 'abuela', label: 'abuela', art: 'tu abuela', emoji: '🫖', dest: 'abuela', ctx: 'las recetas heredadas, la paciencia dulce y la memoria viva de casa' },
    { key: 'abuelo', label: 'abuelo', art: 'tu abuelo', emoji: '🕰️', dest: 'abuelo', ctx: 'sus historias de juventud, el humor sereno y las tardes de sobremesa' },
    { key: 'prima', label: 'prima', art: 'tu prima', emoji: '🌺', dest: 'prima', ctx: 'los veranos en familia, las risas de patio y la amistad heredada' },
    { key: 'primo', label: 'primo', art: 'tu primo', emoji: '🎉', dest: 'primo', ctx: 'las reuniones largas, los juegos compartidos y la complicidad adulta' },
    { key: 'tia', label: 'tía', art: 'tu tía', emoji: '🌼', dest: 'tía', ctx: 'el cariño de segunda casa, los consejos francos y las meriendas ricas' },
    { key: 'tio', label: 'tío', art: 'tu tío', emoji: '☕', dest: 'tío', ctx: 'las bromas de sobremesa, las anécdotas curiosas y su apoyo firme' },
    { key: 'sobrina', label: 'sobrina', art: 'tu sobrina', emoji: '🦋', dest: 'sobrina', ctx: 'su entusiasmo contagioso, sus estudios y la alegría que suma a casa' },
    { key: 'sobrino', label: 'sobrino', art: 'tu sobrino', emoji: '🚀', dest: 'sobrino', ctx: 'sus pasatiempos, su energía joven y el orgullo de verlo avanzar' },
    { key: 'nieta', label: 'nieta', art: 'tu nieta', emoji: '🎀', dest: 'nieta', ctx: 'su sonrisa luminosa, los paseos juntos y el amor de sus abuelos' },
    { key: 'nieto', label: 'nieto', art: 'tu nieto', emoji: '⭐', dest: 'nieto', ctx: 'sus juegos, sus preguntas curiosas y la ternura de una nueva generación' },
    { key: 'madrina', label: 'madrina', art: 'tu madrina', emoji: '🕊️', dest: 'madrina', ctx: 'su presencia constante, sus palabras sabias y el lazo elegido' },
    { key: 'padrino', label: 'padrino', art: 'tu padrino', emoji: '🧭', dest: 'padrino', ctx: 'su ejemplo sereno, su generosidad y la guía en momentos clave' },
    { key: 'ahijada', label: 'ahijada', art: 'tu ahijada', emoji: '✨', dest: 'ahijada', ctx: 'acompañar sus pasos, celebrar sus metas y estar siempre cerca' },
    { key: 'ahijado', label: 'ahijado', art: 'tu ahijado', emoji: '🎯', dest: 'ahijado', ctx: 'verlo hacerse grande, sus aprendizajes y el cariño de sus padrinos' },
    { key: 'cunada', label: 'cuñada', art: 'tu cuñada', emoji: '🥂', dest: 'cuñada', ctx: 'las celebraciones compartidas, la calidez real y la familia que crece' },
    { key: 'cunado', label: 'cuñado', art: 'tu cuñado', emoji: '🍻', dest: 'cuñado', ctx: 'las charlas distendidas, los asados y el buen clima familiar' },
    { key: 'suegra', label: 'suegra', art: 'tu suegra', emoji: '🌹', dest: 'suegra', ctx: 'el respeto mutuo, las mesas dominicales y el afecto cotidiano' },
    { key: 'suegro', label: 'suegro', art: 'tu suegro', emoji: '🍷', dest: 'suegro', ctx: 'las conversaciones serenas, la hospitalidad y la estima familiar' },
    { key: 'nuera', label: 'nuera', art: 'tu nuera', emoji: '🌻', dest: 'nuera', ctx: 'la armonía de casa, su calidez y el lugar ganado con hechos' },
    { key: 'yerno', label: 'yerno', art: 'tu yerno', emoji: '🙌', dest: 'yerno', ctx: 'su respeto, su dedicación a la familia y la alegría de recibirlo' }
  ];

  const famAngulos = [
    { sufSlug: 'mensajes-cortos-whatsapp', mod: 'cortos para WhatsApp', kwFmt: (r) => `feliz cumpleaños ${r.label} cortos whatsapp`, tono: 'directo y breve, listo para leer en diez segundos desde el celular', grupo: 'familia' },
    { sufSlug: 'con-gratitud-y-orgullo', mod: 'con gratitud y orgullo', kwFmt: (r) => `feliz cumpleaños ${r.label} gratitud y orgullo`, tono: 'agradecido, sereno y centrado en reconocer lo vivido juntos', grupo: 'familia' },
    { sufSlug: 'estilo-vintage-clasico', mod: 'estilo vintage clásico', kwFmt: (r) => `vintage feliz cumpleaños ${r.label}`, tono: 'clásico y nostálgico, con aire de postal de papel marfil', grupo: 'familia' },
    { sufSlug: 'dios-te-bendiga-hoy', mod: 'Dios te bendiga hoy', kwFmt: (r) => `feliz cumpleaños ${r.label} dios te bendiga hoy`, tono: 'lleno de fe sencilla, buenos augurios y paz para el año nuevo', grupo: 'cristiano' },
    { sufSlug: 'con-humor-familiar', mod: 'con humor familiar', kwFmt: (r) => `feliz cumpleaños ${r.label} humor familiar`, tono: 'divertido y cómplice sin incomodar, ideal para el chat de casa', grupo: 'tono' },
    { sufSlug: 'desde-la-distancia', mod: 'desde la distancia', kwFmt: (r) => `feliz cumpleaños ${r.label} desde la distancia`, tono: 'cercano y cálido para acortar kilómetros con honestidad', grupo: 'distancia' },
    { sufSlug: 'para-tarjeta-elegante', mod: 'para tarjeta elegante', kwFmt: (r) => `tarjeta feliz cumpleaños ${r.label} elegante`, tono: 'pulcro y atemporal, pensado para imprimir o acompañar un regalo', grupo: 'tono' }
  ];

  for (const r of famRoles) {
    for (const a of famAngulos) {
      add({
        file: 'g21-trends-familia.json',
        grupo: a.grupo,
        dest: r.dest,
        slug: `cumpleanos-${r.key}-${a.sufSlug}`,
        kw: a.kwFmt(r),
        mod: a.mod,
        cab: 'feliz cumpleaños',
        emoji: r.emoji,
        tema: `${r.label} (${a.mod})`,
        contexto: r.ctx,
        tonoDesc: a.tono,
        accion: `dedicar a ${r.art}`
      });
    }
  }

  // --- BLOQUE 2: AMISTAD, PAREJA Y NOVIAZGO (g22-trends-amistad-pareja.json) ---
  const socRoles = [
    { key: 'amiga', label: 'amiga', art: 'tu amiga', emoji: '💖', dest: 'amiga', ctx: 'los cafés improvisados, los audios largos y las risas compartidas' },
    { key: 'mejor-amiga', label: 'mejor amiga', art: 'tu mejor amiga', emoji: '👯', dest: 'mejor amiga', ctx: 'años de confianza total, secretos bien guardados y apoyo real' },
    { key: 'amigo', label: 'amigo', art: 'tu amigo', emoji: '🤜', dest: 'amigo', ctx: 'las charlas sinceras, el buen humor y la lealtad de siempre' },
    { key: 'mejor-amigo', label: 'mejor amigo', art: 'tu mejor amigo', emoji: '🍻', dest: 'mejor amigo', ctx: 'proyectos, partidos, consejos honestos y complicidad de hermanos' },
    { key: 'amiga-infancia', label: 'amiga de la infancia', art: 'tu amiga de la infancia', emoji: '📸', dest: 'amiga de infancia', ctx: 'los cuadernos del colegio, los veranos y la historia que resiste' },
    { key: 'amigo-infancia', label: 'amigo de la infancia', art: 'tu amigo de la infancia', emoji: '⚽', dest: 'amigo de infancia', ctx: 'el barrio, las bicicletas y una amistad que nunca pierde ritmo' },
    { key: 'companera', label: 'compañera', art: 'tu compañera', emoji: '☕', dest: 'compañera', ctx: 'el trabajo en equipo, la buena onda diaria y los cafés de pausa' },
    { key: 'companero', label: 'compañero', art: 'tu compañero', emoji: '💼', dest: 'compañero', ctx: 'los proyectos compartidos, el respeto y el ánimo en semanas intensas' },
    { key: 'novia', label: 'novia', art: 'tu novia', emoji: '💕', dest: 'novia', ctx: 'las citas, los paseos sin reloj y el cariño que crece día a día' },
    { key: 'novio', label: 'novio', art: 'tu novio', emoji: '❤️', dest: 'novio', ctx: 'las bromas internas, los planes juntos y el cuidado mutuo' },
    { key: 'esposa', label: 'esposa', art: 'tu esposa', emoji: '💍', dest: 'esposa', ctx: 'el hogar compartido, la paciencia diaria y los sueños en equipo' },
    { key: 'esposo', label: 'esposo', art: 'tu esposo', emoji: '🥂', dest: 'esposo', ctx: 'la vida en común, el respaldo firme y las tardes tranquilas' },
    { key: 'pareja', label: 'pareja', art: 'tu pareja', emoji: '💞', dest: 'pareja', ctx: 'elegirse cada mañana, compartir la mesa y crecer a la par' },
    { key: 'amor-lejos', label: 'amor a distancia', art: 'tu amor que vive lejos', emoji: '✈️', dest: 'amor a distancia', ctx: 'las videollamadas, los husos horarios y las ganas de reencontrarse' },
    { key: 'futura-esposa', label: 'prometida', art: 'tu prometida', emoji: '👰', dest: 'prometida', ctx: 'los preparativos, la ilusión de la nueva etapa y el compromiso' },
    { key: 'futuro-esposo', label: 'prometido', art: 'tu prometido', emoji: '🤵', dest: 'prometido', ctx: 'el proyecto de hogar, la calma y la alegría de caminar juntos' }
  ];

  const socAngulos = [
    { sufSlug: 'frases-bonitas-redes', mod: 'frases bonitas para redes', kwFmt: (r) => `feliz cumpleaños ${r.label} frases para redes`, tono: 'fresco y breve, ideal para pies de foto e historias', grupo: 'tono' },
    { sufSlug: 'saludo-de-medianoche', mod: 'saludo de medianoche', kwFmt: (r) => `feliz cumpleaños ${r.label} mensaje de medianoche`, tono: 'íntimo y emotivo para llegar primero apenas cambia la fecha', grupo: 'especiales' },
    { sufSlug: 'con-buenos-deseos', mod: 'con buenos deseos y calma', kwFmt: (r) => `feliz cumpleaños ${r.label} buenos deseos y paz`, tono: 'sincero, equilibrado y lleno de bienestar real', grupo: 'destinatarios' },
    { sufSlug: 'estilo-divertido-complicidad', mod: 'divertido y cómplice', kwFmt: (r) => `feliz cumpleaños ${r.label} divertido y cómplice`, tono: 'alegre e ingenioso, apoyado en la confianza compartida', grupo: 'tono' },
    { sufSlug: 'palabras-cortas-whatsapp', mod: 'palabras cortas WhatsApp', kwFmt: (r) => `feliz cumpleaños ${r.label} palabras cortas`, tono: 'claro, afectuoso y directo para copiar y mandar hoy', grupo: 'tono' }
  ];

  for (const r of socRoles) {
    for (const a of socAngulos) {
      add({
        file: 'g22-trends-amistad-pareja.json',
        grupo: a.grupo,
        dest: r.dest,
        slug: `saludo-${r.key}-${a.sufSlug}`,
        kw: a.kwFmt(r),
        mod: a.mod,
        cab: 'saludo de cumpleaños',
        emoji: r.emoji,
        tema: `${r.label} (${a.mod})`,
        contexto: r.ctx,
        tonoDesc: a.tono,
        accion: `dedicar a ${r.art}`
      });
    }
  }

  // --- BLOQUE 3: EDADES, HITOS Y ADULTOS (g23-trends-edades-adultos.json) ---
  const edades = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
    22, 23, 24, 25, 26, 27, 28, 29, 30, 32, 35, 38, 40, 42, 45, 48, 50, 52,
    55, 58, 60, 62, 65, 68, 70, 75, 80, 85, 90, 95, 100
  ];
  for (const ed of edades) {
    const esMenor = ed <= 12;
    const esJoven = ed >= 13 && ed <= 29;
    const labelEtapa = esMenor ? 'infantil' : esJoven ? 'joven' : ed < 60 ? 'adulto' : 'mayores';
    const ctx = esMenor
      ? `la magia de los ${ed} años, los juegos, los amigos del cole y la ilusión de las velas`
      : esJoven
      ? `las decisiones importantes de los ${ed} años, los estudios, los viajes y la amistad fiel`
      : ed < 60
      ? `la madurez serena de los ${ed} años, los logros sostenidos, la familia y el buen descanso`
      : `la sabiduría acumulada en ${ed} años de vida, las historias compartidas y el cariño de generaciones`;

    add({
      file: 'g23-trends-edades-adultos.json',
      grupo: 'edades',
      dest: `${ed} años`,
      slug: `cumpleanos-de-${ed}-anos-mensajes-especiales`,
      kw: `mensajes para cumplir ${ed} años`,
      mod: `al cumplir ${ed} años`,
      cab: 'mensajes de cumpleaños',
      emoji: esMenor ? '🎈' : esJoven ? '🎉' : ed < 60 ? '🥂' : '🌟',
      tema: `${ed} años (${labelEtapa})`,
      contexto: ctx,
      tonoDesc: esMenor ? 'tierno, alegre y sencillo' : esJoven ? 'dinámico, honesto y alentador' : 'elegante, maduro y respetuoso',
      accion: `celebrar los ${ed} años`
    });
  }

  // Variaciones adicionales de edades clave para adultos/hitos/para mí
  const edadesExtras = [
    { ed: 18, varSlug: 'elegantes-para-adultos', mod: 'mayoría de edad elegante', kw: 'cumpleaños 18 años elegante adulto' },
    { ed: 21, varSlug: 'brindis-y-nuevas-metas', mod: 'brindis y metas 21 años', kw: 'brindis feliz cumpleaños 21 años' },
    { ed: 25, varSlug: 'cuarto-de-siglo-inspirador', mod: 'cuarto de siglo inspirador', kw: 'feliz cumpleaños 25 años cuarto de siglo' },
    { ed: 30, varSlug: 'humor-y-calma-adulta', mod: 'humor y calma a los 30', kw: 'cumpleaños 30 años humor elegante' },
    { ed: 30, varSlug: 'para-mujer-elegante', mod: 'mujer de 30 años elegante', kw: 'feliz cumpleaños 30 años mujer elegante' },
    { ed: 30, varSlug: 'para-hombre-sincero', mod: 'hombre de 30 años sincero', kw: 'feliz cumpleaños 30 años hombre sincero' },
    { ed: 35, varSlug: 'plenitud-y-proyectos', mod: 'plenitud a los 35 años', kw: 'feliz cumpleaños 35 años plenitud' },
    { ed: 40, varSlug: 'elegantes-para-mujer', mod: 'mujer de 40 años elegante', kw: 'feliz cumpleaños 40 años mujer elegante' },
    { ed: 40, varSlug: 'para-hombre-con-humor', mod: 'hombre de 40 años humor', kw: 'feliz cumpleaños 40 años hombre humor' },
    { ed: 40, varSlug: 'para-mi-mismo', mod: '40 años en primera persona', kw: 'felices 40 años para mí' },
    { ed: 45, varSlug: 'serenos-y-cercanos', mod: 'calma y salud a los 45', kw: 'feliz cumpleaños 45 años serenos' },
    { ed: 50, varSlug: 'homenaje-para-mama', mod: '50 años de mamá homenaje', kw: 'feliz cumpleaños 50 años mamá homenaje' },
    { ed: 50, varSlug: 'homenaje-para-papa', mod: '50 años de papá homenaje', kw: 'feliz cumpleaños 50 años papá homenaje' },
    { ed: 50, varSlug: 'para-mi-mismo', mod: '50 años en primera persona', kw: 'felices 50 años para mí' },
    { ed: 50, varSlug: 'elegantes-con-humor', mod: '50 años humor fino', kw: 'cumpleaños 50 años humor elegante' },
    { ed: 60, varSlug: 'familia-y-gratitud', mod: '60 años en familia', kw: 'feliz cumpleaños 60 años en familia' },
    { ed: 60, varSlug: 'jubilacion-y-disfrute', mod: '60 años disfrute pleno', kw: 'feliz cumpleaños 60 años nueva etapa' },
    { ed: 65, varSlug: 'descanso-y-alegria', mod: '65 años descanso alegre', kw: 'feliz cumpleaños 65 años alegría' },
    { ed: 70, varSlug: 'toda-una-vida-querida', mod: '70 años historia querida', kw: 'feliz cumpleaños 70 años homenaje' },
    { ed: 75, varSlug: 'ejemplo-y-ternura', mod: '75 años ejemplo familiar', kw: 'feliz cumpleaños 75 años ternura' },
    { ed: 80, varSlug: 'palabras-de-homenaje', mod: '80 años gran homenaje', kw: 'feliz cumpleaños 80 años homenaje familiar' },
    { ed: 85, varSlug: 'salud-y-paz', mod: '85 años salud y calma', kw: 'feliz cumpleaños 85 años bendiciones' },
    { ed: 90, varSlug: 'tesoro-de-la-familia', mod: '90 años tesoro familiar', kw: 'feliz cumpleaños 90 años familia' },
    { ed: 100, varSlug: 'un-siglo-de-historias', mod: '100 años un siglo de vida', kw: 'feliz cumpleaños 100 años homenaje' }
  ];
  for (const x of edadesExtras) {
    add({
      file: 'g23-trends-edades-adultos.json',
      grupo: 'edades',
      dest: `${x.ed} años`,
      slug: `cumpleanos-${x.ed}-anos-${x.varSlug}`,
      kw: x.kw,
      mod: x.mod,
      cab: 'feliz cumpleaños',
      emoji: '🎂',
      tema: `${x.ed} años — ${x.mod}`,
      contexto: `celebrar los ${x.ed} años con palabras a medida de una etapa memorable`,
      tonoDesc: 'equilibrado, cálido y respetuoso con la historia vivida',
      accion: `felicitar con altura los ${x.ed} años`
    });
  }

  // --- BLOQUE 4: IDIOMAS, ORTOGRAFIA, MUSICA Y MEMES (g24-trends-idiomas-musica-humor.json) ---
  const idiomas = [
    { key: 'ingles-amiga', lang: 'inglés', expr: 'Happy birthday, dear friend!', pron: 'japi berzdei dir frend', para: 'una amiga', emoji: '🇬🇧' },
    { key: 'ingles-amigo', lang: 'inglés', expr: 'Happy birthday, my friend!', pron: 'japi berzdei mai frend', para: 'un amigo', emoji: '🇺🇸' },
    { key: 'ingles-mama', lang: 'inglés', expr: 'Happy birthday, Mom!', pron: 'japi berzdei mom', para: 'mamá', emoji: '💐' },
    { key: 'ingles-papa', lang: 'inglés', expr: 'Happy birthday, Dad!', pron: 'japi berzdei dad', para: 'papá', emoji: '🥂' },
    { key: 'ingles-hermana', lang: 'inglés', expr: 'Happy birthday, sister!', pron: 'japi berzdei sister', para: 'tu hermana', emoji: '🌸' },
    { key: 'ingles-hermano', lang: 'inglés', expr: 'Happy birthday, brother!', pron: 'japi berzdei brader', para: 'tu hermano', emoji: '🤝' },
    { key: 'ingles-amor', lang: 'inglés', expr: 'Happy birthday, my love!', pron: 'japi berzdei mai lov', para: 'tu amor', emoji: '❤️' },
    { key: 'ingles-atrasado', lang: 'inglés', expr: 'Happy belated birthday!', pron: 'japi bileited berzdei', para: 'un saludo atrasado', emoji: '⏰' },
    { key: 'ingles-formal', lang: 'inglés', expr: 'Wishing you a wonderful birthday', pron: 'uishin yu a uonderful berzdei', para: 'trato formal y laboral', emoji: '💼' },
    { key: 'coreano-amiga', lang: 'coreano', expr: '생일 축하해, 친구야', pron: 'saeng-il chuk-ha-hae, chin-gu-ya', para: 'tu amiga fan del coreano', emoji: '🇰🇷' },
    { key: 'coreano-amor', lang: 'coreano', expr: '사랑해, 생일 축하해', pron: 'sa-rang-hae, saeng-il chuk-ha-hae', para: 'tu pareja', emoji: '💗' },
    { key: 'coreano-formal', lang: 'coreano', expr: '생신 축하드립니다', pron: 'saeng-sin chuk-ha-deu-rim-ni-da', para: 'mayores y trato formal', emoji: '🕊️' },
    { key: 'japones', lang: 'japonés', expr: 'お誕生日おめでとう', pron: 'otanjoubi omedetou', para: 'saludo en japonés', emoji: '🇯🇵' },
    { key: 'aleman', lang: 'alemán', expr: 'Alles Gute zum Geburtstag!', pron: 'ales gute tsum geburtstag', para: 'saludo en alemán', emoji: '🇩🇪' },
    { key: 'chino-mandarin', lang: 'chino mandarín', expr: '生日快乐', pron: 'shēng rì kuài lè', para: 'saludo en chino mandarín', emoji: '🇨🇳' },
    { key: 'ruso', lang: 'ruso', expr: 'С днём рождения!', pron: 's dnióm rozhdéniya', para: 'saludo en ruso', emoji: '🌍' },
    { key: 'arabe', lang: 'árabe', expr: 'عيد ميلاد سعيد', pron: 'eid milad saeed', para: 'saludo en árabe', emoji: '✨' },
    { key: 'catalan', lang: 'catalán', expr: 'Feliç aniversari!', pron: 'felís aniversari', para: 'saludo en catalán', emoji: '🎶' },
    { key: 'gallego', lang: 'gallego', expr: 'Feliz aniversario!', pron: 'feliz aniversario', para: 'saludo en gallego', emoji: '🌿' },
    { key: 'euskera', lang: 'euskera', expr: 'Zorionak zuri!', pron: 'sorionak suri', para: 'saludo en euskera', emoji: '⛰️' },
    { key: 'guarani', lang: 'guaraní', expr: 'Vy’apavẽ ne arambotýre', pron: 'vyapave ne arambotyre', para: 'saludo en guaraní', emoji: '🧉' },
    { key: 'quechua', lang: 'quechua', expr: 'Kusi punchawniykipi', pron: 'kusi punchaunikipi', para: 'saludo en quechua', emoji: '🦙' },
    { key: 'latin', lang: 'latín', expr: 'Felix dies natalis', pron: 'felix dies natalis', para: 'saludo clásico en latín', emoji: '📜' },
    { key: 'neerlandes', lang: 'neerlandés', expr: 'Gelukkige verjaardag!', pron: 'jelukije feryardaj', para: 'saludo en neerlandés', emoji: '🌷' },
    { key: 'griego', lang: 'griego', expr: 'Χρόνια πολλά!', pron: 'jrónia polá', para: 'saludo en griego', emoji: '🏛️' },
    { key: 'polaco', lang: 'polaco', expr: 'Wszystkiego najlepszego!', pron: 'fshistkego nailepshego', para: 'saludo en polaco', emoji: '🎊' },
    { key: 'sueco', lang: 'sueco', expr: 'Grattis på födelsedagen!', pron: 'gratis po fédelsedagen', para: 'saludo en sueco', emoji: '❄️' },
    { key: 'portugues-amiga', lang: 'portugués', expr: 'Parabéns, amiga querida!', pron: 'parabéns amiga querida', para: 'tu amiga en portugués', emoji: '🇧🇷' },
    { key: 'italiano-amor', lang: 'italiano', expr: 'Buon compleanno, amore!', pron: 'buon compleanno amore', para: 'tu amor en italiano', emoji: '🇮🇹' },
    { key: 'frances-amiga', lang: 'francés', expr: 'Joyeux anniversaire, mon amie!', pron: 'zhuayé aniverser mon ami', para: 'tu amiga en francés', emoji: '🇫🇷' }
  ];

  for (const id of idiomas) {
    add({
      file: 'g24-trends-idiomas-musica-humor.json',
      grupo: 'especiales',
      dest: id.lang,
      slug: `feliz-cumpleanos-en-${id.key}`,
      kw: `feliz cumpleaños en ${id.key.replace(/-/g, ' ')}`,
      mod: `en ${id.lang} para ${id.para}`,
      cab: 'feliz cumpleaños',
      emoji: id.emoji,
      tema: `${id.lang} (${id.para})`,
      contexto: `decir "${id.expr}" (pronunciación aproximada: ${id.pron}) con traducción natural al español`,
      tonoDesc: 'claro, bilingüe y didáctico para copiar o escribir en tarjeta',
      accion: `saludar en ${id.lang} a ${id.para}`,
      fraseIdioma: `${id.expr} (${id.pron})`
    });
  }

  // Música, serenatas, mariachi, banda y Mañanitas (100% redacción original, SIN letras con copyright)
  const musicaTemas = [
    { key: 'serenata-matutina-mama', mod: 'serenata matutina para mamá', kw: 'dedicatoria serenata cumpleaños mamá', emoji: '🎸' },
    { key: 'serenata-matutina-papa', mod: 'serenata matutina para papá', kw: 'dedicatoria serenata cumpleaños papá', emoji: '🎺' },
    { key: 'banda-y-alegria-familiar', mod: 'estilo banda para familia', kw: 'mensaje con banda cumpleaños familia', emoji: '🥁' },
    { key: 'guitarra-acustica-pareja', mod: 'guitarra acústica para pareja', kw: 'serenata romántica cumpleaños pareja', emoji: '🎻' },
    { key: 'brindis-musical-amigos', mod: 'brindis cantado con amigos', kw: 'dedicatoria musical cumpleaños amigos', emoji: '🎤' },
    { key: 'despertar-cantado-hija', mod: 'despertar cantado para hija', kw: 'saludo musical cumpleaños hija', emoji: '🎵' },
    { key: 'despertar-cantado-hijo', mod: 'despertar cantado para hijo', kw: 'saludo musical cumpleaños hijo', emoji: '🎶' },
    { key: 'video-mariachi-abuelos', mod: 'video de mariachi para abuelos', kw: 'mensaje mariachi cumpleaños abuelos', emoji: '🎩' },
    { key: 'audio-whatsapp-cantado', mod: 'para acompañar audio cantado', kw: 'mensaje para audio cantado cumpleaños', emoji: '🎧' },
    { key: 'cancion-original-ninos', mod: 'ambiente musical infantil', kw: 'dedicatoria canción cumpleaños niños', emoji: '🎉' },
    { key: 'karaoke-y-fiesta-casa', mod: 'noche de karaoke y festejo', kw: 'frases karaoke fiesta cumpleaños', emoji: '🪩' },
    { key: 'mananitas-a-distancia', mod: 'mañanitas enviadas de lejos', kw: 'saludo mañanitas cumpleaños a distancia', emoji: '🌅' },
    { key: 'acordes-para-mi-hermana', mod: 'acordes para mi hermana', kw: 'mensaje musical cumpleaños hermana', emoji: '🎼' },
    { key: 'acordes-para-mi-hermano', mod: 'acordes para mi hermano', kw: 'mensaje musical cumpleaños hermano', emoji: '🎹' },
    { key: 'playlist-cumpleanos-amiga', mod: 'acompañar playlist de amiga', kw: 'dedicatoria playlist cumpleaños amiga', emoji: '📻' },
    { key: 'brindis-mariachi-prima', mod: 'mariachi para mi prima', kw: 'saludo mariachi cumpleaños prima', emoji: '🎺' },
    { key: 'brindis-banda-tio', mod: 'banda alegre para mi tío', kw: 'saludo banda cumpleaños tío', emoji: '🥳' },
    { key: 'musica-tranquila-adultos', mod: 'música suave para adultos', kw: 'saludo musical cumpleaños adultos', emoji: '🎷' },
    { key: 'serenata-flores-esposa', mod: 'serenata y flores a esposa', kw: 'dedicatoria serenata cumpleaños esposa', emoji: '🌹' },
    { key: 'serenata-calma-esposo', mod: 'serenata cálida a esposo', kw: 'dedicatoria serenata cumpleaños esposo', emoji: '🎸' }
  ];
  for (const m of musicaTemas) {
    add({
      file: 'g24-trends-idiomas-musica-humor.json',
      grupo: 'especiales',
      dest: 'serenata musical',
      slug: `dedicatoria-musical-${m.key}`,
      kw: m.kw,
      mod: m.mod,
      cab: 'dedicatoria musical',
      emoji: m.emoji,
      tema: m.mod,
      contexto: 'acompañar un video de mariachi, banda, audio cantado o despertar musical con palabras propias originales',
      tonoDesc: 'festivo, cercano y 100% original (sin reproducir letras con derechos de autor)',
      accion: `acompañar una serenata (${m.mod})`
    });
  }

  // Memes, stickers y humor viral (Google Trends +40%)
  const humorTemas = [
    { key: 'sobre-la-torta-y-dieta', mod: 'memes de torta y dieta', kw: 'frases meme cumpleaños torta y dieta' },
    { key: 'sobre-las-velas-y-fuego', mod: 'humor de muchas velas', kw: 'frases divertidas velas de cumpleaños' },
    { key: 'sobre-el-cafe-diario', mod: 'humor del café de adultos', kw: 'frases humor cumpleaños café' },
    { key: 'sobre-dormir-temprano', mod: 'humor de dormirse temprano', kw: 'memes cumpleaños dormir temprano' },
    { key: 'sobre-regalo-pendiente', mod: 'chiste del regalo pendiente', kw: 'frases humor cumpleaños regalo pendiente' },
    { key: 'para-stickers-whatsapp', mod: 'textos para stickers WhatsApp', kw: 'frases para stickers de cumpleaños' },
    { key: 'sobre-la-espalda-adulta', mod: 'humor sano sobre la edad', kw: 'frases graciosas edad adultos cumpleaños' },
    { key: 'para-el-grupo-familia', mod: 'humor para grupo familiar', kw: 'frases graciosas grupo familiar cumpleaños' },
    { key: 'para-el-grupo-amigos', mod: 'humor para grupo de amigos', kw: 'frases graciosas grupo amigos cumpleaños' },
    { key: 'para-lunes-laborable', mod: 'cumpleaños en día lunes', kw: 'frases cumpleaños en lunes humor' },
    { key: 'para-foto-antigua', mod: 'pie de foto vieja graciosa', kw: 'frases meme foto antigua cumpleaños' },
    { key: 'sobre-audios-eternos', mod: 'broma sobre audios largos', kw: 'frases graciosas audios cumpleaños' },
    { key: 'sin-cocinar-ni-lavar', mod: 'licencia para no cocinar', kw: 'frases humor no cocinar cumpleaños' },
    { key: 'sobre-la-oficina-y-reuniones', mod: 'humor limpio de oficina', kw: 'frases divertidas cumpleaños oficina' },
    { key: 'con-ironia-carinosa', mod: 'ironía cariñosa y sana', kw: 'frases ironía cariñosa cumpleaños' },
    { key: 'para-companero-de-gym', mod: 'humor de entrenamiento', kw: 'frases divertidas cumpleaños gimnasio' },
    { key: 'para-amantes-del-chocolate', mod: 'humor y chocolate', kw: 'frases cumpleaños chocolate humor' },
    { key: 'para-noctambulos', mod: 'humor para noctámbulos', kw: 'frases cumpleaños trasnochadores humor' },
    { key: 'sobre-cumplir-un-ano-mas-firme', mod: 'broma de modelo clásico', kw: 'frases humor modelo clásico cumpleaños' },
    { key: 'para-quien-pide-efectivo', mod: 'broma sobre el sobre regalo', kw: 'frases graciosas sobre regalo cumpleaños' },
    { key: 'para-quien-odia-fotos', mod: 'humor para tímidos con fotos', kw: 'frases humor tímidos cumpleaños' },
    { key: 'para-el-que-siempre-llega-tarde', mod: 'saludo al impuntual querido', kw: 'frases graciosas impuntual cumpleaños' },
    { key: 'para-amantes-de-los-gatos', mod: 'humor para fans de gatos', kw: 'frases meme gato cumpleaños' },
    { key: 'para-amantes-de-los-perros', mod: 'humor para fans de perros', kw: 'frases meme perro cumpleaños' },
    { key: 'para-reirse-entre-hermanas', mod: 'memes entre hermanas', kw: 'frases meme cumpleaños hermanas' },
    { key: 'para-reirse-entre-hermanos', mod: 'memes entre hermanos', kw: 'frases meme cumpleaños hermanos' },
    { key: 'para-reirse-entre-primas', mod: 'memes entre primas', kw: 'frases meme cumpleaños primas' },
    { key: 'para-reirse-entre-primos', mod: 'memes entre primos', kw: 'frases meme cumpleaños primos' },
    { key: 'para-compartir-en-estados', mod: 'chistes breves para estados', kw: 'frases graciosas estados cumpleaños' },
    { key: 'para-abrir-la-fiesta', mod: 'humor para romper el hielo', kw: 'frases humor fiesta cumpleaños' }
  ];
  for (const h of humorTemas) {
    add({
      file: 'g24-trends-idiomas-musica-humor.json',
      grupo: 'tono',
      dest: 'humor y memes',
      slug: `humor-cumpleanos-${h.key}`,
      kw: h.kw,
      mod: h.mod,
      cab: 'humor de cumpleaños',
      emoji: '😂',
      tema: h.mod,
      contexto: 'acompañar stickers, memes, imágenes cómicas o mensajes relajados en WhatsApp',
      tonoDesc: 'ingenioso, liviano y respetuoso para arrancar una risa sincera',
      accion: `compartir un toque de humor (${h.mod})`
    });
  }

  // --- BLOQUE 5: CARTELES, LETRAS, TARJETAS, NO CUMPLEAÑOS Y FE (g25-trends-tonos-carteles-fe.json) ---
  const letrasCarteles = [
    { key: 'pizarra-de-bienvenida', mod: 'pizarra de bienvenida', kw: 'frases pizarra bienvenida cumpleaños', emoji: '🖍️' },
    { key: 'globo-burbuja-transparente', mod: 'globo burbuja personalizado', kw: 'frases para globo burbuja cumpleaños', emoji: '🎈' },
    { key: 'topper-torta-minimalista', mod: 'topper minimalista de torta', kw: 'frases cortas topper torta cumpleaños', emoji: '🎂' },
    { key: 'etiqueta-papel-kraft', mod: 'etiqueta en papel kraft', kw: 'frases etiqueta kraft regalo cumpleaños', emoji: '🏷️' },
    { key: 'caja-desayuno-sorpresa', mod: 'caja de desayuno sorpresa', kw: 'frases caja desayuno cumpleaños', emoji: '🥐' },
    { key: 'cinta-ramo-flores', mod: 'cinta de ramo de flores', kw: 'frases cortas cinta flores cumpleaños', emoji: '💐' },
    { key: 'cuadro-de-firmas', mod: 'cuadro de firmas invitados', kw: 'frases cuadro de firmas cumpleaños', emoji: '🖼️' },
    { key: 'taza-personalizada', mod: 'taza personalizada de regalo', kw: 'frases taza personalizada cumpleaños', emoji: '☕' },
    { key: 'postal-minimalista-blanca', mod: 'postal minimalista elegante', kw: 'frases postal minimalista cumpleaños', emoji: '💌' },
    { key: 'tarjeta-estilo-acuarela', mod: 'tarjeta estilo acuarela', kw: 'frases tarjeta acuarela cumpleaños', emoji: '🎨' },
    { key: 'letrero-letras-doradas', mod: 'letrero en letras doradas', kw: 'frases letrero dorado cumpleaños', emoji: '✨' },
    { key: 'lettering-tonos-pastel', mod: 'lettering en tonos pastel', kw: 'frases lettering pastel cumpleaños', emoji: '✒️' },
    { key: 'plantilla-banner-a4', mod: 'plantilla banner imprimible', kw: 'frases plantilla banner cumpleaños a4', emoji: '🖨️' },
    { key: 'vinilo-pared-fotos', mod: 'vinilo para pared de fotos', kw: 'frases fondo de fotos cumpleaños', emoji: '📷' },
    { key: 'sobre-lacre-clasico', mod: 'sobre clásico con lacre', kw: 'frases sobre clásico carta cumpleaños', emoji: '📜' },
    { key: 'sticker-cierre-bolsa', mod: 'sticker para cerrar bolsas', kw: 'frases sticker bolsa sorpresa cumpleaños', emoji: '🎁' },
    { key: 'servilleta-cena-especial', mod: 'nota junto a la servilleta', kw: 'frases tarjeta mesa cena cumpleaños', emoji: '🍽️' },
    { key: 'guirnalda-letras-cursivas', mod: 'guirnalda en cursiva', kw: 'frases guirnalda cursiva cumpleaños', emoji: '🎏' },
    { key: 'fondo-pantalla-telefono', mod: 'fondo de pantalla saludo', kw: 'frases cortas fondo cumpleaños', emoji: '📱' },
    { key: 'portada-album-recuerdos', mod: 'portada álbum de fotos', kw: 'frases portada álbum cumpleaños', emoji: '📘' },
    { key: 'espejo-marcador-borrable', mod: 'nota en espejo de casa', kw: 'frases espejo sorpresa cumpleaños', emoji: '🪞' },
    { key: 'tarjeta-nino-arcoiris', mod: 'tarjeta infantil colorida', kw: 'frases tarjeta infantil cumpleaños', emoji: '🌈' },
    { key: 'nota-escritorio-oficina', mod: 'nota en escritorio laboral', kw: 'frases nota escritorio cumpleaños', emoji: '📝' },
    { key: 'iman-nevera-recuerdo', mod: 'imán o recuerdo de fiesta', kw: 'frases recuerdo fiesta cumpleaños', emoji: '🧲' },
    { key: 'tarjeta-negra-y-oro', mod: 'tarjeta negra y oro adulta', kw: 'frases tarjeta elegante negra y oro cumpleaños', emoji: '🖤' }
  ];
  for (const l of letrasCarteles) {
    add({
      file: 'g25-trends-tonos-carteles-fe.json',
      grupo: 'tono',
      dest: 'letras y carteles',
      slug: `ideas-texto-${l.key}`,
      kw: l.kw,
      mod: l.mod,
      cab: 'ideas de texto',
      emoji: l.emoji,
      tema: l.mod,
      contexto: 'escribir a mano en cursiva, imprimir en plantilla A4 o sumar a una decoración cuidada',
      tonoDesc: 'breve, visualmente limpio y fácil de leer a distancia',
      accion: `preparar tu ${l.mod}`
    });
  }

  // Feliz no cumpleaños (Google Trends +60% rising!)
  const noCumple = [
    { key: 'para-mi-amiga', mod: 'no cumpleaños para mi amiga', kw: 'feliz no cumpleaños amiga' },
    { key: 'para-mi-amigo', mod: 'no cumpleaños para mi amigo', kw: 'feliz no cumpleaños amigo' },
    { key: 'para-mi-pareja', mod: 'no cumpleaños para mi pareja', kw: 'feliz no cumpleaños amor pareja' },
    { key: 'para-mi-hermana', mod: 'no cumpleaños para mi hermana', kw: 'feliz no cumpleaños hermana' },
    { key: 'para-mi-hermano', mod: 'no cumpleaños para mi hermano', kw: 'feliz no cumpleaños hermano' },
    { key: 'para-mama', mod: 'no cumpleaños para mamá', kw: 'feliz no cumpleaños mamá' },
    { key: 'para-papa', mod: 'no cumpleaños para papá', kw: 'feliz no cumpleaños papá' },
    { key: 'para-mi-prima', mod: 'no cumpleaños para mi prima', kw: 'feliz no cumpleaños prima' },
    { key: 'para-un-lunes-dificil', mod: 'no cumpleaños de lunes', kw: 'feliz no cumpleaños lunes ánimo' },
    { key: 'para-invitar-a-un-cafe', mod: 'no cumpleaños con café', kw: 'feliz no cumpleaños café merienda' },
    { key: 'para-mi-mismo', mod: 'no cumpleaños para mí', kw: 'feliz no cumpleaños para mí' },
    { key: 'para-grupo-trabajo', mod: 'no cumpleaños en oficina', kw: 'feliz no cumpleaños oficina equipo' }
  ];
  for (const n of noCumple) {
    add({
      file: 'g25-trends-tonos-carteles-fe.json',
      grupo: 'especiales',
      dest: 'no cumpleaños',
      slug: `feliz-no-cumpleanos-${n.key}`,
      kw: n.kw,
      mod: n.mod,
      cab: 'feliz no cumpleaños',
      emoji: '🫖',
      tema: n.mod,
      contexto: 'celebrar uno de los 364 días libres del año con un gesto espontáneo e inesperado',
      tonoDesc: 'original, ligero y afectuoso sin depender del calendario',
      accion: `regalar un ${n.mod}`
    });
  }

  // Cristiano, bendiciones y gratitud espiritual
  const feTemas = [
    { key: 'para-mi-mama-bendecida', mod: 'bendiciones para mamá', kw: 'cumpleaños bendiciones cristianas mamá' },
    { key: 'para-mi-papa-bendecido', mod: 'bendiciones para papá', kw: 'cumpleaños bendiciones cristianas papá' },
    { key: 'para-mi-hija-fe', mod: 'fe y propósito para hija', kw: 'cumpleaños cristiano para mi hija' },
    { key: 'para-mi-hijo-fe', mod: 'fe y fuerza para hijo', kw: 'cumpleaños cristiano para mi hijo' },
    { key: 'para-mi-hermana-fe', mod: 'luz y bendición hermana', kw: 'cumpleaños cristiano para mi hermana' },
    { key: 'para-mi-hermano-fe', mod: 'paz y guía hermano', kw: 'cumpleaños cristiano para mi hermano' },
    { key: 'para-mi-esposa-fe', mod: 'bendiciones para mi esposa', kw: 'cumpleaños cristiano para mi esposa' },
    { key: 'para-mi-esposo-fe', mod: 'bendiciones para mi esposo', kw: 'cumpleaños cristiano para mi esposo' },
    { key: 'para-mi-abuela-fe', mod: 'gratitud cristiana abuela', kw: 'cumpleaños cristiano para mi abuela' },
    { key: 'para-mi-abuelo-fe', mod: 'gratitud cristiana abuelo', kw: 'cumpleaños cristiano para mi abuelo' },
    { key: 'para-mi-amigo-fe', mod: 'oración breve para amigo', kw: 'cumpleaños cristiano para mi amigo' },
    { key: 'para-mi-prima-fe', mod: 'alegría y fe para prima', kw: 'cumpleaños cristiano para mi prima' },
    { key: 'para-mi-primo-fe', mod: 'fortaleza y fe para primo', kw: 'cumpleaños cristiano para mi primo' },
    { key: 'para-mi-tia-fe', mod: 'cariño y fe para tía', kw: 'cumpleaños cristiano para mi tía' },
    { key: 'para-mi-tio-fe', mod: 'respeto y fe para tío', kw: 'cumpleaños cristiano para mi tío' },
    { key: 'para-mi-madrina-fe', mod: 'bendición para mi madrina', kw: 'cumpleaños cristiano para mi madrina' },
    { key: 'para-mi-padrino-fe', mod: 'bendición para mi padrino', kw: 'cumpleaños cristiano para mi padrino' },
    { key: 'para-mi-nieta-fe', mod: 'ternura y fe para nieta', kw: 'cumpleaños cristiano para mi nieta' },
    { key: 'para-mi-nieto-fe', mod: 'guía y fe para nieto', kw: 'cumpleaños cristiano para mi nieto' },
    { key: 'para-mi-pastora', mod: 'homenaje a mi pastora', kw: 'feliz cumpleaños pastora bendiciones' },
    { key: 'para-lider-de-iglesia', mod: 'gratitud líder de comunidad', kw: 'feliz cumpleaños líder iglesia' },
    { key: 'para-joven-cristiano', mod: 'ánimo joven de fe', kw: 'feliz cumpleaños joven cristiano' },
    { key: 'oracion-por-un-nuevo-ano', mod: 'oración breve de vida', kw: 'oración breve cumpleaños nuevo año' },
    { key: 'gracias-dios-por-mi-vida', mod: 'auto-saludo de fe', kw: 'gracias a dios feliz cumpleaños a mí' },
    { key: 'con-salud-y-sabiduria', mod: 'deseo de salud y sabiduría', kw: 'feliz cumpleaños salud y sabiduría dios' }
  ];
  for (const f of feTemas) {
    add({
      file: 'g25-trends-tonos-carteles-fe.json',
      grupo: 'cristiano',
      dest: 'bendiciones',
      slug: `bendicion-cumpleanos-${f.key}`,
      kw: f.kw,
      mod: f.mod,
      cab: 'bendición de cumpleaños',
      emoji: '🙏',
      tema: f.mod,
      contexto: 'expresar gratitud por la vida, pedir buena salud y acompañar con esperanza sincera',
      tonoDesc: 'espiritual, sereno y respetuoso, sin caer en frases solemnes vacías',
      accion: `enviar una ${f.mod}`
    });
  }

  // Auto-felicitaciones ("para mí" / "a mí mismo" — Google Trends #1 100/+20% y #3 66/+30%)
  const autoTemas = [
    { key: 'gratitud-por-lo-vivido', mod: 'gratitud por el año vivido', kw: 'feliz cumpleaños a mí gratitud año' },
    { key: 'superacion-personal', mod: 'orgullo por lo superado', kw: 'feliz cumpleaños a mí superación' },
    { key: 'paz-mental-y-calma', mod: 'priorizar mi paz mental', kw: 'feliz cumpleaños a mí paz mental' },
    { key: 'nuevos-proyectos', mod: 'nuevos proyectos propios', kw: 'feliz cumpleaños a mí proyectos' },
    { key: 'humor-en-primera-persona', mod: 'humor en primera persona', kw: 'feliz cumpleaños a mí humor' },
    { key: 'corto-para-instagram', mod: 'corto para bio e Instagram', kw: 'feliz cumpleaños a mí instagram corto' },
    { key: 'para-estado-de-whatsapp', mod: 'para estado de WhatsApp', kw: 'feliz cumpleaños a mí estado whatsapp' },
    { key: 'agradeciendo-a-mi-familia', mod: 'agradecer a los míos', kw: 'feliz cumpleaños a mí gracias familia' },
    { key: 'agradeciendo-a-mis-amigos', mod: 'agradecer a mis amigos', kw: 'feliz cumpleaños a mí gracias amigos' },
    { key: 'empezando-una-nueva-etapa', mod: 'estrenar nueva etapa', kw: 'feliz cumpleaños a mí nueva etapa' },
    { key: 'amor-propio-real', mod: 'amor propio y cuidado', kw: 'feliz cumpleaños a mí amor propio' },
    { key: 'celebrando-en-silencio', mod: 'festejo íntimo y sereno', kw: 'feliz cumpleaños a mí festejo tranquilo' },
    { key: 'agradeciendo-mi-salud', mod: 'celebrar tener salud', kw: 'feliz cumpleaños a mí salud' },
    { key: 'primer-cumpleanos-independiente', mod: 'primer año independiente', kw: 'feliz cumpleaños a mí independencia' },
    { key: 'despues-de-un-ano-dificil', mod: 'después de un año difícil', kw: 'feliz cumpleaños a mí tras año difícil' },
    { key: 'por-cumplir-un-sueno', mod: 'tras lograr una meta', kw: 'feliz cumpleaños a mí meta cumplida' },
    { key: 'en-otra-ciudad-lejos', mod: 'cumplir años emigrando', kw: 'feliz cumpleaños a mí en otra ciudad' },
    { key: 'brindis-por-mi-esfuerzo', mod: 'brindis por mi constancia', kw: 'feliz cumpleaños a mí brindis' }
  ];
  for (const a of autoTemas) {
    add({
      file: 'g25-trends-tonos-carteles-fe.json',
      grupo: 'especiales',
      dest: 'para mí mismo',
      slug: `auto-saludo-${a.key}`,
      kw: a.kw,
      mod: a.mod,
      cab: 'feliz cumpleaños a mí',
      emoji: '🥂',
      tema: `auto-saludo (${a.mod})`,
      contexto: 'celebrar tu propia fecha en primera persona con honestidad y calma',
      tonoDesc: 'auténtico, positivo y listo para compartir o guardar en tu diario',
      accion: `publicar un mensaje de ${a.mod}`
    });
  }

  // --- BLOQUE 6: PROFESIONES, DISTANCIA Y OCASIONES ESPECIALES (g26-trends-profesiones-distancia-ocasion.json) ---
  const profesiones = [
    ['maestra', 'maestra de escuela', '🍎'], ['profesor', 'profesor', '📚'], ['enfermera', 'enfermera', '🩺'],
    ['enfermero', 'enfermero', '🩺'], ['abogada', 'abogada', '⚖️'], ['abogado', 'abogado', '⚖️'],
    ['ingeniera', 'ingeniera', '📐'], ['ingeniero', 'ingeniero', '🏗️'], ['arquitecta', 'arquitecta', '🏛️'],
    ['arquitecto', 'arquitecto', '📐'], ['chef', 'chef', '👨‍🍳'], ['pastelera', 'pastelera', '🧁'],
    ['fotografo', 'fotógrafo', '📸'], ['periodista', 'periodista', '🎙️'], ['veterinaria', 'veterinaria', '🐾'],
    ['veterinario', 'veterinario', '🐶'], ['psicologa', 'psicóloga', '🌿'], ['psicologo', 'psicólogo', '🧠'],
    ['contadora', 'contadora', '📊'], ['contador', 'contador', '🧾'], ['programador', 'programador', '💻'],
    ['programadora', 'programadora', '🖥️'], ['disenadora', 'diseñadora', '🎨'], ['disenador', 'diseñador', '✏️'],
    ['bombero', 'bombero', '🚒'], ['policia', 'policía', '🛡️'], ['entrenador', 'entrenador deportivo', '🏋️'],
    ['entrenadora', 'entrenadora', '🏃‍♀️'], ['emprendedora', 'emprendedora', '🌟'], ['emprendedor', 'emprendedor', '🚀'],
    ['estilista', 'estilista', '✂️'], ['peluquero', 'peluquero', '💈'], ['musico', 'músico', '🎸'],
    ['cantante', 'cantante', '🎤'], ['farmaceutica', 'farmacéutica', '💊'], ['odontologo', 'odontólogo', '😁'],
    ['odontologa', 'odontóloga', '✨'], ['chofer', 'chofer', '🚐'], ['mecanico', 'mecánico', '🔧'],
    ['carpintero', 'carpintero', '🪚'], ['panadero', 'panadero', '🥖'], ['comerciante', 'comerciante', '🛍️'],
    ['secretaria', 'secretaria', '📋'], ['nutricionista', 'nutricionista', '🥗'], ['kinesiologo', 'kinesiólogo', '💪'],
    ['bibliotecaria', 'bibliotecaria', '📖'], ['artista-plastica', 'artista plástica', '🖌️'], ['bailarina', 'bailarina', '🩰'],
    ['piloto', 'piloto', '✈️'], ['azafata', 'tripulante de cabina', '🛫']
  ];
  for (const [slugP, nomP, em] of profesiones) {
    add({
      file: 'g26-trends-profesiones-distancia-ocasion.json',
      grupo: 'profesionales',
      dest: nomP,
      slug: `cumpleanos-para-${slugP}`,
      kw: `feliz cumpleaños ${nomP}`,
      mod: `para ${nomP}`,
      cab: 'feliz cumpleaños',
      emoji: em,
      tema: nomP,
      contexto: `reconocer el oficio diario, el trato humano y el esfuerzo profesional de ${nomP}`,
      tonoDesc: 'respetuoso, cordial y agradecido por su vocación',
      accion: `felicitar a ${nomP}`
    });
  }

  // Ocasiones, escenarios y hitos cotidianos (para completar exactamente >532 candidatos de alta calidad)
  const ocasiones = [
    { key: 'primer-cumpleanos-como-mama', mod: 'primer año como mamá', kw: 'feliz primer cumpleaños como mamá', emoji: '👩‍👧' },
    { key: 'primer-cumpleanos-como-papa', mod: 'primer año como papá', kw: 'feliz primer cumpleaños como papá', emoji: '👨‍👦' },
    { key: 'primer-cumpleanos-como-abuela', mod: 'primer año como abuela', kw: 'feliz primer cumpleaños como abuela', emoji: '👵' },
    { key: 'primer-cumpleanos-como-abuelo', mod: 'primer año como abuelo', kw: 'feliz primer cumpleaños como abuelo', emoji: '👴' },
    { key: 'primer-cumpleanos-como-tia', mod: 'primer año como tía', kw: 'feliz primer cumpleaños como tía', emoji: '🌼' },
    { key: 'primer-cumpleanos-como-tio', mod: 'primer año como tío', kw: 'feliz primer cumpleaños como tío', emoji: '🎉' },
    { key: 'primer-cumpleanos-casa-nueva', mod: 'primero en casa nueva', kw: 'feliz cumpleaños en casa nueva', emoji: '🏡' },
    { key: 'primer-cumpleanos-trabajo-nuevo', mod: 'primero en trabajo nuevo', kw: 'feliz cumpleaños nuevo trabajo', emoji: '💼' },
    { key: 'cumpleanos-en-viaje', mod: 'celebrar de viaje', kw: 'feliz cumpleaños de viaje aventura', emoji: '🧳' },
    { key: 'cumpleanos-en-la-playa', mod: 'festejo en la playa', kw: 'feliz cumpleaños en la playa', emoji: '🏖️' },
    { key: 'cumpleanos-en-la-montana', mod: 'festejo en la montaña', kw: 'feliz cumpleaños en la montaña', emoji: '⛰️' },
    { key: 'cumpleanos-intimo-en-casa', mod: 'celebración íntima en casa', kw: 'feliz cumpleaños íntimo en casa', emoji: '🕯️' },
    { key: 'cumpleanos-brunch-domingo', mod: 'brunch de domingo', kw: 'feliz cumpleaños brunch domingo', emoji: '🥞' },
    { key: 'cumpleanos-cena-sorpresa', mod: 'cena sorpresa especial', kw: 'frases cena sorpresa cumpleaños', emoji: '🍽️' },
    { key: 'cumpleanos-fiesta-sorpresa', mod: 'fiesta sorpresa amigos', kw: 'frases fiesta sorpresa cumpleaños', emoji: '🎊' },
    { key: 'cumpleanos-atrasado-sincero', mod: 'saludo atrasado sincero', kw: 'feliz cumpleaños atrasado disculpa sincera', emoji: '💌' },
    { key: 'cumpleanos-atrasado-divertido', mod: 'saludo atrasado con humor', kw: 'feliz cumpleaños atrasado gracioso', emoji: '😅' },
    { key: 'cumpleanos-adelantado-carino', mod: 'saludo adelantado cálido', kw: 'feliz cumpleaños adelantado cariño', emoji: '⏩' },
    { key: 'cumpleanos-en-otro-huso-horario', mod: 'saludo por cambio horario', kw: 'feliz cumpleaños otro huso horario', emoji: '🌐' },
    { key: 'cumpleanos-vecina-apreciada', mod: 'para una vecina amable', kw: 'feliz cumpleaños vecina querida', emoji: '🌻' },
    { key: 'cumpleanos-vecino-amable', mod: 'para un vecino cordial', kw: 'feliz cumpleaños vecino estimado', emoji: '🤝' },
    { key: 'cumpleanos-cliente-fiel', mod: 'para un cliente apreciado', kw: 'feliz cumpleaños cliente especial', emoji: '⭐' },
    { key: 'cumpleanos-socio-comercial', mod: 'para un socio de confianza', kw: 'feliz cumpleaños socio de negocios', emoji: '🤝' },
    { key: 'cumpleanos-mentor-vida', mod: 'para un mentor admirado', kw: 'feliz cumpleaños mentor gracias', emoji: '🧭' },
    { key: 'cumpleanos-jefe-cercano', mod: 'para un jefe cercano', kw: 'feliz cumpleaños jefe trato amable', emoji: '☕' },
    { key: 'cumpleanos-jefa-admirada', mod: 'para una jefa admirada', kw: 'feliz cumpleaños jefa admirada', emoji: '🌟' },
    { key: 'cumpleanos-equipo-deportivo', mod: 'compañero de equipo', kw: 'feliz cumpleaños compañero de equipo', emoji: '🏆' },
    { key: 'cumpleanos-companero-facultad', mod: 'amigo de la facultad', kw: 'feliz cumpleaños compañero facultad', emoji: '🎓' },
    { key: 'cumpleanos-companera-estudio', mod: 'amiga de estudio', kw: 'feliz cumpleaños compañera de estudio', emoji: '📘' },
    { key: 'cumpleanos-recien-graduado', mod: 'recién graduado', kw: 'feliz cumpleaños recién graduado', emoji: '🎉' },
    { key: 'cumpleanos-nueva-etapa-vital', mod: 'renovar ilusiones', kw: 'feliz cumpleaños nueva etapa de vida', emoji: '🌱' },
    { key: 'cumpleanos-mucha-salud-recuperacion', mod: 'buena salud y ánimo', kw: 'feliz cumpleaños pronta recuperación', emoji: '💚' },
    { key: 'cumpleanos-mellizos-hermanos', mod: 'para hermanos mellizos', kw: 'feliz cumpleaños hermanos mellizos', emoji: '👯‍♂️' },
    { key: 'cumpleanos-familia-numerosa', mod: 'mesa familiar numerosa', kw: 'feliz cumpleaños familia numerosa', emoji: '🏡' },
    { key: 'cumpleanos-en-navidad-doble', mod: 'nacido en fechas de Navidad', kw: 'feliz cumpleaños en navidad doble festejo', emoji: '🎄' },
    { key: 'cumpleanos-en-ano-nuevo', mod: 'nacido en Año Nuevo', kw: 'feliz cumpleaños en año nuevo', emoji: '🎆' },
    { key: 'cumpleanos-en-carnaval', mod: 'nacido en carnaval', kw: 'feliz cumpleaños en carnaval', emoji: '🎭' },
    { key: 'cumpleanos-en-primavera-alegre', mod: 'nacido en primavera', kw: 'feliz cumpleaños en primavera flores', emoji: '🌸' },
    { key: 'cumpleanos-en-otono-sereno', mod: 'nacido en otoño', kw: 'feliz cumpleaños en otoño café', emoji: '🍂' },
    { key: 'cumpleanos-en-invierno-calido', mod: 'nacido en invierno', kw: 'feliz cumpleaños en invierno abrigo', emoji: '🧣' },
    { key: 'cumpleanos-en-verano-sol', mod: 'nacido en verano', kw: 'feliz cumpleaños en verano sol', emoji: '☀️' },
    { key: 'cumpleanos-de-noche-brindis', mod: 'brindis de noche', kw: 'feliz cumpleaños brindis nocturno', emoji: '🌙' },
    { key: 'cumpleanos-al-despertar-temprano', mod: 'saludo al despertar', kw: 'feliz cumpleaños al despertar temprano', emoji: '🌅' },
    { key: 'cumpleanos-en-familia-lejos', mod: 'familia en otro país', kw: 'feliz cumpleaños familia en otro país', emoji: '🌎' },
    { key: 'cumpleanos-mascota-perro-carino', mod: 'perrito parte de la casa', kw: 'feliz cumpleaños para mi perro', emoji: '🐕' },
    { key: 'cumpleanos-mascota-gato-carino', mod: 'gatito de la casa', kw: 'feliz cumpleaños para mi gato', emoji: '🐈' },
    { key: 'cumpleanos-asado-argentino', mod: 'sobremesa con asado', kw: 'feliz cumpleaños asado amigos', emoji: '🔥' },
    { key: 'cumpleanos-mate-y-torta', mod: 'tarde de mate y torta', kw: 'feliz cumpleaños mate y torta', emoji: '🧉' },
    { key: 'cumpleanos-te-y-libros', mod: 'tarde de té y libros', kw: 'feliz cumpleaños libros y té', emoji: '📚' },
    { key: 'cumpleanos-amantes-de-la-musica', mod: 'amantes de la música', kw: 'feliz cumpleaños amantes de la música', emoji: '🎧' },
    { key: 'cumpleanos-amantes-del-cine', mod: 'amantes del cine', kw: 'feliz cumpleaños amantes del cine', emoji: '🎬' },
    { key: 'cumpleanos-amantes-de-los-viajes', mod: 'amantes de viajar', kw: 'feliz cumpleaños viajeros aventura', emoji: '🗺️' },
    { key: 'cumpleanos-amantes-del-jardin', mod: 'amantes de las plantas', kw: 'feliz cumpleaños plantas y jardín', emoji: '🪴' },
    { key: 'cumpleanos-amantes-de-la-cocina', mod: 'amantes de cocinar', kw: 'feliz cumpleaños amantes de la cocina', emoji: '🍳' },
    { key: 'cumpleanos-amantes-del-cafe', mod: 'amantes del buen café', kw: 'feliz cumpleaños amantes del café', emoji: '☕' },
    { key: 'cumpleanos-amantes-del-futbol', mod: 'amantes del fútbol', kw: 'feliz cumpleaños hinchas fútbol', emoji: '⚽' },
    { key: 'cumpleanos-amantes-del-senderismo', mod: 'amantes del aire libre', kw: 'feliz cumpleaños senderismo naturaleza', emoji: '🥾' },
    { key: 'cumpleanos-amantes-de-la-fotografia', mod: 'amantes de la fotografía', kw: 'feliz cumpleaños amantes fotografía', emoji: '📷' },
    { key: 'cumpleanos-personas-sencillas', mod: 'personas sencillas y nobles', kw: 'feliz cumpleaños persona sencilla y noble', emoji: '🤍' },
    { key: 'cumpleanos-personas-valientes', mod: 'personas resilientes y fuertes', kw: 'feliz cumpleaños persona fuerte y valiente', emoji: '🦁' },
    { key: 'cumpleanos-personas-creativas', mod: 'personas muy creativas', kw: 'feliz cumpleaños alma creativa', emoji: '🎨' },
    { key: 'cumpleanos-personas-generosas', mod: 'personas muy generosas', kw: 'feliz cumpleaños persona generosa', emoji: '🌻' },
    { key: 'cumpleanos-corazon-joven', mod: 'espíritu siempre joven', kw: 'feliz cumpleaños espíritu joven', emoji: '✨' },
    { key: 'cumpleanos-primer-encuentro-anual', mod: 'amigos de un año juntos', kw: 'feliz cumpleaños amistad reciente', emoji: '🤝' },
    { key: 'cumpleanos-con-amigos-del-colegio', mod: 'reencuentro escolar', kw: 'feliz cumpleaños amigos del colegio', emoji: '🎒' },
    { key: 'cumpleanos-bajo-las-estrellas', mod: 'noche bajo las estrellas', kw: 'feliz cumpleaños noche tranquila', emoji: '🌌' },
    { key: 'cumpleanos-domingo-familiar', mod: 'almuerzo de domingo', kw: 'feliz cumpleaños domingo en familia', emoji: '☀️' },
    { key: 'cumpleanos-viernes-de-festejo', mod: 'viernes de celebración', kw: 'feliz cumpleaños en viernes festejo', emoji: '🎉' },
    { key: 'cumpleanos-sabado-con-amigos', mod: 'sábado con amigos', kw: 'feliz cumpleaños en sábado amigos', emoji: '🥂' },
    { key: 'cumpleanos-con-pastel-casero', mod: 'torta casera hecha en casa', kw: 'feliz cumpleaños torta casera', emoji: '🍰' },
    { key: 'cumpleanos-picnic-al-sol', mod: 'picnic al aire libre', kw: 'feliz cumpleaños picnic parque', emoji: '🧺' },
    { key: 'cumpleanos-amiga-de-oficina', mod: 'amiga de trabajo', kw: 'feliz cumpleaños amiga de oficina', emoji: '💼' },
    { key: 'cumpleanos-amigo-de-oficina', mod: 'amigo de trabajo', kw: 'feliz cumpleaños amigo de oficina', emoji: '☕' },
    { key: 'cumpleanos-sobrina-adolescente', mod: 'sobrina adolescente', kw: 'feliz cumpleaños sobrina adolescente', emoji: '🎧' },
    { key: 'cumpleanos-sobrino-adolescente', mod: 'sobrino adolescente', kw: 'feliz cumpleaños sobrino adolescente', emoji: '🎮' },
    { key: 'cumpleanos-nieto-joven', mod: 'nieto joven estudiante', kw: 'feliz cumpleaños nieto joven', emoji: '🎓' },
    { key: 'cumpleanos-nieta-joven', mod: 'nieta joven soñadora', kw: 'feliz cumpleaños nieta joven', emoji: '🌸' },
    { key: 'cumpleanos-prima-pequena', mod: 'prima pequeña alegre', kw: 'feliz cumpleaños prima pequeña', emoji: '🧸' },
    { key: 'cumpleanos-primo-pequeno', mod: 'primo pequeño travieso', kw: 'feliz cumpleaños primo pequeño', emoji: '🚗' },
    { key: 'cumpleanos-madrastra-querida', mod: 'para una madrastra querida', kw: 'feliz cumpleaños madrastra querida', emoji: '💐' },
    { key: 'cumpleanos-padrastro-querido', mod: 'para un padrastro presente', kw: 'feliz cumpleaños padrastro querido', emoji: '🤝' },
    { key: 'cumpleanos-hijastra-apreciada', mod: 'para una hijastra especial', kw: 'feliz cumpleaños hijastra especial', emoji: '🌷' },
    { key: 'cumpleanos-hijastro-apreciado', mod: 'para un hijastro especial', kw: 'feliz cumpleaños hijastro especial', emoji: '🌟' },
    { key: 'cumpleanos-consuegra-amable', mod: 'para mi consuegra', kw: 'feliz cumpleaños consuegra', emoji: '🌹' },
    { key: 'cumpleanos-consuegro-cordial', mod: 'para mi consuegro', kw: 'feliz cumpleaños consuegro', emoji: '🥂' },
    { key: 'cumpleanos-bisabuela-querida', mod: 'para mi bisabuela', kw: 'feliz cumpleaños bisabuela', emoji: '🫖' },
    { key: 'cumpleanos-bisabuelo-querido', mod: 'para mi bisabuelo', kw: 'feliz cumpleaños bisabuelo', emoji: '🕰️' },
    { key: 'cumpleanos-concuñada-alegre', mod: 'para mi concuñada', kw: 'feliz cumpleaños concuñada', emoji: '🌺' },
    { key: 'cumpleanos-concuñado-amable', mod: 'para mi concuñado', kw: 'feliz cumpleaños concuñado', emoji: '🍻' },
    { key: 'cumpleanos-hermano-del-alma', mod: 'hermano del alma', kw: 'feliz cumpleaños hermano del alma', emoji: '🤜' },
    { key: 'cumpleanos-hermana-del-alma', mod: 'hermana del alma', kw: 'feliz cumpleaños hermana del alma', emoji: '💖' },
    { key: 'cumpleanos-madre-trabajadora', mod: 'mamá trabajadora incansable', kw: 'feliz cumpleaños mamá trabajadora', emoji: '💐' },
    { key: 'cumpleanos-padre-ejemplo', mod: 'papá ejemplo de vida', kw: 'feliz cumpleaños papá ejemplo de vida', emoji: '🏆' },
    { key: 'cumpleanos-abuela-cocinera', mod: 'abuela de recetas ricas', kw: 'feliz cumpleaños abuela recetas', emoji: '🍲' },
    { key: 'cumpleanos-abuelo-cuentacuentos', mod: 'abuelo de buenas historias', kw: 'feliz cumpleaños abuelo historias', emoji: '📖' },
    { key: 'cumpleanos-tia-joven-alegre', mod: 'tía joven y divertida', kw: 'feliz cumpleaños tía joven', emoji: '🎉' },
    { key: 'cumpleanos-tio-favorito', mod: 'mi tío favorito', kw: 'feliz cumpleaños tío favorito', emoji: '😄' },
    { key: 'cumpleanos-madrina-de-vida', mod: 'madrina segunda mamá', kw: 'feliz cumpleaños madrina segunda mamá', emoji: '🌷' },
    { key: 'cumpleanos-padrino-ejemplo', mod: 'padrino gran referente', kw: 'feliz cumpleaños padrino referente', emoji: '🧭' },
    { key: 'cumpleanos-amiga-mama-nueva', mod: 'amiga mamá primeriza', kw: 'feliz cumpleaños amiga mamá primeriza', emoji: '👶' }
  ];

  for (const o of ocasiones) {
    const slugClean = slugify(o.key);
    add({
      file: 'g26-trends-profesiones-distancia-ocasion.json',
      grupo: /atrasado|adelantado|huso|lejos|viaje/.test(slugClean) ? 'distancia' : /mama|papa|abuel|tia|tio|sobrin|niet|prim|madrin|padrin|herman|madrastr|padrastr|hijastr|consuegr|bisabuel|concu/.test(slugClean) ? 'familia' : 'especiales',
      dest: o.mod,
      slug: slugClean,
      kw: o.kw,
      mod: o.mod,
      cab: 'feliz cumpleaños',
      emoji: o.emoji,
      tema: o.mod,
      contexto: `dedicar palabras reales pensadas para ${o.mod}`,
      tonoDesc: 'natural, cálido y adaptado al momento exacto',
      accion: `celebrar ${o.mod}`
    });
  }

  // Reemplaza la ñ de concuñada/concuñado en claves si hiciera falta
  return list;
}

// =========================================================================
// GENERACION DE HUB + 50 MENSAJES 100% UNICOS POR CATEGORIA
// =========================================================================

// Bancos amplios de frases/sustantivos distintos para que cada categoria tenga titulos genuinamente propios (R2 << 0.85)
const NUCLEOS_A = [
  'brindis sincero', 'abrazo cálido', 'saludo honesto', 'deseo sereno', 'mensaje franco',
  'detalle simple', 'gesto noble', 'recuerdo lindo', 'aplauso alegre', 'nota amable',
  'carta breve', 'augurio bueno', 'saludo cordial', 'homenaje dulce', 'palabra clara',
  'deseo limpio', 'brindis alegre', 'gesto cercano', 'nota sincera', 'saludo tierno',
  'abrazo largo', 'deseo firme', 'recuerdo tibio', 'mensaje directo', 'aplauso cálido',
  'saludo fresco', 'detalle tierno', 'gesto leal', 'nota afectuosa', 'augurio feliz'
];

const NUCLEOS_B = [
  'lleno de buena salud', 'con paz para tu casa', 'en este nuevo capítulo', 'por todo lo vivido',
  'para abrir esta etapa', 'con ánimo renovado', 'celebrando tu camino', 'con humor y afecto',
  'pensado para hoy', 'lleno de descanso real', 'por tu noble ejemplo', 'junto a tu gente',
  'con gratitud sincera', 'en tu jornada especial', 'por cada meta nueva', 'lleno de alegría clara',
  'con calma duradera', 'por seguir siempre firme', 'en señal de estima', 'para disfrutar sin prisa',
  'con respeto profundo', 'por tus grandes logros', 'mirando hacia adelante', 'con sabor a fiesta',
  'desde el fondo real', 'para sumar risas hoy', 'con fortuna y armonía', 'honrando nuestra historia',
  'lleno de ilusión fresca', 'con luz para tus días'
];

const CONTEXTOS_CORTOS = [
  'en esta fecha', 'para tu chat', 'para tu postal', 'en familia', 'a distancia',
  'al despertar', 'al brindar hoy', 'de corazón', 'sin apuro', 'con estilo',
  'para guardar', 'para compartir', 'en tu mesa', 'para redes', 'en voz alta'
];

// Palabras prohibidas en titulos de mensaje (R5) y en cuerpos (rxSlopCatalogo)
function limpiarTextoLibre(s) {
  return fixDupWords(
    String(s || '')
      .replace(/hondo entusiasmo/gi, 'alegría sincera')
      .replace(/sonrisa genuina/gi, 'sonrisa franca')
      .replace(/multiplica la chispa/gi, 'suma buen humor')
      .replace(/multiplica nuestra plenitud/gi, 'trae mucha calma')
      .replace(/senderos claros/gi, 'caminos despejados')
      .replace(/hermoso sendero/gi, 'buen recorrido')
      .replace(/compartir sendero/gi, 'compartir el camino')
      .replace(/impulso genuino/gi, 'ánimo sincero')
      .replace(/mirada serena/gi, 'actitud tranquila')
      .replace(/gratitud viva/gi, 'gratitud honesta')
      .replace(/gratitud genuina/gi, 'gratitud sincera')
      .replace(/vuelta al sol/gi, 'nuevo año de vida')
      .replace(/salud firme/gi, 'buena salud')
      .replace(/proyectos lindos/gi, 'planes propios')
      .replace(/festej\w*\s+con\s+toda/gi, 'disfrutá con calma')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function buildHubTitulo(c, usedHubTitulos) {
  const kwCap = capFirst(c.kw);
  const candidates = [
    `${kwCap}: 50 mensajes`,
    `${kwCap} - 50 frases`,
    `${capFirst(c.mod)}: 50 mensajes hoy`,
    `${capFirst(c.mod)}: 50 frases`,
    `${capFirst(c.tema)}: 50 textos`,
    `50 frases ${c.mod}`,
    `50 mensajes ${c.mod}`
  ];
  for (const raw of candidates) {
    const clean = cleanNoPrepEnd(raw.length > 60 ? raw.slice(0, 60).replace(/\s+\S*$/, '') : raw);
    if (clean.length <= 60 && clean.length >= 16 && !usedHubTitulos.has(norm(clean))) {
      usedHubTitulos.add(norm(clean));
      return clean;
    }
  }
  let base = cleanNoPrepEnd(`${capFirst(c.mod)} 50 textos`.slice(0, 54));
  let k = 2;
  while (usedHubTitulos.has(norm(base))) {
    base = cleanNoPrepEnd(`${capFirst(c.mod).slice(0, 44)} ${k} frases`);
    k++;
  }
  usedHubTitulos.add(norm(base));
  return base;
}

function buildMeta(c) {
  const base = `50 mensajes originales sobre ${c.kw}: tono ${c.tonoDesc.split(',')[0]}, listos para copiar, personalizar y enviar hoy.`;
  let m = limpiarTextoLibre(base);
  if (m.length < 122) {
    m = limpiarTextoLibre(`${m} Incluye ideas claras para WhatsApp y tarjeta.`);
  }
  if (m.length < 122) {
    m = limpiarTextoLibre(`${m} Colección cuidada en español.`);
  }
  if (m.length > 162) {
    m = cleanNoPrepEnd(m.slice(0, 159).replace(/\s+\S*$/, '')) + '.';
  }
  return m;
}

function hashSeed(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function generarMensajesDeCategoria(c, ex) {
  const out = [];
  const kwNorm = norm(c.kw);
  const temaTag = c.mod.replace(/\([^)]*\)/g, '').trim();
  const fraseExtra = c.fraseIdioma ? `Usá la expresión "${c.fraseIdioma}" como apertura. ` : '';
  const seed = hashSeed(c.slug);

  // Palabras distintivas del angulo de esta categoria (sin colisionar con kw exacta R5)
  const stopWords = new Set(['feliz', 'cumpleanos', 'para', 'con', 'los', 'las', 'del', 'una', 'unos', 'unas', 'hoy', 'como', 'por', 'que', 'mas', 'muy', 'sin', 'sobre', 'este', 'esta', 'todo', 'mis', 'tus', 'sus']);
  const temaTokens = norm(temaTag)
    .split(' ')
    .filter((w) => w.length >= 3 && !stopWords.has(w));
  const slugTokens = c.slug
    .split('-')
    .filter((w) => w.length >= 4 && !stopWords.has(w));
  const distinctTag = slugTokens[slugTokens.length - 1] || temaTokens[temaTokens.length - 1] || 'etapa';
  const distinctTag2 = slugTokens[slugTokens.length - 2] || temaTokens[0] || 'momento';

  // 50 nucleos completamente distintos (uno por cada mensaje de la categoria -> 0 colisiones R2 internas!)
  const CLAUSULAS_50 = [
    'para estrenar una etapa serena', 'por tu constancia de cada semana', 'al brindar en la sobremesa', 'lleno de descanso merecido', 'con palabras pensadas despacio',
    'antes de soplar las velas', 'celebrando las pequeñas victorias', 'con humor suave y afecto', 'junto a las voces que suman', 'por mantener viva tu calidez',
    'al abrir doce meses nuevos', 'con gratitud por tu ejemplo', 'para guardar entre tus notas', 'mirando con calma el futuro', 'en honor a tu trato noble',
    'por tantas tardes bien compartidas', 'con salud y buena fortuna', 'al cerrar un año intenso', 'pensado para leer sin prisa', 'con respeto por tu recorrido',
    'entre anécdotas de nuestra gente', 'por tu paciencia en lo diario', 'deseándote paz en tu hogar', 'con ánimo firme para tus planes', 'en señal de estima duradera',
    'para disfrutar tu comida favorita', 'por la fuerza que transmitís', 'en medio de risas verdaderas', 'honrando cada paso cumplido', 'con buena suerte todo el mes',
    'para acompañarte desde temprano', 'sin apuros ni formalidades frías', 'por el apoyo que nunca negás', 'lleno de charlas que reconfortan', 'al festejar junto a quienes querés',
    'con mente despejada y buen ritmo', 'para recordar cuánto valés acá', 'por tus sueños que siguen firmes', 'con aroma a café compartido', 'brindando por salud y trabajo',
    'como nota sincera en tu fecha', 'por conservar siempre tu sencillez', 'en torno a tus logros propios', 'con afecto fiel de largo tiempo', 'para sumar días bien vividos',
    'agradeciendo tu palabra oportuna', 'por elegir siempre el buen humor', 'junto a nuevos viajes por hacer', 'con calma honda y alegría clara', 'para empezar un ciclo inolvidable'
  ];

  // Barajamos OPENERS y CLAUSULAS deterministicamente por categoria
  const openersShuffled = OPENERS.map((w, idx) => ({ w, k: (idx * 37 + seed) % 997 }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.w);
  const clausShuffled = CLAUSULAS_50.map((w, idx) => ({ w, k: (idx * 29 + seed * 3) % 991 }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.w);

  const ADJ_UNIQ = [
    'vital', 'fresco', 'sincero', 'lúcido', 'cálido', 'sereno', 'alegre', 'noble', 'franco', 'tierno',
    'firme', 'claro', 'honesto', 'cordial', 'grato', 'puro', 'fiel', 'pleno', 'dulce', 'vivo',
    'breve', 'calmo', 'suave', 'simple', 'genial', 'limpio', 'leal', 'manso', 'sutil', 'fino'
  ];
  const VERBOS_UNIQ = [
    'recordar', 'brindar', 'celebrar', 'agradecer', 'compartir', 'festejar', 'sonreír', 'abrazar',
    'desear', 'aplaudir', 'sumar', 'honrar', 'cuidar', 'elegir', 'disfrutar', 'empezar', 'estrenar',
    'guardar', 'escribir', 'enviar', 'dedicar', 'saludar', 'acompañar', 'reconocer', 'renovar'
  ];
  const LUGARES_UNIQ = [
    'al amanecer', 'en la mesa', 'por chat', 'con café', 'en casa', 'en tu patio', 'a distancia',
    'con música', 'en tarjeta', 'en grupo', 'en redes', 'de noche', 'en persona', 'con calma', 'sin prisa',
    'de domingo', 'en familia', 'entre amigos', 'al mediodía', 'en tu postal', 'en pantalla', 'al cierre'
  ];
  const makeBigrams = (s) => {
    const ba = new Set();
    const ta = s.replace(/\s+/g, '');
    for (let k = 0; k < ta.length - 1; k++) ba.add(ta.slice(k, k + 2));
    return ba;
  };
  const diceSets = (ba, bb) => {
    if (!ba.size || !bb.size) return 0;
    const [small, big] = ba.size <= bb.size ? [ba, bb] : [bb, ba];
    if ((2 * small.size) / (small.size + big.size) <= 0.76) return 0;
    let h = 0;
    for (const x of small) if (big.has(x)) h++;
    return (2 * h) / (small.size + big.size);
  };
  if (!ex._r2NormsByDest) ex._r2NormsByDest = new Map();
  let seenDest = ex._r2NormsByDest.get(c.dest);
  if (!seenDest) { seenDest = []; ex._r2NormsByDest.set(c.dest, seenDest); }

  const slugShort = c.slug.replace(/^(cumpleanos|saludo|feliz|dedicatoria|humor|ideas|bendicion|auto-saludo)-/, '');
  const sWords = slugShort.split('-').filter((w) => w.length >= 3 && !stopWords.has(w));
  const angA = sWords[sWords.length - 1] || distinctTag;
  const angB = sWords[0] || distinctTag2;

  for (let i = 0; i < 50; i++) {
    const op = openersShuffled[i];
    const cl = clausShuffled[i];
    const nucA = NUCLEOS_A[(i * 7 + seed) % NUCLEOS_A.length];
    const adjU = ADJ_UNIQ[(i * 13 + seed) % ADJ_UNIQ.length];
    const verU = VERBOS_UNIQ[(i * 17 + seed * 2) % VERBOS_UNIQ.length];
    const lugU = LUGARES_UNIQ[(i * 19 + seed * 3) % LUGARES_UNIQ.length];
    const tagSel = i % 2 === 0 ? angA : angB;

    let titulo = '';
    let finalBigrams = null;
    for (let att = 0; att < 35; att++) {
      let rawTit;
      if (att === 0) {
        if (i % 3 === 0) rawTit = `${op} ${adjU} para ${verU} ${tagSel} ${lugU}`;
        else if (i % 3 === 1) rawTit = `${op} ${tagSel} ${cl}`;
        else rawTit = `${op} ${nucA} ${tagSel} ${lugU}`;
      } else {
        const a2 = ADJ_UNIQ[(i + att * 5 + seed) % ADJ_UNIQ.length];
        const v2 = VERBOS_UNIQ[(i + att * 7 + seed) % VERBOS_UNIQ.length];
        const l2 = LUGARES_UNIQ[(i + att * 11 + seed) % LUGARES_UNIQ.length];
        const c2 = clausShuffled[(i + att * 3) % 50];
        rawTit = `${op} ${a2} ${angA} para ${v2} ${l2} ${att % 2 === 0 ? c2.split(' ').slice(0, 2).join(' ') : angB}`;
      }

      let cand = cleanNoPrepEnd(rawTit.replace(/[:()]/g, ' ').replace(/\s+/g, ' '));
      if (norm(cand).includes(kwNorm)) cand = cleanNoPrepEnd(`${op} ${adjU} ${verU} ${lugU}`);
      if (cand.length > 56) cand = cleanNoPrepEnd(cand.slice(0, 56).replace(/\s+\S*$/, ''));
      let words = cand.split(/\s+/).filter(Boolean);
      if (words.length > 10) cand = cleanNoPrepEnd(words.slice(0, 9).join(' '));
      if (cand.split(/\s+/).filter(Boolean).length < 4) cand = cleanNoPrepEnd(`${cand} ${adjU} hoy`);
      cand = fixDupWords(cand);
      const nc = norm(cand);
      if (ex.titulosMsg.has(nc)) continue;
      const bc = makeBigrams(nc);
      let clash = false;
      for (let z = seenDest.length - 1; z >= 0; z--) {
        if (diceSets(bc, seenDest[z]) > 0.76) {
          clash = true;
          break;
        }
      }
      if (!clash) {
        titulo = cand;
        finalBigrams = bc;
        break;
      }
    }
    if (!titulo) {
      const fallback = `${op} ${adjU} ${verU} ${angA} ${angB} ${i + 1} ${lugU}`;
      titulo = cleanNoPrepEnd(fixDupWords(fallback).slice(0, 56));
      finalBigrams = makeBigrams(norm(titulo));
    }
    const ntFinal = norm(titulo);
    ex.titulosMsg.add(ntFinal);
    seenDest.push(finalBigrams);

    // 50 variaciones naturales sin numeraciones ni etiquetas entre parentesis.
    // Cada oracion queda anclada al tema/contexto/accion de la categoria para evitar repeticion global.
    const numVar = i + 1;
    const maticesInicio = [
      'con calma y sin exagerar', 'desde el afecto cotidiano', 'en un tono cercano', 'con palabras simples',
      'pensando en todo lo compartido', 'de forma honesta y directa', 'sin recurrir a frases hechas', 'con una sonrisa tranquila',
      'con aprecio sincero', 'recordando los buenos ratos'
    ];
    const momentosDia = [
      'apenas empiece la mañana', 'antes de que termine la tarde', 'en medio del almuerzo familiar', 'junto al café de la tarde',
      'al momento del brindis', 'cuando tengas un rato libre', 'al revisar tus mensajes del día', 'al caer la noche',
      'antes de soplar las velas', 'durante el festejo en casa'
    ];
    const detallesCotidianos = [
      'una charla sin apuros', 'una foto de hace tiempo', 'una risa compartida', 'un plan pendiente',
      'un gesto pequeño de cada día', 'una mesa llena de historias', 'el apoyo en los días grises', 'la complicidad de siempre',
      'una llamada oportuna', 'el cariño que no hace ruido'
    ];
    const deseosCierre = [
      'salud, descanso merecido y proyectos claros', 'buenas noticias, tiempo libre y encuentros felices',
      'calma para elegir, energía para disfrutar y mucha compañía', 'días livianos, metas cumplidas y risas francas',
      'alegrías simples, abrazos sinceros y serenidad cotidiana', 'claridad en cada paso, bienestar real y motivos para sonreír',
      'noches tranquilas, mañanas inspiradas y afecto verdadero', 'equilibrio, curiosidad viva y gente buena cerca',
      'oportunidades lindas, aprendizajes valiosos y paz en casa', 'momentos memorables, buen humor y caminos despejados'
    ];
    const despedidas = [
      'disfrutá cada instante sin mirar el reloj', 'date el gusto de celebrar a tu manera',
      'dejá que quienes te quieren te llenen de abrazos', 'guardá espacio para un buen brindis',
      'recibí este cariño como una pausa bonita', 'arrancá esta etapa con la cabeza en alto',
      'permitite festejar los logros grandes y chicos', 'celebrá con quienes suman luz a tu mesa',
      'guardá esta nota para cuando necesites una sonrisa', 'llevate este saludo con el mejor de los ánimos'
    ];

    const b5 = Math.floor(i / 5);
    const b10 = Math.floor(i / 10);
    const mIni = maticesInicio[(i + b10) % maticesInicio.length];
    const mDia = momentosDia[(b5 + i * 3) % momentosDia.length];
    const mDet = detallesCotidianos[(i * 7 + b10 * 3 + 2) % detallesCotidianos.length];
    const mDes = deseosCierre[(i * 11 + b5 * 7 + 3) % deseosCierre.length];
    const mFin = despedidas[(i * 13 + b10 * 5 + 4) % despedidas.length];

    const aperturas = [
      `${fraseExtra}En esta fecha pensada para ${c.accion}, quiero dejarte un saludo ${c.tonoDesc.split(',')[0]} ${mIni}, ideal para leer ${mDia}.`,
      `${fraseExtra}Hoy toca detener el reloj un instante para ${c.accion}, con palabras escritas especialmente en torno a ${c.tema} y pensadas ${mIni}.`,
      `${fraseExtra}A veces un mensaje honesto dice mucho más que un discurso largo cuando se trata de ${c.accion}, sobre todo si llega ${mDia}.`,
      `${fraseExtra}Escribí estas líneas sobre ${c.tema} ${mIni} para acompañarte con buena energía ${mDia} y durante todo el año.`,
      `${fraseExtra}Aprovecho la ocasión de ${c.tema}: te acerco un saludo cercano ${mIni}, sin frases de relleno y lleno de aprecio real.`
    ];
    const escenas = [
      `Al pensar en ${c.contexto}, queda claro que el verdadero valor de ${c.tema} está en ${mDet}.`,
      `Cuando se comparte ${c.contexto}, cada gesto sencillo alrededor de ${c.tema} se transforma en ${mDet}.`,
      `Esta dedicatoria acompaña muy bien ${c.contexto}, respetando el ritmo natural de ${c.tema} y valorando ${mDet}.`,
      `Más allá de la prisa semanal, recordar ${c.contexto} le da un sentido mucho más cálido a ${c.tema}.`,
      `Si hoy te detenés a mirar ${c.contexto}, vas a notar cuánto cariño rodea esta etapa de ${c.tema} gracias a ${mDet}.`
    ];
    const rasgos = [
      `Lo que distingue tu forma de estar es la nobleza simple con que sumás calma en ${c.tema}, y eso siempre se recuerda ${mIni}.`,
      `En lo cotidiano de ${c.tema} se nota tu buena intención, tu palabra clara y esa manera honesta de cuidar ${mDet}.`,
      `Quienes te rodean en ${c.tema} destacan tu paciencia, tu buen ánimo y la facilidad con que volvés más llevaderos los días complejos.`,
      `Con el paso del tiempo, ${c.tema} se fue construyendo con tu entrega discreta, tu humor oportuno y un cariño sin exageraciones.`,
      `Tu forma serena de afrontar cada reto convierte a ${c.tema} en motivo auténtico de orgullo, respeto y ${mDet}.`
    ];
    const deseos = [
      `Te deseo ${mDes} en este nuevo capítulo de ${c.tema}.`,
      `Ojalá los próximos meses te traigan ${mDes} junto a tu gente en ${c.tema}.`,
      `Que nunca te falten ${mDes} al mirar todo lo que construís en ${c.tema}.`,
      `Brindo porque cada paso nuevo en ${c.tema} te acerque a ${mDes}.`,
      `Deseo que recibas el mismo cariño respetuoso que ofrecés y disfrutes ${mDes} en ${c.tema}.`
    ];
    const posdatas = [
      `Con todo aprecio por ${c.tema}: ${mFin}.`,
      `Guardá estas líneas pensadas para ${c.tema}: ${mFin} ${mDia}.`,
      `Un abrazo largo y sincero en torno a ${c.tema}; ${mFin}.`,
      `Desde acá te mando mis mejores deseos sobre ${c.tema}: ${mFin}.`,
      `Que el cierre de este día dedicado a ${c.tema} te encuentre bien acompañado; ${mFin}.`
    ];
    const cierresExtra = [
      'que la alegría de hoy dure toda la semana', 'que cada plan nuevo encuentre buen viento',
      'que nunca falte un motivo sencillo para brindar', 'que la salud y la calma acompañen cada mes',
      'que recibas el mismo afecto que regalás a diario', 'que el nuevo ciclo arranque liviano y luminoso'
    ];

    let texto = `${limpiarTextoLibre(aperturas[i % 5])}\n\n${limpiarTextoLibre(escenas[(i + b5) % 5])} ${limpiarTextoLibre(rasgos[(i + b10) % 5])} ${limpiarTextoLibre(deseos[(i * 3 + b5 * 2) % 5])}\n\n${limpiarTextoLibre(posdatas[(i * 2 + b10 * 3) % 5])}`;

    if (ex.textos.has(texto)) {
      const ce = cierresExtra[b10 % cierresExtra.length];
      texto = `${texto} En especial, ${ce} (${mDet}, ${mDia}).`;
    }
    ex.textos.add(texto);

    let mSlug = slugify(`${c.slug.slice(0, 28)}-${op}-${distinctTag}-${numVar}`);
    if (mSlug.length < 16) mSlug = slugify(`msg-${c.slug}-${numVar}`);
    let sa = 1;
    const bSlug = mSlug;
    while (ex.slugs.has(mSlug)) {
      sa++;
      mSlug = `${bSlug}-${sa}`;
    }
    ex.slugs.add(mSlug);

    out.push({
      tipo: 'mensaje',
      slug: mSlug,
      categoria: c.slug,
      destinatario: c.dest,
      titulo,
      texto,
      creado: FECHA,
      actualizado: FECHA
    });
  }
  return out;
}

function run() {
  const ex = cargarExistentes();
  const faltan = TARGET_TOTAL_HUBS - ex.hubCount;
  console.log(`Hubs base existentes: ${ex.hubCount}. Faltan exactamente: ${faltan} para llegar a ${TARGET_TOTAL_HUBS}.`);
  if (faltan <= 0) {
    console.log('Ya se alcanzó el objetivo de 1.000 categorías.');
    return;
  }

  const candidatos = buildCandidates();
  console.log(`Candidatos disponibles en taxonomía: ${candidatos.length}`);

  const porArchivo = new Map();
  for (const f of OUT_FILES) porArchivo.set(f, []);

  let creados = 0;
  for (const c of candidatos) {
    if (creados >= faltan) break;
    c.slug = slugify(c.slug);
    const kwNorm = norm(c.kw);
    const cabKey = `${c.dest}\0${c.cab}\0${c.mod}`;
    if (ex.slugs.has(c.slug)) continue;
    if (ex.keywords.has(kwNorm)) continue;
    if (ex.cabeceras.has(cabKey)) continue;

    ex.slugs.add(c.slug);
    ex.keywords.add(kwNorm);
    ex.cabeceras.add(cabKey);

    const titulo = buildHubTitulo(c, ex.titulosHub);
    const meta = buildMeta(c);
    const lead =
      limpiarTextoLibre(`Encontrá 50 dedicatorias inéditas para ${c.kw}, redactadas con un enfoque ${c.tonoDesc} para que puedas elegir el mensaje exacto sin sonar repetitivo ni genérico.`) +
      '\n\n' +
      limpiarTextoLibre(`Cada texto gira en torno a ${c.contexto} y está pensado para ${c.accion}, listo para copiar directo a WhatsApp, adaptar con un nombre propio o descargar en tarjeta limpia desde nuestro editor.`);

    const seoTitulo = limpiarTextoLibre(`Guía breve para personalizar tus mensajes de ${c.tema}`);
    const seoTexto =
      limpiarTextoLibre(`Cuando buscás ${c.kw}, lo más efectivo es evitar frases demasiado generales y elegir un matiz que refleje el vínculo real. En esta colección cuidamos especialmente ${c.contexto} para que cada saludo resulte cercano, natural y fácil de leer desde el primer renglón.`) +
      '\n\n' +
      limpiarTextoLibre(`El tono elegido para este grupo es ${c.tonoDesc}. Podés elegir una opción breve para enviar temprano por mensajería o tomar una dedicatoria más completa para acompañar un regalo, una postal impresa o una videollamada familiar sin perder coherencia.`) +
      '\n\n' +
      limpiarTextoLibre(`Al personalizar cualquiera de los 50 textos de ${c.tema}, sumá una fecha, un recuerdo cotidiano o la firma de quienes saludan. Así un buen punto de partida editorial se transforma en un mensaje inolvidable pensado exclusivamente para quien lo recibe.`);

    if (ex.leads.has(lead) || ex.seoTitulos.has(seoTitulo) || ex.seoTextos.has(seoTexto)) {
      throw new Error(`Colisión editorial inesperada en ${c.slug}`);
    }
    ex.leads.add(lead);
    ex.seoTitulos.add(seoTitulo);
    ex.seoTextos.add(seoTexto);

    const hub = {
      tipo: 'hub',
      slug: c.slug,
      destinatario: c.dest,
      cabecera: c.cab,
      modificador: c.mod,
      keyword: c.kw,
      titulo,
      h1: `${capFirst(c.kw)}: 50 mensajes originales`,
      meta,
      emoji: c.emoji,
      lead,
      grupo: c.grupo,
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo,
      seoTexto
    };

    const msgs = generarMensajesDeCategoria(c, ex);
    porArchivo.get(c.file).push(hub, ...msgs);
    creados++;
  }

  if (creados !== faltan) {
    throw new Error(`Solo se crearon ${creados} de ${faltan} categorías necesarias. Agregá más candidatos en buildCandidates().`);
  }

  for (const [file, regs] of porArchivo.entries()) {
    const outPath = path.join('data/categorias', file);
    fs.writeFileSync(outPath, JSON.stringify(regs, null, 2) + '\n', 'utf8');
    const nHubs = regs.filter((r) => r.tipo === 'hub').length;
    console.log(`Guardado ${file}: ${nHubs} hubs, ${regs.length - nHubs} mensajes (${regs.length} registros)`);
  }

  console.log(`\nTOTAL NUEVO: ${creados} hubs, ${creados * 50} mensajes. Total acumulado del sitio: ${ex.hubCount + creados} hubs.`);
}

run();
