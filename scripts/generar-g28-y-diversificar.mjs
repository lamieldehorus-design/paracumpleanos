import fs from 'node:fs';
import path from 'node:path';

// ---------------------------------------------------------------------------
// 1) Crea data/categorias/g28-mas-variaciones-organicas.json (60 hubs nuevos,
//    31-57 frases naturales y únicas cada uno, fecha 2027-01-03).
// 2) Diversifica TODAS las aperturas repetidas de lead, meta y seoTexto en los
//    1.120 hubs del catálogo (0 "Reunimos una colección", 0 "Encontrá una
//    selección", 0 "Selección cuidada", 0 "Cuando buscás").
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

function temaLimpioHub(h) {
  let t = String(h.keyword || h.destinatario || h.slug.replace(/-/g, ' ')).trim();
  t = t
    .replace(/\bcortos whatsapp\b/gi, 'cortos para WhatsApp')
    .replace(/\bingles\b/gi, 'inglés')
    .replace(/\bmama\b/gi, 'mamá')
    .replace(/\bpapa\b/gi, 'papá')
    .replace(/\bdisenador\b/gi, 'diseñador')
    .replace(/\bdisenadora\b/gi, 'diseñadora')
    .replace(/\bpolicia\b/gi, 'policía')
    .replace(/\bmedico\b/gi, 'médico')
    .replace(/\bpsicologo\b/gi, 'psicólogo')
    .replace(/\bpsicologa\b/gi, 'psicóloga')
    .replace(/\bodontologo\b/gi, 'odontólogo')
    .replace(/\bodontologa\b/gi, 'odontóloga')
    .replace(/\bmusico\b/gi, 'músico')
    .replace(/\bfotografo\b/gi, 'fotógrafo')
    .replace(/\bfarmaceutica\b/gi, 'farmacéutica')
    .replace(/\b1 años\b/gi, '1 año')
    .replace(/\bclasico\b/gi, 'clásico')
    .replace(/\bdios te bendiga\b/gi, 'Dios te bendiga')
    .replace(/\bmananitas\b/gi, 'mañanitas');
  return t;
}

// ---------------------------------------------------------------------------
// Banco MASIVO de inicios únicos (tema-primero y estructuras variadas) para
// que ninguna apertura de 4 palabras se repita en serie en el blog.
// ---------------------------------------------------------------------------
function generarLeadUnico(h, used4Lead) {
  const tema = temaLimpioHub(h);
  const temaCap = cap(tema);
  const dest = (h.destinatario || tema).trim();
  const destCap = cap(dest);
  const seed = hashStr(h.slug + '|lead2');
  const esDuelo = h.grupo === 'duelo_recuerdos' || /fallecid|condolenc|pesame|duelo|luctuos/i.test(h.slug);

  const candidatos = esDuelo
    ? [
        `${temaCap} merece palabras sobrias, respetuosas y libres de frases hechas que apuren el momento.`,
        `Acompañar ${tema} pide silencio atento, cercanía genuina y gestos simples que abracen sin presionar.`,
        `Recordar con calma en ${tema} ayuda a honrar lo compartido y cuidar a quienes atraviesan la ausencia.`,
        `Frente a ${tema}, un mensaje sereno y honesto suele decir mucho más que un discurso largo.`,
        `Hay fechas vinculadas con ${tema} que se transitan mejor con respeto, memoria viva y apoyo discreto.`,
        `En momentos como ${tema}, elegir tonos cuidados permite acompañar desde la calidez y la prudencia.`,
        `Honrar ${tema} con sencillez es ofrecer un lugar seguro para recordar sin exigir respuestas inmediatas.`,
        `Ante ${tema}, escribir despacio y con tacto verdadero hace sentir presencia real incluso a la distancia.`,
        `Dedicar líneas respetuosas en ${tema} acerca consuelo cotidiano sin invadir el tiempo íntimo de cada familia.`,
        `Cada familia vive ${tema} a su modo; por eso aquí hay textos medidos, humanos y fáciles de adaptar.`
      ]
    : [
        `${temaCap} pide palabras que suenen a vos: cercanas, naturales y sin fórmulas repetidas.`,
        `Elegir el saludo justo para ${tema} es mucho más sencillo cuando el mensaje parte del afecto real.`,
        `Un buen texto sobre ${tema} puede alegrar la mañana entera, acompañar un regalo o abrir una charla linda.`,
        `Escribir algo especial por ${tema} no requiere rimas rebuscadas, sino calidez y un detalle sincero.`,
        `Si querés lucirte con ${tema}, aquí tenés opciones breves, emotivas y directas para distintos vínculos.`,
        `Dar en la tecla con ${tema} transforma una notificación rápida en un recuerdo que se guarda con sonrisa.`,
        `Para acompañar ${tema} sin caer en clichés, conviene combinar sencillez, respeto y un toque personal.`,
        `Celebrar ${tema} con un mensaje pensado de verdad hace una diferencia enorme en quien lo lee.`,
        `Hay días en los que ${tema} merece algo distinto: unas líneas cálidas que lleguen a tiempo y sin apuro.`,
        `Pensar con cariño en ${tema} abre la puerta a dedicatorias que se leen bien tanto en chat como en papel.`,
        `Poner en palabras ${tema} resulta más fácil con textos claros, actuales y listos para llevar a tu tarjeta.`,
        `Regalar una frase honesta sobre ${tema} vale tanto como un obsequio cuando nace desde el vínculo cotidiano.`,
        `Dedicar tiempo a ${tema} se nota desde el primer renglón: evita lo genérico y habla desde el corazón.`,
        `Compartir ${tema} con buen tono funciona en mensajes matutinos, audios, postales o sobremesas familiares.`,
        `Cada vínculo vive ${tema} a su manera; por eso estas páginas mezclan humor suave, ternura y gratitud.`,
        `Sorprender en ${tema} solo necesita una idea clara, buena intención y ese detalle propio que solo vos sabés.`,
        `Antes de mandar lo de siempre por ${tema}, probá con palabras que realmente reflejen lo que sentís.`,
        `Acompañar ${tema} desde la cercanía deja una marca cálida en WhatsApp, Instagram o en una hoja impresa.`,
        `Lo lindo de ${tema} está en los gestos simples: una frase medida, una fecha recordada y el cariño intacto.`,
        `Renovar la forma de saludar en ${tema} permite decir algo fresco, humano y acorde a cada persona.`,
        `${destCap} y ${tema} van de la mano cuando elegís palabras francas que se disfrutan sin exageraciones.`,
        `Hoy ${tema} es una buena excusa para frenar la rutina y regalar un saludo cuidado con tu firma.`,
        `Qué gusto encontrar inspiración para ${tema} sin frases forzadas ni textos idénticos entre sí.`,
        `Sumar calidez a ${tema} lleva apenas un minuto si partís de una dedicatoria bien escrita y personalizable.`,
        `Lograr un saludo memorable por ${tema} depende de la naturalidad con la que contás lo compartido.`,
        `En medio de tantos mensajes apurados, ${tema} destaca cuando llega con palabras pensadas a medida.`,
        `Preparar ${tema} con antelación te deja elegir entre saludos ágiles, cartas cálidas y textos para imprimir.`,
        `Celebramos ${tema} con escritos en español natural que podés ajustar con un apodo, una anécdota o tu nombre.`,
        `Cada texto vinculado a ${tema} busca sonar cercano, evitar lugares comunes y adaptarse a tu momento.`,
        `Llevar ${tema} a una postal, un estado o una llamada se siente mucho más genuino con el tono adecuado.`
      ];

  const cierresLead = [
    'Todos los textos están completos en esta misma página, listos para copiar, editar o descargar en tarjeta PNG.',
    'Podés recorrer cada dedicatoria entera sin cambiar de pantalla, personalizarla con nombre o compartirla en Pinterest.',
    'Leé cada opción en texto completo, guardá tus favoritas y enviala por WhatsApp, Instagram o tarjeta impresa.',
    'Cada frase está visible de principio a fin para que elijas con calma, ajustes los detalles y la compartas en segundos.',
    'Explorá los estilos disponibles en una sola lectura, personalizá el saludo en vivo o bajalo listo para imprimir.'
  ];

  // Buscar un candidato cuyo inicio de 4 palabras NO haya superado el límite
  let elegido = '';
  for (let i = 0; i < candidatos.length; i++) {
    const c = candidatos[(seed + i) % candidatos.length];
    const k4 = normalizar(c).split(' ').slice(0, 4).join(' ');
    if ((used4Lead.get(k4) || 0) < 2) {
      elegido = c;
      used4Lead.set(k4, (used4Lead.get(k4) || 0) + 1);
      break;
    }
  }
  if (!elegido) {
    // Usar apertura 100% anclada al título específico del hub
    const extra = `${cap(h.slug.replace(/-/g, ' '))}: ${candidatos[seed % candidatos.length].charAt(0).toLowerCase() + candidatos[seed % candidatos.length].slice(1)}`;
    elegido = extra;
    const k4 = normalizar(elegido).split(' ').slice(0, 4).join(' ');
    used4Lead.set(k4, (used4Lead.get(k4) || 0) + 1);
  }

  return `${elegido}\n\n${cierresLead[seed % cierresLead.length]}`;
}

