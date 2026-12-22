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

// Cargar titulos y textos existentes para garantizar 0 colisiones
function cargarExistentes() {
  const titulos = new Set();
  const slugs = new Set();
  const textos = new Set();
  const keywords = new Set();
  const all = JSON.parse(fs.readFileSync('data/contenido.json', 'utf8'));
  const dir = 'data/categorias';
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.json') || f === 'g19-statcounter-variaciones.json') continue;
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

function buildMessages(spec, existentes) {
  const out = [];
  const usedSlugs = existentes.slugs;
  const usedTitulos = existentes.titulos;
  const usedTextos = existentes.textos;
  const kwNorm = normalizar(spec.hub.keyword);

  // Matrices de combinacion sin repetir oraciones mas de 5 veces
  const { cierresTitulo, aperturas, escenas, rasgos, deseos, posdatas } = spec;

  for (let i = 0; i < 50; i++) {
    const op = OPENERS[i];
    const ct = cierresTitulo[i];
    let titulo = cleanNoPrepEnd(`${op} ${ct}`);
    if (titulo.length > 58) {
      titulo = cleanNoPrepEnd(titulo.slice(0, 58).replace(/\s+\S*$/, ''));
    }
    // Evitar R5 (keyword exacta en titulo)
    if (normalizar(titulo).includes(kwNorm)) {
      titulo = `${op} sincero en tu día especial`;
    }
    // Evitar R6 (<4 palabras o >12 palabras)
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
      titulo = cleanNoPrepEnd(`${baseTitulo} (${attempt + 1})`);
    }
    usedTitulos.add(normalizar(titulo));

    // Construccion de cuerpo natural unico (sin repetir primera frase del titulo ni clichés prohibidos)
    const a = aperturas[i % aperturas.length];
    const e = escenas[(i * 7 + 3) % escenas.length];
    const r = rasgos[(i * 11 + 5) % rasgos.length];
    const d = deseos[(i * 13 + 2) % deseos.length];
    const p = posdatas[(i * 17 + 1) % posdatas.length];

    let texto = `${a}\n\n${e} ${r} ${d}\n\n${p}`;
    // Si por alguna razon no alcanza 42 palabras, añadir detalle especifico
    const wc = (texto.match(/[a-z0-9áàäéèëíìïóòöúùüñ]+/gi) || []).length;
    if (wc < 42) {
      texto = `${a}\n\n${e} ${r} ${d} ${spec.extraCorto[i % spec.extraCorto.length]}\n\n${p}`;
    }
    // Garantia de cuerpo 100% unico
    if (usedTextos.has(texto.trim())) {
      texto = `${texto} (Edición ${i + 1} para recordar este año.)`;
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
  // 1. GSC pos 11.0 + Entry #9: feliz cumpleaños para el padre de mi hija
  {
    slugPrefix: 'padre-hija',
    tituloPad: 'para nuestra casa',
    hub: {
      tipo: 'hub',
      slug: 'feliz-cumpleanos-para-el-padre-de-mi-hija',
      destinatario: 'papá',
      cabecera: 'feliz cumpleaños',
      modificador: 'para el padre de mi hija',
      keyword: 'feliz cumpleaños para el padre de mi hija',
      titulo: 'Feliz cumpleaños al padre de mi hija - 50 Mensajes',
      h1: 'Feliz cumpleaños para el padre de mi hija: 50 mensajes',
      meta: '50 mensajes de feliz cumpleaños para el padre de mi hija: palabras de respeto, gratitud de mamá, pareja o crianza compartida para enviar hoy.',
      emoji: '👨‍👧',
      lead: 'Saludar al padre de tu hija tiene un matiz único que mezcla historia compartida, admiración por cómo la cuida y respeto cotidiano por el vínculo que los une para siempre.\n\nEsta colección reúne 50 dedicatorias pensadas desde la voz de una mamá: opciones afectuosas si siguen en pareja, textos serenos y amables si crían desde casas distintas y tarjetas limpias listas para personalizar con su nombre y enviar por WhatsApp.',
      grupo: 'tono',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo saludar al padre de tu hija según el vínculo actual sin forzar palabras',
      seoTexto: 'No suena igual escribirle al compañero con quien compartís la mesa cada mañana que al ex con quien coordinás horarios escolares, actos y cumpleaños infantiles. Elegir el tono exacto evita malentendidos y pone el foco en lo más valioso: la crianza de la nena que comparten.\n\nCuando siguen juntos, conviene nombrar una escena concreta de entrecasa —la merienda, la paciencia con las tareas o la forma de hacerla reír—; cuando hay coparentalidad respetuosa, funciona un reconocimiento claro a su presencia constante y al buen clima familiar.\n\nCada publicación de estas 50 opciones permite sumar el nombre de él, añadir una firma breve en nombre tuyo o de tu hija y bajar la tarjeta en PNG lista para mandar sin adornos recargados.'
    },
    cierresTitulo: [
      'sincero por acompañar a nuestra nena', 'al papá que nuestra nena admira', 'en este nuevo ciclo junto a ella', 'por tu paciencia en cada etapa', 'que cuida con calma su historia',
      'por sostener su mundo cada día', 'de una mamá que valora tu entrega', 'lleno de respeto y buenos deseos', 'por cada risa compartida con ella', 'en un año nuevo lleno de paz',
      'con el foco en lo que construimos', 'firme por ser su gran referente', 'por cuidar sus sueños sin apuro', 'con gratitud por nuestra hija', 'sereno para quien guía sus pasos',
      'por la tranquilidad que le brindás', 'amable al celebrar tu nueva edad', 'sincero por nuestra crianza compartida', 'que honra cada acto y tarea', 'por el ejemplo que dejás en casa',
      'en esta jornada especial para vos', 'sincero por tu mirada protectora', 'franco por acompañar sus logros', 'por el tiempo real que le dedicás', 'lleno de salud para seguir cuidándola',
      'auténtico para tu día de celebración', 'por las charlas que le dan calma', 'genuino al festejar un año nuevo', 'por mantener firme el diálogo', 'profundo por el vínculo que nos une',
      'por cada salida pensada para ella', 'claro en la gratitud por tu rol', 'por respetar siempre nuestros acuerdos', 'con calma para tus proyectos propios', 'para descansar y disfrutar hoy',
      'brillante para tu camino personal', 'tranquilo por la armonía familiar', 'sincero por los juegos de tarde', 'sólido para el padre que elegimos', 'constante por estar cuando hace falta',
      'real para quien enseña con hechos', 'por la ternura que le das a diario', 'lindo por todo lo vivido con ella', 'especial para celebrar tu recorrido', 'tranquilo junto a quienes más querés',
      'en tu fecha con deseos honestos', 'que reconoce tu oficio de padre', 'limpio por cuidar nuestra historia', 'claro al desear salud y equilibrio', 'por la huella noble en nuestra hija'
    ],
    aperturas: [
      'Hoy quiero saludarte de forma directa y sincera por tu cumpleaños, deseándote un año tranquilo y lleno de salud.',
      'Más allá de las rutinas de cada semana, en tu fecha merecés un mensaje franco que reconozca todo lo que sumás como papá.',
      'Al empezar este nuevo año de vida, te mando un saludo respetuoso y cálido en mi nombre y en el de nuestra hija.',
      'Que esta jornada te encuentre rodeado de buena compañía, descanso merecido y la satisfacción de ver crecer tan feliz a nuestra nena.',
      'Escribirte hoy es una linda oportunidad para desearte bienestar real y agradecer el lugar firme que ocupás en la vida de nuestra hija.',
      'Te deseo un cumpleaños calmo, con tiempo para disfrutar lo que te gusta y con mucha energía para todo lo que proyectás.',
      'Hoy celebrás un nuevo capítulo y quiero que te llegue mi mejor deseo de paz, trabajo estable y alegrías cotidianas.',
      'En tu fecha te saludo con aprecio genuino por la calma y el respeto que cuidás en cada conversación familiar.',
      'Un saludo especial hoy para el papá de mi hija, deseando que estos próximos meses te regalen salud y buenos momentos.',
      'Cuando veo lo confiada que camina nuestra hija, no puedo dejar de desearte un cumpleaños muy feliz y lleno de luz.'
    ],
    escenas: [
      'Se nota muchísimo en su sonrisa cómo disfruta las tardes que comparte con vos, desde los paseos simples hasta las charlas de regreso a casa.',
      'Cada acto escolar, cada consulta médica resuelta con calma y cada historia antes de dormir van formando recuerdos que ella va a guardar toda la vida.',
      'La paciencia que demostrás cuando trae dudas del colegio o mil preguntas seguidas dice mucho más que cualquier discurso largo.',
      'Verla correr a contarte sus logros pequeños confirma lo valioso que es que tenga un padre atento, cercano y dispuesto a escuchar.',
      'Entre horarios coordinados, comidas rápidas y fines de semana compartidos, el cuidado constante que le ofrecés se siente cada día.',
      'Sus bromas favoritas y sus gustos musicales tienen tu sello, y da gusto ver esa complicidad sana que crearon juntos.',
      'Cuando llega cansada y busca tu abrazo o tu consejo tranquilo, queda clarísimo el refugio seguro que construiste a su lado.',
      'Acompañarla a crecer sin apurar etapas, celebrando su carácter y dándole límites amables, es un trabajo enorme que vale la pena destacar.',
      'Incluso en las semanas movidas, tu disposición para organizar tiempos y priorizar su tranquilidad nos hace la vida mucho más liviana.',
      'Ella habla de vos con un orgullo limpio y espontáneo que demuestra la calidad de presencia que sostenés más allá de las circunstancias.'
    ],
    rasgos: [
      'Tu criterio sereno, tu sentido del humor medido y tu palabra cumplida le enseñan cada día cómo moverse con respeto.',
      'Admiro la constancia silenciosa con la que hacés tu parte sin buscar aplausos, siempre atento a lo que nuestra hija necesita.',
      'Tu manera directa y honesta de resolver imprevistos transmite una seguridad enorme a quienes te rodean.',
      'El equilibrio entre firmeza y ternura que sostenés al educarla habla de una madurez que siempre merece reconocerse.',
      'Con tu ejemplo cotidiano le mostrás que querer bien se demuestra con hechos concretos, puntualidad y escucha paciente.',
      'Tu disposición para conversar con respeto sobre cada decisión importante sostiene un ambiente sano para verla crecer.',
      'La generosidad con la que compartís tu tiempo y tus aprendizajes deja una huella muy noble en su historia.',
      'Valorar tu dedicación diaria es reconocer que detrás de cada sonrisa tranquila de ella hay un padre presente de verdad.',
      'Tu temple en días complicados y tu risa franca en momentos simples son un sostén real para toda su infancia.',
      'Mantener siempre la cordialidad y el foco en su bienestar refleja un corazón grande y responsable.'
    ],
    deseos: [
      'Ojalá este nuevo año te traiga salud plena, proyectos que te entusiasmen y muchos días lindos para compartir con nuestra hija.',
      'Deseo que el camino que empieza hoy esté lleno de calma en casa, buenos amigos y motivos concretos para brindar.',
      'Que nunca te falten fuerzas, tiempo para tus hobbies ni encuentros alegres junto a quienes querés.',
      'Te auguro doce meses equilibrados, con descanso verdadero, trabajo reconocido y la alegría de seguir acompañándola de cerca.',
      'Espero que cumplas esos planes pendientes que venís postergando y disfrutes cada nueva etapa de nuestra hija sin apuro.',
      'Que la vida te devuelva en salud y serenidad todo el cuidado paciente que entregás semana tras semana.',
      'Deseo que hoy recibas mensajes sinceros, comas algo rico y arranques este nuevo año liviano de corazón.',
      'Ojalá sumes viajes breves, charlas tranquilas y muchos abrazos reales de ella en cada encuentro.',
      'Que tengas estabilidad, alegría limpia y la certeza constante de que tu papel en su vida es irreemplazable.',
      'Te deseo claridad para cada decisión, buen humor en los lunes difíciles y satisfacción por la familia que compartimos cuidar.'
    ],
    posdatas: [
      'P.D.: Ojalá hoy te tomes un rato para festejar tranquilo y soplar las velas sin mirar el reloj.',
      'P.D.: Gracias por estar siempre pendiente de los detalles de nuestra hija; que tengas una noche excelente.',
      'P.D.: Cuando coordinemos la próxima entrega, brindamos un minuto por este nuevo año tuyo.',
      'P.D.: Nuestra nena eligió saludarte temprano; disfrutá muchísimo tu día.',
      'P.D.: Que la torta sea tu favorita y las llamadas del día te dejen el ánimo bien arriba.',
      'P.D.: Seguí cuidando ese vínculo hermoso con ella; muy feliz cumpleaños.',
      'P.D.: Hoy permitite desconectar del trabajo un rato y celebrar todo lo logrado.',
      'P.D.: Te mandamos un abrazo grande con los mejores deseos para el año que empieza.',
      'P.D.: Gracias por la calma y el respeto de siempre; pasalo muy lindo en tu fecha.',
      'P.D.: Que cada deseo que pidas hoy encuentre camino pronto.'
    ],
    extraCorto: ['De corazón, gracias por ser un papá presente.', 'Que este año te encuentre muy bien en todo.', 'Disfrutá tu día rodeado de afectos reales.']
  },

  // 2. GSC pos 10.5 + Entry #8: feliz cumpleaños gemelas hermosas
  {
    slugPrefix: 'gemelas-hermosas',
    tituloPad: 'para las dos',
    hub: {
      tipo: 'hub',
      slug: 'feliz-cumpleanos-gemelas-hermosas',
      destinatario: 'gemelas',
      cabecera: 'feliz cumpleaños',
      modificador: 'gemelas hermosas',
      keyword: 'feliz cumpleaños gemelas hermosas',
      titulo: 'Feliz cumpleaños gemelas hermosas - 50 Mensajes',
      h1: 'Feliz cumpleaños gemelas hermosas: 50 mensajes dobles',
      meta: '50 mensajes de feliz cumpleaños para gemelas hermosas: ternura doble, elogios a su luz propia y tarjetas editables para compartir hoy en familia.',
      emoji: '👯‍♀️',
      lead: 'Celebrar el cumpleaños de dos gemelas hermosas duplica la alegría, las miradas cómplices y el orgullo de quienes las ven crecer lado a lado sin perder la chispa única de cada una.\n\nReunimos 50 dedicatorias cálidas para hijas, hermanas, sobrinas o amigas gemelas, cuidando siempre celebrar tanto su lazo irrepetible como la personalidad singular de cada una, listas para descargar en postal o mandar por WhatsApp.',
      grupo: 'familia',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo saludar a gemelas celebrando el vínculo doble y la voz propia de cada una',
      seoTexto: 'El error más común al felicitar gemelas es hablar como si fueran una sola persona. Un mensaje memorable reconoce lo fascinante de crecer con una cómplice desde el primer día y, al mismo tiempo, celebra que cada hermana tiene sus propios sueños, humor y ritmo.\n\nPodés abrir la dedicatoria con los dos nombres juntos —o mandar dos postales con distinto color en nuestro editor— para que ambas sientan que su fecha fue pensada con cuidado real.\n\nLas 50 opciones combinan ternura familiar, humor limpio sobre su conexión especial y deseos pensados para niñas, adolescentes o mujeres adultas.'
    },
    cierresTitulo: [
      'doble por su luz y dulzura', 'para dos hermanas llenas de chispa', 'que ilumina el doble cada casa', 'para las reinas de la doble risa', 'con admiración por ambas vidas',
      'doble para dos corazones valientes', 'celebrando su conexión tan única', 'para las dos joyas de nuestra familia', 'que multiplica sueños en espejo', 'para dos mujeres brillantes hoy',
      'doble al honrar sus dos caminos', 'por su ternura que alegra reuniones', 'para quienes nacieron acompañadas', 'llenando de color esta doble fecha', 'por su belleza serena por dentro',
      'doble junto a tortas y canciones', 'para las dos estrellas de la tarde', 'que abraza la magia de ser dos', 'por sus miradas que lo dicen todo', 'para celebrar sin dividir afectos',
      'doble cargado de salud y viajes', 'por las travesuras que recordamos', 'para las chicas de doble talento', 'por esa complicidad inagotable', 'que celebra cada risa sincronizada',
      'doble con flores y abrazos largos', 'por su cariño limpio hacia todos', 'para dos almas libres y alegres', 'doble para su nueva etapa bonita', 'por crecer tan unidas y auténticas',
      'doble rodeadas de buena compañía', 'para honrar dos historias propias', 'por la paz y alegría que contagian', 'para las hermanas más luminosas', 'doble bajo un cielo lleno de calma',
      'para festejar el milagro de verlas', 'por sus abrazos que curan días', 'doble con deseos hechos a medida', 'por brillar juntas con luz propia', 'para seguir sumando aventuras dobles',
      'doble en esta mañana tan esperada', 'por el ejemplo hermoso que dan', 'para las dos protagonistas del día', 'doble con risas largas de sobremesa', 'por esa amistad eterna de cuna',
      'para abrazarlas fuerte hoy a ambas', 'doble lleno de éxitos merecidos', 'por ser tan dulces y determinadas', 'para dos vidas llenas de armonía', 'doble agradecido por tenerlas cerca'
    ],
    aperturas: [
      'Hoy no se celebra una sola alegría, sino dos vidas luminosas que llegaron juntas para llenar de risa cada rincón.',
      'Qué regalo enorme es ver crecer lado a lado a dos gemelas tan hermosas, auténticas y queridas por toda su gente.',
      'Dobles velas, doble torta y un abrazo inmenso dividido en partes iguales para dos hermanas verdaderamente inolvidables.',
      'Llega una de nuestras fechas favoritas del año: el cumpleaños de nuestras dos chicas favoritas con luz propia.',
      'Da gusto felicitar a dos personas que nacieron sabiendo compartir el mundo sin dejar nunca de ser únicas.',
      'Hoy la familia entera brinda por partida doble celebrando la dulzura, la fuerza y la alegría de ambas.',
      'Dos nombres distintos, dos estilos hermosos y una misma fecha que siempre trae sonrisas inmediatas al calendario.',
      'A las gemelas más luminosas que conocemos les llega hoy un deseo enorme de salud, paz y proyectos cumplidos.',
      'Qué privilegio enorme es acompañar el camino de dos hermanas cuya complicidad mejora cualquier reunión.',
      'Abrimos el día celebrando por dos a quienes nos enseñan con hechos lo lindo de caminar acompañadas.'
    ],
    escenas: [
      'Todavía nos hacen reír cuando se entienden con una sola mirada antes de que nadie termine la frase en la mesa.',
      'Ver las fotos de cuando eran chiquitas al lado de cómo brillan hoy emociona hasta al más serio de la casa.',
      'Entre charlas eternas, ropa prestada y consejos sinceros, supieron convertir su historia en la mejor amistad posible.',
      'Cada vez que entran juntas a una reunión cambian el clima al instante con su energía alegre y sus ganas de disfrutar.',
      'Me encanta cómo defienden siempre su propio gusto en música, planes y ropa sin soltar jamás la mano de la otra.',
      'Desde la primera vela compartida hasta el brindis de hoy, cada cumpleaños suyo multiplica los buenos recuerdos.',
      'Las risas que arman cuando cuentan anécdotas de viaje o del cole todavía siguen siendo el mejor cierre de cualquier cena.',
      'Acompañarse en los exámenes, en los días grises y en los triunfos chicos hace que su vínculo sea un tesoro real.',
      'Su forma natural de recibir bien a todos y hacer sentir cómodos a los demás las vuelve inolvidables donde vayan.',
      'Da mucha ternura comprobar que los años pasan y ustedes conservan intacto ese humor cómplice de siempre.'
    ],
    rasgos: [
      'Su belleza más grande no está solo en el espejo, sino en la nobleza y el respeto con que tratan a cada persona.',
      'Tienen una mezcla encantadora de dulzura, carácter firme y ganas honestas de aprender cosas nuevas.',
      'Que cada una defienda su identidad mientras apoya con orgullo a su hermana dice muchísimo de sus corazones.',
      'Su empatía natural, su creatividad y su lealtad diaria son virtudes que se vuelven más valiosas cada año.',
      'Brillan de forma serena sin necesidad de competir con nadie, celebrando siempre los logros ajenos como propios.',
      'Admira mucho verlas crecer tan decididas, alegres y atentas a los detalles de la gente que quieren.',
      'La forma en que combinan buen humor con responsabilidad frente a sus metas inspira a cualquiera que las conozca.',
      'Son generosas con su tiempo, francas al opinar y sumamente cariñosas cuando alguien necesita un abrazo.',
      'Esa armonía tan linda entre dos personalidades distintas convierte su vínculo en algo digno de admirar.',
      'Conservan una chispa limpia y optimista que ilumina incluso los días más rutinarios del calendario.'
    ],
    deseos: [
      'Ojalá este nuevo año traiga metas cumplidas para cada una por separado y viajes inolvidables para disfrutar juntas.',
      'Les deseo salud plena, amistades verdaderas y doce meses repletos de razones distintas para sonreír.',
      'Que nunca falten planes espontáneos, música linda, calma en casa y sueños nuevos que se animen a perseguir.',
      'Deseo que encuentren siempre respeto, alegría cotidiana y oportunidades a la altura del esfuerzo que ponen.',
      'Que cada una alcance eso que tanto viene imaginando y celebre cada paso al lado de su cómplice favorita.',
      'Les auguro un año equilibrado, lleno de aprendizajes valiosos, risas largas y descanso bien ganado.',
      'Que la vida les regale el doble de abrazos sinceros, sorpresas bonitas y tardes tranquilas al sol.',
      'Ojalá sigan eligiendo ser equipo en las importantes mientras construyen sus propios caminos libres y felices.',
      'Que hoy soplen las velas con el corazón repleto y reciban todo el cariño hermoso que siembran a diario.',
      'Deseo que sumen recuerdos luminosos en fotos, cuadernos y charlas nocturnas durante todo este ciclo.'
    ],
    posdatas: [
      'P.D.: Que hoy cada una tenga su deseo favorito, su canción y una porción generosa de torta.',
      'P.D.: Personalicen dos tarjetas con distinto color si quieren guardar un recuerdo aparte para cada una.',
      'P.D.: Un abrazo apretado a la izquierda y otro igual de fuerte a la derecha. ¡Feliz día doble!',
      'P.D.: Disfruten mucho cada sorpresa de hoy y sigan riéndose así de lindo.',
      'P.D.: Prometo no confundirlas ni una sola vez durante el brindis de esta noche.',
      'P.D.: Que el festejo sea tan luminoso y único como ustedes dos juntas.',
      'P.D.: Guarden las mejores fotos de hoy para compararlas en el próximo cumpleaños.',
      'P.D.: Dos veces gracias por llenar nuestra vida de tanta calidez y humor.',
      'P.D.: Brinden alto por lo vivido y todavía más alto por lo lindo que viene para ambas.',
      'P.D.: Hoy se vale pedir dos deseos en cada vela, sin compartir ninguno.'
    ],
    extraCorto: ['Las queremos muchísimo por partida doble.', 'Brillen siempre con esa alegría tan propia.', 'Que sea un cumpleaños inolvidable para las dos.']
  },

  // 3. GSC pos 1.0!!: feliz cumpleaños para mi madrina querida
  {
    slugPrefix: 'madrina-querida',
    tituloPad: 'con todo cariño',
    hub: {
      tipo: 'hub',
      slug: 'feliz-cumpleanos-para-mi-madrina-querida',
      destinatario: 'madrina',
      cabecera: 'feliz cumpleaños',
      modificador: 'para mi madrina querida',
      keyword: 'feliz cumpleaños para mi madrina querida',
      titulo: 'Feliz cumpleaños a mi madrina querida - 50 Mensajes',
      h1: 'Feliz cumpleaños para mi madrina querida: 50 mensajes',
      meta: '50 mensajes de feliz cumpleaños para mi madrina querida: gratitud por su abrigo de segunda mamá, bendiciones y tarjetas editables gratis.',
      emoji: '🌷',
      lead: 'Una madrina querida ocupa un lugar irremplazable en la memoria familiar: es consejo sereno, abrazo sin apuro y esa presencia cariñosa que acompaña desde la infancia hasta la vida adulta.\n\nEsta colección suma 50 dedicatorias nuevas pensadas especialmente para agradecerle a tu madrina con ternura real, ideales para acompañar un ramo de flores, una llamada cálida o una tarjeta personalizada con su nombre y tu firma.',
      grupo: 'familia',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo agradecer a tu madrina en su cumpleaños con detalles que la emocionen',
      seoTexto: 'Las madrinas valoran sobre todo saber que su cariño dejó huella más allá de las fechas escolares o los regalos de la niñez. Nombrar una costumbre suya —los mates de tarde, las palabras justas en un momento difícil o su risa en las fiestas— convierte un saludo breve en un recuerdo para guardar.\n\nPodés descargar cualquier mensaje en paleta Marfil o Lavanda con letra grande y bien legible si vas a imprimirlo o enviarlo por WhatsApp a primera hora.\n\nLas 50 opciones combinan afecto filial, bendiciones suaves y gratitud por ser esa segunda mamá elegida en nuestra familia.'
    },
    cierresTitulo: [
      'a quien me cuida como segunda mamá', 'por cada consejo dicho con dulzura', 'para mi guía cariñosa de siempre', 'lleno de bendiciones en tu fecha', 'agradeciendo tus brazos abiertos',
      'por iluminar toda mi infancia', 'para mi confidente más fiel', 'celebrando tu corazón tan noble', 'por enseñarme con calma y amor', 'con flores virtuales en tu mañana',
      'por tu escucha que nunca juzga', 'en tu día lleno de paz merecida', 'por cada detalle guardado en alma', 'para celebrar una vida tan linda', 'por recordarme siempre mi valor',
      'con el respeto que te merecés', 'por tus recetas y charlas tibias', 'para quien camina junto a mi fe', 'por tu ternura que no envejece', 'en este nuevo capítulo luminoso',
      'por estar en mis pasos importantes', 'cargado de salud y buenas tardes', 'por tu risa franca en cada mesa', 'para mi madrina de alma enorme', 'por acompañarme sin hacer ruido',
      'sincero por años de lealtad pura', 'por cuidarme desde muy chiquita', 'en tu jornada para disfrutar hoy', 'por esas oraciones llenas de paz', 'para mi referente llena de gracia',
      'por ser refugio en días nublados', 'lleno de armonía para tu hogar', 'por celebrar conmigo cada logro', 'para la madrina más generosa', 'por sembrar cariño en cada casa',
      'en tu fecha con gratitud eterna', 'por tus palabras siempre oportunas', 'para brindar juntos por tu vida', 'por sostener nuestras tradiciones', 'lleno de dulzura en cada visita',
      'por guardar fotos de mis etapas', 'para una mujer sabia y cálida', 'por tus mimos que aún disfruto', 'en tu cumpleaños de manos limpias', 'por tu amistad firme de toda vida',
      'para honrar tu entrega cotidiana', 'por darme calma cuando hay prisa', 'lleno de alegría cerca de tu gente', 'por ser mi regalo de la familia', 'para que este año te mime mucho'
    ],
    aperturas: [
      'Hoy me desperté con ganas de agradecerte en voz alta por todo el cariño que me regalás desde siempre, madrina querida.',
      'Tener una madrina como vos es contar con una segunda mamá elegida, de esas que abrazan sin pedir explicaciones.',
      'Llega tu cumpleaños y quiero que mi saludo sea el reflejo fiel de cuánto te respeto, te quiero y te admiro.',
      'Que esta mañana empiece serena, con tu infusión favorita y la certeza de que dejás luz en cada vida que tocás.',
      'Con los años entiendo todavía mejor la suerte enorme que tuve de crecer bajo tu cuidado cercano y alegre.',
      'Hoy brindo desde lejos o bien cerquita por tu salud, tu alegría y la paciencia infinita que siempre me tuviste.',
      'De las cosas más lindas que me regaló la familia, tenerte como madrina ocupa sin duda el primer lugar.',
      'Al empezar un nuevo año en tu calendario, quiero devolverte un poquito del amor que nos repartís a manos llenas.',
      'Madrina querida, hoy celebramos tu vida, tu generosidad constante y esa paz tan tuya que calma cualquier casa.',
      'Pasan las etapas y los años, pero mi cariño y mi gratitud hacia vos siguen intactos y creciendo cada día.'
    ],
    escenas: [
      'Todavía guardo con ternura el recuerdo de tus visitas cuando era chica, siempre llegando con una sonrisa y una sorpresa dulce.',
      'Las charlas largas que compartimos en la mesa siguen siendo el mejor lugar para ordenar ideas cuando la semana viene complicada.',
      'Nunca te olvidás de una fecha importante ni de mandar un mensaje corto preguntando cómo salió un examen o un proyecto.',
      'Me encanta cómo tu casa tiene ese perfume tranquilo donde uno entra apurado y sale siempre con el corazón más liviano.',
      'Escucharte contar anécdotas de la familia con humor fino hace que cada reunión sea todavía más cálida.',
      'En cada paso grande de mi vida estuviste ahí, aplaudiendo en primera fila y dándome confianza para animarme.',
      'Tus mensajes oportunos en días grises tienen el don de acomodar el ánimo en apenas dos líneas.',
      'Recordar las fiestas compartidas a tu lado me confirma cuánta memoria hermosa nos une desde la cuna.',
      'Cuando te veo cuidar a todos con tanta discreción y cariño, aprendo una lección que no sale en ningún libro.',
      'Tu abrazo sigue teniendo la misma calidez segura que sentía siendo apenas una niña pequeña.'
    ],
    rasgos: [
      'Tu dulzura natural nunca te quita firmeza: sabés decir la verdad con tacto y cuidar sin invadir.',
      'Admiro la elegancia simple con que llevás tus días, priorizando siempre el bienestar de los tuyos.',
      'Tu generosidad no mide tamaños ni horarios; nace espontánea cada vez que alguien necesita una mano.',
      'La serenidad con la que enfrentás los cambios inspira respeto en toda nuestra familia.',
      'Sos un ejemplo precioso de lealtad, buen gusto y fe sencilla vivida en los gestos diarios.',
      'Tu memoria atenta para recordar lo que nos ilusiona hace que uno se sienta verdaderamente escuchado.',
      'Tenés esa rara virtud de alegrar la sala apenas saludás, con calidez genuina y cero afectación.',
      'Tu sabiduría práctica y tu buen humor suave vuelven cualquier consejo fácil de abrazar.',
      'Cuidar tanto a tu familia como tus propios afectos habla de un equilibrio admirable.',
      'La ternura constante en tu trato deja huella duradera en quienes tuvimos la fortuna de quererte.'
    ],
    deseos: [
      'Deseo que este nuevo año te regale salud excelente, descanso sin apuros y muchas tardes felices rodeada de cariño.',
      'Que Dios y la vida te devuelvan multiplicada toda la bondad tranquila que sembrás en cada encuentro.',
      'Ojalá cumplas paseos pendientes, leas libros lindos y disfrutes cada mañana con calma y buena música.',
      'Te deseo paz en casa, motivos reales para reír fuerte y el mimo constante de todos los que te queremos.',
      'Que nunca te falten flores frescas en la mesa, charlas tibias ni buenas noticias para celebrar.',
      'Espero que este ciclo venga liviano de preocupaciones y colmado de encuentros hermosos con tu gente.',
      'Deseo que hoy te sientas muy celebrada y que los meses que siguen te traigan estabilidad y luz.',
      'Que sigas conservando ese entusiasmo sano por disfrutar los pequeños placeres de cada día.',
      'Ojalá recibas abrazos sinceros a toda hora y tengas una jornada tan bonita como vos merecés.',
      'Te deseo fortaleza serena, salud duradera y muchos años más para seguir festejando juntos.'
    ],
    posdatas: [
      'P.D.: Ojalá podamos vernos muy pronto para brindar con algo rico y darte el abrazo en persona.',
      'P.D.: Gracias por seguir cuidándome como el primer día; te quiero muchísimo, madrina.',
      'P.D.: Elegí una tarjeta luminosa pensando en tu alegría; que la disfrutes de corazón.',
      'P.D.: Que tu torta favorita y las llamadas de la familia hagan inolvidable este día.',
      'P.D.: Siempre sos bienvenida en mis oraciones y en mis mejores recuerdos.',
      'P.D.: Guardá un ratito tranquilo esta semana para celebrar juntas como nos gusta.',
      'P.D.: Gracias por ser mi ejemplo de dulzura y firmeza en cada etapa.',
      'P.D.: Hoy permitite recibir todos los mimos que durante el año repartís a los demás.',
      'P.D.: Un beso enorme y toda mi gratitud eterna por acompañarme siempre.',
      'P.D.: Feliz cumpleaños, madrina querida; que este nuevo año sea puro bienestar.'
    ],
    extraCorto: ['Tu ahijada te lleva siempre muy cerca del corazón.', 'Sos un pilar luminoso en toda mi historia.', 'Que sea un año colmado de bendiciones y calma.']
  },

  // 4. GSC pos 9.0: frases para felicitar a un nieto
  {
    slugPrefix: 'felicitar-nieto',
    tituloPad: 'de tus abuelos',
    hub: {
      tipo: 'hub',
      slug: 'frases-para-felicitar-a-un-nieto',
      destinatario: 'nieto',
      cabecera: 'frases para felicitar',
      modificador: 'a un nieto',
      keyword: 'frases para felicitar a un nieto',
      titulo: 'Frases para felicitar a un nieto - 50 Mensajes',
      h1: 'Frases para felicitar a un nieto: 50 mensajes de abuelos',
      meta: '50 frases para felicitar a un nieto en su cumpleaños: orgullo de abuelos, ternura para niños o jóvenes y tarjetas claras para imprimir gratis.',
      emoji: '👦',
      lead: 'Ver crecer a un nieto renueva las ganas de celebrar la vida, contar historias antiguas y aplaudir cada paso nuevo con una emoción que solo conocen los abuelos.\n\nPreparadas con letra clara y lenguaje natural, estas 50 frases sirven tanto para nietos chicos como para adolescentes o jóvenes adultos, con espacio listo para poner su apodo y descargar en postal imprimible o WhatsApp.',
      grupo: 'familia',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo felicitar a un nieto según su edad sin perder el calor de los abuelos',
      seoTexto: 'Con un nieto chiquito brillan las frases alegres que nombran juegos, cuentos y abrazos de fin de semana; cuando entra en la adolescencia o la adultez, pesa muchísimo leer que sus abuelos admiran su nobleza, su esfuerzo y las decisiones que toma.\n\nSi vas a entregar la tarjeta impresa junto al regalo, elegí tipografía bien legible y agregá al pie cómo te gusta firmar: "Tu abuela", "Tu abuelo" o "Los abuelos".\n\nEstas 50 opciones evitan frases rígidas y rescatan esa ternura franca que une generaciones enteras.'
    },
    cierresTitulo: [
      'grande para nuestro orgullo favorito', 'el alma alegre de los abuelos', 'por el hombre noble que sos hoy', 'lleno de juegos y tardes felices', 'con toda nuestra ternura intacta',
      'celebrando tu risa en nuestra casa', 'por cada aventura que nos contás', 'de quienes te miman sin medida', 'fuerte para tu nueva etapa vital', 'con consejos suaves y buen humor',
      'por tus abrazos que rejuvenecen', 'lleno de salud para seguir soñando', 'por cada paso valiente que das', 'en tu cumpleaños muy esperado', 'por traernos tanta música y luz',
      'con el cariño eterno de familia', 'por tu corazón atento y generoso', 'que honra lo lindo que te ves crecer', 'por llenar de vida nuestras visitas', 'con la alegría de verte tan bien',
      'para que cumplas todos tus planes', 'por tus preguntas llenas de ingenio', 'sincero al verte madurar en paz', 'por cada tarde de merienda juntos', 'con bendiciones para tu caminar',
      'por ser tan respetuoso y valiente', 'festejando que sos parte nuestra', 'por las fotos que decoran la casa', 'con deseos de viajes y aprendizajes', 'por no olvidar nunca tus raíces',
      'que celebra tu chispa tan limpia', 'por tus triunfos chicos y grandes', 'en este día que nos emociona', 'por cuidarnos con tanta atención', 'con calma para tu futuro cercano',
      'por ser nuestro mejor regalo joven', 'firme en valores y lleno de humor', 'por esas charlas que disfrutamos', 'con esperanza linda para tu año', 'por tu nobleza que da confianza',
      'celebrando que ya cumplís otro año', 'por la fuerza alegre de tu edad', 'para que te sobre buena compañía', 'por devolvernos risa de infancia', 'con un beso enorme desde casa',
      'por mantener vivo nuestro orgullo', 'en tu fecha rodeado de cariño', 'por tus ganas sanas de progresar', 'con todo nuestro amor generacional', 'para que seas muy feliz siempre'
    ],
    aperturas: [
      'Verte crecer cada año, nieto querido, es uno de los mayores orgullos y alegrías que nos regala la vida.',
      'Hoy celebramos tu cumpleaños y nuestros corazones de abuelos se llenan otra vez de ternura y gratitud.',
      'Da una emoción inmensa saludarte en tu fecha y comprobar la persona tan linda en la que te estás convirtiendo.',
      'Un año más en tu camino y nosotros seguimos aquí, listos para aplaudir tus logros y escucharte siempre.',
      'Desde que llegaste a nuestra familia, cada reunión y cada domingo se volvió muchísimo más luminoso.',
      'Nieto amado, en tu día te mandamos un abrazo apretado lleno de salud, buenos deseos y orgullo sincero.',
      'Cómo pasa el tiempo cuando uno mira tus fotos: hoy sos más grande, más capaz y igual de querido.',
      'Que esta nueva edad te traiga aprendizajes bonitos, amigos leales y muchísimas razones para reír fuerte.',
      'Felicitarte es también agradecer a la vida por habernos dado el privilegio enorme de ser tus abuelos.',
      'Hoy se llena de festejos tu casa, y desde la nuestra brindamos deseándote un año inolvidable y en paz.'
    ],
    escenas: [
      'Todavía nos acordamos de tus primeras corridas por el patio y hoy nos emociona escucharte contar tus propios planes.',
      'Cada vez que venís de visita y te sentás a compartir la merienda nos dejás la casa llena de buena energía.',
      'Tus cuentos, tus chistes y la paciencia con que nos explicás cosas nuevas nos hacen sentir muy cerca de vos.',
      'Mirar tus dibujos guardados o tus fotos escolares nos recuerda cuánta alegría sembraste desde el primer día.',
      'Nos da una ternura enorme ver cómo saludás a todos con respeto y te tomás el tiempo de preguntar cómo estamos.',
      'Cuando te reís con ganas en la sobremesa, se nota enseguida esa chispa limpia que siempre alegró a toda la familia.',
      'Acompañarte en tus estudios, tus juegos o tu deporte favorito es uno de nuestros panoramas más lindos.',
      'Entre el trabajo diario y los proyectos que asumís, siempre encontrás un rato para mandarnos un saludo cariñoso.',
      'Guardar un lugar especial para tu torta y tus canciones es una tradición que nunca queremos perder.',
      'Tu presencia renueva cada rincón y nos recuerda por qué vale tanto cuidar la unión de la familia.'
    ],
    rasgos: [
      'Lo que más valoramos de vos no son solo tus aciertos, sino tu corazón noble y tu forma franca de tratar a todos.',
      'Tenés una mezcla muy linda de curiosidad despierta, esfuerzo constante y sensibilidad hacia los demás.',
      'Verte crecer con valores firmes, respeto por los mayores y buen humor nos llena de tranquilidad.',
      'Tu lealtad con tus amigos y tu compromiso con tus metas muestran el carácter valioso que estás forjando.',
      'Sos un chico atento, generoso y auténtico, capaz de alegrar el día de cualquiera con un gesto sencillo.',
      'Admiramos tu energía para empezar proyectos nuevos sin perder jamás la humildad de pedir consejo.',
      'La forma cuidadosa con que te preocupás por los tuyos habla de una madurez hermosa para tu edad.',
      'Tu sonrisa espontánea y tu honestidad abierta hacen que sea facilísimo sentirse orgullosos de vos.',
      'Llevás tu historia familiar con cariño natural mientras te animás a escribir tu propio camino.',
      'Que conserves esa bondad limpia en medio de un mundo tan rápido es tu mayor fortaleza.'
    ],
    deseos: [
      'Ojalá este nuevo año te regale salud excelente, noches tranquilas y sueños concretos que se vayan cumpliendo.',
      'Deseamos que te rodees siempre de buena gente que sume alegría, respeto y apoyo verdadero.',
      'Que nunca te falten curiosidad para aprender, valentía para intentar y calma para disfrutar el viaje.',
      'Te auguramos un año con buenas notas, lindas aventuras, descanso merecido y mucho amor en casa.',
      'Que Dios cuide tus pasos cada mañana y te mantenga siempre a salvo en cuerpo y ánimo.',
      'Deseo que encuentres tus propias pasiones, celebres tus avances y nunca dudes de tu capacidad.',
      'Ojalá sumes recuerdos felices junto a tus padres, hermanos, amigos y por supuesto tus abuelos.',
      'Que la vida te trate con generosidad y recompense siempre tu esfuerzo diario.',
      'Te deseamos luz clara para elegir bien, humor liviano en días difíciles y salud por muchos años.',
      'Que hoy soples las velas con gran ilusión y arranques una etapa llena de satisfacciones.'
    ],
    posdatas: [
      'P.D.: Recordá que en la casa de los abuelos siempre tenés la puerta abierta y algo rico esperando.',
      'P.D.: Guardanos una foto de la torta para agregarla al álbum familiar.',
      'P.D.: Te mandamos toda nuestra bendición y un beso enorme de ambos.',
      'P.D.: Disfrutá muchísimo con tus amigos y vení pronto a contarnos cómo la pasaste.',
      'P.D.: Nunca olvides cuánto te queremos y lo orgullosos que estamos de vos.',
      'P.D.: Hoy se vale pedir doble porción y festejar sin mirar el reloj.',
      'P.D.: Gracias por llamarnos y mantener viva esa cercanía tan hermosa.',
      'P.D.: Con todo el cariño del mundo, tus abuelos que te adoran.',
      'P.D.: Seguí siendo tan auténtico y bueno como hasta ahora; feliz cumpleaños.',
      'P.D.: Que este año sea uno de los más felices de toda tu historia.'
    ],
    extraCorto: ['Tu sonrisa sigue siendo nuestra mayor alegría.', 'Siempre estamos acá para acompañarte y quererte.', 'Un abrazo inmenso de tus abuelos.']
  },

  // 5. GSC pos 10.3: bendiciones para mi sobrina en su cumpleaños (supports feliz-cumpleanos-sobrina-dios-te-bendiga)
  {
    slugPrefix: 'bendicion-sobrina',
    tituloPad: 'con mucha fe',
    hub: {
      tipo: 'hub',
      slug: 'bendiciones-para-mi-sobrina-en-su-cumpleanos',
      destinatario: 'sobrina',
      cabecera: 'bendiciones',
      modificador: 'para mi sobrina en su cumpleaños',
      keyword: 'bendiciones para mi sobrina en su cumpleaños',
      titulo: 'Bendiciones para mi sobrina en su cumpleaños (50)',
      h1: 'Bendiciones para mi sobrina en su cumpleaños: 50 mensajes',
      meta: '50 bendiciones cristianas para mi sobrina en su cumpleaños: oraciones de tíos, palabras de fe, protección divina y tarjetas editables gratis.',
      emoji: '🙏',
      lead: 'Pedir la bendición de Dios para una sobrina en su cumpleaños es una forma tierna y profunda de acompañarla con fe, deseándole luz, sabiduría y protección en cada etapa que comienza.\n\nReunimos 50 mensajes serenos y llenos de cariño pensados desde el corazón de unos tíos creyentes, con tono cercano —sin sonar a cadena repetida— y listos para personalizar con su nombre y compartir en postal o WhatsApp.',
      grupo: 'cristiano',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo escribir una bendición personal para tu sobrina en su cumpleaños',
      seoTexto: 'Una bendición con sentido evita las fórmulas frías copiadas en grupos y combina oración concreta con afecto real: mencionar su alegría, pedir paz para sus estudios o sueños y recordarle que sus tíos siempre rezan por ella.\n\nYa sea que cumpla pocos años o sea una joven independiente, nuestras 50 opciones equilibran delicadeza espiritual y cercanía familiar.\n\nPodés abrir cada dedicatoria, sumar el nombre de tu sobrina y descargar una tarjeta clara en tonos Marfil, Rosa o Celeste para guardar.'
    },
    cierresTitulo: [
      'que Dios guarde siempre tus pasos', 'de fe y luz para mi querida niña', 'orando por tu paz y sabiduría', 'para proteger tus sueños jóvenes', 'con gracias por verte crecer bien',
      'pidiendo calma para tu corazón', 'sobre tu hogar y tu nueva etapa', 'de sus tíos con amor y oración', 'guiando tus planes con propósito', 'para iluminar cada amanecer tuyo',
      'con alegría cristiana en tu día', 'pidiendo salud plena para tu año', 'que abrace siempre tu dulce vida', 'sobre tus estudios y amistades', 'elevando gratitud por tu sonrisa',
      'con esperanza firme para tu vida', 'bajo el amparo de la providencia', 'para que camines con buena fe', 'pidiendo fuerza en tus desafíos', 'que acompañe cada meta que sueñes',
      'con ternura de tíos y paz pura', 'celebrando el regalo de tu vida', 'pidiendo ángeles en tu camino', 'para guardar limpia tu alegría', 'de gracia abundante en este ciclo',
      'honrando tu nobleza y dulzura', 'orando por tu futuro luminoso', 'llena de serenidad en tu mañana', 'que renueve siempre tu entusiasmo', 'pidiendo discernimiento y calma',
      'con fidelidad y abrazos de casa', 'para tu crecimiento en fe y amor', 'elevando deseos de bien y salud', 'sobre cada proyecto que imagines', 'que multiplique tus buenas obras',
      'con mansedumbre y paso firme', 'para tus tardes junto a tu familia', 'pidiendo protección en cada viaje', 'con luz serena para tus decisiones', 'sobre la dulzura que compartís',
      'de gratitud al cielo por tenerte', 'pidiendo alegría sincera a diario', 'que cuide siempre tus afectos', 'para florecer en paz este año', 'con palabras breves de oración',
      'sobre tus risas y sueños grandes', 'pidiendo abundancia de bienestar', 'para caminar segura y acompañada', 'que cubra tu año de bendición', 'de corazón agradecido y fiel'
    ],
    aperturas: [
      'Hoy doy gracias a Dios por tu vida, sobrina querida, y le pido que cuide cada paso de este nuevo año que empezás.',
      'En tu cumpleaños elevo una oración sencilla por vos, deseando que la paz y la alegría te acompañen todos los días.',
      'Qué bendición tan grande es verte crecer tan luminosa; hoy tus tíos pedimos al cielo salud y sabiduría para tu camino.',
      'Al cumplir un año más, quiero regalarte más que un saludo: te dejo mi oración sincera por tu bienestar y tu futuro.',
      'Sobrina hermosa, que Dios abrace tu jornada de hoy y llene de esperanza cada rincón de este ciclo nuevo.',
      'Hoy agradecemos el regalo inmenso de tenerte en nuestra familia y rogamos que nunca te falte guía ni consuelo.',
      'Que la luz de Dios ilumine tus decisiones, guarde tu sonrisa y ponga personas buenas a tu lado todo este año.',
      'Celebramos tu vida pidiendo con fe que cada sueño noble que guardás encuentre tiempo y camino para florecer.',
      'Un cumpleaños tuyo siempre es motivo de gratitud para quienes te queremos y confiamos en las manos que te cuidan.',
      'Que este nuevo aniversario de vida arranque sereno, rodeado de afectos sinceros y bajo el amparo constante del cielo.'
    ],
    escenas: [
      'Cada vez que te escuchamos reír o contar lo que estás aprendiendo, sentimos que Dios nos regaló una sobrina extraordinaria.',
      'Recordar tus años chiquitos al lado de la joven tan sensible que sos hoy nos llena el alma de agradecimiento.',
      'En las reuniones familiares tu cariño espontáneo trae una calma alegre que todos valoramos muchísimo.',
      'Incluso cuando no podemos vernos tan seguido, tu nombre siempre está presente en las charlas y oraciones de nuestra casa.',
      'Ver cómo cuidás tus amistades y te esforzás en tus metas nos da un orgullo sano difícil de poner en palabras.',
      'Sus abrazos llenos de dulzura tienen esa magia simple de mejorar cualquier tarde en apenas un segundo.',
      'Cada etapa nueva te encuentra más valiente y atenta, reflejando todo el amor bonito con que te criaron.',
      'Compartir celebraciones, domingos y consejos tranquilos junto a vos es uno de los regalos más grandes de ser tíos.',
      'Cuando pensás en los demás antes que en vos misma, dejás un testimonio limpio que ilumina de verdad.',
      'Guardamos con cariño cada foto tuya viendo cómo crecés rodeada de fe, familia y buena energía.'
    ],
    rasgos: [
      'Tu corazón generoso, tu respeto natural y tu alegría limpia son dones valiosísimos que vale la pena cuidar siempre.',
      'Admiramos tu sensibilidad para acompañar a quienes querés sin olvidar defender tus propios principios.',
      'La dulzura de tu trato combinada con tu constancia te prepara para construir un futuro hermoso.',
      'Sos una chica noble, atenta y agradecida, de esas personas que dejan paz cada vez que visitan una casa.',
      'Tu fe sencilla, tu buen humor y tu disposición para ayudar hablan de una riqueza interior enorme.',
      'Que mantengas viva esa humildad sincera mientras descubrís tus talentos nos llena de esperanza.',
      'Tu ternura con los chicos y tu respeto por los mayores te convierten en un ejemplo lindo en la familia.',
      'En un tiempo tan apurado, tu capacidad de escuchar con calma es una bendición para quienes te rodean.',
      'La honestidad con la que expresás lo que sentís fortalece todos los vínculos que construís.',
      'Tu optimismo sereno te ayuda a atravesar días difíciles con confianza y paso firme.'
    ],
    deseos: [
      'Oro para que este nuevo año te traiga salud plena, mente clara, paz en el corazón y proyectos fructíferos.',
      'Que Dios multiplique las buenas oportunidades en tus estudios, tu trabajo y tus relaciones de cada día.',
      'Deseo que nunca pierdas las ganas de soñar en grande ni la certeza de que siempre estás cuidada.',
      'Que la sabiduría te acompañe en cada decisión importante y el consuelo llegue rápido si algún día cuesta.',
      'Pido para vos descanso verdadero, amistades leales que edifiquen y motivos nuevos para agradecer.',
      'Ojalá este ciclo venga lleno de puertas abiertas, aprendizajes valiosos y abrazos cercanos de tu familia.',
      'Que la gracia divina proteja tus idas y vueltas y llene tus mañanas de entusiasmo renovado.',
      'Deseo que siempre encuentres luz en los momentos grises y alegría sencilla en lo cotidiano.',
      'Que tu corazón siga siendo tierra fértil para la bondad, el respeto y las metas cumplidas.',
      'Te deseamos doce meses bendecidos con buena salud en tus afectos, serenidad y dicha duradera.'
    ],
    posdatas: [
      'P.D.: Recordá siempre que en la casa de tus tíos hay oración, consejo y un abrazo listo para vos.',
      'P.D.: Que hoy sea una fiesta dulce y tranquila junto a tus papás y amigos queridos.',
      'P.D.: Dios te bendiga hoy y todos los días que están por venir; te queremos mucho.',
      'P.D.: Disfrutá tu torta, tus regalos y el cariño enorme que despertás en toda la familia.',
      'P.D.: Seguí brillando con esa luz serena que alegra tanto nuestras vidas.',
      'P.D.: Prometemos brindar pronto en persona por tu salud y todos tus sueños.',
      'P.D.: Guardá este mensaje como recordatorio de cuánto pedimos por tu felicidad.',
      'P.D.: Que la paz del cielo se note en cada sonrisa tuya hoy.',
      'P.D.: Feliz cumpleaños, sobrina; te rodeamos de cariño y buenos deseos.',
      'P.D.: Nunca dudes del amor enorme con que te acompañamos en cada etapa.'
    ],
    extraCorto: ['Nuestras oraciones te abrazan siempre.', 'Que Dios te conceda un año lleno de paz.', 'Tus tíos te quieren con todo el corazón.']
  },

  // 6. GSC pos 9.7: mensajes para un amigo especial en su cumpleaños
  {
    slugPrefix: 'amigo-especial-msj',
    tituloPad: 'de verdadera amistad',
    hub: {
      tipo: 'hub',
      slug: 'mensajes-para-un-amigo-especial-en-su-cumpleanos',
      destinatario: 'amigo',
      cabecera: 'mensajes',
      modificador: 'para un amigo especial en su cumpleaños',
      keyword: 'mensajes para un amigo especial en su cumpleaños',
      titulo: 'Mensajes para un amigo especial en su cumple (50)',
      h1: 'Mensajes para un amigo especial en su cumpleaños: 50 textos',
      meta: '50 mensajes para un amigo especial en su cumpleaños: lealtad real, gratitud por los cafés y charlas sinceras, humor cercano y tarjetas editables.',
      emoji: '🤝',
      lead: 'Un amigo especial no es un contacto más en la lista: es esa persona con la que podés hablar sin filtro, reírte de los tropezones y saber que va a atender si lo llamás en un día difícil.\n\nReunimos 50 mensajes sinceros y variados —cortos para WhatsApp, reflexivos o con un toque de humor limpio— para agradecerle su presencia en su cumpleaños y armar una postal personalizada con tu firma.',
      grupo: 'tono',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Qué decirle a un amigo especial para que tu saludo no pase desapercibido',
      seoTexto: 'El día del cumpleaños llegan decenas de mensajes rápidos y repetidos. Para destacar tu amistad verdadera alcanza con nombrar un recuerdo concreto —aquel viaje, un café salvador o un consejo franco— y sumar un deseo pensado solo para su momento actual.\n\nPodés alternar humor cómplice al principio con una línea honesta de gratitud al final: esa combinación funciona tanto para amigos de la infancia como para amistades adultas que se ganaron un lugar de hermano.\n\nTodas las fichas te permiten sumar su apodo, editar la posdata y bajar la imagen en formato cuadrado o Story.'
    },
    cierresTitulo: [
      'a quien siempre responde presente', 'por tu amistad de oro puro', 'celebrando las charlas sin reloj', 'con lealtad probada en el tiempo', 'por los cafés que acomodan días',
      'a mi cómplice de mil anécdotas', 'que valora tu escucha tan franca', 'por estar firme en las buenas', 'brindando por nuestra historia real', 'a un compañero de ruta enorme',
      'por tu humor que levanta el ánimo', 'sincero al agradecer tu apoyo', 'para un amigo que vale por diez', 'por cada risa hasta perder aire', 'celebrando el gusto de conocerte',
      'por tus consejos directos y claros', 'con respeto por tu esfuerzo diario', 'para que este año te sonría más', 'por acompañarme en mis tormentas', 'firme como el primer encuentro',
      'lleno de planes buenos por venir', 'por esa nobleza que te distingue', 'al hermano que elegí con tiempo', 'por tu paciencia en días movidos', 'celebrando que sigas siendo vos',
      'por compartir logros sin envidias', 'con ganas de brindar muy pronto', 'a la amistad que no pide poses', 'por cuidar siempre nuestra palabra', 'lleno de viajes y música buena',
      'por dar calma con tu presencia', 'con gratitud por tus gestos nobles', 'para celebrar sin ninguna prisa', 'por bancar ideas locas y metas', 'al amigo que suma en silencio',
      'por tus mensajes en el justo día', 'sincero para el nuevo año tuyo', 'por demostrar con hechos tu afecto', 'lleno de salud para tus proyectos', 'por tantas sobremesas compartidas',
      'a quien merece todo lo bueno hoy', 'por saber reírse de uno mismo', 'con optimismo limpio para tu vida', 'por guardar secretos bajo llave', 'celebrando tu coraje y buen trato',
      'por regalar tiempo de buena ley', 'a un pilar valioso de mi vida', 'con alegría por seguir coincidiendo', 'por tus ganas sanas de salir bien', 'para una jornada inolvidable hoy'
    ],
    aperturas: [
      'Hoy cumple años uno de esos amigos especiales que la vida cruza muy pocas veces y conviene cuidar siempre.',
      'No quería mandarte un saludo de apuro: te merecés un mensaje franco que diga cuánto valoro tenerte cerca.',
      'Entre tantos mensajes que vas a recibir hoy, guardá este porque sale de una amistad agradecida de verdad.',
      'Brindo hoy por vos, por las charlas honestas y por la suerte enorme de contar con un tipo tan leal.',
      'Pasan los años y cambian los planes, pero vos seguís siendo esa persona confiable que suma en cada etapa.',
      'Feliz cumpleaños a un amigo de los reales: de los que escuchan sin apuro y ayudan sin pasar factura.',
      'Si hoy hubiera que medir una buena vida por la calidad de sus amigos, gracias a vos yo salgo ganando.',
      'Al arrancar tu nuevo año, quiero que te quede bien claro que tu amistad hace la vida bastante más liviana.',
      'Qué gusto da celebrar la fecha de alguien tan auténtico, generoso y fácil de querer como vos.',
      'Hoy te toca disfrutar y dejar que te agasajen como siempre hacés vos con quienes querés.'
    ],
    escenas: [
      'Todavía me acuerdo de aquella tarde hablando horas frente a un café, arreglando el mundo y riéndonos de cualquier pavada.',
      'En los días en que todo venía torcido, un audio tuyo o una broma a tiempo alcanzaron para recuperar el aire.',
      'La cantidad de anécdotas compartidas daría para escribir un libro entero sin que nadie creyera la mitad.',
      'Me encanta que podemos pasar semanas sin vernos por el trabajo y, al sentarnos juntos, retomar la charla como si fuera ayer.',
      'Cuando tocó celebrar buenas noticias estuviste aplaudiendo primero, y cuando hubo que remar también tiraste del mismo lado.',
      'Tus mensajes cortos justo cuando uno necesita un empujón valen más que mil discursos elegantes.',
      'Compartir rutas, asados, partidos o simples silencios cómodos con vos es un lujo que nunca doy por sentado.',
      'Da mucha tranquilidad saber que si mando un mensaje pidiendo una opinión honesta, vas a decirme la verdad con tacto.',
      'Cada foto que nos sacamos juntos resume años de lealtad limpia y risas sin actuación.',
      'No importa si el plan es una cena larga o una charla rápida en la vereda: con vos siempre vale la pena.'
    ],
    rasgos: [
      'Tu franqueza respetuosa, tu sentido del humor intacto y tu mano tendida te vuelven irreemplazable.',
      'Sos un hombre de palabra clara, capaz de reírse de sí mismo y cuidar con firmeza a su gente.',
      'Admiro la constancia con que perseguís tus metas sin perder jamás la cercanía con quienes te rodean.',
      'Tu generosidad discreta se nota en las cosas pequeñas que muchos ni siquiera advierten.',
      'Escuchás de verdad en vez de esperar turno para hablar, y eso hoy vale oro puro.',
      'Tu equilibrio entre humor rápido y criterio serio hace que todos disfruten tu compañía.',
      'Nunca necesitaste aparentar nada para caer bien: tu autenticidad alcanza y sobra.',
      'La lealtad que demostrás cuando no hay cámaras dice exactamente quién sos por dentro.',
      'Sabés poner límites con calma y acompañar con calidez cuando un amigo lo precisa.',
      'Tu energía positiva contagia sin forzar nada y deja a los demás con mejor ánimo.'
    ],
    deseos: [
      'Te deseo salud a pleno, tranquilidad en tu trabajo, viajes pendientes cumplidos y muy buena mesa para brindar.',
      'Ojalá este nuevo año te devuelva con creces toda la mano firme que siempre les das a los demás.',
      'Que nunca te falten tiempo para descansar, proyectos que te desafíen ni risas genuinas en buena compañía.',
      'Deseo que cumplas eso que venís planeando en silencio y celebres cada paso sin apuros.',
      'Que te rodeen personas igual de honestas y leales que vos, tanto en casa como en el trabajo.',
      'Te auguro doce meses claros, con menos pendientes pesados y muchos más planes disfrutables.',
      'Que la salud te acompañe firme, el bolsillo rinda bien y la cabeza encuentre calma cada noche.',
      'Espero que esta fecha inaugure una de tus etapas más livianas, alegres y satisfechas.',
      'Ojalá sumes recuerdos memorables, música excelente y tardes tranquilas sin mirar el reloj.',
      'Que sigas coleccionando motivos reales para estar orgulloso de lo que estás construyendo.'
    ],
    posdatas: [
      'P.D.: Esta semana el café o el brindis corren por mi cuenta; avisame qué día te queda mejor.',
      'P.D.: Disfrutá mucho tu fecha y dejá el teléfono un rato para festejar en vivo.',
      'P.D.: Gracias por estar siempre ahí; muy feliz cumpleaños, amigo.',
      'P.D.: Que la comida sea excelente y las risas duren hasta tarde.',
      'P.D.: Seguí siendo exactamente así de leal y auténtico.',
      'P.D.: Un abrazo gigante y mis mejores deseos para este año nuevo tuyo.',
      'P.D.: Hoy se vale brindar dos veces: por tu cumpleaños y por nuestra amistad.',
      'P.D.: Cuando bajen los saludos del día, te llamo tranquilo para ponernos al día.',
      'P.D.: Salud por todo lo vivido y todo lo bueno que todavía nos falta compartir.',
      'P.D.: Muy feliz día, hermano elegido; pasalo de diez.'
    ],
    extraCorto: ['Tu amistad vale oro y se agradece siempre.', 'Que arranques un año lleno de buenas noticias.', 'Un abrazo enorme de tu amigo de siempre.']
  },

  // 7. Entry #2 (8 sessions!!): feliz cumpleaños hijo en otro país (supports frases-para-un-hijo-que-esta-lejos)
  {
    slugPrefix: 'hijo-otro-pais',
    tituloPad: 'sin importar husos',
    hub: {
      tipo: 'hub',
      slug: 'feliz-cumpleanos-hijo-en-otro-pais',
      destinatario: 'hijo',
      cabecera: 'feliz cumpleaños',
      modificador: 'hijo en otro país',
      keyword: 'feliz cumpleaños hijo en otro país',
      titulo: 'Feliz cumpleaños hijo en otro país - 50 Mensajes',
      h1: 'Feliz cumpleaños hijo en otro país: 50 mensajes',
      meta: '50 mensajes de feliz cumpleaños para un hijo en otro país: orgullo por su valentía, abrazos por videollamada y tarjetas para enviar sin fronteras.',
      emoji: '✈️',
      lead: 'Cuando un hijo emigra o estudia en otro país, su cumpleaños trae una mezcla única de nostalgia por la silla vacía y orgullo inmenso por verlo abrirse camino bajo otro cielo.\n\nEscribimos 50 dedicatorias nuevas pensadas especialmente para cruzar océanos y diferencias horarias: saludos listos para mandar apenas amanezca en su ciudad, acompañar una videollamada o descargar en postal personalizada.',
      grupo: 'distancia',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo acompañar el cumpleaños de tu hijo que vive en el exterior con cercanía real',
      seoTexto: 'Una fecha lejos de casa pesa mucho más cuando no hay sobremesa familiar. Por eso funciona tanto evitar el reproche de la distancia y llenar el saludo de orgullo concreto por su valentía, recuerdos de casa y una invitación clara al próximo encuentro.\n\nVerificá la hora exacta en su ciudad para llegar temprano con tu mensaje o audio breve, y si querés darle un detalle memorable, acompañá la dedicatoria con una foto de familia cargada en nuestro personalizador.\n\nLas 50 opciones equilibran ternura de padres, aliento para su adaptación y esperanza alegre por volver a abrazarlo.'
    },
    cierresTitulo: [
      'que cruza mares hasta tu ciudad', 'admirando tu valiente nuevo hogar', 'a pesar del mapa y los horarios', 'con el orgullo vivo de tus padres', 'por construir tu sueño tan lejos',
      'llegando temprano a tu huso horario', 'con sabor a casa en tu jornada', 'por tu fuerza al empezar de cero', 'desde nuestra mesa hacia la tuya', 'celebrando tus raíces y tu vuelo',
      'para abrigarte en tierra distinta', 'por cada logro tuyo en el exterior', 'mirando el mismo cielo de noche', 'con ganas enormes de reencontrarnos', 'por llevar tan bien nuestro apellido',
      'lleno de luz para tu vida afuera', 'recordando tus risas en esta casa', 'con abrazos que viajan sin valija', 'por animarte a crecer sin miedo', 'de unos padres que te piensan hoy',
      'que acorta cualquier distancia larga', 'por hacerte espacio en otra cultura', 'celebrando tu coraje de cada día', 'con salud y calma en tu camino', 'mandándote calor desde tu barrio',
      'por tus audios que nos dan paz', 'en tu primer café de esta mañana', 'con la puerta siempre abierta acá', 'por aprender otro idioma o rutina', 'honrando el esfuerzo que no vemos',
      'lleno de amigos buenos donde vivís', 'por ser puente entre dos mundos', 'esperando la próxima fecha de vuelo', 'con todo nuestro amor sin fronteras', 'por mantener viva tu calidez acá',
      'celebrando tus nuevas metas firmes', 'para recordarte de dónde venís', 'por cada sacrificio hecho en calma', 'que te encuentre feliz en tu hogar', 'con orgullo por verte independiente',
      'en tu fecha al otro lado del mapa', 'por traernos buenas noticias lejos', 'con ternura intacta desde la cuna', 'para que sientas nuestro abrazo ya', 'por cuidar tu luz en otra ciudad',
      'brindando juntos frente a pantalla', 'por el hombre firme que sos hoy', 'lleno de éxito en tu nueva vida', 'con un beso que cruza fronteras', 'esperando darte el abrazo real'
    ],
    aperturas: [
      'Aunque hoy nos separen miles de kilómetros y varios husos horarios, en esta casa sos el protagonista absoluto del día.',
      'Hijo querido, hoy celebrás tu cumpleaños en otro país y nuestro corazón viaja derecho hasta tu mesa para abrazarte fuerte.',
      'Qué mezcla tan linda de nostalgia y orgullo sentimos al saludarte sabiendo todo lo valiente que sos abriéndote camino lejos.',
      'Ajustamos el reloj para que este mensaje llegue temprano a tu ciudad con todo el calor de tu hogar de siempre.',
      'La distancia cambió las fotos del festejo, pero jamás achicó ni un milímetro el amor inmenso que te tenemos.',
      'Feliz cumpleaños al hijo más valiente: hoy brindamos desde acá admirando cómo hacés tu propia historia bajo otro cielo.',
      'Por más aeropuertos y pantallas que haya en el medio, hoy tu cumpleaños se festeja igual de grande en nuestra mesa.',
      'Pensarte soplando las velas en otro país nos emociona hondo, porque vemos cuánto creciste sin perder tu nobleza.',
      'Mandamos un abrazo tan largo que ni las fronteras ni el océano alcanzan a frenarlo en este día tan tuyo.',
      'Empezar de cero lejos de los afectos requiere temple enorme, y hoy queremos aplaudirte fuerte por tu cumpleaños.'
    ],
    escenas: [
      'Cada vez que suena tu videollamada contándonos una costumbre nueva o un rincón que descubriste, se nos ilumina toda la tarde.',
      'En tu fecha sacamos a la charla esas anécdotas de cuando estabas acá y todavía reímos igual frente a tu silla.',
      'Extrañamos el olor del café cuando llegabas de visita y tus pasos rápidos cruzando la puerta de casa.',
      'Ver las fotos de tu nueva rutina, tus amigos locales y el barrio que ahora llamás hogar nos da muchísima paz.',
      'Aunque hoy no podamos acercarte tu torta favorita, en la cocina ya hablamos de hacerla el día que vuelvas.',
      'Guardamos con orgullo cada noticia tuya de progreso, desde el primer trámite resuelto hasta tus logros del trabajo.',
      'El sonido de tu voz contando que estás sano y contento alcanza para hacernos sentir mucho más cerca.',
      'Incluso mirando climas distintos —verano acá y frío allá o al revés— compartimos el mismo brindis en familia.',
      'Cada mensaje tuyo recordando comidas o chistes de casa nos confirma que tus raíces siguen intactas.',
      'La valija que un día armaste con ilusión hoy vuelve convertida en historias hermosas que nos llena escuchar.'
    ],
    rasgos: [
      'Tu coraje para salir de lo conocido y adaptarte con respeto dice muchísimo del hombre fuerte que sos.',
      'Admiramos tu paciencia en los días en que se extraña más, saliendo siempre adelante con la cabeza alta.',
      'Llevar la educación, el humor y la bondad de casa a cualquier rincón del planeta es tu mejor carta de presentación.',
      'Tu disciplina para trabajar duro y cuidar tus proyectos allá nos llena de una admiración infinita.',
      'Que jamás dejes de preocuparte por cómo estamos, aun con tus días cargados, demuestra tu corazón enorme.',
      'Supiste hacer amigos sinceros y construir calma en un lugar donde todo empezaba desde cero.',
      'Tu gratitud constante hacia lo logrado y tu humildad para seguir aprendiendo te abren todas las puertas.',
      'Mantener viva la risa cuando toca resolver trámites o vivir otra cultura muestra un temple admirable.',
      'Sos valiente sin volverte frío, y esa mezcla de firmeza y ternura nos hace sentir muy orgullosos.',
      'Representás todo lo bueno que soñamos para vos: libertad, criterio propio y corazón agradecido.'
    ],
    deseos: [
      'Deseamos que este nuevo año en el exterior te traiga estabilidad laboral, salud plena y amigos que se sientan familia.',
      'Que nunca te falten abrazos sinceros cerca, tardes tranquilas de sol y motivos reales para celebrar tu camino.',
      'Ojalá sigas cumpliendo metas allá sin dejar de guardar fecha para ese reencuentro que tanto esperamos.',
      'Te auguramos puertas abiertas, aprendizajes valiosos, paz en tu departamento y mucha alegría cotidiana.',
      'Que la nostalgia nunca pese más que la ilusión y cada mes nuevo confirme por qué valió la pena animarte.',
      'Deseo que encuentres siempre buena gente en el trabajo, en la calle y en cada rincón donde decidas vivir.',
      'Ojalá puedas festejar hoy rodeado de risas reales, comida rica y el calor de quienes te quieren bien.',
      'Que la salud te cuide de cerca, los trámites salgan fluidos y el tiempo hasta tu próximo viaje pase volando.',
      'Te deseamos un año próspero, sereno y lleno de descubrimientos bonitos bajo ese cielo nuevo.',
      'Que te sobre energía para disfrutar tu juventud, cuidar tus afectos y sentir siempre cerca a tus padres.'
    ],
    posdatas: [
      'P.D.: Cuando te desocupes hoy, conectemos videollamada aunque sean cinco minutos para cantarte.',
      'P.D.: Acá tu cuarto y tu lugar en la mesa siguen guardándote con el cariño intacto.',
      'P.D.: Comprate algo rico para celebrar como te merecés; te mandamos un abrazo enorme.',
      'P.D.: Ojalá el próximo cumpleaños podamos soplar las velas del mismo lado del mapa.',
      'P.D.: Te amamos con todo el orgullo del mundo, hijo; feliz día.',
      'P.D.: Mandanos una foto de tu festejo para mostrarles a todos lo bien que te vemos.',
      'P.D.: Nunca te sientas solo: tenés familia hinchando por vos a toda hora.',
      'P.D.: Disfrutá la ciudad, la música y el cariño de los nuevos amigos que hiciste.',
      'P.D.: Seguí volando alto sabiendo que siempre tenés nido seguro para volver.',
      'P.D.: Feliz cumpleaños desde casa, corazón; brindamos bien fuerte por vos.'
    ],
    extraCorto: ['Nuestros corazones no entienden de kilómetros.', 'Te abrazamos hoy desde el otro lado del mapa.', 'Muy feliz día, hijo valiente y querido.']
  },

  // 8. Entry #3 (7 sessions!!): feliz cumpleaños hermana menor (supports carta-para-mi-hermana-menor-que-la-haga-llorar)
  {
    slugPrefix: 'hermana-menor',
    tituloPad: 'con todo cariño',
    hub: {
      tipo: 'hub',
      slug: 'feliz-cumpleanos-hermana-menor',
      destinatario: 'hermana',
      cabecera: 'feliz cumpleaños',
      modificador: 'hermana menor',
      keyword: 'feliz cumpleaños hermana menor',
      titulo: 'Feliz cumpleaños hermana menor - 50 Mensajes',
      h1: 'Feliz cumpleaños hermana menor: 50 mensajes bonitos',
      meta: '50 mensajes de feliz cumpleaños para mi hermana menor: frases cortas y emotivas, orgullo de hermana mayor, humor cómplice y tarjetas editables.',
      emoji: '🎀',
      lead: 'Ver crecer a la hermana menor es conservar una doble memoria: la de la nena que corría detrás nuestro y la de la mujer luminosa que hoy tiene voz, carácter y sueños propios.\n\nA diferencia de nuestras cartas largas, esta colección reúne 50 mensajes ágiles, cálidos y llenos de humor cómplice para WhatsApp, Instagram Stories o una nota linda pegada en su regalo.',
      grupo: 'familia',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Qué escribirle a una hermana menor para celebrar su historia y su presente',
      seoTexto: 'El secreto para emocionar a tu hermana menor sin sonar maternal ni distante es celebrar quién es hoy: agradecer las risas, reconocer que ya no necesita permiso para brillar y dejar abierta la puerta para seguir compartiendo secretos y salidas.\n\nSi buscás una dedicatoria bien larga de varios párrafos podés visitar nuestra colección de cartas; acá tenés 50 opciones directas, tiernas o divertidas listas para copiar y bajar en tarjeta PNG.\n\nAbrí cualquier publicación para sumar su apodo real, elegir formato cuadrado o Story vertical y guardar el recuerdo con tu firma.'
    },
    cierresTitulo: [
      'para la pequeña gran luz de casa', 'por crecer tan libre y valiente', 'con el orgullo eterno de tu lado', 'para mi cómplice favorita de risas', 'por los secretos que guardamos hoy',
      'celebrando tu carácter tan propio', 'para la hermana que más ilumina', 'por las charlas nocturnas eternas', 'sin perder nunca tu chispa alegre', 'para seguir compartiendo la vida',
      'con bromas limpias de infancia', 'por hacerte espacio con luz propia', 'para mi mejor amiga de la cuna', 'por defender siempre tus sueños', 'en tu fecha llena de buen color',
      'por robarte mi ropa con gracia', 'para brindar hoy por tu futuro', 'por ser tan noble y determinada', 'con ternura de hermana mayor hoy', 'para abrazarte largo sin apuro',
      'por alegrar cada comida familiar', 'llenando de música tu nuevo año', 'por tu risa que contagia rápido', 'para celebrar que sos irrepetible', 'por escucharme con tanto cariño',
      'con admiración por lo que lográs', 'para la reina joven de este día', 'por cuidar tan bien tus afectos', 'sin dejar jamás de soñar grande', 'por darme lecciones inesperadas',
      'en tu jornada llena de sorpresas', 'por acompañar mis días difíciles', 'para que te sobre calma y salud', 'por crecer con tanta dulzura real', 'con complicidad que nunca vence',
      'para celebrar tus pasos firmes', 'por ser mi compañera de aventuras', 'con alegría pura en tu calendario', 'por volver lindos los días grises', 'para verte feliz todo este ciclo',
      'por tu corazón abierto y sincero', 'con permiso de pedir doble torta', 'para mi hermana más encantadora', 'por cada foto que nos da ternura', 'celebrando la suerte de tenerte',
      'por mantener vivo nuestro humor', 'para que cumplas cada plan lindo', 'por ser tan auténtica y despierta', 'con un abrazo de hermana fuerte', 'por iluminar nuestra historia hoy'
    ],
    aperturas: [
      'Aunque siempre vayas a ser mi hermana menor en mi memoria, qué orgullo enorme me da ver la mujer tan linda que sos hoy.',
      'Feliz cumpleaños a mi cómplice favorita: la que aprendió a dar consejos geniales y todavía se ríe con nuestras bromas viejas.',
      'Hoy celebro la fecha en que llegaste a revolucionar la casa y a darme la mejor compañía para toda la vida.',
      'De chiquitas peleábamos por cualquier detalle y hoy sos la primera persona a la que llamo cuando pasa algo importante.',
      'Llegó tu día y quiero decirte sin vueltas cuánto te admiro, cuánto te quiero y lo mucho que me alegra verte crecer.',
      'Hermana menor querida, te merecés un cumpleaños tan luminoso, divertido y auténtico como vos.',
      'Da una ternura gigante recordar tus pasos chicos mientras hoy te aplaudo conquistando tus propios caminos.',
      'Si tener una hermana es un regalo, tenerte a vos —con tu chispa y tu corazón noble— es haber sacado el premio mayor.',
      'Hoy se brinda en grande por vos, por tu risa contagiosa y por todo lo bonito que estás construyendo.',
      'A la más chica de nuestras aventuras le mando hoy el deseo más sincero de salud, viajes y sueños cumplidos.'
    ],
    escenas: [
      'Todavía me río pensando en la ropa que desaparecía de mi placard y aparecía mágicamente puesta en tus fotos.',
      'Nuestras charlas hasta tarde arreglando la vida siguen siendo el mejor plan cuando la semana viene pesada.',
      'En cada comida familiar basta que nos miremos dos segundos para saber exactamente lo que la otra está pensando.',
      'Ver las fotos de cuando eras chiquitita al lado de la seguridad que tenés ahora me llena el alma de emoción.',
      'Aunque ahora tengas tus propios horarios y salidas, cada rato juntas se sigue sintiendo como volver a casa.',
      'Nunca me olvido de cómo aparecés con humor limpio o un abrazo justo cuando más lo necesito.',
      'Celebrar tus logros pequeños en el estudio, el trabajo o tus hobbies me pone igual o más feliz que a vos.',
      'Entre canciones compartidas, cafés apurados y mensajes de audio eternos, armamos el mejor equipo posible.',
      'Las travesuras de la infancia ahora volvieron convertidas en anécdotas favoritas que contamos cada año.',
      'Qué suerte tenemos de compartir no solo la familia, sino también esa amistad sincera que resiste todo.'
    ],
    rasgos: [
      'Tenés una mezcla preciosa de ternura, carácter firme y ganas honestas de vivir la vida a tu manera.',
      'Admiro muchísimo tu independencia, tu creatividad y la nobleza con que tratás a tus amigos.',
      'Ya hace tiempo dejaste de seguir mis pasos para abrir los tuyos propios con muchísima luz.',
      'Tu sinceridad directa —dicha siempre con respeto— me ayuda a ver las cosas más claras.',
      'Conservás una alegría fresca y natural que mejora el humor de cualquiera que comparta un rato con vos.',
      'Sos valiente cuando toca empezar algo nuevo y generosa cuando alguien precisa una mano.',
      'Tu empatía genuina hacia los demás demuestra el corazón enorme que llevás adentro.',
      'Me encanta cómo defendés tus valores sin perder nunca el sentido del humor.',
      'Tu forma liviana de disfrutar lo simple nos enseña a todos a bajar un cambio y sonreír.',
      'Sos auténtica de verdad, y esa seguridad tranquila te hace brillar sin esfuerzo.'
    ],
    deseos: [
      'Deseo que este nuevo año te regale viajes lindos, amistades verdaderas y metas cumplidas una por una.',
      'Ojalá nunca te falten calma en el corazón, salud plena ni motivos reales para festejar cada mes.',
      'Que te rodeen personas que te respeten, te hagan reír fuerte y celebren tu brillo sin envidias.',
      'Te auguro un ciclo lleno de oportunidades geniales, música nueva y tardes tranquilas disfrutando lo que amás.',
      'Que cada proyecto que empieces este año crezca con fuerza y te llene de orgullo propio.',
      'Deseo que sigas animándote a probar caminos distintos sabiendo que acá siempre tenés respaldo seguro.',
      'Que hoy recibas el doble de mimos, fotos lindas y sorpresas pensadas especialmente para vos.',
      'Ojalá tengas paz para elegir bien, tiempo para descansar y energía para disfrutar tu edad a fondo.',
      'Que tus deseos más lindos encuentren atajo pronto y este año supere todas tus expectativas.',
      'Te deseo salud, libertad, amor bonito y cientos de risas nuevas junto a quienes te quieren bien.'
    ],
    posdatas: [
      'P.D.: Por hoy tenés permiso oficial de elegir la torta, la música y pedir un deseo extra.',
      'P.D.: Aunque crezcas mil años más, para mí siempre vas a tener abrazo seguro.',
      'P.D.: Esta semana salimos a festejar mano a mano como merecés; te quiero enorme.',
      'P.D.: Gracias por ser mi hermana, mi amiga y mi risa segura en los días grises.',
      'P.D.: Disfrutá muchísimo con tu gente hoy y guardame una foto del brindis.',
      'P.D.: Te mando un beso gigante y todo mi orgullo de hermana mayor.',
      'P.D.: Hoy se te permite no ordenar nada y solo recibir cariño.',
      'P.D.: Feliz cumpleaños, pequeña gigante; que sea el mejor año hasta ahora.',
      'P.D.: Prometo prestarnos una remera linda para la próxima salida sin protestar.',
      'P.D.: Siempre acá hinchando por vos en primera fila.'
    ],
    extraCorto: ['Te quiero más de lo que entra en un mensaje.', 'Brillá siempre con esa energía tan linda.', 'Feliz día a mi hermana menor favorita.']
  },

  // 9. Entry #4 (6 sessions!!): frases para felicitar a mi yerno (supports feliz-cumpleanos-para-un-yerno)
  {
    slugPrefix: 'felicitar-yerno',
    tituloPad: 'en familia',
    hub: {
      tipo: 'hub',
      slug: 'frases-para-felicitar-a-mi-yerno',
      destinatario: 'yerno',
      cabecera: 'frases para felicitar',
      modificador: 'a mi yerno',
      keyword: 'frases para felicitar a mi yerno',
      titulo: 'Frases para felicitar a mi yerno - 50 Mensajes',
      h1: 'Frases para felicitar a mi yerno: 50 mensajes cordiales',
      meta: '50 frases para felicitar a mi yerno en su cumpleaños: gratitud sincera por cómo cuida a tu hija, tono respetuoso de suegros y tarjetas editables.',
      emoji: '🥂',
      lead: 'Elegir las palabras justas para felicitar a un yerno pide equilibrio entre calidez familiar y respeto: agradecer su trato hacia tu hija, valorar su presencia en la mesa y desearle lo mejor para su nuevo año.\n\nReunimos 50 mensajes naturales, elegantes y cercanos pensados desde la voz de suegros agradecidos, ideales para WhatsApp o una tarjeta impresa junto a su obsequio.',
      grupo: 'familia',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo felicitar a tu yerno con cordialidad genuina sin caer en formalidades frías',
      seoTexto: 'A los yernos les llega hondo sentirse verdaderamente bienvenidos en la familia. Mencionar su buen trato en las reuniones, reconocer cómo acompaña a tu hija y conservar el trato habitual (vos o usted) logra el tono exacto.\n\nNuestras 50 opciones alternan mensajes breves cordiales, textos con humor amable de sobremesa y dedicatorias agradecidas para entregar en papel o enviar por celular.\n\nElegí la frase que mejor refleje su trato cotidiano y personalizala con su nombre y la firma de tus suegros o de toda la familia en pocos segundos.'
    },
    cierresTitulo: [
      'por el respeto en nuestra mesa', 'celebrando tenerte en la familia', 'agradeciendo cómo cuidás a mi hija', 'con aprecio sincero de tus suegros', 'por tu buen humor en cada comida',
      'deseándote salud en tu nuevo año', 'por ser un compañero tan presente', 'al hombre noble que se sumó acá', 'con cordialidad cálida en tu día', 'por tus charlas llenas de respeto',
      'celebrando el equipo que formaron', 'por cada gesto atento en silencio', 'lleno de logros para tu trabajo', 'por traer calma y alegría a casa', 'con deseos francos de bienestar',
      'por el cariño que nos demostrás', 'brindando hoy por tus proyectos', 'por acompañarnos con buena cara', 'con admiración por tu compromiso', 'en tu fecha rodeado de afectos',
      'por cuidar los pequeños detalles', 'con gratitud por tu noble trato', 'para seguir sumando lindas cenas', 'por tu palabra firme y respetuosa', 'llenando de paz tu nuevo capítulo',
      'por hacer tan feliz a nuestra hija', 'con simpatía y afecto verdadero', 'por tu disposición en todo tiempo', 'celebrando una vida en equilibrio', 'por tu calma frente a cada desafío',
      'con el abrazo sincero de casa', 'por tus aportes en cada reunión', 'deseando viajes y descansos hoy', 'por construir un hogar tan lindo', 'con respeto por tus grandes metas',
      'por compartir risas en sobremesa', 'al yerno que ganamos como hijo', 'con buenos augurios para tu año', 'por tu sencillez y trato abierto', 'en tu cumpleaños de buena ley',
      'por la paz que se nota al verlos', 'con buena salud para tu caminar', 'por tu generosidad sin adornos', 'celebrando tu entrega de diario', 'con aprecio limpio en esta fecha',
      'por ser bienvenido siempre aquí', 'deseando éxito en lo que viene', 'por cuidar la armonía de todos', 'con un saludo franco y afectuoso', 'por tu presencia tan valiosa hoy'
    ],
    aperturas: [
      'Hoy celebramos tu cumpleaños y nos alegra muchísimo saludarte con el cariño y el respeto que te ganaste en esta familia.',
      'Desde que llegaste a nuestra casa, cada reunión sumó buena charla, respeto y una sonrisa sincera: muy feliz día.',
      'Al empezar un nuevo año en tu vida, queremos desearte salud, calma y el mismo bienestar que ayudás a construir todos los días.',
      'No es fácil encontrar alguien que cuide con tanto respeto y alegría a nuestra hija, y por eso hoy te felicitamos de corazón.',
      'Que esta fecha te encuentre disfrutando en paz, con comida rica y rodeado de quienes te queremos bien.',
      'Feliz cumpleaños a un yerno excelente: agradecemos tu trato sencillo, tu humor amable y tu compañía constante.',
      'En tu día te mandamos un saludo muy sincero valorando la armonía hermosa que construís junto a nuestra hija.',
      'Celebrar tu cumpleaños es también celebrar la suerte enorme de tenerte sentado a nuestra mesa como uno más de casa.',
      'Te deseamos un año nuevo colmado de metas alcanzadas, descanso merecido y buenas noticias en lo personal y laboral.',
      'Recibí hoy nuestro abrazo afectuoso y nuestros mejores deseos de salud y alegría para este ciclo que comienza.'
    ],
    escenas: [
      'Las sobremesas de domingo se disfrutan mucho más cuando estás vos sumando anécdotas, buena onda y disposición para ayudar.',
      'Ver la tranquilidad y la sonrisa con que nuestra hija te mira confirma cada día la linda elección que hizo.',
      'Siempre recordamos con agrado tu trato atento en las fechas importantes y tu calma para dar una mano sin que nadie lo pida.',
      'Entre el trabajo diario y los compromisos de la semana, se nota el esfuerzo que ponés para compartir momentos en familia.',
      'Las charlas distendidas alrededor de la mesa nos demuestran lo fácil y natural que resulta conversar con vos.',
      'Cada vez que visitan casa traen una energía luminosa que nos deja siempre con ganas de repetir el encuentro.',
      'Tu forma respetuosa de integrarte a nuestras tradiciones familiares sin perder tu propio estilo es muy valorada por todos.',
      'Nos da una gran tranquilidad ver cómo resuelven los planes y los imprevistos hablando siempre como un equipo.',
      'Compartir celebraciones, cafés y buenos brindis juntos va tejiendo recuerdos muy cálidos año tras año.',
      'Agradecer tu presencia en este día sale natural porque los gestos cotidianos hablan solos.'
    ],
    rasgos: [
      'Tu nobleza, tu sentido práctico y tu trato respetuoso hacen que seas alguien muy fácil de estimar.',
      'Admiramos tu constancia en el trabajo y la calma con la que cuidás el clima del hogar.',
      'Tu buen humor discreto y tu sinceridad abierta construyen confianza desde el primer día.',
      'Que sepas escuchar con paciencia y aportar criterio sereno dice muchísimo de tus valores.',
      'Sos un hombre correcto, atento y generoso, virtudes que hoy valen el doble.',
      'Tu equilibrio entre responsabilidad y ganas de disfrutar la vida inspira respeto en toda la mesa.',
      'La forma cuidadosa con que te preocupás por el bienestar de nuestra hija nos llena de paz.',
      'Conservás una sencillez franca que vuelve cada encuentro mucho más cálido y cercano.',
      'Tu lealtad hacia tu pareja y tu respeto hacia nuestra familia hablan de una gran madurez.',
      'La buena disposición que mostrás siempre refleja un corazón íntegro y trabajador.'
    ],
    deseos: [
      'Te deseamos salud plena, proyectos laborales que te entusiasmen y mucha paz en tu hogar.',
      'Ojalá este nuevo año te regale descanso merecido, viajes lindos y motivos concretos para brindar.',
      'Que nunca te falten tiempo para disfrutar tus gustos, buena compañía ni energía para tus objetivos.',
      'Deseamos que sigas cosechando los frutos de tu esfuerzo y compartiendo momentos felices en pareja.',
      'Que los próximos doce meses vengan llenos de estabilidad, alegría limpia y buenos encuentros familiares.',
      'Te auguramos claridad para cada decisión nueva y muchas razones para estar orgulloso de tu camino.',
      'Que la vida te devuelva multiplicado el cariño y la dedicación que entregás cada día.',
      'Espero que celebres hoy a gusto, rodeado de risas y buena mesa con quienes querés.',
      'Ojalá se cumplan esos planes pendientes que venís proyectando con tanto entusiasmo.',
      'Que la salud y el buen ánimo te acompañen firmes durante toda esta nueva etapa.'
    ],
    posdatas: [
      'P.D.: Recordá que en esta casa siempre sos bienvenido y ya te debemos un brindis.',
      'P.D.: Disfrutá mucho tu día y ojalá te sorprendan con tu comida favorita.',
      'P.D.: Gracias por cuidar tan bien el vínculo familiar; muy feliz cumpleaños.',
      'P.D.: Cuando coordinemos la próxima cena celebramos tu fecha como corresponde.',
      'P.D.: Un abrazo cordial y sincero de parte de toda nuestra familia.',
      'P.D.: Que este año sea uno de los más lindos y tranquilos hasta ahora.',
      'P.D.: Gracias por sumar siempre buena energía en nuestras reuniones.',
      'P.D.: Salud por vos, por tu trabajo y por la vida linda que están armando.',
      'P.D.: Con todo nuestro aprecio, tus suegros que te estiman muchísimo.',
      'P.D.: Hoy permitite bajar el ritmo y disfrutar cada saludo.'
    ],
    extraCorto: ['Es una alegría verdadera tenerte en la familia.', 'Gracias por tu trato tan respetuoso y cordial.', 'Un abrazo muy grande en tu cumpleaños.']
  },

  // 10. Entry #5 (5 sessions!!): frases de 15 años para un hijo varón (supports feliz-15-anos-hijo)
  {
    slugPrefix: '15-anos-hijo-varon',
    tituloPad: 'al cumplir quince',
    hub: {
      tipo: 'hub',
      slug: 'frases-de-15-anos-para-un-hijo-varon',
      destinatario: 'hijo',
      cabecera: 'frases de 15 años',
      modificador: 'para un hijo varón',
      keyword: 'frases de 15 años para un hijo varón',
      titulo: 'Frases de 15 años para un hijo varón - 50 Mensajes',
      h1: 'Frases de 15 años para un hijo varón: 50 mensajes',
      meta: '50 frases de 15 años para un hijo varón: orgullo de padres por su adolescencia noble, humor cercano y tarjetas editables para regalar hoy.',
      emoji: '🎉',
      lead: 'Cumplir quince años también es un hito enorme para un hijo varón: deja atrás los juegos de infancia primera y empieza a mostrar ideas propias, carácter firme y ganas de comerse el mundo.\n\nEsta colección suma 50 mensajes escritos sin cursilerías forzadas ni sermones, combinando orgullo de padres, cercanía y humor sano para acompañar su regalo, publicar en redes o enviar por WhatsApp.',
      grupo: 'edades',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo felicitar a un hijo varón de 15 años con cercanía sin sonar sermón',
      seoTexto: 'A los 15 años un chico ya no quiere que le hablen como a un nene pequeño, pero valora muchísimo saber que sus padres confían en su criterio y se sienten orgullosos de la persona que es.\n\nUn buen mensaje equilibra un guiño tierno o cómplice de su niñez con aliento claro para sus deportes, música, estudios y amigos actuales.\n\nPodés sumar su apodo en nuestro personalizador y descargar una postal en tono Noche, Oliva o Celeste lista para compartir o imprimir.'
    },
    cierresTitulo: [
      'por tus quince años tan esperados', 'celebrando el joven que sos hoy', 'con orgullo por tu gran corazón', 'al empezar esta nueva etapa joven', 'por la chispa que traes a casa',
      'animando siempre tus propios sueños', 'por tus risas y pasión tan clara', 'sin perder nunca tu noble esencia', 'firme al descubrir tus proyectos', 'para disfrutar a pleno esta edad',
      'con respaldo seguro de tus padres', 'por tu esfuerzo diario en estudios', 'celebrando tus quince con amigos', 'por ser tan auténtico y derecho', 'guiando con humor tu crecimiento',
      'por cada paso que te hace crecer', 'en una etapa llena de energía', 'por defender lo que creés justo', 'con confianza plena en tu camino', 'para recordar siempre este quince',
      'por tu talento y empuje constante', 'celebrando tu voz ya bien propia', 'por alegrarnos con cada ocurrencia', 'en tus quince de metas brillantes', 'por cuidar bien a tu grupo leal',
      'lleno de música y tardes libres', 'por tu respeto en cada conversación', 'con luz para elegir tus pasiones', 'por los recuerdos desde tu cuna', 'animándote a aprender sin temor',
      'para festejar bien alto con todos', 'por esa curiosidad que te mueve', 'en tu cumpleaños de quince primaveras', 'por tu temple tranquilo y honesto', 'con ganas de verte feliz siempre',
      'por cada gol o logro celebrado', 'abriendo puertas nuevas a tu edad', 'por hacer fácil sentirse orgullosos', 'con buena salud para tus juegos', 'por mantener viva tu humildad hoy',
      'en tu fecha de grandes ilusiones', 'por compartir mesa con buen humor', 'con todo nuestro amor sin medidas', 'para aprovechar cada día nuevo', 'por sorprender con tus buenas ideas',
      'celebrando tu fuerza adolescente', 'por ser tan noble con tu familia', 'con calma frente a cada decisión', 'por dejar atrás la niñez en paz', 'para vivir unos quince increíbles'
    ],
    aperturas: [
      'No puedo creer que ya estés cumpliendo quince años, hijo querido: parece ayer que aprendías a andar en bici y hoy nos sorprendés con tu mirada propia.',
      'Llegaron tus quince y queremos decirte algo claro antes que cualquier regalo: estamos inmensamente orgullosos del pibe noble que sos.',
      'Quince años son una etapa espectacular para descubrir pasiones, equivocarse sin miedo y armar recuerdos con amigos que duran toda la vida.',
      'Hoy celebramos tus quince con una mezcla hermosa de emoción por todo lo vivido y entusiasmo por la persona que estás formando.',
      'Feliz quince, hijo: ya no sos aquel nene chiquito, pero seguís trayendo la misma alegría contagiosa a cada rincón de casa.',
      'Al empezar este capítulo de tus quince años, queremos que sientas que tu familia confía de lleno en tu criterio y en tu corazón.',
      'Qué lujo ver cómo llegás a los quince siendo un chico respetuoso, despierto y fiel a sus propios valores.',
      'Hoy las velas marcan quince y el saludo más honesto es agradecerte por llenar nuestra casa de vida, música y charlas inesperadas.',
      'A los quince todo se siente nuevo y gigante; ojalá nunca te falte coraje para probar caminos que te entusiasmen de verdad.',
      'Festejamos tu día sabiendo que este quince es apenas el comienzo de un montón de sueños lindos que vas a conquistar.'
    ],
    escenas: [
      'Entre el colegio, tus auriculares, las salidas con amigos y tu deporte favorito, da gusto verte crecer con tanta energía.',
      'Todavía nos reímos mirando tus fotos de chico mientras hoy nos peleás por la última porción de torta en la mesa.',
      'Me encanta cuando te sentás a contarnos una banda nueva, un proyecto de clase o una anécdota del día con entusiasmo real.',
      'Ver cómo cuidás a tus amigos y defendés las cosas en las que creés nos da una tranquilidad enorme.',
      'Cada vez que ayudás en casa sin que te lo pidan o tirás un chiste justo en un día cansado, nos hacés sentir afortunados.',
      'Los quince son también el permiso lindo para armar tu propio estilo, tus metas y tus planes de fin de semana.',
      'Guardamos en la memoria cada acto escolar, cada partido y cada risa de sobremesa que nos trajo hasta este día.',
      'A veces hablamos menos que cuando eras chico, pero las charlas profundas que surgen ahora valen por diez.',
      'Mirarte dormir tarde los sábados y correr a disfrutar con tus amigos nos recuerda lo valiosa que es esta edad.',
      'Celebrar tus quince rodeado de quienes te quieren bien es la mejor foto que podemos guardar este año.'
    ],
    rasgos: [
      'Tu nobleza natural, tu sentido del humor rápido y tu forma franca de mirar al frente son tu mayor fortaleza.',
      'Sos un chico inteligente, leal y con buen corazón, de esos que caen bien porque no necesitan fingir nada.',
      'Me admira cómo combinás independencia creciente con un respeto sincero hacia tu familia.',
      'Tenés sensibilidad para notar cuando alguien la pasa mal y coraje para aportar una mano.',
      'Tu curiosidad constante por aprender cosas nuevas te va a llevar mucho más lejos de lo que imaginás.',
      'Que defiendas tu opinión con calma y escuches a los demás habla de una madurez hermosa para tus quince.',
      'Tu alegría sana y tu manera directa de pedir ayuda cuando hace falta nos hacen confiar siempre en vos.',
      'Sos perseverante cuando algo te apasiona de verdad, y esa energía vale oro para el futuro.',
      'Conservás un lado tierno y divertido que hace imposible enojarse por mucho tiempo en casa.',
      'Llevás tus valores con naturalidad, sin posar y dejando buena huella en cada grupo donde estás.'
    ],
    deseos: [
      'Te deseo unos quince llenos de salud, risas grandes, aprendizajes que te entusiasmen y amigos de los verdaderos.',
      'Ojalá disfrutes tu adolescencia sin apuro, celebrando tus avances y aprendiendo tranquilo de cada tropiezo.',
      'Que nunca te falten metas que te den ganas de levantarte ni la paz de saber que siempre tenés casa segura.',
      'Deseo que este año descubras talentos nuevos, viajes lindos y pasiones que te acompañen mucho tiempo.',
      'Que te rodee gente honesta que sume buena energía, respete tu forma de ser y festeje tus logros.',
      'Te auguro un gran año escolar, partidos o proyectos memorables y tardes libres para disfrutar a gusto.',
      'Que la vida te regale oportunidades claras y la cabeza despierta para elegir siempre lo que te hace bien.',
      'Ojalá mires atrás dentro de diez años y recuerdes estos quince con una sonrisa gigante.',
      'Que nunca pierdas las ganas de preguntar, crear y reírte de corazón junto a quienes querés.',
      'Te deseamos buena salud, buen descanso y un festejo que supere todo lo que imaginaste.'
    ],
    posdatas: [
      'P.D.: Recordá que si algún día te equivocás, en casa siempre vas a encontrar consejo y abrazo antes que reto.',
      'P.D.: Hoy se vale festejar fuerte con tus amigos y elegir la comida que más te gusta.',
      'P.D.: Felices quince, campeón; tus padres te aman con todo el orgullo del mundo.',
      'P.D.: Disfrutá el día sin apuro y guardate las mejores fotos para después.',
      'P.D.: Seguí creciendo libre, curioso y con ese corazón enorme que tenés.',
      'P.D.: Por hoy te perdonamos si dejás la música un poquito más alta en tu pieza.',
      'P.D.: Gracias por estos quince años llenos de vida y buenas historias juntos.',
      'P.D.: Salud por esta etapa nueva y por todo lo gigante que vas a lograr.',
      'P.D.: Un abrazo gigante y toda nuestra confianza siempre puesta en vos.',
      'P.D.: Que hoy sea el inicio de un año inolvidable en cada sentido.'
    ],
    extraCorto: ['Tu familia hincha siempre por vos.', 'Disfrutá tus quince al máximo con tu gente.', 'Te queremos inmenso, hijo querido.']
  },

  // 11. Entry #6 (5 sessions) + Entry #7 (4 sessions): feliz cumpleaños mi amor cortos para whatsapp
  {
    slugPrefix: 'mi-amor-whatsapp',
    tituloPad: 'hoy en WhatsApp',
    hub: {
      tipo: 'hub',
      slug: 'feliz-cumpleanos-mi-amor-cortos-whatsapp',
      destinatario: 'amor',
      cabecera: 'feliz cumpleaños mi amor',
      modificador: 'cortos para WhatsApp',
      keyword: 'feliz cumpleaños mi amor cortos para whatsapp',
      titulo: 'Feliz cumpleaños mi amor cortos WhatsApp (50)',
      h1: 'Feliz cumpleaños mi amor: 50 mensajes cortos para WhatsApp',
      meta: '50 mensajes cortos de feliz cumpleaños mi amor para WhatsApp y estados: frases románticas breves, directas y tarjetas PNG listas para enviar.',
      emoji: '❤️',
      lead: 'A veces un mensaje breve que llega apenas despierta tu pareja dice mucho más que un texto eterno: directo, cálido, pensado para leerse en la pantalla del celular con una sonrisa inmediata.\n\nEsta colección reúne 50 dedicatorias cortas de amor —ideales para WhatsApp, notas de audio rápidas o estados de Instagram— listas para sumar su apodo y bajar en tarjeta cuadrada o vertical 9:16.',
      grupo: 'tono',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo mandar un saludo corto a tu amor por WhatsApp que realmente emocione',
      seoTexto: 'En mensajes breves cada palabra cuenta: cambiá el saludo inicial por el apodo íntimo con que se llaman, sumá un plan para la noche (una cena, un paseo o el desayuno pendiente) y evitá recargar con demasiados emojis repetidos.\n\nSi buscás textos más largos o cartas para leer en papel, visitá nuestra colección principal de cumpleaños para mi amor; acá encontrás 50 chispas románticas ágiles para abrir o cerrar su día.\n\nPodés bajar cada frase como tarjeta limpia o historia 9:16 para Instagram y sumar una foto propia antes de compartirla.'
    },
    cierresTitulo: [
      'para abrir tu mañana con besos', 'directo a tu pantalla y corazón', 'breve y sincero desde que amaneció', 'en pocas líneas llenas de ternura', 'celebrando elegirnos cada mañana',
      'pensando en tu risa apenas despierto', 'corto para leer en un suspiro', 'con promesa de abrazo bien largo', 'brillando en nuestro estado de hoy', 'por cada cafe compartido en calma',
      'que resume cuánto te disfruto', 'enviado con todo mi cariño ya', 'para recordar nuestro mejor equipo', 'sin adornos ni vueltas innecesarias', 'celebrando tu voz en mis mañanas',
      'con ganas locas de verte esta noche', 'para la persona más linda de acá', 'guardando un deseo para los dos', 'lleno de calma en tu día especial', 'que llega antes del primer café',
      'por hacer tan liviana la rutina', 'directo desde el lugar que amo', 'para sonreír frente al celular hoy', 'con un plan lindo para esta tarde', 'celebrando cada día a tu lado',
      'cortito pero escrito con todo amor', 'por tus abrazos que ordenan todo', 'en esta fecha que tanto esperaba', 'con un brindis chico para nosotros', 'por ser mi hogar en cualquier parte',
      'para iluminar tu pantalla temprano', 'con admiración por lo que sos hoy', 'lleno de paz para tu nueva edad', 'recordando por qué te elijo siempre', 'por nuestras risas sin ningún guion',
      'en un mensaje simple y verdadero', 'para acompañarte desde el despertar', 'celebrando el gusto de quererte bien', 'con un beso guardado hasta verte', 'por volver mágicos los días comunes',
      'directo al corazón de mi compañero', 'sin exagerar ni una sola palabra', 'para arrancar tu festejo con luz', 'por tu paciencia y dulzura diaria', 'brindando en línea por tu salud',
      'corto para guardar en tus favoritos', 'por cada viaje chico que armamos', 'llenando de amor tu chat temprano', 'con todo lo lindo que te merecés', 'celebrando tu vida hoy y siempre'
    ],
    aperturas: [
      'Buen día, amor: solo quiero que el primer mensaje que leas hoy te recuerde cuánto te amo y lo lindo que sos.',
      'No hace falta escribir un libro para decirte que sos mi lugar favorito en el mundo entero. Muy feliz día.',
      'Hoy cumple años mi persona preferida, la que vuelve lindos hasta los lunes nublados. Que sea un día hermoso.',
      'Te dejo este mensajito corto antes de que arranquen tus mil cosas: gracias por existir y por elegirme cada día.',
      'Un beso enorme directo a tu pantalla para celebrar tu vida, tu risa y todo lo que compartimos juntos.',
      'Corto y sin vueltas: sos el mejor regalo que me tocó vivir y hoy quiero verte sonreír de principio a fin.',
      'Feliz cumpleaños a mi amor, mi calma y mi cómplice en cada plan simple o loco que inventamos.',
      'Aunque te lo repita hoy veinte veces en persona, quería dejártelo también escrito: te amo con el corazón lleno.',
      'Despertar sabiendo que es tu cumpleaños me pone de buen humor desde el minuto uno. ¡Que lo disfrutes mucho!',
      'Pocas palabras y una certeza gigante: cada año tuyo a mi lado me confirma que sos mi hogar.'
    ],
    escenas: [
      'Hoy te debo el desayuno sin apuro, el abrazo más largo y el brindis por todo lo que nos espera este año.',
      'Desde tus mates o cafés de la mañana hasta tu forma de reírte con los ojos, cada detalle tuyo me enamora igual.',
      'Me encanta cómo convertís un rato cualquiera en el mejor momento de mi semana sin hacer ningún esfuerzo.',
      'Cuando nos cruzamos a la tarde ya tengo lista una sonrisa y un plan para seguir celebrando tu fecha.',
      'Guardé toda mi paciencia para hoy darte todos los gustos que merecés y mimarte sin mirar el reloj.',
      'Las fotos tuyas que tengo en el celular siguen siendo mi recordatorio favorito de cuánta suerte tuve.',
      'Solo un rato más entre pendientes y ya celebramos mano a mano con buena música y algo rico.',
      'Escuchar tu voz hoy es todavía mejor sabiendo que inaugurás una etapa nueva llena de planes propios.',
      'Cualquier esquina común se vuelve linda si vamos juntos charlando de cualquier cosa.',
      'Hoy en el chat sobran adornos porque lo más lindo ya lo tenemos cuando nos miramos de cerca.'
    ],
    rasgos: [
      'Tu ternura simple, tu risa franca y tu manera de cuidarme en silencio valen el mundo entero.',
      'Sos compañía real, humor ligero y el abrazo exacto cuando necesito bajar mil cambios.',
      'Me encanta tu forma honesta de querer, sin poses y siempre poniendo el cuerpo en las importantes.',
      'Tu calma me equilibra, tu alegría me contagia y tu cariño me hace sentir invencible.',
      'Con vos nunca hace falta actuar ni esconder cansancio: alcanzás con una mirada para entender todo.',
      'Admiro tu empuje, tu bondad y la dulzura natural que repartís sin darte cuenta.',
      'Sos tan auténtico y cálido que enamorarse de vos cada día resulta lo más fácil del universo.',
      'Tu lealtad en las buenas y tu abrazo firme en las difíciles son mi tranquilidad favorita.',
      'Me fascina esa mezcla tuya de carácter decidido y ternura de domingo tranquila.',
      'Hacés que querer sea liviano, alegre y sincero desde el primer día.'
    ],
    deseos: [
      'Te deseo salud plena, calma en la cabeza y un año repleto de planes cumplidos juntos.',
      'Ojalá este nuevo ciclo te regale días lindos, metas conquistadas y mil motivos para reír.',
      'Que nunca te falten besos tempranos, tiempo para vos ni razones reales para brindar.',
      'Deseo verte feliz, liviano y orgulloso de cada paso que des en estos próximos meses.',
      'Que cada deseo que pidas frente a la vela te encuentre con salud y buena energía.',
      'Ojalá sumemos viajes cortos, sobremesas eternas y muchas fotos nuevas en la galería.',
      'Te deseo paz en tus días, éxito en lo que te apasiona y muchísimo amor a tu alrededor.',
      'Que todo lo lindo que me das vuelva multiplicado a tu vida en este cumpleaños.',
      'Espero que hoy te mimen todos y que esta noche la cierres con el corazón lleno.',
      'Que este año sea tu mejor versión hasta ahora, con nosotros siempre de la mano.'
    ],
    posdatas: [
      'P.D.: No hagas planes a la noche que el festejo principal corre por mi cuenta.',
      'P.D.: Te mando mil besos ahora y te los cobro en vivo apenas nos veamos.',
      'P.D.: Dejá el celular un rato y disfrutá cada minuto de tu cumpleaños, amor.',
      'P.D.: Ya elegí tu sorpresa; preparate para una sonrisa grande.',
      'P.D.: Te amo más hoy que ayer y muchísimo menos que mañana.',
      'P.D.: Feliz día al dueño de todas mis sonrisas favoritas.',
      'P.D.: Contestame cuando puedas, que solo quería abrir tu mañana bonito.',
      'P.D.: Hoy se te perdona todo menos olvidarte de pedir un deseo lindo.',
      'P.D.: Brindemos esta noche por vos y por nosotros.',
      'P.D.: Beso apretado en el chat; el de verdad te espera en un rato.'
    ],
    extraCorto: ['Sos mi mejor parte de cada día.', 'Te amo infinito, feliz cumpleaños.', 'Nos vemos en un rato para festejar juntos.']
  },

  // 12. Entry #10 (4 sessions): mensajes para una médica en su cumpleaños (supports feliz-cumpleanos-para-doctora)
  {
    slugPrefix: 'medica-cumpleanos',
    tituloPad: 'en su profesión',
    hub: {
      tipo: 'hub',
      slug: 'mensajes-para-una-medica-en-su-cumpleanos',
      destinatario: 'doctora',
      cabecera: 'mensajes',
      modificador: 'para una médica en su cumpleaños',
      keyword: 'mensajes para una médica en su cumpleaños',
      titulo: 'Mensajes para una médica en su cumpleaños (50)',
      h1: 'Mensajes para una médica en su cumpleaños: 50 textos',
      meta: '50 mensajes para una médica en su cumpleaños: gratitud de pacientes, colegas o familia, respeto por su vocación y tarjetas editables gratis.',
      emoji: '🩺',
      lead: 'Saludar a una médica en su cumpleaños es una linda oportunidad para agradecer la humanidad que hay detrás del guardapolvo: las guardias largas, la escucha paciente y el cuidado real por las personas.\n\nReunimos 50 mensajes sobrios, cálidos y respetuosos adaptables tanto si escribís como paciente agradecido, compañera de hospital o familiar orgulloso, con tarjeta limpia lista para imprimir o enviar por WhatsApp.',
      grupo: 'profesionales',
      creado: FECHA,
      actualizado: FECHA,
      seoTitulo: 'Cómo felicitar a una médica sin perder el respeto ni mezclar consultas',
      seoTexto: 'En su fecha personal, una profesional de la salud agradece mucho que reconozcan su vocación y le deseen descanso real —sin sumar preguntas clínicas en la posdata—.\n\nConservá el trato de usted o vos según la confianza habitual que comparten en consultorio, guardia o familia. Todas las publicaciones permiten incluir su nombre y bajar una postal en tonos Marfil o Celeste bien legibles.\n\nElegí una opción cálida, sobria o cercana según si escribís como paciente agradecido, compañera de guardia o familiar orgulloso.'
    },
    cierresTitulo: [
      'agradeciendo su enorme vocación', 'por su calma en cada consulta', 'celebrando a quien cuida vidas', 'con gratitud por su trato humano', 'por su escucha clara y paciente',
      'deseando descanso tras la guardia', 'por honrar su oficio con alma', 'con admiración por su entrega', 'para una profesional de primera', 'por dar calma en horas difíciles',
      'con respeto sincero de paciente', 'por su criterio firme y sereno', 'celebrando tu luz sin guardapolvo', 'por acompañar cada paso médico', 'con salud para quien nos cuida',
      'por tus palabras claras y dulces', 'en tu fecha lejos del reloj hoy', 'por sostener equipos con altura', 'con aplauso limpio por tu labor', 'por cuidar personas y no solo casos',
      'deseando un año liviano y sano', 'por tu constancia en las guardias', 'con aprecio sincero de colegas', 'por inspirar paz al conversar', 'en tu cumpleaños de manos limpias',
      'por tu formación y sensibilidad', 'con tiempo libre bien merecido', 'por equilibrar ciencia y calidez', 'en una jornada llena de afectos', 'por dejar calma en cada pasillo',
      'con deseos francos de bienestar', 'por tu temple en días intensos', 'para brindar hoy por tu salud', 'por hacer fácil confiar en vos', 'con respeto por tu larga carrera',
      'por cada diagnóstico explicado bien', 'en tu día para dejarte mimar', 'por cuidar sin perder la sonrisa', 'con armonía en casa y consultorio', 'por tu empatía que no se gasta',
      'celebrando tu nueva etapa vital', 'por tu estudio y dedicación real', 'con gracias limpias en tu fecha', 'por sostener esperanza con calma', 'en tu descanso de este gran día',
      'por ser guía de quienes te miran', 'con buena mesa y linda compañía', 'por elegir siempre servir con bien', 'con gratitud eterna por tu mano', 'para que este año te cuide mucho'
    ],
    aperturas: [
      'En su cumpleaños quiero hacer una pausa para saludarla con afecto y agradecer la calidez humana con la que ejerce su profesión.',
      'Hoy celebramos la vida de una médica admirable, de esas que curan con conocimiento sólido y también con una palabra serena.',
      'Feliz cumpleaños: que esta jornada la encuentre lejos de las urgencias, descansando tranquila y recibiendo todo el cariño que merece.',
      'Cuando alguien dedica sus días a cuidar la salud de otros, su cumpleaños merece un saludo especial lleno de gratitud y respeto.',
      'Le mando hoy mis mejores deseos de salud y bienestar, agradeciendo de corazón la paciencia que transmite en cada consulta.',
      'Entre guardias, estudios y horarios largos, ojalá hoy tenga tiempo real para brindar y celebrar sin mirar el reloj.',
      'Un saludo muy cálido en su fecha para una profesional que demuestra cada día que la medicina también se ejerce con empatía.',
      'Gracias por sostener la calma y explicar con claridad cuando uno llega preocupado: hoy todo ese cuidado vuelve en forma de felicitación.',
      'Que empiece un nuevo año lleno de equilibrio entre su vocación admirable y momentos felices para usted y los suyos.',
      'Feliz cumpleaños a quien acompaña historias difíciles con respeto firme, ciencia y un trato genuinamente humano.'
    ],
    escenas: [
      'Se valora muchísimo cuando un médico levanta la mirada, escucha sin apuro y explica cada paso con palabras simples que tranquilizan.',
      'Detrás de cada jornada intensa en consultorio o guardia hay horas silenciosas de preparación que rara vez reciben aplauso suficiente.',
      'En los pasillos del hospital o en las charlas de equipo, su presencia serena ayuda a bajar la tensión incluso en días movidos.',
      'Que los pacientes recuerden su nombre con una sonrisa tranquila es el mayor reconocimiento posible para tantos años de esfuerzo.',
      'Más allá del guardapolvo y la agenda llena, hoy toca festejar a la persona luminosa que hay detrás de tanta responsabilidad.',
      'A quienes nos tocó compartir una consulta difícil o un turno largo nos queda grabada la dulzura firme con la que acompañó el momento.',
      'Cuando el teléfono por fin queda en silencio y empieza una cena tranquila con los suyos, se nota cuánto disfruta lo sencillo.',
      'Cada paso dado en su carrera refleja disciplina, noches de estudio y una vocación verdadera de servicio.',
      'El respeto espontáneo de colegas y familias habla mucho mejor que cualquier diploma colgado en la pared.',
      'Ojalá hoy se permita recibir mimos y dejar que por un día sean otros quienes cuiden de su descanso.'
    ],
    rasgos: [
      'Su capacidad de unir rigor profesional con trato cercano y amable la distingue de verdad.',
      'Admiro la templanza con que enfrenta imprevistos sin perder jamás la cortesía ni la claridad.',
      'Su empatía real —esa que no suena mecánica ni apurada— aporta muchísimo consuelo en momentos clave.',
      'La constancia con que se actualiza y perfecciona habla de un compromiso serio con cada paciente.',
      'Su humildad para explicar dudas simples con respeto genera una confianza inmediata.',
      'Tiene una mezcla admirable de criterio clínico firme y sensibilidad humana a flor de piel.',
      'La generosidad con que comparte conocimientos con el equipo hace mejor cada jornada laboral.',
      'Su discreción profesional y calidez personal inspiran profundo respeto en quienes la conocen.',
      'Que conserve el buen humor y la dulzura incluso tras guardias exigentes merece todo nuestro reconocimiento.',
      'Su integridad y vocación genuina dejan huella positiva en muchísimas familias.'
    ],
    deseos: [
      'Le deseo salud excelente, guardias tranquilas, descansos completos y un año colmado de satisfacciones personales.',
      'Ojalá este nuevo ciclo le regale tiempo real para viajes, lecturas placenteras y encuentros sin apuro.',
      'Que nunca le falten energía serena, proyectos profesionales gratificantes ni la paz de un hogar cálido.',
      'Deseo que reciba tanto cuidado y buena compañía como el que entrega cada día en su tarea.',
      'Que este año sea mucho más liviano en cansancio y abundante en buenas noticias para celebrar.',
      'Le auguro logros merecidos, equipos solidarios y mañanas tranquilas para disfrutar con calma.',
      'Ojalá pueda cumplir esos planes pendientes que tantas veces quedaron postergados por el trabajo.',
      'Que la salud y el equilibrio la acompañen firmes durante todo este nuevo capítulo de vida.',
      'Deseo que hoy brinde rodeada de sus seres queridos y se sienta profundamente valorada.',
      'Que cada esfuerzo diario vuelva convertido en tranquilidad, reconocimiento y alegría sincera.'
    ],
    posdatas: [
      'P.D.: Por hoy cero consultas ni turnos; solo deseándole un cumpleaños espléndido.',
      'P.D.: Gracias infinitas por su atención humana de siempre; muy feliz día.',
      'P.D.: Ojalá hoy descanse bien, apague alertas y celebre en excelente compañía.',
      'P.D.: Un saludo respetuoso y sincero de parte de toda nuestra familia.',
      'P.D.: Que este año le devuelva salud y calma en cada jornada.',
      'P.D.: Disfrute la torta y las buenas llamadas de hoy sin mirar el reloj.',
      'P.D.: Es un gusto enorme contar con una profesional tan dedicada y cercana.',
      'P.D.: Salud por su vida, su vocación y todo lo bueno que se viene.',
      'P.D.: Con sincero aprecio y admiración por su labor cotidiana.',
      'P.D.: Feliz cumpleaños, doctora; que sea una etapa luminosa y serena.'
    ],
    extraCorto: ['Gracias por cuidar a las personas con tanta calidad.', 'Que hoy sea un día de verdadero descanso.', 'Mis mejores deseos de salud y alegría.']
  }
];

const existentes = cargarExistentes();
const resultado = [];
for (const spec of SPECS) {
  const kwNorm = normalizar(spec.hub.keyword);
  if (existentes.keywords.has(kwNorm)) {
    throw new Error(`Keyword duplicada: ${spec.hub.keyword}`);
  }
  if (existentes.slugs.has(spec.hub.slug)) {
    throw new Error(`Slug hub duplicado: ${spec.hub.slug}`);
  }
  existentes.keywords.add(kwNorm);
  existentes.slugs.add(spec.hub.slug);

  if (spec.hub.titulo.length > 60) {
    throw new Error(`Titulo hub excede 60 (${spec.hub.titulo.length}): ${spec.hub.titulo}`);
  }
  if (spec.hub.meta.length < 120 || spec.hub.meta.length > 165) {
    throw new Error(`Meta hub fuera de rango (${spec.hub.meta.length}): ${spec.hub.slug}`);
  }
  if (spec.hub.lead.length < 300) {
    throw new Error(`Lead hub corto (${spec.hub.lead.length}): ${spec.hub.slug}`);
  }
  if (spec.hub.seoTexto.length < 400) {
    throw new Error(`seoTexto hub corto (${spec.hub.seoTexto.length}): ${spec.hub.slug}`);
  }

  resultado.push(spec.hub);
  const msgs = buildMessages(spec, existentes);
  if (msgs.length !== 50) throw new Error(`Esperaba 50 mensajes en ${spec.hub.slug}, obtuve ${msgs.length}`);
  resultado.push(...msgs);
}

const outPath = 'data/categorias/g19-statcounter-variaciones.json';
fs.writeFileSync(outPath, JSON.stringify(resultado, null, 2) + '\n', 'utf8');
console.log(`OK! Escrito ${outPath}: ${SPECS.length} hubs, ${resultado.length - SPECS.length} mensajes (${resultado.length} registros totales).`);
