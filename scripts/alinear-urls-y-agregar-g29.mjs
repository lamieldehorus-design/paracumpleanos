import fs from 'node:fs';
import path from 'node:path';

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const allFiles = [
  'data/contenido.json',
  ...fs
    .readdirSync('data/categorias')
    .filter((f) => f.endsWith('.json') && f !== 'g29-nuevas-variaciones.json')
    .map((f) => path.join('data/categorias', f)),
];

const existingSlugs = new Set();
const existingMsgTitles = new Set();
const existingKeywords = new Set();
for (const f of allFiles) {
  for (const r of JSON.parse(fs.readFileSync(f, 'utf8'))) {
    if (r.slug) existingSlugs.add(r.slug);
    if (r.tipo === 'mensaje') existingMsgTitles.add(norm(r.titulo));
    if (r.tipo === 'hub' && r.keyword) existingKeywords.add(norm(r.keyword));
  }
}

// ============================================================
// 1. Align g28 H1, titulo (<=60), seoTitulo, seoTexto to URL slug
// ============================================================
const g28Path = 'data/categorias/g28-mas-variaciones-organicas.json';
const g28 = JSON.parse(fs.readFileSync(g28Path, 'utf8'));

const g28Align = {
  'felicitaciones-por-jubilacion-de-un-profesor': {
    h1: 'Felicitaciones por jubilación de un profesor',
    titulo: 'Felicitaciones por jubilación de un profesor',
    seoTitulo: 'Cómo redactar felicitaciones por jubilación de un profesor',
    seoTexto: 'Un buen saludo de jubilación reconoce años de vocación, paciencia en el aula y huella en cada generación de alumnos.\n\nCombiná gratitud concreta por su enseñanza con buenos deseos para su nueva etapa lejos del timbre escolar.',
  },
  'felicitaciones-por-primer-auto': {
    h1: 'Felicitaciones por el primer auto',
    titulo: 'Felicitaciones por el primer auto',
    seoTitulo: 'Ideas para felicitaciones por el primer auto',
    seoTexto: 'Estrenar vehículo propio simboliza independencia, esfuerzo y nuevas rutas por descubrir con amigos o familia.\n\nElegí un tono alegre o cómplice y sumá deseos de viajes tranquilos y kilómetros felices.',
  },
  'mensajes-por-aprobacion-de-examen': {
    h1: 'Mensajes por aprobación de examen',
    titulo: 'Mensajes por aprobación de examen',
    seoTitulo: 'Consejos para mensajes por aprobación de examen',
    seoTexto: 'Celebrar un examen difícil o una tesis aprobada vale mucho más cuando reconocés las horas de estudio y constancia.\n\nAlterná saludos cortos por WhatsApp con palabras de orgullo sincero si querés escribir una tarjeta.',
  },
  'frases-para-quien-se-compromete': {
    h1: 'Frases para quien se compromete',
    titulo: 'Frases para quien se compromete',
    seoTitulo: 'Cómo elegir frases para quien se compromete',
    seoTexto: 'Anunciar el compromiso abre una etapa llena de planes, ilusión y festejo junto a los seres queridos.\n\nAcompañá a la pareja con mensajes cálidos, breves y libres de exageraciones para brindar por lo que viene.',
  },
  'felicitaciones-por-boda-civil': {
    h1: 'Felicitaciones por boda civil',
    titulo: 'Felicitaciones por boda civil',
    seoTitulo: 'Tips para felicitaciones por boda civil',
    seoTexto: 'La ceremonia civil suele tener un clima íntimo donde cada palabra de afecto resuena con fuerza especial.\n\nProbá opciones alegres, románticas o concisas según seas familiar, testigo o invitado cercano.',
  },
  'frases-por-estreno-de-titulo-secundario': {
    h1: 'Frases por estreno de título secundario',
    titulo: 'Frases por estreno de título secundario',
    seoTitulo: 'Cómo escribir frases por estreno de título secundario',
    seoTexto: 'Recibir el título secundario cierra una etapa inolvidable y abre preguntas, sueños y proyectos nuevos.\n\nUn mensaje que combine orgullo por el recorrido y confianza en su futuro siempre se guarda con cariño.',
  },
  'cumpleanos-de-mi-hermano-fallecido': {
    h1: 'Cumpleaños de mi hermano fallecido',
    titulo: 'Cumpleaños de mi hermano fallecido',
    seoTitulo: 'Palabras serenas para el cumpleaños de mi hermano fallecido',
    seoTexto: 'En una fecha sensible como el cumpleaños de un hermano que partió, lo más valioso es hablar con calma y honestidad.\n\nEvitá fórmulas forzadas y elegí frases breves que honren su memoria y los recuerdos compartidos.',
  },
  'cumpleanos-de-mi-esposo-fallecido': {
    h1: 'Cumpleaños de mi esposo fallecido',
    titulo: 'Cumpleaños de mi esposo fallecido',
    seoTitulo: 'Cómo recordar el cumpleaños de mi esposo fallecido',
    seoTexto: 'Recordar a quien compartió el camino en su fecha natal permite transformar la nostalgia en gratitud tranquila.\n\nEstas opciones priorizan un tono respetuoso, cálido y sereno para acompañar el día en silencio o en familia.',
  },
  'cumpleanos-de-mi-esposa-fallecida': {
    h1: 'Cumpleaños de mi esposa fallecida',
    titulo: 'Cumpleaños de mi esposa fallecida',
    seoTitulo: 'Homenaje para el cumpleaños de mi esposa fallecida',
    seoTexto: 'Honrar el cumpleaños de una esposa fallecida es agradecer su presencia, sus gestos diarios y su huella en el hogar.\n\nElegí líneas sobrias que expresen amor duradero sin caer en frases hechas.',
  },
  'palabras-para-recordar-a-un-tio-fallecido': {
    h1: 'Palabras para recordar a un tío fallecido',
    titulo: 'Palabras para recordar a un tío fallecido',
    seoTitulo: 'Guía de palabras para recordar a un tío fallecido',
    seoTexto: 'Los tíos dejan anécdotas entrañables y enseñanzas que siguen apareciendo en cada reunión familiar.\n\nUn tributo breve y honesto sirve tanto para redes privadas como para compartir en la mesa de los seres queridos.',
  },
  'palabras-para-recordar-a-una-tia-fallecida': {
    h1: 'Palabras para recordar a una tía fallecida',
    titulo: 'Palabras para recordar a una tía fallecida',
    seoTitulo: 'Guía de palabras para recordar a una tía fallecida',
    seoTexto: 'Agradecer la ternura y la historia de una tía querida ayuda a mantener vivo su recuerdo con serenidad.\n\nPersonalizá el saludo con una costumbre suya o un detalle cotidiano que la familia siempre sonría al recordar.',
  },
  'bodas-de-cuero-3-anos-de-casados': {
    h1: 'Bodas de cuero: 3 años de casados',
    titulo: 'Bodas de cuero: 3 años de casados',
    seoTitulo: 'Ideas para bodas de cuero: 3 años de casados',
    seoTexto: 'Tres años de matrimonio representan resistencia, ternura y un equipo que ya aprendió a cuidarse en lo cotidiano.\n\nCelebrá el tercer aniversario con un mensaje natural que mencione un recuerdo concreto del último año.',
  },
  'bodas-de-lino-4-anos-de-casados': {
    h1: 'Bodas de lino: 4 años de casados',
    titulo: 'Bodas de lino: 4 años de casados',
    seoTitulo: 'Ideas para bodas de lino: 4 años de casados',
    seoTexto: 'Las bodas de lino simbolizan raíces firmes, abrigo suave y un proyecto de pareja que madura con alegría.\n\nElegí una dedicatoria simple y sincera para acompañar una cena, un regalo o una nota en la mesa.',
  },
  'bodas-de-hierro-6-anos-de-casados': {
    h1: 'Bodas de hierro: 6 años de casados',
    titulo: 'Bodas de hierro: 6 años de casados',
    seoTitulo: 'Ideas para bodas de hierro: 6 años de casados',
    seoTexto: 'Seis años de casados reflejan carácter, compañerismo y la capacidad de crecer juntos sin perder la complicidad.\n\nUn texto cercano y honesto dice mucho más que cualquier promesa exagerada.',
  },
  'bodas-de-cristal-15-anos-de-casados': {
    h1: 'Bodas de cristal: 15 años de casados',
    titulo: 'Bodas de cristal: 15 años de casados',
    seoTitulo: 'Ideas para bodas de cristal: 15 años de casados',
    seoTexto: 'Quince años compartidos merecen palabras transparentes, agradecidas y llenas de respeto por la historia construida.\n\nCombiná memoria de lo vivido con buenos deseos para todo lo que todavía falta recorrer.',
  },
  'bodas-de-plata-y-palabras-para-padres': {
    h1: 'Bodas de plata y palabras para padres',
    titulo: 'Bodas de plata y palabras para padres',
    seoTitulo: 'Cómo preparar palabras para bodas de plata de los padres',
    seoTexto: 'Festejar los veinticinco años de casados de mamá y papá es la ocasión ideal para agradecer el ejemplo en voz alta.\n\nEstas dedicatorias funcionan tanto para un brindis breve como para leer en la cena familiar.',
  },
  'aniversario-de-amistad-frases-bonitas': {
    h1: 'Aniversario de amistad: frases bonitas',
    titulo: 'Aniversario de amistad: frases bonitas',
    seoTitulo: 'Cómo celebrar un aniversario de amistad con frases bonitas',
    seoTexto: 'Las amistades que duran años merecen celebrarse con el mismo cariño que cualquier fecha de pareja.\n\nSumá una anécdota compartida y elegí el tono justo entre el humor cómplice y la gratitud sincera.',
  },
  'frases-dia-del-psicologo': {
    h1: 'Frases para el Día del Psicólogo',
    titulo: 'Frases para el Día del Psicólogo',
    seoTitulo: 'Saludos y frases para el Día del Psicólogo',
    seoTexto: 'Reconocer la escucha atenta y el acompañamiento profesional es la mejor forma de saludar en esta fecha.\n\nElegí mensajes respetuosos y cercanos para colegas, amistades o profesionales de confianza.',
  },
  'frases-dia-del-arquitecto': {
    h1: 'Frases para el Día del Arquitecto',
    titulo: 'Frases para el Día del Arquitecto',
    seoTitulo: 'Saludos y frases para el Día del Arquitecto',
    seoTexto: 'Felicitar a quien diseña espacios habitables admite tanto un tono profesional como un guiño ingenioso sobre planos y maquetas.\n\nAdaptá el mensaje según sea socio de estudio, docente o amigo de la carrera.',
  },
  'frases-dia-del-veterinario': {
    h1: 'Frases para el Día del Veterinario',
    titulo: 'Frases para el Día del Veterinario',
    seoTitulo: 'Saludos y frases para el Día del Veterinario',
    seoTexto: 'Agradecer la vocación de cuidar animales pide calidez, respeto y reconocimiento por la paciencia diaria.\n\nElegí frases tiernas o formales para mandar en nombre de la familia o de la clínica.',
  },
  'frases-dia-del-periodista': {
    h1: 'Frases para el Día del Periodista',
    titulo: 'Frases para el Día del Periodista',
    seoTitulo: 'Saludos y frases para el Día del Periodista',
    seoTexto: 'Un buen saludo para periodistas valora la curiosidad, el rigor informativo y el compromiso con contar bien las historias.\n\nSirve tanto para equipos de redacción como para colegas y amigos del oficio.',
  },
  'frases-dia-del-ingeniero': {
    h1: 'Frases para el Día del Ingeniero',
    titulo: 'Frases para el Día del Ingeniero',
    seoTitulo: 'Saludos y frases para el Día del Ingeniero',
    seoTexto: 'Celebrar el Día del Ingeniero es destacar criterio práctico, ingenio y constancia para resolver desafíos reales.\n\nElegí opciones cordiales o con humor liviano para compartir en grupos laborales o personales.',
  },
  'feliz-cumpleanos-para-mi-futuro-suegro': {
    h1: 'Feliz cumpleaños para mi futuro suegro',
    titulo: 'Feliz cumpleaños para mi futuro suegro',
    seoTitulo: 'Cómo saludar en el cumpleaños de tu futuro suegro',
    seoTexto: 'Con el futuro suegro conviene apostar por respeto, naturalidad y buenos deseos sin sonar forzado.\n\nUn saludo breve y cálido deja siempre una impresión excelente en el entorno familiar.',
  },
  'feliz-cumpleanos-para-mi-futura-suegra': {
    h1: 'Feliz cumpleaños para mi futura suegra',
    titulo: 'Feliz cumpleaños para mi futura suegra',
    seoTitulo: 'Cómo saludar en el cumpleaños de tu futura suegra',
    seoTexto: 'Felicitar a tu futura suegra con cercanía y educación ayuda a fortalecer el vínculo desde el cariño.\n\nElegí frases amables, sinceras y apropiadas para tarjeta, ramo o mensaje privado.',
  },
  'feliz-cumpleanos-para-una-tia-abuela': {
    h1: 'Feliz cumpleaños para una tía abuela',
    titulo: 'Feliz cumpleaños para una tía abuela',
    seoTitulo: 'Consejos para felicitar a una tía abuela',
    seoTexto: 'Las tías abuelas atesoran recuerdos familiares únicos y disfrutan enormemente los saludos con ternura y respeto.\n\nUn texto claro y afectuoso siempre se lee mejor en una postal o llamada tranquila.',
  },
  'feliz-cumpleanos-para-un-tio-abuelo': {
    h1: 'Feliz cumpleaños para un tío abuelo',
    titulo: 'Feliz cumpleaños para un tío abuelo',
    seoTitulo: 'Consejos para felicitar a un tío abuelo',
    seoTexto: 'Celebrar la vida de un tío abuelo combina admiración por su historia y gratitud por su ejemplo familiar.\n\nElegí palabras cálidas, serenas y fáciles de compartir junto a toda la familia.',
  },
  'feliz-cumpleanos-para-mi-profesor-de-musica': {
    h1: 'Feliz cumpleaños para mi profesor de música',
    titulo: 'Feliz cumpleaños para mi profesor de música',
    seoTitulo: 'Cómo saludar a tu profesor de música',
    seoTexto: 'Un profesor de música merece un saludo que reconozca su paciencia, su oído y el entusiasmo con que enseña cada clase.\n\nPodés sumar un guiño sutil al instrumento que te enseña para hacerlo aún más personal.',
  },
  'feliz-cumpleanos-para-mi-entrenadora-de-gimnasio': {
    h1: 'Feliz cumpleaños para mi entrenadora de gimnasio',
    titulo: 'Feliz cumpleaños para mi entrenadora de gimnasio',
    seoTitulo: 'Ideas para felicitar a tu entrenadora de gimnasio',
    seoTexto: 'Agradecer la constancia y el ánimo de tu entrenadora con energía positiva hace que el saludo se sienta real.\n\nIdeal para mensajes de WhatsApp, tarjetas del grupo o historias de Instagram.',
  },
  'carta-de-cumpleanos-para-mi-abuelo-querido': {
    h1: 'Carta de cumpleaños para mi abuelo querido',
    titulo: 'Carta de cumpleaños para mi abuelo querido',
    seoTitulo: 'Cómo escribir una carta de cumpleaños para tu abuelo',
    seoTexto: 'Una carta permite agradecer enseñanzas, charlas largas y abrazos tranquilos con más calma que un mensaje breve.\n\nSumá un recuerdo concreto de tu infancia junto a él para que la lectura resulte inolvidable.',
  },
  'carta-de-cumpleanos-para-mi-esposo-sincera': {
    h1: 'Carta de cumpleaños para mi esposo sincera',
    titulo: 'Carta de cumpleaños para mi esposo sincera',
    seoTitulo: 'Cómo escribir una carta sincera para tu esposo',
    seoTexto: 'Las cartas más valiosas para tu esposo no buscan frases perfectas sino verdades cotidianas dichas con cariño.\n\nAgradecé su compañía real y celebrá juntos lo construido y lo que desean proyectar.',
  },
  'carta-de-cumpleanos-para-mi-hermana-lejos': {
    h1: 'Carta de cumpleaños para mi hermana lejos',
    titulo: 'Carta de cumpleaños para mi hermana lejos',
    seoTitulo: 'Ideas para una carta a tu hermana lejos',
    seoTexto: 'Cuando los kilómetros impiden festejar en persona, una carta extensa y sentida acorta cualquier distancia.\n\nPodés enviarla por correo, imprimirla en una postal o leerla durante la videollamada.',
  },
  'carta-de-cumpleanos-para-mi-hermano-mayor': {
    h1: 'Carta de cumpleaños para mi hermano mayor',
    titulo: 'Carta de cumpleaños para mi hermano mayor',
    seoTitulo: 'Cómo dedicar una carta a tu hermano mayor',
    seoTexto: 'Reconocer el apoyo y el ejemplo de un hermano mayor con honestidad transforma su cumpleaños en un momento emotivo.\n\nEquilibrá humor fraterno con gratitud por haber estado en las etapas importantes.',
  },
  'carta-de-cumpleanos-para-mi-mejor-amigo-de-la-infancia': {
    h1: 'Carta de cumpleaños para mi mejor amigo de la infancia',
    titulo: 'Carta para mi mejor amigo de la infancia',
    seoTitulo: 'Cómo escribir a tu mejor amigo de la infancia',
    seoTexto: 'Celebrar décadas de amistad pide espacio para anécdotas compartidas, bromas internas y gratitud por la lealtad.\n\nUna carta bien elegida vale más que cualquier regalo apurado.',
  },
  'cumplemes-2-meses-de-bebe': {
    h1: 'Cumplemés: 2 meses de bebé',
    titulo: 'Cumplemés: 2 meses de bebé',
    seoTitulo: 'Ideas para celebrar el cumplemés de 2 meses de bebé',
    seoTexto: 'El segundo mes trae primeras sonrisas buscadas y miradas atentas que iluminan toda la casa.\n\nEstas dedicatorias quedan hermosas en álbumes, fotos mensuales y saludos familiares.',
  },
  'cumplemes-4-meses-de-bebe': {
    h1: 'Cumplemés: 4 meses de bebé',
    titulo: 'Cumplemés: 4 meses de bebé',
    seoTitulo: 'Ideas para celebrar el cumplemés de 4 meses de bebé',
    seoTexto: 'A los cuatro meses las risas sonoras y los descubrimientos cotidianos se roban todas las fotos.\n\nElegí textos cortos y dulces para acompañar el recuerdo del mes.',
  },
  'cumplemes-5-meses-de-bebe': {
    h1: 'Cumplemés: 5 meses de bebé',
    titulo: 'Cumplemés: 5 meses de bebé',
    seoTitulo: 'Ideas para celebrar el cumplemés de 5 meses de bebé',
    seoTexto: 'Cinco meses marcan un ritmo lleno de energía, curiosidad y abrazos cada vez más expresivos.\n\nIdeal para compartir en el grupo familiar o guardar en el diario del bebé.',
  },
  'cumplemes-7-meses-de-bebe': {
    h1: 'Cumplemés: 7 meses de bebé',
    titulo: 'Cumplemés: 7 meses de bebé',
    seoTitulo: 'Ideas para celebrar el cumplemés de 7 meses de bebé',
    seoTexto: 'Cada pequeño avance del séptimo mes despierta orgullo y ternura en quienes lo acompañan.\n\nSumá una frase cálida junto a la foto mensual para atesorar esta etapa.',
  },
  'cumplemes-8-meses-de-bebe': {
    h1: 'Cumplemés: 8 meses de bebé',
    titulo: 'Cumplemés: 8 meses de bebé',
    seoTitulo: 'Ideas para celebrar el cumplemés de 8 meses de bebé',
    seoTexto: 'A los ocho meses crecen los balbuceos, el movimiento y las ganas de explorar cada rincón.\n\nMensajes tiernos y breves pensados para fotos, historias o tarjetas.',
  },
  'cumplemes-10-meses-de-bebe': {
    h1: 'Cumplemés: 10 meses de bebé',
    titulo: 'Cumplemés: 10 meses de bebé',
    seoTitulo: 'Ideas para celebrar el cumplemés de 10 meses de bebé',
    seoTexto: 'Con diez meses ya asoma su carácter y la emoción de acercarse al primer añito.\n\nCelebrá este mes con palabras dulces y llenas de gratitud familiar.',
  },
  'cumpleanos-para-electricista': {
    h1: 'Cumpleaños para electricista',
    titulo: 'Cumpleaños para electricista',
    seoTitulo: 'Saludos de cumpleaños para un electricista',
    seoTexto: 'Reconocer el oficio, la prolijidad y la confianza de un electricista hace que el saludo se sienta cercano y real.\n\nOpciones cordiales y simpáticas para colegas, clientes o amigos.',
  },
  'cumpleanos-para-chofer': {
    h1: 'Cumpleaños para chofer',
    titulo: 'Cumpleaños para chofer',
    seoTitulo: 'Saludos de cumpleaños para un chofer',
    seoTexto: 'La paciencia al volante y el trato amable merecen un reconocimiento sincero en su día.\n\nDeseale rutas despejadas, descanso y un nuevo año lleno de salud.',
  },
  'cumpleanos-para-actor': {
    h1: 'Cumpleaños para actor',
    titulo: 'Cumpleaños para actor',
    seoTitulo: 'Saludos de cumpleaños para un actor',
    seoTexto: 'Celebrar el talento, la disciplina en ensayos y la entrega en cada función da lugar a mensajes memorables.\n\nAdaptá el tono si se trata de un amigo del teatro o un colega de elenco.',
  },
  'cumpleanos-para-actriz': {
    h1: 'Cumpleaños para actriz',
    titulo: 'Cumpleaños para actriz',
    seoTitulo: 'Saludos de cumpleaños para una actriz',
    seoTexto: 'Homenajear la sensibilidad y el oficio de una actriz pide palabras luminosas, respetuosas y llenas de admiración.\n\nPerfectas para camarín, redes o mensajes privados.',
  },
  'cumpleanos-para-escritora': {
    h1: 'Cumpleaños para escritora',
    titulo: 'Cumpleaños para escritora',
    seoTitulo: 'Saludos de cumpleaños para una escritora',
    seoTexto: 'A quien vive entre historias y cuadernos siempre le alegra recibir palabras escritas con dedicación y calidez.\n\nDeseale inspiración serena y grandes lecturas en su nuevo año.',
  },
  'cumpleanos-para-florista': {
    h1: 'Cumpleaños para florista',
    titulo: 'Cumpleaños para florista',
    seoTitulo: 'Saludos de cumpleaños para una florista',
    seoTexto: 'Celebrar a quien llena de color y detalle cada celebración merece mensajes frescos, alegres y luminosos.\n\nIdeales para dedicar en tarjeta, estado o mensaje matutino.',
  },
  'cumpleanos-para-mama-que-vive-en-otro-pais': {
    h1: 'Cumpleaños para mamá que vive en otro país',
    titulo: 'Cumpleaños para mamá que vive en otro país',
    seoTitulo: 'Cómo saludar a mamá que vive en otro país',
    seoTexto: 'La distancia física nunca achica el cariño hacia mamá; al contrario, hace que cada palabra enviada pese el doble.\n\nEstas opciones ayudan a llevarle un abrazo tibio más allá de los horarios.',
  },
  'cumpleanos-para-papa-que-vive-en-otro-pais': {
    h1: 'Cumpleaños para papá que vive en otro país',
    titulo: 'Cumpleaños para papá que vive en otro país',
    seoTitulo: 'Cómo saludar a papá que vive en otro país',
    seoTexto: 'Felicitar a papá desde lejos mezcla orgullo, nostalgia y gratitud por todo lo compartido.\n\nElegí un saludo claro y emotivo para enviar hoy antes o durante la llamada.',
  },
  'cumpleanos-para-mejor-amigo-a-distancia': {
    h1: 'Cumpleaños para mejor amigo a distancia',
    titulo: 'Cumpleaños para mejor amigo a distancia',
    seoTitulo: 'Saludos para un mejor amigo a distancia',
    seoTexto: 'Las grandes amistades sobreviven a cualquier mudanza cuando hay humor, lealtad y un brindis pendiente.\n\nCombiná complicidad con buenos deseos para el próximo reencuentro.',
  },
  'cumpleanos-para-hijo-que-estudia-lejos': {
    h1: 'Cumpleaños para hijo que estudia lejos',
    titulo: 'Cumpleaños para hijo que estudia lejos',
    seoTitulo: 'Palabras para un hijo que estudia lejos',
    seoTexto: 'Acompañar desde casa el esfuerzo de un hijo universitario requiere aliento, confianza y mucho amor.\n\nUn saludo cercano le recuerda que siempre tiene un puerto seguro en la familia.',
  },
  'cumpleanos-para-hija-que-vive-en-el-extranjero': {
    h1: 'Cumpleaños para hija que vive en el extranjero',
    titulo: 'Cumpleaños para hija que vive en el extranjero',
    seoTitulo: 'Palabras para una hija en el extranjero',
    seoTexto: 'Celebrar el cumpleaños de una hija en otro país es festejar sus logros mientras se guarda el abrazo del regreso.\n\nDedicatorias tiernas pensadas para acortar kilómetros hoy.',
  },
  'oracion-de-cumpleanos-por-mi-papa': {
    h1: 'Oración de cumpleaños por mi papá',
    titulo: 'Oración de cumpleaños por mi papá',
    seoTitulo: 'Oraciones de cumpleaños por mi papá',
    seoTexto: 'Pedir salud, paz y guía para papá en oración convierte su cumpleaños en un gesto de fe y gratitud profunda.\n\nPlegarias sencillas para rezar en familia o dedicar en tarjeta.',
  },
  'oracion-de-cumpleanos-por-mi-esposa': {
    h1: 'Oración de cumpleaños por mi esposa',
    titulo: 'Oración de cumpleaños por mi esposa',
    seoTitulo: 'Oraciones de cumpleaños por mi esposa',
    seoTexto: 'Agradecer la vida de tu esposa con una oración honesta fortalece el amor y renueva la paz en el hogar.\n\nElegí bendiciones serenas para compartir juntos hoy.',
  },
  'oracion-de-cumpleanos-por-mi-esposo': {
    h1: 'Oración de cumpleaños por mi esposo',
    titulo: 'Oración de cumpleaños por mi esposo',
    seoTitulo: 'Oraciones de cumpleaños por mi esposo',
    seoTexto: 'Encomendar el nuevo año de tu esposo con fe es pedir salud, serenidad y sabiduría para cada proyecto.\n\nIdeales para leer en pareja o escribir junto al obsequio.',
  },
  'oracion-de-cumpleanos-por-mi-amiga': {
    h1: 'Oración de cumpleaños por mi amiga',
    titulo: 'Oración de cumpleaños por mi amiga',
    seoTitulo: 'Oraciones de cumpleaños por mi amiga',
    seoTexto: 'Cuando la fe une a dos amigas, ofrecer una oración es regalar un deseo luminoso y duradero.\n\nBendiciones breves y cálidas para acompañar su día.',
  },
  'frases-de-cumpleanos-con-humor-sutil-para-adultos': {
    h1: 'Frases de cumpleaños con humor sutil para adultos',
    titulo: 'Frases de cumpleaños con humor sutil para adultos',
    seoTitulo: 'Cómo usar humor sutil de cumpleaños para adultos',
    seoTexto: 'El humor fino funciona mejor que cualquier chiste obvio sobre los años: hace sonreír con elegancia y complicidad.\n\nIdeal para colegas, amigos de toda la vida y brindis con estilo.',
  },
  'frases-de-cumpleanos-tiernas-para-dedicar-a-mano': {
    h1: 'Frases de cumpleaños tiernas para dedicar a mano',
    titulo: 'Frases de cumpleaños tiernas para dedicar a mano',
    seoTitulo: 'Ideas de frases tiernas para dedicar a mano',
    seoTexto: 'Escribir con tu propia letra en una tarjeta o etiqueta pide frases claras, cálidas y fáciles de recordar.\n\nPensadas para sobres pequeños, ramos y obsequios especiales.',
  },
  'frases-de-cumpleanos-minimalistas-para-fotos': {
    h1: 'Frases de cumpleaños minimalistas para fotos',
    titulo: 'Frases de cumpleaños minimalistas para fotos',
    seoTitulo: 'Cómo elegir frases minimalistas para fotos',
    seoTexto: 'Una buena fotografía ya transmite emoción; el pie de foto minimalista solo agrega elegancia y ritmo.\n\nTextos limpios y breves para historias, álbumes y publicaciones.',
  },
  'frases-de-cumpleanos-para-quien-le-gusta-el-cafe': {
    h1: 'Frases de cumpleaños para quien le gusta el café',
    titulo: 'Frases de cumpleaños para quien le gusta el café',
    seoTitulo: 'Frases de cumpleaños para amantes del café',
    seoTexto: 'Charlas tibias, aroma de mañana y tazas compartidas dan mil guiños lindos para saludar a alguien cafetero.\n\nCombiná humor amable con deseos cálidos para su nuevo año.',
  },
  'frases-de-cumpleanos-para-amantes-de-los-libros': {
    h1: 'Frases de cumpleaños para amantes de los libros',
    titulo: 'Frases de cumpleaños para amantes de los libros',
    seoTitulo: 'Cómo dedicar frases a amantes de los libros',
    seoTexto: 'Un saludo con guiños literarios tiene un encanto especial para quien siempre lleva una lectura en curso.\n\nSirven tanto para escribir en la primera página de un libro regalado como para una postal.',
  },
  'frases-de-cumpleanos-para-viajeros': {
    h1: 'Frases de cumpleaños para viajeros',
    titulo: 'Frases de cumpleaños para viajeros',
    seoTitulo: 'Cómo escribir frases de cumpleaños para viajeros',
    seoTexto: 'A quien ama conocer ciudades, rutas y paisajes le alegra recibir buenos deseos para el próximo destino.\n\nElegí saludos frescos que celebren la aventura y el disfrute del camino.',
  },
};