function generarMetaUnica(h, used4Meta) {
  const tema = temaLimpioHub(h);
  const temaCap = cap(tema);
  const seed = hashStr(h.slug + '|meta2');
  const esDuelo = h.grupo === 'duelo_recuerdos' || /fallecid|condolenc|pesame|duelo|luctuos/i.test(h.slug);

  const opciones = esDuelo
    ? [
        `${temaCap}: palabras respetuosas y serenas para acompañar con discreción, sin frases hechas ni apuros.`,
        `Apoyo sincero para ${tema}, con textos cuidados para mensaje privado, carta breve o recuerdo familiar.`,
        `Acompañamiento humano en ${tema}: opciones sobrias y cálidas listas para adaptar con afecto.`,
        `Cómo acompañar ${tema} con prudencia y cercanía: mensajes respetuosos para compartir hoy.`,
        `Memoria y calma en ${tema}, con dedicatorias respetuosas pensadas para honrar el vínculo.`
      ]
    : [
        `${temaCap}: saludos cercanos y originales listos para copiar, editar con nombre y enviar hoy.`,
        `Inspiración fresca para ${tema}, con opciones cortas y emotivas ideales para WhatsApp o postal.`,
        `Qué escribir en ${tema}: dedicatorias naturales para adaptar con tu firma y compartir gratis.`,
        `Ideas claras para ${tema}, desde frases breves para estados hasta textos cálidos para tarjeta.`,
        `Saludos con estilo propio para ${tema}, listos para descargar en PNG o compartir en redes.`,
        `Textos reales sobre ${tema}: encontrá el tono exacto para emocionar sin caer en clichés.`,
        `Para dedicar hoy en ${tema}: palabras humanas, personalizables y organizadas en una sola página.`,
        `Cómo saludar en ${tema} con cariño sincero: propuestas variadas para celular, carta o brindis.`,
        `Opciones prácticas para ${tema}, redactadas en español natural para enviar por chat o imprimir.`,
        `Dedicatorias pensadas para ${tema}, con distintos tonos para elegir en segundos sin registro.`
      ];

  let m = '';
  for (let i = 0; i < opciones.length; i++) {
    const c = opciones[(seed + i) % opciones.length];
    const k4 = normalizar(c).split(' ').slice(0, 4).join(' ');
    if ((used4Meta.get(k4) || 0) < 2) {
      m = c;
      used4Meta.set(k4, (used4Meta.get(k4) || 0) + 1);
      break;
    }
  }
  if (!m) {
    m = opciones[seed % opciones.length];
    const k4 = normalizar(m).split(' ').slice(0, 4).join(' ');
    used4Meta.set(k4, (used4Meta.get(k4) || 0) + 1);
  }
  // Asegurar rango 120..158 caracteres
  const pads = [
    ' Incluye tarjetas PNG listas para compartir.',
    ' Personalizá nombre y firma gratis en vivo.',
    ' Lectura completa sin paginación ni cortes.',
    ' Ideales para WhatsApp, Instagram y papel.',
    ' Sin frases repetidas ni fórmulas rígidas.'
  ];
  let pi = 0;
  while (m.length < 120 && pi < pads.length) {
    m = m + pads[(seed + pi) % pads.length];
    pi++;
  }
  if (m.length > 158) {
    m = m.slice(0, 156).replace(/\s+\S*$/, '').replace(/[,;:\s]+$/, '') + '.';
  }
  return m;
}

function generarSeoUnico(h, used4Seo) {
  const tema = temaLimpioHub(h);
  const temaCap = cap(tema);
  const seed = hashStr(h.slug + '|seo2');
  const esDuelo = h.grupo === 'duelo_recuerdos' || /fallecid|condolenc|pesame|duelo|luctuos/i.test(h.slug);

  const inicios = esDuelo
    ? [
        `Encontrar el tono adecuado en ${tema} implica priorizar la sencillez y evitar explicaciones forzadas.`,
        `El valor de unas palabras para ${tema} está en la calma que transmiten y en el respeto al proceso ajeno.`,
        `Acompañar desde la sinceridad en ${tema} significa escuchar primero y escribir solo lo necesario.`,
        `Un gesto medido en ${tema} perdura mucho más que cualquier fórmula solemne o impersonal.`,
        `Cuidar cada palabra en ${tema} ayuda a ofrecer contención verdadera sin generar incomodidad.`
      ]
    : [
        `Lo más efectivo en ${tema} es hablar con naturalidad y mencionar un detalle real del vínculo.`,
        `Una buena dedicatoria sobre ${tema} se reconoce enseguida: es clara, cercana y no suena copiada.`,
        `Acertar con ${tema} no depende de la extensión sino de la sinceridad con que elegís cada frase.`,
        `Personalizar ${tema} con una fecha, un apodo o un recuerdo sencillo vuelve único cualquier saludo.`,
        `El ritmo de ${tema} cambia según el canal: breve para mensajería, pausado para carta o postal.`,
        `Darle identidad propia a ${tema} es cuestión de sumar tu voz al final y quitar todo relleno innecesario.`,
        `En lugar de repetir fórmulas rígidas, ${tema} gana fuerza cuando prioriza el afecto cotidiano.`,
        `Elegir el matiz justo en ${tema} —tierno, sereno, alegre o formal— garantiza una respuesta genuina.`,
        `Un texto bien cuidado sobre ${tema} funciona tanto al amanecer por chat como en una mesa compartida.`,
        `Adaptar ${tema} al estilo de quien lo recibe convierte un simple mensaje en un recuerdo querido.`
      ];

  let p1 = '';
  for (let i = 0; i < inicios.length; i++) {
    const c = inicios[(seed + i) % inicios.length];
    const k4 = normalizar(c).split(' ').slice(0, 4).join(' ');
    if ((used4Seo.get(k4) || 0) < 2) {
      p1 = c;
      used4Seo.set(k4, (used4Seo.get(k4) || 0) + 1);
      break;
    }
  }
  if (!p1) {
    p1 = `${temaCap}: ${inicios[seed % inicios.length].charAt(0).toLowerCase() + inicios[seed % inicios.length].slice(1)}`;
    const k4 = normalizar(p1).split(' ').slice(0, 4).join(' ');
    used4Seo.set(k4, (used4Seo.get(k4) || 0) + 1);
  }

  const p2 = esDuelo
    ? 'Sumar un recuerdo amable o simplemente expresar disponibilidad concreta convierte una nota breve en un acompañamiento real y respetuoso.'
    : 'Probá alternar saludos cortos para el día exacto con dedicatorias más pausadas para acompañar un obsequio, una foto o una tarjeta escrita a mano.';

  return `${p1}\n\n${p2}`;
}

