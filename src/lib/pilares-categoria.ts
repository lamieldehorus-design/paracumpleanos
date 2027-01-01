import { nombreHub } from './catalogo.ts';

export interface RutaDestacadaPilar {
  slug: string;
  titulo: string;
  intencion: string;
  motivo: string;
  palabras: number;
  tiempoLectura: string;
}

export interface ContrastePilar {
  titulo: string;
  acierto: string;
  evitar: string;
}

export interface PilarInvestigacion {
  kicker: string;
  rutasKicker: string;
  dossierTitulo: string;
  dossierSubtitulo: string;
  dossierParrafos: string[];
  comparativaTitulo: string;
  comparativas: ContrastePilar[];
  ritualTitulo: string;
  ritualDescripcion: string;
  ritualChecklist: string[];
  rutasTitulo: string;
  rutasDescripcion: string;
  rutasDestacadas: RutaDestacadaPilar[];
  clavesUnicas: string[];
  citaUnica: string;
  faqsUnicas: { pregunta: string; respuesta: string }[];
}

interface FichaEntidad {
  id: string;
  regex: RegExp;
  etiqueta: string;
  nucleoHumano: string;
  registroIdeal: string;
  regaloOGesto: string;
  ritualItems: [string, string, string];
  aciertoClave: string;
  errorComun: string;
}

interface FichaAngulo {
  id: string;
  regex: RegExp;
  etiqueta: string;
  enfoqueFormato: string;
  recomendacionUso: string;
  errorFormato: string;
}

export interface PilarInputResumen {
  hub: any;
  mensajes: any[];
  perfil: string;
  cortos: number;
  medios: number;
  largos: number;
  promedioPalabras: number;
  topTemasNombres: string[];
  rutasDestacadas: RutaDestacadaPilar[];
}