let g28Aligned = 0;
for (const r of g28) {
  if (r.tipo === 'hub' && g28Align[r.slug]) {
    const a = g28Align[r.slug];
    r.h1 = a.h1;
    r.titulo = a.titulo;
    r.seoTitulo = a.seoTitulo;
    r.seoTexto = a.seoTexto;
    g28Aligned++;
  }
}

// ============================================================
// 2. Replace generic messages inside the 6 featured g28 topical hubs
// ============================================================
const topicalG28 = {
  'frases-de-cumpleanos-para-amantes-de-los-libros': {
    dest: 'amante de los libros',
    titles: [
      'Un nuevo capítulo lleno de buenas lecturas',
      'Que nunca falte luz ni café para leer',
      'Más páginas subrayadas y tardes sin apuro',
      'Historias que abracen en tu nuevo año',
      'Pila de pendientes y tiempo para disfrutarla',
      'Capítulos memorables en esta vuelta al sol',
      'Para quien siempre lleva un libro encima',
      'Tardes tranquilas entre papel y silencio amable',
      'Finales felices y comienzos llenos de intriga',
      'Un año escrito con tu mejor tinta',
      'Buenas librerías y hallazgos inesperados hoy',
      'Más historias compartidas junto a quienes querés',
      'Que tu biblioteca siga creciendo con alegría',
      'Pausa de lectura para celebrar tu vida',
      'Páginas dobladas de puro entusiasmo lector',
      'Un nuevo tomo repleto de salud y calma',
      'Letras que inspiren cada paso este año',
      'Lecturas que se queden contigo mucho tiempo',
      'Té tibio, manta cómoda y capítulo favorito',
      'Por tus autores queridos y nuevos descubrimientos',
      'Tu historia merece un año extraordinario',
      'Viajar sin valija en cada novela nueva',
      'Tiempo libre para devorar esa saga pendiente',
      'Palabras lindas para un lector de verdad',
      'Que la trama de este año te sorprenda',
      'Librerías con calma y tardes de lluvia',
      'Marcador listo para empezar un gran año',
      'Citas favoritas para guardar en el cuaderno',
      'Prosa cálida para festejar tus cumpleaños',
      'Buena compañía entre libros y charlas largas',
      'Nuevos mundos abiertos frente a tus ojos',
      'Un deseo sincero entre tapas duras',
      'Por más tardes de novela y sobremesa',
      'Que cada mes te regale una joya literaria',
      'Calma de biblioteca y risas compartidas hoy',
      'Poesía cotidiana para acompañar tu festejo',
      'Aventuras de papel y alegría en la vida real',
      'Celebración con aroma a libro recién abierto',
    ],
    openings: [
      'Que este cumpleaños abra el mejor capítulo de tu vida, lleno de salud, calma y libros que te atrapen desde la primera línea.',
      'Te deseo una pila creciente de lecturas inolvidables, tardes largas de lluvia suave y tiempo real para disfrutarlas sin mirar el reloj.',
      'Para alguien que siempre encuentra refugio en una buena historia: ojalá este año te regale giros luminosos y final feliz en cada proyecto.',
      'Que nunca te falte un sillón cómodo, una bebida tibia y una novela de esas que da lástima terminar.',
      'Brindo por más visitas sin prisa a librerías queridas, hallazgos inesperados y recomendaciones que acierten de lleno.',
      'Ojalá tu nueva vuelta al sol se lea con ritmo sereno, buena compañía y capítulos que valga la pena subrayar.',
    ],
    middles: [
      'Me encanta cómo recomendás libros con tanto entusiasmo y cómo cada lectura deja una charla linda para compartir después.',
      'Tu curiosidad lectora vuelve más rica cualquier sobremesa; ojalá sigas descubriendo autores que te hagan sonreír y pensar.',
      'Que entre páginas de ficción y aventuras de la vida real siempre encuentres motivos para celebrar tu camino.',
      'A veces el mejor regalo no es solo un ejemplar nuevo, sino el tiempo tranquilo para perderse entre sus párrafos.',
    ],
    closings: [
      '¡Feliz cumpleaños y felices lecturas durante todo el año!',
      'Que este nuevo tomo venga cargado de calma, salud y grandes historias.',
      'Un abrazo grande y que nunca te falte un buen libro en la mochila.',
      '¡Por un año repleto de capítulos memorables!',
    ],
  },
  'frases-de-cumpleanos-para-quien-le-gusta-el-cafe': {
    dest: 'amante del café',
    titles: [
      'Taza humeante y buenos deseos en tu día',
      'Aroma a mañana recién hecha para celebrar',
      'Que nunca falte café tibio ni buena charla',
      'Un espresso de alegría para arrancar tu año',
      'Sobremesa larga con café y risas sinceras',
      'Energía fresca como primer sorbo matutino',
      'Por más cafés compartidos sin mirar la hora',
      'Un brindis aromático por tus nuevos proyectos',
      'Calma de café de barrio en tu cumpleaños',
      'Tostado justo, charla tibia y día feliz',
      'Capuchino espumoso para festejar tu vuelta al sol',
      'Mañanas tranquilas con tu taza favorita',
      'El punto exacto entre dulzura y energía hoy',
      'Nuevas cafeterías por descubrir durante el año',
      'Un sorbo lento para agradecer lo vivido',
      'Alegre despertar con aroma a café recién molido',
      'Tu energía contagiosa mejor que doble espresso',
      'Pausa de media tarde dedicada solo a vos',
      'Por los cafés que arreglan cualquier semana',
      'Dulzura justa y compañía de la buena hoy',
      'Taza llena de salud, calma y planes lindos',
      'Un año con aroma a café y sueños en marcha',
      'Charlas honestas con espuma en el pocillo',
      'Festejo sencillo con torta y café recién hecho',
      'Buenos granos y mejores momentos este año',
      'Por cada mañana que empieza mejor con vos',
      'Sorbo tranquilo para celebrar tu nuevo ciclo',
      'Que el día te trate tan bien como un buen latte',
      'Más encuentros espontáneos alrededor de una mesa',
      'Energía amable para cada meta que elijas',
      'Tarde linda de pastel y café filtrado',
      'Un abrazo cálido como primera taza del día',
      'Momentos intensos y suaves en justa medida',
      'Por tu humor despierto incluso antes del café',
      'Salud y risas servidas bien calientes hoy',
      'Año nuevo servido en tu taza preferida',
    ],
    openings: [
      'Que este cumpleaños arranque con aroma a café recién hecho, mañanas tranquilas y gente linda alrededor de la mesa.',
      'Te deseo un año con la temperatura exacta: ni apurado ni frío, lleno de charlas honestas frente a una buena taza.',
      'Brindo por muchos más cafés compartidos, descubrimientos en cafeterías escondidas y pausas que recarguen el alma.',
      'Ojalá cada mañana de tu nuevo año tenga el encanto del primer sorbo y la calma de un domingo sin despertador.',
      'Para quien convierte cualquier charla en buen momento con una taza de por medio: ¡que hoy te celebren como merecés!',
      'Que no te falte energía amable para tus proyectos ni tardes tibias para disfrutar un buen cortado y algo rico.',
    ],
    middles: [
      'Así como el buen café mejora cualquier jornada, tu compañía alegra las reuniones y hace todo más llevadero.',
      'Qué lindo celebrar tu vida con una porción de torta y esa charla sin apuro que siempre arregla la semana.',
      'Ojalá tengas motivos de sobra para brindar hoy, primero con tu taza favorita y después con quienes más querés.',
    ],
    closings: [
      '¡Feliz cumpleaños, taza en alto y mucho cariño!',
      'Que tu nuevo año venga tan intenso y amable como un gran espresso.',
      'Un abrazo bien cálido y felices desayunos todo el año.',
      '¡Por muchas más sobremesas juntos!',
    ],
  },
  'frases-de-cumpleanos-para-viajeros': {
    dest: 'espíritu viajero',
    titles: [
      'Nuevas rutas y sellos lindos este año',
      'Buen viento y mapas abiertos para celebrar',
      'Que tu pasaporte sume recuerdos inolvidables',
      'Maleta liviana y corazón lleno de horizonte',
      'Aventuras nuevas en esta vuelta al sol',
      'Caminos despejados hacia tus próximos destinos',
      'Atardeceres memorables en cada ciudad nueva',
      'Brindis por los viajes que ya vienen en camino',
      'Más kilómetros felices junto a gente querida',
      'Postales vivas para guardar en la memoria',
      'Que nunca falte curiosidad ni ventana libre',
      'Próxima escala llena de salud y alegría',
      'Por rutas inesperadas que sorprendan para bien',
      'Despegues serenos y regresos con abrazos',
      'Horizontes amplios para disfrutar sin prisa',
      'Un año para coleccionar paisajes y sabores',
      'Buena compañía en cada tramo del recorrido',
      'Descubrir calles nuevas con sonrisa tranquila',
      'Que cada aeropuerto te acerque a un sueño',
      'Vuelos en hora y experiencias que queden',
      'Brújula orientada siempre hacia lo bueno',
      'Escapadas simples que valgan el doble',
      'Más mochilas listas y ganas de explorar',
      'Sol tibio en cada esquina que visites hoy',
      'Recuerdos que no entren en ninguna valija',
      'Un año entero con alma de viaje largo',
      'Por tus relatos llenos de lugares increíbles',
      'Nuevas fronteras y amistades en el camino',
      'Playas tranquilas, sierras altas y buen clima',
      'Itinerario abierto para dejarte sorprender',
      'Que el próximo destino supere tus ganas',
      'Aire fresco de ruta en tu nuevo ciclo',
      'Volver siempre con ganas de salir de nuevo',
      'Cafés en plazas lejanas y fotos reales',
      'Salud para recorrer todo lo que soñás',
      'Un saludo viajero lleno de buenos augurios',
      'Mapas marcados con planes por cumplir',
      'Caminos bonitos para tu nueva aventura',
      'Que cada viaje te regale calma y risa',
      'Hoy celebramos tu mejor travesía: la vida',
    ],
    openings: [
      'Que esta nueva vuelta al sol te traiga pasajes felices, rutas despejadas y paisajes que te dejen sin aliento.',
      'Te deseo un año con valija liviana, espíritu curioso y al menos un destino soñado hecho realidad.',
      'Brindo por los sellos que todavía faltan en tu pasaporte, los sabores nuevos y las historias que vas a contar al volver.',
      'Ojalá cada tramo de tu año combine la emoción de despegar con la alegría tranquila de volver a quienes te quieren.',
      'Para un corazón viajero de verdad: que nunca se acaben las ganas de mirar el mapa y elegir el próximo rincón.',
      'Que la salud y el buen ánimo te acompañen en cada escapada, larga o corta, que te propongas este año.',
    ],
    middles: [
      'Escuchar tus anécdotas de viaje siempre inspira a animarse a salir de la rutina y mirar el mundo con ojos nuevos.',
      'Más allá de las millas recorridas, tu mayor fortuna es disfrutar el camino con calma y buena onda.',
      'Ojalá encuentres atardeceres inolvidables, gente amable en cada parada y motivos lindos para brindar.',
    ],
    closings: [
      '¡Feliz cumpleaños y excelentes rutas durante todo el año!',
      'Que tu próximo destino te encuentre sano, alegre y acompañado.',
      '¡Buen viaje hacia este nuevo capítulo de tu vida!',
      'Abrazo grande y que nunca falten horizontes nuevos.',
    ],
  },
  'frases-de-cumpleanos-minimalistas-para-fotos': {
    dest: 'cumpleañero',
    titles: [
      'Un año más, la misma luz serena',
      'Hoy celebro lo simple y verdadero',
      'Vuelta al sol en calma y gratitud',
      'Menos ruido, más momentos reales hoy',
      'Una foto sencilla para un día grande',
      'Salud, calma y sonrisas sinceras hoy',
      'Gracias por todo lo aprendido este año',
      'Nuevo capítulo con energía limpia y real',
      'Aquí y ahora, celebrando tu vida',
      'Pequeño instante, enorme motivo para brindar',
      'Solo lo esencial: salud y buena compañía',
      'Luz de tarde para festejar otro año',
      'Paso firme hacia lo que viene',
      'Calma en el alma y sonrisa presente',
      'Otro año sumando memorias que valen',
      'Sencillo, honesto y muy feliz día',
      'Brindo por lo simple que hace bien',
      'Celebrar despacio también es festejar',
      'Un ciclo nuevo con mirada clara',
      'Más presencia, menos prisa este año',
      'La vida se nota en los detalles',
      'Un instante quieto para agradecer todo',
      'Hoy se festeja ser exactamente quien sos',
      'Agradecimiento sincero por llegar hasta acá',
      'Una vela, un deseo y mucha paz',
      'Natural, cercano y lleno de vida',
      'Lo mejor siempre ocurre con calma',
      'Nuevo comienzo sin necesidad de excesos',
      'Solo buenos deseos para esta etapa',
      'Paz interior y alegría cotidiana hoy',
      'Capturando un año lleno de aprendizaje',
      'Gracia tranquila en cada nueva mañana',
      'Celebrando la belleza de lo cotidiano',
      'Foco puesto en salud y afecto real',
      'Una imagen limpia para tu gran día',
      'Hoy sobran razones para sonreír suave',
      'Año nuevo en clave simple y sincera',
      'Momentos claros que se guardan siempre',
      'Equilibrio, cariño y un muy feliz día',
      'Presente agradecido en esta vuelta al sol',
    ],
    openings: [
      'Un año más, la misma esencia y nuevas razones para agradecer lo sencillo.',
      'Que este nuevo ciclo sea liviano, sereno y fiel a lo que te hace bien.',
      'Sin grandes discursos: salud, calma y compañía verdadera hoy y siempre.',
      'Una foto tranquila para guardar la alegría real de esta vuelta al sol.',
      'Celebrar despacio, con gratitud por el camino hecho y ilusión por lo nuevo.',
      'Menos prisa y más instantes genuinos para disfrutar este año completo.',
    ],
    middles: [
      'Todo lo importante cabe en una sonrisa honesta y en la paz de estar presente.',
      'Ojalá cada mes traiga luz suave, decisiones claras y gente que sume calma.',
      'Que los pequeños momentos cotidianos sigan siendo tus mejores recuerdos.',
    ],
    closings: [
      'Feliz cumpleaños.',
      'Por un año simple y luminoso.',
      'Salud y mucha paz hoy.',
      'Con cariño real en tu día.',
    ],
  },
  'frases-de-cumpleanos-tiernas-para-dedicar-a-mano': {
    dest: 'persona querida',
    titles: [
      'Escrito a mano con todo mi cariño',
      'Breves líneas suaves para tu sobre hoy',
      'Un abrazo quieto guardado en papel',
      'Palabras dulces para acompañar tu regalo',
      'Ternura simple en tu tarjeta de cumpleaños',
      'Que la vida te abrace muy despacio',
      'Gracias por hacer más lindo cada día',
      'Pequeña nota para alguien irreemplazable',
      'Calidez real escrita de puño y letra',
      'Un deseo tierno doblado con amor',
      'Siempre celebro tenerte cerca en mi vida',
      'Que nunca falten manos tibias hoy',
      'Ternura sincera en cada línea escrita',
      'Dulzura sencilla para leer con calma',
      'Esta tarjeta guarda mi mejor abrazo',
      'Para que recuerdes cuánto se te quiere',
      'Que tu nuevo año te mime muchísimo',
      'Palabras chiquitas con cariño enorme hoy',
      'Afecto verdadero para guardar entre libros',
      'Una postal tibia llena de buenos deseos',
      'Gracias por tu risa y tu ternura',
      'Que todo lo bueno encuentre tu puerta',
      'Dedicatoria breve para un corazón enorme',
      'Ojalá hoy te sientas muy acompañado',
      'Con letra propia y cariño del bueno',
      'Dulce vuelta al sol, alma querida',
      'Que cada mañana te regale paz tibia',
      'Un rincón de papel para decirte gracias',
      'Siempre es alegría festejar tu existencia',
      'Tiernos augurios para el año que empieza',
      'Guardá esta nota cerca de tu corazón',
      'Lo mejor para vos, hoy y siempre',
      'Abrazos largos en apenas tres renglones',
      'Tu presencia hace más suave el mundo',
      'Cariño genuino escrito sin apuro hoy',
      'Que la ternura te acompañe todo el año',
    ],
    openings: [
      'Escribo estas líneas con mi propia letra porque tu cariño merece algo más que un mensaje rápido.',
      'En este sobre va un abrazo gigante y el deseo sincero de que tu nuevo año te trate con mucha dulzura.',
      'Solo quería dejarte en papel lo lindo que es compartir la vida con alguien tan noble como vos.',
      'Que cada vela que soples hoy se convierta en mañanas tranquilas, salud y momentos bien tibios.',
      'Por si alguna vez lo olvidás: tu presencia hace más amable el día de todos los que te rodean.',
      'Doblé esta tarjeta pensando en tu sonrisa y en todas las razones por las que te quiero tanto.',
    ],
    middles: [
      'Ojalá encuentres tiempo para cuidarte, reírte fuerte y disfrutar todo lo bueno que sembrás.',
      'Esta notita sencilla lleva mi gratitud por tu escucha, tu paciencia y tu calidez constante.',
      'Guardala entre tus cosas lindas para releerla cuando necesites recordar cuánto te aprecio.',
    ],
    closings: [
      'Con todo mi afecto, feliz cumpleaños.',
      'Te abrazo fuerte en tu día.',
      'Siempre cerca para celebrar tu vida.',
      'Mucho cariño hoy y durante todo el año.',
    ],
  },
  'frases-de-cumpleanos-con-humor-sutil-para-adultos': {
    dest: 'adulto con humor',
    titles: [
      'Más experiencia y mejor criterio para brindar',
      'Años sumados con elegancia y buena ironía',
      'Ni un año más viejo, solo mejor editado',
      'La madurez trae humor mucho más fino',
      'Menos drama, mejor vino en tu festejo',
      'Sabiduría práctica para ignorar lo urgente',
      'Ya no contamos velas, contamos anécdotas',
      'Un brindis irónico por seguir tan vigentes',
      'Cumplir años también tiene grandes ventajas',
      'Paciencia selectiva y risa asegurada hoy',
      'Version mejorada con algunas canas elegantes',
      'Dormir temprano es el nuevo lujo adulto',
      'Buen humor intacto frente al calendario',
      'La edad se nota solo en el buen gusto',
      'Brindemos sin exagerar con la torta hoy',
      'Sobrevivimos otra vuelta al sol con estilo',
      'Experiencia premium sin costos adicionales',
      'Humor fino para celebrar con calma adulta',
      'Los años suman criterio y mejores excusas',
      'Que la espalda acompañe tus grandes planes',
      'Al menos el vino mejora con los años',
      'Hoy tenés permiso oficial de elegir el menú',
      'Diplomacia fina para evitar fiestas aburridas',
      'Un saludo elegante con guiño cómplice',
      'Más horas de siesta y menos reuniones largas',
      'Felices años bien vividos y mejor contados',
      'La juventud es actitud y buena postura',
      'Si alguien pregunta, tenés la edad justa',
      'Celebración con estilo y cero papel picado',
      'Por un año con menos trámites y más viajes',
      'Brindis inteligente para un alma ocurrente',
      'Cada año perfeccionás el arte de decir no',
      'Humor adulto para reír sin hacer ruido',
      'A esta altura solo festejamos lo bueno',
      'Tu edición anual sigue superando expectativas',
      'Salud, ironía amable y excelente sobremesa',
    ],
    openings: [
      'Felicitaciones por completar otra vuelta al sol con el buen gusto intacto y la ironía bien afilada.',
      'Dicen que cumplir años da sabiduría; en tu caso, por lo menos te dio mejores excusas para elegir buen vino.',
      'Ya llegaste a la etapa gloriosa en la que dormir ocho horas suena más emocionante que una fiesta larga.',
      'Brindo por esa versión actualizada que aprende rápido, perdona mejor y sabe perfectamente qué reuniones evitar.',
      'Ni vamos a hablar de la cantidad de velas: hoy solo importa celebrar que las llevás con muchísimo estilo.',
      'Ojalá este nuevo año venga con menos trámites absurdos, menos audios de cinco minutos y muchas más sobremesas.',
    ],
    middles: [
      'Qué suerte tener cerca a alguien que entiende un guiño sutil y sabe reírse sin necesidad de hacer ruido.',
      'Tu humor inteligente hace que cualquier año extra se vea como una excelente noticia para el resto.',
      'Si la experiencia realmente paga dividendos, este año te toca cobrar en salud, descanso y buenas risas.',
    ],
    closings: [
      '¡Feliz cumpleaños y brindis elegante por lo que viene!',
      'Que sigas mejorando como los clásicos de verdad.',
      'Un abrazo cómplice y que la torta esté a la altura.',
      '¡Salud, descanso y excelente año nuevo!',
    ],
  },
};

