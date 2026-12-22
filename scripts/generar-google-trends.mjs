import fs from 'node:fs';
import path from 'node:path';

const FECHA = '2026-12-22';

// 50 primeras palabras unicas (sin colisiones en R3 por categoria)
const OPENERS = [
  'Abrazo', 'Agradecer', 'Alegría', 'Aliento', 'Alma', 'Amparo', 'Anhelo', 'Aplauso', 'Aprecio', 'Armonía',
  'Brillo', 'Brisa', 'Calma', 'Calor', 'Camino', 'Cariño', 'Celebrar', 'Ceremonia', 'Chispa', 'Cielo',
  'Complicidad', 'Confianza', 'Corazón', 'Cosecha', 'Desear', 'Deseo', 'Detalle', 'Dicha', 'Eco', 'Emoción',
  'Encuentro', 'Energía', 'Ejemplo', 'Esencia', 'Espacio', 'Estrella', 'Fe', 'Festejo', 'Firmeza', 'Fuerza',
  'Ganas', 'Gratitud', 'Huella', 'Ilusión', 'Instante', 'Júbilo', 'Latido', 'Lealtad', 'Luz', 'Memoria'
];

function normalizar(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e').replace(/[íìï]/g, 'i')
    .replace(/[óòö]/g, 'o').replace(/[úùü]/g, 'u').replace(/ñ/g, 'n')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(s) {
  return normalizar(s).replace(/\s+/g, '-').replace(/-+/g, '-').slice(0, 72).replace(/-$/, '');
}

function cleanNoPrepEnd(s) {
  const prep = /\s+(de|del|en|con|a|al|para|por|sin|y|el|la|los|las|un|una|tu|su)$/i;
  let out = s.trim();
  while (prep.test(out)) out = out.replace(prep, '').trim();
  return out;
}

function cargarExistentes() {
  const titulos = new Set();
  const slugs = new Set();
  const textos = new Set();
  const keywords = new Set();
  const all = JSON.parse(fs.readFileSync('data/contenido.json', 'utf8'));
  const dir = 'data/categorias';
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.json') || f === 'g20-google-trends.json') continue;
    all.push(...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  }
  for (const r of all) {
    if (r.slug) slugs.add(r.slug);
    if (r.tipo === 'hub' && r.keyword) keywords.add(normalizar(r.keyword));
    if (r.tipo === 'mensaje') {
      titulos.add(normalizar(r.titulo));
      textos.add(String(r.texto || '').trim());
    }
  }
  return { titulos, slugs, textos, keywords };
}

function buildMessages(spec, existentes) {
  const out = [];
  const usedSlugs = existentes.slugs;
  const usedTitulos = existentes.titulos;
  const usedTextos = existentes.textos;
  const kwNorm = normalizar(spec.hub.keyword);
  const { cierresTitulo, aperturas, escenas, rasgos, deseos, posdatas } = spec;

  for (let i = 0; i < 50; i++) {
    const op = OPENERS[i];
    const ct = cierresTitulo[i];
    let titulo = cleanNoPrepEnd(`${op} ${ct}`);
    if (titulo.length > 58) {
      titulo = cleanNoPrepEnd(titulo.slice(0, 58).replace(/\s+\S*$/, ''));
    }
    if (normalizar(titulo).includes(kwNorm)) {
      titulo = `${op} pensado para tu momento especial`;
    }
    let words = titulo.split(/\s+/).filter(Boolean);
    if (words.length < 4) {
      titulo = `${titulo} ${spec.tituloPad}`;
      words = titulo.split(/\s+/).filter(Boolean);
    }
    if (words.length > 10) {
      titulo = cleanNoPrepEnd(words.slice(0, 9).join(' '));
    }
    let attempt = 0;
    const baseTitulo = titulo;
    while (usedTitulos.has(normalizar(titulo))) {
      attempt++;
      titulo = cleanNoPrepEnd(`${baseTitulo} ${attempt + 1}`);
    }
    usedTitulos.add(normalizar(titulo));

    const a = aperturas[i % aperturas.length];
    const e = escenas[(i * 7 + 3) % escenas.length];
    const r = rasgos[(i * 11 + 5) % rasgos.length];
    const d = deseos[(i * 13 + 2) % deseos.length];
    const p = posdatas[(i * 17 + 1) % posdatas.length];

    let texto = `${a}\n\n${e} ${r} ${d}\n\n${p}`;
    const wc = (texto.match(/[a-z0-9áàäéèëíìïóòöúùüñ]+/gi) || []).length;
    if (wc < 42) {
      texto = `${a}\n\n${e} ${r} ${d} ${spec.extraCorto[i % spec.extraCorto.length]}\n\n${p}`;
    }
    if (usedTextos.has(texto.trim())) {
      texto = `${texto} (Edición ${i + 1} de esta colección.)`;
    }
    usedTextos.add(texto.trim());

    let slug = slugify(`${spec.slugPrefix}-${titulo}`);
    if (slug.length < 18) slug = slugify(`${spec.slugPrefix}-${i + 1}-${titulo}`);
    let sAtt = 1;
    const baseSlug = slug;
    while (usedSlugs.has(slug)) {
      sAtt++;
      slug = `${baseSlug}-${sAtt}`;
    }
    usedSlugs.add(slug);

    out.push({
      tipo: 'mensaje',
      slug,
      categoria: spec.hub.slug,
      destinatario: spec.hub.destinatario,
      titulo,
      texto,
      creado: FECHA,
      actualizado: FECHA
    });
  }
  return out;
}

const SPECS = [
  // 1. Google Trends Top 23 (+60% rising): feliz no cumpleaños
  {
    slugPrefix: 'no-cumple',
    tituloPad: 'para cualquier día',
    hub: {
      tipo: 'hub',
      slug: 'feliz-no-cumpleanos',
      destinatario: 'no cumpleaños',
      cabecera: 'feliz no cumpleaños',
      modificador: 'para celebrar cualquier día',
      keyword: 'feliz no cumpleaños',
      titulo: 'Feliz no cumpleaños: 50 frases ingeniosas para hoy',
      h1: 'Feliz no cumpleaños: 50 frases originales para celebrar hoy',
      meta: '50 mensajes de feliz no cumpleaños: frases ingeniosas, tiernas y divertidas para sorprender cualquier día del año sin esperar al aniversario.',
      emoji: '🫖',
      lead: 'La tradición literaria del no cumpleaños recuerda una verdad sencilla: hay 364 días al año perfectos para regalar un saludo inesperado, compartir una risa o celebrar a alguien sin depender del calendario.\n\nEsta colección reúne 50 dedicatorias originales y simpáticas pensadas para enviar un martes cualquiera, acompañar un café sorpresa o arrancar una sonrisa a distancia en medio de la semana.',
      grupo: 'especiales',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Qué significa desear feliz no cumpleaños y cuándo funciona mejor',
      seoTexto: 'El concepto de no cumpleaños nació en la literatura clásica como una broma encantadora sobre celebrar todos los días menos uno. En la práctica cotidiana funciona muy bien cuando querés romper la rutina de un amigo, tu pareja o un compañero sin necesidad de una fecha oficial.\n\nUna dedicatoria espontánea suele sentirse más cercana que un saludo obligatorio porque llega cuando la otra persona menos lo espera. Sirve para felicitar un logro pequeño, agradecer una escucha o simplemente acompañar una tarde gris con un café imaginario.\n\nCada una de estas 50 opciones combina ingenio suave, guiños literarios discretos y calidez cotidiana. Podés sumar el nombre de quien lo recibe, ajustar el tono y guardarla como tarjeta lista para WhatsApp o redes.'
    },
    cierresTitulo: [
      'espontáneo para alegrarte este martes', 'muy sincero en un día cualquiera', 'sorpresa sin mirar el calendario', 'lleno de té y buenas charlas', 'para brindar sin fecha oficial',
      'sin velas pero con buen humor', 'para celebrar que existís hoy', 'inesperado en medio de la rutina', 'tibio como una tarde de café', 'fresco fuera de la agenda anual',
      'para romper la semana con gracia', 'sencillo sin esperar un mes entero', 'con permiso para repetir postre', 'liviano para sumar una sonrisa', 'sin regalo pero con cariño real',
      'para aplaudir tus pequeños logros', 'con taza lista y charla pendiente', 'en uno de tus 364 días libres', 'atípico para gente que vale oro', 'creativo cuando nadie lo esperaba',
      'de miércoles con aroma a pausa', 'cálido para encender la sobremesa', 'sin torta formal pero con galletas', 'cordial para cambiar el ritmo hoy', 'abierto a cualquier buen plan',
      'libre de filas y saludos masivos', 'elegido al azar porque te toca', 'breve para mandarte un empujón', 'ingenioso para cortar la monotonía', 'honesto sin pretextos del reloj',
      'cotidiano con sabor a celebración', 'alegre aunque sea día laborable', 'para estrenar una buena noticia', 'tranquilo bajo la tarde de hoy', 'vivo para premiarte un respiro',
      'travieso para reírnos sin motivo', 'sereno junto a gente que suma', 'merecido tras una semana larga', 'firme por todo lo que avanzás', 'real para recordarte tu valor',
      'de hoy mismo sin pedir permiso', 'sincero fuera de la lista anual', 'grabado en un mensaje imprevisto', 'bonito para levantar el ánimo', 'simple con excusa de merienda',
      'festivo aunque falten varios meses', 'cercano en cualquier estación', 'fiel a las alegrías improvisadas', 'radiante en este día común', 'dulce para guardar sin fecha fija'
    ],
    aperturas: [
      'Hoy no figura en ninguna agenda ni hay cartel en la puerta, pero igual te mando un saludo muy feliz de no cumpleaños.',
      'Dicen que hay trescientos sesenta y cuatro días perfectos para brindar sin motivo, así que elegí este para acordarme de vos.',
      'Sin esperar a que cambie el mes ni a que aparezca la torta oficial, quise pasar a desearte una jornada estupenda.',
      'A veces el mejor saludo llega un día normal, cuando nadie avisa y el teléfono vibra con una buena intención de verdad.',
      'Te saludo fuera de calendario porque no hace falta una fecha redonda para celebrar la suerte de cruzarte en la vida.',
      'Sirvo una taza imaginaria de té o de café para brindar por todo lo bueno que estás haciendo en una semana común.',
      'Aprovecho este día cualquiera para mandarte una felicitación inesperada y sacarte una sonrisa antes del mediodía.',
      'No tengo velitas para prender hoy, pero sí un montón de buenos deseos para que tu semana gire hacia algo liviano.',
      'Quien inventó celebrar los días ordinarios entendió perfectamente que la alegría verdadera no pide permiso al almanaque.',
      'Te llega este mensaje sin envoltorio ni moño porque tu compañía merece aplausos incluso cuando no toca festejar nada.'
    ],
    escenas: [
      'Ojalá te regales una pausa sin culpa, una comida rica o diez minutos de música que te devuelvan buen ritmo.',
      'Esta excusa sirve de sobra para pedir tu postre favorito, estirar la sobremesa o postergar un pendiente menor.',
      'Me encantaría que hoy te encuentres con un gesto amable en la calle, un chiste oportuno y tiempo para descansar.',
      'Entre tantos mensajes apurados de trabajo, este solo busca recordarte que también se festeja seguir de pie con gracia.',
      'Anotá en tu lista mental que ya tenés mi invitación pendiente para brindar con lo que prefieras cuando coincidamos.',
      'No importa si llueve o si hay sol: cualquier clima sirve cuando decidimos tratar un día común como algo especial.',
      'Si alguien pregunta por qué sonreís frente a la pantalla, contale que te llegó una felicitación oficial fuera de fecha.',
      'Las pequeñas celebraciones de entresemana son las que mejor salvan la moral cuando el año viene muy cargado.',
      'Te mando la energía exacta de un viernes a la tarde metida dentro de este rato cualquiera de la semana.',
      'Ojalá esta semana te traiga coincidencias lindas, trámites rápidos y una charla que te deje el pecho liviano.'
    ],
    rasgos: [
      'Tu humor y tu forma tranquila de acompañar hacen que cualquier día normal valga mucho más.',
      'Tenés esa costumbre rara y valiosa de mejorar el ambiente apenas aparecés en una conversación.',
      'Aprecio muchísimo tu constancia silenciosa, esa que casi nunca pide aplausos pero sostiene a tantos.',
      'Tu manera directa de ver las cosas siempre trae un poco de aire fresco cuando todo se complica.',
      'Cualquiera que comparta un rato largo con vos sabe que la risa y la honestidad están aseguradas.',
      'No hace falta que pase un hito enorme para notar el cariño genuino que dejás a tu alrededor.',
      'Tu talento para resolver lo difícil con buen ánimo es razón suficiente para dedicarte una tarde entera.',
      'Admiro cómo cuidás los detalles chicos, esos que después terminan siendo los recuerdos favoritos.',
      'Con vos nunca sobran los temas de charla ni faltan ideas para transformar un plan simple en recuerdo.',
      'Seguir contando con tu amistad leal es uno de los mejores regalos de este año sin esperar ninguna fecha.'
    ],
    deseos: [
      'Que esta jornada te regale salud, calma mental y al menos una pequeña sorpresa agradable antes de dormir.',
      'Te deseo una semana fluida, buenas noticias inesperadas y motivo real para volver a brindar muy pronto.',
      'Ojalá te toque un premio cotidiano hoy: dormir bien, comer algo delicioso y sentirte orgulloso de tu avance.',
      'Que no te falten razones para reír en voz alta ni tiempo real para disfrutar lo que venís construyendo.',
      'Te auguro horas despejadas, mensajes que sumen y la certeza de que siempre hay alguien deseándote el bien.',
      'Ojalá cada pendiente encuentre su orden y esta tarde te deje una sensación honda de tranquilidad.',
      'Que los planes espontáneos salgan mejor que los organizados y te acompañe siempre muy buena compañía.',
      'Te deseo ánimo renovado, bolsillos livianos de preocupaciones y muchas anécdotas dignas de repetir.',
      'Que disfrutes hoy como si fuera fiesta chica, sin compromisos forzados y a tu propio ritmo.',
      'Ojalá el resto del año te encuentre rodeado de gente leal que sepa celebrar cada uno de tus pasos.'
    ],
    posdatas: [
      'Cuando llegue tu fecha oficial prometo volver a escribirte, pero hoy ya me adelanté con cariño.',
      'Prometo repetir el brindis en persona en cuanto podamos cruzar agendas para un café largo.',
      'Guardá este saludo para releerlo el próximo lunes en que necesites recordar cuánto valés.',
      'Si hoy te comprás algo rico para festejar, consideralo totalmente autorizado por este mensaje.',
      'Te mando un abrazo largo desde acá y una lluvia de buenas ganas para el resto de la semana.',
      'Seguí así de auténtico: tu próxima gran noticia también pienso celebrarla apenas me entere.',
      'Que este día cualquiera se convierta en uno de esos recuerdos simpáticos que no esperabas.',
      'Gracias por estar incluso en los días grises; por eso mismo hoy te merecés un aplauso extra.',
      'Nos debemos una merienda sin apuro para ponernos al día como corresponde.',
      'Un saludo enorme hoy y otro guardado para todos los días comunes que todavía nos quedan por festejar.'
    ],
    extraCorto: ['Te dejo este brindis improvisado con todo cariño para hoy.']
  },

  // 2. Google Trends Rising +40%: feliz cumpleaños en coreano
  {
    slugPrefix: 'coreano',
    tituloPad: 'con traducción española',
    hub: {
      tipo: 'hub',
      slug: 'feliz-cumpleanos-en-coreano',
      destinatario: 'coreano',
      cabecera: 'feliz cumpleaños',
      modificador: 'en coreano con traducción',
      keyword: 'feliz cumpleaños en coreano',
      titulo: 'Feliz cumpleaños en coreano: 50 frases y pronunciación',
      h1: 'Feliz cumpleaños en coreano: 50 frases con Hangul y traducción',
      meta: '50 frases de feliz cumpleaños en coreano (생일 축하합니다 / 생일 축하해) con romanización, pronunciación y traducción natural al español.',
      emoji: '🇰🇷',
      lead: 'Decir feliz cumpleaños en coreano cambia según el grado de respeto: se usa 생일 축하해 (saeng-il chuk-ha-hae) con amigos o pareja, 생일 축하합니다 (saeng-il chuk-ha-ham-ni-da) en trato formal y 생신 축하드립니다 (saeng-sin chuk-ha-deu-rim-ni-da) para mayores.\n\nReunimos 50 dedicatorias reales en hangul acompañadas de romanización clara y traducción natural al español para saludar a alguien querido, escribir una tarjeta distinta o dedicar un mensaje inspirado en la cultura coreana.',
      grupo: 'especiales',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo escribir y pronunciar feliz cumpleaños en coreano según el trato',
      seoTexto: 'En coreano existen niveles de cortesía muy claros y elegir la fórmula adecuada demuestra cuidado. La expresión informal 생일 축하해 se reserva para amigos cercanos, hermanos menores o pareja; en cambio, 생일 축하합니다 o 생일 축하해요 resulta ideal para colegas, conocidos o publicaciones públicas.\n\nCuando saludás a padres, abuelos o profesores mayores se cambia la palabra 생일 (cumpleaños) por el honorífico 생신 en la fórmula 생신 축하드립니다. Usar esa forma correcta siempre causa una excelente impresión en hablantes nativos y estudiantes del idioma.\n\nLas 50 opciones de esta página incluyen el texto en hangul, una romanización legible para hispanohablantes y su equivalente natural en español, listas para copiar en mensajes de WhatsApp, cartas impresas o tarjetas personalizadas.'
    },
    cierresTitulo: [
      'informal para amigos muy cercanos', 'formal con respeto y elegancia', 'honorífico para padres o mayores', 'tierno para dedicar a tu pareja', 'sencillo en hangul y romanizado',
      'alegre para compartir en redes', 'corto para escribir en tarjeta', 'cálido para saludar a distancia', 'claro con guía de pronunciación', 'bonito para fans de la cultura',
      'respetuoso en entorno de trabajo', 'cómplice entre hermanos o primos', 'dulce para un primer aniversario', 'cordial para un compañero nuevo', 'directo para mensaje de mañana',
      'completo con deseo de salud', 'suave para despedir un gran año', 'sincero en tono amable coreano', 'preciso para copiar sin errores', 'musical para cantar antes del pastel',
      'fresco para celebrar a un joven', 'honroso para felicitar a tu abuelo', 'íntimo para dedicar esta noche', 'moderno para tu mejor amiga', 'sereno con deseo de buena suerte',
      'positivo para abrir otra etapa', 'delicado para una postal impresa', 'genial para sorprender al cumpleañero', 'clásico con cortesía tradicional', 'emotivo para una persona lejana',
      'sólido con gratitud por tu apoyo', 'lindo para acompañar flores frescas', 'juvenil para estados y fotos', 'especial en dos idiomas claros', 'tranquilo para celebrar sin apuro',
      'abierto para desear buen porvenir', 'amable con tono muy cuidadoso', 'firme para tu compañero de ruta', 'estilizado para nota manuscrita', 'genuino al festejar esta fecha',
      'radiante para iluminar su día', 'festivo para compartir con amigos', 'preciso para practicar tu coreano', 'ameno para arrancar una sonrisa', 'lleno de ánimo y salud buena',
      'claro para felicitar con cariño', 'tierno para tu persona favorita', 'atento para quien te ayudó mucho', 'sobrio para saludar con estilo', 'memorable en hangul y español'
    ],
    aperturas: [
      '생일 축하해 (saeng-il chuk-ha-hae): te deseo un día lleno de alegría y buenos momentos.',
      '생일 축하합니다 (saeng-il chuk-ha-ham-ni-da): le deseo una celebración serena y muy dichosa.',
      '생일 축하해요 (saeng-il chuk-ha-hae-yo): feliz día con mucho aprecio y respeto.',
      '생신 축하드립니다 (saeng-sin chuk-ha-deu-rim-ni-da): reciba mis mejores deseos con profundo respeto.',
      '진심으로 생일 축하해 (jin-sim-eu-ro saeng-il chuk-ha-hae): te felicito de corazón en esta fecha.',
      '행복한 하루 보내세요 (haeng-bok-han ha-ru bo-nae-se-yo): que pases un día realmente feliz.',
      '오늘 주인공은 너야, 생일 축하해 (o-neul ju-in-gong-eun neo-ya): hoy sos el protagonista, felicidades.',
      '건강하고 행복하세요 (geon-gang-ha-go haeng-bok-ha-se-yo): te deseo mucha salud y tranquilidad.',
      '늘 고마워, 생일 축하해 (neul go-ma-wo, saeng-il chuk-ha-hae): gracias siempre y feliz día.',
      '좋은 일만 가득하길 바라 (jo-eun il-man ga-deuk-ha-gil ba-ra): ojalá te rodeen puras cosas buenas.'
    ],
    escenas: [
      'En Corea es habitual comenzar el día comiendo sopa de algas (미역국) en señal de gratitud hacia quien dio la vida.',
      'Podés leer la pronunciación despacio marcando cada sílaba para regalar un saludo auténtico y fácil de decir.',
      'Esta fórmula funciona de maravilla escrita a mano en el sobre de un regalo o debajo de una foto compartida.',
      'Cuando enviás el saludo en hangul acompañado de la traducción, el detalle se vuelve aún más cercano y claro.',
      'Si tu destinatario estudia coreano o disfruta de dramas y música de Seúl, seguro se emociona al leerlo.',
      'La forma cortés terminada en -yo mantiene un tono cálido y educado perfecto para amistades recientes.',
      'En familia o frente a mayores, usar la variante honorífica muestra consideración real por la tradición.',
      'Acompañar la frase con una pequeña nota sobre un recuerdo juntos convierte el idioma en un puente de afecto.',
      'Podés usar la versión corta como pie de foto y sumar abajo el deseo en español para quienes no leen hangul.',
      'Celebrar con palabras aprendidas en otro idioma siempre multiplica la sorpresa de recibir un mensaje pensado.'
    ],
    rasgos: [
      'Tu energía tranquila y tu generosidad hacen que sea muy fácil quererte y desearte lo mejor.',
      'La constancia con la que perseguís tus metas inspira a quienes tenemos la suerte de acompañarte.',
      'Agradezco las charlas sinceras, el buen humor y la lealtad que demostrás en los momentos importantes.',
      'Siempre encontrás la forma de hacer sentir bienvenidos a los demás con un gesto sencillo.',
      'Tu curiosidad por aprender cosas nuevas y conocer otras culturas te abre puertas en cada etapa.',
      'Es un orgullo ver cómo crecés cada año sin perder la sencillez ni el cariño por los tuyos.',
      'Tu paciencia y tu escucha atenta son un refugio enorme para tu familia y tus amigos.',
      'Cada recuerdo compartido con vos conserva esa alegría limpia que vale la pena cuidar.',
      'Tu dedicación diaria en lo que hacés merece hoy un reconocimiento especial y descanso real.',
      'Saber que cuento con tu palabra clara y tu apoyo constante es motivo de alegría todo el año.'
    ],
    deseos: [
      '항상 건강해 (hang-sang geon-gang-hae): que te acompañe la buena salud en cada mes que empieza.',
      '꿈을 이루길 바라 (kku-meul i-ru-gil ba-ra): ojalá cumplas cada meta que te propongas este año.',
      '늘 웃음이 넘치는 한 해 되세요 (neul u-seu-mi neom-chi-neun han hae doe-se-yo): que tu año rebose de sonrisas.',
      '마음 편한 날들이 많기를 (ma-eum pyeon-han nal-deu-ri man-ki-reul): te deseo muchos días de paz.',
      '좋은 사람들과 즐거운 시간 보내 (jo-eun sa-ram-deul-gwa jeul-geo-un si-gan bo-nae): disfrutá con buena compañía.',
      '올해는 더 빛나길 (ol-hae-neun deo bit-na-gil): que este nuevo ciclo te traiga grandes alegrías.',
      '행운이 함께하길 (haeng-u-ni ham-kke-ha-gil): te mando mucha suerte para todos tus planes.',
      '맛있는 거 많이 먹어 (ma-sit-neun geo ma-ni meo-geo): comé todo lo rico que te guste hoy.',
      '늘 지금처럼 멋지게 (neul ji-geum-cheo-reom meot-ji-ge): seguí brillando exactamente como sos.',
      '올해도 잘 부탁해 (ol-hae-do jal bu-tak-hae): ojalá sigamos compartiendo lindos momentos este año.'
    ],
    posdatas: [
      '화이팅! (hwait-ing): ¡mucho ánimo para todo lo que viene!',
      '사랑해 (sa-rang-hae): te quiero mucho, guardado para tu día.',
      '보고 싶어 (bo-go si-peo): te extraño y espero verte pronto para brindar.',
      '고마워요 (go-ma-wo-yo): gracias de verdad por estar siempre.',
      '즐거운 생일 보내 (jeul-geo-un saeng-il bo-nae): que disfrutes mucho tu jornada.',
      '내년에도 축하해 줄게 (nae-nyeon-e-do chuk-ha-hae jul-ge): el año que viene vuelvo a saludarte.',
      '따뜻한 하루 되세요 (tta-tteut-han ha-ru doe-se-yo): te deseo un día cálido y tranquilo.',
      '행복해야 해 (haeng-bok-hae-ya hae): cuidate mucho y sé muy feliz.',
      '항상 응원해 (hang-sang eung-won-hae): contá siempre con mi apoyo desde acá.',
      '잘 지내자 (jal ji-nae-ja): sigamos creciendo y celebrando juntos.'
    ],
    extraCorto: ['Pronunciación y traducción pensadas para que lo compartas con naturalidad.']
  },

  // 3. Google Trends #1 BREAKOUT Rising Query (interest 12): vintage feliz cumpleaños prima
  {
    slugPrefix: 'vintage-prima',
    tituloPad: 'con aire clásico',
    hub: {
      tipo: 'hub',
      slug: 'vintage-feliz-cumpleanos-prima',
      destinatario: 'prima',
      cabecera: 'vintage feliz cumpleaños',
      modificador: 'para mi prima',
      keyword: 'vintage feliz cumpleaños prima',
      titulo: 'Vintage feliz cumpleaños prima: 50 mensajes clásicos',
      h1: 'Vintage feliz cumpleaños prima: 50 mensajes nostálgicos y elegantes',
      meta: '50 dedicatorias estilo vintage para mi prima en su cumpleaños: postales clásicas, recuerdos de infancia y prosa elegante para dedicar hoy.',
      emoji: '🕰️',
      lead: 'Una dedicatoria vintage para una prima evoca el encanto de las postales escritas con pluma, las fotos en sepia de los veranos en casa de los abuelos y el cariño pausado que no pasa de moda.\n\nReunimos 50 mensajes clásicos, nostálgicos y elegantes para sorprender a tu prima con palabras que suenan a papel algodón, historia familiar y ternura duradera, listas para copiar o descargar en tarjeta.',
      grupo: 'familia',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo escribir una tarjeta estilo vintage para tu prima con recuerdos reales',
      seoTexto: 'El estilo vintage funciona especialmente bien entre primas porque la relación suele estar tejida de fotografías viejas, sobremesas largas y costumbres heredadas de la familia. En lugar de frases apuradas o abreviaturas de chat, conviene usar un ritmo sereno, imágenes cotidianas de época y gratitud sincera.\n\nMencionar un detalle tangible —el álbum familiar, el perfume de la cocina de los abuelos, una canción antigua o las tardes de juego en el patio— convierte el mensaje en una verdadera postal de colección.\n\nPodés combinar cualquiera de estas 50 dedicatorias con una tipografía clásica en nuestro generador de tarjetas para descargar en PNG con aire retro y enviársela hoy mismo.'
    },
    cierresTitulo: [
      'como postal antigua de nuestra niñez', 'escrito en papel color marfil', 'al estilo clásico para mi prima', 'con perfume de álbum familiar', 'entre fotos viejas y risas claras',
      'como carta sellada con lacre', 'lleno de memoria de los abuelos', 'en letra cursiva para quererte', 'elegante como las tardes de antes', 'nostálgico por tantos veranos juntos',
      'guardado en el cofre de familia', 'con calma de sobremesa dominical', 'sereno como un disco de vinilo', 'bordado a mano para tu día', 'clásico para una prima inolvidable',
      'con tinta azul y recuerdo fiel', 'vintage para celebrar tu historia', 'tibio como mantel de domingo', 'atemporal para brindar a tu salud', 'dulce cual receta de la abuela',
      'enmarcado en sepia y buen cariño', 'delicado como encaje heredado', 'romántico en clave de familia', 'nostálgico con mirada hacia adelante', 'noble para honrar nuestra infancia',
      'lento y sentido como antes', 'poético sin perder la sencillez', 'fino como taza de porcelana', 'antiguo en forma y muy presente', 'entrañable por nuestra raíz común',
      'cálido al modo de las postales', 'firme como los retratos del salón', 'sobrio para una mujer admirable', 'tranquilo bajo la luz de tarde', 'sencillo como paseo por la plaza',
      'suave como carta que se guarda', 'digno de un sobre con estampilla', 'honesto desde el origen familiar', 'bello como reloj de bolsillo', 'pausado para leer sin prisa',
      'claro como recuerdo de patio', 'tierno cual cuento de vacaciones', 'elegante para tu nueva primavera', 'puro como promesa de infancia', 'querido con aire de otra época',
      'escrito con pluma y estima real', 'serio en afecto y rico en historia', 'lleno de gracia clásica para vos', 'distinguido para tu fecha querida', 'eterno como nuestro lazo familiar'
    ],
    aperturas: [
      'Si pudiera enviarte una postal impresa en papel marfil, con borde dorado y matasellos antiguo, llevaría exactamente estas palabras para vos, prima.',
      'Hay afectos que no siguen modas y se parecen a las fotos en sepia del aparador: cuanto más pasa el tiempo, más valiosos se vuelven.',
      'Con la calma de las cartas que antes se escribían con pluma y se guardaban atadas con cinta, vengo a celebrarte en este nuevo año.',
      'Prima querida, hoy merece un saludo pausado, al modo clásico de nuestras abuelas, donde cada deseo se decía mirándose a los ojos.',
      'Abro el álbum imaginario de nuestra familia para dedicarte unas líneas elegantes y nostálgicas en el día en que cumplís años.',
      'Al estilo de aquellas tarjetas perfumadas que se guardaban dentro de los libros, te mando un saludo lleno de historia y cariño sincero.',
      'No hay tecnología moderna que reemplace el encanto de unas palabras escritas despacio para celebrar a una prima tan especial como vos.',
      'Quise apartar un momento sereno para saludarte como se hacía antes: sin prisas, con letra cuidada y los mejores deseos de bienestar.',
      'A la manera de las dedicatorias clásicas que resisten los años en un cajón querido, hoy brindo por tu vida y por nuestro camino compartido.',
      'Entre el aroma del café recién colado y los recuerdos de otra época, te dedico esta tarjeta de aire vintage para celebrar tu fecha.'
    ],
    escenas: [
      'Todavía resuenan las tardes largas en la casa de la familia, los juegos improvisados en el patio y las meriendas sin reloj.',
      'Pienso en las fotografías algo gastadas por los años donde aparecemos sonriendo sin imaginar lo grande que sería este lazo.',
      'Cada vez que suena un bolero antiguo o aparece una receta de la abuela, recuerdo cuánto compartimos en nuestra infancia.',
      'En los domingos de sobremesa eterna y charlas de cocina fue naciendo esta complicidad que hoy celebramos con orgullo.',
      'Las vacaciones de antes no tenían prisa ni pantallas, pero nos dejaron un baúl repleto de historias que todavía nos hacen reír.',
      'Ojalá este cumpleaños te regale una mesa linda, música suave de fondo y tiempo tranquilo para disfrutar con los tuyos.',
      'Conservás el encanto de las cosas bien hechas: trato amable, mesa servida con cariño y conversación que siempre deja calma.',
      'Imagino esta dedicatoria apoyada junto a un florero pequeño en la mesa del comedor, como las postales que más se querían.',
      'Aunque los días actuales corran rápido, nuestra amistad de primas guarda el ritmo tranquilo de las visitas sin avisar.',
      'A veces basta releer una vieja anotación o mirar un retrato familiar para confirmar la suerte de haber crecido a tu lado.'
    ],
    rasgos: [
      'Llevás esa elegancia discreta que no depende de lujos, sino de la calidez con que tratás a cada persona.',
      'Tenés el don de conservar las tradiciones bonitas de la familia mientras construís tus propios sueños con firmeza.',
      'Tu risa clara y tu palabra prudente te convierten en la prima a la que siempre da gusto volver.',
      'A través de los años demostraste una lealtad silenciosa y una dulzura que no conoce fecha de vencimiento.',
      'En vos conviven la gracia clásica de nuestra gente de antes y la fuerza decidida de quien sabe lo que quiere.',
      'Cuidás los detalles pequeños —una llamada a tiempo, un recuerdo guardado— igual que se cuidaban las cartas valiosas.',
      'Tu compañía tiene la nobleza de lo duradero: tranquiliza, alegra y recuerda siempre de dónde venimos.',
      'Verte crecer y convertirte en una mujer tan íntegra llena de orgullo a quienes te queremos desde chica.',
      'Mantenés viva la memoria de los nuestros con gestos amables que unen a toda la generación.',
      'Sos ese vínculo de sangre que además se elige por gusto, con admiración sincera y respeto profundo.'
    ],
    deseos: [
      'Que este nuevo año te traiga buena salud, casa serena, tardes de té compartidas y sueños que maduren con calma.',
      'Deseo para vos meses de armonía, alegrías perdurables y motivos constantes para sonreír al mirar el calendario.',
      'Ojalá la vida te recompense con el mismo cariño elegante y generoso que siempre sembrás en quienes te rodean.',
      'Que nunca falten flores frescas sobre tu mesa, libros lindos en tu velador ni abrazos honestos en tu puerta.',
      'Te auguro un tiempo próspero, repleto de salud, viajes disfrutados sin apuro y recuerdos dignos de guardar.',
      'Que cada etapa que comience conserve la paz de las cosas sencillas y la emoción de los nuevos proyectos.',
      'Deseo que encuentres siempre buena compañía, noches descansadas y mucha claridad para seguir eligiendo tu camino.',
      'Ojalá celebres rodeada de afecto verdadero, con el corazón liviano y la certeza de ser profundamente querida.',
      'Que tus próximos meses tengan dulzura en su justa medida, firmeza en tus metas y abundancia de bienestar.',
      'Te deseo una larga vida llena de historias bonitas para seguir sumando al álbum que compartimos.'
    ],
    posdatas: [
      'Guardá esta postal imaginaria entre tus cosas queridas: lleva mi cariño más leal para vos, prima.',
      'Cuando nos veamos pronto, prometo brindar con una buena taza de café por todos tus años felices.',
      'Un abrazo clásico, largo y sin apuro, de tu prima que nunca olvida todo lo vivido juntas.',
      'Que la magia atemporal de esta fecha te acompañe con gracia durante todo el año que empieza.',
      'Con toda la estima de siempre, celebro hoy la fortuna de compartir apellido, historia y amistad.',
      'Si esta noche pedís un deseo frente a la torta, ojalá el primero te alcance con dulzura y paz.',
      'Salud por vos, prima querida, por los años que ya guardamos y por los hermosos que aún vendrán.',
      'Siempre vas a tener un lugar preferente en mi memoria y en las historias mejores de la familia.',
      'Que este mensaje de aire antiguo te abrace con la fuerza intacta del cariño de hoy.',
      'Te mando un ramo de buenos augurios y la alegría intacta de seguir celebrándonos año tras año.'
    ],
    extraCorto: ['Escrito con aire clásico para una prima que deja huella en la familia.']
  },

  // 4. Google Trends Rising +40%: cumpleaños feliz para adultos
  {
    slugPrefix: 'adultos',
    tituloPad: 'para una nueva etapa',
    hub: {
      tipo: 'hub',
      slug: 'cumpleanos-feliz-para-adultos',
      destinatario: 'adulto',
      cabecera: 'cumpleaños feliz',
      modificador: 'para adultos',
      keyword: 'cumpleaños feliz para adultos',
      titulo: 'Cumpleaños feliz para adultos: 50 mensajes elegantes',
      h1: 'Cumpleaños feliz para adultos: 50 frases maduras y elegantes',
      meta: '50 mensajes de cumpleaños feliz para adultos: dedicatorias maduras, elegantes y cálidas sin tono infantil, listas para tarjetas y WhatsApp.',
      emoji: '🥂',
      lead: 'Felicitar a un adulto requiere palabras a la altura de su experiencia: sin rimas infantiles ni exageraciones, con reconocimiento real al camino recorrido, la buena salud y los proyectos que todavía entusiasman.\n\nEsta colección ofrece 50 textos sobrios, afectuosos y elegantes para hombres y mujeres de cualquier edad adulta, tanto para vínculos familiares y amistades largas como para entornos formales.',
      grupo: 'edades',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo felicitar a un adulto con elegancia y sin sonar genérico ni infantil',
      seoTexto: 'En la etapa adulta un cumpleaños suele venir acompañado de responsabilidades laborales, familia y balance personal. Por eso funcionan mejor las dedicatorias que celebran la serenidad alcanzada, la constancia y el derecho a disfrutar de un buen descanso sin recurrir a bromas gastadas sobre la edad.\n\nSi el trato es cercano podés añadir un recuerdo compartido de este último año; si es cordial o profesional, un deseo claro de bienestar, equilibrio y éxitos resulta impecable.\n\nCada mensaje de este repertorio se puede copiar en un clic o convertir en postal limpia para imprimir o enviar por WhatsApp manteniendo siempre un tono cuidado y respetuoso.'
    },
    cierresTitulo: [
      'elegante para celebrar tu experiencia', 'sobrio con deseos de buena salud', 'maduro para brindar por lo vivido', 'cálido por la etapa que estrenás', 'sin excesos pero lleno de respeto',
      'sereno para una mente clara', 'honesto por tu trayectoria firme', 'digno para tu nueva década', 'tranquilo en honor a tus logros', 'claro al desear equilibrio real',
      'respetuoso para celebrar tu edad', 'justo por la calma que transmitís', 'profundo al valorar tu criterio', 'amable para tu jornada de descanso', 'distinguido en tono bien adulto',
      'sólido como tu palabra diaria', 'lucido para celebrar tu presente', 'equilibrado con ganas de seguir', 'franco hacia alguien muy capaz', 'pleno para brindar sin apuro',
      'noble por tu recorrido construido', 'cordial con aprecio verdadero', 'atento para desearte bienestar', 'templado por la experiencia ganada', 'preciso para una postal sobria',
      'lleno de paz para este nuevo ciclo', 'sencillo pero con mucho peso', 'sensato al mirar el año nuevo', 'agradecido por tu buen consejo', 'generoso para tu mesa de hoy',
      'firme al celebrar tu madurez', 'luminoso para tus metas próximas', 'natural sin bromas sobre los años', 'certero para brindar con calma', 'auténtico para tu círculo querido',
      'respetable por cada paso dado', 'práctico con deseos de disfrute', 'cercano en tono bien medido', 'limpio para enviar por tarjeta', 'memorable por tu buen ejemplo',
      'calmo para bajar un cambio hoy', 'optimista sin perder la sensatez', 'elegido para gente con oficio', 'cordial junto a buena compañía', 'justo al celebrar tu carácter',
      'seguro para el año que empieza', 'estimado por quienes te tratan', 'franco con alegría bien puesta', 'valioso como una larga charla', 'completo para disfrutar tu día'
    ],
    aperturas: [
      'Cumplir años en la etapa adulta tiene un valor distinto: ya sabés qué merece tu energía y qué vale la pena celebrar en voz alta.',
      'Te mando una felicitación sobria y muy sincera, con el respeto que merece tu historia y la alegría de verte bien.',
      'Hoy celebro no solo una fecha en el calendario, sino la madurez tranquila con la que venís construyendo tu vida.',
      'En lugar de repetir frases apuradas, quiero desearte un año adulto de verdad: buena salud, mente clara y tiempo de calidad.',
      'Brindo hoy por tu experiencia, por las decisiones acertadas que fuiste tomando y por la serenidad que aporta tu presencia.',
      'Que esta celebración te encuentre cómodo con tu presente, orgulloso de tu recorrido y entusiasmado con lo que elegís ahora.',
      'Hay edades que no piden ruido excesivo, sino buena mesa, gente sincera y palabras dichas con honestidad.',
      'Te saludo con enorme estima deseándote una jornada libre de urgencias y repleta de momentos realmente disfrutables.',
      'A estas alturas ya queda claro que el mejor regalo es la paz mental, la buena salud y el afecto de quienes suman.',
      'Recibí hoy un deseo franco de bienestar: que el trabajo rinda, los afectos acompañen y no falte descanso merecido.'
    ],
    escenas: [
      'Ojalá puedas apartar un rato sin mirar el reloj ni el correo para brindar con tranquilidad por este ciclo que empieza.',
      'Disfrutá de una buena cena, una charla larga con personas queridas y la satisfacción de haber llegado tan lejos.',
      'La verdadera elegancia de esta etapa está en elegir con calma dónde poner el tiempo y con quién compartir la mesa.',
      'Un año más en la vida adulta se agradece mejor bajando el ritmo por unas horas y celebrando lo ya conquistado.',
      'Que hoy el teléfono suene solo para traer voces queridas y palabras honestas que te dejen una buena sensación.',
      'Entre obligaciones cotidianas, tu cumpleaños es la pausa obligatoria para reconocerte todo el esfuerzo que sostenés.',
      'Nada supera a un brindis sencillo rodeado de gente con la que podés hablar sin poses ni formalidades vacías.',
      'Ojalá este día te regale un almuerzo o una sobremesa memorable, de esas que recargan el ánimo para varios meses.',
      'Tu trayectoria demuestra que la constancia da frutos reales, y hoy corresponde celebrar esa cosecha con alegría.',
      'Tomate la libertad de pedir lo que te gusta, descansar a tu modo y disfrutar sin intentar complacer a todo el mundo.'
    ],
    rasgos: [
      'Tu criterio sereno y tu forma de resolver problemas sin armar escándalo generan confianza inmediata.',
      'Quienes te conocen valoran tu palabra cumplida, tu sentido común y esa calidez discreta que nunca falla.',
      'Llevás los años con inteligencia y buen gusto, sumando perspectiva sin perder la capacidad de sorprenderte.',
      'Tu equilibrio entre firmeza y amabilidad es un ejemplo muy valioso tanto en casa como en el trabajo.',
      'Se nota que sabés escuchar antes de opinar y que elegís tus batallas con verdadera madurez.',
      'Con el tiempo ganaste esa seguridad tranquila que permite disfrutar más y preocuparse mucho menos por lo accesorio.',
      'Tu trato respetuoso deja una impresión grata en cualquiera que comparte un proyecto o una conversación contigo.',
      'Aprecio la lucidez con que encarás las etapas nuevas y la generosidad para acompañar a quienes recién empiezan.',
      'Mantenés intactas la curiosidad y el buen humor, dos virtudes que vuelven mucho más grato el paso de los años.',
      'Tu constancia silenciosa es de esas cualidades raras que se admiran más cuanto más cerca se te conoce.'
    ],
    deseos: [
      'Te deseo buena salud, estabilidad económica, proyectos que te ilusionen y tardes despejadas junto a los tuyos.',
      'Que los próximos meses traigan decisiones claras, viajes disfrutados con tiempo y noches de descanso reparador.',
      'Ojalá este nuevo año equilibre tus metas profesionales con el disfrute real de tu vida personal.',
      'Te auguro un ciclo sereno, rodeado de gente confiable y con resultados acordes a todo el trabajo que invertís.',
      'Que no te falten fuerzas, buenos amigos para brindar ni entusiasmo para aprender algo nuevo cuando te den ganas.',
      'Deseo que encuentres calma frente a los imprevistos y abundancia de motivos para agradecer cada semana.',
      'Ojalá mantengas siempre esa claridad de rumbo y el bienestar suficiente para aprovechar cada oportunidad linda.',
      'Que tu año venga acompañado de noticias favorables, charlas inteligentes y momentos simples que te hagan bien.',
      'Te deseo prosperidad sostenida, vínculos honestos y el placer de vivir cada mes con menos prisa y más disfrute.',
      'Que celebres mucho más de lo que imaginás y que cada paso nuevo te acerque a la tranquilidad que merecés.'
    ],
    posdatas: [
      'Recibí un saludo cordial y un brindis muy sincero por tu bienestar en este nuevo año.',
      'Que sea un día excelente, disfrutado exactamente a tu manera y con buena compañía.',
      'Un abrazo respetuoso y mis mejores deseos para todo lo que emprendas de ahora en adelante.',
      'Salud por tu historia, por tu presente firme y por los buenos años que todavía quedan por delante.',
      'Gracias por tu buen ejemplo y por la calidad humana que demostrás en cada trato.',
      'Cuando quieras coincidimos para brindar en persona sin mirar la hora.',
      'Con aprecio genuino, te deseo que este sea uno de tus años más plenos y serenos.',
      'Celebrá en grande o en pequeño, pero celebrá sabiendo cuánto se te respeta y quiere.',
      'Que la buena salud y la calma sean tus compañeras fieles en los doce meses que comienzan.',
      'Un brindis clásico por vos y por cada meta que decidas seguir construyendo.'
    ],
    extraCorto: ['Dedicado con respeto y elegancia para celebrar tu etapa adulta.']
  },

  // 5. Google Trends Rising +40%: feliz cumpleaños meme
  {
    slugPrefix: 'memes',
    tituloPad: 'con humor viral',
    hub: {
      tipo: 'hub',
      slug: 'frases-de-cumpleanos-para-memes',
      destinatario: 'meme',
      cabecera: 'feliz cumpleaños',
      modificador: 'para memes y stickers',
      keyword: 'frases de cumpleaños para memes',
      titulo: 'Feliz cumpleaños meme: 50 frases graciosas y virales',
      h1: 'Frases de cumpleaños para memes y stickers: 50 ideas virales',
      meta: '50 frases ingeniosas para acompañar memes y stickers de feliz cumpleaños en WhatsApp, Instagram y grupos de amigos sin ofender a nadie.',
      emoji: '😂',
      lead: 'Cuando querés saludar en el grupo de WhatsApp con un buen meme o un sticker gracioso, el texto que lo acompaña hace la mitad del chiste. Una línea corta y oportuna levanta la risa sin pasarse de confianza.\n\nReunimos 50 frases breves y cómplices especialmente pensadas para pies de meme, tarjetas divertidas y ediciones caseras sobre el paso del tiempo, la torta, los lunes y las amistades de años.',
      grupo: 'tono',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo elegir frases para memes de cumpleaños sin incomodar al homenajeado',
      seoTexto: 'El humor de meme funciona gracias a la complicidad compartida y al remate breve. Antes de reenviar una broma sobre los años, conviene evaluar si esa persona se ríe de sí misma y si el chiste se publica en un grupo íntimo o en una red abierta.\n\nLos temas más seguros y celebrados giran alrededor de la comida gratis, la pereza de madrugar, la cantidad de velas en modo broma, la promesa eterna de juntarse pronto y los regalos pendientes con cariño.\n\nCopiá cualquiera de estas 50 frases para acompañar tu imagen o pegala directo en nuestra herramienta de tarjetas para armar un saludo divertido y listo para compartir.'
    },
    cierresTitulo: [
      'para el sticker del grupo oficial', 'sobre las velas fuera de control', 'pensado para meme de la torta', 'con factura de cena pendiente', 'en modo humor sin piedad leve',
      'listo para viralizar en el chat', 'de tu amigo que no trajo regalo', 'sobre dormir temprano a esta edad', 'con chiste clásico de la espalda', 'ideal para edición de foto vieja',
      'para reírnos antes del brindis', 'con descuento oficial de cumpleaños', 'en honor a tu juventud reciclada', 'cuando ya pesan las madrugadas', 'para mandar junto al gato bailando',
      'con aviso serio sobre la factura', 'sobre el café que te mantiene vivo', 'para postear en el grupo familiar', 'con broma sobre el regalo imaginario', 'perfecto para sticker con brillitos',
      'sobre subir la música a tu ritmo', 'para festejar sin romper la rodilla', 'con excusa para repetir porción', 'al estilo meme de gato serio', 'para celebrar que llegaste entero',
      'sobre tu edad en versión secreta', 'con guiño a tus audios largos', 'para quien pide regalo en efectivo', 'con alerta por exceso de tortas', 'sobre sobrevivir otro año entero',
      'para acompañar foto de hace diez', 'con broma suave sobre tus siestas', 'listo para estado de madrugada', 'con permiso oficial para no cocinar', 'sobre el wi-fi y los años juntos',
      'para el héroe del grupo de chat', 'con chiste corto de oficina hoy', 'sobre tus planes que empiezan lunes', 'para celebrar con humor bien fino', 'con mención a la dieta suspendida',
      'para mandar apenas pasen las doce', 'sobre coleccionar tazas y recuerdos', 'con remate rápido para WhatsApp', 'en tono picante pero bien querido', 'sobre los años que no se cuentan',
      'para compartir con tu mejor socio', 'con ironía limpia y mucho afecto', 'sobre la fiesta que cierra temprano', 'para robar risas en diez segundos', 'listo para pegar en tu meme hoy'
    ],
    aperturas: [
      'No te asustes por la cantidad de velas: técnicamente se considera fogata de ambiente y le da un toque rústico a la torta.',
      'Oficialmente empezás otro año en el que te emocionás más por estrenar una buena almohada que por salir un viernes.',
      'Iba a mandarte un regalo carísimo, pero después me acordé de que mi amistad impecable ya cubre la cuota anual completa.',
      'A partir de hoy el cuerpo empieza a pedir actualización de software, pero la actitud joven sigue funcionando con bastante dignidad.',
      'Te aviso con tiempo: en el grupo votamos por unanimidad que los años de este cumpleaños no cuentan para el cálculo final.',
      'Acordate de la regla de oro de hoy: las calorías de la torta, las picadas y el brindis no se registran hasta mañana.',
      'Si alguien pregunta tu edad hoy, respondé simplemente que sos modelo clásico con excelente mantenimiento y algunos chistes repetidos.',
      'Mandar este saludo a tiempo ya cuenta como gesto heroico; si querés que también lleve la servilleta, hay que negociar.',
      'Qué suerte tener una amistad donde podemos reírnos de las canas, las rodillas y los horarios sin necesidad de pedir disculpas.',
      'Dicen que la experiencia llega con los años, así que hoy oficialmente ya calificás para dar consejos que nadie te pidió.'
    ],
    escenas: [
      'Pegá esta frase debajo del meme de un gato mirando la torta o de tu foto más graciosa de hace cinco años.',
      'Esta broma rinde el doble en el grupo de amigos justo cuando alguien pregunta a qué hora empieza el festejo.',
      'Funciona impecable si la acompañás con un sticker exagerado de aplausos y confeti a las ocho de la mañana.',
      'Antes de que el tío mande una imagen brillante con rosas doradas, adelantate vos con humor fresco de verdad.',
      'La parte favorita del cumpleañero siempre es confirmar que no tiene que lavar ni un solo plato después del postre.',
      'Hoy tenés licencia oficial para contestar los mensajes largos con un emoji y dejar los pendientes para el próximo lunes.',
      'Guardá la foto del festejo porque el año que viene vamos a usarla obligatoriamente para hacer el próximo meme.',
      'Aunque prometas volver temprano a casa, todos sabemos que la sobremesa con chismes buenos siempre se estira una hora.',
      'Si la dieta arrancaba mañana, tranquila o tranquilo: la torta de cumpleaños viene con prórroga automática aprobada.',
      'El verdadero premio de cumplir años hoy es descubrir quién se acuerda sin que la red social lo avise primero.'
    ],
    rasgos: [
      'Lo mejor de vos es que te reís antes que nadie y convertís cualquier anécdota torpe en el cuento de la semana.',
      'Con tu talento para mandar memes justos en el momento menos serio, este saludo no podía ponerse demasiado solemne.',
      'Admiro que mantengas ese humor filoso y cariñoso que nos salva cada vez que el mes viene pesado.',
      'Entre tus audios eternos y tus ideas geniales, nunca falta material para felicitarte con sonrisa asegurada.',
      'Sos la única persona capaz de llegar tarde con excusa brillante y aun así caerle bien a toda la mesa.',
      'Gracias por bancar las bromas pesadas de este grupo y devolverlas siempre con mejor puntería.',
      'Tu personalidad hace que cualquier plan improvisado termine mucho mejor que una fiesta con horario estricto.',
      'Incluso cuando decís que estás cansado, aparecés un rato y levantás el ánimo de todos los que están ahí.',
      'El chiste funciona justamente porque detrás de la risa hay años de confianza verdadera y cariño sólido.',
      'Nunca perdés la chispa para reírte de los pequeños dramas diarios y recordarnos que no todo es tan grave.'
    ],
    deseos: [
      'Fuera de broma, te deseo mucha salud, buen descanso, sueldo puntual y motivos reales para reírte toda la semana.',
      'Ojalá este año te traiga menos filas, menos correos de último minuto y más tardes libres de buena comida.',
      'Que te toquen regalos útiles de verdad, café siempre caliente y suerte grande en cada plan que arranques.',
      'Te deseo energía de sobra para tus proyectos, rodillas cooperadoras y amigos que sí confirmen cuando organizan algo.',
      'Ojalá cada mes tenga al menos una noticia linda de esas que se festejan sin mirar el presupuesto.',
      'Que no te falten risas sinceras, buena señal de internet ni excusas perfectas para pedir tu comida favorita.',
      'Te auguro un año sin dramas innecesarios, con viajes lindos y la tranquilidad de seguir rodeado de buena gente.',
      'Ojalá sigas cumpliendo años igual de auténtico, con salud buena y el mismo repertorio ganador de anécdotas.',
      'Que esta noche salga espectacular, el pastel esté riquísimo y mañana puedas despertarte sin alarma temprano.',
      'Te deseo fortuna, calma y muchos planes divertidos que después terminen en stickers legendarios del grupo.'
    ],
    posdatas: [
      'Cuando te llegue el regalo simbólico, avisame si necesitás el recibo emocional de mi cariño.',
      'Ahora sí: sonreí para la foto del meme y prometemos no publicarla antes de cenar.',
      'Mandame dirección de la torta que los deseos buenos ya llegaron por adelantado.',
      'Un abrazo enorme con cero ironía y el chiste guardado listo para el próximo año.',
      'Si te reíste dos segundos leyendo esto, mi misión de cumpleaños ya quedó cumplida.',
      'Brindo desde acá con lo que tenga en la mano por vos y por nuestras próximas macanas.',
      'Te quiero mucho aunque no siempre alcance a escribirte un discurso de gala.',
      'Confirmame por acá si reservamos mesa para seguir el chiste en persona este finde.',
      'Disfrutá el día a pleno y no le hagas caso a nadie que cuente velas.',
      'Prometo compensar la broma con una porción generosa de buen humor todo el año.'
    ],
    extraCorto: ['Ideal para pegar debajo de tu meme o sticker favorito de WhatsApp.']
  },

  // 6. Google Trends: meaning (+70%), cómo se escribe (+50%), in english (+40%), a mi en ingles (+30%)
  {
    slugPrefix: 'escribir-ingles',
    tituloPad: 'y su significado',
    hub: {
      tipo: 'hub',
      slug: 'como-se-escribe-feliz-cumpleanos-en-ingles',
      destinatario: 'inglés',
      cabecera: 'cómo se escribe feliz cumpleaños',
      modificador: 'en inglés y significado',
      keyword: 'cómo se escribe feliz cumpleaños en inglés',
      titulo: 'Cómo se escribe feliz cumpleaños en inglés (50 frases)',
      h1: 'Cómo se escribe feliz cumpleaños en inglés y significado: 50 ejemplos',
      meta: 'Aprende cómo se escribe feliz cumpleaños y feliz cumpleaños a mí en inglés (Happy birthday to me), su significado, ortografía y 50 ejemplos.',
      emoji: '🔤',
      lead: 'Muchas personas buscan cómo se escribe feliz cumpleaños con tilde correcta en español, cuál es su significado en inglés (Happy birthday) y cómo redactar feliz cumpleaños a mí (Happy birthday to me) sin errores.\n\nEsta guía práctica reúne 50 frases listas para usar con versión en inglés, traducción natural al español y notas rápidas de ortografía para publicaciones, tarjetas y biografías bilingües.',
      grupo: 'especiales',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Ortografía, significado y traducción correcta de feliz cumpleaños en inglés',
      seoTexto: 'En español siempre lleva tilde en la letra á de la palabra aguda cumpleaños (nunca cumpleanos ni cumple años junto al sustantivo). Al traducirlo al inglés la fórmula universal es Happy birthday, y para saludarte a vos mismo se escribe Happy birthday to me, que equivale literalmente a feliz cumpleaños a mí.\n\nEn contextos formales o laborales se prefiere Wishing you a wonderful birthday, mientras que entre amigos funcionan expresiones naturales como Happy b-day, Have a blast o Cheers to another great year.\n\nA diferencia de un listado genérico, estas 50 fichas te muestran la frase exacta en inglés, cómo se usa y su sentido real en español para escribir con total seguridad en redes, cartas o correos internacionales.'
    },
    cierresTitulo: [
      'para ti en versión bilingüe', 'para mí con ortografía exacta', 'formal para correo o trabajo', 'corto para pies de foto', 'clásico con su traducción real',
      'natural para amigos cercanos', 'cálido para saludar a tu pareja', 'sencillo para practicar inglés', 'directo para tarjeta internacional', 'bonito para tu propia publicación',
      'alegre con expresión idiomática', 'elegante para clientes o jefes', 'claro explicando cada palabra', 'común para usar en Instagram', 'tierno para un amigo lejos',
      'preciso para evitar faltas comunes', 'cordial en trato bien profesional', 'fresco para estado de WhatsApp', 'cotidiano para enviar por chat', 'útil para alumnos de idiomas',
      'moderno con matiz de celebración', 'sincero en inglés y español', 'ligero para felicitar rápido', 'respetuoso para un profesor nuevo', 'completo para brindar a distancia',
      'creativo sin caer en literalismo', 'limpio para imprimir en postal', 'positivo al abrir un año nuevo', 'ameno para compartir con colegas', 'fácil de recordar y pronunciar',
      'genuino para dedicar a tu familia', 'sobrio para saludos formales', 'juvenil para fotos con amigos', 'fino con vocabulario muy natural', 'sereno para desear buena salud',
      'oportuno si escribís un poco tarde', 'brillante para tu propio aniversario', 'amable al agradecer una amistad', 'cercano para saludar a tu hermana', 'dulce para tu persona favorita',
      'práctico para revisar la tilde', 'firme para desear grandes logros', 'sutil para nota en inglés formal', 'vivo para estrenar una década', 'seguro para publicaciones públicas',
      'claro sobre el sentido exacto', 'clásico al estilo de una postal', 'conciso para mensaje de mañana', 'expresivo para fotos de viaje', 'natural como hablante nativo'
    ],
    aperturas: [
      'En inglés se escribe "Happy birthday" y significa literalmente "feliz día de nacimiento". Usá la tilde siempre en español: "cumpleaños".',
      'Si buscás decir "feliz cumpleaños a mí", la forma exacta es "Happy birthday to me". Resulta ideal para tu propia foto o balance anual.',
      'La fórmula "Wishing you a wonderful birthday" transmite un deseo formal y amable, perfecta para correos, jefes o contactos internacionales.',
      'Para un tono más cercano funciona "Happy birthday! Hope you have a great one", que equivale a desear un día estupendo con soltura.',
      'Al escribir "Cheers to another year around the sun" brindás de forma simpática por otro año vivido con buenos aprendizajes.',
      'La abreviatura informal "Happy b-day!" se usa solo entre amigos, en mensajes rápidos o historias relajadas de redes sociales.',
      'Con "May all your wishes come true today" deseás de manera elegante que se cumplan todos sus planes y anhelos.',
      'Si llegás un poco tarde al saludo, la expresión correcta es "Happy belated birthday!", es decir, feliz cumpleaños atrasado.',
      'Para dedicar a tu pareja suena muy natural "Happy birthday to my favorite person", mucho más cálido que un saludo seco.',
      'La frase "Here is to health, joy, and new adventures" resume un brindis limpio por salud, alegría y buenas experiencias.'
    ],
    escenas: [
      'Recordá que en inglés los meses y días se escriben con mayúscula inicial, pero la palabra "birthday" va siempre en minúscula en mitad de la frase.',
      'En español nunca se omite la eñe en "cumpleaños" ni la tilde en la segunda sílaba cuando la dejás en una tarjeta o publicación.',
      'Cuando escribís "Happy birthday to me" en una foto propia, podés añadir una línea breve en español para agradecer el año vivido.',
      'Si saludás por correo electrónico en el trabajo, evitá signos de exclamación dobles y mantené un cierre cordial con tu nombre.',
      'Muchas traducciones automáticas suenan rígidas; leer el sentido en español te ayuda a elegir la expresión que de verdad encaja.',
      'Esta construcción se utiliza igual en Estados Unidos, Reino Unido y Canadá, tanto para mensajes escritos como hablados.',
      'Al redactar una tarjeta internacional, combinar una frase breve en inglés con una nota sentida en español logra un equilibrio muy cercano.',
      'Es habitual escuchar también "Have a blast today!", una forma informal y simpática de desear que la pases genial.',
      'En publicaciones de Instagram resulta muy limpio dejar la frase corta arriba y explicar abajo un recuerdo especial en tu idioma.',
      'Verificar ortografía y contexto te ahorra errores clásicos como escribir "happy birtday" o mezclar mayúsculas innecesarias.'
    ],
    rasgos: [
      'Escribir bien el saludo demuestra atención real hacia quien lo recibe y vuelve el mensaje más agradable de leer.',
      'Elegir el registro correcto —formal, cercano o auto-celebratorio— evita malentendidos culturales al cruzar idiomas.',
      'Los deseos breves y sinceros siempre comunican mejor que los párrafos sobrecargados llenos de palabras complicadas.',
      'Una expresión bien cuidada funciona igual de bien en un chat rápido que impresa sobre una postal con sobre.',
      'Cuando compartís tus propias palabras en dos idiomas, dejás un recuerdo claro y comprensible para todos tus contactos.',
      'El respeto por los detalles gramaticales eleva incluso un saludo cotidiano de tres palabras.',
      'Practicar fórmulas reales de felicitación te ayuda a ganar soltura cuando te toca saludar a amigos de otros países.',
      'Un tono amable y natural conecta mucho más rápido que copiar textos genéricos sin sentido propio.',
      'El buen gusto se nota cuando un mensaje suena auténtico al leerlo en voz alta tanto en inglés como en español.',
      'Dominar estas variantes básicas te deja listo para responder con seguridad en redes, familia o trabajo.'
    ],
    deseos: [
      'Sumá al final "Enjoy your special day" si querés cerrar con un deseo cálido de que disfrute cada rato de hoy.',
      'Podés añadir "Sending you warm wishes from afar" cuando esa persona vive lejos o en otra zona horaria.',
      'Para un amigo fiel encaja muy bien "Grateful for your friendship every day" junto al saludo principal.',
      'Si celebrás un logro propio, agregá "Proud of how far I have come" para darle un cierre honesto y sereno.',
      'En tarjetas elegantes funciona perfecto "Wishing you peace, good health, and happiness all year long".',
      'Cuando hablás de futuros proyectos queda genial "Best of luck in this exciting new chapter".',
      'Para tu familia cercana siempre emociona leer "Thank you for always being by my side".',
      'Si buscás un cierre optimista y directo, probá con "Here is to your best year yet".',
      'En contextos laborales resulta impecable cerrar con "All the best for the year ahead".',
      'Para un saludo divertido entre jóvenes, cerrá con "Eat extra cake today, you earned it".'
    ],
    posdatas: [
      'Consejo rápido: leé la frase una vez en voz alta para revisar la ortografía de "birthday" y "cumpleaños" antes de publicar.',
      'Esta combinación sirve igual para pie de foto, tarjeta descargable o mensaje directo en WhatsApp.',
      'Recordá que "to me" significa "a mí" y "to you" significa "a ti o a vos": no los confundas en el título.',
      'Guardá esta variante bilingüe para reutilizarla con seguridad cuando saludes a contactos de habla inglesa.',
      'Si agregás el nombre de quien cumple años al inicio, la dedicatoria gana cercanía al instante.',
      'Podés acompañar la versión en inglés con un emoji discreto para mantener la lectura limpia y clara.',
      'Verificar la tilde en "feliz cumpleaños" y en "a mí" mejora muchísimo la presentación en redes.',
      'Tanto "Many happy returns" (británico) como "Happy birthday" son formas correctas y respetuosas.',
      'Personalizá el cierre con una fecha o lugar especial para que no suene a plantilla automática.',
      'Usá esta frase como punto de partida y ajustala al nivel de confianza que compartís.'
    ],
    extraCorto: ['Incluye ortografía correcta, significado y uso natural en ambos idiomas.']
  },

  // 7. Google Trends: Las Mañanitas con Banda (+850%), canción de cumpleaños (+60%), Mariachi (+10%), las mañanitas (+40%)
  //    STRICTLY original dedications — NO copyrighted lyrics reproduced!
  {
    slugPrefix: 'mananitas-mariachi',
    tituloPad: 'para tu serenata',
    hub: {
      tipo: 'hub',
      slug: 'dedicatorias-con-mariachi-y-las-mananitas',
      destinatario: 'serenata',
      cabecera: 'dedicatorias de cumpleaños',
      modificador: 'con mariachi y mañanitas',
      keyword: 'dedicatorias con mariachi y las mañanitas',
      titulo: 'Las Mañanitas y mariachi: 50 dedicatorias originales',
      h1: 'Dedicatorias con mariachi y Las Mañanitas: 50 saludos musicales',
      meta: '50 dedicatorias originales inspiradas en Las Mañanitas, mariachi y serenatas con banda para acompañar videos y saludos de cumpleaños.',
      emoji: '🎺',
      lead: 'Despertar a alguien con música —ya sea un video de mariachi, banda o una serenata casera al estilo de Las Mañanitas— es una de las tradiciones más queridas en todo el mundo hispanohablante.\n\nReunimos 50 mensajes 100% originales para acompañar tu canción, nota de voz o video musical sin depender de letras repetidas, pensados para emocionar desde bien temprano por WhatsApp o en persona.',
      grupo: 'especiales',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo acompañar un video de Las Mañanitas o mariachi con palabras propias',
      seoTexto: 'Enviar un video musical o una versión de banda de Las Mañanitas es un gesto alegre, pero suele sentirse impersonal cuando llega solo el enlace sin ninguna palabra escrita. Dos o tres líneas dedicadas a quien lo recibe transforman la canción en un regalo real.\n\nLa tradición de la serenata matutina nació para anunciar el día con luz, gratitud y compañía familiar. Hoy se adapta fácilmente enviando el audio antes del desayuno, organizando una videollamada con trompetas o escribiendo un pie de video dedicado.\n\nTodas las dedicatorias de esta colección son redacción original inspirada en el clima festivo de la serenata, el mariachi y la banda —sin reproducir letras con derechos de autor— para que puedas copiarlas libremente.'
    },
    cierresTitulo: [
      'para abrir tu mañana con música', 'al ritmo alegre de una serenata', 'con trompetas para celebrar tu vida', 'para acompañar tu video de banda', 'escrito antes del primer café',
      'como despertar musical de familia', 'para enviar junto al mariachi', 'lleno de voz y buen ánimo', 'con sabor a fiesta de mañana', 'inspirado en nuestra tradición querida',
      'para cantar lejos pero bien juntos', 'con acordes cálidos para tu día', 'pensado para tu saludo matutino', 'vibrante como entrada de trompeta', 'alegre desde el amanecer de hoy',
      'con aire festivo de serenata', 'para dedicar junto a tu canción', 'con guitarra fiel y mucho cariño', 'tierno para despertar con sonrisa', 'festivo al son de las palmas',
      'para acompañar una llamada sorpresa', 'con música alegre hasta tu puerta', 'de mañana clara para quererte', 'sentido como canción en vivo', 'vivo para estrenar un año bueno',
      'para mandar con tu video favorito', 'lleno de ritmo y buena compañía', 'clásico con espíritu de plaza', 'con nota de guitarra y afecto', 'para celebrar al pie de tu ventana',
      'enérgico para levantar toda la casa', 'cálido como coro de la familia', 'sincero antes de encender las velas', 'con brindis temprano y música viva', 'emotivo al escuchar esos acordes',
      'para compartir en grupo con alegría', 'noble como serenata bien cantada', 'fresco al salir el sol de hoy', 'lleno de ganas de abrazarte pronto', 'firme al desear salud y canciones',
      'para enviar con audio de verdad', 'alegre en cada compás de fiesta', 'con eco de violines y recuerdos', 'sencillo junto a tu tema preferido', 'memorable para iniciar el festejo',
      'dedicado con ritmo de celebración', 'para que hoy no falten palmas', 'cercano aunque estemos en otra ciudad', 'luminoso al empezar tu jornada', 'original para tu saludo cantado'
    ],
    aperturas: [
      'Si pudiera llevar un mariachi o una banda hasta tu ventana bien temprano, este sería el mensaje que diría antes de la primera nota.',
      'Te mando este saludo al amanecer para acompañar la música de tu día: que cada acorde te encuentre sano, contento y querido.',
      'Antes de que el reloj avance más, imaginá el sonido alegre de unas guitarras y trompetas celebrando el lujo de tenerte entre nosotros.',
      'En lugar de mandarte solo un video musical sin texto, quise sumar unas palabras escritas de verdad para que empieces el día con sonrisa.',
      'Las mañanas de cumpleaños saben distinto cuando arrancan con música, café caliente y un saludo honesto de quienes te aprecian.',
      'Aunque hoy nos separen kilómetros para cantarte en persona, te envío mi serenata escrita junto con el mejor deseo de alegría.',
      'Que suenen las guitarras, las palmas y el brindis desde temprano porque tu historia merece celebrarse con ritmo y buena compañía.',
      'Despertar con una canción dedicada tiene algo mágico: nos recuerda que no caminamos solos y que siempre hay gente agradeciendo nuestra vida.',
      'Al estilo clásico de las serenatas que nunca pasan de moda, abro tu fecha deseándote salud buena, paz en casa y razones para cantar.',
      'Prepará los oídos y el corazón para un día alegre: te mando este saludo musical para darle la bienvenida oficial a tu nuevo año.'
    ],
    escenas: [
      'Podés leer estas líneas junto a tu video favorito de mariachi, de banda o un audio cantado en familia sin vergüenza.',
      'Nada emociona más temprano en la mañana que escuchar las voces de los nuestros desafinando un poco pero con puro cariño.',
      'Una serenata digital funciona perfecto cuando se envía antes del desayuno para acompañar el primer café del cumpleaños.',
      'Si estás lejos, coordinar un saludo musical breve entre varios familiares convierte el grupo de chat en una fiesta inolvidable.',
      'En la sobremesa de tarde o al despertar, un poco de música tradicional siempre junta generaciones alrededor de la misma mesa.',
      'Imaginá la casa llena de flores, voces contentas y ese momento lindo en que todos guardan silencio solo para aplaudirte.',
      'Más allá del género que prefieras —mariachi, banda o guitarra acústica—, lo que de verdad se recuerda es quién te la dedicó.',
      'Ojalá esta mañana se escuche tu música predilecta bien alto y sin ningún pendiente apurado esperando del otro lado.',
      'Acompañar un video festivo con un recuerdo personal en el texto evita que parezca cadena reenviada y toca el corazón.',
      'El festejo empieza mucho antes de cortar el pastel: arranca con el primer acorde alegre que te recuerda cuánto te quieren.'
    ],
    rasgos: [
      'Tu alegría natural merece una celebración con música viva, risas fuertes y toda la gente que de verdad suma.',
      'Sos de esas personas que dejan buen ritmo en cada lugar adonde llegan, por eso hoy te toca estar en el centro del aplauso.',
      'Admiro la fuerza con la que encarás los días y el cariño generoso que repartís entre familia y amigos.',
      'Con vos nunca faltan motivos para juntar sillas alrededor de la mesa y alargar la charla hasta la noche.',
      'Tu lealtad y tu buen humor hacen que cualquier reunión sencilla se sienta como fiesta de barrio en su mejor tarde.',
      'Siempre acompañás los logros de los demás con palmas sinceras; hoy nos toca devolverte ese mismo entusiasmo.',
      'Guardás esa calidez tradicional de quienes cuidan a su gente sin hacer ruido pero estando en cada momento clave.',
      'Cantar por tu vida hoy es apenas una forma alegre de agradecer todo lo bueno que venís sembrando.',
      'Tu presencia trae energía limpia y buen ambiente, justo como la entrada firme de una buena trompeta.',
      'Por personas nobles y cercanas como vos siguen valiendo tanto las costumbres lindas de saludar desde temprano.'
    ],
    deseos: [
      'Que esta canción de bienvenida abra doce meses de buena salud, trabajo sereno, casa contenta y proyectos logrados.',
      'Te deseo una mañana radiante, comida deliciosa hecha con cariño y un año donde sobren motivos para brindar con música.',
      'Ojalá nunca falte un abrazo firme al volver a casa ni una melodía alegre cuando necesites levantar el ánimo.',
      'Que cada etapa nueva te encuentre rodeado de voces honestas, caminos despejados y descanso bien merecido.',
      'Deseo que hoy disfrutes cada nota, cada llamada y cada recuerdo sin mirar la hora ni correr por nada.',
      'Que la prosperidad, la salud buena y la tranquilidad te acompañen desde este amanecer hasta tu próximo cumpleaños.',
      'Ojalá este año te regale viajes lindos, mesas llenas de afecto y la alegría intacta de celebrar junto a los tuyos.',
      'Te auguro semanas livianas, noticias felices y muchas oportunidades para seguir cantando por lo que conseguís.',
      'Que tu nuevo ciclo suene afinado, con calma en lo difícil y entusiasmo verdadero en todo lo que sueñes.',
      'Brindo porque sigas acumulando recuerdos bonitos, salud duradera y tardes llenas de risas compartidas.'
    ],
    posdatas: [
      'Subile el volumen a tu canción favorita hoy y prometemos cantar la próxima vez todos en persona.',
      'Mandame un audio contándome cómo arranca tu mañana; yo ya estoy brindando desde acá por vos.',
      'Con palmas, guitarra imaginaria y muchísimo aprecio, te mando un abrazo fuerte de cumpleaños.',
      'Que empiece el festejo desde temprano y dure todo lo que alcancen las ganas.',
      'Cuando nos veamos pronto, la serenata y el brindis corren por cuenta nuestra.',
      'Acompañá estas líneas con el tema que más te alegre y celebrá sin apuros.',
      'Gracias por llenar de buena música la vida de quienes tenemos la suerte de quererte.',
      'Un saludo enorme desde el amanecer hasta el último aplauso de esta noche.',
      'Disfrutá cada compás de tu día con el corazón contento y en muy buena compañía.',
      '¡Que viva el cumpleañero y que nunca falten motivos para seguir cantando!'
    ],
    extraCorto: ['Redacción original lista para acompañar tu video de mariachi, banda o serenata.']
  },

  // 8. Google Trends: letra/s (25/19/18) + Cursiva (+8%) + Letrero (+7%) + Plantilla (+10%) + Globo (+20%)
  {
    slugPrefix: 'letras-cursivas',
    tituloPad: 'para carteles bonitos',
    hub: {
      tipo: 'hub',
      slug: 'feliz-cumpleanos-letras-bonitas-y-cursivas',
      destinatario: 'letras y carteles',
      cabecera: 'feliz cumpleaños',
      modificador: 'letras bonitas y cursivas',
      keyword: 'feliz cumpleaños letras bonitas y cursivas',
      titulo: 'Feliz cumpleaños letras bonitas y cursivas: 50 ideas',
      h1: 'Feliz cumpleaños en letras bonitas y cursivas: 50 frases para carteles',
      meta: '50 ideas cortas para escribir feliz cumpleaños en letras bonitas, cursiva, lettering, letreros, globos y plantillas de decoración.',
      emoji: '✒️',
      lead: 'Al preparar un cartel a mano, una pizarra, un globo personalizado o una plantilla de cumpleaños, necesitas frases cortas que entren bien en una o dos líneas y luzcan equilibradas en letra cursiva o lettering.\n\nEsta selección reúne 50 textos breves y armoniosos junto con notas prácticas de composición para escribir con marcador, descargar tu tarjeta o armar letreros caseros limpios y elegantes.',
      grupo: 'tono',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo componer frases cortas en cursiva y lettering para carteles y globos',
      seoTexto: 'En caligrafía creativa y letreros decorativos, menos palabras siempre significan mejor legibilidad. Una frase de tres a seis palabras centrada en cursiva suave junto a un renglón más simple en imprenta se lee desde toda la habitación sin recargar la cartulina ni el globo.\n\nPara lograr contraste profesional conviene combinar grosores: trazos descendentes firmes en la palabra principal y trazos finos en el subtítulo, dejando un margen generoso alrededor del borde. También podés escribir primero con lápiz suave antes de repasar con marcador acrílico o tinta metálica.\n\nCada idea de estas 50 fichas está medida para funcionar bien tanto en carteles A4 y pizarras como en tortas, banderines, etiquetas de regalo y tarjetas digitales con tipografía elegante.'
    },
    cierresTitulo: [
      'para cartel en letra cursiva', 'ideal para escribir sobre globo', 'armónico para letrero principal', 'listo para plantilla de pared', 'breve para topper de torta',
      'limpio para pizarra de fiesta', 'elegante en tinta dorada fina', 'suave para tarjeta hecha a mano', 'centrado para banderín de papel', 'simple para etiqueta de regalo',
      'claro en trazo grueso y fino', 'moderno para arco de globos', 'equilibrado en solo dos líneas', 'coqueto para mesa de dulces', 'estilizado para letra con pincel',
      'firme para cartel de bienvenida', 'bonito en tonos pastel suaves', 'delicado para sobres de invitación', 'nítido para foto en primer plano', 'alegre para pared de recuerdos',
      'versátil para vinilo adhesivo', 'sencillo para practicar lettering', 'cuidado para marco con vidrio', 'radiante en marcador blanco mate', 'compacto para caja de desayuno',
      'fino para tarjeta de agradecimiento', 'actual para diseño minimalista', 'espacioso para borde con flores', 'noble en cursiva clásica inclinada', 'práctico para recortar en cartulina',
      'exacto para globo burbuja claro', 'creativo para taza personalizada', 'fresco para cuaderno de firmas', 'lindo para banner de cumpleaños', 'clásico para cinta de raso',
      'parejo para título en acuarela', 'fácil para hacer con marcadores', 'sobrio en negro sobre papel kraft', 'brillante para letrero luminoso', 'dulce para bolsa de sorpresa',
      'ordenado para portada de álbum', 'vivo para sticker de Instagram', 'grácil para lazo en el centro', 'directo para fondo de fotos', 'estético para cartel vertical',
      'ligero para decorar el desayuno', 'preciso para plantilla descargable', 'tierno para ramo de flores', 'pulcro para firma en postal', 'listo para copiar en tu diseño'
    ],
    aperturas: [
      'Texto corto para cartel: "Hoy se celebra tu vida". Funciona de maravilla con la palabra "celebra" en cursiva grande y el resto en imprenta fina.',
      'Idea para globo burbuja: "Brillá en tu nuevo año". Al tener solo cinco palabras se lee perfecto desde cualquier ángulo de la mesa.',
      'Para letrero principal: "Feliz vuelta nueva a tu vida". Dejá aire alrededor del borde y probá marcador dorado o negro mate.',
      'Frase de topper para torta: "Que sea un día hermoso". Queda limpia centrada en dos renglones cortos sobre cartulina gruesa.',
      'Plantilla de bienvenida: "Llegaste a la mejor fiesta". Combiná la primera línea pequeña con un lettering firme abajo.',
      'Para etiqueta de regalo: "Pensado con cariño para vos". Ideal para escribir con pluma fina sobre papel kraft o marfil.',
      'Texto de pizarra: "Más risas, menos prisa hoy". Contrastá cursiva suave en "risas" con letra recta minimalista abajo.',
      'Idea para caja de desayuno: "Arrancá tu día sonriendo". Con tres palabras bien centradas deja lugar para un corazón discreto.',
      'Para cinta de flores: "Por muchos años más juntos". En letra inclinada continua conserva elegancia incluso en superficies angostas.',
      'Mensaje de cuadro de firmas: "Dejá acá tu deseo bonito". Sirve para abrir un rincón de recuerdos que el cumpleañero guardará.'
    ],
    escenas: [
      'Antes de usar marcador definitivo, marcá el renglón central con lápiz claro para que la frase no caiga hacia un lado.',
      'Si vas a escribir sobre un globo inflado, sostenelo firme y usá marcador acrílico sin presionar demasiado la superficie.',
      'Para carteles de pared A4 o cartulina, alternar una línea en cursiva ligada con otra en mayúsculas pequeñas mejora la lectura.',
      'Las tintas metálicas doradas, plateadas o blancas resaltan mucho más sobre papel negro, azul marino o terracota suave.',
      'Dejar al menos tres centímetros libres en cada borde evita que la composición se vea apretada al sacar fotos del festejo.',
      'En toppers de torta conviene mantener el texto breve y unir las letras para que el corte del papel resulte resistente.',
      'Si no te animás todavía a la caligrafía libre, podés imprimir una guía en gris claro y repasar los trazos por encima.',
      'Combinar un ramo sencillo o tres estrellas dibujadas a mano completa el diseño sin saturar el protagonismo del texto.',
      'Un título limpio en dos tonos de la misma gama suele verse más elegante que mezclar cinco colores distintos.',
      'Estas líneas también quedan impecables en nuestro generador de tarjetas y banderines listos para descargar e imprimir.'
    ],
    rasgos: [
      'Un letrero escrito con dedicación a mano transmite cercanía al instante y convierte una decoración simple en un gesto memorable.',
      'La armonía visual nace del espaciado parejo y de elegir frases que realmente representen a quien cumple años.',
      'El contraste entre letras altas y trazos redondeados aporta movimiento natural sin sacrificar claridad a distancia.',
      'Cuando el texto es breve, la mirada captura el saludo entero en un segundo y la foto del festejo sale mucho más prolija.',
      'El lettering casero no necesita ser perfecto: las pequeñas variaciones de pulso le dan justamente un encanto humano irrepetible.',
      'Cuidar el grosor de las curvas descendentes hace que hasta una frase cotidiana parezca sacada de una papelería de autor.',
      'Menos adornos innecesarios permiten que la calidad del papel y la intención del mensaje sean lo que más destaque.',
      'Elegir una tipografía coherente con la edad y el estilo del agasajado une todo el ambiente de la celebración.',
      'Practicar primero dos veces en borrador te da seguridad total antes de pasar el texto al cartel final.',
      'Una composición equilibrada luce genial tanto en vivo sobre la mesa como compartida después en historias o álbumes.'
    ],
    deseos: [
      'Si querés sumar una línea chiquita al pie, agregá la fecha exacta del cumpleaños para convertir el cartel en recuerdo.',
      'Podés cerrar con el nombre propio en cursiva más grande para que la decoración sea 100% personalizada.',
      'Añadí un breve "Gracias por venir" en letra recta debajo si el texto va en la entrada o en la mesa de regalos.',
      'Para un estilo todavía más cálido, acompañá el lema principal con un deseo corto como "Salud y alegría".',
      'Si se usa en un marco con vidrio, un papel algo texturado le dará un acabado digno de tarjeta de colección.',
      'Cuando escribas en pizarra, un repasado suave en la esquina con hojas o flores minimalistas equilibra el espacio vacío.',
      'Dejá un renglón inferior libre si querés que todos los invitados puedan firmar alrededor de la frase.',
      'Para decoraciones infantiles elegí colores alegres; para adultos funcionan genial negro, dorado o verde oliva.',
      'Si vas a imprimir en casa, seleccioná papel de 180 gramos para que los banderines o carteles mantengan forma firme.',
      'Recordá revisar la tilde en cada palabra que la lleve antes de repasar la tinta definitiva.'
    ],
    posdatas: [
      'Guardá esta frase en tu lista de ideas para probarla en tu próximo cartel o tarjeta personalizada.',
      'Tip final: esperá dos minutos a que seque bien la tinta antes de borrar las líneas guía de lápiz.',
      'Funciona de maravilla tanto en papelería impresa como en stickers digitales sobre fotos del festejo.',
      'Si la escribís en una tarjeta de regalo, acompañala dentro con una nota personal más larga.',
      'Probá centrar la palabra clave en la línea media para lograr un equilibrio inmediato.',
      'A la hora de sacar fotos, la luz natural lateral hace que los trazos cursivos resalten muchísimo.',
      'Incluso con un marcador negro común sobre papel blanco grueso se logra un resultado muy elegante.',
      'Combiná estas frases con nuestros banderines imprimibles para armar una decoración coordinada.',
      'Lo más lindo de cualquier letrero siempre será la dedicatoria real que esconde detrás.',
      'Elegí el tamaño según la distancia a la que se va a leer y disfrutá el proceso creativo.'
    ],
    extraCorto: ['Diseñada breve para encajar limpia en cursiva, lettering, globos o carteles.']
  },

  // 9. Google Trends Top #1 (100, +20%) & #3 (66, +30%): feliz cumpleaños para mi / a mi
  {
    slugPrefix: 'a-mi-mismo',
    tituloPad: 'para publicar hoy',
    hub: {
      tipo: 'hub',
      slug: 'feliz-cumpleanos-a-mi-mismo-frases',
      destinatario: 'para mí',
      cabecera: 'feliz cumpleaños a mí',
      modificador: 'frases para publicar',
      keyword: 'feliz cumpleaños a mí',
      titulo: 'Feliz cumpleaños a mí: 50 frases para celebrar y postear',
      h1: 'Feliz cumpleaños a mí: 50 frases en primera persona para hoy',
      meta: '50 frases de feliz cumpleaños a mí en primera persona: textos listos para Instagram, WhatsApp, estados y brindis por tus logros propios.',
      emoji: '🥂',
      lead: 'Escribirse unas palabras en el propio cumpleaños es una forma sana de hacer pausa, agradecer lo aprendido y celebrar en primera persona sin esperar permiso de nadie.\n\nReunimos 50 frases directas, sinceras y listas para publicar en Instagram, estados de WhatsApp o tarjetas personales, con tonos que van desde la gratitud tranquila hasta la alegría orgullosa por todo lo avanzado.',
      grupo: 'especiales',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Qué escribir en tu propia publicación de feliz cumpleaños a mí sin sonar forzado',
      seoTexto: 'A diferencia de una reflexión íntima extensa, una publicación de cumpleaños en redes o estados funciona mejor cuando combina brevedad, honestidad y un toque cálido de celebración. No hace falta inventar una frase solemne: basta nombrar un aprendizaje real del año que cierra y un deseo claro para el que empieza.\n\nMuchos usuarios eligen agradecer a quienes se quedaron cerca, reconocer un obstáculo superado en silencio o simplemente brindar con buen humor por seguir avanzando a su propio ritmo.\n\nElegí cualquiera de estas 50 opciones para acompañar tu foto de hoy, sumale tu edad si te apetece y descargala en formato Story o postal limpia desde el editor.'
    },
    cierresTitulo: [
      'con orgullo por lo que superé', 'al cerrar un año de cambios', 'en primera persona y bien honesto', 'listo para mi foto de hoy', 'por cada meta que logré solo',
      'celebrando mi paz y mi ritmo', 'agradeciendo lo bueno que quedó', 'por las veces que no me rendí', 'brindando por la versión de hoy', 'con ganas limpias de estrenar etapa',
      'por todo lo que aprendí despacio', 'en honor a mi propia paciencia', 'con sonrisa clara en mi fecha', 'para abrir un ciclo más liviano', 'festejando los aciertos silenciosos',
      'por seguir fiel a mis valores', 'con gratitud hacia mi gente real', 'listo para mi estado de WhatsApp', 'en calma con mi propia historia', 'por el coraje de volver a empezar',
      'abrazando lo vivido sin rencores', 'con humor suave y corazón firme', 'por cuidarme mejor este año', 'para celebrar lo que ya tengo', 'dando lugar a nuevas ilusiones',
      'sin apuro y con muy buena salud', 'feliz de elegir lo que suma', 'brindando por mi próxima aventura', 'reconociendo mi esfuerzo de diario', 'con ánimo fresco frente al espejo',
      'para guardar como recuerdo propio', 'honrando cada paso del camino', 'con mente clara hacia adelante', 'por mantener firme mi alegría', 'celebrando el presente que construí',
      'sin pedir aprobación para festejar', 'con espacio nuevo para descansar', 'agradeciendo cada charla sincera', 'por todo lo que todavía sueño', 'listo para soplar las velas hoy',
      'en paz con lo que ya solté', 'con orgullo tranquilo y buen humor', 'para compartir con quienes suman', 'festejando mi carácter más sereno', 'con energía para crear cosas nuevas',
      'por las risas que me salvaron', 'abriendo puertas a lo inesperado', 'con el pecho lleno de calma', 'simple y sincero para mi día', 'brindando hoy por seguir acá'
    ],
    aperturas: [
      'Hoy me tomo un minuto para mirarme con cariño y decirme en voz alta que estoy muy orgulloso de hasta dónde llegué.',
      'Arranco otro año con menos prisa, más claridad para elegir lo que quiero y muchas ganas de disfrutar el presente.',
      'Brindo por mí este día: por los tropiezos que me enseñaron, por las dudas que superé y por la calma que fui ganando.',
      'No todo salió perfecto en los meses que pasan, pero seguí adelante con honestidad y hoy eso merece una celebración real.',
      'Me regalo este cumpleaños con gratitud sincera hacia la persona que no bajó los brazos cuando las semanas se pusieron cuesta arriba.',
      'Hoy me celebro sin esperar grandes discursos: gracias a la vida por la salud, por las lecciones y por la gente leal que me rodea.',
      'Otro año en el calendario y la certeza hermosa de conocerme mucho mejor, cuidarme más y saber decir que no a tiempo.',
      'En mi foto de hoy no solo hay una torta: hay esfuerzo silencioso, aprendizajes valiosos y ganas intactas de seguir creciendo.',
      'Me felicito por haber elegido la tranquilidad antes que el ruido y por apostar siempre a lo que me hace bien de verdad.',
      'Empiezo este nuevo capítulo con el corazón agradecido, los pies firmes en la tierra y espacio de sobra para buenas noticias.'
    ],
    escenas: [
      'Esta frase queda muy limpia como pie de foto junto a un retrato natural o una imagen sencilla de tu café o torta.',
      'También sirve para abrir tu estado de WhatsApp hoy temprano y recibir con buena onda los saludos de quienes se acuerdan.',
      'No hace falta dar un discurso enorme: compartir dos líneas honestas ya dice mucho sobre cómo te sentís al cumplir años.',
      'Hoy corresponde hacer una pausa de verdad, pedir tu comida favorita y regalarte el tiempo que durante el año postergás.',
      'Gracias especiales a cada amigo, familiar y compañero que sumó presencia real en las tardes buenas y en las difíciles.',
      'Si tuviste un año intenso, este cumpleaños es la excusa ideal para bajar un cambio y felicitarte por haber resistido.',
      'Mirar atrás un segundo permite notar cuántos miedos chicos ya quedaron resueltos y cuánto avanzaste sin darte cuenta.',
      'Podés añadir tu edad exacta si te gusta celebrarla con orgullo, o dejar solo el deseo abierto hacia lo que viene.',
      'Aprender a festejarse uno mismo cambia por completo el ánimo del día y vuelve mucho más sincera cualquier reunión.',
      'A fin de cuentas, la persona que te va a acompañar en todos los cumpleaños que siguen sos justamente vos.'
    ],
    rasgos: [
      'Me siento contento de conservar intacta la capacidad de agradecer los detalles pequeños y reírme incluso de mis despistes.',
      'Lo que más valoro de mi versión actual es haber ganado serenidad para enfrentar lo difícil sin perder la calidez.',
      'No perdí las ganas de aprender, de escuchar a otros ni de reinventarme cuando una etapa ya cumplió su ciclo.',
      'Hoy celebro mi constancia cotidiana, esa que casi nadie ve en fotos pero sostiene todos los logros reales.',
      'Seguí siendo auténtico incluso cuando no era el camino más fácil, y eso me deja dormir muy tranquilo.',
      'Cada año entiendo mejor qué vínculos merecen tiempo de calidad y qué asuntos ya no hace falta cargar encima.',
      'Me agradezco la paciencia que me tuve en los días lentos y la firmeza con que defendí mis propias metas.',
      'Conservé el buen humor como salvavidas y la gratitud como costumbre, dos regalos que no cuestan nada pero valen oro.',
      'Hoy reconozco mis límites sin culpa y celebro mis virtudes sin falsa modestia: de eso se trata crecer bien.',
      'Estoy en un buen momento para honrar mi historia tal como fue y abrirle la puerta a lo que todavía falta vivir.'
    ],
    deseos: [
      'Me deseo buena salud, sueño tranquilo, cuentas en orden y tiempo libre de calidad para quienes quiero.',
      'Ojalá este nuevo año me traiga proyectos con sentido, viajes lindos y conversaciones que dejen huella bonita.',
      'Quiero seguir rodeándome de gente sincera, risas sin reloj y desafíos que me entusiasmen de verdad.',
      'Me auguro calma en la mente, coraje en las decisiones importantes y gratitud frente a cada alegría sencilla.',
      'Que nunca me falten ganas de empezar de nuevo cuando toque ni humildad para celebrar cada paso cumplido.',
      'Deseo meses livianos, noticias favorables y la sabiduría de disfrutar lo bueno mientras todavía está pasando.',
      'Ojalá el próximo cumpleaños me encuentre todavía más en paz, con buena salud y sueños nuevos en marcha.',
      'Me comprometo hoy a tratarme con la misma amabilidad y respeto que suelo ofrecerle a mis personas favoritas.',
      'Que vengan oportunidades nobles, descansos merecidos y muchos motivos reales para brindar en voz alta.',
      'Salud, claridad y buena compañía: con esas tres cosas firmes me alcanza y sobra para tener un gran año.'
    ],
    posdatas: [
      'Gracias a todos los que pasaron hoy a dejar un mensaje, una llamada o un abrazo verdadero.',
      'Hoy se brinda con calma, se pide un deseo honesto y se celebra estar vivo.',
      'Salud por el capítulo que se cierra y bienvenida sincera al que recién empieza.',
      'Listo para disfrutar mi día exacto a mi ritmo y con buena energía.',
      'Un brindis enorme por mí y por quienes caminan conmigo desde hace tiempo.',
      'Gracias vida por el viaje hasta acá; lo mejor todavía se está escribiendo.',
      'A partir de hoy, menos preocupaciones inútiles y más tiempo para lo importante.',
      'Que sea una gran vuelta nueva llena de cosas simples y duraderas.',
      'Agradecido de corazón por cada persona que hace más lindo este recorrido.',
      '¡Feliz cumpleaños a mí! Hoy me permito festejarlo con todas las letras.'
    ],
    extraCorto: ['Escrita en primera persona para publicar hoy en redes, historias o WhatsApp.']
  },

  // 10. Google Trends Topic Rising +250%: primo
  {
    slugPrefix: 'primo-querido',
    tituloPad: 'con cariño familiar',
    hub: {
      tipo: 'hub',
      slug: 'feliz-cumpleanos-primo-querido',
      destinatario: 'primo',
      cabecera: 'feliz cumpleaños',
      modificador: 'primo querido',
      keyword: 'feliz cumpleaños primo querido',
      titulo: 'Feliz cumpleaños primo querido: 50 mensajes con afecto',
      h1: 'Feliz cumpleaños primo querido: 50 dedicatorias cálidas y reales',
      meta: '50 mensajes de feliz cumpleaños primo querido: saludos cálidos con recuerdos de infancia, sobremesas y deseos sinceros para enviar hoy.',
      emoji: '🤝',
      lead: 'Un primo querido ocupa un lugar irremplazable: comparte tu raíz familiar, las anécdotas de los veranos y las risas en las mesas largas, pero con la complicidad liviana de un amigo elegido.\n\nReunimos 50 dedicatorias cálidas y naturales para felicitar a tu primo querido hoy, ya sea con un saludo breve por WhatsApp o con un mensaje más sentido para celebrar su nuevo año.',
      grupo: 'familia',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Qué decirle a un primo querido en su cumpleaños según su etapa de vida',
      seoTexto: 'Aunque la sangre nos presenta, con un primo querido el vínculo se sostiene gracias a los recuerdos comunes y al trato sincero en la vida adulta. Evitá textos rígidos que suenen a protocolo: funciona mucho mejor nombrar la confianza ganada, un chiste familiar o la alegría de seguir coincidiendo.\n\nSi comparten ciudad, podés cerrar proponiendo un café, un asado o un encuentro rápido el fin de semana; si viven lejos, una nota clara recordando cuánto se extrañan esas charlas siempre llega hondo.\n\nCada una de estas 50 opciones está pensada para sentirse natural al enviarse desde un primo o una prima, con espacio listo para añadir su nombre y convertirla en tarjeta descargable.'
    },
    cierresTitulo: [
      'por tantas anécdotas de familia', 'con gratitud por tu complicidad', 'al socio de nuestras vacaciones', 'lleno de cariño y buena salud', 'por las sobremesas que nunca aburren',
      'sincero para mi primo favorito', 'en honor a nuestra infancia juntos', 'con respeto por tu camino firme', 'para celebrar al amigo de sangre', 'cálido en este nuevo año tuyo',
      'por estar siempre cuando hace falta', 'entre risas heredadas de casa', 'con alegría de verte tan bien', 'listo para brindar en familia hoy', 'firme por el lazo que cuidamos',
      'por cada consejo dicho con afecto', 'recordando nuestros juegos de patio', 'con ánimo para tus nuevos planes', 'sencillo pero con mucho aprecio', 'noble para quien vale muchísimo',
      'por sumar chispa a cada reunión', 'cercano aunque pasen las semanas', 'deseándote calma y buenos logros', 'honesto desde el fondo de casa', 'alegre para abrir una nueva etapa',
      'por compartir apellido e historia', 'con abrazo fuerte hasta tu casa', 'en tu fecha con deseos muy claros', 'merecido por tu gran corazón', 'vivo para festejar un año mejor',
      'por cada charla larga sin apuro', 'directo para desearte bienestar', 'fiel a las bromas de siempre', 'lleno de paz para los tuyos', 'con orgullo por verte avanzar',
      'para el primo que nunca falla', 'cordial en el día de tu celebración', 'tierno por los recuerdos compartidos', 'franco por tu apoyo de adulto', 'seguro de que lo bueno viene',
      'por el buen ambiente que dejás', 'con tiempo lindo para descansar', 'positivo para tus metas próximas', 'auténtico sin frases prestadas', 'grande por la amistad que somos',
      'en esta jornada para disfrutar', 'claro en el orgullo de tenerte', 'agradecido por tantas tardes buenas', 'alegre junto a nuestra gente querida', 'especial para un primo ejemplar'
    ],
    aperturas: [
      'Hay primos que solo se cruzan en las fiestas grandes y otros, como vos, que se vuelven parte firme de la vida y de los mejores recuerdos.',
      'Te escribo hoy con mucho cariño familiar para desearte un cumpleaños tranquilo, lleno de salud y buenas razones para brindar.',
      'Qué suerte haber crecido compartiendo mesa, chistes y vacaciones con un primo tan leal y sencillo como vos.',
      'No importa cuánto cambien las agendas de adultos: en tu fecha siempre me da una alegría enorme pasar a saludarte como se merece.',
      'Hoy celebramos la vida de alguien que combina lo mejor de la familia con la confianza liviana de un gran amigo.',
      'Te mando un abrazo enorme, primo querido, deseándote que este nuevo año arranque con calma, trabajo firme y muy buena compañía.',
      'Cada vez que recordamos las historias de la casa de los abuelos aparece tu nombre mezclado con alguna risa asegurada.',
      'Paso temprano para dejarte un saludo sincero y agradecerte la forma directa y noble con la que siempre estás presente.',
      'Cumplir años es la excusa perfecta para decirte lo mucho que valoro nuestra complicidad y lo bien que me hace verte contento.',
      'Ojalá esta jornada te regale tiempo sin apuros, tu comida favorita y el cariño merecido de todos los que te queremos.'
    ],
    escenas: [
      'Todavía me rio cuando me acuerdo de las tardes largas de verano y los planes improvisados que terminaban en anécdota de sobremesa.',
      'No hace falta vernos todas las semanas para saber que cuando coincidimos la charla retoma enseguida donde la dejamos.',
      'En cada reunión familiar se nota enseguida cuando llegás vos porque el clima se pone mucho más distendido y alegre.',
      'Ojalá podamos organizar pronto una comida sin mirar el reloj para ponernos al día con calma como en los viejos tiempos.',
      'Aunque ahora cada uno tenga sus horarios y responsabilidades, siempre hay lugar reservado para una buena charla contigo.',
      'Disfrutá hoy junto a los tuyos sabiendo que desde este lado también estamos brindando por tu felicidad.',
      'Las fotos antiguas del álbum familiar prueban que venimos compartiendo risas desde mucho antes de tener preocupaciones de adultos.',
      'Hoy te toca dejar por un rato el trabajo de lado, aceptar los mimos y disfrutar de tu mesa rodeado de afecto.',
      'Cuando nos toca atravesar un año movido, contar con primos que escuchan de verdad vale más de lo que uno suele decir.',
      'Guardá energía para la próxima junta porque nos debemos varios brindis y unas cuantas bromas pendientes.'
    ],
    rasgos: [
      'Tu lealtad tranquila y tu sentido del humor te convierten en una de las personas más queridas de toda la familia.',
      'Admiro mucho la constancia con la que venís sacando adelante tus proyectos sin perder nunca la sencillez.',
      'Tenés esa facilidad natural para caer bien, escuchar sin juzgar y dar una mano apenas alguien la necesita.',
      'Siempre demostraste un carácter firme y amable al mismo tiempo, cualidad que se valora todavía más con los años.',
      'Con vos no hacen falta poses ni formalidades: todo fluye con la confianza genuina de quienes se conocen desde chicos.',
      'Me da orgullo ver la clase de persona trabajadora, honesta y generosa en la que te fuiste convirtiendo.',
      'Mantenés viva la unión de la familia con tus gestos simples, tus mensajes oportunos y tu buena predisposición.',
      'Es un descanso saber que tu palabra es clara y que siempre se puede contar con tu buen criterio.',
      'Conservás la misma nobleza de antes, sumada a la experiencia que te hace resolver todo con mucho aplomo.',
      'Tener un primo querido como vos hace que cualquier árbol familiar se sienta mucho más cálido y unido.'
    ],
    deseos: [
      'Te deseo buena salud, trabajo próspero, paz en casa y muchos motivos concretos para sonreír cada semana.',
      'Ojalá los próximos doce meses te traigan planes cumplidos, viajes disfrutados y gente honesta siempre a tu lado.',
      'Que esta nueva etapa venga acompañada de bienestar duradero, descanso real y alegrías junto a quienes más querés.',
      'Te auguro decisiones acertadas, estabilidad tranquila y buenas noticias que te llenen de ilusión.',
      'Que no te falten salud, tiempo libre de calidad ni entusiasmo para ir detrás de lo que te hace feliz.',
      'Deseo que cada esfuerzo que hacés a diario te devuelva tranquilidad y satisfacciones muy merecidas.',
      'Ojalá disfrutes hoy sin preocupaciones y todo el año que empieza tenga un ritmo mucho más amable.',
      'Que sigas cosechando respeto, afecto sincero y momentos bonitos en cada rincón de tu vida.',
      'Te mando la mejor energía para tus desafíos nuevos y toda la suerte para cada proyecto en marcha.',
      'Que la felicidad te encuentre en lo cotidiano, rodeado de buena mesa y abrazos honestos.'
    ],
    posdatas: [
      'Un abrazo muy fuerte de mi parte y feliz cumpleaños una vez más, primo querido.',
      'Avisame qué día te queda cómodo para brindar en persona y celebrar como corresponde.',
      'Gracias por seguir siendo parte tan importante de mi historia y de nuestra familia.',
      'Que tengas un día espectacular desde la mañana hasta el último brindis de la noche.',
      '¡Salud por vos, primo! Que sea el comienzo de uno de tus mejores años.',
      'Siempre vas a contar conmigo en las buenas y cuando haga falta dar una mano.',
      'Te mando mis mejores deseos y el cariño intacto de toda la vida.',
      'Disfrutá mucho tu fecha y después me contás qué tal salió el festejo.',
      'Orgulloso de ser tu primo y de seguir compartiendo el camino con vos.',
      'Con todo mi afecto familiar, ¡feliz día y excelente año nuevo de vida!'
    ],
    extraCorto: ['Dedicado con afecto cercano para un primo muy importante en la familia.']
  }
];

function run() {
  const existentes = cargarExistentes();
  const registros = [];

  for (const spec of SPECS) {
    if (existentes.slugs.has(spec.hub.slug)) {
      throw new Error(`Hub slug duplicado: ${spec.hub.slug}`);
    }
    if (existentes.keywords.has(normalizar(spec.hub.keyword))) {
      throw new Error(`Hub keyword duplicada: ${spec.hub.keyword}`);
    }
    existentes.slugs.add(spec.hub.slug);
    existentes.keywords.add(normalizar(spec.hub.keyword));

    registros.push(spec.hub);
    const msgs = buildMessages(spec, existentes);
    registros.push(...msgs);
    console.log(`+ ${spec.hub.slug}: ${msgs.length} mensajes (meta ${spec.hub.meta.length}c, titulo ${spec.hub.titulo.length}c)`);
  }

  const outPath = 'data/categorias/g20-google-trends.json';
  fs.writeFileSync(outPath, JSON.stringify(registros, null, 2) + '\n', 'utf8');
  console.log(`\nGuardado ${outPath}: ${SPECS.length} hubs, ${registros.length - SPECS.length} mensajes (${registros.length} registros totales).`);
}

run();