const FICHAS_ENTIDADES: FichaEntidad[] = [
  {
    id: 'mama',
    regex: /mama|madre/,
    etiqueta: 'madre',
    nucleoHumano:
      'Con mamá suele pesar más la gratitud concreta por lo cotidiano —las comidas caseras, la escucha silenciosa y cómo ordenó mil tormentas sin hacer ruido— que las frases solemnes de libro.',
    registroIdeal: 'Cercano, agradecido y natural, con escenas reales de mesa familiar o charlas en la cocina.',
    regaloOGesto:
      'Desayuno preparado a su horario favorito, flores de estación con tarjeta escrita a mano o una tarde tranquila sin tareas de la casa.',
    ritualItems: [
      'Abrí con el apodo o trato afectuoso real con el que la llamás en casa.',
      'Nombrá una enseñanza puntual o comida suya que marcó tu historia.',
      'Si vivís lejos, sumá una videollamada corta después del almuerzo.'
    ],
    aciertoClave: 'Agradecer su sostén diario con un recuerdo exacto de este último año.',
    errorComun: 'Pegar un elogio genérico sobre "ser la mejor madre" sin mencionar nada vivido juntos.'
  },
  {
    id: 'papa',
    regex: /papa|padre/,
    etiqueta: 'padre',
    nucleoHumano:
      'A muchos papás les llega hondo que reconozcan su esfuerzo discreto, su sentido del humor o esos ratos compartidos arreglando cosas, viajando en auto o tomando mate sin apuro.',
    registroIdeal: 'Franco, cálido y sin exageraciones forzadas; funciona muy bien unir respeto y complicidad.',
    regaloOGesto:
      'Almuerzo o asado compartido, una foto impresa de una salida juntos o una botella/libro acorde a su hobby con dedicatoria breve.',
    ritualItems: [
      'Recordá algún consejo práctico o chiste de cabecera que siempre repite.',
      'Mantené párrafos claros y directos si elegís formato tarjeta o WhatsApp.',
      'Proponé una salida o comida concreta para brindar durante la semana.'
    ],
    aciertoClave: 'Reconocer cómo su ejemplo y calma te siguen orientando hoy.',
    errorComun: 'Escribirle con excesiva frialdad protocolar si comparten confianza de todos los días.'
  },
  {
    id: 'abuela',
    regex: /abuelita|abuela/,
    etiqueta: 'abuela',
    nucleoHumano:
      'Con la abuela cada mensaje es un puente entre generaciones: valorar su casa como refugio, las recetas con olor a infancia y su paciencia infinita multiplica la emoción.',
    registroIdeal: 'Tierno, pausado, con tipografía bien legible si se imprime y absoluto cuidado en el trato.',
    regaloOGesto:
      'Postal impresa en papel grueso con letra grande junto a algo dulce para el té, o álbum con fotos recientes de nietos.',
    ritualItems: [
      'Usá una escena sensorial de su casa: el aroma de su cocina, el jardín o las charlas de tarde.',
      'Si bajás la tarjeta PNG, preferí las paletas Marfil o Celeste por su alto contraste.',
      'Acompañá el saludo escrito con una llamada o visita tranquila en persona.'
    ],
    aciertoClave: 'Hacerle sentir que sus historias y mimos siguen vivos en toda la familia.',
    errorComun: 'Mandar un texto recargado de siglas modernas o demasiados emojis pequeños.'
  },
  {
    id: 'abuelo',
    regex: /abuelito|abuelo/,
    etiqueta: 'abuelo',
    nucleoHumano:
      'Al abuelo lo emociona saber que sus anécdotas, su oficio y sus consejos siguen sirviendo de brújula a hijos y nietos, más allá de los años que pasen.',
    registroIdeal: 'Respetuoso, cálido y orgulloso de su trayectoria y nobleza.',
    regaloOGesto:
      'Tarjeta impresa firmada por todos los nietos, un paseo corto o café compartido escuchando sus historias.',
    ritualItems: [
      'Agradecé una charla puntual o un paseo que recordás desde chico.',
      'Escribí con letra clara y firma visible de quienes envían el saludo.',
      'Confirmá con una llamada de cinco minutos cómo está pasando su tarde.'
    ],
    aciertoClave: 'Nombrar el orgullo que da llevar sus enseñanzas a la vida adulta.',
    errorComun: 'Reducir el mensaje a deseos vagos de salud sin destacar su historia.'
  },
  {
    id: 'hija',
    regex: /\bhija\b/,
    etiqueta: 'hija',
    nucleoHumano:
      'Saludar a una hija pide equilibrar la ternura por la nena que fue con el respeto por la persona en la que se está convirtiendo hoy, valorando su carácter y sus sueños propios.',
    registroIdeal: 'Orgulloso, protector sin invadir, luminoso y alentador.',
    regaloOGesto:
      'Nota escrita en su libro o desayuno favorito, foto comparando un recuerdo de infancia con hoy o una salida elegida por ella.',
    ritualItems: [
      'Destacá una cualidad suya actual —su valentía, humor o sensibilidad— además del cariño de siempre.',
      'Evitá darle sermones disfrazados de consejos en su día.',
      'Guardá una copia impresa si está transitando una edad bisagra.'
    ],
    aciertoClave: 'Celebrar quién es hoy y recordarle que siempre tiene casa adonde volver.',
    errorComun: 'Tratarla como más chica de lo que es o llenarla de advertencias sobre el futuro.'
  },
  {
    id: 'hijo',
    regex: /\bhijo\b/,
    etiqueta: 'hijo',
    nucleoHumano:
      'Para un hijo, leer que sus padres admiran su nobleza, su esfuerzo silencioso y su forma de abrirse camino tiene un valor emocional enorme a cualquier edad.',
    registroIdeal: 'Sincero, afectuoso y libre de reproches, celebrando su autenticidad.',
    regaloOGesto:
      'Comida favorita hecha en casa, detalle vinculado a su pasión actual o una carta guardada junto a su regalo.',
    ritualItems: [
      'Mencioná un logro concreto o gesto noble suyo que te llenó de orgullo este año.',
      'Cerrá con un deseo real de libertad, paz y buenos compañeros de ruta.',
      'Adaptá el saludo inicial según cómo lo llamás en confianza.'
    ],
    aciertoClave: 'Expresar orgullo genuino por el hombre o niño en el que crece cada año.',
    errorComun: 'Comparar su etapa actual con expectativas ajenas o exigirle resultados en su fecha.'
  },
  {
    id: 'hermana',
    regex: /hermana/,
    etiqueta: 'hermana',
    nucleoHumano:
      'Entre hermanas conviven las peleas de infancia, la ropa compartida y esa complicidad única de entenderse con media mirada en cualquier reunión familiar.',
    registroIdeal: 'Cómplice, cercano, alternando anécdotas simpáticas con gratitud sincera.',
    regaloOGesto:
      'Merendar juntas, un detalle elegido con código interno o una postal con foto de cuando eran chicas.',
    ritualItems: [
      'Sumá una broma limpia de infancia antes de decirle cuánto la querés.',
      'Valorá cómo te sostiene cuando el resto del mundo va demasiado rápido.',
      'Proponé una salida de hermanas sin pendientes laborales.'
    ],
    aciertoClave: 'Unir memoria de infancia con el apoyo adulto que siguen construyendo.',
    errorComun: 'Escribir tan formal que parezca un mensaje para una conocida de paso.'
  },
  {
    id: 'hermano',
    regex: /hermano/,
    etiqueta: 'hermano',
    nucleoHumano:
      'Con un hermano muchas veces cuesta decir el cariño en persona; por eso una dedicatoria justa que combine humor limpio y lealtad toca una fibra verdadera.',
    registroIdeal: 'Directo, leal, con guiños compartidos y cero cursilería artificial.',
    regaloOGesto:
      'Asado, cerveza o café mano a mano, entrada a un partido/recital o nota breve acompañando un obsequio práctico.',
    ritualItems: [
      'Arrancá con un toque cómplice si suelen bromear entre ustedes.',
      'Dejá al menos dos líneas serias agradeciendo poder contar con él siempre.',
      'Elegí extensión corta para WhatsApp o intermedia para tarjeta.'
    ],
    aciertoClave: 'Decirle en claro que es un pilar de confianza sin sonar acartonado.',
    errorComun: 'Quedarse solo en el chiste rápido sin dejar una frase genuina de afecto.'
  },
  {
    id: 'novia_esposa',
    regex: /novia|esposa|exnovia/,
    etiqueta: 'pareja',
    nucleoHumano:
      'En el vínculo de pareja importa demostrar que prestás atención a los pequeños gestos diarios, a su risa de entrecasa y al proyecto compartido que siguen cuidando.',
    registroIdeal: 'Íntimo, atento y honesto, alejado de frases prefabricadas de tarjeta comercial.',
    regaloOGesto:
      'Desayuno sorpresa pensado a su gusto, carta en papel junto a un detalle significativo o escapada tranquila sin teléfonos.',
    ritualItems: [
      'Nombrá una escena pequeña de los últimos meses que disfrutaste a su lado.',
      'Celebrá sus proyectos personales además de la historia en pareja.',
      'Dejá una nota física o postal visual además del primer mensaje del día.'
    ],
    aciertoClave: 'Mostrarle que admirás su forma de ser hoy y elegís seguir caminando juntos.',
    errorComun: 'Repetir promesas grandilocuentes vacías sin aludir a nada real de su año.'
  },
  {
    id: 'novio_esposo',
    regex: /novio|esposo|hombre-de-mi-vida|exnovio/,
    etiqueta: 'pareja',
    nucleoHumano:
      'Decirle a tu compañero cuánto valorás su calma, su apoyo en días difíciles y la alegría de compartir rutinas simples construye un saludo imposible de olvidar.',
    registroIdeal: 'Cálido, admirador, cómplice y claro en el afecto.',
    regaloOGesto:
      'Comida especial preparada en casa, detalle pensado para su tiempo libre o carta larga entregada en un momento a solas.',
    ritualItems: [
      'Destacá un gesto concreto con el que te hizo la vida más liviana este año.',
      'Sumá en la posdata una invitación o plan para festejar los dos.',
      'Personalizá su apodo privado antes de copiar o descargar la postal.'
    ],
    aciertoClave: 'Valorar su compañía diaria y la complicidad que solo entienden entre ustedes.',
    errorComun: 'Enviar un saludo tan breve o distante que parezca de compromiso.'
  },
  {
    id: 'mejor_amistad',
    regex: /mejor-amiga|mejor-amigo|amiga-de-la-infancia|amigo-hermano|amiga-hermana/,
    etiqueta: 'amistad íntima',
    nucleoHumano:
      'La mejor amistad es familia elegida: guarda secretos, mudanzas, risas hasta tarde y rescates en días grises que merecen nombrarse con nombre propio.',
    registroIdeal: 'Espontáneo, agradecido, con humor cómplice y memoria compartida.',
    regaloOGesto:
      'Foto impresa de un viaje juntos, merienda o cena pagada de sorpresa o audio largo sumado a una tarjeta personalizada.',
    ritualItems: [
      'Traé a escena una anécdota puntual que solo ustedes dos entiendan al leer.',
      'Agradecé su lealtad sin vueltas en el cierre del mensaje.',
      'Si subís historia a Instagram, combiná foto real con la tarjeta Story 9:16.'
    ],
    aciertoClave: 'Celebrar la historia elegida y lo irremplazable de su compañía.',
    errorComun: 'Usar un mensaje estándar igual al que mandarías en un grupo de trabajo.'
  },
  {
    id: 'amistad',
    regex: /amiga|amigo/,
    etiqueta: 'amistad',
    nucleoHumano:
      'Un saludo entre amigos brilla cuando mezcla buena energía, gratitud por los cafés o charlas compartidas y ganas reales de volver a juntarse pronto.',
    registroIdeal: 'Natural, alegre, cercano y cero solemne.',
    regaloOGesto:
      'Invitación a tomar algo en la semana, playlist hecha a medida o postal digital limpia con su apodo.',
    ritualItems: [
      'Evitá rodeos: abrí directo con su apodo y un recuerdo reciente.',
      'Proponé fecha aproximada para brindar en la posdata.',
      'Elegí extensión breve para chat o media si acompañás regalo.'
    ],
    aciertoClave: 'Dejarle la sensación clara de que su amistad suma alegría real.',
    errorComun: 'Mandar un simple "FC" abreviado o reenviar un texto lleno de emojis sin editar.'
  },
  {
    id: 'suegra_politica',
    regex: /suegra|ex-suegra|suegro|nuera|yerno|cunada|cunado|madrastra|padrastro|hijastro|hijastra/,
    etiqueta: 'familia política o ensamblada',
    nucleoHumano:
      'En los vínculos políticos o de familia ensamblada el equilibrio lo es todo: calidez genuina, agradecimiento por los encuentros compartidos y respeto de los códigos familiares.',
    registroIdeal: 'Cordial, atento y afectuoso sin forzar intimidades artificiales.',
    regaloOGesto:
      'Presente gastronómico cuidado (bombones, buen té o vino), flores de mesa o tarjeta sobria en tonos Marfil o Oliva.',
    ritualItems: [
      'Agradecé su hospitalidad en reuniones o el cariño hacia tu pareja/familia.',
      'Mantené el trato exacto (vos o usted) que ya usan en las comidas familiares.',
      'Sumá una posdata amable deseando salud y próximos encuentros.'
    ],
    aciertoClave: 'Tender un puente cálido y respetuoso que fortalece la armonía familiar.',
    errorComun: 'Forzar bromas pesadas o exceso de confianza si el trato cotidiano es medido.'
  },
  {
    id: 'tios_primos_sobrinos',
    regex: /tia|tio|prima|primo|sobrina|sobrino|ahijada|ahijado|madrina|padrino|comadre|compadre|nieta|nieto/,
    etiqueta: 'familia extendida',
    nucleoHumano:
      'Tíos, padrinos, primos, sobrinos y nietos forman la red afectiva de las grandes mesas: cada saludo rescata esa mezcla de cariño generacional, apodos de casa y alegría compartida.',
    registroIdeal: 'Cálido, festivo y cercano, adaptado exactamente a la diferencia de edad.',
    regaloOGesto:
      'Detalle pensado según su etapa actual acompañado de postal personalizada con la firma de tu familia.',
    ritualItems: [
      'Nombrá cómo se llaman entre ustedes y sumá una escena de la última reunión familiar.',
      'Si saludás a alguien más chico, incluí un deseo concreto para sus juegos o estudios.',
      'Si firmás por varios, detallá "De tus tíos / primos" en el campo firma.'
    ],
    aciertoClave: 'Hacer sentir cercanía familiar más allá de la frecuencia con que se vean.',
    errorComun: 'Mandar una frase tan neutra que no distinga si va para un primo chico o un tío mayor.'
  },
  {
    id: 'medico',
    regex: /doctor|doctora/,
    etiqueta: 'profesional de la salud',
    nucleoHumano:
      'Al saludar a un médico o médica importa diferenciar si escribís como paciente agradecido, colega de guardia o familiar: su oficio exige humanidad, horas largas y temple constante.',
    registroIdeal: 'Respetuoso, agradecido por su vocación y cálido sin invadir su descanso.',
    regaloOGesto:
      'Tarjeta sobria impresa con nota agradecida, buen café de especialidad para el consultorio o presente discreto.',
    ritualItems: [
      'Reconocé su paciencia para explicar y cuidar personas, no solo síntomas.',
      'Respetá el trato de usted o vos que mantienen en consulta o equipo.',
      'Evitá aprovechar el saludo para hacer consultas médicas informales.'
    ],
    aciertoClave: 'Agradecer la calidad humana detrás del guardapolvo y desearle descanso.',
    errorComun: 'Hacer preguntas clínicas en la posdata de cumpleaños o usar humor impropio del trato.'
  },
  {
    id: 'docente',
    regex: /maestra|profesora|profesor|alumno/,
    etiqueta: 'ámbito educativo',
    nucleoHumano:
      'En escuelas y universidades un saludo sincero reconoce la paciencia para enseñar, despertar curiosidad y acompañar procesos que dejan huella durante décadas.',
    registroIdeal: 'Agradecido, respetuoso y alentador, ideal tanto individual como firmado por todo un curso.',
    regaloOGesto:
      'Libro dedicado, planta para el escritorio o lámina impresa firmada por alumnos y familias.',
    ritualItems: [
      'Mencioná algo aprendido este año o la calidez de sus clases.',
      'Si representa al curso, incluí la firma grupal clara al pie de la tarjeta.',
      'Enviá en horario escolar o media mañana por vía formal o grupo de padres.'
    ],
    aciertoClave: 'Celebrar la vocación que transforma aulas en lugares de confianza.',
    errorComun: 'Confundir el tono escolar con informalidad excesiva si no hay trato cercano.'
  },
  {
    id: 'laboral',
    regex: /jefe|jefa|companero-de-trabajo|oficina-y-equipo|vecina/,
    etiqueta: 'entorno laboral o vecinal',
    nucleoHumano:
      'En equipos de trabajo y vecindario el secreto está en mantener la cordialidad elegante: valorar el compañerismo diario, el buen clima y el respeto profesional.',
    registroIdeal: 'Cordial, medido, optimista y respetuoso del espacio personal.',
    regaloOGesto:
      'Tarjeta grupal impresa para acompañar una torta o desayuno de oficina, o mensaje puntual a media mañana.',
    ritualItems: [
      'Conservá el vos o usted exacto que utilizan en reuniones diarias.',
      'Destacá su criterio, buen humor de equipo o disposición para ayudar.',
      'Evitá bromas internas que excluyan a parte del equipo si va en grupo.'
    ],
    aciertoClave: 'Sumar calidez humana en la oficina sin cruzar fronteras de privacidad.',
    errorComun: 'Escribir de forma tan exagerada que suene aduladora o demasiado íntima.'
  },
  {
    id: 'pastor_fe',
    regex: /pastor|sacerdote|cristian|dios-te-bendiga|oracion|gracias-dios/,
    etiqueta: 'comunidad de fe',
    nucleoHumano:
      'Los saludos cristianos y para guías espirituales cobran vida cuando agradecen el servicio concreto, la palabra oportuna y la compañía en oración de todos los días.',
    registroIdeal: 'Sereno, agradecido a Dios, esperanzador y cercano al caminar diario.',
    regaloOGesto:
      'Biblia o devocional con dedicatoria escrita, postal en tonos Marfil/Celeste y compromiso concreto de oración.',
    ritualItems: [
      'Nombrá una virtud palpable de su testimonio antes de incluir la bendición.',
      'Si saludás a un pastor o sacerdote, sumá el nombre de tu familia o comunidad.',
      'Elegí diseños claros y sobrios al descargar la imagen para compartir.'
    ],
    aciertoClave: 'Unir gratitud genuina por la persona con deseos de paz, salud y propósito.',
    errorComun: 'Reenviar cadenas religiosas genéricas sin siquiera poner el nombre del destinatario.'
  },
  {
    id: 'duelo_madre_padre',
    regex: /fallecid|hasta-el-cielo|condolencias|pesame|consuelo|luctuoso|duelo/,
    etiqueta: 'acompañamiento y duelo',
    nucleoHumano:
      'Frente al duelo o una fecha de ausencia, las palabras deben sostener con pudor y silencio respetuoso: acompañar sin intentar explicar el dolor ni exigir respuestas inmediatas.',
    registroIdeal: 'Sobrio, delicado, sereno y profundamente humano.',
    regaloOGesto:
      'Presencia práctica silenciosa (acercar una comida, ayudar con un trámite), tarjeta discreta en Marfil o Celeste o recordatorio anual íntimo.',
    ritualItems: [
      'Aclará suavemente que no hace falta contestar el mensaje si no tienen ánimo.',
      'Si conociste a la persona recordada, evocá un gesto bondadoso suyo en dos líneas.',
      'Evitá por completo expresiones festivas o explicaciones forzadas sobre el sufrimiento.'
    ],
    aciertoClave: 'Ofrecer abrigo sereno y memoria honesta para atravesar el día con compañía.',
    errorComun: 'Usar frases hechas apresuradas o comparaciones que minimizan lo vivido.'
  },
  {
    id: 'nostalgia_ausencia',
    regex: /nostalgia|tristes|extranas/,
    etiqueta: 'nostalgia y memoria',
    nucleoHumano:
      'Cuando se extraña una presencia o una etapa luminosa, ponerle nombre limpio a esa nostalgia permite honrar lo vivido sin quedar atrapado en el silencio.',
    registroIdeal: 'Sereno, reflexivo, honesto y agradecido por las huellas compartidas.',
    regaloOGesto:
      'Mensaje privado tranquilo, foto guardada de aquella etapa o paseo sereno evocando un buen recuerdo.',
    ritualItems: [
      'Nombrá el detalle cotidiano concreto que hoy más vuelve a tu memoria.',
      'Escribí en primera persona para que suene auténtico y cercano.',
      'Elegí un horario calmo del día donde haya tiempo para leer despacio.'
    ],
    aciertoClave: 'Transformar la falta en gratitud por el vínculo que dejó marca real.',
    errorComun: 'Caer en dramatismos vacíos que oscurecen lo lindo de la historia compartida.'
  },
  {
    id: 'mascotas',
    regex: /perros|gatos/,
    etiqueta: 'compañeros animales',
    nucleoHumano:
      'Celebrar el cumpleaños o aniversario de adopción de un perro o gato celebra esa compañía leal que recibe en la puerta, acompaña siestas y alegra cada rincón del hogar.',
    registroIdeal: 'Tierno, juguetón y agradecido hacia ese integrante peludo de la casa.',
    regaloOGesto:
      'Paseo extendido por un parque nuevo, juguete seguro, receta casera apta para mascotas o retrato en postal Story.',
    ritualItems: [
      'Incluí su nombre y alguna travesura típica de casa en la dedicatoria.',
      'Cargá su mejor foto en el personalizador de tarjeta para subir un recuerdo limpio.',
      'Acompañá el festejo con cuidados y premios saludables para su especie.'
    ],
    aciertoClave: 'Festejar su alegría incondicional cuidando siempre su bienestar.',
    errorComun: 'Subestimar lo importante que es para quienes comparten la vida con mascotas.'
  },
  {
    id: 'bebe_embarazo',
    regex: /bebe|nacimiento|cumplemes|embarazada|primer-anito|primer-ano/,
    etiqueta: 'embarazo y primera infancia',
    nucleoHumano:
      'En embarazos, nacimientos y primer añito el saludo abraza tanto al bebé que crece como a mamá y papá en días intensos llenos de asombro y cansancio dulce.',
    registroIdeal: 'Suave, tierno, alentador y respetuoso del descanso de la familia.',
    regaloOGesto:
      'Nota guardada para el álbum de recuerdos, comida casera lista para los padres o libro de tela/ilustrado.',
    ritualItems: [
      'Celebrá un descubrimiento reciente (la primera sonrisa, pasos o palabra).',
      'Evitá consejos médicos o comentarios no pedidos sobre sueño y crianza.',
      'Sumá una foto local en la tarjeta PNG para conservar el recuerdo mensual.'
    ],
    aciertoClave: 'Acompañar la maravilla del comienzo cuidando el ánimo de toda la casa.',
    errorComun: 'Presionar por visitas largas o mandar mensajes largos cuando recién nace el bebé.'
  },
  {
    id: 'para_mi',
    regex: /para-mi\b|para-mi-misma|para-mi-mismo|por-mi-cumpleanos|agradecimiento-a-dios-por-mi|agradecimiento-por-saludos/,
    etiqueta: 'autocelebración y gratitud personal',
    nucleoHumano:
      'Escribir sobre tu propio cumpleaños o agradecer saludos recibidos invita a hacer una pausa honesta: valorar aprendizajes, soltar exigencias y celebrar seguir de pie.',
    registroIdeal: 'Sereno, agradecido, auténtico y libre de poses.',
    regaloOGesto:
      'Tiempo sin culpas para vos mismo, paseo al aire libre, comida favorita o publicación en primera persona para agradecer.',
    ritualItems: [
      'Elegí un aprendizaje concreto de estos últimos doce meses para nombrar.',
      'Mantené la publicación breve y honesta si la compartís en estados o redes.',
      'Agradecé a quienes acompañaron tus días difíciles además de las alegrías.'
    ],
    aciertoClave: 'Celebrar la propia historia con gratitud real y paz para el nuevo ciclo.',
    errorComun: 'Convertir el mensaje personal en una lista de quejas o comparaciones ajenas.'
  },
  {
    id: 'jubilacion',
    regex: /jubilacion|retiro/,
    etiqueta: 'jubilación y retiro',
    nucleoHumano:
      'El retiro marca el cierre de décadas de madrugones y compromiso laboral: el mensaje justo honra la huella en compañeros y da la bienvenida al tiempo libre merecido.',
    registroIdeal: 'Agradecido, entusiasta por la nueva etapa y respetuoso del recorrido.',
    regaloOGesto:
      'Álbum o tarjeta firmada por el equipo, presente ligado a viajes/lectura o almuerzo homenaje.',
    ritualItems: [
      'Nombrá una enseñanza laboral o cualidad de trato que deja en la oficina.',
      'Celebrá las mañanas tranquilas, hobbies y proyectos personales que empiezan ahora.',
      'Aclarará en la firma si saluda todo un sector o un compañero cercano.'
    ],
    aciertoClave: 'Despedir la etapa con orgullo sano e ilusión por la libertad ganada.',
    errorComun: 'Darle un tono melancólico de cierre definitivo en lugar de celebrar el comienzo.'
  }
];