// Remove old messages for these 6 slugs and insert fresh unique topical messages
const topicalSlugs = new Set(Object.keys(topicalG28));
const keptG28 = g28.filter((r) => !(r.tipo === 'mensaje' && topicalSlugs.has(r.categoria)));

let topicalAdded = 0;
for (const [slug, spec] of Object.entries(topicalG28)) {
  spec.titles.forEach((title, idx) => {
    let finalTitle = title;
    const slugMsg = `${slug}-${idx + 1}`;
    const o = spec.openings[idx % spec.openings.length];
    const m = spec.middles[(idx + Math.floor(idx / spec.openings.length)) % spec.middles.length];
    const c = spec.closings[(idx * 3 + 1) % spec.closings.length];
    keptG28.push({
      tipo: 'mensaje',
      slug: slugMsg,
      categoria: slug,
      destinatario: spec.dest,
      titulo: finalTitle,
      texto: `${o}\n\n${m}\n\n${c}`,
      creado: '2027-01-03',
      actualizado: '2027-01-03',
    });
    existingMsgTitles.add(norm(finalTitle));
    existingSlugs.add(slugMsg);
    topicalAdded++;
  });
}

fs.writeFileSync(g28Path, JSON.stringify(keptG28, null, 2));
console.log(`g28 aligned: ${g28Aligned} hubs | topical messages replaced: ${topicalAdded}`);

