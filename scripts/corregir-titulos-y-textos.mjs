import fs from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------------------
// Normalización y utilidades compatibles 100% con scripts/validador-titulos.cjs
// ---------------------------------------------------------------------------
function normalizar(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[áàä]/g, 'a')
    .replace(/[éèë]/g, 'e')
    .replace(/[íìï]/g, 'i')
    .replace(/[óòö]/g, 'o')
    .replace(/[úùü]/g, 'u')
    .replace(/ñ/g, 'n')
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
  for (let i = 0; i < t.length - 1; i++) {
    out[i] = charCode36(t[i]) * 37 + charCode36(t[i + 1]);
  }
  out.sort();
  return out;
}

function dicePre(A, B) {
  if (!A.length || !B.length) return 0;
  let hit = 0;
  let i = 0, j = 0;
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

function capitalizar(s) {
  const t = String(s || '').trim();
  if (!t) return '';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function contarPalabras(s) {
  const n = normalizar(s);
  return n ? n.split(' ').filter(Boolean).length : 0;
}

// ---------------------------------------------------------------------------
// Correcciones de contracciones y ortografía básica
// ---------------------------------------------------------------------------
function limpiarContracciones(texto) {
  if (!texto) return texto;
  return String(texto)
    .replace(/\bgracias a el\b/gi, (m) => (m[0] === 'G' ? 'Gracias al' : 'gracias al'))
    .replace(/\ba el (?!que\b|cual\b|mismo\b|hacer\b|ser\b|ver\b|ir\b|tener\b|dar\b)/gi, (m) => (m[0] === 'A' ? 'Al ' : 'al '))
    .replace(/\bde el (?!que\b|cual\b|mismo\b)/gi, (m) => (m[0] === 'D' ? 'Del ' : 'del '))
    .replace(/\b1 años\b/gi, '1 año')
    .replace(/\buna bendiciones\b/gi, 'una bendición')
    .replace(/\b  +/g, ' ');
}

function limpiarTildesTextoHub(s) {
  return String(s || '')
    .replace(/\b1 años\b/gi, '1 año')
    .replace(/\bcumplir 1 años\b/gi, 'cumplir 1 año')
    .replace(/\ben ingles\b/g, 'en inglés')
    .replace(/\bingles\b/g, 'inglés')
    .replace(/\bportugues\b/g, 'portugués')
    .replace(/\bfrances\b/g, 'francés')
    .replace(/\bjavanes\b/g, 'javanés')
    .replace(/\bjapones\b/g, 'japonés')
    .replace(/\baleman\b/g, 'alemán')
    .replace(/\bcatalan\b/g, 'catalán')
    .replace(/\bguarani\b/g, 'guaraní')
    .replace(/\bneerlandes\b/g, 'neerlandés')
    .replace(/\bmama\b/g, 'mamá')
    .replace(/\bpapa\b/g, 'papá')
    .replace(/\bmananitas\b/g, 'mañanitas')
    .replace(/\bdisenador\b/g, 'diseñador')
    .replace(/\bdisenadora\b/g, 'diseñadora')
    .replace(/\bpolicia\b/g, 'policía')
    .replace(/\bclasico\b/g, 'clásico')
    .replace(/\bdios te bendiga\b/g, 'Dios te bendiga')
    .replace(/\bmusica\b/g, 'música')
    .replace(/\bpelicula\b/g, 'película')
    .replace(/\bmedico\b/g, 'médico')
    .replace(/\bpsicologo\b/g, 'psicólogo')
    .replace(/\bpsicologa\b/g, 'psicóloga')
    .replace(/\bodontologo\b/g, 'odontólogo')
    .replace(/\bodontologa\b/g, 'odontóloga')
    .replace(/\bfotografo\b/g, 'fotógrafo')
    .replace(/\bfarmaceutica\b/g, 'farmacéutica')
    .replace(/\bmusico\b/g, 'músico')
    .replace(/\b  +/g, ' ');
}

// ---------------------------------------------------------------------------
// Perfiles semánticos naturales para profesiones (g26)
// ---------------------------------------------------------------------------
const PERFILES_PROFESION = {
  'maestra de escuela': { sust: 'tu vocación docente', accion: 'enseñar con tanta paciencia y cercanía', art: 'una maestra', fem: true },
  'enfermera': { sust: 'tu cuidado cercano', accion: 'acompañar y aliviar a cada paciente con calidez', art: 'una enfermera', fem: true },
  'enfermero': { sust: 'tu cuidado cercano', accion: 'acompañar y aliviar a cada paciente con entrega', art: 'un enfermero', fem: false },
  'abogada': { sust: 'tu criterio y firmeza', accion: 'defender cada causa con claridad y justicia', art: 'una abogada', fem: true },
  'abogado': { sust: 'tu criterio y firmeza', accion: 'defender cada causa con claridad y justicia', art: 'un abogado', fem: false },
  'ingeniera': { sust: 'tu ingenio práctico', accion: 'encontrar soluciones claras donde otros ven problemas', art: 'una ingeniera', fem: true },
  'ingeniero': { sust: 'tu ingenio práctico', accion: 'encontrar soluciones claras donde otros ven problemas', art: 'un ingeniero', fem: false },
  'arquitecta': { sust: 'tu mirada creativa', accion: 'imaginar y levantar espacios llenos de armonía', art: 'una arquitecta', fem: true },
  'arquitecto': { sust: 'tu mirada creativa', accion: 'imaginar y levantar espacios llenos de armonía', art: 'un arquitecto', fem: false },
  'chef': { sust: 'tu talento en la cocina', accion: 'convertir cada plato en un momento para recordar', art: 'un chef', fem: false },
  'pastelera': { sust: 'tu dulzura y oficio', accion: 'llenar cada mesa de aromas y tortas memorables', art: 'una pastelera', fem: true },
  'fotógrafo': { sust: 'tu ojo para la luz', accion: 'capturar instantes que merecen durar para siempre', art: 'un fotógrafo', fem: false },
  'periodista': { sust: 'tu curiosidad y palabra', accion: 'contar historias con rigor y cercanía humana', art: 'un periodista', fem: false },
  'veterinaria': { sust: 'tu ternura profesional', accion: 'cuidar con tanto amor a cada animal y su familia', art: 'una veterinaria', fem: true },
  'veterinario': { sust: 'tu ternura profesional', accion: 'cuidar con tanto amor a cada animal y su familia', art: 'un veterinario', fem: false },
  'psicóloga': { sust: 'tu escucha serena', accion: 'acompañar procesos con respeto y empatía', art: 'una psicóloga', fem: true },
  'psicólogo': { sust: 'tu escucha serena', accion: 'acompañar procesos con respeto y empatía', art: 'un psicólogo', fem: false },
  'contadora': { sust: 'tu orden y criterio', accion: 'poner claridad en cada número y proyecto', art: 'una contadora', fem: true },
  'contador': { sust: 'tu orden y criterio', accion: 'poner claridad en cada número y proyecto', art: 'un contador', fem: false },
  'programador': { sust: 'tu lógica y creatividad', accion: 'resolver problemas complejos y construir ideas reales', art: 'un programador', fem: false },
  'programadora': { sust: 'tu lógica y creatividad', accion: 'resolver problemas complejos y construir ideas reales', art: 'una programadora', fem: true },
  'diseñadora': { sust: 'tu sensibilidad estética', accion: 'dar forma y color a cada proyecto con identidad', art: 'una diseñadora', fem: true },
  'diseñador': { sust: 'tu sensibilidad estética', accion: 'dar forma y color a cada proyecto con identidad', art: 'un diseñador', fem: false },
  'bombero': { sust: 'tu valentía serena', accion: 'estar siempre dispuesto a cuidar a toda la comunidad', art: 'un bombero', fem: false },
  'policía': { sust: 'tu compromiso diario', accion: 'proteger y servir con responsabilidad y templanza', art: 'un policía', fem: false },
  'entrenador deportivo': { sust: 'tu impulso constante', accion: 'motivar a cada persona a superarse con respeto', art: 'un entrenador', fem: false },
  'entrenadora': { sust: 'tu impulso constante', accion: 'motivar a cada persona a superarse con respeto', art: 'una entrenadora', fem: true },
  'emprendedora': { sust: 'tu empuje y visión', accion: 'transformar tus ideas en proyectos con alma propia', art: 'una emprendedora', fem: true },
  'emprendedor': { sust: 'tu empuje y visión', accion: 'transformar tus ideas en proyectos con alma propia', art: 'un emprendedor', fem: false },
  'estilista': { sust: 'tu buen gusto', accion: 'hacer que cada persona salga más segura y contenta', art: 'una estilista', fem: true },
  'peluquero': { sust: 'tu oficio y trato amable', accion: 'regalar confianza y buena charla en cada visita', art: 'un peluquero', fem: false },
  'músico': { sust: 'tu pasión por la música', accion: 'emocionar y alegrar cada encuentro con tus acordes', art: 'un músico', fem: false },
  'cantante': { sust: 'tu voz y tu talento', accion: 'emocionar a todos con cada canción que regalás', art: 'un cantante', fem: false },
  'farmacéutica': { sust: 'tu atención cercana', accion: 'orientar y cuidar la salud de cada vecino con paciencia', art: 'una farmacéutica', fem: true },
  'odontólogo': { sust: 'tu precisión y calma', accion: 'cuidar la salud y devolver sonrisas con confianza', art: 'un odontólogo', fem: false },
  'odontóloga': { sust: 'tu precisión y calma', accion: 'cuidar la salud y devolver sonrisas con confianza', art: 'una odontóloga', fem: true }
};

// ---------------------------------------------------------------------------
// Diccionario de 70+ inicios naturales en español (100% gramaticales)
// Cada entrada: { w: primeraPalabra, frases: [plantillas completas con sentido] }
// Se usa {S} = cierre/contexto natural, {D} = etiqueta corta segura opcional
// ---------------------------------------------------------------------------
const TITULOS_INICIO = [
  { w: 'Abrazo', p: ['Abrazo sincero {C}', 'Abrazo enorme {C}', 'Abrazo fuerte {C}', 'Abrazo cálido {C}'] },
  { w: 'Afecto', p: ['Afecto genuino {C}', 'Afecto sincero {C}', 'Afecto cercano {C}'] },
  { w: 'Alegría', p: ['Alegría compartida {C}', 'Alegría verdadera {C}', 'Alegría plena {C}'] },
  { w: 'Aliento', p: ['Aliento sereno {C}', 'Aliento sincero {C}', 'Aliento cercano {C}'] },
  { w: 'Aplauso', p: ['Aplauso merecido {C}', 'Aplauso sincero {C}', 'Aplauso cálido {C}'] },
  { w: 'Aprecio', p: ['Aprecio sincero {C}', 'Aprecio profundo {C}', 'Aprecio enorme {C}'] },
  { w: 'Bendiciones', p: ['Bendiciones sinceras {C}', 'Bendiciones abundantes {C}', 'Bendiciones hoy {C}'] },
  { w: 'Bienvenida', p: ['Bienvenida a una etapa linda {C}', 'Bienvenida a este ciclo {C}'] },
  { w: 'Brindemos', p: ['Brindemos hoy {C}', 'Brindemos juntos {C}', 'Brindemos con ganas {C}'] },
  { w: 'Brindis', p: ['Brindis alegre {C}', 'Brindis especial {C}', 'Brindis sincero {C}'] },
  { w: 'Buena', p: ['Buena salud y calma {C}', 'Buena estrella {C}', 'Buena energía {C}'] },
  { w: 'Buenas', p: ['Buenas noticias {C}', 'Buenas razones para celebrar {C}', 'Buenas vibras {C}'] },
  { w: 'Calma', p: ['Calma y alegría {C}', 'Calma bonita {C}', 'Calma merecida {C}'] },
  { w: 'Cariño', p: ['Cariño del bueno {C}', 'Cariño sincero {C}', 'Cariño inmenso {C}'] },
  { w: 'Carta', p: ['Carta breve {C}', 'Carta sincera {C}', 'Carta pensada {C}'] },
  { w: 'Celebramos', p: ['Celebramos tu vida {C}', 'Celebramos tu día {C}', 'Celebramos tu alegría {C}'] },
  { w: 'Celebración', p: ['Celebración merecida {C}', 'Celebración sencilla {C}', 'Celebración alegre {C}'] },
  { w: 'Celebro', p: ['Celebro tu existencia {C}', 'Celebro este día {C}', 'Celebro tu camino {C}'] },
  { w: 'Cercanía', p: ['Cercanía real {C}', 'Cercanía genuina {C}', 'Cercanía siempre {C}'] },
  { w: 'Charlas', p: ['Charlas largas y risas {C}', 'Charlas sin apuro {C}'] },
  { w: 'Chispa', p: ['Chispa y buen humor {C}', 'Chispa alegre {C}'] },
  { w: 'Comienzo', p: ['Comienzo luminoso {C}', 'Comienzo tranquilo {C}', 'Comienzo feliz {C}'] },
  { w: 'Compañía', p: ['Compañía fiel {C}', 'Compañía bonita {C}', 'Compañía que suma {C}'] },
  { w: 'Complicidad', p: ['Complicidad intacta {C}', 'Complicidad de siempre {C}'] },
  { w: 'Confianza', p: ['Confianza y calma {C}', 'Confianza mutua {C}'] },
  { w: 'Corazón', p: ['Corazón contento {C}', 'Corazón agradecido {C}'] },
  { w: 'Cuidamos', p: ['Cuidamos este vínculo {C}', 'Cuidamos los buenos momentos {C}'] },
  { w: 'Dedicatoria', p: ['Dedicatoria especial {C}', 'Dedicatoria sencilla {C}', 'Dedicatoria sincera {C}'] },
  { w: 'Deseo', p: ['Deseo sincero {C}', 'Deseo bonito {C}', 'Deseo de corazón {C}'] },
  { w: 'Deseos', p: ['Deseos genuinos {C}', 'Deseos lindos {C}', 'Deseos de calma {C}'] },
  { w: 'Detalle', p: ['Detalle sencillo {C}', 'Detalle especial {C}', 'Detalle con cariño {C}'] },
  { w: 'Dicha', p: ['Dicha serena {C}', 'Dicha compartida {C}'] },
  { w: 'Disfrutá', p: ['Disfrutá tu día {C}', 'Disfrutá cada momento {C}', 'Disfrutá sin apuros {C}'] },
  { w: 'Dulzura', p: ['Dulzura y paz {C}', 'Dulzura cotidiana {C}'] },
  { w: 'Encuentros', p: ['Encuentros felices {C}', 'Encuentros que abrigan {C}'] },
  { w: 'Energía', p: ['Energía renovada {C}', 'Energía linda {C}', 'Energía positiva {C}'] },
  { w: 'Esperanza', p: ['Esperanza viva {C}', 'Esperanza firme {C}'] },
  { w: 'Estrellas', p: ['Estrellas y buenos deseos {C}', 'Estrellas a tu favor {C}'] },
  { w: 'Fe', p: ['Fe y gratitud {C}', 'Fe serena {C}', 'Fe renovada {C}'] },
  { w: 'Felicidad', p: ['Felicidad genuina {C}', 'Felicidad tranquila {C}', 'Felicidad plena {C}'] },
  { w: 'Festejo', p: ['Festejo alegre {C}', 'Festejo merecido {C}', 'Festejo sencillo {C}'] },
  { w: 'Flores', p: ['Flores y buenas palabras {C}', 'Flores para tu mesa {C}'] },
  { w: 'Fortaleza', p: ['Fortaleza y serenidad {C}', 'Fortaleza diaria {C}'] },
  { w: 'Fuerza', p: ['Fuerza y tranquilidad {C}', 'Fuerza bonita {C}'] },
  { w: 'Ganas', p: ['Ganas de verte sonreír {C}', 'Ganas de brindar {C}'] },
  { w: 'Gracias', p: ['Gracias por estar siempre {C}', 'Gracias de corazón {C}', 'Gracias por tanto {C}'] },
  { w: 'Gratitud', p: ['Gratitud inmensa {C}', 'Gratitud sincera {C}', 'Gratitud profunda {C}'] },
  { w: 'Historia', p: ['Historia que seguimos escribiendo {C}', 'Historia compartida {C}'] },
  { w: 'Homenaje', p: ['Homenaje sincero {C}', 'Homenaje sencillo {C}', 'Homenaje merecido {C}'] },
  { w: 'Honramos', p: ['Honramos tu camino {C}', 'Honramos tu ejemplo {C}'] },
  { w: 'Hoy', p: ['Hoy celebramos con vos {C}', 'Hoy es tu momento {C}', 'Hoy brindamos {C}'] },
  { w: 'Ilusión', p: ['Ilusión renovada {C}', 'Ilusión bonita {C}'] },
  { w: 'Inspiración', p: ['Inspiración constante {C}', 'Inspiración viva {C}'] },
  { w: 'Jornada', p: ['Jornada especial {C}', 'Jornada luminosa {C}'] },
  { w: 'Juntos', p: ['Juntos en la alegría {C}', 'Juntos celebrando {C}'] },
  { w: 'Lealtad', p: ['Lealtad verdadera {C}', 'Lealtad que perdura {C}'] },
  { w: 'Lindo', p: ['Lindo día para celebrar {C}', 'Lindo momento {C}'] },
  { w: 'Luz', p: ['Luz propia {C}', 'Luz serena {C}', 'Luz constante {C}'] },
  { w: 'Mañanas', p: ['Mañanas tranquilas {C}', 'Mañanas luminosas {C}'] },
  { w: 'Memoria', p: ['Memoria agradecida {C}', 'Memoria viva {C}'] },
  { w: 'Mensaje', p: ['Mensaje cercano {C}', 'Mensaje especial {C}', 'Mensaje sincero {C}'] },
  { w: 'Merecés', p: ['Merecés un día hermoso {C}', 'Merecés todo lo bueno {C}'] },
  { w: 'Motivos', p: ['Motivos para festejar {C}', 'Motivos para sonreír {C}'] },
  { w: 'Música', p: ['Música y alegría {C}', 'Música para tu festejo {C}'] },
  { w: 'Nobleza', p: ['Nobleza cotidiana {C}', 'Nobleza genuina {C}'] },
  { w: 'Nota', p: ['Nota breve y cálida {C}', 'Nota especial {C}', 'Nota sincera {C}'] },
  { w: 'Nueva', p: ['Nueva vuelta al sol {C}', 'Nueva etapa feliz {C}'] },
  { w: 'Nuevos', p: ['Nuevos caminos abiertos {C}', 'Nuevos sueños {C}'] },
  { w: 'Orgullo', p: ['Orgullo inmenso {C}', 'Orgullo sincero {C}', 'Orgullo enorme {C}'] },
  { w: 'Palabras', p: ['Palabras sinceras {C}', 'Palabras breves {C}', 'Palabras cálidas {C}'] },
  { w: 'Paz', p: ['Paz y buena salud {C}', 'Paz en tu hogar {C}', 'Paz merecida {C}'] },
  { w: 'Pensamientos', p: ['Pensamientos lindos {C}', 'Pensamientos de cariño {C}'] },
  { w: 'Plenitud', p: ['Plenitud y bienestar {C}', 'Plenitud cotidiana {C}'] },
  { w: 'Postal', p: ['Postal especial {C}', 'Postal sencilla {C}', 'Postal llena de afecto {C}'] },
  { w: 'Presencia', p: ['Presencia que abriga {C}', 'Presencia valiosa {C}'] },
  { w: 'Proyectos', p: ['Proyectos lindos {C}', 'Proyectos cumplidos {C}'] },
  { w: 'Razones', p: ['Razones para brindar {C}', 'Razones para agradecer {C}'] },
  { w: 'Recuerdo', p: ['Recuerdo imborrable {C}', 'Recuerdo querido {C}'] },
  { w: 'Regalo', p: ['Regalo de palabras {C}', 'Regalo sencillo {C}'] },
  { w: 'Respeto', p: ['Respeto profundo {C}', 'Respeto y afecto {C}'] },
  { w: 'Risas', p: ['Risas compartidas {C}', 'Risas verdaderas {C}'] },
  { w: 'Rumbo', p: ['Rumbo firme {C}', 'Rumbo luminoso {C}'] },
  { w: 'Salud', p: ['Salud y serenidad {C}', 'Salud y buenos ratos {C}'] },
  { w: 'Saludo', p: ['Saludo cordial {C}', 'Saludo especial {C}', 'Saludo cercano {C}'] },
  { w: 'Serenidad', p: ['Serenidad y alegría {C}', 'Serenidad en casa {C}'] },
  { w: 'Siempre', p: ['Siempre cerca tuyo {C}', 'Siempre celebrando {C}'] },
  { w: 'Sobremesas', p: ['Sobremesas sin reloj {C}', 'Sobremesas felices {C}'] },
  { w: 'Sonrisas', p: ['Sonrisas francas {C}', 'Sonrisas que quedan {C}'] },
  { w: 'Sueños', p: ['Sueños cumplidos {C}', 'Sueños en marcha {C}'] },
  { w: 'Tardes', p: ['Tardes livianas {C}', 'Tardes felices {C}'] },
  { w: 'Ternura', p: ['Ternura genuina {C}', 'Ternura cotidiana {C}'] },
  { w: 'Tiempo', p: ['Tiempo bien vivido {C}', 'Tiempo de calidad {C}'] },
  { w: 'Todo', p: ['Todo lo mejor {C}', 'Todo mi cariño {C}'] },
  { w: 'Tranquilidad', p: ['Tranquilidad y salud {C}', 'Tranquilidad merecida {C}'] },
  { w: 'Un', p: ['Un año hermoso {C}', 'Un deseo genuino {C}', 'Un saludo especial {C}'] },
  { w: 'Una', p: ['Una etapa brillante {C}', 'Una pausa alegre {C}', 'Una vida bonita {C}'] },
  { w: 'Valoramos', p: ['Valoramos tu entrega {C}', 'Valoramos tu presencia {C}'] },
  { w: 'Vida', p: ['Vida plena {C}', 'Vida con salud {C}'] },
  { w: 'Vocación', p: ['Vocación admirada {C}', 'Vocación que inspira {C}'] }
];

// Complementos naturales y gramaticalmente universales por tipo de hub
const COMPS_GENERAL = [
  'para este nuevo año que comienza',
  'en tu día más especial',
  'para acompañar tu mesa hoy',
  'con los tuyos muy cerca',
  'en esta nueva vuelta al sol',
  'para celebrar lo que sos',
  'desde el primer brindis de hoy',
  'en medio de risas verdaderas',
  'para guardar en la memoria',
  'en cada meta que te propongas',
  'para arrancar esta etapa nueva',
  'al caer la tarde en familia',
  'junto a quienes te quieren bien',
  'para disfrutar cada instante',
  'con calma y buenas noticias',
  'para sumar motivos de alegría',
  'al soplar todas las velas',
  'antes de que termine el día',
  'para una mañana llena de paz',
  'cuando empiece el festejo',
  'en cada paso que des este año',
  'para recordar los buenos momentos',
  'lleno de historias compartidas',
  'para celebrar tu entrega diaria',
  'con gente querida alrededor',
  'para llenar tu casa de risa',
  'por todo lo lindo que vendrá',
  'en un capítulo lleno de salud',
  'para festejar sin mirar el reloj',
  'con el corazón tranquilo y feliz',
  'para abrir puertas nuevas',
  'en una reunión inolvidable',
  'por tu manera de cuidar a todos',
  'para compartir una charla linda',
  'en este aniversario de vida',
  'con la mesa puesta y buena onda',
  'para celebrar cada logro chico',
  'en tardes tranquilas de domingo',
  'para que nunca falten abrazos',
  'con un café caliente y buen humor',
  'por los planes que están por llegar',
  'en compañía de tu gente favorita',
  'para brindar por la salud',
  'con palabras simples y sinceras',
  'para acompañarte todo el año',
  'por lo mucho que nos enseñás',
  'en el abrazo que te espera',
  'para celebrar tu camino recorrido',
  'entre anécdotas de nuestra gente',
  'por un año liviano y sereno',
  'para iluminar esta jornada',
  'con la calidez de siempre',
  'para recordar cuánto valés',
  'al abrir una etapa distinta',
  'por tu bondad de todos los días',
  'para atesorar con una sonrisa',
  'en el centro de la celebración',
  'con buena música de fondo',
  'para sumar paz a tus días',
  'por el cariño que nos une',
  'en los proyectos que imaginás',
  'para honrar tus esfuerzos reales',
  'con el afecto intacto de siempre',
  'para seguir sumando aventuras',
  'en el corazón de esta fiesta',
  'por tu sonrisa contagiosa',
  'para regalar una pausa linda',
  'en este festejo tan esperado',
  'con gratitud por tu compañía',
  'para disfrutar en buena ley',
  'por todo lo bueno que sembrás',
  'en una jornada inolvidable',
  'para empezar con el pie derecho',
  'con la alegría a flor de piel',
  'para mantener viva la esperanza',
  'en cada rincón de tu hogar',
  'por tu manera tan generosa',
  'para cerrar este ciclo en paz',
  'con la serenidad que merecés',
  'para seguir compartiendo la vida'
];

const COMPS_EXTRA_TIPO = {
  familia: [
    'para agradecer todo tu cariño en casa',
    'por ser sostén de la familia',
    'en nuestra mesa de cada domingo',
    'por tantos recuerdos familiares',
    'para celebrar nuestro lazo de sangre',
    'con el orgullo de ser tu familia',
    'por cuidarnos siempre con paciencia',
    'en cada charla de sobremesa familiar',
    'para honrar tu historia con nosotros',
    'por la unión que siempre cuidás',
    'desde el cariño de toda la casa',
    'para abrazarte fuerte en familia',
    'por tantos consejos oportunos',
    'en el abrigo de nuestro hogar',
    'por el ejemplo que nos das cada día',
    'para festejar el orgullo de tenerte',
    'entre fotos y anécdotas de casa',
    'por tu presencia firme en la familia',
    'para agradecer tu paciencia eterna',
    'en la alegría de reunirnos hoy'
  ],
  cristiano: [
    'bajo la gracia y paz de Dios',
    'pidiendo luz para cada paso',
    'con fe en lo bueno que viene',
    'rogando salud para tu hogar',
    'en el amparo de cada oración',
    'agradeciendo a Dios por tu vida',
    'con bendiciones para tu camino',
    'deseando fortaleza desde la fe',
    'para que el cielo guarde tus pasos',
    'con esperanza puesta en el Señor',
    'en gratitud por tu fe cotidiana',
    'pidiendo sabiduría para este año',
    'bajo un manto de serenidad divina',
    'para celebrar el regalo de tu vida',
    'con oraciones de paz y bienestar',
    'en la promesa de días luminosos',
    'para que nunca te falte consuelo',
    'con la guía fiel de cada mañana',
    'en el abrazo espiritual de hoy',
    'por la luz que sembrás con fe'
  ],
  distancia: [
    'aunque hoy nos separen kilómetros',
    'cruzando el mapa hasta tu puerta',
    'para acortar la distancia con cariño',
    'desde lejos pero bien cerca',
    'en el abrazo que te debo al volver',
    'para brindar por videollamada hoy',
    'pensando en tu ciudad esta mañana',
    'aunque no podamos compartir la mesa',
    'enviándote calor hasta donde estés',
    'en el puente invisible del afecto',
    'para sentirnos juntos pese al viaje',
    'guardando un brindis para el reencuentro',
    'por el cariño que no entiende de millas',
    'desde este lado del mapa con afecto',
    'para llegar puntual a tu mañana',
    'soñando con el próximo abrazo',
    'en cada mensaje que cruza fronteras',
    'aunque falte la torta en persona',
    'llevándote en mente todo el día',
    'para que sientas nuestro abrazo lejos'
  ],
  profesion: [
    'por tu compromiso y oficio diario',
    'admirando tu entrega profesional',
    'por la calidad humana en tu labor',
    'en homenaje a tu vocación sincera',
    'por el respeto que te ganás trabajando',
    'celebrando tu talento y constancia',
    'por hacer tu trabajo con tanto amor',
    'con admiración por tu trayectoria',
    'por dejar huella en cada proyecto',
    'en honor a tu esfuerzo cotidiano',
    'por inspirar con tu dedicación',
    'deseando éxitos en cada desafío',
    'por tu paciencia y profesionalismo',
    'en reconocimiento a tu gran labor',
    'por sumar calma en jornadas intensas',
    'celebrando tu crecimiento constante',
    'por tu criterio claro cada día',
    'en gratitud por tu ayuda diaria',
    'por brillar en tu profesión hoy',
    'con respeto por tu trabajo honesto'
  ],
  humor: [
    'antes de prender tantas velas',
    'sin contar los años en voz alta',
    'por la torta y la siesta merecida',
    'con permiso oficial para repetir postre',
    'sobreviviendo al grupo de WhatsApp',
    'mientras el café hace milagros',
    'celebrando que seguís con la misma chispa',
    'sin hablar de la edad real hoy',
    'con humor fino y cero solemnidad',
    'antes de dormir antes de medianoche',
    'para reírnos un rato de los años',
    'con la promesa de no traer extintor',
    'festejando la juventud acumulada',
    'con derecho legal a pedir doble porción',
    'mientras duren las ganas de festejar',
    'riéndonos juntos del paso del tiempo',
    'sin hacer cuentas frente al espejo',
    'con cero drama y mucha risa',
    'por un año con más siestas felices',
    'brindando con humor por otro ciclo'
  ],
  carteles: [
    'para lucir en tu cartel hoy',
    'en letras claras sobre papel kraft',
    'ideal para decorar la torta',
    'para recibir a todos en la puerta',
    'en una tarjeta escrita a mano',
    'pensado para el globo de la fiesta',
    'con trazo limpio para tu foto',
    'en la etiqueta del regalo sorpresa',
    'para acompañar un ramo de flores',
    'en la caja del desayuno especial',
    'ideal para tu pizarra de bienvenida',
    'con aire minimalista y festivo',
    'para el centro de la mesa dulce',
    'listo para colgar en el festejo',
    'en una cinta delicada de papel',
    'para destacar en tu foto del día',
    'con letra bonita y tono cálido',
    'en un topper simple de torta',
    'para personalizar el rincón de fotos',
    'con el toque justo de alegría'
  ],
  no_cumple: [
    'aunque hoy no sea tu cumpleaños',
    'solo porque sí en este día común',
    'para festejar sin esperar el calendario',
    'celebrando un día cualquiera contigo',
    'porque cualquier martes merece un brindis',
    'sin velas pero con mucho afecto',
    'para alegrarte una semana normal',
    'por el simple gusto de saludarte',
    'en este festejo fuera de fecha',
    'para recordarte cuánto valés',
    'sin esperar a tu fecha oficial',
    'en una pausa alegre de rutina',
    'por las ganas de sacarte una sonrisa',
    'celebrando que hoy coincidimos aquí',
    'para inventar un motivo bonito',
    'con espíritu de fiesta improvisada',
    'en un abrazo sin razón especial',
    'para romper la monotonía del día',
    'con cariño que no espera fechas',
    'por el placer de celebrarte hoy'
  ],
  auto_saludo: [
    'celebrando todo lo que superé',
    'agradeciendo el camino que recorrí',
    'en paz con la persona que soy',
    'brindando por mis ganas de seguir',
    'con orgullo por mis pasos firmes',
    'eligiendo calma para mi nueva etapa',
    'abrazando mis aprendizajes del año',
    'dándome permiso para disfrutar hoy',
    'celebrando mi propia historia real',
    'con gratitud por seguir en pie',
    'apostando por mis nuevos sueños',
    'cuidando mi paz y mi energía',
    'honrando cada logro conseguido',
    'mirando adelante con ilusión calma',
    'felicitándome por no rendirme',
    'valorando lo simple de mi vida',
    'abriendo espacio a días mejores',
    'con el corazón liviano y sincero',
    'aprendiendo a festejarme más seguido',
    'agradeciendo estar aquí un año más'
  ],
  idioma: [
    'para saludar en otro idioma hoy',
    'con pronunciación clara y afecto',
    'en un saludo con aire internacional',
    'para sorprender con un gesto distinto',
    'sumando palabras de otras tierras',
    'con tono cálido y acento cuidado',
    'para enviar en tarjeta o mensaje',
    'celebrando en lenguas del mundo',
    'en una dedicatoria original hoy',
    'con encanto bilingüe y cariño',
    'para leer en voz alta al brindar',
    'con sonido alegre para el festejo',
    'en un detalle cultural inolvidable',
    'para abrir la charla con sonrisa',
    'combinando tradición y ternura'
  ],
  serenata: [
    'al ritmo de guitarras y canciones',
    'con acordes suaves por la mañana',
    'en una serenata llena de cariño',
    'cantando fuerte al empezar el día',
    'con música alegre para tu ventana',
    'para acompañar las mañanitas hoy',
    'entre melodías y brindis sinceros',
    'con la guitarra lista para festejar',
    'en un audio cantado con afecto',
    'para celebrar cantando en familia',
    'con ritmo de fiesta en casa',
    'llenando el patio de canciones',
    'en una dedicatoria con melodía',
    'para abrir el festejo con música',
    'cantando tu vida con alegría'
  ],
  banderines: [
    'para colgar banderines bien derechos',
    'al recortar e imprimir en hoja A4',
    'para combinar colores en tu guirnalda',
    'cuidando el papel de tus banderines',
    'para armar una decoración casera prolija',
    'al elegir el hilo y las pinzas',
    'para lograr fotos luminosas de fiesta',
    'en el montaje de tu mesa principal',
    'para ahorrar tinta al imprimir en casa',
    'al perforar cada triángulo con cuidado',
    'para decorar patios y paredes sin marcas',
    'al diseñar letras legibles de lejos'
  ]
};

// Etiquetas seguras y cortas para desambiguar R2 cuando hay muchos mensajes del mismo destinatario
const SUFIJOS_SEGURIDAD = [
  '— un abrazo enorme', '— con todo cariño', '— con gratitud real',
  '— de todo corazón', '— en esta vuelta al sol', '— con calma y alegría',
  '— junto a tu gente', '— con salud y paz', '— con muy buen humor',
  '— las mejores noticias', '— tardes tranquilas', '— risas sinceras',
  '— sin mirar el reloj', '— sueños cumplidos', '— con ánimo sereno',
  '— nuevos proyectos', '— con afecto intacto', '— mucha luz propia',
  '— charlas bonitas', '— pasos firmes', '— días livianos',
  '— con mucho orgullo', '— buena compañía', '— paz en casa',
  '— recuerdos lindos', '— con plena alegría', '— bienestar diario',
  '— energía renovada', '— sobremesas felices', '— caminos abiertos',
  '— brindis merecido', '— con respeto sincero', '— cariño verdadero',
  '— calma merecida', '— buena estrella', '— con ilusión nueva',
  '— un año hermoso', '— sonrisas francas', '— con mucha ternura',
  '— gente leal cerca', '— momentos memorables', '— con paz interior',
  '— tardes de café', '— logros merecidos', '— fuerza tranquila',
  '— buena música', '— con luz propia', '— tiempo para vos',
  '— noticias gratas', '— encuentros felices', '— con el alma en calma',
  '— afectos cercanos', '— con alegría sincera', '— descanso merecido',
  '— ánimo renovado', '— con gratitud inmensa', '— proyectos lindos',
  '— paz cotidiana', '— con esperanza viva', '— salud plena',
  '— buenos deseos', '— con mucho afecto', '— armonía en casa'
];

// ---------------------------------------------------------------------------
// Detección de tipo de hub
// ---------------------------------------------------------------------------
function detectarPerfilHub(hub, archivo) {
  const s = (hub.slug || '').toLowerCase();
  const g = (hub.grupo || '').toLowerCase();
  const d = (hub.destinatario || '').toLowerCase();
  if (archivo.includes('banderines')) return 'banderines';
  if (d === 'letras y carteles' || s.startsWith('ideas-texto-') || s.includes('letras-bonitas')) return 'carteles';
  if (d === 'no cumpleaños' || s.includes('no-cumpleanos')) return 'no_cumple';
  if (d === 'para mí mismo' || d === 'para mí' || s.startsWith('auto-saludo-') || s.includes('a-mi-mismo')) return 'auto_saludo';
  if (d === 'bendiciones' || g === 'cristiano' || s.includes('bendicion') || s.includes('dios-te-bendiga')) return 'cristiano';
  if (d === 'serenata musical' || d === 'serenata' || s.startsWith('dedicatoria-musical-') || s.includes('mariachi')) return 'serenata';
  if (d === 'humor y memes' || d === 'meme' || s.startsWith('humor-cumpleanos-') || s.includes('para-memes')) return 'humor';
  if (archivo.includes('g26-')) return 'profesion';
  if (g === 'distancia' || s.includes('distancia') || d === 'amor a distancia') return 'distancia';
  if (archivo.includes('g24-') || s.includes('en-ingles') || s.includes('en-coreano')) return 'idioma';
  if (g === 'familia') return 'familia';
  if (g === 'edades') return 'edad';
  return 'general';
}

// ---------------------------------------------------------------------------
// Generación de cuerpo natural y gramatical para g21-g26
// ---------------------------------------------------------------------------
const APERTURAS_GENERO = {
  familia: [
    (voc) => `Hoy es un día muy especial en la familia y quiero saludarte con todo mi cariño, ${voc}.`,
    (voc) => `Qué alegría poder celebrar un año más de tu vida cerca de los tuyos, ${voc}.`,
    (voc) => `Antes de que avancen las horas y se llene el teléfono de mensajes, quería dedicarte estas palabras, ${voc}.`,
    (voc) => `Entre tantas corridas cotidianas, tu cumpleaños es la mejor excusa para frenar y decirte cuánto te quiero, ${voc}.`,
    (voc) => `Te mando un abrazo grande y lleno de afecto en este nuevo cumpleaños, ${voc}.`,
    (voc) => `Celebrar tu vida nos recuerda la suerte que tenemos de compartir la familia contigo, ${voc}.`
  ],
  cristiano: [
    (voc) => `Hoy le agradezco a Dios por el regalo de tu vida y por todo lo bueno que sembrás, ${voc}.`,
    (voc) => `Que en este nuevo año de vida nunca te falten la paz, la salud y la compañía del Señor, ${voc}.`,
    (voc) => `Te envío una oración sincera y un abrazo lleno de fe en tu cumpleaños, ${voc}.`,
    (voc) => `Hoy celebramos tu vida pidiendo que el cielo siga iluminando cada uno de tus pasos, ${voc}.`,
    (voc) => `Con gratitud y esperanza, le pido a Dios que te bendiga abundantemente en este ciclo, ${voc}.`
  ],
  distancia: [
    (voc) => `Aunque hoy nos separen kilómetros y no podamos brindar frente a frente, te abrazo fuerte desde acá, ${voc}.`,
    (voc) => `La distancia cambia el mapa pero nunca el cariño: hoy estoy celebrando tu cumpleaños pensando en vos, ${voc}.`,
    (voc) => `Me habría encantado pasar por tu casa a darte un abrazo largo; mientras tanto, recibí estas palabras sinceras, ${voc}.`,
    (voc) => `Hoy toca festejar a través de la pantalla, pero con el mismo entusiasmo de siempre, ${voc}.`,
    (voc) => `Ojalá este mensaje cruce el mapa a tiempo para sacarte una linda sonrisa al despertar, ${voc}.`
  ],
  amistad: [
    (voc) => `Hoy se festeja en grande porque cumple años una persona indispensable en mi vida, ${voc}.`,
    (voc) => `Gracias por las risas compartidas, la lealtad sin vueltas y el aguante de siempre, ${voc}.`,
    (voc) => `Aprovecho tu cumpleaños para recordarte lo mucho que valoro tenerte en mi camino, ${voc}.`,
    (voc) => `Pocos vínculos se sostienen con tanta honestidad y buen humor como el nuestro, ${voc}.`,
    (voc) => `Brindo por otro año lleno de charlas largas, anécdotas y encuentros inolvidables, ${voc}.`
  ],
  pareja: [
    (voc) => `Qué suerte la mía de poder celebrar tu cumpleaños a tu lado un año más, ${voc}.`,
    (voc) => `Hoy me levanto agradeciendo cada momento sencillo y feliz que compartimos, ${voc}.`,
    (voc) => `Festejar tu vida es festejar también todo lo lindo que construimos juntos, ${voc}.`,
    (voc) => `Entre todos los días del calendario, hoy es mi favorito porque celebramos que existís, ${voc}.`,
    (voc) => `Te deseo un cumpleaños hermoso y te prometo hacer todo lo posible para verte sonreír, ${voc}.`
  ]
};

const MEDIOS_CALIDOS = [
  'Se nota en los detalles diarios cuánto cuidás a las personas que querés: tu paciencia, tu palabra franca y esa forma serena de estar cuando hace falta hacen una diferencia enorme.',
  'Ojalá que esta nueva etapa te encuentre con afecto genuino, tiempo de sobra para disfrutar las cosas simples y la tranquilidad de saber que tu esfuerzo vale.',
  'No hacen falta grandes discursos para reconocer a alguien que suma alegría donde va. Tu buen ánimo y tu generosidad dejan huella en cada encuentro y en cada charla.',
  'A lo largo del año diste muestras constantes de temple y cercanía. Merecés días livianos, descanso de verdad y la satisfacción de ver crecer tus propios proyectos.',
  'Que nunca te falten mesas llenas de risa, buenos consejos compartidos ni razones para mirar adelante con ilusión y confianza.',
  'Cada vuelta al sol trae aprendizajes nuevos y la oportunidad de elegir con más calma. Deseo que este año te regale salud, equilibrio y abrazos sinceros.'
];

const MEDIOS_CRISTIANOS = [
  'Que la sabiduría y el consuelo de Dios te acompañen en cada decisión, renovando tus fuerzas cuando el camino se ponga exigente y multiplicando tus motivos para agradecer.',
  'Elevo una oración por tu salud, por la armonía de tu hogar y por cada sueño que guardás en el corazón, confiando en que el Señor guía tus pasos hacia el bien.',
  'Tu manera de amar y servir refleja una fe viva que inspira a quienes te rodean. Que recibas multiplicado todo el bien que entregás con humildad.',
  'En este nuevo capítulo, que su gracia te cubra cada mañana con tranquilidad, alegría duradera y personas leales que caminen a tu lado.'
];

const CIERRES_GENERALES = [
  'Que tengas un cumpleaños luminoso, lleno de salud, buenas noticias y momentos para atesorar. ¡Muy feliz cumpleaños!',
  'Te deseo doce meses serenos, proyectos lindos y mucho cariño real alrededor. ¡Feliz vuelta al sol!',
  'Disfrutá cada instante de tu día sin mirar el reloj y dejate mimar por tu gente. ¡Felicidades de corazón!',
  'Brindo por tu bienestar, por las metas que vienen y por seguir compartiendo alegrías. ¡Feliz cumpleaños!',
  'Ojalá se cumplan tus deseos más queridos y este año te regale paz cotidiana. ¡Muy feliz día!'
];

const TEXTOS_CARTELES_QUOTES = [
  'Hoy se celebra tu vida',
  'Que nunca falten motivos para brindar',
  'Bienvenido un nuevo año de alegría',
  'Festejar tu historia es nuestra suerte',
  'Un brindis por lo bueno que viene',
  'Más risas, más calma, más sueños cumplidos',
  'Hoy la torta y las velas esperan por vos',
  'La vida es más linda celebrándola juntos',
  'Que cada vela encienda un sueño nuevo',
  'Agradecidos por tenerte en nuestra mesa',
  'Hoy toca disfrutar sin mirar el reloj',
  'Un año más de luz y buenos recuerdos',
  'Que el festejo de hoy te dure todo el año',
  'Celebramos tu camino y tu alegría',
  'Gracias por llenar este día de risa',
  'Que la torta y los abrazos nunca falten',
  'Tu mejor etapa recién comienza',
  'Salud, amor y muchos planes lindos',
  'Feliz vuelta al sol',
  'Un aplauso para quien ilumina esta casa',
  'Más momentos simples y memorables',
  'Hoy solo valen las buenas noticias',
  'A brindar por cada logro compartido',
  'Que la alegría te acompañe cada mañana',
  'Hoy se festeja a lo grande'
];

const TIPS_CARTELES = [
  'Escribilo destacando las palabras clave en cursiva o letra un poco más grande para que se lea bien desde lejos.',
  'Queda muy prolijo en tonos marfil, negro suave o dorado mate sobre papel kraft o acrílico transparente.',
  'Dejá un margen parejo alrededor del texto para que resalte en las fotos y no se pierda con la decoración.',
  'Probá alternar dos grosores de trazo: imprenta fina para la primera línea y letra fluida para el cierre.',
  'Si va en una pizarra o globo, menos palabras siempre dan un resultado más elegante y fácil de leer.'
];

const HUMOR_BROMAS = [
  'Tranquilidad con las velas: si el humo activa la alarma de la cocina, decimos que fue efecto especial del festejo.',
  'Según la ciencia no oficial de los cumpleaños, la primera porción de torta cuenta como desayuno energético y no suma culpas.',
  'Llega una edad en la que la mejor fiesta sorpresa es que nadie proponga salir después de las once de la noche.',
  'Con tanta experiencia acumulada ya no te hacés mayor: solo estás lanzando una edición mejorada con café extra.',
  'Hoy tenés permiso legal para ignorar el despertador, repetir postre y reírte de los chistes del grupo familiar.',
  'Que no te asuste el número en la torta: lo importante es que todavía te queden ganas de soplar sin pedir ayuda.',
  'El secreto de mantenerse joven es reírse fuerte, dormir bien y fingir que el dolor de espalda fue por el gimnasio.',
  'Si hoy te llegan cien mensajes iguales con emojis de tortas, recordá que el nuestro al menos tiene un poco más de onda.'
];

const HUMOR_REMATES = [
  'A disfrutar la torta, las risas y la siesta merecida. ¡Muy feliz cumpleaños!',
  'Que tengas un año con salud, poco estrés y mucho buen humor. ¡Felicidades!',
  'Brindemos por seguir sumando anécdotas divertidas sin perder la chispa. ¡Feliz vuelta al sol!',
  'Guardame una porción generosa antes de que desaparezca la bandeja. ¡Feliz día!'
];

function edadLabel(dest) {
  const m = /(\d+)/.exec(dest || '');
  const n = m ? Number(m[1]) : 0;
  return n;
}

function textoEdadNatural(hub, idx) {
  const n = edadLabel(hub.destinatario);
  const seed = hashStr(hub.slug + ':' + idx);
  if (n === 1) {
    const ap = pick([
      'Hoy celebramos tu primer año de vida, un hito lleno de ternura y descubrimientos inolvidables.',
      'Hace apenas doce meses llegaste para llenar la casa de sonrisas, y hoy festejamos tu primer añito.',
      'Qué emoción enorme llegar a este primer cumpleaños mirando todo lo que creciste y nos enseñaste.'
    ], seed);
    const md = pick([
      'Cada paso nuevo, cada risa espontánea y cada gesto curioso convirtieron estos meses en un recuerdo precioso para toda la familia.',
      'Celebrar tu primer año es agradecer el amor que despertás en todos los que tenemos la suerte de acompañarte de cerca.'
    ], seed + 3);
    const ci = pick([
      'Te deseamos una infancia llena de salud, juegos tranquilos y mucho abrazo en casa. ¡Feliz primer añito!',
      'Que crezcas siempre con cuidado, alegría y cariño verdadero. ¡Muy feliz primer cumpleaños!'
    ], seed + 7);
    return `${ap}\n\n${md}\n\n${ci}`;
  }
  if (n >= 2 && n <= 12) {
    const ap = pick([
      `¡Qué grande estás cumpliendo ${n} años! Hoy celebramos tu energía, tu curiosidad y esa sonrisa que alegra la casa.`,
      `Llegaron tus ${n} años y es el momento ideal para festejar a lo grande con juegos, torta y mucha alegría.`,
      `Hoy es un día súper especial porque cumplís ${n} años llenos de aventuras y aprendizajes lindos.`
    ], seed);
    const md = pick([
      'Deseamos que sigas descubriendo el mundo con entusiasmo, haciendo buenos amigos y disfrutando cada tarde de juego y risas.',
      'Cada año nuevo trae cosas increíbles para aprender y compartir en familia; nunca pierdas tus ganas de imaginar y sonreír.'
    ], seed + 5);
    const ci = pick([
      `Que tengas una fiesta inolvidable y un año hermoso. ¡Muy felices ${n} años!`,
      `Te mandamos un abrazo enorme y los mejores deseos para esta etapa. ¡Feliz cumpleaños número ${n}!`
    ], seed + 11);
    return `${ap}\n\n${md}\n\n${ci}`;
  }
  if (n >= 13 && n <= 17) {
    const ap = pick([
      `Hoy cumplís ${n} años y arrancás una etapa llena de proyectos, amistades y momentos para recordar.`,
      `Celebrar tus ${n} años es brindar por todo lo que sos hoy y por lo mucho bueno que te queda por descubrir.`,
      `Llegaste a los ${n} años con tu personalidad única y unas ganas enormes de disfrutar tu camino.`
    ], seed);
    const md = pick([
      'Ojalá este nuevo año te encuentre animándote a tus metas, cerca de buena gente y sabiendo siempre que contás con el apoyo de quienes te queremos.',
      'Que nunca te falten charlas sinceras, música que te inspire y motivos para disfrutar cada semana a tu ritmo.'
    ], seed + 5);
    const ci = pick([
      `Disfrutá muchísimo tu día junto a tu gente favorita. ¡Muy felices ${n} años!`,
      `Te deseamos salud, alegrías y un año lleno de buenas noticias. ¡Feliz cumple ${n}!`
    ], seed + 11);
    return `${ap}\n\n${md}\n\n${ci}`;
  }
  if (n >= 60) {
    const ap = pick([
      `Hoy celebramos tus ${n} años honrando toda una vida llena de experiencia, historias y afectos verdaderos.`,
      `Llegar a los ${n} años con tanta sabiduría y cercanía es un motivo enorme de orgullo y alegría para todos.`,
      `En este cumpleaños número ${n} queremos agradecer tu ejemplo, tu calma y cada momento compartido.`
    ], seed);
    const md = pick([
      'Tu trayectoria y la forma en que cuidás a tu familia hacen que este festejo tenga un valor muy especial. Merecés días serenos, salud firme y buena compañía.',
      'Que nunca te falten sobremesas tranquilas, charlas sin apuro ni la certeza de lo mucho que se te quiere y respeta.'
    ], seed + 5);
    const ci = pick([
      `Brindamos por tus ${n} años y por muchos momentos felices por delante. ¡Muy feliz cumpleaños!`,
      `Te deseamos paz, bienestar y abrazos sinceros hoy y siempre. ¡Felices ${n} años!`
    ], seed + 11);
    return `${ap}\n\n${md}\n\n${ci}`;
  }
  const esMujer = /mujer/i.test(hub.slug);
  const esHombre = /hombre/i.test(hub.slug);
  const conHumor = /humor/i.test(hub.slug);
  const ap = conHumor
    ? pick([
        `Llegar a los ${n} años tiene sus ventajas: sabés exactamente lo que querés y todavía disfrutás de una buena porción de torta.`,
        `Dicen que los ${n} son la mejor edad porque combinan experiencia real con ganas intactas de reírse sin vueltas.`
      ], seed)
    : esMujer
      ? pick([
          `Hoy celebramos tus ${n} años admirando la fuerza, la elegancia y la calidez con la que caminás cada etapa.`,
          `Llegar a los ${n} años es brindar por una mujer plena, auténtica y rodeada de afecto verdadero.`
        ], seed)
      : esHombre
        ? pick([
            `Hoy celebramos tus ${n} años con un abrazo sincero y el deseo de que esta etapa te traiga calma y logros reales.`,
            `Llegar a los ${n} años es buen motivo para frenar un rato, brindar y valorar todo lo que construiste.`
          ], seed)
        : pick([
            `Hoy cumplís ${n} años y queremos celebrarte con palabras honestas y cercanas.`,
            `Celebrar tus ${n} años es brindar por lo vivido hasta acá y por todo lo bueno que todavía te espera.`,
            `Llegaron tus ${n} años, una edad perfecta para festejar tus logros y abrir espacio a proyectos nuevos.`
          ], seed);
  const md = pick(MEDIOS_CALIDOS, seed + 5);
  const ci = pick([
    `Que tengas una jornada hermosa junto a tu gente y un año lleno de salud y alegría. ¡Muy felices ${n} años!`,
    `Brindemos por tus ${n} años y por muchos planes lindos en camino. ¡Feliz cumpleaños!`
  ], seed + 11);
  return `${ap}\n\n${md}\n\n${ci}`;
}

function construirTextoNatural(hub, archivo, m, idx) {
  const seed = hashStr(m.slug + ':' + idx);
  const perfil = detectarPerfilHub(hub, archivo);
  const dest = (hub.destinatario || '').trim();
  const s = (hub.slug || '').toLowerCase();

  // Caso especial g24 idiomas: PRESERVAR la expresión extranjera inicial
  const matchIdioma = /^(Usá la expresión "[^"]+" como apertura\.)/.exec(m.texto || '');
  if (matchIdioma) {
    const expr = matchIdioma[1];
    const destIdioma = /amiga/.test(s) ? 'amiga' : /amigo/.test(s) ? 'amigo' : /mama/.test(s) ? 'mamá' : /papa/.test(s) ? 'papá' : /hermana/.test(s) ? 'hermana' : /hermano/.test(s) ? 'hermano' : /pareja|amor/.test(s) ? 'mi amor' : '';
    const voc = destIdioma ? `, ${destIdioma}` : '';
    const medio = pick(MEDIOS_CALIDOS, seed);
    const cierre = pick([
      `Sumale esa frase al comienzo de tu tarjeta o mensaje para darle un toque distinto y original${voc}. ¡Muy feliz cumpleaños!`,
      `Ideal para abrir el saludo con una sonrisa y seguir con unas palabras sinceras de corazón${voc}. ¡Feliz vuelta al sol!`,
      `Compartila en persona, por audio o en una postal linda para sorprender en este nuevo año${voc}. ¡Felicidades!`
    ], seed + 3);
    return `${expr}\n\n${medio}\n\n${cierre}`;
  }

  if (perfil === 'profesion') {
    const info = PERFILES_PROFESION[dest] || { sust: 'tu dedicación y oficio', accion: 'hacer tu trabajo con compromiso y calidez', art: 'un gran profesional', fem: false };
    const ap = pick([
      `Hoy celebramos tu cumpleaños y también ${info.sust}, que se nota en cada jornada.`,
      `Qué lindo poder saludarte hoy y reconocer cómo disfrutás ${info.accion}.`,
      `Más allá del trabajo diario, hoy toca frenar un momento para festejar tu vida y tu camino como ${info.art.replace(/^(un|una)\s+/i, '')}.`,
      `En esta fecha tan especial te envío un saludo cordial y sincero, admirando siempre ${info.sust}.`,
      `Quienes te conocen saben la entrega que ponés en ${info.accion}; hoy todo el aplauso es para vos.`
    ], seed);
    const md = pick([
      `Tu respeto por los demás, tu constancia y esa manera serena de resolver desafíos dejan una marca positiva en quienes te rodean. Ojalá este nuevo año te devuelva con creces todo el bien que sembrás.`,
      `Que nunca te falten tiempo libre para descansar de verdad, buenos motivos para sonreír y proyectos que te entusiasmen tanto como el primer día.`,
      `Desear lo mejor para alguien que se esfuerza con honestidad sale solo: salud firme, días tranquilos, buenas noticias y buena compañía fuera de la rutina.`
    ], seed + 5);
    const ci = pick(CIERRES_GENERALES, seed + 9);
    return `${ap}\n\n${md}\n\n${ci}`;
  }

  if (perfil === 'edad') {
    return textoEdadNatural(hub, idx);
  }

  if (perfil === 'carteles') {
    const quote = pick(TEXTOS_CARTELES_QUOTES, seed);
    const tip = pick(TIPS_CARTELES, seed + 2);
    const soporte = /pizarra/.test(s) ? 'pizarra de bienvenida'
      : /globo/.test(s) ? 'globo burbuja'
      : /topper/.test(s) ? 'topper de torta'
      : /kraft|etiqueta/.test(s) ? 'etiqueta de papel kraft'
      : /desayuno|caja/.test(s) ? 'caja de desayuno'
      : /cinta|flores|ramo/.test(s) ? 'cinta de flores'
      : /cartel|banner|guirnalda/.test(s) ? 'cartel de cumpleaños'
      : 'tarjeta o decoración';
    return `Texto sugerido para tu ${soporte}: «${quote}».\n\n${tip} Funciona especialmente bien cuando querés un mensaje breve, cálido y fácil de recordar a simple vista.\n\nPodés sumar el nombre de la persona festejada o la fecha al pie para personalizarlo en segundos antes de imprimir o escribir a mano.`;
  }

  if (perfil === 'humor') {
    const b = pick(HUMOR_BROMAS, seed);
    const m2 = pick([
      'Más allá de las bromas sobre las velas y el paso del tiempo, sos de esas personas que hacen más lindos y divertidos todos los encuentros.',
      'La vida se disfruta el doble cuando se toma con una buena sonrisa, buena comida y compañía honesta alrededor de la mesa.'
    ], seed + 3);
    const r = pick(HUMOR_REMATES, seed + 7);
    return `${b}\n\n${m2}\n\n${r}`;
  }

  if (perfil === 'serenata') {
    const ap = pick([
      'Si pudiera elegir la banda sonora de hoy, empezaría con una canción alegre y un abrazo fuerte para despertarte con una sonrisa.',
      'Imaginate unas guitarras suaves al amanecer anunciando que hoy se celebra tu vida en grande.',
      'Entre acordes, risas y buenos recuerdos, hoy te enviamos esta serenata en forma de palabras sinceras.'
    ], seed);
    const md = pick(MEDIOS_CALIDOS, seed + 4);
    const ci = pick([
      'Que la música, el buen humor y la compañía linda no falten en tu mesa. ¡Muy feliz cumpleaños!',
      'Brindamos cantando por tu salud y por un año repleto de alegrías. ¡Feliz vuelta al sol!'
    ], seed + 8);
    return `${ap}\n\n${md}\n\n${ci}`;
  }

  if (perfil === 'no_cumple') {
    const quien = /amiga/.test(s) ? 'amiga' : /amigo/.test(s) ? 'amigo' : /pareja|amor/.test(s) ? 'mi amor' : /hermana/.test(s) ? 'hermana' : /hermano/.test(s) ? 'hermano' : /mama/.test(s) ? 'mamá' : /papa/.test(s) ? 'papá' : '';
    const voc = quien ? `, ${quien}` : '';
    const ap = pick([
      'Hoy no figura ningún cumpleaños en el calendario, pero igual quiero mandarte un feliz no cumpleaños' + voc + '.',
      'No hace falta esperar a una fecha oficial para recordarte lo importante que sos en mi vida' + voc + '.',
      'En medio de una semana común, este saludo aparece sin aviso solo para sacarte una sonrisa' + voc + '.'
    ], seed);
    const md = pick(MEDIOS_CALIDOS, seed + 5);
    const ci = pick([
      'Que tengas una semana liviana, buenas charlas y motivos lindos todos los días. ¡Feliz no cumpleaños!',
      'A brindar por hoy, por la salud y por el placer de saludarnos porque sí. ¡Un abrazo grande!'
    ], seed + 9);
    return `${ap}\n\n${md}\n\n${ci}`;
  }

  if (perfil === 'auto_saludo') {
    const ap = pick([
      'Hoy me detengo un minuto a saludarme y agradecer el camino recorrido hasta este nuevo cumpleaños.',
      'Un año más de vida es una linda oportunidad para reconocer todo lo que superé y todo lo que aprendí.',
      'Hoy brindo por mí con calma, celebrando mis aciertos, mis pausas y las ganas intactas de seguir creciendo.'
    ], seed);
    const md = pick([
      'Elijo dejar atrás las exigencias innecesarias, cuidar mejor mi salud y mi paz mental, y rodearme de vínculos honestos que sumen alegría.',
      'No se trata de llegar rápido ni de conformar a todos, sino de disfrutar los días simples con la conciencia tranquila y el corazón abierto.'
    ], seed + 4);
    const ci = pick([
      'Por un nuevo ciclo lleno de bienestar, proyectos propios y motivos genuinos para sonreír. ¡Feliz cumpleaños para mí!',
      'Que este año sea amable, sereno y fiel a lo que realmente deseo construir. ¡Feliz vuelta al sol!'
    ], seed + 8);
    return `${ap}\n\n${md}\n\n${ci}`;
  }

  if (perfil === 'cristiano') {
    const voc = dest && dest !== 'bendiciones' ? dest : 'querida persona';
    const ap = pick(APERTURAS_GENERO.cristiano, seed)(voc);
    const md = pick(MEDIOS_CRISTIANOS, seed + 4);
    const ci = pick([
      'Que la paz y la gracia de Dios abracen tu casa hoy y cada día del año. ¡Muy feliz cumpleaños!',
      'Deseo de todo corazón que el Señor multiplique tu salud, tu alegría y tus bendiciones. ¡Feliz día!'
    ], seed + 8);
    return `${ap}\n\n${md}\n\n${ci}`;
  }

  if (perfil === 'distancia') {
    const voc = dest && dest !== 'amor a distancia' ? dest : 'mi amor';
    const ap = pick(APERTURAS_GENERO.distancia, seed)(voc);
    const md = pick(MEDIOS_CALIDOS, seed + 4);
    const ci = pick([
      'Cuando nos volvamos a ver, celebramos con el abrazo pendiente y una buena sobremesa. ¡Muy feliz cumpleaños!',
      'Sentí mi cariño bien cerca aunque hoy estemos en distintas ciudades. ¡Feliz vuelta al sol!'
    ], seed + 8);
    return `${ap}\n\n${md}\n\n${ci}`;
  }

  if (archivo.includes('g22-')) {
    const esPareja = /novi|espos|pareja|prometid|amor/.test(dest);
    const pool = esPareja ? APERTURAS_GENERO.pareja : APERTURAS_GENERO.amistad;
    const voc = dest === 'pareja' ? 'mi amor' : dest;
    const ap = pick(pool, seed)(voc);
    const md = pick(MEDIOS_CALIDOS, seed + 5);
    const ci = pick(CIERRES_GENERALES, seed + 9);
    return `${ap}\n\n${md}\n\n${ci}`;
  }

  // Default: familia (g21)
  const voc = dest || 'querido ser';
  const ap = pick(APERTURAS_GENERO.familia, seed)(voc);
  const md = pick(MEDIOS_CALIDOS, seed + 5);
  const ci = pick(CIERRES_GENERALES, seed + 9);
  return `${ap}\n\n${md}\n\n${ci}`;
}

// ---------------------------------------------------------------------------
// Detección de títulos rotos en g01-g19 + contenido.json
// ---------------------------------------------------------------------------
const BAD_COMBO_RE = /^(Ofrecemos|Reunimos|Traemos|Preparamos|Miramos|Sostenemos|Regalamos|Disfrutamos|Vivimos|Vemos|Tomamos|Ponemos|Dejamos|Guardamos|Conservamos)\s+(tu|su|la|el|los|las|cada|un|una)\s+(generosidad|risa|apoyo|entrega|presencia|paz|ejemplo|paciencia|bondad|esperanza|fe|fuerza|alegría|alegria|calma|nobleza|ternura|cariño|afecto|sonrisa|mirada|energía|energia|luz|corazón|corazon|alma|espíritu|espiritu|humor|talento|vocación|vocacion|liderazgo|dedicación|dedicacion|esfuerzo|constancia|lealtad|sabiduría|sabiduria|dulzura|sinceridad|autenticidad|honestidad|charla|abrazo|encuentro|momento|recuerdo|anécdota|anecdota|camino|mañana|tarde|noche|jornada|etapa|año|ciclo|paso|sueño|meta|logro|plan|proyecto|futuro|presente|hogar|mesa|casa|familia)/i;
const BAD_PARENTESIS_BANDERIN = /\(banderines\)/i;

// ---------------------------------------------------------------------------
// Carga completa y ejecución
// ---------------------------------------------------------------------------
const archivos = [
  path.resolve('data/contenido.json'),
  ...fs
    .readdirSync(path.resolve('data/categorias'))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => path.resolve('data/categorias', f))
];

const datasets = archivos.map((ruta) => ({
  ruta,
  nombre: path.basename(ruta),
  registros: JSON.parse(fs.readFileSync(ruta, 'utf8'))
}));

const hubsPorSlug = new Map();
for (const ds of datasets) {
  for (const r of ds.registros) {
    if (r.tipo === 'hub') hubsPorSlug.set(r.slug, r);
  }
}

// Paso 1: Limpiar metadatos rotos en hubs de g23, g24, g26 (sin tocar slug!)
let hubsArreglados = 0;
for (const ds of datasets) {
  if (!/^g2[346]-/.test(ds.nombre)) continue;
  for (const r of ds.registros) {
    if (r.tipo !== 'hub') continue;
    let cambio = false;
    for (const k of ['destinatario', 'titulo', 'h1', 'meta', 'lead', 'seoTitulo', 'seoTexto']) {
      if (!r[k]) continue;
      let nuevo = limpiarContracciones(limpiarTildesTextoHub(r[k]));
      if (ds.nombre.startsWith('g26-') && r.destinatario) {
        const info = PERFILES_PROFESION[r.destinatario];
        if (info) {
          nuevo = nuevo
            .replace(/reconocer el oficio diario, el trato humano y el esfuerzo profesional de [^.,;]+/gi, `celebrar ${info.sust} y ${info.accion}`)
            .replace(new RegExp(`felicitar a ${r.destinatario.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gi'), `felicitar a ${info.art}`)
            .replace(new RegExp(`mensajes de ${r.destinatario.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'gi'), `mensajes para ${info.art}`);
        }
      }
      if (nuevo !== r[k]) {
        r[k] = nuevo;
        cambio = true;
      }
    }
    if (ds.nombre.startsWith('g23-') && r.slug === 'cumpleanos-de-1-anos-mensajes-especiales') {
      r.keyword = 'mensajes para cumplir 1 año';
      cambio = true;
    }
    if (cambio) hubsArreglados++;
  }
}

// Paso 2: Identificar qué mensajes reescribir (titulo / texto)
const debeReescribirTitulo = new Set();
const debeReescribirTexto = new Set();
let contraccionesCorregidas = 0;

for (const ds of datasets) {
  const esG20 = ds.nombre === 'g20-google-trends.json';
  const esG21a26 = /^g2[1-6]-/.test(ds.nombre);
  for (const r of ds.registros) {
    if (r.tipo !== 'mensaje') continue;
    if (esG21a26) {
      debeReescribirTitulo.add(r.slug);
      debeReescribirTexto.add(r.slug);
    } else if (esG20) {
      debeReescribirTitulo.add(r.slug);
    } else {
      const ti = r.titulo || '';
      if (BAD_COMBO_RE.test(ti) || (ds.nombre === 'g16-banderines.json' && BAD_PARENTESIS_BANDERIN.test(ti))) {
        debeReescribirTitulo.add(r.slug);
      }
    }
    // Arreglar contracciones en todos los textos que NO se reescriben enteros
    if (!debeReescribirTexto.has(r.slug) && r.texto) {
      const t2 = limpiarContracciones(r.texto);
      if (t2 !== r.texto) {
        r.texto = t2;
        contraccionesCorregidas++;
      }
    }
  }
}

// Paso 3: Construir índices con los títulos que SE MANTIENEN intactos
const normUsados = new Set();
const primeraPorCat = new Map(); // catSlug -> Set(primeraPalabra)
const bucketPorDest = new Map(); // dest -> Array<{big, wordSet}>

function registrarTitulo(reg) {
  const nt = normalizar(reg.titulo);
  const words = nt.split(' ').filter(Boolean);
  const primera = words[0] || '';
  const big = bigramas(nt);
  const ws = new Set(words);
  normUsados.add(nt);
  if (!primeraPorCat.has(reg.categoria)) primeraPorCat.set(reg.categoria, new Set());
  primeraPorCat.get(reg.categoria).add(primera);
  const dest = reg.destinatario || '';
  if (!bucketPorDest.has(dest)) bucketPorDest.set(dest, []);
  bucketPorDest.get(dest).push({ big, wordSet: ws, lenBig: big.length, lenSet: ws.size });
}

for (const ds of datasets) {
  for (const r of ds.registros) {
    if (r.tipo === 'mensaje' && !debeReescribirTitulo.has(r.slug)) {
      registrarTitulo(r);
    }
  }
}

function esTituloValido(cand, reg, hub) {
  const nt = normalizar(cand);
  if (!nt) return false;
  const words = nt.split(' ').filter(Boolean);
  if (words.length < 4 || words.length > 11) return false;
  if (normUsados.has(nt)) return false;
  const primera = words[0];
  const usadasCat = primeraPorCat.get(reg.categoria);
  if (usadasCat && usadasCat.has(primera)) return false;
  if (hub && hub.keyword) {
    const kwNorm = normalizar(hub.keyword);
    if (kwNorm && nt.includes(kwNorm)) return false;
  }
  const big = bigramas(nt);
  const ws = new Set(words);
  const lenBig = big.length;
  const lenSet = ws.size;
  const dest = reg.destinatario || '';
  const lista = bucketPorDest.get(dest);
  if (lista) {
    for (let i = 0; i < lista.length; i++) {
      const o = lista[i];
      const maxDice = (lenBig && o.lenBig) ? (2 * Math.min(lenBig, o.lenBig)) / (lenBig + o.lenBig) : 0;
      if (maxDice > 0.85 && dicePre(big, o.big) > 0.85) return false;
      const maxJ = (lenSet && o.lenSet) ? Math.min(lenSet, o.lenSet) / Math.max(lenSet, o.lenSet) : 0;
      if (maxJ > 0.85 && jaccardPre(ws, o.wordSet) > 0.85) return false;
    }
  }
  return true;
}

// Reemplazar títulos y textos
let titulosReescritos = 0;
let textosReescritos = 0;
let fallosTitulo = 0;

for (const ds of datasets) {
  const contadorPorCat = new Map();
  for (const r of ds.registros) {
    if (r.tipo !== 'mensaje') continue;
    const hub = hubsPorSlug.get(r.categoria);
    const idxCat = contadorPorCat.get(r.categoria) || 0;
    contadorPorCat.set(r.categoria, idxCat + 1);

    if (debeReescribirTexto.has(r.slug) && hub) {
      r.texto = construirTextoNatural(hub, ds.nombre, r, idxCat);
      textosReescritos++;
    }

    if (debeReescribirTitulo.has(r.slug) && hub) {
      const perfil = detectarPerfilHub(hub, ds.nombre);
      const extras = COMPS_EXTRA_TIPO[perfil] || [];
      const comps = extras.length ? [...extras, ...COMPS_GENERAL] : COMPS_GENERAL;
      const hSeed = hashStr(r.slug + '|' + r.categoria);

      // Etiqueta natural opcional para garantizar diversidad semántica en destinatarios muy grandes
      const etiquetaSlug = (hub.slug || '')
        .replace(/^(cumpleanos|saludo|feliz-cumpleanos|feliz-no-cumpleanos|bendicion-cumpleanos|ideas-texto|auto-saludo|dedicatoria-musical|humor-cumpleanos)-/, '')
        .replace(/-mensajes-especiales$/, '')
        .replace(/-/g, ' ')
        .trim();

      const tagNatural = perfil === 'edad'
        ? (() => {
            const n = edadLabel(hub.destinatario);
            return n === 1 ? 'en tu primer añito' : `en tus ${n} años`;
          })()
        : perfil === 'profesion'
          ? (PERFILES_PROFESION[hub.destinatario]?.sust ? `celebrando ${PERFILES_PROFESION[hub.destinatario].sust}` : '')
          : perfil === 'banderines'
            ? 'para tus banderines caseros'
            : perfil === 'carteles'
              ? (/pizarra/.test(etiquetaSlug) ? 'para tu pizarra'
                : /globo/.test(etiquetaSlug) ? 'para tu globo'
                : /topper/.test(etiquetaSlug) ? 'para tu topper'
                : /kraft|etiqueta/.test(etiquetaSlug) ? 'en etiqueta kraft'
                : /desayuno|caja/.test(etiquetaSlug) ? 'en tu desayuno'
                : /cinta|flores/.test(etiquetaSlug) ? 'en tu ramo'
                : 'para tu cartel')
              : '';

      const usadasCat = primeraPorCat.get(r.categoria) || new Set();
      let elegido = '';

      // Probar inicios disponibles en orden determinista variado por hash
      const startOff = hSeed % TITULOS_INICIO.length;
      outer:
      for (let a = 0; a < TITULOS_INICIO.length; a++) {
        const entry = TITULOS_INICIO[(startOff + a) % TITULOS_INICIO.length];
        const firstNorm = normalizar(entry.w);
        if (usadasCat.has(firstNorm)) continue;

        for (let pi = 0; pi < entry.p.length; pi++) {
          const tpl = entry.p[(hSeed + pi) % entry.p.length];
          for (let ci = 0; ci < comps.length; ci++) {
            const comp = comps[(hSeed + ci * 7 + idxCat * 3) % comps.length];
            const cand1 = tpl.replace('{C}', comp).replace(/\s+/g, ' ').trim();
            if (esTituloValido(cand1, r, hub)) {
              elegido = cand1;
              break outer;
            }
          }
          if (tagNatural) {
            for (let si = 0; si < SUFIJOS_SEGURIDAD.length; si++) {
              const suf = SUFIJOS_SEGURIDAD[(hSeed + si * 5 + idxCat) % SUFIJOS_SEGURIDAD.length];
              const cand2 = tpl.replace('{C}', `${tagNatural} ${suf}`).replace(/\s+/g, ' ').trim();
              if (esTituloValido(cand2, r, hub)) {
                elegido = cand2;
                break outer;
              }
            }
          }
          // Fallback ultra limpio con sufijo natural adicional
          for (let si = 0; si < SUFIJOS_SEGURIDAD.length; si++) {
            const suf = SUFIJOS_SEGURIDAD[(hSeed + si * 11 + idxCat) % SUFIJOS_SEGURIDAD.length];
            const comp = comps[(hSeed + si * 13 + idxCat) % comps.length];
            const cand3 = tpl.replace('{C}', `${comp} ${suf}`).replace(/\s+/g, ' ').trim();
            if (esTituloValido(cand3, r, hub)) {
              elegido = cand3;
              break outer;
            }
          }
        }
      }

      if (!elegido) {
        fallosTitulo++;
        console.error('NO SE PUDO GENERAR TITULO UNICO PARA:', r.slug, r.categoria);
      } else {
        r.titulo = capitalizar(elegido);
        registrarTitulo(r);
        titulosReescritos++;
      }
    }
  }
}

// Paso 4: Guardar JSONs modificados
let archivosGuardados = 0;
for (const ds of datasets) {
  const compacto = /^g\d{2}-/.test(ds.nombre) && ds.nombre !== 'g16-banderines.json' && ds.nombre !== 'g15-recuerdos-nostalgia.json' && ds.nombre !== 'g08-profesionales.json';
  const contenido = JSON.stringify(ds.registros, null, 2);
  fs.writeFileSync(ds.ruta, contenido, 'utf8');
  archivosGuardados++;
}

console.log(JSON.stringify({
  archivosGuardados,
  hubsArreglados,
  titulosReescritos,
  textosReescritos,
  contraccionesCorregidas,
  fallosTitulo
}, null, 2));