const FICHAS_ANGULOS: FichaAngulo[] = [
  {
    id: 'llorar',
    regex: /hacer-llorar|haga-llorar/,
    etiqueta: 'emoción profunda',
    enfoqueFormato:
      'Emocionar de verdad no se logra recargando dramas: nace de nombrar un sacrificio silencioso, un momento de vulnerabilidad superado juntos y el agradecimiento que casi nunca se dice en voz alta.',
    recomendacionUso:
      'Conviene enviarlo en un horario tranquilo —despertar calmo o cierre del día— o entregarlo impreso en papel junto a un abrazo.',
    errorFormato: 'Forzar melodrama exagerado o mencionar heridas no resueltas solo para provocar lágrimas.'
  },
  {
    id: 'distancia',
    regex: /lejos|distancia/,
    etiqueta: 'a la distancia',
    enfoqueFormato:
      'Cuando los kilómetros separan mesas y husos horarios, una dedicatoria fuerte acorta el mapa con detalles concretos: recordar la hora local exacta, evocar un olor o costumbre de casa y poner horizonte al próximo reencuentro.',
    recomendacionUso:
      'Calculá el horario del desayuno en su ciudad para llegar temprano y acompañá luego con un audio corto o videollamada.',
    errorFormato: 'Centrar todo el saludo en lo triste de estar lejos y dejar a la persona con sabor amargo en su día.'
  },
  {
    id: 'bilingue_it',
    regex: /en-italiano/,
    etiqueta: 'en italiano traducido',
    enfoqueFormato:
      'En italiano, "Buon compleanno!" funciona para el saludo puntual de cumpleaños mientras "Tanti auguri!" expresa buenos deseos cálidos muy usados en familia; combinar ambas expresiones con posdata en español emociona raíces e historias.',
    recomendacionUso:
      'Usá la frase italiana en la línea principal de la tarjeta PNG y reservá la traducción o posdata afectuosa abajo.',
    errorFormato: 'Mezclar palabras sueltas mal acentuadas sin respetar el sentido natural del saludo.'
  },
  {
    id: 'bilingue_pt',
    regex: /en-portugues/,
    etiqueta: 'en portugués traducido',
    enfoqueFormato:
      'En portugués conviene distinguir el "Feliz aniversário!" directo del alegre "Parabéns pra você!" que suena en cada festejo brasileño y portugués: ambos transmiten cercanía vibrante al sumarse con un deseo claro en español.',
    recomendacionUso:
      'Ideal tanto para amigos de Brasil o Portugal como para tarjetas musicales y estados alegres con traducción clara.',
    errorFormato: 'Confundir "parabéns" con palabras en portuñol inventado o traducción literal rígida.'
  },
  {
    id: 'bilingue_fr',
    regex: /en-frances/,
    etiqueta: 'en francés traducido',
    enfoqueFormato:
      'En francés, "Joyeux anniversaire!" es la fórmula universal luminosa y cercana, mientras "Bon anniversaire!" resulta levemente más coloquial y cotidiano; acompañarlo con el nombre propio aporta elegancia inmediata.',
    recomendacionUso:
      'Luce especialmente refinado en tarjetas Marfil o Lavanda junto a flores, un libro o un mensaje íntimo.',
    errorFormato: 'Traducir palabra por palabra modismos españoles que pierden naturalidad en francés.'
  },
  {
    id: 'bilingue_en',
    regex: /en-ingles|english/,
    etiqueta: 'en inglés traducido',
    enfoqueFormato:
      'Combinar un "Happy Birthday" fluido y actual con una aclaración cálida en español evita la frialdad de las postales estándar y funciona perfecto para amigos bilingües, parejas o compañeros internacionales.',
    recomendacionUso:
      'Podés dejar la línea breve en inglés como título de Story IG y el texto traducido en el cuerpo de WhatsApp.',
    errorFormato: 'Copiar refranes en inglés demasiado rebuscados sin entender su registro coloquial.'
  },
  {
    id: 'banderines',
    regex: /banderines/,
    etiqueta: 'imprimibles A4 y montaje',
    enfoqueFormato:
      'Cada guía de esta colección profundiza en gramajes de papel, espaciado de letras, contraste con luz natural o flash y soluciones limpias para colgar guirnaldas sin arruinar paredes.',
    recomendacionUso:
      'Elegí primero la frase y medidas ideales acá, y luego imprimí gratis en hojas A4 desde nuestro creador online.',
    errorFormato: 'Imprimir en hoja común de 75 g sin activar gráficos de fondo ni prever margen de cordón.'
  },
  {
    id: 'cartas',
    regex: /^carta|cartas-|texto-largo|mensajes-largos/,
    etiqueta: 'formato carta epistolar',
    enfoqueFormato:
      'Una carta de cumpleaños memorable respira en cuatro movimientos claros: apertura íntima con nombre real, una escena concreta vivida juntos, gratitud por cómo es esa persona y un deseo honesto para el año que empieza.',
    recomendacionUso:
      'Transcribila a mano si entregás un regalo físico, o enviala en un momento calmo donde pueda leerse de corrido sin apuros.',
    errorFormato: 'Escribir un bloque único de texto sin pausas entre párrafos que dificulte la lectura en celular.'
  },
  {
    id: 'poema',
    regex: /poema|poesia/,
    etiqueta: 'poesía y verso',
    enfoqueFormato:
      'Los poemas de cumpleaños ganan música cuando conservan estrofas parejas, imágenes sensoriales claras y un cierre emotivo libre de rimas forzadas.',
    recomendacionUso:
      'Respetá siempre los saltos entre versos al copiar o imprimir en formato postal para lectura en voz alta.',
    errorFormato: 'Aplastar los versos en una sola línea continua o abusar de rimas predecibles.'
  },
  {
    id: 'atrasado',
    regex: /atrasado/,
    etiqueta: 'saludo atrasado',
    enfoqueFormato:
      'Un saludo enviado un día o una semana después tiene una ventaja real: llega cuando ya bajó la marea de mensajes repetidos y permite demostrar interés verdadero con sinceridad y buen humor.',
    recomendacionUso:
      'Reconocé el despiste en media línea con naturalidad y cerrá proponiendo un café o llamada para compensar.',
    errorFormato: 'Inventar excusas largas poco creíbles o callarse por vergüenza cuando ya pasó la fecha.'
  },
  {
    id: 'humor',
    regex: /gracioso|divertid/,
    etiqueta: 'humor cercano',
    enfoqueFormato:
      'El humor que alegra un cumpleaños se apoya en complicidades amables —las velas, las manías adorables o aventuras pasadas— y siempre cierra con una frase clara de cariño real.',
    recomendacionUso:
      'Ideal para abrir el día con una sonrisa en chats individuales o grupos de amigos con códigos compartidos.',
    errorFormato: 'Hacer chistes sobre inseguridades personales o bromas que incomoden frente a terceros.'
  },
  {
    id: 'corto',
    regex: /corto|cortas|cortos|whatsapp/,
    etiqueta: 'brevedad de alto impacto',
    enfoqueFormato:
      'En menos de cuatro líneas no sobra ni una palabra: el apodo real al comienzo y un rasgo único de la persona bastan para destacarse en medio de decenas de notificaciones en WhatsApp.',
    recomendacionUso:
      'Perfectos como primer mensaje de la mañana o para acompañar una historia de Instagram con foto.',
    errorFormato: 'Usar abreviaturas frías o textos tan generales que podrían reenviarse a cualquier contacto.'
  },
  {
    id: 'tarjetas_imagenes',
    regex: /tarjetas|imagenes|estados/,
    etiqueta: 'postal visual y redes',
    enfoqueFormato:
      'Al diseñarse como imagen para compartir o imprimir, la frase necesita aire visual, longitud equilibrada y una paleta armónica que haga destacar el mensaje sin recargar la pantalla.',
    recomendacionUso:
      'Abrí la opción elegida para ajustar tipografía, elegir cuadrada 1:1 o Story 9:16 y sumar una foto opcional.',
    errorFormato: 'Pegar textos extensísimos sobre fondos ruidosos que vuelven ilegible la dedicatoria.'
  },
  {
    id: 'invitacion',
    regex: /invitacion|invitaciones/,
    etiqueta: 'convocatoria y festejo',
    enfoqueFormato:
      'Una invitación lograda contagia ganas de ir desde el título mientras deja clarísimos día, horario exacto, dirección con referencia y fecha límite para confirmar asistencia.',
    recomendacionUso:
      'Si organizás una sorpresa, destacá arriba la regla de reserva y citá a los invitados 30 minutos antes.',
    errorFormato: 'Olvidar horario, ubicación exacta o aclarar si hay temática o detalle especial.'
  },
  {
    id: 'brindis_discurso',
    regex: /brindis|discurso/,
    etiqueta: 'lectura en voz alta',
    enfoqueFormato:
      'Las palabras pensadas para pronunciarse frente a la mesa deben sonar naturales al oído: oraciones claras, una anécdota reconocible por todos los presentes y un cierre breve que invite a levantar la copa.',
    recomendacionUso:
      'Leelas una vez en voz baja antes del momento de la torta para marcar pausas naturales de respiración.',
    errorFormato: 'Extenderse más de dos minutos o contar chistes internos que dejan afuera al resto de la mesa.'
  }
];