// ============================================================
// 3. Also tighten any drifting g27 H1/titulo to match its URL slug
// ============================================================
const g27Path = 'data/categorias/g27-variaciones-organicas.json';
const g27 = JSON.parse(fs.readFileSync(g27Path, 'utf8'));
const g27Fixes = {
  'mensajes-para-recien-egresados-secundaria': {
    h1: 'Mensajes para recién egresados de secundaria',
    titulo: 'Mensajes para recién egresados de secundaria',
  },
  'feliz-cumpleanos-40-anos-reflexiones-y-alegria': {
    h1: 'Feliz cumpleaños 40 años: reflexiones y alegría',
    titulo: 'Feliz cumpleaños 40 años: reflexiones y alegría',
  },
  'cumpleanos-para-hermana-que-vive-en-el-extranjero': {
    h1: 'Cumpleaños para hermana que vive en el extranjero',
    titulo: 'Cumpleaños para hermana que vive en el extranjero',
  },
  'cumpleanos-para-hermano-que-vive-en-el-extranjero': {
    h1: 'Cumpleaños para hermano que vive en el extranjero',
    titulo: 'Cumpleaños para hermano que vive en el extranjero',
  },
  'frases-de-cumpleanos-elegantes-para-estado-whatsapp': {
    h1: 'Frases de cumpleaños elegantes para estado de WhatsApp',
    titulo: 'Frases de cumpleaños elegantes para WhatsApp',
  },
  'frases-dia-de-la-madre-para-mama-fallecida': {
    h1: 'Frases del Día de la Madre para mamá fallecida',
    titulo: 'Frases Día de la Madre para mamá fallecida',
  },
  'frases-dia-del-padre-a-distancia': {
    h1: 'Frases del Día del Padre a distancia',
    titulo: 'Frases del Día del Padre a distancia',
  },
  'feliz-cumpleanos-ex-pareja-con-respeto': {
    h1: 'Feliz cumpleaños para ex pareja con respeto',
    titulo: 'Feliz cumpleaños para ex pareja con respeto',
  },
};
let g27Fixed = 0;
for (const r of g27) {
  if (r.tipo === 'hub' && g27Fixes[r.slug]) {
    r.h1 = g27Fixes[r.slug].h1;
    r.titulo = g27Fixes[r.slug].titulo;
    g27Fixed++;
  }
}
fs.writeFileSync(g27Path, JSON.stringify(g27, null, 2));
console.log(`g27 tightened: ${g27Fixed} hubs`);