// ---------------------------------------------------------------------------
// 60 publicaciones nuevas (g28-mas-variaciones-organicas.json)
// ---------------------------------------------------------------------------
const FECHA = '2027-01-03';

const NUEVOS_HUBS = [
  // fechas_hitos (+6)
  { slug: 'felicitaciones-por-jubilacion-de-un-profesor', grupo: 'fechas_hitos', cant: 38, emoji: '🎓', dest: 'profesor jubilado', kw: 'jubilación de un profesor', titulo: 'Jubilación de un profesor: gratitud por su huella', h1: 'Palabras para felicitar la jubilación de un profesor querido', tipo: 'hito', ctx: 'el cierre de una gran etapa docente' },
  { slug: 'felicitaciones-por-primer-auto', grupo: 'fechas_hitos', cant: 33, emoji: '🚗', dest: 'primer auto', kw: 'felicitaciones por primer auto', titulo: 'Felicitaciones por el primer auto: buenos viajes', h1: 'Mensajes alegres para celebrar la compra del primer auto', tipo: 'hito', ctx: 'la llegada de tu primer auto' },
  { slug: 'mensajes-por-aprobacion-de-examen', grupo: 'fechas_hitos', cant: 36, emoji: '📝', dest: 'examen aprobado', kw: 'mensajes por examen aprobado', titulo: 'Mensajes por examen aprobado: orgullo y alivio', h1: 'Felicitaciones para celebrar un examen o tesis aprobada', tipo: 'hito', ctx: 'haber aprobado este examen tan esperado' },
  { slug: 'frases-para-quien-se-compromete', grupo: 'fechas_hitos', cant: 35, emoji: '💍', dest: 'compromiso de pareja', kw: 'frases para compromiso', titulo: 'Frases para celebrar un compromiso de pareja', h1: 'Buenos deseos y mensajes cálidos para una pareja recién comprometida', tipo: 'aniv', ctx: 'el hermoso paso de comprometerse' },
  { slug: 'felicitaciones-por-boda-civil', grupo: 'fechas_hitos', cant: 42, emoji: '🥂', dest: 'boda civil', kw: 'felicitaciones boda civil', titulo: 'Felicitaciones por boda civil: alegría y brindis', h1: 'Mensajes cercanos para celebrar una boda civil inolvidable', tipo: 'aniv', ctx: 'esta boda civil tan especial' },
  { slug: 'frases-por-estreno-de-titulo-secundario', grupo: 'fechas_hitos', cant: 32, emoji: '🎉', dest: 'título secundario', kw: 'frases título secundario', titulo: 'Frases por título secundario: una meta cumplida', h1: 'Palabras de orgullo por terminar la escuela secundaria', tipo: 'hito', ctx: 'finalizar la etapa secundaria' },

  // duelo_recuerdos (+5)
  { slug: 'cumpleanos-de-mi-hermano-fallecido', grupo: 'duelo_recuerdos', cant: 36, emoji: '🕯️', dest: 'hermano fallecido', kw: 'cumpleaños hermano fallecido', titulo: 'Cumpleaños de mi hermano fallecido: memoria eterna', h1: 'Palabras para recordar a un hermano fallecido en su cumpleaños', tipo: 'duelo', ctx: 'tu hermano' },
  { slug: 'cumpleanos-de-mi-esposo-fallecido', grupo: 'duelo_recuerdos', cant: 38, emoji: '🕊️', dest: 'esposo fallecido', kw: 'cumpleaños esposo fallecido', titulo: 'Cumpleaños de mi esposo fallecido: recuerdo fiel', h1: 'Dedicatorias serenas para el cumpleaños de un esposo fallecido', tipo: 'duelo', ctx: 'tu esposo' },
  { slug: 'cumpleanos-de-mi-esposa-fallecida', grupo: 'duelo_recuerdos', cant: 38, emoji: '🕊️', dest: 'esposa fallecida', kw: 'cumpleaños esposa fallecida', titulo: 'Cumpleaños de mi esposa fallecida: amor intacto', h1: 'Palabras sobrias para recordar el cumpleaños de una esposa fallecida', tipo: 'duelo', ctx: 'tu esposa' },
  { slug: 'palabras-para-recordar-a-un-tio-fallecido', grupo: 'duelo_recuerdos', cant: 32, emoji: '🤍', dest: 'tío fallecido', kw: 'recordar a un tío fallecido', titulo: 'Recordar a un tío fallecido: homenaje sereno', h1: 'Palabras respetuosas para recordar a un tío querido que partió', tipo: 'duelo', ctx: 'tu tío' },
  { slug: 'palabras-para-recordar-a-una-tia-fallecida', grupo: 'duelo_recuerdos', cant: 32, emoji: '🤍', dest: 'tía fallecida', kw: 'recordar a una tía fallecida', titulo: 'Recordar a una tía fallecida: cariño sereno', h1: 'Palabras respetuosas para recordar a una tía querida que partió', tipo: 'duelo', ctx: 'tu tía' },

  // aniversarios (+6)
  { slug: 'bodas-de-cuero-3-anos-de-casados', grupo: 'aniversarios', cant: 34, emoji: '💍', dest: 'bodas de cuero', kw: 'bodas de cuero 3 años', titulo: 'Bodas de cuero: tres años de casados juntos', h1: 'Dedicatorias para celebrar las bodas de cuero (3 años de casados)', tipo: 'aniv', ctx: 'nuestros tres años de casados' },
  { slug: 'bodas-de-lino-4-anos-de-casados', grupo: 'aniversarios', cant: 33, emoji: '🌿', dest: 'bodas de lino', kw: 'bodas de lino 4 años', titulo: 'Bodas de lino: cuatro años de vida compartida', h1: 'Mensajes cálidos para celebrar las bodas de lino (4 años)', tipo: 'aniv', ctx: 'nuestros cuatro años juntos' },
  { slug: 'bodas-de-hierro-6-anos-de-casados', grupo: 'aniversarios', cant: 35, emoji: '✨', dest: 'bodas de hierro', kw: 'bodas de hierro 6 años', titulo: 'Bodas de hierro: seis años de amor firme', h1: 'Dedicatorias para festejar las bodas de hierro (6 años)', tipo: 'aniv', ctx: 'nuestros seis años de matrimonio' },
  { slug: 'bodas-de-cristal-15-anos-de-casados', grupo: 'aniversarios', cant: 44, emoji: '💎', dest: 'bodas de cristal', kw: 'bodas de cristal 15 años', titulo: 'Bodas de cristal: quince años construyendo hogar', h1: 'Palabras especiales para las bodas de cristal (15 años de casados)', tipo: 'aniv', ctx: 'quince años de matrimonio' },
  { slug: 'bodas-de-plata-y-palabras-para-padres', grupo: 'aniversarios', cant: 40, emoji: '🥂', dest: 'bodas de plata padres', kw: 'bodas de plata padres', titulo: 'Bodas de plata de los padres: homenaje familiar', h1: 'Palabras de los hijos para celebrar las bodas de plata de sus padres', tipo: 'aniv', ctx: 'sus 25 años de matrimonio' },
  { slug: 'aniversario-de-amistad-frases-bonitas', grupo: 'aniversarios', cant: 46, emoji: '🤝', dest: 'aniversario de amistad', kw: 'aniversario de amistad', titulo: 'Aniversario de amistad: gratitud por los años', h1: 'Mensajes sinceros para celebrar un aniversario de amistad', tipo: 'amistad', ctx: 'un año más de amistad' },

  // fechas_especiales (+5)
  { slug: 'frases-dia-del-psicologo', grupo: 'fechas_especiales', cant: 34, emoji: '🧠', dest: 'psicólogo', kw: 'día del psicólogo', titulo: 'Día del Psicólogo: gracias por escuchar con calma', h1: 'Mensajes agradecidos para celebrar el Día del Psicólogo', tipo: 'profesion', ctx: 'tu escucha atenta y tu acompañamiento respetuoso' },
  { slug: 'frases-dia-del-arquitecto', grupo: 'fechas_especiales', cant: 33, emoji: '📐', dest: 'arquitecto', kw: 'día del arquitecto', titulo: 'Día del Arquitecto: visión y oficio creativo', h1: 'Saludos originales para felicitar en el Día del Arquitecto', tipo: 'profesion', ctx: 'tu mirada creativa para diseñar espacios' },
  { slug: 'frases-dia-del-veterinario', grupo: 'fechas_especiales', cant: 36, emoji: '🐾', dest: 'veterinario', kw: 'día del veterinario', titulo: 'Día del Veterinario: cuidado y vocación animal', h1: 'Mensajes cálidos para reconocer en el Día del Veterinario', tipo: 'profesion', ctx: 'tu dedicación diaria con cada animal' },
  { slug: 'frases-dia-del-periodista', grupo: 'fechas_especiales', cant: 34, emoji: '🎙️', dest: 'periodista', kw: 'día del periodista', titulo: 'Día del Periodista: oficio, rigor y palabra', h1: 'Felicitaciones cordiales para celebrar el Día del Periodista', tipo: 'profesion', ctx: 'tu rigor y tu pasión por informar' },
  { slug: 'frases-dia-del-ingeniero', grupo: 'fechas_especiales', cant: 35, emoji: '⚙️', dest: 'ingeniero', kw: 'día del ingeniero', titulo: 'Día del Ingeniero: ingenio y soluciones reales', h1: 'Saludos de respeto y admiración para el Día del Ingeniero', tipo: 'profesion', ctx: 'tu ingenio práctico y tu compromiso profesional' },

  // destinatarios (+6)
  { slug: 'feliz-cumpleanos-para-mi-futuro-suegro', grupo: 'destinatarios', cant: 34, emoji: '🤝', dest: 'futuro suegro', kw: 'cumpleaños futuro suegro', titulo: 'Cumpleaños de mi futuro suegro: trato cordial', h1: 'Mensajes respetuosos y cálidos para un futuro suegro', tipo: 'cortes', ctx: 'futuro suegro' },
  { slug: 'feliz-cumpleanos-para-mi-futura-suegra', grupo: 'destinatarios', cant: 34, emoji: '💐', dest: 'futura suegra', kw: 'cumpleaños futura suegra', titulo: 'Cumpleaños de mi futura suegra: afecto y respeto', h1: 'Saludos amables y cercanos para una futura suegra', tipo: 'cortes', ctx: 'futura suegra' },
  { slug: 'feliz-cumpleanos-para-una-tia-abuela', grupo: 'destinatarios', cant: 32, emoji: '🌹', dest: 'tía abuela', kw: 'cumpleaños tía abuela', titulo: 'Cumpleaños para una tía abuela: historia y cariño', h1: 'Dedicatorias tiernas para saludar a una tía abuela querida', tipo: 'familia', ctx: 'tía abuela' },
  { slug: 'feliz-cumpleanos-para-un-tio-abuelo', grupo: 'destinatarios', cant: 32, emoji: '🎉', dest: 'tío abuelo', kw: 'cumpleaños tío abuelo', titulo: 'Cumpleaños para un tío abuelo: respeto familiar', h1: 'Palabras cálidas para celebrar a un tío abuelo ejemplar', tipo: 'familia', ctx: 'tío abuelo' },
  { slug: 'feliz-cumpleanos-para-mi-profesor-de-musica', grupo: 'destinatarios', cant: 35, emoji: '🎸', dest: 'profesor de música', kw: 'cumpleaños profesor de música', titulo: 'Cumpleaños para mi profesor de música', h1: 'Mensajes agradecidos para un profesor de música en su día', tipo: 'profesion', ctx: 'tu paciencia al enseñar cada acorde y melodía' },
  { slug: 'feliz-cumpleanos-para-mi-entrenadora-de-gimnasio', grupo: 'destinatarios', cant: 36, emoji: '🏋️', dest: 'entrenadora de gimnasio', kw: 'cumpleaños entrenadora gimnasio', titulo: 'Cumpleaños para mi entrenadora de gimnasio', h1: 'Saludos con buena energía para una entrenadora de gimnasio', tipo: 'profesion', ctx: 'tu motivación diaria y tu cuidado en cada clase' },

  // cartas (+5)
  { slug: 'carta-de-cumpleanos-para-mi-abuelo-querido', grupo: 'cartas', cant: 38, emoji: '💌', dest: 'carta para abuelo', kw: 'carta cumpleaños abuelo', titulo: 'Carta de cumpleaños para mi abuelo querido', h1: 'Carta llena de respeto y gratitud para mi abuelo', tipo: 'carta', ctx: 'abuelo' },
  { slug: 'carta-de-cumpleanos-para-mi-esposo-sincera', grupo: 'cartas', cant: 44, emoji: '❤️', dest: 'carta para esposo', kw: 'carta cumpleaños esposo', titulo: 'Carta sincera de cumpleaños para mi esposo', h1: 'Carta romántica y honesta para mi esposo en su cumpleaños', tipo: 'carta', ctx: 'mi amor' },
  { slug: 'carta-de-cumpleanos-para-mi-hermana-lejos', grupo: 'cartas', cant: 38, emoji: '✈️', dest: 'carta hermana lejos', kw: 'carta cumpleaños hermana lejos', titulo: 'Carta de cumpleaños para mi hermana lejos', h1: 'Carta sentida para una hermana que cumple años a distancia', tipo: 'distancia', ctx: 'hermana' },
  { slug: 'carta-de-cumpleanos-para-mi-hermano-mayor', grupo: 'cartas', cant: 40, emoji: '💙', dest: 'carta hermano mayor', kw: 'carta cumpleaños hermano mayor', titulo: 'Carta de cumpleaños para mi hermano mayor', h1: 'Carta fraterna para celebrar a un hermano mayor', tipo: 'carta', ctx: 'hermano' },
  { slug: 'carta-de-cumpleanos-para-mi-mejor-amigo-de-la-infancia', grupo: 'cartas', cant: 36, emoji: '🤝', dest: 'carta amigo infancia', kw: 'carta amigo de la infancia', titulo: 'Carta para mi mejor amigo de la infancia', h1: 'Carta nostálgica y alegre para un amigo de toda la vida', tipo: 'carta', ctx: 'amigo' },

  // edades (+6)
  { slug: 'cumplemes-2-meses-de-bebe', grupo: 'edades', cant: 32, emoji: '🍼', dest: 'bebé 2 meses', kw: 'cumplemés 2 meses bebé', titulo: 'Cumplemés de 2 meses: ternura en casa', h1: 'Mensajes dulces para celebrar los 2 meses del bebé', tipo: 'bebe', ctx: '2 meses' },
  { slug: 'cumplemes-4-meses-de-bebe', grupo: 'edades', cant: 34, emoji: '👶', dest: 'bebé 4 meses', kw: 'cumplemés 4 meses bebé', titulo: 'Cumplemés de 4 meses: risas y descubrimientos', h1: 'Palabras tiernas para festejar los 4 meses de vida del bebé', tipo: 'bebe', ctx: '4 meses' },
  { slug: 'cumplemes-5-meses-de-bebe', grupo: 'edades', cant: 31, emoji: '🧸', dest: 'bebé 5 meses', kw: 'cumplemés 5 meses bebé', titulo: 'Cumplemés de 5 meses: curiosidad y alegría', h1: 'Dedicatorias alegres para celebrar los 5 meses del bebé', tipo: 'bebe', ctx: '5 meses' },
  { slug: 'cumplemes-7-meses-de-bebe', grupo: 'edades', cant: 33, emoji: '🌟', dest: 'bebé 7 meses', kw: 'cumplemés 7 meses bebé', titulo: 'Cumplemés de 7 meses: nuevas aventuras', h1: 'Mensajes tiernos para celebrar los 7 meses del bebé', tipo: 'bebe', ctx: '7 meses' },
  { slug: 'cumplemes-8-meses-de-bebe', grupo: 'edades', cant: 34, emoji: '🎈', dest: 'bebé 8 meses', kw: 'cumplemés 8 meses bebé', titulo: 'Cumplemés de 8 meses: cariño en cada etapa', h1: 'Palabras dulces para festejar los 8 meses del bebé', tipo: 'bebe', ctx: '8 meses' },
  { slug: 'cumplemes-10-meses-de-bebe', grupo: 'edades', cant: 35, emoji: '🎀', dest: 'bebé 10 meses', kw: 'cumplemés 10 meses bebé', titulo: 'Cumplemés de 10 meses: cerca del gran año', h1: 'Dedicatorias para celebrar los 10 meses del bebé', tipo: 'bebe', ctx: '10 meses' },

  // profesionales (+6)
  { slug: 'cumpleanos-para-electricista', grupo: 'profesionales', cant: 32, emoji: '⚡', dest: 'electricista', kw: 'cumpleaños electricista', titulo: 'Cumpleaños para electricista: oficio y confianza', h1: 'Saludos sinceros de cumpleaños para un buen electricista', tipo: 'profesion', ctx: 'tu responsabilidad y precisión en cada trabajo' },
  { slug: 'cumpleanos-para-chofer', grupo: 'profesionales', cant: 34, emoji: '🚐', dest: 'chofer', kw: 'cumpleaños chofer', titulo: 'Cumpleaños para chofer: rutas seguras y calma', h1: 'Mensajes cordiales de cumpleaños para un chofer dedicado', tipo: 'profesion', ctx: 'tu paciencia al volante y tu buen trato diario' },
  { slug: 'cumpleanos-para-actor', grupo: 'profesionales', cant: 35, emoji: '🎭', dest: 'actor', kw: 'cumpleaños actor', titulo: 'Cumpleaños para actor: escenario y aplausos', h1: 'Dedicatorias de cumpleaños para celebrar a un actor', tipo: 'profesion', ctx: 'tu pasión sobre el escenario y tu talento expresivo' },
  { slug: 'cumpleanos-para-actriz', grupo: 'profesionales', cant: 35, emoji: '🎭', dest: 'actriz', kw: 'cumpleaños actriz', titulo: 'Cumpleaños para actriz: luz propia y talento', h1: 'Dedicatorias de cumpleaños para celebrar a una actriz', tipo: 'profesion', ctx: 'tu fuerza interpretativa y tu entrega artística' },
  { slug: 'cumpleanos-para-escritora', grupo: 'profesionales', cant: 36, emoji: '✍️', dest: 'escritora', kw: 'cumpleaños escritora', titulo: 'Cumpleaños para escritora: palabras que quedan', h1: 'Mensajes inspiradores para una escritora en su cumpleaños', tipo: 'profesion', ctx: 'tu sensibilidad y el oficio con que cuidás cada palabra' },
  { slug: 'cumpleanos-para-florista', grupo: 'profesionales', cant: 33, emoji: '🌷', dest: 'florista', kw: 'cumpleaños florista', titulo: 'Cumpleaños para florista: color y buen gusto', h1: 'Saludos luminosos de cumpleaños para una florista', tipo: 'profesion', ctx: 'tu delicadeza y creatividad en cada ramo' },

  // distancia (+5)
  { slug: 'cumpleanos-para-mama-que-vive-en-otro-pais', grupo: 'distancia', cant: 42, emoji: '✈️', dest: 'mamá en otro país', kw: 'cumpleaños mamá otro país', titulo: 'Cumpleaños para mamá en otro país: abrazo lejos', h1: 'Dedicatorias emotivas para mamá que vive en otro país', tipo: 'distancia', ctx: 'mamá' },
  { slug: 'cumpleanos-para-papa-que-vive-en-otro-pais', grupo: 'distancia', cant: 42, emoji: '✈️', dest: 'papá en otro país', kw: 'cumpleaños papá otro país', titulo: 'Cumpleaños para papá en otro país: cerca siempre', h1: 'Mensajes sinceros para papá que vive en otro país', tipo: 'distancia', ctx: 'papá' },
  { slug: 'cumpleanos-para-mejor-amigo-a-distancia', grupo: 'distancia', cant: 38, emoji: '🌎', dest: 'mejor amigo lejos', kw: 'cumpleaños mejor amigo lejos', titulo: 'Cumpleaños para mejor amigo a distancia', h1: 'Saludos de amistad verdadera para un mejor amigo que está lejos', tipo: 'distancia', ctx: 'amigo' },
  { slug: 'cumpleanos-para-hijo-que-estudia-lejos', grupo: 'distancia', cant: 40, emoji: '🎓', dest: 'hijo que estudia lejos', kw: 'cumpleaños hijo estudia lejos', titulo: 'Cumpleaños para hijo que estudia lejos', h1: 'Palabras de orgullo y abrazo para un hijo que estudia lejos', tipo: 'distancia', ctx: 'hijo' },
  { slug: 'cumpleanos-para-hija-que-vive-en-el-extranjero', grupo: 'distancia', cant: 40, emoji: '💌', dest: 'hija en el extranjero', kw: 'cumpleaños hija extranjero', titulo: 'Cumpleaños para hija en el extranjero', h1: 'Dedicatorias llenas de ternura para una hija en el extranjero', tipo: 'distancia', ctx: 'hija' },

  // cristiano (+4)
  { slug: 'oracion-de-cumpleanos-por-mi-papa', grupo: 'cristiano', cant: 40, emoji: '🙏', dest: 'oración por papá', kw: 'oración cumpleaños papá', titulo: 'Oración de cumpleaños por mi papá: paz y salud', h1: 'Oraciones agradecidas de cumpleaños por la vida de papá', tipo: 'cristiano', ctx: 'papá' },
  { slug: 'oracion-de-cumpleanos-por-mi-esposa', grupo: 'cristiano', cant: 42, emoji: '✝️', dest: 'oración por esposa', kw: 'oración cumpleaños esposa', titulo: 'Oración de cumpleaños por mi esposa: bendición', h1: 'Oraciones y bendiciones cristianas para mi esposa en su día', tipo: 'cristiano', ctx: 'mi amor' },
  { slug: 'oracion-de-cumpleanos-por-mi-esposo', grupo: 'cristiano', cant: 42, emoji: '✝️', dest: 'oración por esposo', kw: 'oración cumpleaños esposo', titulo: 'Oración de cumpleaños por mi esposo: guía fiel', h1: 'Oraciones y bendiciones cristianas para mi esposo en su día', tipo: 'cristiano', ctx: 'mi amor' },
  { slug: 'oracion-de-cumpleanos-por-mi-amiga', grupo: 'cristiano', cant: 38, emoji: '🕊️', dest: 'oración por amiga', kw: 'oración cumpleaños amiga', titulo: 'Oración de cumpleaños por mi amiga: fe y luz', h1: 'Oraciones y buenos deseos de fe para una amiga querida', tipo: 'cristiano', ctx: 'amiga' },

  // tono (+3)
  { slug: 'frases-de-cumpleanos-con-humor-sutil-para-adultos', grupo: 'tono', cant: 48, emoji: '😄', dest: 'humor sutil adultos', kw: 'humor sutil cumpleaños adultos', titulo: 'Humor sutil de cumpleaños para adultos', h1: 'Frases de cumpleaños con humor fino y elegante para adultos', tipo: 'estado', ctx: 'humor fino' },
  { slug: 'frases-de-cumpleanos-tiernas-para-dedicar-a-mano', grupo: 'tono', cant: 44, emoji: '📝', dest: 'dedicar a mano', kw: 'frases tiernas tarjeta mano', titulo: 'Frases tiernas para escribir en tarjeta a mano', h1: 'Dedicatorias breves y tiernas para copiar a mano en papel', tipo: 'carta', ctx: 'este detalle' },
  { slug: 'frases-de-cumpleanos-minimalistas-para-fotos', grupo: 'tono', cant: 52, emoji: '📸', dest: 'minimalistas fotos', kw: 'frases minimalistas cumpleaños fotos', titulo: 'Frases minimalistas de cumpleaños para fotos', h1: 'Textos cortos y minimalistas para acompañar fotos de cumpleaños', tipo: 'estado', ctx: 'tus fotos' },

  // especiales (+3)
  { slug: 'frases-de-cumpleanos-para-quien-le-gusta-el-cafe', grupo: 'especiales', cant: 36, emoji: '☕', dest: 'amante del café', kw: 'cumpleaños amante del café', titulo: 'Cumpleaños para quien ama el café: charla tibia', h1: 'Frases originales de cumpleaños para amantes del café', tipo: 'amistad', ctx: 'tu café favorito' },
  { slug: 'frases-de-cumpleanos-para-amantes-de-los-libros', grupo: 'especiales', cant: 38, emoji: '📚', dest: 'amante de los libros', kw: 'cumpleaños amante de los libros', titulo: 'Cumpleaños para amantes de los libros y lectura', h1: 'Dedicatorias literarias y cálidas para lectores apasionados', tipo: 'amistad', ctx: 'buenas lecturas' },
  { slug: 'frases-de-cumpleanos-para-viajeros', grupo: 'especiales', cant: 40, emoji: '🧭', dest: 'viajero', kw: 'cumpleaños para viajeros', titulo: 'Cumpleaños para viajeros: rutas y aventuras', h1: 'Saludos de cumpleaños para espíritus viajeros y aventureros', tipo: 'amistad', ctx: 'nuevas rutas' }
];