function extraerNumeroContexto(slug: string): { numero: string; unidad: 'años' | 'meses' | 'año' | 'mes' } | null {
  const m = slug.match(/\b(\d+)-(anos|meses|ano|mes)\b/);
  if (!m) return null;
  const u = m[2] === 'anos' ? 'años' : m[2] === 'ano' ? 'año' : (m[2] as 'meses' | 'mes');
  return { numero: m[1], unidad: u };
}

function descripcionEtapaExacta(numStr: string, unidad: string, esAniv: boolean): { titulo: string; texto: string } | null {
  const n = Number(numStr);
  if (Number.isNaN(n)) return null;

  if (esAniv || unidad === 'mes' || unidad === 'meses') {
    if (unidad === 'mes' || unidad === 'meses') {
      if (n <= 3) {
        return {
          titulo: `El encanto de los ${n} ${n === 1 ? 'mes' : 'meses'} de descubrimiento`,
          texto: `Cumplir ${n} ${n === 1 ? 'mes' : 'meses'} habla de una relación fresca donde cada salida todavía sorprende y empiezan a nacer las primeras costumbres propias. Aquí funciona destacar la naturalidad con que se entienden antes que promesas solemnes.`
        };
      }
      if (n <= 9) {
        return {
          titulo: `Superando la marca de los ${n} meses juntos`,
          texto: `A los ${n} meses de novios ya pasaron suficiente tiempo como para conocerse en días buenos y en días cansados: el mensaje cobra fuerza cuando celebra esa confianza ganada y los planes simples que ya arman sin esfuerzo.`
        };
      }
      return {
        titulo: `Camino firme a los ${n} meses compartidos`,
        texto: `Al llegar a los ${n} meses de relación el vínculo combina ilusión con historia real; recordar un momento concreto de estas últimas semanas vuelve memorable cada dedicatoria.`
      };
    }
    if (n === 1) {
      return {
        titulo: 'El simbolismo del primer año de historia compartida',
        texto: 'Completar la primera vuelta completa al calendario juntos —cuatro estaciones, cumpleaños propios y proyectos estrenados— merece un mensaje que una asombro por todo lo vivido con ilusión tranquila por lo que sigue.'
      };
    }
    if (n === 25) {
      return {
        titulo: 'Bodas de Plata: un cuarto de siglo caminando a la par',
        texto: 'Veinticinco años de matrimonio o vida compartida representan hogar construido, crisis superadas en equipo y una complicidad que no necesita adornos: celebrar la paciencia, el humor y la lealtad mutua es la clave exacta.'
      };
    }
    if (n === 50) {
      return {
        titulo: 'Bodas de Oro: medio siglo de legado amoroso',
        texto: 'Cincuenta años juntos son ejemplo vivo para hijos, nietos y amigos: las palabras ideales rescatan escenas de toda una vida y agradecen la ternura intacta detrás de tantos años.'
      };
    }
    return {
      titulo: `Celebrando ${n} años de camino en equipo`,
      texto: `Cada aniversario de ${n} años suma memoria, códigos propios y aprendizaje mutuo; la dedicatoria más recordada menciona algo concreto que cambió para bien en este último año juntos.`
    };
  }

  // Edades de cumpleaños
  if (n === 1) {
    return {
      titulo: 'El primer añito: magia para el álbum y abrazo a quienes crían',
      texto: 'Quien cumple 1 año todavía no lee su tarjeta hoy, pero la guardará mañana como testigo del amor con que lo rodearon desde el principio: combiná ternura hacia el bebé con reconocimiento cálido a mamá y papá.'
    };
  }
  if (n >= 2 && n <= 9) {
    return {
      titulo: `Los ${n} años: etapa de asombro, juegos y risa contagiosa`,
      texto: `A los ${n} años la infancia vibra entre preguntas curiosas, personajes favoritos y juegos sin reloj: un mensaje claro, luminoso y alegre pensado para leerle en voz alta hace brillar sus ojos.`
    };
  }
  if (n >= 10 && n <= 14) {
    return {
      titulo: `Cumplir ${n} años: dejando atrás la niñez primera con voz propia`,
      texto: `Entre los ${n} años empieza a asomar personalidad propia, amistades fuertes y gustos bien definidos: evitá hablarle como a un bebé y celebrá sus nuevas inquietudes con cercanía y orgullo.`
    };
  }
  if (n === 15) {
    return {
      titulo: 'Los 15 años: ilusión, identidad propia y memoria familiar',
      texto: 'Los 15 años marcan un umbral muy esperado en nuestra cultura: el saludo perfecto abraza el recuerdo tierno de la infancia mientras reconoce con alegría la personalidad luminosa que hoy se anima a brillar.'
    };
  }
  if (n === 16 || n === 17) {
    return {
      titulo: `Los ${n} años: antesala despierta de la vida adulta`,
      texto: `A los ${n} años pesan mucho los amigos, la música y las decisiones que se acercan; una frase franca sin sermones genera muchísima más cercanía que cualquier discurso largo.`
    };
  }
  if (n === 18) {
    return {
      titulo: 'Los 18 años: mayoría de edad y alas propias',
      texto: 'Cumplir 18 inaugura autonomía, decisiones nuevas y horizontes amplios: la mejor dedicatoria expresa confianza plena en su criterio sin cargarlo de presiones innecesarias.'
    };
  }
  if (n >= 19 && n <= 24) {
    return {
      titulo: `Los ${n} años: energía joven, estudios y primeros proyectos`,
      texto: `En los ${n} años se mezclan amistades intensas, búsquedas vocacionales y ganas de comerse el mundo: celebrá su empuje y recordale disfrutar el proceso paso a paso.`
    };
  }
  if (n === 25 || n === 30) {
    return {
      titulo: `Los ${n} años: consolidación, viajes y prioridades elegidas`,
      texto: `Llegar a los ${n} años suele traer mayor claridad sobre quiénes queremos cerca y qué proyectos valen nuestro tiempo: cambiá los chistes gastados de edad por deseos lúcidos de disfrute y calma.`
    };
  }
  if (n === 40 || n === 50 || n === 60 || n === 65) {
    return {
      titulo: `Los ${n} años: plenitud serena y orgullo por lo construido`,
      texto: `Al cumplir ${n} años pesa menos la prisa de los veinte y vale el doble la calidad de los afectos, la salud y los momentos reales compartidos sin mirar el reloj.`
    };
  }
  if (n >= 80) {
    return {
      titulo: `Los ${n} años: homenaje vivo a una trayectoria luminosa`,
      texto: `Cumplir ${n} años reúne generaciones enteras agradecidas alrededor de una mesa: cada texto celebra la sabiduría serena, las manos que cuidaron y el ejemplo que perdura.`
    };
  }
  return null;
}