// ============================================================
// 4. Create data/categorias/g29-nuevas-variaciones.json (40 new organic hubs)
// ============================================================
const G29_HUBS = [
  // destinatarios (6)
  { slug: 'feliz-cumpleanos-para-mi-madrina-de-bautismo', label: 'Feliz cumpleaños para mi madrina de bautismo', kw: 'cumpleaños madrina de bautismo', dest: 'madrina de bautismo', grupo: 'destinatarios', emoji: '🎀', theme: 'dest_fem', lead: 'Tu madrina de bautismo guarda un lugar único entre la familia y el afecto elegido.\n\nReunimos dedicatorias sinceras para agradecer su cuidado, sus consejos y su compañía en tu cumpleaños.' },
  { slug: 'feliz-cumpleanos-para-mi-padrino-de-bautismo', label: 'Feliz cumpleaños para mi padrino de bautismo', kw: 'cumpleaños padrino de bautismo', dest: 'padrino de bautismo', grupo: 'destinatarios', emoji: '🎁', theme: 'dest_masc', lead: 'Un padrino presente acompaña etapas clave con respaldo, humor y buen ejemplo.\n\nAcá tenés palabras cálidas y respetuosas para celebrarlo como se merece en su día.' },
  { slug: 'feliz-cumpleanos-para-mi-nieta-adolescente', label: 'Feliz cumpleaños para mi nieta adolescente', kw: 'cumpleaños nieta adolescente', dest: 'nieta adolescente', grupo: 'destinatarios', emoji: '✨', theme: 'dest_fem', lead: 'Ver crecer a una nieta en plena adolescencia mezcla ternura por su infancia y orgullo por la joven que es hoy.\n\nElegí saludos frescos, cercanos y llenos de confianza para acompañarla.' },
  { slug: 'feliz-cumpleanos-para-mi-nieto-adolescente', label: 'Feliz cumpleaños para mi nieto adolescente', kw: 'cumpleaños nieto adolescente', dest: 'nieto adolescente', grupo: 'destinatarios', emoji: '🌟', theme: 'dest_masc', lead: 'Acompañar a un nieto adolescente pide cercanía, respeto por su estilo y mucho cariño.\n\nEstas dedicatorias equilibran humor ligero, orgullo y buenos deseos para su camino.' },
  { slug: 'feliz-cumpleanos-para-mi-prima-hermana', label: 'Feliz cumpleaños para mi prima hermana', kw: 'cumpleaños prima hermana', dest: 'prima hermana', grupo: 'destinatarios', emoji: '💐', theme: 'dest_fem', lead: 'Algunas primas se sienten casi hermanas: comparten confidencias, risas de infancia y apoyo real.\n\nInspirate con saludos cómplices y cariñosos para celebrar ese vínculo.' },
  { slug: 'feliz-cumpleanos-para-mi-primo-hermano', label: 'Feliz cumpleaños para mi primo hermano', kw: 'cumpleaños primo hermano', dest: 'primo hermano', grupo: 'destinatarios', emoji: '🥳', theme: 'dest_masc', lead: 'Con un primo hermano sobran anécdotas de reuniones familiares y planes compartidos.\n\nSaludalo con frases francas, alegres y cercanas pensadas para su día.' },
  // cartas (4)
  { slug: 'carta-de-cumpleanos-para-mi-mejor-amigo-hombre', label: 'Carta de cumpleaños para mi mejor amigo hombre', kw: 'carta cumpleaños mejor amigo hombre', dest: 'mejor amigo', grupo: 'cartas', emoji: '✉️', theme: 'carta', lead: 'A veces un mensaje corto no alcanza para agradecer tantos años de lealtad y charlas sin filtro.\n\nProbá estas cartas sinceras para celebrar la amistad verdadera en el cumpleaños de tu mejor amigo.' },
  { slug: 'carta-de-cumpleanos-para-mi-mejor-amiga-de-la-infancia', label: 'Carta de cumpleaños para mi mejor amiga de la infancia', kw: 'carta cumpleaños mejor amiga infancia', dest: 'mejor amiga de la infancia', grupo: 'cartas', emoji: '💌', theme: 'carta', lead: 'Crecer junto a una amiga desde chicas deja recuerdos imborrables y una complicidad que no se pierde.\n\nElegí una carta cálida para emocionar y agradecer todo el recorrido juntas.' },
  { slug: 'carta-de-cumpleanos-para-mi-mama-trabajadora', label: 'Carta de cumpleaños para mi mamá trabajadora', kw: 'carta cumpleaños mamá trabajadora', dest: 'mamá trabajadora', grupo: 'cartas', emoji: '🌸', theme: 'carta', lead: 'Reconocer el esfuerzo diario de mamá, adentro y fuera de casa, es el regalo más emotivo.\n\nTenés cartas llenas de admiración, respeto y gratitud para leerle en su cumpleaños.' },
  { slug: 'carta-de-cumpleanos-para-mi-papa-ejemplo-de-vida', label: 'Carta de cumpleaños para mi papá ejemplo de vida', kw: 'carta cumpleaños papá ejemplo de vida', dest: 'papá ejemplar', grupo: 'cartas', emoji: '📜', theme: 'carta', lead: 'Hay padres que enseñan con el ejemplo silencioso y dejan una marca profunda en toda la familia.\n\nDedicarle una carta honesta es la mejor forma de devolver un poco de tanto amor.' },
  // edades (4)
  { slug: 'feliz-cumpleanos-22-anos', label: 'Feliz cumpleaños 22 años', kw: 'feliz cumpleaños 22 años', dest: 'joven de 22 años', grupo: 'edades', emoji: '🎂', theme: 'edad', edad: '22', lead: 'Los veintidós años llegan con proyectos en marcha, amistades intensas y ganas de descubrir el mundo.\n\nEncontrá saludos vibrantes, cómplices y sinceros para celebrar esta edad.' },
  { slug: 'feliz-cumpleanos-24-anos', label: 'Feliz cumpleaños 24 años', kw: 'feliz cumpleaños 24 años', dest: 'joven de 24 años', grupo: 'edades', emoji: '🎉', theme: 'edad', edad: '24', lead: 'A los veinticuatro se combinan independencia nueva, aprendizajes fuertes y decisiones emocionantes.\n\nAcompañá el festejo con dedicatorias actuales y llenas de buena energía.' },
  { slug: 'feliz-cumpleanos-28-anos', label: 'Feliz cumpleaños 28 años', kw: 'feliz cumpleaños 28 años', dest: 'persona de 28 años', grupo: 'edades', emoji: '🥂', theme: 'edad', edad: '28', lead: 'Con veintiocho años hay más claridad sobre lo que suma calma, cariño y sentido propio.\n\nCelebrá esta etapa con mensajes cercanos, maduros y alegres.' },
  { slug: 'feliz-cumpleanos-32-anos', label: 'Feliz cumpleaños 32 años', kw: 'feliz cumpleaños 32 años', dest: 'persona de 32 años', grupo: 'edades', emoji: '🎈', theme: 'edad', edad: '32', lead: 'Los treinta y dos se viven con equilibrio, humor inteligente y orgullo por el camino recorrido.\n\nElegí frases genuinas para dedicar a pareja, amistad o familia.' },
  // cristiano (4)
  { slug: 'bendiciones-de-cumpleanos-para-mi-hermano', label: 'Bendiciones de cumpleaños para mi hermano', kw: 'bendiciones cumpleaños hermano', dest: 'hermano', grupo: 'cristiano', emoji: '🙏', theme: 'fe', lead: 'Acompañar el cumpleaños de un hermano con bendiciones y buenos deseos de fe es abrazarlo con el alma.\n\nElegí palabras luminosas para pedir salud, paz y guía en su nuevo año.' },
  { slug: 'bendiciones-de-cumpleanos-para-mi-hermana', label: 'Bendiciones de cumpleaños para mi hermana', kw: 'bendiciones cumpleaños hermana', dest: 'hermana', grupo: 'cristiano', emoji: '🕊️', theme: 'fe', lead: 'Desearle bendiciones sinceras a una hermana suma ternura espiritual a su festejo.\n\nEncontrá dedicatorias llenas de luz, gratitud y esperanza.' },
  { slug: 'oracion-de-cumpleanos-por-mi-abuela', label: 'Oración de cumpleaños por mi abuela', kw: 'oración cumpleaños abuela', dest: 'abuela', grupo: 'cristiano', emoji: '✝️', theme: 'fe', lead: 'Agradecer la vida, la fe y los abrazos de una abuela en oración es un homenaje lleno de paz.\n\nPlegarias breves y respetuosas para compartir en familia.' },
  { slug: 'oracion-de-cumpleanos-por-mi-abuelo', label: 'Oración de cumpleaños por mi abuelo', kw: 'oración cumpleaños abuelo', dest: 'abuelo', grupo: 'cristiano', emoji: '🙏', theme: 'fe', lead: 'Encomendar la salud y el bienestar de tu abuelo en su cumpleaños honra su historia y sabiduría.\n\nOpciones serenas listas para leerle en persona o escribir en una postal.' },
  // aniversarios (4)
  { slug: 'bodas-de-lana-7-anos-de-casados', label: 'Bodas de lana: 7 años de casados', kw: 'bodas de lana 7 años de casados', dest: 'pareja de 7 años', grupo: 'aniversarios', emoji: '💍', theme: 'aniv', lead: 'Siete años juntos simbolizan abrigo, confianza y calidez para atravesar cualquier temporada.\n\nCelebrá sus bodas de lana con palabras románticas y reales.' },
  { slug: 'bodas-de-bronce-8-anos-de-casados', label: 'Bodas de bronce: 8 años de casados', kw: 'bodas de bronce 8 años de casados', dest: 'pareja de 8 años', grupo: 'aniversarios', emoji: '🥂', theme: 'aniv', lead: 'En el octavo aniversario el vínculo brilla con firmeza, historia compartida y admiración mutua.\n\nElegí mensajes sinceros para festejar las bodas de bronce.' },
  { slug: 'bodas-de-arcilla-9-anos-de-casados', label: 'Bodas de arcilla: 9 años de casados', kw: 'bodas de arcilla 9 años de casados', dest: 'pareja de 9 años', grupo: 'aniversarios', emoji: '❤️', theme: 'aniv', lead: 'Nueve años de matrimonio se moldean con paciencia, diálogo y muchísimo cariño cotidiano.\n\nInspirate con dedicatorias tiernas para celebrar las bodas de arcilla.' },
  { slug: 'bodas-de-acero-11-anos-de-casados', label: 'Bodas de acero: 11 años de casados', kw: 'bodas de acero 11 años de casados', dest: 'pareja de 11 años', grupo: 'aniversarios', emoji: '💫', theme: 'aniv', lead: 'Pasada la primera década, once años hablan de solidez real, complicidad y metas cumplidas.\n\nFestejá sus bodas de acero con frases a la altura.' },
  // fechas_especiales (4)
  { slug: 'frases-dia-del-contador', label: 'Frases para el Día del Contador', kw: 'frases día del contador', dest: 'contador', grupo: 'fechas_especiales', emoji: '📊', theme: 'oficio', lead: 'Orden, criterio y calma en cada cierre merecen un saludo sincero en su fecha profesional.\n\nOpciones cordiales o con humor amable para colegas y amigos contadores.' },
  { slug: 'frases-dia-del-abogado', label: 'Frases para el Día del Abogado', kw: 'frases día del abogado', dest: 'abogado', grupo: 'fechas_especiales', emoji: '⚖️', theme: 'oficio', lead: 'Defender derechos con rigor, ética y palabra firme es el corazón de esta vocación.\n\nSaludá en el Día del Abogado con respeto y calidez.' },
  { slug: 'frases-dia-del-disenador-grafico', label: 'Frases para el Día del Diseñador Gráfico', kw: 'frases día del diseñador gráfico', dest: 'diseñador gráfico', grupo: 'fechas_especiales', emoji: '🎨', theme: 'oficio', lead: 'Comunicar ideas con estética, tipografía y criterio visual transforma cualquier proyecto.\n\nFelicitá a diseñadores con mensajes creativos y agradecidos.' },
  { slug: 'frases-dia-del-programador', label: 'Frases para el Día del Programador', kw: 'frases día del programador', dest: 'programador', grupo: 'fechas_especiales', emoji: '💻', theme: 'oficio', lead: 'Detrás de cada aplicación que funciona hay lógica paciente, café y soluciones ingeniosas.\n\nReconocé el trabajo de colegas y amigos en el Día del Programador.' },
  // fechas_hitos (4)
  { slug: 'felicitaciones-por-primer-departamento', label: 'Felicitaciones por el primer departamento', kw: 'felicitaciones primer departamento', dest: 'nuevo propietario o inquilino', grupo: 'fechas_hitos', emoji: '🏠', theme: 'hito', lead: 'Recibir las llaves del primer departamento es uno de los logros más emocionantes de la vida adulta.\n\nCelebralo con mensajes alegres y buenos deseos para su nuevo hogar.' },
  { slug: 'frases-por-abrir-un-emprendimiento', label: 'Frases por abrir un emprendimiento', kw: 'frases abrir emprendimiento', dest: 'emprendedor', grupo: 'fechas_hitos', emoji: '🚀', theme: 'hito', lead: 'Animarse a lanzar un proyecto propio requiere valentía, trabajo constante y mucha ilusión.\n\nAcompañá el estreno con palabras de apoyo y confianza genuina.' },
  { slug: 'felicitaciones-por-jubilacion-de-una-mujer', label: 'Felicitaciones por jubilación de una mujer', kw: 'felicitaciones jubilación mujer', dest: 'mujer jubilada', grupo: 'fechas_hitos', emoji: '🌺', theme: 'hito', lead: 'Cerrar décadas de trayectoria laboral merece aplausos, gratitud y entusiasmo por el tiempo libre merecido.\n\nEncontrá saludos emotivos y luminosos para homenajearla.' },
  { slug: 'mensajes-por-recibir-una-beca', label: 'Mensajes por recibir una beca', kw: 'mensajes por recibir una beca', dest: 'becado', grupo: 'fechas_hitos', emoji: '🎓', theme: 'hito', lead: 'Ganar una beca premia disciplina, talento y horas de esfuerzo sostenido.\n\nFelicitá ese logro con palabras llenas de orgullo y aliento.' },
  // duelo_recuerdos (3)
  { slug: 'cumpleanos-de-mi-prima-fallecida', label: 'Cumpleaños de mi prima fallecida', kw: 'cumpleaños prima fallecida', dest: 'prima en el recuerdo', grupo: 'duelo_recuerdos', emoji: '🕊️', theme: 'duelo', lead: 'Recordar a una prima que partió en su cumpleaños permite honrar las risas compartidas con serenidad.\n\nPalabras respetuosas y cálidas para acompañar esta fecha sensible.' },
  { slug: 'cumpleanos-de-mi-primo-fallecido', label: 'Cumpleaños de mi primo fallecido', kw: 'cumpleaños primo fallecido', dest: 'primo en el recuerdo', grupo: 'duelo_recuerdos', emoji: '🕯️', theme: 'duelo', lead: 'En el cumpleaños de un primo querido que ya no está, el silencio respetuoso y el afecto sincero acompañan más que nada.\n\nPensamientos serenos para recordarlo en familia.' },
  { slug: 'palabras-para-recordar-a-un-amigo-en-su-aniversario', label: 'Palabras para recordar a un amigo en su aniversario', kw: 'recordar amigo en su aniversario', dest: 'amigo en el recuerdo', grupo: 'duelo_recuerdos', emoji: '🤍', theme: 'duelo', lead: 'Cumplirse un año más sin un gran amigo invita a agradecer su risa y los momentos inolvidables vividos juntos.\n\nDedicatorias sobrias para honrar su memoria.' },
  // distancia (3)
  { slug: 'feliz-cumpleanos-para-mi-pareja-que-vive-lejos', label: 'Feliz cumpleaños para mi pareja que vive lejos', kw: 'cumpleaños pareja que vive lejos', dest: 'pareja a distancia', grupo: 'distancia', emoji: '🌍', theme: 'distancia', lead: 'Celebrar el cumpleaños de tu pareja con kilómetros de por medio pide palabras que abracen a través de la pantalla.\n\nOpciones románticas y cercanas para acortar la distancia hoy.' },
  { slug: 'mensajes-de-cumpleanos-para-mi-tia-en-el-extranjero', label: 'Mensajes de cumpleaños para mi tía en el extranjero', kw: 'cumpleaños tía en el extranjero', dest: 'tía en el extranjero', grupo: 'distancia', emoji: '✈️', theme: 'distancia', lead: 'Aunque viva en otro país, el cariño familiar hacia una tía querida sigue intacto en cada fecha especial.\n\nEnviá un saludo afectuoso que la haga sentir en casa.' },
  { slug: 'mensajes-de-cumpleanos-para-mi-tio-en-el-extranjero', label: 'Mensajes de cumpleaños para mi tío en el extranjero', kw: 'cumpleaños tío en el extranjero', dest: 'tío en el extranjero', grupo: 'distancia', emoji: '🧭', theme: 'distancia', lead: 'Un buen mensaje cruza cualquier huso horario para recordarle a tu tío cuánto lo extrañan y celebran.\n\nSaludos francos y cálidos listos para compartir.' },
  // especiales (4)
  { slug: 'frases-de-cumpleanos-para-amantes-de-los-gatos', label: 'Frases de cumpleaños para amantes de los gatos', kw: 'cumpleaños amantes de los gatos', dest: 'amante de los gatos', grupo: 'especiales', emoji: '🐱', theme: 'gatos', lead: 'Ronroneos suaves, siestas al sol y miradas cómplices dan guiños encantadores para saludar a alguien gatuno.\n\nMensajes originales y tiernos para celebrar su día.' },
  { slug: 'frases-de-cumpleanos-para-amantes-de-los-perros', label: 'Frases de cumpleaños para amantes de los perros', kw: 'cumpleaños amantes de los perros', dest: 'amante de los perros', grupo: 'especiales', emoji: '🐶', theme: 'perros', lead: 'La alegría leal de un perro refleja el mejor espíritu para celebrar un nuevo año de vida.\n\nFrases simpáticas y afectuosas pensadas para dog lovers.' },
  { slug: 'frases-de-cumpleanos-para-amantes-de-la-musica', label: 'Frases de cumpleaños para amantes de la música', kw: 'cumpleaños amantes de la música', dest: 'amante de la música', grupo: 'especiales', emoji: '🎵', theme: 'musica', lead: 'Para quien pone banda sonora a cada etapa de su vida, un saludo con guiños musicales acierta seguro.\n\nDedicatorias con buen ritmo, emoción y armonía.' },
  { slug: 'frases-de-cumpleanos-para-amantes-de-la-cocina', label: 'Frases de cumpleaños para amantes de la cocina', kw: 'cumpleaños amantes de la cocina', dest: 'amante de la cocina', grupo: 'especiales', emoji: '🍳', theme: 'cocina', lead: 'Quien cocina con cariño reúne a todos alrededor de la mesa y convierte fechas simples en fiesta.\n\nCelebrá su cumpleaños con saludos sabrosos y agradecidos.' },
];