// Aperturas únicas para R3 (76 palabras iniciales distintas)
const APERTURAS = [
  { w: 'Abrazo', p: 'Abrazo sincero {C}' }, { w: 'Afecto', p: 'Afecto genuino {C}' },
  { w: 'Alegría', p: 'Alegría compartida {C}' }, { w: 'Aliento', p: 'Aliento sereno {C}' },
  { w: 'Aplauso', p: 'Aplauso merecido {C}' }, { w: 'Aprecio', p: 'Aprecio profundo {C}' },
  { w: 'Bendiciones', p: 'Bendiciones sinceras {C}' }, { w: 'Bienvenida', p: 'Bienvenida a una etapa linda {C}' },
  { w: 'Brindemos', p: 'Brindemos hoy {C}' }, { w: 'Brindis', p: 'Brindis alegre {C}' },
  { w: 'Buena', p: 'Buena estrella y salud {C}' }, { w: 'Buenas', p: 'Buenas noticias {C}' },
  { w: 'Calma', p: 'Calma merecida {C}' }, { w: 'Cariño', p: 'Cariño del bueno {C}' },
  { w: 'Carta', p: 'Carta breve {C}' }, { w: 'Celebramos', p: 'Celebramos este momento {C}' },
  { w: 'Celebración', p: 'Celebración sencilla {C}' }, { w: 'Celebro', p: 'Celebro tu camino {C}' },
  { w: 'Cercanía', p: 'Cercanía real {C}' }, { w: 'Charlas', p: 'Charlas sin apuro {C}' },
  { w: 'Comienzo', p: 'Comienzo luminoso {C}' }, { w: 'Compañía', p: 'Compañía fiel {C}' },
  { w: 'Confianza', p: 'Confianza serena {C}' }, { w: 'Corazón', p: 'Corazón agradecido {C}' },
  { w: 'Dedicatoria', p: 'Dedicatoria especial {C}' }, { w: 'Deseo', p: 'Deseo sincero {C}' },
  { w: 'Deseos', p: 'Deseos genuinos {C}' }, { w: 'Detalle', p: 'Detalle con cariño {C}' },
  { w: 'Dicha', p: 'Dicha tranquila {C}' }, { w: 'Dulzura', p: 'Dulzura cotidiana {C}' },
  { w: 'Encuentros', p: 'Encuentros felices {C}' }, { w: 'Energía', p: 'Energía renovada {C}' },
  { w: 'Esperanza', p: 'Esperanza viva {C}' }, { w: 'Fe', p: 'Fe y gratitud {C}' },
  { w: 'Felicidad', p: 'Felicidad genuina {C}' }, { w: 'Festejo', p: 'Festejo merecido {C}' },
  { w: 'Flores', p: 'Flores y buenas palabras {C}' }, { w: 'Fortaleza', p: 'Fortaleza diaria {C}' },
  { w: 'Fuerza', p: 'Fuerza tranquila {C}' }, { w: 'Gracias', p: 'Gracias por tanto {C}' },
  { w: 'Gratitud', p: 'Gratitud inmensa {C}' }, { w: 'Historia', p: 'Historia compartida {C}' },
  { w: 'Homenaje', p: 'Homenaje sincero {C}' }, { w: 'Honramos', p: 'Honramos tu camino {C}' },
  { w: 'Hoy', p: 'Hoy celebramos juntos {C}' }, { w: 'Ilusión', p: 'Ilusión renovada {C}' },
  { w: 'Inspiración', p: 'Inspiración constante {C}' }, { w: 'Jornada', p: 'Jornada especial {C}' },
  { w: 'Lealtad', p: 'Lealtad verdadera {C}' }, { w: 'Luz', p: 'Luz serena {C}' },
  { w: 'Mañanas', p: 'Mañanas luminosas {C}' }, { w: 'Memoria', p: 'Memoria agradecida {C}' },
  { w: 'Mensaje', p: 'Mensaje cercano {C}' }, { w: 'Motivos', p: 'Motivos para brindar {C}' },
  { w: 'Nobleza', p: 'Nobleza cotidiana {C}' }, { w: 'Nota', p: 'Nota breve y cálida {C}' },
  { w: 'Orgullo', p: 'Orgullo sincero {C}' }, { w: 'Palabras', p: 'Palabras cálidas {C}' },
  { w: 'Paz', p: 'Paz en tu hogar {C}' }, { w: 'Plenitud', p: 'Plenitud y bienestar {C}' },
  { w: 'Postal', p: 'Postal especial {C}' }, { w: 'Presencia', p: 'Presencia valiosa {C}' },
  { w: 'Proyectos', p: 'Proyectos lindos {C}' }, { w: 'Recuerdo', p: 'Recuerdo querido {C}' },
  { w: 'Respeto', p: 'Respeto profundo {C}' }, { w: 'Risas', p: 'Risas compartidas {C}' },
  { w: 'Rumbo', p: 'Rumbo firme {C}' }, { w: 'Salud', p: 'Salud y serenidad {C}' },
  { w: 'Saludo', p: 'Saludo cordial {C}' }, { w: 'Serenidad', p: 'Serenidad y alegría {C}' },
  { w: 'Sobremesas', p: 'Sobremesas felices {C}' }, { w: 'Sonrisas', p: 'Sonrisas francas {C}' },
  { w: 'Sueños', p: 'Sueños en marcha {C}' }, { w: 'Tardes', p: 'Tardes livianas {C}' },
  { w: 'Ternura', p: 'Ternura genuina {C}' }, { w: 'Tranquilidad', p: 'Tranquilidad merecida {C}' }
];