const CONTEXTO_MESES: Record<string, { clima: string; cultura: string }> = {
  enero: {
    clima: 'En enero conviven los brindis de comienzo de año con el verano pleno en el sur y el invierno acogedor en el norte.',
    cultura: 'Entre el arranque del calendario, vacaciones y Reyes, saludar con frescura ayuda a que el cumpleaños no quede tapado por las fiestas.'
  },
  febrero: {
    clima: 'Febrero combina tardes largas, escapadas de fin de verano en el sur y un aire romántico marcado por San Valentín.',
    cultura: 'Es un mes ideal para saludos espontáneos, postales luminosas y encuentros al aire libre.'
  },
  marzo: {
    clima: 'Marzo marca la vuelta a rutinas, clases y proyectos nuevos con el cambio de estación.',
    cultura: 'Un mensaje que celebre nuevos comienzos y renueve energía acompaña perfecto el ritmo de este mes.'
  },
  abril: {
    clima: 'Abril regala temperaturas templadas, tardes serenas de otoño en el sur o primavera naciente en el norte.',
    cultura: 'Suele invitar a reuniones cálidas en casa, cafés compartidos y dedicatorias pensadas sin apuro.'
  },
  mayo: {
    clima: 'Mayo invita al abrigo suave, mesas de sobremesa tibia en el sur y días floridos en el norte.',
    cultura: 'Coincide con homenajes familiares y laborales donde la gratitud sincera cobra protagonismo.'
  },
  junio: {
    clima: 'Junio alcanza la mitad exacta del calendario con noches tranquilas para brindar en casa o abrir la temporada cálida del norte.',
    cultura: 'El saludo cobra fuerza cuando invita a hacer pausa amable y valorar lo vivido en la primera mitad del año.'
  },
  julio: {
    clima: 'Julio reúne vacaciones escolares de invierno en el sur y pleno verano de viajes en el norte.',
    cultura: 'Con el Día del Amigo y el Día de los Abuelos cerca, es un mes de enorme calidez afectiva y mensajes cómplices.'
  },
  agosto: {
    clima: 'Agosto mezcla vientos de transición con ilusión familiar alrededor del Día de las Infancias.',
    cultura: 'Los mensajes cercanos que rescatan la alegría simple de jugar y reunirse brillan especialmente en esta época.'
  },
  septiembre: {
    clima: 'Septiembre trae brotes nuevos, días más luminosos en el sur y arranques escolares/otoñales en el norte.',
    cultura: 'Primavera y Día del Maestro contagian gratitud por quienes enseñan e inspiran en nuestra vida.'
  },
  octubre: {
    clima: 'Octubre combina días templados con celebraciones familiares de gran arraigo como el Día de la Madre argentino.',
    cultura: 'Es un mes propicio para cartas emotivas, homenajes cotidianos y detalles hechos a mano.'
  },
  noviembre: {
    clima: 'Noviembre asoma hacia el cierre de ciclos escolares y balances serenos previos a diciembre.',
    cultura: 'Un cumpleaños en noviembre agradece mucho un rato de calma lejos del cansancio de fin de año.'
  },
  diciembre: {
    clima: 'Diciembre junta vidrieras iluminadas, balances anuales y agendas apretadas entre Navidad y Año Nuevo.',
    cultura: 'Quien cumple en diciembre agradece el doble que separes su cumpleaños de las fiestas con un saludo dedicado solo a esa persona.'
  }
};