const THEME_BANK = {
  dest_fem: {
    o: [
      'Qué lindo celebrar tu vida y agradecer la dulzura y la firmeza con que acompañás a quienes te queremos.',
      'En tu cumpleaños quiero recordarte cuánto valoramos tu escucha, tu risa y tu manera tan genuina de estar presente.',
      'Te deseo una vuelta al sol liviana, con salud, calma en casa y muchos motivos lindos para brindar.',
      'Ojalá este nuevo año te devuelva multiplicado todo el cuidado y el cariño que regalás cada día.',
    ],
    m: [
      'Tu compañía transforma cualquier reunión familiar en un espacio cálido donde todos se sienten cómodos.',
      'Celebrar tu historia es festejar la generosidad, la complicidad y tantos recuerdos hermosos compartidos.',
      'Que nunca te falten proyectos que te entusiasmen ni tiempo tranquilo para disfrutar tus gustos.',
    ],
    c: [
      '¡Muy feliz cumpleaños y abrazo grande!',
      'Que hoy te celebren con toda el alma.',
      'Por muchos años más compartiendo risas.',
    ],
  },
  dest_masc: {
    o: [
      'Hoy celebramos tu cumpleaños agradeciendo tu lealtad, tu humor y el respaldo firme que siempre brindás.',
      'Que este nuevo año venga cargado de salud, proyectos firmes y buenas sobremesas junto a los tuyos.',
      'Qué orgullo poder saludarte y festejar el buen camino que venís construyendo paso a paso.',
      'Te deseo un día tranquilo, rodeado de afecto sincero y cargado de excelentes noticias.',
    ],
    m: [
      'Siempre se agradece tener cerca a alguien derecho, confiable y dispuesto a tirar una mano.',
      'Tus anécdotas y tu buena disposición hacen que cada encuentro familiar valga todavía más.',
      'Ojalá los próximos meses te sorprendan con metas cumplidas y momentos de descanso real.',
    ],
    c: [
      '¡Feliz cumpleaños y un abrazo fuerte!',
      'Salud y lo mejor para este nuevo ciclo.',
      '¡Que pases un día excelente junto a tu gente!',
    ],
  },
  carta: {
    o: [
      'Me tomé un rato tranquilo para escribirte esta carta porque tu cumpleaños merece palabras con pausa y verdad.',
      'Hay personas a las que no basta mandarles un saludo rápido, y vos sos definitivamente una de ellas.',
      'Hoy quiero mirar hacia atrás con gratitud por todo lo compartido y decirte en voz clara cuánto significás en mi vida.',
      'Si pudiera resumir lo que te deseo este año en pocas líneas, sería paz en el corazón, salud plena y alegría cotidiana.',
    ],
    m: [
      'Aprendí muchísimo de tu forma de enfrentar los días difíciles sin perder la nobleza ni la cercanía con los tuyos.',
      'Cada charla honesta, cada abrazo a tiempo y cada gesto silencioso construyeron un lazo que atesoro profundamente.',
      'Ojalá cuando leas estas líneas sientas cuánto orgullo, respeto y cariño te tenemos quienes caminamos cerca.',
    ],
    c: [
      'Con gratitud eterna, feliz cumpleaños.',
      'Te abrazo fuerte hoy y siempre.',
      'Gracias por ser parte tan valiosa de mi historia.',
    ],
  },
  edad: {
    o: [
      'Cumplir {EDAD} años es una invitación preciosa a celebrar lo aprendido y abrir la puerta a nuevas experiencias.',
      '¡Felices {EDAD}! Que esta etapa te encuentre con energía renovada, salud y rodeado de afecto verdadero.',
      'Llegar a los {EDAD} años trae una mezcla única de ilusión, carácter y ganas de disfrutar cada mes con sentido.',
      'Brindo por tus {EDAD} años y por todas las metas lindas que estás por alcanzar.',
    ],
    m: [
      'Ojalá este nuevo número sume risas francas, decisiones valientes y momentos tranquilos que recuerdes siempre.',
      'Disfrutá el presente sin compararte con nadie: tu ritmo propio es tu mayor fortaleza.',
      'Que nunca te falten buena compañía, planes que te entusiasmen ni razones para sentir orgullo.',
    ],
    c: [
      '¡Muy felices {EDAD} años!',
      'Que sea un año inolvidable en todo sentido.',
      'Abrazo grande en esta hermosa etapa.',
    ],
  },
  fe: {
    o: [
      'Hoy doy gracias a Dios por tu vida y pido que Su paz custodie cada paso que des en este nuevo año.',
      'Que el Señor te colme de salud, sabiduría y alegría serena en tu cumpleaños y durante los meses que vienen.',
      'Elevo una oración agradecida por tu presencia, pidiendo fortaleza para tus proyectos y amparo para tu hogar.',
      'Que la luz de la fe ilumine tus decisiones y te haga sentir acompañado siempre.',
    ],
    m: [
      'En cada etapa tuya se nota una gracia especial para sostener, aconsejar y amar con paciencia.',
      'Confío en que este nuevo ciclo traerá respuestas oportunas, consuelo en los desafíos y abundantes motivos de gratitud.',
      'Que nunca falten manos solidarias ni calma en tu corazón frente a lo cotidiano.',
    ],
    c: [
      'Muchas bendiciones y muy feliz cumpleaños.',
      'Que Dios te guarde y te haga sonreír cada día.',
      'Con fe y cariño en esta fecha especial.',
    ],
  },
  aniv: {
    o: [
      'Celebrar otro año de casados es festejar las decisiones diarias de cuidarse, escucharse y seguir eligiéndose.',
      'Qué hermoso ver cómo su historia se vuelve más firme, cómplice y cálida con el paso del tiempo.',
      'Hoy brindamos por el amor real que construyen juntos, hecho de respeto, humor y equipo.',
      'Feliz aniversario: ojalá este nuevo año compartido multiplique la ternura y los buenos proyectos.',
    ],
    m: [
      'Las parejas que duran no evitan las curvas: aprenden a transitarlas tomadas de la mano.',
      'Su ejemplo recuerda que los pequeños gestos cotidianos valen más que cualquier promesa exagerada.',
      'Que nunca falten charlas sinceras, cenas especiales ni ganas de seguir soñando juntos.',
    ],
    c: [
      '¡Muy feliz aniversario y larga vida juntos!',
      'Salud por muchos capítulos más compartidos.',
      'Con cariño y admiración en su fecha.',
    ],
  },
  oficio: {
    o: [
      'En su día quiero reconocer la dedicación, el criterio y el profesionalismo con que ejercés esta vocación.',
      'Qué valioso es contar con personas comprometidas que hacen su trabajo con seriedad y trato humano.',
      'Felicitaciones en tu fecha profesional: detrás de cada logro hay estudio, constancia y pasión real.',
      'Te deseo una jornada de reconocimiento sincero, buenos proyectos y satisfacción por el camino hecho.',
    ],
    m: [
      'Tu aporte diario mejora resultados y también vuelve más agradable trabajar en equipo.',
      'Ojalá este nuevo año traiga desafíos motivadores, clientes respetuosos y equilibrio para disfrutar la vida.',
      'Se nota cuando alguien disfruta lo que hace y busca superarse sin perder la cercanía.',
    ],
    c: [
      '¡Muy feliz día y gracias por tu labor!',
      'Éxitos merecidos en cada nuevo proyecto.',
      'Un saludo cordial y respetuoso hoy.',
    ],
  },
  hito: {
    o: [
      'Qué emoción enorme celebrar este gran paso que tanto esfuerzo, paciencia e ilusión llevó construir.',
      'Hoy tenés motivos de sobra para sentir orgullo: este logro refleja tu constancia y tu valentía.',
      'Brindo por este nuevo comienzo lleno de aprendizaje, crecimiento y alegrías bien ganadas.',
      'Felicitaciones sinceras por dar este salto tan importante con cabeza firme y corazón despierto.',
    ],
    m: [
      'Detrás de cada noticia linda hubo jornadas largas y dudas superadas que hoy cobran todo sentido.',
      'Tomate un momento para saborear el logro antes de correr hacia el próximo objetivo.',
      'Que esta etapa nueva supere tus expectativas y te rodee de gente que celebre tu éxito.',
    ],
    c: [
      '¡Enhorabuena y muchos éxitos!',
      'Orgullo enorme por verte avanzar así.',
      'Que disfrutes muchísimo esta nueva etapa.',
    ],
  },
  duelo: {
    o: [
      'En esta fecha sensible, nos acercamos con respeto y cariño para honrar una vida que dejó huellas profundas.',
      'Recordar a quien ya no está es agradecer en silencio cada risa compartida y el amor que permanece.',
      'Hoy elevamos un pensamiento sereno en su memoria, acompañando a la familia con discreción y afecto.',
      'Aunque el calendario marque ausencia, el cariño verdadero y los buenos recuerdos siguen muy vivos.',
    ],
    m: [
      'Hablar con calma de sus gestos y costumbres ayuda a sostener la nostalgia sin apurar el corazón.',
      'No hay frases que borren la falta, pero sí palabras honestas que abrazan con respeto.',
      'Que la paz de los recuerdos bonitos traiga un poco de alivio en este día.',
    ],
    c: [
      'Siempre en nuestra memoria con respeto.',
      'Un abrazo sereno para toda la familia.',
      'Su recuerdo permanece vivo en cada corazón.',
    ],
  },
  distancia: {
    o: [
      'Aunque los kilómetros hoy impidan el abrazo en persona, este saludo viaja cargado de cariño cercano.',
      'La distancia física cambia los horarios, pero no toca ni un milímetro el lugar que ocupás en mi vida.',
      'En tu cumpleaños brindo desde acá deseándote salud, calma y un reencuentro bien pronto.',
      'Ojalá sientas hoy nuestro abrazo atravesando la pantalla para acompañarte en todo tu festejo.',
    ],
    m: [
      'Contar los días para volver a sentarnos frente a frente hace que la espera resulte más linda.',
      'Que en el lugar donde hoy celebrás te rodee gente amable que sume alegría a tu jornada.',
      'Mientras tanto, seguimos celebrando tus logros y compartiendo el cariño de siempre.',
    ],
    c: [
      'Feliz cumpleaños a distancia con todo mi afecto.',
      '¡Brindamos por el próximo reencuentro!',
      'Siempre cerca de corazón en tu día.',
    ],
  },
  gatos: {
    o: [
      'Que tu cumpleaños tenga la calma de una siesta felina al sol y ronroneos cerca todo el día.',
      'Para alguien que entiende el lenguaje silencioso de los gatos: te deseo un año suave, libre y feliz.',
      'Brindo por un nuevo ciclo sin apuros, con manta tibia, hogar sereno y compañía con bigotes.',
    ],
    m: [
      'Ojalá la vida te regale momentos tan reconfortantes como un gato eligiendo sentarse justo a tu lado.',
      'Salud, alegría y muchos años compartiendo mimos con tus compañeros felinos.',
    ],
    c: [
      '¡Feliz cumpleaños con ronroneos y cariño!',
      'Por un año tan elegante y sereno como un gato feliz.',
    ],
  },
  perros: {
    o: [
      'Te deseo un cumpleaños tan entusiasta y leal como el saludo de un perro cuando volvés a casa.',
      'Brindo por un año lleno de paseos largos, salud firme y alegría sincera de cuatro patas.',
      'Que cada día te regale la ternura simple y el cariño incondicional que tanto te acompaña.',
    ],
    m: [
      'Quien ama a los perros sabe valorar la lealtad, la risa fácil y las caminatas al aire libre.',
      'Ojalá nunca falten tardes de parque, buenas noticias y patitas felices festejando con vos.',
    ],
    c: [
      '¡Muy feliz cumpleaños y grandes paseos este año!',
      'Abrazos grandes para vos y tu mejor amigo peludo.',
    ],
  },
  musica: {
    o: [
      'Que este cumpleaños suene a tu canción favorita y marque el inicio de un año con gran armonía.',
      'Brindo por nuevos acordes, melodías que emocionen y momentos inolvidables en tu banda sonora.',
      'Te deseo un nuevo ciclo con buen ritmo, salud y muchas razones para subir el volumen de la alegría.',
    ],
    m: [
      'Tu pasión por la música vuelve más lindas las reuniones y le da color a cada etapa compartida.',
      'Ojalá cada mes traiga recitales memorables, discos descubiertos y calma interior.',
    ],
    c: [
      '¡Feliz cumpleaños y que nunca falte la música!',
      'Por un año afinado y lleno de alegría.',
    ],
  },
  cocina: {
    o: [
      'Que tu cumpleaños tenga aroma a receta casera, mesa llena y gente querida disfrutando cada bocado.',
      'Hoy te toca descansar del delantal y dejar que te celebren como tan bien sabés agasajar a otros.',
      'Brindo por un año con ingredientes frescos, proyectos sabrosos y sobremesas interminables.',
    ],
    m: [
      'Cocinar con cariño es un idioma de amor que siempre agradecemos quienes nos sentamos a tu mesa.',
      'Ojalá cada nueva receta te salga increíble y tengas mil motivos para levantar la copa.',
    ],
    c: [
      '¡Muy feliz cumpleaños y buen provecho en tu día!',
      'Por otro año delicioso junto a tu gente.',
    ],
  },
};