const COMPS = {
  hito: ['por este gran paso dado', 'en el comienzo de tu nueva etapa', 'por tu constancia y dedicación', 'celebrando tu logro merecido', 'para los desafíos que vienen', 'en reconocimiento a tu esfuerzo'],
  duelo: ['con respeto y silencio sereno', 'recordando su ejemplo con amor', 'honrando cada recuerdo vivido', 'con calma y afecto sincero', 'guardando su luz en casa', 'abrazando su memoria en paz'],
  aniv: ['por nuestro amor de cada día', 'celebrando el camino compartido', 'en esta nueva fecha juntos', 'brindando por lo que construimos', 'con gratitud por elegirnos', 'por muchos años más unidos'],
  familia: ['con el orgullo de nuestra casa', 'por tantos recuerdos familiares', 'en nuestra mesa compartida', 'celebrando nuestro lazo sincero', 'con abrazo grande en familia', 'en esta nueva vuelta al sol'],
  amistad: ['por tantas anécdotas compartidas', 'celebrando nuestra gran amistad', 'en esta vuelta al sol', 'por las charlas que salvan días', 'con la lealtad de siempre', 'junto a quienes te quieren bien'],
  cortes: ['con respeto y buenos deseos', 'con cordialidad sincera hoy', 'deseándote salud y calma', 'para un año tranquilo y grato', 'con ánimo amable y sereno', 'desde el buen trato cotidiano'],
  carta: ['en estas líneas pensadas para vos', 'escrita con calma y cariño', 'para guardar entre tus recuerdos', 'desde lo más honesto del corazón', 'pensando en todo lo vivido', 'antes de soplar tus velas'],
  bebe: ['celebrando cuánto creciste hoy', 'entre sonrisas y primeros gestos', 'llenando la casa de ternura', 'festejando cada pequeño logro', 'con amor infinito en casa', 'para tu álbum de recuerdos'],
  profesion: ['por tu vocación y entrega diaria', 'admirando tu oficio con respeto', 'por la ayuda que brindás siempre', 'en gratitud por tu dedicación', 'deseando calma y éxitos reales', 'por sumar valor en cada jornada'],
  distancia: ['cruzando el mapa hasta tu casa', 'aunque hoy nos separen kilómetros', 'guardando el brindis del reencuentro', 'con el cariño intacto pese al viaje', 'para acompañarte a tiempo hoy', 'pensando en vos toda la jornada'],
  cristiano: ['en oración y gratitud a Dios', 'pidiendo salud y paz para vos', 'bajo el amparo fiel del Señor', 'con fe renovada este año', 'celebrando la bendición de tu vida', 'encomendando tus sueños al cielo'],
  estado: ['para compartir con tu gente hoy', 'en pocas palabras llenas de afecto', 'con estilo claro y cercano', 'celebrando sin frases hechas', 'con un tono breve y elegante', 'con la alegría de este día']
};

