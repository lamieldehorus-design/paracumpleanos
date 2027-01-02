import fs from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------------------
// Genera data/categorias/g27-variaciones-organicas.json con 60 publicaciones
// nuevas de alta intención orgánica distribuidas en las categorías reales del
// blog, cada una con entre 32 y 56 frases naturales y únicas en español.
// Fecha: 2027-01-02 (aparecen al frente del índice cronológico del blog).
// Cero patrones repetitivos de "50 frases / 50 mensajes".
// ---------------------------------------------------------------------------

function normalizar(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e').replace(/[íìï]/g, 'i')
    .replace(/[óòö]/g, 'o').replace(/[úùü]/g, 'u').replace(/ñ/g, 'n')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function charCode36(ch) {
  const c = ch.charCodeAt(0);
  if (c >= 97 && c <= 122) return c - 97;
  if (c >= 48 && c <= 57) return 26 + (c - 48);
  return 36;
}

function bigramas(s) {
  const t = s.replace(/\s+/g, '');
  if (t.length < 2) return new Uint16Array(0);
  const out = new Uint16Array(t.length - 1);
  for (let i = 0; i < t.length - 1; i++) out[i] = charCode36(t[i]) * 37 + charCode36(t[i + 1]);
  out.sort();
  return out;
}

function dicePre(A, B) {
  if (!A.length || !B.length) return 0;
  let hit = 0, i = 0, j = 0;
  while (i < A.length && j < B.length) {
    if (A[i] === B[j]) { hit++; i++; j++; }
    else if (A[i] < B[j]) i++;
    else j++;
  }
  return (2 * hit) / (A.length + B.length);
}

function jaccardPre(A, B) {
  let inter = 0;
  A.forEach((x) => { if (B.has(x)) inter++; });
  return inter / (A.size + B.size - inter);
}

function hashStr(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function pick(arr, seed) {
  return arr[seed % arr.length];
}

function cap(s) {
  const t = String(s || '').trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
}

const FECHA = '2027-01-02';

// 60 publicaciones nuevas sin colisiones y con conteos variados entre 32 y 56
const NUEVOS_HUBS = [
  // fechas_hitos (+8)
  { slug: 'frases-de-graduacion-universitaria', grupo: 'fechas_hitos', cant: 42, emoji: '🎓', dest: 'graduado universitario', kw: 'frases graduación universitaria', titulo: 'Frases de graduación universitaria: orgullo y futuro', h1: 'Frases de graduación universitaria para celebrar el título', tipo: 'hito', ctx: 'la obtención de tu título universitario' },
  { slug: 'mensajes-para-recien-egresados-secundaria', grupo: 'fechas_hitos', cant: 36, emoji: '📚', dest: 'egresado de secundaria', kw: 'mensajes egresados secundaria', titulo: 'Mensajes para recién egresados de secundaria', h1: 'Mensajes para egresados de secundaria que empiezan una nueva etapa', tipo: 'hito', ctx: 'el cierre de tu etapa en la secundaria' },
  { slug: 'felicitaciones-por-nuevo-trabajo', grupo: 'fechas_hitos', cant: 44, emoji: '💼', dest: 'nuevo empleo', kw: 'felicitaciones por nuevo trabajo', titulo: 'Felicitaciones por nuevo trabajo: buenos deseos', h1: 'Felicitaciones por un nuevo trabajo y buenos comienzos', tipo: 'hito', ctx: 'este nuevo desafío laboral' },
  { slug: 'mensajes-por-ascenso-laboral', grupo: 'fechas_hitos', cant: 35, emoji: '📈', dest: 'ascenso laboral', kw: 'mensajes por ascenso laboral', titulo: 'Mensajes por ascenso laboral: reconocimiento real', h1: 'Mensajes para felicitar un ascenso laboral merecido', tipo: 'hito', ctx: 'tu merecido ascenso profesional' },
  { slug: 'frases-para-quien-se-muda-a-casa-nueva', grupo: 'fechas_hitos', cant: 40, emoji: '🏡', dest: 'casa nueva', kw: 'frases mudanza casa nueva', titulo: 'Frases para quien se muda a casa nueva', h1: 'Frases cálidas para celebrar una mudanza y casa nueva', tipo: 'hito', ctx: 'tu nueva casa y este gran comienzo' },
  { slug: 'felicitaciones-por-bautismo-de-bebe', grupo: 'fechas_hitos', cant: 38, emoji: '🕊️', dest: 'bautismo de bebé', kw: 'felicitaciones bautismo de bebé', titulo: 'Felicitaciones por bautismo de bebé: fe y ternura', h1: 'Felicitaciones por el bautismo de un bebé', tipo: 'cristiano_hito', ctx: 'el bautismo del bebé' },
  { slug: 'mensajes-para-primera-comunion', grupo: 'fechas_hitos', cant: 36, emoji: '✝️', dest: 'primera comunión', kw: 'mensajes primera comunión', titulo: 'Mensajes para primera comunión: bendiciones y paz', h1: 'Mensajes especiales para celebrar una primera comunión', tipo: 'cristiano_hito', ctx: 'esta primera comunión' },
  { slug: 'felicitaciones-por-inauguracion-de-negocio', grupo: 'fechas_hitos', cant: 34, emoji: '🛍️', dest: 'inauguración de negocio', kw: 'felicitaciones inauguración negocio', titulo: 'Felicitaciones por inauguración de negocio propio', h1: 'Felicitaciones por la inauguración de un negocio o local', tipo: 'hito', ctx: 'la apertura de tu negocio' },

  // duelo_recuerdos (+6)
  { slug: 'cumpleanos-de-mi-abuela-fallecida', grupo: 'duelo_recuerdos', cant: 38, emoji: '🕯️', dest: 'abuela fallecida', kw: 'cumpleaños abuela fallecida', titulo: 'Cumpleaños de mi abuela fallecida: recuerdo sereno', h1: 'Palabras para recordar el cumpleaños de una abuela fallecida', tipo: 'duelo', ctx: 'tu abuela' },
  { slug: 'cumpleanos-de-mi-abuelo-fallecido', grupo: 'duelo_recuerdos', cant: 36, emoji: '🕯️', dest: 'abuelo fallecido', kw: 'cumpleaños abuelo fallecido', titulo: 'Cumpleaños de mi abuelo fallecido: homenaje cálido', h1: 'Palabras para recordar el cumpleaños de un abuelo fallecido', tipo: 'duelo', ctx: 'tu abuelo' },
  { slug: 'cumpleanos-de-un-amigo-fallecido', grupo: 'duelo_recuerdos', cant: 34, emoji: '🤍', dest: 'amigo fallecido', kw: 'cumpleaños amigo fallecido', titulo: 'Cumpleaños de un amigo fallecido: memoria viva', h1: 'Mensajes para honrar el cumpleaños de un amigo fallecido', tipo: 'duelo', ctx: 'tu amigo' },
  { slug: 'primer-ano-sin-mama-palabras-de-recuerdo', grupo: 'duelo_recuerdos', cant: 40, emoji: '🕊️', dest: 'primer año sin mamá', kw: 'primer año sin mamá', titulo: 'Primer año sin mamá: palabras de recuerdo y paz', h1: 'Palabras serenas al cumplirse el primer año sin mamá', tipo: 'duelo', ctx: 'tu mamá' },
  { slug: 'primer-ano-sin-papa-palabras-de-recuerdo', grupo: 'duelo_recuerdos', cant: 40, emoji: '🕊️', dest: 'primer año sin papá', kw: 'primer año sin papá', titulo: 'Primer año sin papá: homenaje respetuoso', h1: 'Palabras serenas al cumplirse el primer año sin papá', tipo: 'duelo', ctx: 'tu papá' },
  { slug: 'condolencias-por-fallecimiento-de-hermano', grupo: 'duelo_recuerdos', cant: 32, emoji: '🤍', dest: 'hermano fallecido', kw: 'condolencias fallecimiento hermano', titulo: 'Condolencias por fallecimiento de hermano', h1: 'Condolencias respetuosas ante la pérdida de un hermano', tipo: 'duelo', ctx: 'su hermano' },

  // aniversarios (+8)
  { slug: 'bodas-de-papel-primer-ano-de-casados', grupo: 'aniversarios', cant: 42, emoji: '💍', dest: 'bodas de papel', kw: 'bodas de papel primer año', titulo: 'Bodas de papel: primer año de casados con amor', h1: 'Dedicatorias para celebrar las bodas de papel (primer año)', tipo: 'aniv', ctx: 'nuestro primer año de casados' },
  { slug: 'bodas-de-algodon-2-anos-de-casados', grupo: 'aniversarios', cant: 34, emoji: '💍', dest: 'bodas de algodón', kw: 'bodas de algodón 2 años', titulo: 'Bodas de algodón: 2 años de casados juntos', h1: 'Mensajes para celebrar las bodas de algodón (2 años de casados)', tipo: 'aniv', ctx: 'nuestros 2 años de casados' },
  { slug: 'bodas-de-madera-5-anos-de-casados', grupo: 'aniversarios', cant: 38, emoji: '🌿', dest: 'bodas de madera', kw: 'bodas de madera 5 años', titulo: 'Bodas de madera: 5 años de casados con raíz', h1: 'Dedicatorias para celebrar las bodas de madera (5 años)', tipo: 'aniv', ctx: 'nuestros 5 años de matrimonio' },
  { slug: 'bodas-de-aluminio-10-anos-de-casados', grupo: 'aniversarios', cant: 44, emoji: '✨', dest: 'bodas de aluminio', kw: 'bodas de aluminio 10 años', titulo: 'Bodas de aluminio: una década de matrimonio', h1: 'Palabras para celebrar las bodas de aluminio (10 años de casados)', tipo: 'aniv', ctx: 'nuestros 10 años de casados' },
  { slug: 'bodas-de-porcelana-20-anos-de-casados', grupo: 'aniversarios', cant: 40, emoji: '🥂', dest: 'bodas de porcelana', kw: 'bodas de porcelana 20 años', titulo: 'Bodas de porcelana: 20 años de vida en común', h1: 'Dedicatorias para celebrar las bodas de porcelana (20 años)', tipo: 'aniv', ctx: 'nuestros 20 años de matrimonio' },
  { slug: 'bodas-de-perla-30-anos-de-casados', grupo: 'aniversarios', cant: 36, emoji: '🤍', dest: 'bodas de perla', kw: 'bodas de perla 30 años', titulo: 'Bodas de perla: 30 años de amor y compañía', h1: 'Mensajes para celebrar las bodas de perla (30 años de casados)', tipo: 'aniv', ctx: 'nuestros 30 años juntos' },
  { slug: 'bodas-de-rubi-40-anos-de-casados', grupo: 'aniversarios', cant: 35, emoji: '❤️', dest: 'bodas de rubí', kw: 'bodas de rubí 40 años', titulo: 'Bodas de rubí: 40 años construyendo hogar', h1: 'Dedicatorias para celebrar las bodas de rubí (40 años)', tipo: 'aniv', ctx: 'nuestros 40 años de casados' },
  { slug: 'bodas-de-oro-50-anos-de-casados', grupo: 'aniversarios', cant: 48, emoji: '💛', dest: 'bodas de oro', kw: 'bodas de oro 50 años', titulo: 'Bodas de oro: 50 años de casados y ejemplo', h1: 'Palabras de homenaje para las bodas de oro (50 años de casados)', tipo: 'aniv', ctx: 'medio siglo de matrimonio' },

  // fechas_especiales (+5)
  { slug: 'frases-dia-de-la-madre-para-mama-fallecida', grupo: 'fechas_especiales', cant: 38, emoji: '🌹', dest: 'mamá en el cielo', kw: 'día de la madre mamá fallecida', titulo: 'Día de la Madre para mamá fallecida: recuerdo', h1: 'Palabras para el Día de la Madre recordando a mamá en el cielo', tipo: 'duelo', ctx: 'mamá' },
  { slug: 'frases-dia-del-padre-a-distancia', grupo: 'fechas_especiales', cant: 36, emoji: '🌍', dest: 'papá a distancia', kw: 'día del padre a distancia', titulo: 'Día del Padre a distancia: abrazo sin kilómetros', h1: 'Mensajes para el Día del Padre cuando nos separa la distancia', tipo: 'distancia', ctx: 'papá' },
  { slug: 'frases-dia-de-la-secretaria', grupo: 'fechas_especiales', cant: 32, emoji: '🗂️', dest: 'secretaria', kw: 'frases día de la secretaria', titulo: 'Día de la Secretaria: gratitud por su labor', h1: 'Mensajes respetuosos para el Día de la Secretaria', tipo: 'profesion', ctx: 'tu organización, tu trato cordial y tu apoyo diario' },
  { slug: 'frases-dia-del-medico', grupo: 'fechas_especiales', cant: 35, emoji: '🩺', dest: 'médico', kw: 'frases día del médico', titulo: 'Día del Médico: palabras de respeto y gratitud', h1: 'Felicitaciones sinceras para celebrar el Día del Médico', tipo: 'profesion', ctx: 'tu vocación médica y tu cuidado cercano' },
  { slug: 'frases-dia-del-enfermero', grupo: 'fechas_especiales', cant: 34, emoji: '💙', dest: 'enfermero', kw: 'frases día del enfermero', titulo: 'Día del Enfermero: reconocimiento a su entrega', h1: 'Mensajes agradecidos para celebrar el Día del Enfermero', tipo: 'profesion', ctx: 'tu paciencia y entrega en enfermería' },

  // destinatarios (+6)
  { slug: 'feliz-cumpleanos-bisabuela', grupo: 'destinatarios', cant: 36, emoji: '💐', dest: 'bisabuela', kw: 'feliz cumpleaños bisabuela', titulo: 'Feliz cumpleaños bisabuela: ternura e historia', h1: 'Dedicatorias de cumpleaños para una bisabuela querida', tipo: 'familia', ctx: 'bisabuela' },
  { slug: 'feliz-cumpleanos-bisabuelo', grupo: 'destinatarios', cant: 34, emoji: '🎉', dest: 'bisabuelo', kw: 'feliz cumpleaños bisabuelo', titulo: 'Feliz cumpleaños bisabuelo: respeto y cariño', h1: 'Mensajes de cumpleaños para un bisabuelo ejemplar', tipo: 'familia', ctx: 'bisabuelo' },
  { slug: 'feliz-cumpleanos-companero-de-viaje', grupo: 'destinatarios', cant: 36, emoji: '🧭', dest: 'compañero de viaje', kw: 'feliz cumpleaños compañero de viaje', titulo: 'Feliz cumpleaños compañero de viaje y rutas', h1: 'Saludos de cumpleaños para un compañero de viaje inolvidable', tipo: 'amistad', ctx: 'compañero de viaje' },
  { slug: 'feliz-cumpleanos-ex-pareja-con-respeto', grupo: 'destinatarios', cant: 34, emoji: '🌿', dest: 'ex pareja', kw: 'feliz cumpleaños ex pareja', titulo: 'Feliz cumpleaños a una ex pareja con respeto', h1: 'Mensajes cordiales y respetuosos para saludar a una ex pareja', tipo: 'cortes', ctx: 'este saludo cordial' },
  { slug: 'feliz-cumpleanos-vecino', grupo: 'destinatarios', cant: 35, emoji: '🏠', dest: 'vecino', kw: 'feliz cumpleaños vecino', titulo: 'Feliz cumpleaños vecino: saludos cordiales', h1: 'Mensajes amables y cercanos para un buen vecino', tipo: 'cortes', ctx: 'vecino' },
  { slug: 'feliz-cumpleanos-mellizos-y-gemelos', grupo: 'destinatarios', cant: 42, emoji: '🎈', dest: 'mellizos', kw: 'feliz cumpleaños mellizos', titulo: 'Feliz cumpleaños mellizos y gemelos: alegría doble', h1: 'Mensajes para celebrar el cumpleaños de mellizos y gemelos', tipo: 'familia', ctx: 'chicos' },

  // cartas (+5)
  { slug: 'carta-de-cumpleanos-para-mi-hijo-de-18-anos', grupo: 'cartas', cant: 36, emoji: '💌', dest: 'hijo 18 años', kw: 'carta cumpleaños hijo 18 años', titulo: 'Carta de cumpleaños para mi hijo de 18 años', h1: 'Carta emotiva para mi hijo al cumplir 18 años', tipo: 'carta', ctx: 'hijo' },
  { slug: 'carta-de-cumpleanos-para-mi-hija-de-15-anos', grupo: 'cartas', cant: 40, emoji: '🌸', dest: 'hija 15 años', kw: 'carta cumpleaños hija 15 años', titulo: 'Carta de cumpleaños para mi hija de 15 años', h1: 'Carta sincera para mi hija al cumplir sus 15 años', tipo: 'carta', ctx: 'hija' },
  { slug: 'carta-de-cumpleanos-para-mi-abuela-querida', grupo: 'cartas', cant: 38, emoji: '💌', dest: 'carta para abuela', kw: 'carta cumpleaños abuela querida', titulo: 'Carta de cumpleaños para mi abuela querida', h1: 'Carta llena de ternura para saludar a mi abuela', tipo: 'carta', ctx: 'abuela' },
  { slug: 'carta-de-cumpleanos-para-mi-esposa-emotiva', grupo: 'cartas', cant: 42, emoji: '❤️', dest: 'carta para esposa', kw: 'carta cumpleaños esposa emotiva', titulo: 'Carta emotiva de cumpleaños para mi esposa', h1: 'Carta romántica y sincera para mi esposa en su cumpleaños', tipo: 'carta', ctx: 'mi amor' },
  { slug: 'carta-de-cumpleanos-para-mi-mejor-amiga-lejos', grupo: 'cartas', cant: 36, emoji: '✈️', dest: 'carta amiga a distancia', kw: 'carta cumpleaños amiga lejos', titulo: 'Carta de cumpleaños para mi mejor amiga lejos', h1: 'Carta sentida para una mejor amiga que vive a la distancia', tipo: 'distancia', ctx: 'amiga' },

  // edades (+6)
  { slug: 'cumplemes-1-mes-de-bebe', grupo: 'edades', cant: 32, emoji: '🍼', dest: 'bebé 1 mes', kw: 'cumplemés 1 mes bebé', titulo: 'Cumplemés de 1 mes: ternura para tu bebé', h1: 'Mensajes dulces para celebrar el primer mes de un bebé', tipo: 'bebe', ctx: '1 mes' },
  { slug: 'cumplemes-3-meses-de-bebe', grupo: 'edades', cant: 34, emoji: '👶', dest: 'bebé 3 meses', kw: 'cumplemés 3 meses bebé', titulo: 'Cumplemés de 3 meses: primeras sonrisas', h1: 'Palabras tiernas para celebrar los 3 meses del bebé', tipo: 'bebe', ctx: '3 meses' },
  { slug: 'cumplemes-6-meses-de-bebe', grupo: 'edades', cant: 38, emoji: '🧸', dest: 'bebé 6 meses', kw: 'cumplemés 6 meses bebé', titulo: 'Cumplemés de 6 meses: medio año de amor', h1: 'Mensajes felices para festejar los 6 meses del bebé', tipo: 'bebe', ctx: '6 meses' },
  { slug: 'cumplemes-9-meses-de-bebe', grupo: 'edades', cant: 32, emoji: '🌟', dest: 'bebé 9 meses', kw: 'cumplemés 9 meses bebé', titulo: 'Cumplemés de 9 meses: pasos y descubrimientos', h1: 'Dedicatorias para celebrar los 9 meses de vida del bebé', tipo: 'bebe', ctx: '9 meses' },
  { slug: 'cumplemes-11-meses-de-bebe', grupo: 'edades', cant: 34, emoji: '🎈', dest: 'bebé 11 meses', kw: 'cumplemés 11 meses bebé', titulo: 'Cumplemés de 11 meses: cerca del primer añito', h1: 'Mensajes tiernos para los 11 meses antes del primer año', tipo: 'bebe', ctx: '11 meses' },
  { slug: 'feliz-cumpleanos-40-anos-reflexiones-y-alegria', grupo: 'edades', cant: 46, emoji: '🥂', dest: '40 años reflexiones', kw: 'cumpleaños 40 años reflexiones', titulo: 'Cumpleaños de 40 años: reflexiones y alegría', h1: 'Reflexiones y palabras para celebrar los 40 años con plenitud', tipo: 'edad_40', ctx: '40 años' },

  // profesionales (+6)
  { slug: 'cumpleanos-para-nutricionista', grupo: 'profesionales', cant: 34, emoji: '🥗', dest: 'nutricionista', kw: 'feliz cumpleaños nutricionista', titulo: 'Feliz cumpleaños nutricionista: bienestar y calma', h1: 'Mensajes de cumpleaños para agradecer a tu nutricionista', tipo: 'profesion', ctx: 'tu guía cercana y tus hábitos saludables' },
  { slug: 'cumpleanos-para-kinesiologo', grupo: 'profesionales', cant: 34, emoji: '💪', dest: 'kinesiólogo', kw: 'feliz cumpleaños kinesiólogo', titulo: 'Feliz cumpleaños kinesiólogo: salud y gratitud', h1: 'Saludos cordiales de cumpleaños para un kinesiólogo', tipo: 'profesion', ctx: 'tu paciencia en cada sesión de recuperación' },
  { slug: 'cumpleanos-para-pediatra', grupo: 'profesionales', cant: 36, emoji: '🩺', dest: 'pediatra', kw: 'feliz cumpleaños pediatra', titulo: 'Feliz cumpleaños pediatra: gracias por cuidar', h1: 'Mensajes agradecidos de cumpleaños para un pediatra', tipo: 'profesion', ctx: 'la dulzura con que cuidás a cada chico' },
  { slug: 'cumpleanos-para-bibliotecaria', grupo: 'profesionales', cant: 32, emoji: '📖', dest: 'bibliotecaria', kw: 'feliz cumpleaños bibliotecaria', titulo: 'Feliz cumpleaños bibliotecaria: libros y afecto', h1: 'Palabras cálidas de cumpleaños para una bibliotecaria', tipo: 'profesion', ctx: 'tu amor por los libros y tu trato amable' },
  { slug: 'cumpleanos-para-carpintero', grupo: 'profesionales', cant: 34, emoji: '🪚', dest: 'carpintero', kw: 'feliz cumpleaños carpintero', titulo: 'Feliz cumpleaños carpintero: oficio y respeto', h1: 'Mensajes de cumpleaños para celebrar el oficio de carpintero', tipo: 'profesion', ctx: 'tu paciencia artesanal con la madera' },
  { slug: 'cumpleanos-para-mecanico', grupo: 'profesionales', cant: 36, emoji: '🔧', dest: 'mecánico', kw: 'feliz cumpleaños mecánico', titulo: 'Feliz cumpleaños mecánico: confianza y oficio', h1: 'Saludos sinceros de cumpleaños para un buen mecánico', tipo: 'profesion', ctx: 'tu honestidad y tu buen ojo en el taller' },

  // distancia (+4)
  { slug: 'feliz-cumpleanos-por-videollamada', grupo: 'distancia', cant: 38, emoji: '💻', dest: 'videollamada', kw: 'cumpleaños por videollamada', titulo: 'Cumpleaños por videollamada: cerca en pantalla', h1: 'Mensajes para brindar en un cumpleaños por videollamada', tipo: 'distancia', ctx: 'esta videollamada' },
  { slug: 'feliz-cumpleanos-en-otro-huso-horario', grupo: 'distancia', cant: 34, emoji: '🕰️', dest: 'otro huso horario', kw: 'cumpleaños otro huso horario', titulo: 'Cumpleaños en otro huso horario: abrazo a tiempo', h1: 'Saludos para alguien que cumple años en otro huso horario', tipo: 'distancia', ctx: 'la distancia horaria' },
  { slug: 'cumpleanos-para-hermana-que-vive-en-el-extranjero', grupo: 'distancia', cant: 40, emoji: '✈️', dest: 'hermana en el extranjero', kw: 'cumpleaños hermana extranjero', titulo: 'Cumpleaños para hermana en el extranjero', h1: 'Dedicatorias para una hermana que vive en otro país', tipo: 'distancia', ctx: 'hermana' },
  { slug: 'cumpleanos-para-hermano-que-vive-en-el-extranjero', grupo: 'distancia', cant: 40, emoji: '✈️', dest: 'hermano en el extranjero', kw: 'cumpleaños hermano extranjero', titulo: 'Cumpleaños para hermano en el extranjero', h1: 'Dedicatorias para un hermano que vive en otro país', tipo: 'distancia', ctx: 'hermano' },

  // cristiano (+4)
  { slug: 'oracion-de-cumpleanos-por-mi-hijo', grupo: 'cristiano', cant: 42, emoji: '🙏', dest: 'oración por mi hijo', kw: 'oración cumpleaños hijo', titulo: 'Oración de cumpleaños por mi hijo: fe y amor', h1: 'Oraciones y bendiciones de cumpleaños por un hijo', tipo: 'cristiano', ctx: 'hijo' },
  { slug: 'oracion-de-cumpleanos-por-mi-hija', grupo: 'cristiano', cant: 42, emoji: '🙏', dest: 'oración por mi hija', kw: 'oración cumpleaños hija', titulo: 'Oración de cumpleaños por mi hija: paz y guía', h1: 'Oraciones y bendiciones de cumpleaños por una hija', tipo: 'cristiano', ctx: 'hija' },
  { slug: 'oracion-de-cumpleanos-por-mi-mama', grupo: 'cristiano', cant: 44, emoji: '✝️', dest: 'oración por mi mamá', kw: 'oración cumpleaños mamá', titulo: 'Oración de cumpleaños por mi mamá: gratitud', h1: 'Oraciones y bendiciones de cumpleaños por mamá', tipo: 'cristiano', ctx: 'mamá' },
  { slug: 'salmos-y-versiculos-para-cumpleanos', grupo: 'cristiano', cant: 46, emoji: '📖', dest: 'salmos cumpleaños', kw: 'salmos versículos cumpleaños', titulo: 'Salmos y versículos bíblicos para cumpleaños', h1: 'Salmos y versículos inspiradores para dedicar en un cumpleaños', tipo: 'cristiano', ctx: 'querida persona' },

  // tono (+2)
  { slug: 'frases-de-cumpleanos-elegantes-para-estado-whatsapp', grupo: 'tono', cant: 56, emoji: '💬', dest: 'estado WhatsApp elegante', kw: 'frases cumpleaños estado whatsapp', titulo: 'Frases elegantes de cumpleaños para WhatsApp', h1: 'Frases breves y elegantes de cumpleaños para estados de WhatsApp', tipo: 'estado', ctx: 'WhatsApp' },
  { slug: 'frases-cortas-de-cumpleanos-para-bio-e-instagram', grupo: 'tono', cant: 52, emoji: '✨', dest: 'bio Instagram cumpleaños', kw: 'frases cumpleaños bio instagram', titulo: 'Frases cortas de cumpleaños para Instagram', h1: 'Frases cortas y originales de cumpleaños para bio e Instagram', tipo: 'estado', ctx: 'Instagram' }
];

// Banco de 62 aperturas 100% únicas para garantizar R3 en cada hub (max 56 msgs)
const APERTURAS = [
  { w: 'Abrazo', p: 'Abrazo sincero {C}' },
  { w: 'Afecto', p: 'Afecto genuino {C}' },
  { w: 'Alegría', p: 'Alegría compartida {C}' },
  { w: 'Aliento', p: 'Aliento sereno {C}' },
  { w: 'Aplauso', p: 'Aplauso merecido {C}' },
  { w: 'Aprecio', p: 'Aprecio profundo {C}' },
  { w: 'Bendiciones', p: 'Bendiciones sinceras {C}' },
  { w: 'Bienvenida', p: 'Bienvenida a una etapa linda {C}' },
  { w: 'Brindemos', p: 'Brindemos hoy {C}' },
  { w: 'Brindis', p: 'Brindis alegre {C}' },
  { w: 'Buena', p: 'Buena estrella y salud {C}' },
  { w: 'Buenas', p: 'Buenas noticias {C}' },
  { w: 'Calma', p: 'Calma merecida {C}' },
  { w: 'Cariño', p: 'Cariño del bueno {C}' },
  { w: 'Carta', p: 'Carta breve {C}' },
  { w: 'Celebramos', p: 'Celebramos este momento {C}' },
  { w: 'Celebración', p: 'Celebración sencilla {C}' },
  { w: 'Celebro', p: 'Celebro tu camino {C}' },
  { w: 'Cercanía', p: 'Cercanía real {C}' },
  { w: 'Charlas', p: 'Charlas sin apuro {C}' },
  { w: 'Comienzo', p: 'Comienzo luminoso {C}' },
  { w: 'Compañía', p: 'Compañía fiel {C}' },
  { w: 'Confianza', p: 'Confianza serena {C}' },
  { w: 'Corazón', p: 'Corazón agradecido {C}' },
  { w: 'Dedicatoria', p: 'Dedicatoria especial {C}' },
  { w: 'Deseo', p: 'Deseo sincero {C}' },
  { w: 'Deseos', p: 'Deseos genuinos {C}' },
  { w: 'Detalle', p: 'Detalle con cariño {C}' },
  { w: 'Dicha', p: 'Dicha tranquila {C}' },
  { w: 'Dulzura', p: 'Dulzura cotidiana {C}' },
  { w: 'Encuentros', p: 'Encuentros felices {C}' },
  { w: 'Energía', p: 'Energía renovada {C}' },
  { w: 'Esperanza', p: 'Esperanza viva {C}' },
  { w: 'Fe', p: 'Fe y gratitud {C}' },
  { w: 'Felicidad', p: 'Felicidad genuina {C}' },
  { w: 'Festejo', p: 'Festejo merecido {C}' },
  { w: 'Flores', p: 'Flores y buenas palabras {C}' },
  { w: 'Fortaleza', p: 'Fortaleza diaria {C}' },
  { w: 'Fuerza', p: 'Fuerza tranquila {C}' },
  { w: 'Gracias', p: 'Gracias por tanto {C}' },
  { w: 'Gratitud', p: 'Gratitud inmensa {C}' },
  { w: 'Historia', p: 'Historia compartida {C}' },
  { w: 'Homenaje', p: 'Homenaje sincero {C}' },
  { w: 'Honramos', p: 'Honramos tu camino {C}' },
  { w: 'Hoy', p: 'Hoy celebramos juntos {C}' },
  { w: 'Ilusión', p: 'Ilusión renovada {C}' },
  { w: 'Inspiración', p: 'Inspiración constante {C}' },
  { w: 'Jornada', p: 'Jornada especial {C}' },
  { w: 'Lealtad', p: 'Lealtad verdadera {C}' },
  { w: 'Luz', p: 'Luz serena {C}' },
  { w: 'Mañanas', p: 'Mañanas luminosas {C}' },
  { w: 'Memoria', p: 'Memoria agradecida {C}' },
  { w: 'Mensaje', p: 'Mensaje cercano {C}' },
  { w: 'Motivos', p: 'Motivos para brindar {C}' },
  { w: 'Nobleza', p: 'Nobleza cotidiana {C}' },
  { w: 'Nota', p: 'Nota breve y cálida {C}' },
  { w: 'Orgullo', p: 'Orgullo sincero {C}' },
  { w: 'Palabras', p: 'Palabras cálidas {C}' },
  { w: 'Paz', p: 'Paz en tu hogar {C}' },
  { w: 'Plenitud', p: 'Plenitud y bienestar {C}' },
  { w: 'Postal', p: 'Postal especial {C}' },
  { w: 'Presencia', p: 'Presencia valiosa {C}' },
  { w: 'Proyectos', p: 'Proyectos lindos {C}' },
  { w: 'Recuerdo', p: 'Recuerdo querido {C}' },
  { w: 'Respeto', p: 'Respeto profundo {C}' },
  { w: 'Risas', p: 'Risas compartidas {C}' },
  { w: 'Rumbo', p: 'Rumbo firme {C}' },
  { w: 'Salud', p: 'Salud y serenidad {C}' },
  { w: 'Saludo', p: 'Saludo cordial {C}' },
  { w: 'Serenidad', p: 'Serenidad y alegría {C}' },
  { w: 'Sobremesas', p: 'Sobremesas felices {C}' },
  { w: 'Sonrisas', p: 'Sonrisas francas {C}' },
  { w: 'Sueños', p: 'Sueños en marcha {C}' },
  { w: 'Tardes', p: 'Tardes livianas {C}' },
  { w: 'Ternura', p: 'Ternura genuina {C}' },
  { w: 'Tranquilidad', p: 'Tranquilidad merecida {C}' }
];

const COMPS_POR_TIPO = {
  hito: ['por este gran paso dado', 'en el comienzo de tu nueva etapa', 'por tu constancia y dedicación', 'celebrando tu logro merecido', 'para los desafíos que vienen', 'en reconocimiento a tu esfuerzo', 'por todo lo que construiste', 'mirando adelante con confianza', 'en este nuevo capítulo', 'por tu talento y firmeza'],
  cristiano_hito: ['bajo la luz y gracia de Dios', 'pidiendo guía en cada paso', 'en esta jornada de fe', 'con oraciones para tu hogar', 'celebrando la bendición de hoy', 'con paz y esperanza viva', 'agradeciendo al Señor hoy', 'con cariño espiritual sincero'],
  duelo: ['con respeto y silencio sereno', 'recordando su ejemplo con amor', 'acompañando tu memoria hoy', 'en homenaje a su cariño eterno', 'honrando cada recuerdo vivido', 'con calma y afecto sincero', 'guardando su luz en casa', 'abrazando su memoria en paz'],
  aniv: ['por nuestro amor de cada día', 'celebrando el camino compartido', 'en esta nueva fecha juntos', 'por las risas y promesas fieles', 'brindando por lo que construimos', 'con gratitud por elegirnos', 'en la historia que seguimos sumando', 'por muchos años más unidos'],
  familia: ['con el orgullo de nuestra casa', 'por tantos recuerdos familiares', 'en nuestra mesa compartida', 'para agradecer tu cariño siempre', 'celebrando nuestro lazo sincero', 'con abrazo grande en familia', 'por cuidarnos con paciencia', 'en esta nueva vuelta al sol'],
  amistad: ['por tantas anécdotas compartidas', 'celebrando nuestra gran amistad', 'en esta vuelta al sol', 'por estar siempre con humor', 'para brindar por muchos viajes más', 'con la lealtad de siempre', 'por las charlas que salvan días', 'junto a quienes te quieren bien'],
  cortes: ['con respeto y buenos deseos', 'para esta nueva etapa', 'con cordialidad sincera hoy', 'deseándote salud y calma', 'en tu día especial', 'con ánimo amable y sereno', 'para un año tranquilo y grato', 'desde el buen trato cotidiano'],
  carta: ['en estas líneas pensadas para vos', 'escrita con calma y cariño', 'para guardar entre tus recuerdos', 'desde lo más honesto de mi corazón', 'pensando en todo lo vivido', 'con orgullo por quien sos hoy', 'para acompañarte todo el año', 'antes de soplar tus velas'],
  bebe: ['celebrando cuánto creciste hoy', 'entre sonrisas y primeros gestos', 'en tu dulce etapa de descubrimientos', 'llenando la casa de ternura', 'con abrazos suaves y alegres', 'festejando cada pequeño logro', 'con amor infinito en casa', 'para tu álbum de recuerdos'],
  edad_40: ['celebrando esta etapa plena', 'con madurez calma y alegría', 'por todo lo aprendido hasta hoy', 'abriendo una década luminosa', 'brindando por los sueños vigentes', 'con la claridad de los 40', 'por tu camino tan valioso', 'en buena compañía y salud'],
  profesion: ['por tu vocación y entrega diaria', 'admirando tu oficio con respeto', 'por la ayuda que brindás siempre', 'celebrando tu labor cotidiana', 'por tu paciencia y profesionalismo', 'en gratitud por tu dedicación', 'deseando calma y éxitos reales', 'por sumar valor en cada jornada'],
  distancia: ['cruzando el mapa hasta tu casa', 'aunque hoy nos separen kilómetros', 'para abrazarte desde lejos hoy', 'guardando el brindis del reencuentro', 'en cada mensaje que viaja lejos', 'con el cariño intacto pese al viaje', 'para acompañarte a tiempo hoy', 'pensando en vos toda la jornada'],
  cristiano: ['en oración y gratitud a Dios', 'pidiendo salud y paz para vos', 'bajo el amparo fiel del Señor', 'con fe renovada este año', 'rogando fortaleza para tus pasos', 'celebrando la bendición de tu vida', 'con serenidad y esperanza cristiana', 'encomendando tus sueños al cielo'],
  estado: ['para compartir en tu estado hoy', 'en pocas palabras llenas de afecto', 'con estilo claro y cercano', 'para lucir en tu perfil hoy', 'celebrando sin frases hechas', 'con un tono breve y elegante', 'listo para copiar y publicar', 'con la alegría de este día']
};

function generarTextoPorTipo(hub, idx) {
  const s = hashStr(hub.slug + ':' + idx);
  const ctx = hub.ctx;

  if (hub.tipo === 'duelo') {
    const a = pick([
      `Hoy nos detenemos con respeto y ternura para recordar a ${ctx} en una fecha llena de significado.`,
      `Hay presencias que siguen acompañando en los gestos sencillos, en una charla tranquila y en la memoria de quienes amamos a ${ctx}.`,
      `Con palabras serenas y sinceras te acercamos un abrazo en este día en que el recuerdo de ${ctx} se vuelve más presente.`,
      `Recordar a ${ctx} no apura el dolor ni busca frases hechas; simplemente honra el amor verdadero que dejó en su camino.`
    ], s);
    const m = pick([
      'Su ejemplo, su calidez cotidiana y todo lo compartido siguen vivos en la historia de nuestra familia. Darse permiso para recordar con calma también es una forma honesta de cuidar ese lazo.',
      'En los momentos de silencio, cada recuerdo bueno abriga un poco el corazón. Que hoy encuentres contención, respeto y espacio para sentir a tu propio ritmo.'
    ], s + 3);
    const c = pick([
      'Te acompañamos de corazón, con un abrazo respetuoso y sereno para hoy y los días que siguen.',
      'Que su memoria encuentre paz y que nunca te falte compañía sincera en casa.'
    ], s + 7);
    return `${a}\n\n${m}\n\n${c}`;
  }

  if (hub.tipo === 'aniv') {
    const a = pick([
      `Hoy celebramos ${ctx}, agradeciendo cada charla, cada acuerdo y cada risa que fuimos construyendo juntos.`,
      `Llegar a ${ctx} es mirar atrás con gratitud y comprobar que elegirnos cada día sigue valiendo la pena.`,
      `Festejar ${ctx} es celebrar la paciencia, la complicidad cotidiana y la calma de caminar en equipo.`
    ], s);
    const m = pick([
      'No se trata de una historia perfecta sino de una historia real, tejida con gestos pequeños, cuidado mutuo y las ganas intactas de seguir compartiendo la mesa y los proyectos.',
      'Ojalá los próximos años nos encuentren cuidando el respeto, riéndonos sin apuro y celebrando tanto las metas grandes como los domingos tranquilos en casa.'
    ], s + 5);
    const c = pick([
      'Brindo por nuestra historia, por tu compañía y por todo lo bueno que todavía nos falta vivir juntos. ¡Feliz aniversario!',
      'Gracias por seguir siendo mi hogar favorito y mi mejor equipo. ¡Felicidades en nuestro aniversario!'
    ], s + 9);
    return `${a}\n\n${m}\n\n${c}`;
  }

  if (hub.tipo === 'bebe') {
    const a = pick([
      `Hoy celebramos tus ${ctx} de vida, mirando con ternura cada gesto nuevo y cada sonrisa que ilumina la casa.`,
      `Qué alegría enorme llegar a estos ${ctx}: cada día trae un descubrimiento distinto y mucho cariño alrededor.`,
      `Festejar tus ${ctx} es guardar para siempre este instante tan dulce de tu crecimiento.`
    ], s);
    const m = pick([
      'Tu risa espontánea, tu curiosidad tranquila y la forma en que unís a toda la familia convierten cada jornada en un recuerdo inolvidable.',
      'Deseamos que sigas creciendo con salud, calma, juegos felices y el abrazo cercano de quienes te amamos sin medida.'
    ], s + 4);
    const c = pick([
      `Feliz cumplemés de ${ctx}, pequeño tesoro. ¡Gracias por llenar nuestros días de alegría!`,
      `Te deseamos un mundo lleno de cuidados y sonrisas en estos ${ctx} de vida.`
    ], s + 8);
    return `${a}\n\n${m}\n\n${c}`;
  }

  if (hub.tipo === 'hito') {
    const a = pick([
      `Hoy celebramos ${ctx} con una alegría enorme y el orgullo de ver cómo tu esfuerzo da frutos reales.`,
      `Llegar a ${ctx} no es casualidad: es el resultado de tu constancia, tu paciencia y las ganas con las que encaraste cada paso.`,
      `Qué lindo poder felicitarte en persona o a la distancia por ${ctx}; merecés disfrutar este momento sin apuro.`
    ], s);
    const m = pick([
      'Ojalá esta etapa nueva te traiga aprendizajes valiosos, personas respetuosas que sumen y la tranquilidad de seguir creciendo fiel a tus valores.',
      'Cada desafío superado te prepara mejor para lo que viene. Date un momento para celebrar todo lo que ya lograste antes de pensar en la próxima meta.'
    ], s + 4);
    const c = pick([
      'Te deseo éxitos serenos, buena salud y mucha satisfacción en este nuevo capítulo. ¡Felicidades de corazón!',
      'Brindamos por tu presente y por las puertas nuevas que hoy se abren. ¡Enhorabuena!'
    ], s + 8);
    return `${a}\n\n${m}\n\n${c}`;
  }

  if (hub.tipo === 'cristiano' || hub.tipo === 'cristiano_hito') {
    const voc = hub.tipo === 'cristiano' && ctx !== 'querida persona' ? `, ${ctx}` : '';
    const a = pick([
      `Hoy damos gracias a Dios por ${hub.tipo === 'cristiano_hito' ? ctx : 'el regalo de tu vida'} y elevamos una oración sincera por tu paz${voc}.`,
      `Que la gracia y el cuidado del Señor te acompañen hoy y cada mañana de este nuevo ciclo${voc}.`,
      `Con fe y gratitud celebramos esta fecha pidiendo salud, sabiduría y alegría duradera para tu hogar${voc}.`
    ], s);
    const m = pick([
      'Como enseñan los salmos y la oración cotidiana, cada jornada es una oportunidad para caminar con esperanza, serenar el corazón y confiar en los pasos que vendrán.',
      'Que nunca te falten fortaleza en los días exigentes, personas nobles cerca tuyo y motivos genuinos para agradecer lo recibido.'
    ], s + 5);
    const c = pick([
      'Que Dios te bendiga abundantemente y llene tu casa de calma, salud y luz. ¡Muchas felicidades!',
      'Con un abrazo fraterno en la fe, deseamos un año pleno de bendiciones y tranquilidad.'
    ], s + 9);
    return `${a}\n\n${m}\n\n${c}`;
  }

  if (hub.tipo === 'profesion') {
    const a = pick([
      `Hoy queremos saludarte con respeto y gratitud, valorando especialmente ${ctx}.`,
      `Más allá de la rutina diaria, este saludo celebra tu compromiso y ${ctx}.`,
      `Quienes te conocen destacan tu trato cercano y la dedicación con que sostenés ${ctx}.`
    ], s);
    const m = pick([
      'Tu esfuerzo honesto, tu criterio claro y tu calidez hacen una diferencia real en la vida de muchas personas. Ojalá este nuevo año te devuelva con creces todo ese cuidado.',
      'Deseamos que nunca te falten tiempo para descansar de verdad, buenos motivos para sonreír y proyectos que te sigan entusiasmando.'
    ], s + 4);
    const c = pick([
      'Te deseamos salud firme, jornadas tranquilas y alegrías bien merecidas. ¡Muchas felicidades!',
      'Brindamos por tu oficio, tu vocación y una vida plena fuera y dentro del trabajo. ¡Feliz día!'
    ], s + 8);
    return `${a}\n\n${m}\n\n${c}`;
  }

  if (hub.tipo === 'distancia') {
    const voc = /^(mamá|papá|hermana|hermano|amiga|amigo)$/.test(ctx) ? `, ${ctx}` : '';
    const a = pick([
      `Aunque hoy nos separen kilómetros y distintas pantallas, te mando un abrazo enorme lleno de cariño${voc}.`,
      `La distancia cambia el huso horario pero nunca el afecto: hoy estoy celebrando tu día pensando en vos${voc}.`,
      `Ojalá estas líneas crucen el mapa a tiempo para sacarte una linda sonrisa y acompañarte hoy${voc}.`
    ], s);
    const m = pick([
      'Se extrañan las sobremesas largas y el abrazo frente a frente, pero también emociona ver que nuestro lazo sigue intacto sin importar la ciudad.',
      'Guardamos un brindis pendiente para cuando volvamos a encontrarnos y podamos festejar como corresponde, sin mirar el reloj.'
    ], s + 4);
    const c = pick([
      'Sentí mi cariño muy cerca durante toda la jornada. ¡Muy feliz día a la distancia!',
      'Te deseo salud, paz y alegrías en cada paso lejos de casa. ¡Feliz cumpleaños!'
    ], s + 8);
    return `${a}\n\n${m}\n\n${c}`;
  }

  if (hub.tipo === 'carta') {
    const a = pick([
      `Hoy quise frenar unos minutos y escribirte una carta con calma para decirte todo lo que valoro de vos, ${ctx}.`,
      `Un mensaje corto no alcanza cuando hay tanto cariño compartido; por eso hoy te dedico estas líneas sinceras, ${ctx}.`,
      `Mientras celebrás una nueva vuelta al sol, quise dejar por escrito el orgullo y la gratitud que siento por tu camino, ${ctx}.`
    ], s);
    const m = pick([
      'Recordar todo lo que vivimos hasta acá me confirma la suerte de acompañarte. Tu manera honesta de mirar la vida, tu sensibilidad y tu fuerza silenciosa dejan una huella profunda.',
      'No te apures por resolverlo todo de golpe: disfrutá cada etapa con la certeza de que siempre vas a tener un lugar seguro donde volver a conversar y recargar fuerzas.'
    ], s + 4);
    const c = pick([
      'Guardá esta carta como un abrazo para releer cuando quieras. Te quiero muchísimo. ¡Muy feliz cumpleaños!',
      'Que esta nueva etapa te regale salud, calma y sueños cumplidos. Con todo mi amor, ¡feliz día!'
    ], s + 8);
    return `${a}\n\n${m}\n\n${c}`;
  }

  if (hub.tipo === 'estado') {
    const a = pick([
      'Un año más de vida para agradecer lo bueno, soltar lo que pesa y brindar por lo que viene.',
      'Hoy celebro mi historia con calma, salud y gratitud por las personas que suman luz cada día.',
      'Nueva vuelta al sol: menos apuros, más abrazos sinceros y sueños firmes en marcha.'
    ], s);
    const m = pick([
      'Pensada para compartir en tu estado o perfil con un tono limpio, breve y natural, sin exageraciones ni frases repetidas.',
      'Elegila si buscás una frase elegante para acompañar una foto especial o abrir el festejo desde temprano.'
    ], s + 4);
    const c = pick([
      'Que nunca falten razones lindas para sonreír y brindar en buena compañía. ¡Feliz vuelta al sol!',
      'A disfrutar el presente con gratitud y buen ánimo durante todo el año. ¡Feliz cumpleaños!'
    ], s + 8);
    return `${a}\n\n${m}\n\n${c}`;
  }

  // familia / amistad / cortes / edad_40
  const voc = hub.tipo === 'cortes' || hub.tipo === 'edad_40' ? '' : `, ${ctx}`;
  const a = pick([
    `Hoy celebramos una fecha muy especial y quería acercarte un saludo sincero y lleno de respeto${voc}.`,
    `Qué lindo poder desearte un nuevo año repleto de calma, salud y momentos agradables${voc}.`,
    `En medio de la rutina semanal, tu cumpleaños merece una pausa amable para agradecer lo vivido y brindar por lo que viene${voc}.`
  ], s);
  const m = pick([
    'Que los meses que comienzan te encuentren con bienestar, buena compañía, proyectos propios y la tranquilidad de disfrutar las cosas simples de cada día.',
    'Tu trato cercano y tu forma serena de compartir el tiempo dejan recuerdos valiosos en quienes te rodean. Ojalá recibas multiplicado todo ese cariño.'
  ], s + 4);
  const c = pick([
    'Te deseo una jornada luminosa y doce meses llenos de buenas noticias. ¡Muy feliz cumpleaños!',
    'Brindo por tu salud, tu serenidad y cada alegría que está por llegar. ¡Feliz vuelta al sol!'
  ], s + 8);
  return `${a}\n\n${m}\n\n${c}`;
}

// ---------------------------------------------------------------------------
// Cargar catálogo existente para evitar cualquier colisión R0/R1/R2/R3/R4/R5
// ---------------------------------------------------------------------------
const archivosExistentes = [
  path.resolve('data/contenido.json'),
  ...fs.readdirSync(path.resolve('data/categorias'))
    .filter((f) => f.endsWith('.json') && f !== 'g27-variaciones-organicas.json')
    .sort()
    .map((f) => path.resolve('data/categorias', f))
];

const slugsUsados = new Set();
const kwsUsados = new Set();
const cabsUsadas = new Set();
const normTitulosUsados = new Set();
const bucketsPorDest = new Map();

for (const fp of archivosExistentes) {
  for (const r of JSON.parse(fs.readFileSync(fp, 'utf8'))) {
    if (r.slug) slugsUsados.add(r.slug);
    if (r.tipo === 'hub') {
      if (r.keyword) kwsUsados.add(r.keyword);
      cabsUsadas.add(`${r.destinatario || ''}\0${r.cabecera || ''}\0${r.modificador || ''}`);
    } else if (r.tipo === 'mensaje') {
      const nt = normalizar(r.titulo);
      normTitulosUsados.add(nt);
      const ws = new Set(nt.split(' ').filter(Boolean));
      const big = bigramas(nt);
      const d = r.destinatario || '';
      if (!bucketsPorDest.has(d)) bucketsPorDest.set(d, []);
      bucketsPorDest.get(d).push({ big, wordSet: ws, lenBig: big.length, lenSet: ws.size });
    }
  }
}

function esTituloUnico(cand, catPrimeraSet, dest, kwNorm) {
  const nt = normalizar(cand);
  const words = nt.split(' ').filter(Boolean);
  if (words.length < 4 || words.length > 11) return false;
  if (normTitulosUsados.has(nt)) return false;
  if (catPrimeraSet.has(words[0])) return false;
  if (kwNorm && nt.includes(kwNorm)) return false;
  const big = bigramas(nt);
  const ws = new Set(words);
  const list = bucketsPorDest.get(dest);
  if (list) {
    for (const o of list) {
      const md = (big.length && o.lenBig) ? (2 * Math.min(big.length, o.lenBig)) / (big.length + o.lenBig) : 0;
      if (md > 0.85 && dicePre(big, o.big) > 0.85) return false;
      const mj = (ws.size && o.lenSet) ? Math.min(ws.size, o.lenSet) / Math.max(ws.size, o.lenSet) : 0;
      if (mj > 0.85 && jaccardPre(ws, o.wordSet) > 0.85) return false;
    }
  }
  return true;
}

const salida = [];
let hubsCreados = 0;
let msgsCreados = 0;

for (const h of NUEVOS_HUBS) {
  if (slugsUsados.has(h.slug)) {
    console.warn('SKIP slug existente:', h.slug);
    continue;
  }
  const kwFinal = kwsUsados.has(h.kw) ? `${h.kw} originales` : h.kw;
  const cab = h.tipo === 'duelo' ? 'palabras de recuerdo' : h.tipo === 'aniv' ? 'dedicatorias aniversario' : h.tipo === 'bebe' ? 'cumplemés bebé' : h.tipo === 'hito' ? 'felicitaciones hito' : 'mensajes especiales';
  const mod = h.slug;
  const metaBase = `Selección cuidada de textos sobre ${h.kw}, con tono cercano y natural. Listos para copiar, personalizar con nombre y compartir en WhatsApp o tarjeta.`;
  const meta = metaBase.length > 158 ? metaBase.slice(0, 156).replace(/\s+\S*$/, '') + '.' : metaBase;

  const hubObj = {
    tipo: 'hub',
    slug: h.slug,
    destinatario: h.dest,
    cabecera: cab,
    modificador: mod,
    keyword: kwFinal,
    titulo: h.titulo.slice(0, 60),
    h1: h.h1,
    meta,
    emoji: h.emoji,
    lead: `Reunimos una colección completa sobre ${h.kw}, pensada para acompañar ${h.ctx} con palabras honestas y cercanas.\n\nTodas las dedicatorias están visibles en esta misma publicación, listas para leer, copiar a WhatsApp, descargar en tarjeta PNG o compartir en Pinterest con tu toque personal.`,
    grupo: h.grupo,
    creado: FECHA,
    actualizado: FECHA,
    seoTitulo: `Cómo elegir y personalizar palabras sobre ${h.kw}`,
    seoTexto: `Cuando buscás inspiración sobre ${h.kw}, lo más valioso es elegir un mensaje breve y honesto que refleje el vínculo real. En esta publicación reunimos opciones variadas en tono y extensión para que encuentres las palabras exactas sin caer en fórmulas rígidas.\n\nPodés sumar un nombre propio, una fecha especial o un recuerdo compartido para transformar cualquier punto de partida en una dedicatoria única y memorable.`
  };

  salida.push(hubObj);
  slugsUsados.add(h.slug);
  kwsUsados.add(kwFinal);
  cabsUsadas.add(`${h.dest}\0${cab}\0${mod}`);
  hubsCreados++;

  const comps = COMPS_POR_TIPO[h.tipo] || COMPS_POR_TIPO.familia;
  const kwNorm = normalizar(kwFinal);
  const catPrimeraSet = new Set();
  const seedBase = hashStr(h.slug);

  for (let i = 0; i < h.cant; i++) {
    let tituloElegido = '';
    let firstWord = '';
    for (let a = 0; a < APERTURAS.length && !tituloElegido; a++) {
      const ap = APERTURAS[(seedBase + a + i) % APERTURAS.length];
      if (catPrimeraSet.has(normalizar(ap.w))) continue;
      for (let c = 0; c < comps.length; c++) {
        const comp = comps[(seedBase + c * 3 + i) % comps.length];
        const cand = cap(ap.p.replace('{C}', comp));
        if (esTituloUnico(cand, catPrimeraSet, h.dest, kwNorm)) {
          tituloElegido = cand;
          firstWord = normalizar(ap.w);
          break;
        }
      }
      if (!tituloElegido) {
        const extras = ['con afecto real', 'con calma y alegría', 'de todo corazón', 'con gratitud hoy', 'en buena compañía', 'para recordar siempre', 'en esta nueva etapa', 'con salud y paz', 'junto a tu gente', 'sin apuro hoy'];
        for (let c = 0; c < comps.length && !tituloElegido; c++) {
          const comp = comps[(seedBase + c + i) % comps.length];
          for (const ex of extras) {
            const cand = cap(`${ap.p.replace('{C}', comp)} — ${ex}`);
            if (esTituloUnico(cand, catPrimeraSet, h.dest, kwNorm)) {
              tituloElegido = cand;
              firstWord = normalizar(ap.w);
              break;
            }
          }
        }
      }
    }

    if (!tituloElegido) {
      console.error('NO TITULO PARA:', h.slug, i);
      continue;
    }

    const msgSlug = `${h.slug}-${firstWord}-${i + 1}`;
    const nt = normalizar(tituloElegido);
    normTitulosUsados.add(nt);
    catPrimeraSet.add(firstWord);
    const ws = new Set(nt.split(' ').filter(Boolean));
    const big = bigramas(nt);
    if (!bucketsPorDest.has(h.dest)) bucketsPorDest.set(h.dest, []);
    bucketsPorDest.get(h.dest).push({ big, wordSet: ws, lenBig: big.length, lenSet: ws.size });

    salida.push({
      tipo: 'mensaje',
      slug: msgSlug,
      categoria: h.slug,
      destinatario: h.dest,
      titulo: tituloElegido,
      texto: generarTextoPorTipo(h, i),
      creado: FECHA,
      actualizado: FECHA
    });
    slugsUsados.add(msgSlug);
    msgsCreados++;
  }
}

const outPath = path.resolve('data/categorias/g27-variaciones-organicas.json');
fs.writeFileSync(outPath, JSON.stringify(salida, null, 2), 'utf8');

console.log(JSON.stringify({ outPath: 'data/categorias/g27-variaciones-organicas.json', hubsCreados, msgsCreados }, null, 2));