const titleAdjs = [
  'Alegría sincera', 'Calidez real', 'Buenos deseos', 'Abrazo cercano',
  'Gratitud profunda', 'Luz serena', 'Orgullo limpio', 'Afecto genuino',
  'Sonrisa franca', 'Ternura simple', 'Esperanza linda', 'Paz cotidiana',
  'Respeto hondo', 'Fuerza amable', 'Brindis honesto', 'Palabras claras',
  'Recuerdo tibio', 'Calma verdadera', 'Gesto amable', 'Cariño firme',
  'Mirada luminosa', 'Paso seguro', 'Voz cercana', 'Alma tranquila',
  'Risa compartida', 'Sueños nuevos', 'Camino lindo', 'Instante feliz',
  'Detalle especial', 'Vínculo fuerte', 'Historia viva', 'Corazón abierto',
];
const titleComps = [
  'en tu fecha', 'hoy y siempre', 'en este ciclo', 'para compartir',
  'de corazón', 'junto a los tuyos', 'con gratitud', 'en tu día especial',
  'para recordar', 'sin rodeos', 'con cariño real', 'para celebrar',
];

const g29Records = [];
const metaTails = [
  ' Mensajes listos para copiar, editar con tu firma y enviar hoy.',
  ' Opciones naturales para tarjeta impresa, estado o mensaje privado.',
  ' Textos completos en una sola lectura sin recortes ni clichés.',
  ' Elegí el tono que mejor encaje y personalizá el nombre en vivo.',
];