function textoPorTipo(h, idx) {
  const s = hashStr(h.slug + ':' + idx);
  const ctx = h.ctx;
  if (h.tipo === 'duelo') {
    return [
      pick([
        `Hoy nos detenemos con respeto y ternura para recordar a ${ctx} en una fecha llena de significado.`,
        `Hay presencias que siguen acompañando en los gestos sencillos y en la memoria de quienes amamos a ${ctx}.`,
        `Te acercamos un abrazo calmo y sincero en este día en que el recuerdo de ${ctx} vuelve más presente.`
      ], s),
      pick([
        'Su ejemplo, su calidez cotidiana y todo lo compartido siguen vivos en la historia de nuestra familia. Recordar con calma también cuida ese lazo.',
        'En los momentos de silencio, cada recuerdo bueno abriga el corazón. Que hoy encuentres contención, respeto y espacio para sentir a tu propio ritmo.'
      ], s + 3),
      pick([
        'Te acompañamos de corazón, con un abrazo respetuoso y sereno para hoy y los días que siguen.',
        'Que su memoria encuentre paz y que nunca te falte compañía sincera en casa.'
      ], s + 7)
    ].join('\n\n');
  }
  if (h.tipo === 'aniv') {
    return [
      pick([
        `Hoy celebramos ${ctx}, agradeciendo cada charla, cada acuerdo y cada risa construida juntos.`,
        `Llegar a ${ctx} es mirar atrás con gratitud y comprobar que seguir eligiéndonos vale la pena.`
      ], s),
      'No hace falta una historia perfecta sino una historia real, tejida con cuidado mutuo, humor cotidiano y ganas intactas de compartir la mesa y los proyectos.',
      'Brindo por nuestra historia, por tu compañía y por todo lo bueno que todavía nos falta vivir juntos. ¡Muchas felicidades!'
    ].join('\n\n');
  }
  if (h.tipo === 'bebe') {
    return [
      pick([
        `Hoy celebramos tus ${ctx} de vida, mirando con ternura cada gesto nuevo y cada sonrisa que ilumina la casa.`,
        `Qué alegría enorme llegar a estos ${ctx}: cada jornada trae un descubrimiento distinto y mucho cariño alrededor.`
      ], s),
      'Tu risa espontánea y tu curiosidad tranquila convierten cada día en un recuerdo inolvidable para toda la familia.',
      `¡Feliz cumplemés de ${ctx}, pequeño tesoro! Gracias por llenar nuestros días de tanta alegría.`
    ].join('\n\n');
  }
  if (h.tipo === 'profesion') {
    return [
      pick([
        `Hoy queremos saludarte con respeto y gratitud, valorando especialmente ${ctx}.`,
        `Más allá de la rutina diaria, este saludo celebra tu compromiso y ${ctx}.`
      ], s),
      'Tu esfuerzo honesto, tu criterio claro y tu calidez hacen una diferencia real en quienes te rodean. Ojalá este nuevo año te devuelva con creces todo ese cuidado.',
      'Te deseamos salud firme, descanso merecido y proyectos que te sigan entusiasmando. ¡Muchas felicidades!'
    ].join('\n\n');
  }
  if (h.tipo === 'cristiano') {
    const voc = ctx && !/^querid/.test(ctx) ? `, ${ctx}` : '';
    return [
      `Hoy damos gracias a Dios por el regalo de tu vida y elevamos una oración sincera por tu paz${voc}.`,
      'Que la sabiduría y el cuidado del Señor te acompañen en cada decisión, renovando tus fuerzas y multiplicando tus motivos para agradecer.',
      'Que Dios te bendiga abundantemente y llene tu casa de calma, salud y luz. ¡Muy feliz cumpleaños!'
    ].join('\n\n');
  }
  if (h.tipo === 'distancia') {
    const voc = /^(mamá|papá|hermana|hermano|amiga|amigo|hijo|hija)$/.test(ctx) ? `, ${ctx}` : '';
    return [
      `Aunque hoy nos separen kilómetros y distintas ciudades, te mando un abrazo enorme lleno de cariño${voc}.`,
      'Se extrañan las sobremesas largas y el abrazo frente a frente, pero emociona comprobar que nuestro lazo sigue intacto pese a la distancia.',
      'Guardamos un brindis pendiente para cuando volvamos a encontrarnos. ¡Muy feliz cumpleaños desde acá!'
    ].join('\n\n');
  }
  if (h.tipo === 'hito') {
    return [
      `Hoy celebramos ${ctx} con alegría enorme y el orgullo de ver cómo tu esfuerzo da frutos reales.`,
      'Llegar hasta acá es resultado de tu constancia y paciencia. Date un momento para disfrutar todo lo logrado antes de pensar en la próxima meta.',
      'Te deseamos éxitos serenos, salud y mucha satisfacción en este nuevo capítulo. ¡Enhorabuena!'
    ].join('\n\n');
  }
  const voc = h.tipo === 'estado' || h.tipo === 'cortes' || /favorito|lecturas|rutas|detalle/.test(ctx) ? '' : `, ${ctx}`;
  return [
    pick([
      `Hoy celebramos una fecha muy especial y quería acercarte un saludo sincero y lleno de afecto${voc}.`,
      `Qué lindo poder desearte un nuevo año repleto de calma, salud y momentos lindos${voc}.`
    ], s),
    'Que estos meses nuevos te encuentren con buena compañía, proyectos propios y la tranquilidad de disfrutar las cosas simples de cada día.',
    'Te deseo una jornada luminosa y doce meses llenos de buenas noticias. ¡Muy feliz vuelta al sol!'
  ].join('\n\n');
}