const CONTEXTO_FECHAS_ANUALES: Record<string, { origen: string; consejo: string }> = {
  'feliz-dia-de-la-madre': {
    origen: 'El Día de la Madre celebra en distintas fechas de mayo y octubre el cuidado cotidiano que sostiene generaciones enteras.',
    consejo: 'Superá las cadenas idénticas contando una escena real que viviste con ella o agradeciendo cómo cuida a los tuyos.'
  },
  'feliz-dia-del-padre': {
    origen: 'El Día del Padre rinde homenaje al acompañamiento firme, los valores transmitidos y la presencia diaria de papás, abuelos y referentes paternos.',
    consejo: 'Funciona muchísimo mejor una frase concreta sobre su ejemplo o humor que un discurso demasiado formal.'
  },
  'feliz-dia-del-amigo': {
    origen: 'Inspirado en la llegada del hombre a la Luna el 20 de julio, el Día del Amigo recuerda el valor de elegir acompañarse en la vida.',
    consejo: 'Mandá un saludo personalizado uno a uno con anécdota compartida en vez de reenviar la misma imagen a veinte grupos.'
  },
  'feliz-dia-de-los-abuelos': {
    origen: 'Cada 26 de julio se celebra el puente vivo entre nietos y abuelos, guardianes de la memoria familiar.',
    consejo: 'Acompañá el mensaje con una visita, una llamada tranquila o una postal impresa en tipografía bien nítida.'
  },
  'feliz-dia-del-maestro': {
    origen: 'Conmemora la entrega vocacional en las aulas y el impacto duradero de cada docente que despierta curiosidad y confianza.',
    consejo: 'Firmá claramente con el nombre del alumno o de todo el grupo y destacá algo concreto aprendido en el año.'
  },
  'feliz-navidad-en-familia': {
    origen: 'La Navidad familiar reúne la mesa alrededor del reencuentro, los recuerdos queridos y el deseo compartido de paz en casa.',
    consejo: 'Enviá el mensaje antes de la medianoche o al amanecer del 25 para que se lea con calma entre saludos.'
  },
  'feliz-ano-nuevo-familia': {
    origen: 'El cambio de calendario invita a agradecer lo superado juntos y desear salud, trabajo y serenidad para los doce meses nuevos.',
    consejo: 'Personalizá con nombres de la familia y evitá reenviar gráficos genéricos saturados.'
  },
  'feliz-dia-de-reyes': {
    origen: 'Cada 6 de enero la tradición de los Reyes Magos renueva el asombro infantil frente a los zapatitos, el agua y el pastito.',
    consejo: 'Ideal para dejar una notita breve junto a los zapatos o mandar un saludo ilusionado a sobrinos y nietos.'
  },
  'feliz-san-valentin': {
    origen: 'El 14 de febrero celebra tanto el amor de pareja como las pequeñas complicidades que mantienen viva la ternura diaria.',
    consejo: 'Una referencia íntima a su rutina compartida vale infinitamente más que promesas de película.'
  },
  'feliz-dia-de-la-mujer': {
    origen: 'El 8 de marzo conmemora el coraje, los derechos conquistados y la huella cotidiana de mujeres que inspiran en la familia, el trabajo y la comunidad.',
    consejo: 'Enfocá el mensaje en reconocimiento genuino por su voz, esfuerzo y camino, evitando clichés comerciales vacíos.'
  },
  'felices-pascuas': {
    origen: 'Las Pascuas reúnen fe, esperanza y sobremesas familiares largas compartiendo símbolos de renovación y encuentro.',
    consejo: 'Un deseo sereno de paz y unión familiar se adapta genial tanto al grupo cercano como a tarjetas impresas.'
  },
  'feliz-dia-del-trabajador': {
    origen: 'El 1.° de mayo honra el esfuerzo diario en oficios, comercios, hogares y equipos que sostienen cada proyecto.',
    consejo: 'Agradecé el empeño y deseá descanso merecido en familia durante la jornada.'
  },
  'feliz-dia-del-nino': {
    origen: 'El Día de las Infancias celebra el derecho al juego libre, la imaginación y una crianza rodeada de afecto.',
    consejo: 'Escribí frases directas, alegres y llenas de chispa para acompañar juegos, libros o una salida al parque.'
  },
  'feliz-primavera-mensajes': {
    origen: 'El equinoccio de septiembre abre días más largos, encuentros en parques y un ánimo renovado para amistad y proyectos.',
    consejo: 'Las postales claras en tonos Oliva, Dorado o Lavanda lucen frescas en estados y grupos.'
  },
  'feliz-halloween-mensajes': {
    origen: 'Cada 31 de octubre mezcla disfraces creativos, humor travieso y meriendas divertidas entre amigos y chicos.',
    consejo: 'Mantené el tono simpático y juguetón, ajustando el nivel de misterio según la edad de quien recibe.'
  },
  'feliz-nochebuena': {
    origen: 'La víspera del 24 de diciembre concentra preparativos caseros, abrazos esperados y recuerdo respetuoso de quienes faltan en la mesa.',
    consejo: 'Mandá tu saludo temprano a la tarde antes de que colapsen las redes cerca de las doce.'
  },
  'feliz-dia-de-la-familia': {
    origen: 'Celebra todas las formas reales de hacer hogar: las mesas ruidosas, el apoyo silencioso y los afectos que cuidan siempre.',
    consejo: 'Ideal para enviar al grupo familiar completo o imprimir en una postal junto a una foto reciente.'
  },
  'feliz-dia-de-la-virgen': {
    origen: 'Cada 8 de diciembre la solemnidad de la Inmaculada Concepción reúne flores blancas, velas encendidas y gratitud familiar sencilla bajo el amparo de María.',
    consejo: 'Saludá temprano a madres, abuelas y madrinas con una bendición serena que nombre la salud y la paz cotidiana del hogar.'
  },
  'frases-para-el-arbolito-de-navidad': {
    origen: 'En gran parte del mundo hispano el 8 de diciembre inaugura el armado del árbol navideño en familia, llenando ramas de luces, estrella y adornos heredados.',
    consejo: 'Sumá nombres reales o colgá deseos escritos a mano en las ramas para transformar el armado en un recuerdo imborrable.'
  },
  'mensajes-de-feliz-navidad': {
    origen: 'El 25 de diciembre invita a pausar la prisa comercial y celebrar la cercanía real entre amistades, colegas, vecinos y familiares que están lejos.',
    consejo: 'Reemplazá las cadenas reenviadas por tres líneas dedicadas con nombre propio y un recuerdo amable de este año.'
  },
  'frases-de-fin-de-ano': {
    origen: 'El 31 de diciembre marca el balance sincero de los doce meses vividos: agradecer apoyos firmes, reconocer aprendizajes y cerrar la etapa en paz.',
    consejo: 'Un buen saludo de fin de año evita promesas irreales y agradece con verdad a quienes sostuvieron el paso en momentos clave.'
  },
  'frases-comienzo-de-ano-nuevo': {
    origen: 'El arranque de enero abre un ciclo limpio para proponer hábitos posibles, cuidar la salud mental y proyectar encuentros reales durante todo el año.',
    consejo: 'Deseá calma, trabajo justo y tiempo compartido sin presiones rígidas desde los primeros mensajes del calendario.'
  }
};