G29_HUBS.forEach((h, hi) => {
  if (existingSlugs.has(h.slug)) throw new Error('Collision slug: ' + h.slug);
  if (existingKeywords.has(norm(h.kw))) throw new Error('Collision kw: ' + h.kw);

  let meta = `${h.label}: ${h.lead.split('\n\n')[0]}`;
  if (meta.length > 158) meta = `${h.label}: dedicatorias claras y humanas para copiar, editar y compartir con quienes más querés hoy.`;
  let ti = hi % metaTails.length;
  while (meta.length < 122) {
    meta += metaTails[ti % metaTails.length];
    ti++;
  }
  if (meta.length > 164) meta = meta.slice(0, 161).replace(/\s+\S*$/, '') + '.';

  g29Records.push({
    tipo: 'hub',
    slug: h.slug,
    destinatario: h.dest,
    cabecera: 'publicación orgánica g29',
    modificador: h.slug,
    keyword: h.kw,
    titulo: h.label.length <= 60 ? h.label : h.label.slice(0, 57).replace(/\s+\S*$/, ''),
    h1: h.label,
    meta,
    emoji: h.emoji,
    lead: h.lead,
    grupo: h.grupo,
    creado: '2027-01-04',
    actualizado: '2027-01-04',
    seoTitulo: `Ideas para ${h.label.charAt(0).toLowerCase() + h.label.slice(1)}`,
    seoTexto: `Elegir ${h.label.charAt(0).toLowerCase() + h.label.slice(1)} resulta más sencillo cuando partís de un tono honesto y lo personalizás con un detalle propio.\n\nRecorré todas las dedicatorias en una sola página para copiar, adaptar en vivo o compartir como tarjeta.`,
  });

  const bank = THEME_BANK[h.theme];
  const target = 30 + (hi % 7); // 30..36 msgs
  const destShort = h.dest.split(' ').slice(0, 2).join(' ');
  const msgTitlesLocal = new Set();

  for (let i = 0; i < target; i++) {
    let t = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const a = titleAdjs[(i * 3 + hi + attempt) % titleAdjs.length];
      const c = titleComps[(i + hi * 2 + attempt * 3) % titleComps.length];
      const cand = attempt % 2 === 0
        ? `${a} para ${destShort} ${c}`
        : `${a} ${c} para ${destShort}`;
      const nt = norm(cand);
      if (!existingMsgTitles.has(nt) && !msgTitlesLocal.has(nt) && cand.split(/\s+/).length >= 4 && cand.split(/\s+/).length <= 12) {
        t = cand;
        existingMsgTitles.add(nt);
        msgTitlesLocal.add(nt);
        break;
      }
    }
    if (!t) {
      t = `${titleAdjs[i % titleAdjs.length]} para ${destShort} opción ${i + 1}`;
      existingMsgTitles.add(norm(t));
    }

    const rep = (s) => (h.edad ? s.replaceAll('{EDAD}', h.edad) : s);
    const o = rep(bank.o[(i + hi) % bank.o.length]);
    const m = rep(bank.m[(i * 2 + hi) % bank.m.length]);
    const c = rep(bank.c[(i + hi * 2) % bank.c.length]);

    g29Records.push({
      tipo: 'mensaje',
      slug: `${h.slug}-m-${i + 1}`,
      categoria: h.slug,
      destinatario: h.dest,
      titulo: t,
      texto: `${o}\n\n${m}\n\n${c}`,
      creado: '2027-01-04',
      actualizado: '2027-01-04',
    });
  }
});

fs.writeFileSync('data/categorias/g29-nuevas-variaciones.json', JSON.stringify(g29Records, null, 2));
console.log(`g29 created: ${G29_HUBS.length} hubs, ${g29Records.length - G29_HUBS.length} msgs`);