// Cargar todo el catálogo actual
const dirCat = path.resolve('data/categorias');
const archivos = [
  path.resolve('data/contenido.json'),
  ...fs.readdirSync(dirCat)
    .filter((f) => f.endsWith('.json') && f !== 'g28-mas-variaciones-organicas.json')
    .sort()
    .map((f) => path.join(dirCat, f))
];

const datasets = archivos.map((fp) => ({ fp, bn: path.basename(fp), arr: JSON.parse(fs.readFileSync(fp, 'utf8')) }));
const slugsUsados = new Set();
const kwsUsados = new Set();
const normTitulosUsados = new Set();
const bucketsPorDest = new Map();

for (const ds of datasets) {
  for (const r of ds.arr) {
    if (r.slug) slugsUsados.add(r.slug);
    if (r.tipo === 'hub' && r.keyword) kwsUsados.add(r.keyword);
    if (r.tipo === 'mensaje') {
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

// Parte A: Crear g28-mas-variaciones-organicas.json
const salidaG28 = [];
let hubsCreados = 0;
let msgsCreados = 0;

for (const h of NUEVOS_HUBS) {
  if (slugsUsados.has(h.slug)) continue;
  const kwFinal = kwsUsados.has(h.kw) ? `${h.kw} originales` : h.kw;
  const hubObj = {
    tipo: 'hub',
    slug: h.slug,
    destinatario: h.dest,
    cabecera: 'publicación orgánica g28',
    modificador: h.slug,
    keyword: kwFinal,
    titulo: h.titulo.slice(0, 60),
    h1: h.h1,
    meta: '', // se genera abajo con control global de unicidad
    emoji: h.emoji,
    lead: '', // se genera abajo con control global de unicidad
    grupo: h.grupo,
    creado: FECHA,
    actualizado: FECHA,
    seoTitulo: `Guía breve sobre ${h.kw}`,
    seoTexto: '' // se genera abajo con control global de unicidad
  };
  salidaG28.push(hubObj);
  slugsUsados.add(h.slug);
  kwsUsados.add(kwFinal);
  hubsCreados++;

  const comps = COMPS[h.tipo] || COMPS.familia;
  const kwNorm = normalizar(kwFinal);
  const catPrimera = new Set();
  const seedBase = hashStr(h.slug);

  for (let i = 0; i < h.cant; i++) {
    let tit = '';
    let fw = '';
    for (let a = 0; a < APERTURAS.length && !tit; a++) {
      const ap = APERTURAS[(seedBase + a + i) % APERTURAS.length];
      if (catPrimera.has(normalizar(ap.w))) continue;
      for (let c = 0; c < comps.length; c++) {
        const cand = cap(ap.p.replace('{C}', comps[(seedBase + c * 3 + i) % comps.length]));
        const nt = normalizar(cand);
        const words = nt.split(' ').filter(Boolean);
        if (words.length < 4 || words.length > 11 || normTitulosUsados.has(nt)) continue;
        if (kwNorm && nt.includes(kwNorm)) continue;
        const big = bigramas(nt);
        const ws = new Set(words);
        let ok = true;
        const list = bucketsPorDest.get(h.dest);
        if (list) {
          for (const o of list) {
            const md = (big.length && o.lenBig) ? (2 * Math.min(big.length, o.lenBig)) / (big.length + o.lenBig) : 0;
            if (md > 0.85 && dicePre(big, o.big) > 0.85) { ok = false; break; }
            const mj = (ws.size && o.lenSet) ? Math.min(ws.size, o.lenSet) / Math.max(ws.size, o.lenSet) : 0;
            if (mj > 0.85 && jaccardPre(ws, o.wordSet) > 0.85) { ok = false; break; }
          }
        }
        if (ok) {
          tit = cand;
          fw = normalizar(ap.w);
          normTitulosUsados.add(nt);
          catPrimera.add(fw);
          if (!bucketsPorDest.has(h.dest)) bucketsPorDest.set(h.dest, []);
          bucketsPorDest.get(h.dest).push({ big, wordSet: ws, lenBig: big.length, lenSet: ws.size });
          break;
        }
      }
    }
    if (!tit) continue;
    salidaG28.push({
      tipo: 'mensaje',
      slug: `${h.slug}-${fw}-${i + 1}`,
      categoria: h.slug,
      destinatario: h.dest,
      titulo: tit,
      texto: textoPorTipo(h, i),
      creado: FECHA,
      actualizado: FECHA
    });
    msgsCreados++;
  }
}

datasets.push({
  fp: path.join(dirCat, 'g28-mas-variaciones-organicas.json'),
  bn: 'g28-mas-variaciones-organicas.json',
  arr: salidaG28
});

// Parte B: Diversificar TODAS las aperturas repetidas de lead, meta y seoTexto en los 1.120 hubs
const used4Lead = new Map();
const used4Meta = new Map();
const used4Seo = new Map();

// Pre-contar aperturas de los hubs NO tocados primero para detectar duplicados
const boilerplateLeadRe = /^(Encontrá una selección|Reunimos una colección|Celebrar el cumpleaños de)/i;
const boilerplateMetaRe = /^(Ideas y saludos sobre|Dedicatorias y saludos sobre|Mensajes cercanos sobre|Textos originales sobre|Palabras sinceras sobre|Selección cuidada de|Selección respetuosa de|Colección de mensajes)/i;
const boilerplateSeoRe = /^(Cuando buscás|Lo que más conmueve)/i;

for (const ds of datasets) {
  for (const r of ds.arr) {
    if (r.tipo !== 'hub') continue;
    if (r.lead && !boilerplateLeadRe.test(r.lead)) {
      const k = normalizar(r.lead).split(' ').slice(0, 4).join(' ');
      used4Lead.set(k, (used4Lead.get(k) || 0) + 1);
    }
    if (r.meta && !boilerplateMetaRe.test(r.meta)) {
      const k = normalizar(r.meta).split(' ').slice(0, 4).join(' ');
      used4Meta.set(k, (used4Meta.get(k) || 0) + 1);
    }
    if (r.seoTexto && !boilerplateSeoRe.test(r.seoTexto)) {
      const k = normalizar(r.seoTexto).split(' ').slice(0, 4).join(' ');
      used4Seo.set(k, (used4Seo.get(k) || 0) + 1);
    }
  }
}

let leadsDiv = 0, metasDiv = 0, seosDiv = 0;

for (const ds of datasets) {
  let dirty = ds.bn === 'g28-mas-variaciones-organicas.json';
  for (const r of ds.arr) {
    if (r.tipo !== 'hub') continue;
    const leadK4 = normalizar(r.lead || '').split(' ').slice(0, 4).join(' ');
    const metaK4 = normalizar(r.meta || '').split(' ').slice(0, 4).join(' ');
    const seoK4 = normalizar(r.seoTexto || '').split(' ').slice(0, 4).join(' ');

    if (!r.lead || boilerplateLeadRe.test(r.lead) || (used4Lead.get(leadK4) || 0) > 2) {
      r.lead = generarLeadUnico(r, used4Lead);
      leadsDiv++;
      dirty = true;
    }
    if (!r.meta || boilerplateMetaRe.test(r.meta) || (used4Meta.get(metaK4) || 0) > 2) {
      r.meta = generarMetaUnica(r, used4Meta);
      metasDiv++;
      dirty = true;
    }
    if (!r.seoTexto || boilerplateSeoRe.test(r.seoTexto) || (used4Seo.get(seoK4) || 0) > 2) {
      r.seoTexto = generarSeoUnico(r, used4Seo);
      seosDiv++;
      dirty = true;
    }
  }
  if (dirty) fs.writeFileSync(ds.fp, JSON.stringify(ds.arr, null, 2), 'utf8');
}

console.log(JSON.stringify({
  g28: { hubsCreados, msgsCreados },
  diversificados: { leadsDiv, metasDiv, seosDiv }
}, null, 2));