function hashSlug(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickBySlug<T>(opciones: T[], slug: string, offset = 0): T {
  const idx = (hashSlug(slug) + offset * 37) % opciones.length;
  return opciones[idx];
}

export function construirPilarCategoria(input: PilarInputResumen): PilarInvestigacion {
  const {
    hub,
    mensajes,
    perfil,
    cortos,
    medios,
    largos,
    promedioPalabras,
    topTemasNombres,
    rutasDestacadas
  } = input;

  const slug = String(hub?.slug || '');
  const nombre = nombreHub(hub);
  const nombreMin = nombre.toLowerCase();
  const destRaw = String(hub?.destinatario || 'quien celebrás').trim();
  const esDuelo = perfil === 'duelo';
  const esAniv = perfil === 'aniv_meses' || perfil === 'aniv_anos';
  const esBand = perfil === 'banderines';
  const esMotiv = perfil === 'motivaciones';

  const entidad = FICHAS_ENTIDADES.find((f) => f.regex.test(slug)) || null;
  const angulo = FICHAS_ANGULOS.find((a) => a.regex.test(slug)) || null;
  const numCtx = extraerNumeroContexto(slug);
  const etapaExacta = numCtx ? descripcionEtapaExacta(numCtx.numero, numCtx.unidad, esAniv) : null;
  const mesSlug = Object.keys(CONTEXTO_MESES).find((m) => slug.includes(`-${m}`) || slug.endsWith(m));
  const ctxMes = mesSlug ? CONTEXTO_MESES[mesSlug] : null;
  const ctxFecha = CONTEXTO_FECHAS_ANUALES[slug] || null;

  const minPalabras = mensajes.length
    ? Math.min(...mensajes.map((m) => String(m.texto || '').trim().split(/\s+/).filter(Boolean).length))
    : 28;
  const maxPalabras = mensajes.length
    ? Math.max(...mensajes.map((m) => String(m.texto || '').trim().split(/\s+/).filter(Boolean).length))
    : 160;
  const temasStr = topTemasNombres.length
    ? topTemasNombres.join(', ')
    : esDuelo
    ? 'memoria respetuosa y presencia serena'
    : 'cariño cotidiano y escenas reales';

  const dossierTitulo = ctxFecha
    ? pickBySlug(
        [
          `${nombre}: sentido de la fecha y detalles que emocionan`,
          `Qué vuelve especial tu mensaje en ${nombreMin}`
        ],
        slug,
        3
      )
    : ctxMes
    ? pickBySlug(
        [
          `Cumplir años en ${mesSlug}: clima de época y tono que conecta`,
          `${nombre}: atmósfera del calendario y claves para acertar`
        ],
        slug,
        3
      )
    : etapaExacta
    ? `${etapaExacta.titulo}: qué hace única esta etapa`
    : esBand
    ? `Cómo planificar e imprimir tus ${nombreMin} (${mensajes.length} tutoriales)`
    : entidad && angulo
    ? pickBySlug(
        [
          `Cómo unir ${entidad.etiqueta} y ${angulo.etiqueta} en ${nombreMin}`,
          `${nombre}: equilibrio entre el vínculo y el formato`
        ],
        slug,
        3
      )
    : entidad
    ? pickBySlug(
        [
          `Qué espera leer ${entidad.etiqueta} en ${nombreMin}`,
          `El tono justo para ${nombreMin} sin caer en frases repetidas`,
          `Cómo darle voz propia a ${nombreMin} para ${entidad.etiqueta}`,
          `Claves del vínculo con ${entidad.etiqueta} al escribir ${nombreMin}`
        ],
        slug,
        3
      )
    : angulo
    ? pickBySlug(
        [
          `Ritmo, extensión y momento ideal para ${nombreMin}`,
          `Cómo aprovechar el estilo ${angulo.etiqueta} en ${nombreMin}`,
          `Por qué el enfoque de ${angulo.etiqueta} potencia ${nombreMin}`
        ],
        slug,
        3
      )
    : pickBySlug(
        [
          `Qué vuelve memorable un saludo dentro de ${nombreMin}`,
          `Cómo acertar con el tono al dedicar ${nombreMin}`,
          `Ideas para convertir ${nombreMin} en un recuerdo personal`,
          `Cómo elegir entre las ${mensajes.length} propuestas de ${nombreMin}`
        ],
        slug,
        3
      );

  const dossierSubtitulo = esDuelo
    ? pickBySlug(
        [
          `${mensajes.length} textos serenos (${minPalabras} a ${maxPalabras} palabras) · Ejes: ${temasStr}`,
          `Repertorio sobrio de ${mensajes.length} opciones · Media de ${promedioPalabras} palabras · ${temasStr}`
        ],
        slug,
        4
      )
    : esBand
    ? `${mensajes.length} guías prácticas de papel, medidas y armado (${minPalabras} a ${maxPalabras} palabras)`
    : pickBySlug(
        [
          `${mensajes.length} textos originales (${minPalabras} a ${maxPalabras} palabras) · Ejes: ${temasStr}`,
          `Extensión de ${minPalabras} a ${maxPalabras} palabras (media ${promedioPalabras}) · Tonos: ${temasStr}`,
          `Análisis de ${mensajes.length} dedicatorias inéditas · Promedio ${promedioPalabras} palabras · ${temasStr}`
        ],
        slug,
        4
      );

  const fmtCant = (n: number, sing: string, plur: string) => `${n} ${n === 1 ? sing : plur}`;
  const listaResumenCorto = [
    cortos > 0 ? fmtCant(cortos, 'breve de lectura inmediata', 'breves de lectura inmediata') : '',
    medios > 0 ? fmtCant(medios, 'intermedia', 'intermedias') : '',
    largos > 0 ? fmtCant(largos, 'desarrollada', 'desarrolladas') : ''
  ]
    .filter(Boolean)
    .join(', ')
    .replace(/, ([^,]+)$/, ' y $1');

  const listaResumenCanal = [
    cortos > 0 ? `${fmtCant(cortos, 'opción breve ideal', 'opciones breves ideales')} para el primer mensaje de WhatsApp` : '',
    medios > 0 ? `${fmtCant(medios, 'pieza intermedia equilibrada', 'piezas intermedias equilibradas')} para acompañar obsequios o redes` : '',
    largos > 0 ? `${fmtCant(largos, 'desarrollo extenso', 'desarrollos extensos')} para leer en calma o transcribir a mano` : ''
  ]
    .filter(Boolean)
    .join(', ')
    .replace(/, ([^,]+)$/, ' y $1');

  const listaExtensionFaq = [
    cortos > 0 ? fmtCant(cortos, 'breve', 'breves') : '',
    medios > 0 ? fmtCant(medios, 'intermedia', 'intermedias') : '',
    largos > 0 ? fmtCant(largos, 'extensa', 'extensas') : ''
  ]
    .filter(Boolean)
    .join(', ')
    .replace(/, ([^,]+)$/, ' y $1');

  const listaChecklistCanal = [
    cortos > 0 ? `breve (${cortos})` : '',
    medios > 0 ? `intermedio (${medios})` : '',
    largos > 0 ? `extenso (${largos})` : ''
  ]
    .filter(Boolean)
    .join(', ')
    .replace(/, ([^,]+)$/, ' o $1');

  const regIdealMin = entidad
    ? entidad.registroIdeal.charAt(0).toLowerCase() + entidad.registroIdeal.slice(1)
    : '';

  const p1 = ctxFecha
    ? `${ctxFecha.origen} Dentro de ${nombreMin} reunimos ${mensajes.length} textos escritos específicamente para esta jornada (desde opciones breves de ${minPalabras} palabras hasta piezas desarrolladas de ${maxPalabras} palabras), cuidando que ninguna frase suene a plantilla impersonal.`
    : ctxMes
    ? `${ctxMes.clima} ${ctxMes.cultura} En ${nombreMin} organizamos ${mensajes.length} propuestas originales con eje en ${temasStr}, para que cada saludo refleje la atmósfera real de esta época del calendario.`
    : etapaExacta
    ? `${etapaExacta.texto} Por eso en ${nombreMin} curamos ${mensajes.length} dedicatorias con una media de ${promedioPalabras} palabras (y foco en ${temasStr}) ajustadas exactamente a este momento vital.`
    : entidad
    ? `${entidad.nucleoHumano} Dentro de ${nombreMin} reunimos ${mensajes.length} piezas originales (${listaResumenCorto}), priorizando ${temasStr} para reflejar ese vínculo con verdad.`
    : `${nombre} concentra ${mensajes.length} textos originales redactados en español cercano (${minPalabras} a ${maxPalabras} palabras; promedio de ${promedioPalabras}) con foco en ${temasStr}, pensados para cubrir desde un saludo ágil en chat hasta una dedicatoria extensa para guardar.`;

  const p2 = ctxFecha
    ? `${ctxFecha.consejo} Al abrir cualquiera de las ${mensajes.length} publicaciones podés sumar el nombre propio, una posdata con firma familiar y descargar al instante la tarjeta visual cuadrada o Story sin perder un segundo.`
    : angulo
    ? `${angulo.enfoqueFormato} ${angulo.recomendacionUso}`
    : esAniv
    ? `Al trabajar específicamente la dinámica de ${destRaw}, cada texto evita caer en promesas genéricas de película y rescata la complicidad cotidiana, los aprendizajes juntos y los gestos simples que sostienen la relación.`
    : esDuelo
    ? `Todo el repertorio de ${nombreMin} mantiene distancia frente a expresiones festivas y prioriza un acompañamiento limpio, respetuoso de los tiempos íntimos de la familia y listo para adaptar con el nombre de quien recordás.`
    : esMotiv
    ? `Más allá de inspirar cinco minutos, cada reflexión de ${nombreMin} está estructurada para bajar una idea abstracta a una decisión concreta de la mañana, el estudio o la semana.`
    : pickBySlug(
        [
          `A lo largo de ${nombreMin} conviven ${listaResumenCanal}.`,
          `Según el canal que vayas a usar, tenés a mano ${listaResumenCanal}.`,
          `La selección alterna ${listaResumenCanal} para cubrir desde un chat matinal hasta un regalo en persona.`
        ],
        slug,
        5
      );

  const p3 = entidad && angulo
    ? `Al combinar ${entidad.etiqueta} con el formato de ${angulo.etiqueta} conviene cuidar además el registro: ${regIdealMin} Antes de copiar o bajar la tarjeta PNG, sumá una referencia mínima de este último año para que suene escrita en exclusiva por vos.`
    : entidad
    ? pickBySlug(
        [
          `Con ${entidad.etiqueta}, el registro que mejor funciona es claro: ${regIdealMin} Incluso cuando elegís un texto largo, una posdata breve con firma propia multiplica al instante la cercanía.`,
          `Si buscás conectar de verdad con ${entidad.etiqueta}, cuidá este detalle de tono: ${regIdealMin} Cerrar con una línea personal o un recuerdo reciente termina de hacerlo único.`,
          `Para escribirle bien a ${entidad.etiqueta} tené presente esta regla sencilla: ${regIdealMin} Sumar el apodo real de todos los días cambia por completo cómo se lee desde la primera frase.`
        ],
        slug,
        6
      )
    : pickBySlug(
        [
          `Al recorrer los ${mensajes.length} textos de ${nombreMin} podés combinar los filtros superiores por tono y extensión con los accesos directos hacia las opciones más representativas.`,
          `Podés elegir la pieza que mejor encaja en ${nombreMin} usando los filtros de tono arriba o entrando directo a una de las cuatro lecturas seleccionadas según la ocasión.`
        ],
        slug,
        6
      );

  const comparativas: ContrastePilar[] = [];
  if (entidad) {
    comparativas.push({
      titulo: `Según el vínculo (${entidad.etiqueta})`,
      acierto: entidad.aciertoClave,
      evitar: entidad.errorComun
    });
  }
  if (angulo) {
    comparativas.push({
      titulo: `Según el formato (${angulo.etiqueta})`,
      acierto: angulo.recomendacionUso,
      evitar: angulo.errorFormato
    });
  }
  if (comparativas.length < 2) {
    comparativas.push({
      titulo: esDuelo ? 'Cuidado del momento y las palabras' : 'Personalización y timing del envío',
      acierto: esDuelo
        ? 'Nombrar con suavidad a la persona recordada y dejar claro que no hace falta responder enseguida.'
        : 'Abrir con el apodo real usado todos los días y sumar una escena compartida en este último período.',
      evitar: esDuelo
        ? 'Reenviar cadenas impersonales o sumar comentarios festivos fuera de lugar.'
        : 'Copiar un texto sin poner nombres ni adaptarlo al vínculo real entre ustedes.'
    });
  }
  if (comparativas.length < 2) {
    comparativas.push({
      titulo: esAniv ? 'Memoria de su historia compartida' : 'Canal y extensión adecuada',
      acierto: esAniv
        ? 'Mencionar un hábito chico que armaron juntos en el último tiempo junto a una posdata con plan cercano.'
        : 'Usar textos breves en WhatsApp temprano y reservar intermedios o cartas para postal, foto o entrega en mano.',
      evitar: esAniv
        ? 'Caer en frases exageradas que no reflejan cómo se hablan en la vida diaria.'
        : 'Mandar una carta interminable en medio de las corridas laborales o un texto de una línea junto a un presente importante.'
    });
  }

  const comparativaTitulo = esDuelo
    ? pickBySlug(
        [
          `Qué acompaña con tacto y qué conviene evitar en ${nombreMin}`,
          `Cuidado del tono al escribir ${nombreMin}`
        ],
        slug,
        7
      )
    : pickBySlug(
        [
          `Qué suma cercanía y qué conviene evitar en ${nombreMin}`,
          `Criterios de estilo para ${nombreMin}`,
          `Aciertos frecuentes y errores comunes al dedicar ${nombreMin}`,
          `Cómo afinar el mensaje en ${nombreMin}`
        ],
        slug,
        7
      );

  const ritualTitulo = esDuelo
    ? pickBySlug(
        [
          `Cómo acompañar ${nombreMin} con respeto tangible`,
          `Un gesto sobrio para sumar junto a ${nombreMin}`
        ],
        slug,
        8
      )
    : esBand
    ? `Checklist rápido antes de imprimir tus ${nombreMin}`
    : esAniv
    ? pickBySlug(
        [
          `Qué gesto sumar en persona a ${nombreMin}`,
          `Detalles simples que acompañan bien ${nombreMin}`
        ],
        slug,
        8
      )
    : pickBySlug(
        [
          `Un detalle tangible para acompañar ${nombreMin}`,
          `Cómo presentar o entregar tu dedicatoria de ${nombreMin}`,
          `Ideas simples que completan bien ${nombreMin}`,
          `Qué sumar junto a tu tarjeta de ${nombreMin}`
        ],
        slug,
        8
      );

  const ritualDescripcion = entidad
    ? entidad.regaloOGesto
    : esBand
    ? 'Cartulina mate de 180 a 240 g, margen de corte limpio, perforaciones simétricas y cordón de algodón con 35 cm libres a cada lado.'
    : esAniv
    ? 'Una foto impresa reciente, un desayuno compartido sin teléfonos o una salida corta elegida entre los dos junto a tu tarjeta escrita.'
    : 'Acompañar las palabras elegidas con una foto significativa, una nota manuscrita en papel mate o un café compartido en calma.';

  const ritualChecklist: string[] = entidad
    ? [...entidad.ritualItems]
    : esBand
    ? [
        'Probá la longitud total de la frase en el creador A4 para calcular las hojas exactas.',
        'Activá gráficos de fondo en la ventana de impresión para mantener bordes y colores.',
        'Dejá aire lateral en la pared para que el primer y último banderín caigan derechos.'
      ]
    : [
        `Elegí arriba entre ${listaChecklistCanal} según el canal.`,
        'Abrí la dedicatoria para completar nombre real, posdata breve y tu firma sin registro.',
        'Copiá el texto listo o descargá la postal PNG cuadrada / Story IG para guardar.'
      ];

  const rutasTitulo = esBand
    ? `Tutoriales clave dentro de ${nombre}`
    : esDuelo
    ? pickBySlug(
        [
          `Cuatro textos serenos para empezar en ${nombre}`,
          `Opciones iniciales de ${nombre} según el momento`
        ],
        slug,
        9
      )
    : pickBySlug(
        [
          `Por dónde empezar dentro de ${nombre}`,
          `Cuatro textos recomendados de ${nombre} según el momento`,
          `Selección rápida dentro de ${nombre}`,
          `Cuatro lecturas clave en ${nombre}`
        ],
        slug,
        9
      );

  const rutasDescripcion = esBand
    ? 'Entrá directo a los tutoriales más consultados de esta categoría sin recorrer página por página:'
    : pickBySlug(
        [
          `Saltá directo a ${rutasDestacadas.length} piezas de distinto ritmo y extensión entre las ${mensajes.length} de esta colección:`,
          `Elegí según el canal y cuánto quieras escribir entre estas ${rutasDestacadas.length} lecturas de ${nombreMin}:`,
          `Accesos rápidos a ${rutasDestacadas.length} opciones representativas de las ${mensajes.length} que reúne ${nombreMin}:`
        ],
        slug,
        10
      );

  const clavesUnicas = [
    comparativas[0].acierto,
    comparativas[1]?.acierto || ritualChecklist[0],
    `Esta colección ofrece ${cortos > 0 ? `${fmtCant(cortos, 'opción breve', 'opciones breves')} para envío directo` : 'aperturas directas'} y ${largos > 0 ? `${fmtCant(largos, 'texto extenso', 'textos extensos')} para lectura pausada` : `${fmtCant(medios, 'pieza intermedia ideal', 'piezas intermedias ideales')} para postal`}.`
  ];

  const citaUnica = esDuelo
    ? `En "${nombre}", la serenidad de nombrar un recuerdo honesto acompaña mucho más que cualquier frase hecha.`
    : esAniv
    ? `En "${nombre}", recordar lo cotidiano compartido convierte un saludo de fecha en memoria viva de la pareja.`
    : esBand
    ? `Con "${nombre}", una guirnalda bien proporcionada y legible transforma la pared principal del festejo al instante.`
    : `En "${nombre}", unir un recuerdo real con el tono justo de ${temasStr} convierte unas líneas en un abrazo que se guarda.`;

  const faqsUnicas: { pregunta: string; respuesta: string }[] = [
    {
      pregunta: `¿Qué diferencia a "${nombre}" de un saludo copiado al azar?`,
      respuesta: `${p1} Además podés abrir cualquiera de las ${mensajes.length} publicaciones para adaptarla gratis con apodo, posdata y firma.`
    },
    {
      pregunta: `¿Qué extensión conviene elegir dentro de "${nombre}" (${listaExtensionFaq})?`,
      respuesta:
        cortos >= medios
          ? `Si enviás por chat temprano o acompañás una historia, elegí entre ${cortos === 1 ? 'la opción breve' : `las ${cortos} opciones breves`} (${minPalabras}–65 palabras); si acompañás un presente o buscás más desarrollo, las ${medios + largos} piezas de mayor desarrollo llegan hasta ${maxPalabras} palabras.`
          : `Las ${medios} dedicatorias intermedias (${promedioPalabras} palabras de promedio) equilibran cercanía y desarrollo para tarjetas o WhatsApp${cortos > 0 ? `; para lectura rápida elegí entre las ${cortos} breves` : ''}${largos > 0 ? `, y para papel o emoción profunda abrí ${largos === 1 ? 'la extensa' : `las ${largos} extensas`}` : ''}.`
    },
    {
      pregunta: `¿Qué detalle o gesto acompaña mejor un mensaje de "${nombre}"?`,
      respuesta: `${ritualDescripcion} En lo escrito, recordá esto: ${comparativas[0].acierto}`
    },
    {
      pregunta: `¿Qué error conviene evitar al dedicar textos de "${nombre}"?`,
      respuesta: `${comparativas[0].evitar}${comparativas[1] ? ` También tené presente: ${comparativas[1].evitar}` : ''}`
    },
    {
      pregunta: `¿Puedo convertir los textos de "${nombre}" en tarjetas visuales con foto o imprimirlos?`,
      respuesta: isBanderinText(esBand, esDuelo)
    }
  ];

  const limpiar = (s: string): string => {
    let out = s;
    if (esAniv) {
      out = out.replace(/cumpleaños/gi, 'aniversario');
    }
    if (esDuelo) {
      out = out
        .replace(/\b(torta|pastel|velas|fiesta|festej[a-záéíóúüñ]*|celebr[a-záéíóúüñ]*|brindis|regalos?|obsequios?)\b/gi, 'gesto sereno')
        .replace(/\bcumpleaños\b/gi, 'fecha sensible');
    }
    return out;
  };

  const kicker = esDuelo
    ? pickBySlug(['Cuidado del vínculo y las palabras', 'Acompañamiento respetuoso'], slug, 2)
    : esAniv
    ? pickBySlug(['Historia compartida y dedicatoria', `Aniversario · ${destRaw}`], slug, 2)
    : esBand
    ? 'Especificaciones técnicas y montaje'
    : ctxFecha
    ? 'Contexto de la fecha y cómo escribir'
    : ctxMes
    ? `Temperamento y estilo de ${mesSlug}`
    : etapaExacta
    ? `Significado de ${numCtx!.numero} ${Number(numCtx!.numero) === 1 ? numCtx!.unidad.replace(/años$/i, 'año').replace(/meses$/i, 'mes') : numCtx!.unidad}`
    : entidad
    ? pickBySlug(
        [
          `Claves del vínculo con ${entidad.etiqueta}`,
          `Enfoque humano · ${entidad.etiqueta}`,
          `Criterio de tono · ${entidad.etiqueta}`
        ],
        slug,
        2
      )
    : angulo
    ? pickBySlug(
        [
          `Técnica y estilo · ${angulo.etiqueta}`,
          `Formato · ${angulo.etiqueta}`
        ],
        slug,
        2
      )
    : pickBySlug(
        [
          'Criterio de tono y dedicación',
          'Cómo personalizar este estilo',
          'Claves de cercanía y entrega'
        ],
        slug,
        2
      );

  const rutasKicker = esDuelo
    ? pickBySlug(['Lectura serena recomendada', 'Opciones iniciales de acompañamiento'], slug, 1)
    : esBand
    ? 'Tutoriales paso a paso'
    : esAniv
    ? pickBySlug([`Selección destacada · ${destRaw}`, 'Dedicatorias clave de aniversario'], slug, 1)
    : entidad && angulo
    ? `${entidad.etiqueta} · ${angulo.etiqueta}`
    : entidad
    ? pickBySlug([`Destacados para ${entidad.etiqueta}`, `Puntos de partida · ${nombre}`], slug, 1)
    : pickBySlug([`Selección · ${nombre}`, 'Lecturas iniciales según ocasión', 'Opciones destacadas del archivo'], slug, 1);

  return {
    kicker: limpiar(kicker),
    rutasKicker: limpiar(rutasKicker),
    dossierTitulo: limpiar(dossierTitulo),
    dossierSubtitulo: limpiar(dossierSubtitulo),
    dossierParrafos: [limpiar(p1), limpiar(p2), limpiar(p3)],
    comparativaTitulo: limpiar(comparativaTitulo),
    comparativas: comparativas.map((c) => ({
      titulo: limpiar(c.titulo),
      acierto: limpiar(c.acierto),
      evitar: limpiar(c.evitar)
    })),
    ritualTitulo: limpiar(ritualTitulo),
    ritualDescripcion: limpiar(ritualDescripcion),
    ritualChecklist: ritualChecklist.map(limpiar),
    rutasTitulo: limpiar(rutasTitulo),
    rutasDescripcion: limpiar(rutasDescripcion),
    rutasDestacadas,
    clavesUnicas: clavesUnicas.map(limpiar),
    citaUnica: limpiar(citaUnica),
    faqsUnicas: faqsUnicas.map((f) => ({
      pregunta: limpiar(f.pregunta),
      respuesta: limpiar(f.respuesta)
    }))
  };
}

function isBanderinText(esBand: boolean, esDuelo: boolean): string {
  if (esBand) {
    return 'Sí. Cada artículo explica medidas, papeles y armado paso a paso, y desde el estudio online gratuito generás y descargás las hojas A4 listas para imprimir y recortar.';
  }
  if (esDuelo) {
    return 'Sí. Al abrir cualquier publicación elegida podés adaptarla en tonos sobrios Marfil o Celeste, sumar una foto discreta desde tu dispositivo sin subirla a internet y descargar el PNG o imprimir la postal.';
  }
  return 'Sí. Cada una de las publicaciones de esta categoría incluye editor gratuito en vivo para sumar nombre, posdata, firma, foto local opcional, 6 paletas de color y descarga instantánea en tarjeta PNG cuadrada o Story 9:16 e impresión limpia.';
}
