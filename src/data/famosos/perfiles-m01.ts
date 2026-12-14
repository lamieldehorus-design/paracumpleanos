import type { FraseCelebreFamoso, HitoFamosoItem, SeccionArticuloFamoso } from '../../lib/famosos.ts';

export interface PerfilExtraFamoso {
  lead: [string, string];
  secciones: [SeccionArticuloFamoso, SeccionArticuloFamoso];
  hitosClave: [HitoFamosoItem, HitoFamosoItem, HitoFamosoItem];
  fraseCelebre?: FraseCelebreFamoso;
}

export const PERFILES_M01: Record<string, PerfilExtraFamoso> = {
  '1-1:Grandmaster Flash': {
    lead: [
      'Joseph Saddler, conocido mundialmente como Grandmaster Flash, nació en Bridgetown y creció en el Bronx neoyorquino, donde transformó el tocadiscos en instrumento musical.',
      'Mediante la técnica conocida como \'quick mix theory\', marcó el nacimiento técnico del hip hop moderno al aislar y repetir segmentos rítmicos entre dos vinilos idénticos.'
    ],
    secciones: [
      {
        intertitulo: 'Invención del \'quick mix theory\' y mesas de mezcla artesanales',
        parrafos: [
          'Formado en electrónica secundaria, adaptó conmutadores caseros y marcadores de crayón sobre discos de funk para repetir compases instrumentales sin perder el pulso bailable en fiestas callejeras del Bronx.',
          'Durante finales de los años setenta colaboró junto a DJ Kool Herc y Afrika Bambaataa en consolidar los cuatro pilares culturales del movimiento hip hop urbano.'
        ]
      },
      {
        intertitulo: 'Crónica social de \'The Message\' y ingreso al Salón de la Fama',
        parrafos: [
          'Junto a Grandmaster Flash and the Furious Five lanzó en 1982 el sencillo \'The Message\', pionero en llevar la denuncia sobre pobreza y vida barrial al rap grabado.',
          'En 2007 su agrupación se convirtió en el primer conjunto de hip hop incorporado al Salón de la Fama del Rock and Roll en Cleveland.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Innovación técnica en vinilo:', detalle: 'sistematizó técnicas de \'backspin\', \'punch phrasing\' y corte rítmico en dos bandejas.' },
      { negrita: 'Lanzamiento de \'The Message\' (1982):', detalle: 'cambió el rumbo temático del rap desde el festejo hacia la crónica social.' },
      { negrita: 'Salón de la Fama (2007):', detalle: 'ingresó con The Furious Five y recibió luego el premio Polar Music de Suecia en 2019.' }
    ]
  },
  '1-2:Cuba Gooding Jr.': {
    lead: [
      'Cuba Gooding Jr. nació en el Bronx y creció en Los Ángeles en un entorno musical, pues su padre lideraba el grupo de soul The Main Ingredient.',
      'Su papel como Tre Styles en \'Los dueños de la calle\' (1991) abrió paso a una carrera cinematográfica coronada con el Óscar al mejor actor de reparto en 1997.'
    ],
    secciones: [
      {
        intertitulo: 'Irrupción en \'Los dueños de la calle\' y ascenso dramático en Hollywood',
        parrafos: [
          'Bajo dirección de John Singleton, protagonizó en 1991 un relato sobre juventud y violencia en South Central Los Ángeles seleccionado luego para el Registro Nacional de Cine.',
          'Participó seguidamente en éxitos taquilleros como \'Cuestión de honor\' (1992), \'Epidemia\' (1995) y papeles secundarios que demostraron su energía física frente a cámara.'
        ]
      },
      {
        intertitulo: 'Premio Óscar por \'Jerry Maguire\' y incursión televisiva de época',
        parrafos: [
          'En \'Jerry Maguire\' (1996), dirigida por Cameron Crowe, dio vida al receptor de fútbol americano Rod Tidwell y convirtió la réplica «Show me the money» en fenómeno cultural.',
          'Volvió a cosechar elogios críticos en 2016 como nominado al premio Emmy al protagonizar la miniserie \'The People v. O. J. Simpson: American Crime Story\'.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Protagonismo en 1991:', detalle: 'encabezó \'Los dueños de la calle\', cinta nominada al Óscar a mejor dirección y guion.' },
      { negrita: 'Óscar al mejor actor de reparto (1997):', detalle: 'galardonado por su vibrante interpretación junto a Tom Cruise en \'Jerry Maguire\'.' },
      { negrita: 'Estrella en Hollywood y Emmy:', detalle: 'sumó participaciones memorables en \'Mejor... imposible\', \'Hombres de honor\' y \'American Crime Story\'.' }
    ]
  },
  '1-3:Greta Thunberg': {
    lead: [
      'Greta Tintin Eleonora Ernman Thunberg nació en Estocolmo y saltó a la escena pública mundial en agosto de 2018 con apenas quince años de edad.',
      'Al sentarse sola frente al Parlamento sueco con un cartel de huelga escolar por el clima, detonó movilizaciones estudiantiles coordinadas en más de ciento cincuenta países.'
    ],
    secciones: [
      {
        intertitulo: 'Origen de \'Fridays for Future\' frente al Parlamento sueco en 2018',
        parrafos: [
          'Inspirada por las protestas estudiantiles estadounidenses tras el tiroteo de Parkland, decidió faltar a clases todos los viernes hasta las elecciones generales de Suecia para exigir reducción de emisiones.',
          'Fotografías de su cartel «Skolstrejk för klimatet» circularon rápidamente en redes sociales, multiplicando huelgas estudiantiles semanales conocidas internacionalmente como Fridays for Future.'
        ]
      },
      {
        intertitulo: 'Intervenciones ante la ONU y cruce atlántico en velero sin emisiones',
        parrafos: [
          'En agosto de 2019 cruzó el océano Atlántico en un velero de competición libre de combustibles fósiles para asistir a la Cumbre de Acción Climática de Nueva York.',
          'Su discurso directo ante jefes de Estado le valió el reconocimiento como Persona del Año 2019 por la revista \'Time\' y múltiples nominaciones al Nobel de la Paz.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Huelga escolar en Estocolmo (2018):', detalle: 'transformó una protesta individual en el movimiento juvenil climático global Fridays for Future.' },
      { negrita: 'Discurso ante Naciones Unidas (2019):', detalle: 'interpeló directamente a líderes mundiales exigiendo metas vinculantes basadas en ciencia climática.' },
      { negrita: 'Persona del Año de \'Time\' (2019):', detalle: 'se convirtió en la persona más joven en recibir esa portada anual desde su creación en 1927.' }
    ]
  },
  '1-4:Louis Braille': {
    lead: [
      'Louis Braille nació en Coupvray, cerca de París, y perdió la vista tras un accidente infantil en el taller de guarnicionería de su padre antes de cumplir cinco años.',
      'A los quince años diseñó una matriz táctil de seis puntos en relieve que revolucionó para siempre el acceso autónomo a la lectura, la escritura y la música para personas ciegas.'
    ],
    secciones: [
      {
        intertitulo: 'De la escritura nocturna militar al sistema universal de seis puntos',
        parrafos: [
          'Ingresado en el Instituto Real para Jóvenes Ciegos de París en 1819, conoció el código de doce puntos empleado por el capitán Charles Barbier para mensajes militares nocturnos.',
          'Simplificó aquel invento en celdas de seis puntos dispuestos en dos columnas de tres, permitiendo reconocer cada letra o signo con un solo toque de la yema del dedo.'
        ]
      },
      {
        intertitulo: 'Notación musical en relieve y legado educativo en todo el planeta',
        parrafos: [
          'Publicó el primer manual del sistema en 1829 y desarrolló además una notación completa para partituras musicales, disciplina en la que destacó como organista en iglesias parisinas.',
          'Francia adoptó oficialmente el alfabeto braille dos años después de su fallecimiento en 1852, y sus restos reposan hoy en el Panteón de París.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Creación del sistema táctil (1824):', detalle: 'con solo quince años completó la estructura de 63 combinaciones de puntos en relieve.' },
      { negrita: 'Tratado publicado en 1829:', detalle: 'sistematizó la lectura, puntuación y escritura musical mediante punzón y pauta metálica.' },
      { negrita: 'Día Mundial del Braille (4 de enero):', detalle: 'Naciones Unidas conmemora su nacimiento como fecha oficial por la accesibilidad e inclusión.' }
    ]
  },
  '1-5:Diane Keaton': {
    lead: [
      'Diane Hall, conocida en el cine mundial como Diane Keaton, nació en Los Ángeles y estudió arte dramático en el Neighborhood Playhouse de Nueva York.',
      'A lo largo de cinco décadas encadenó papeles dramáticos y comedias icónicas que le valieron un premio Óscar, dos Globos de Oro y un reconocimiento especial del American Film Institute.'
    ],
    secciones: [
      {
        intertitulo: 'Kay Adams en \'El padrino\' y consagración con \'Annie Hall\'',
        parrafos: [
          'Tras debutar en Broadway con \'Hair\', fue elegida por Francis Ford Coppola para interpretar a Kay Adams en \'El padrino\' (1972) y sus dos secuelas posteriores.',
          'En 1977 protagonizó \'Annie Hall\', comedia romántica con la que conquistó el premio Óscar a mejor actriz e impuso un estilo andrógino inconfundible en moda.'
        ]
      },
      {
        intertitulo: 'Versatilidad madura en \'Rojos\', \'La habitación de Marvin\' y comedia contemporánea',
        parrafos: [
          'Recibió nuevas candidaturas al Óscar por interpretar a Louise Bryant en \'Rojos\' (1981), por \'La habitación de Marvin\' (1996) y por \'Alguien tiene que ceder\' (2003).',
          'Alternó la actuación con la dirección de cine y documentales, la fotografía arquitectónica y la publicación de memorias sobre familia y trayectoria en Hollywood.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Óscar por \'Annie Hall\' (1978):', detalle: 'ganó también el Globo de Oro y el premio BAFTA británico por su papel protagonista.' },
      { negrita: 'Trilogía \'El padrino\' (1972–1990):', detalle: 'dio espesor ético al personaje de Kay Adams frente al ascenso criminal de Michael Corleone.' },
      { negrita: 'Reconocimiento a la Trayectoria del AFI (2017):', detalle: 'distinguida en Estados Unidos por medio siglo de excelencia actoral en comedia y drama.' }
    ]
  },
  '1-5:Bradley Cooper': {
    lead: [
      'Bradley Charles Cooper nació en Filadelfia, estudió literatura inglesa en Georgetown y completó su maestría actoral en el Actors Studio Drama School de Nueva York.',
      'Pasó de roles televisivos y comedias corales a consolidarse como actor, director, guionista y productor con doce nominaciones acumuladas a los premios Óscar.'
    ],
    secciones: [
      {
        intertitulo: 'Salto masivo con \'¿Qué pasó ayer?\' y giro dramático en \'El lado luminoso\'',
        parrafos: [
          'Tras alcanzar popularidad internacional con la trilogía cómica \'¿Qué pasó ayer?\' (2009–2013), sorprendió en dramas intensos dirigidos por David O. Russell.',
          'Sus trabajos consecutivos en \'El lado luminoso de la vida\' (2012), \'Escándalo americano\' (2013) y \'Francotirador\' (2014) le valieron tres nominaciones actorales seguidas al Óscar.'
        ]
      },
      {
        intertitulo: 'Debut tras la cámara en \'Nace una estrella\' y biografía musical de \'Maestro\'',
        parrafos: [
          'En 2018 dirigió, coescribió y protagonizó junto a Lady Gaga \'Nace una estrella\', logrando éxitos musicales en los premios Grammy y ocho candidaturas al Óscar.',
          'Cinco años después dirigió y encarnó al compositor Leonard Bernstein en \'Maestro\' (2023), además de prestar su voz a Rocket Raccoon en Marvel.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Doce candidaturas al Óscar:', detalle: 'nominado en categorías de actuación, dirección, guion adaptado y mejor película.' },
      { negrita: 'Doble premio Grammy (2019):', detalle: 'premiado por \'Shallow\' y la banda sonora de \'Nace una estrella\' junto a Lady Gaga.' },
      { negrita: 'Trayectoria en Broadway y producción:', detalle: 'protagonizó \'El hombre elefante\' con nominación al Tony y produjo \'Guasón\' (2019).' }
    ]
  },
  '1-6:Eddie Redmayne': {
    lead: [
      'Edward John David Redmayne nació en Londres, cursó Historia del Arte en el Trinity College de Cambridge y se formó en el teatro clásico británico antes de llegar a Hollywood.',
      'Su transformación física y vocal como Stephen Hawking en \'La teoría del todo\' (2014) le otorgó el premio Óscar, el Globo de Oro, el BAFTA y el SAG.'
    ],
    secciones: [
      {
        intertitulo: 'Teatro en el West End y triunfo con premios Tony y Olivier',
        parrafos: [
          'Comenzó sobre las tablas londinenses en montajes de Shakespeare y obtuvo en 2010 los premios Olivier y Tony al mejor actor de reparto por la obra \'Red\'.',
          'Participó luego en adaptaciones cinematográficas exigentes como Marius en el musical \'Los miserables\' (2012), interpretando sus canciones en vivo durante el rodaje.'
        ]
      },
      {
        intertitulo: 'Óscar por \'La teoría del todo\' y protagonismo en \'Animales fantásticos\'',
        parrafos: [
          'Tras ganar el Óscar a mejor actor a comienzos de 2015, recibió otra nominación inmediata por interpretar a la pionera transgénero Lili Elbe en \'La chica danesa\'.',
          'Desde 2016 encabezó la saga cinematográfica \'Animales fantásticos\' como el magizoólogo Newt Scamander y regresó al teatro con un premiado \'Cabaret\' londinense.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Cuádruple galardón en 2015:', detalle: 'ganó Óscar, BAFTA, Globo de Oro y premio del Sindicato de Actores por \'La teoría del todo\'.' },
      { negrita: 'Reconocimiento teatral en dos orillas:', detalle: 'ganador de premios Tony y Olivier por \'Red\' (2010) y nuevo Olivier por \'Cabaret\' (2022).' },
      { negrita: 'Oficial de la Orden del Imperio Británico:', detalle: 'condecorado en 2015 por servicios destacados al arte dramático británico.' }
    ]
  },
  '1-7:Nicolas Cage': {
    lead: [
      'Nicolas Kim Coppola, conocido artísticamente como Nicolas Cage, nació en Long Beach, California, y adoptó el apellido del compositor John Cage y del héroe Luke Cage.',
      'Con más de cien largometrajes acumulados, combina títulos de culto de cine independiente con éxitos taquilleros de acción y un premio Óscar al mejor actor.'
    ],
    secciones: [
      {
        intertitulo: 'Estilo expresionista, hermanos Coen y premio Óscar por \'Adiós a Las Vegas\'',
        parrafos: [
          'Brilló temprano bajo órdenes de los hermanos Coen en \'Educando a Arizona\' (1987) y de David Lynch en \'Corazón salvaje\', ganadora de la Palma de Oro.',
          'Por su retrato crudo de un guionista alcohólico en \'Adiós a Las Vegas\' (1995), conquistó el premio Óscar y el Globo de Oro a mejor actor dramático.'
        ]
      },
      {
        intertitulo: 'Taquilla mundial de acción y renacimiento autoral en la madurez',
        parrafos: [
          'Entre 1996 y 2007 encabezó superproducciones de acción y aventura como \'La roca\', \'Con Air\', \'Contracara\', \'60 segundos\' y \'La leyenda del tesoro perdido\'.',
          'En años recientes recibió aplauso crítico renovado por interpretaciones arriesgadas y contenidas en \'Mandy\' (2018), \'Pig\' (2021) y \'El hombre de los sueños\' (2023).'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Premio Óscar al mejor actor (1996):', detalle: 'reconocido por su trabajo dramático en \'Adiós a Las Vegas\' de Mike Figgis.' },
      { negrita: 'Doble nominación académica:', detalle: 'postulado nuevamente al Óscar en 2003 por interpretar a los gemelos Kaufman en \'El ladrón de orquídeas\'.' },
      { negrita: 'Versatilidad durante cuatro décadas:', detalle: 'protagonizó clásicos de culto como \'Hechizo de luna\', \'Pig\' y películas de animación como \'Spider-Man: Un nuevo universo\'.' }
    ]
  },
  '1-8:Elvis Presley': {
    lead: [
      'Elvis Aaron Presley nació en una humilde casa de Tupelo, Misisipi, y se mudó adolescente con su familia a Memphis, Tennessee, epicentro del blues del sur.',
      'Desde sus primeras sesiones en Sun Studio en julio de 1954 fusionó rhythm and blues afroamericano, country blanco y música góspel en un fenómeno juvenil sin precedentes.'
    ],
    secciones: [
      {
        intertitulo: 'Explosión del rock and roll en Sun Studio y ascenso televisivo en 1956',
        parrafos: [
          'Junto al guitarrista Scotty Moore y el contrabajista Bill Black grabó \'That\'s All Right\' en 1954 antes de firmar con RCA Records.',
          'Sencillos consecutivos como \'Heartbreak Hotel\', \'Hound Dog\' y \'Don\'t Be Cruel\' acompañaron apariciones televisivas multitudinarias que redefinieron la industria discográfica mundial.'
        ]
      },
      {
        intertitulo: 'Regreso de 1968, conciertos en Las Vegas y transmisión \'Aloha from Hawaii\'',
        parrafos: [
          'Tras cumplir servicio militar en Alemania y rodar treinta y un largometrajes comerciales, recuperó su potencia escénica en el especial televisivo de diciembre de 1968.',
          'En enero de 1973 encabezó \'Aloha from Hawaii\', primer concierto solista emitido vía satélite en directo para más de cuarenta países.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Ventas históricas de la música grabada:', detalle: 'superó cientos de millones de copias vendidas mundialmente desde sus debuts en Memphis.' },
      { negrita: 'Concierto vía satélite de 1973:', detalle: 'reunió audiencias internacionales en directo desde Honolulu a beneficio de la lucha contra el cáncer.' },
      { negrita: 'Cuádruple Salón de la Fama:', detalle: 'ingresó en los panteones del Rock and Roll, Country, Gospel y Rockabilly.' }
    ]
  },
  '1-8:Stephen Hawking': {
    lead: [
      'Stephen William Hawking nació en Oxford en el tricentenario exacto de la muerte de Galileo Galilei y se doctoró en física teórica en la Universidad de Cambridge.',
      'Diagnosticado a los veintiún años con esclerosis lateral amiotrófica, dedicó más de cinco décadas a desentrañar el origen del universo y la física cuántica de los agujeros negros.'
    ],
    secciones: [
      {
        intertitulo: 'Teoremas de singularidad con Roger Penrose y radiación de Hawking',
        parrafos: [
          'En colaboración con Roger Penrose demostró en 1970 que la relatividad general implicaba un inicio cósmico de densidad infinita compatible con el Big Bang.',
          'Cuatro años después predijo matemáticamente que los agujeros negros no son completamente oscuros, pues emiten partículas térmicas hoy llamadas radiación de Hawking.'
        ]
      },
      {
        intertitulo: 'Cátedra Lucasiana en Cambridge y éxito editorial con \'Breve historia del tiempo\'',
        parrafos: [
          'Ocupó entre 1979 y 2009 la prestigiosa Cátedra Lucasiana de Matemáticas en Cambridge, puesto histórico desempeñado siglos atrás por Isaac Newton.',
          'Publicada en 1988 con lenguaje accesible para público no especialista, \'Breve historia del tiempo\' permaneció años en listas de ventas en decenas de idiomas.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Predicción teórica en 1974:', detalle: 'integró mecánica cuántica, termodinámica y relatividad al formular la evaporación cuántica de agujeros negros.' },
      { negrita: 'Bestseller científico de 1988:', detalle: 'su libro \'Breve historia del tiempo\' superó los veinticinco millones de ejemplares impresos.' },
      { negrita: 'Reconocimientos internacionales:', detalle: 'recibió la Medalla Copley de la Royal Society y la Medalla Presidencial de la Libertad estadounidense.' }
    ]
  },
  '1-9:Jimmy Page': {
    lead: [
      'James Patrick Page nació en Heston, Middlesex, y se curtió desde adolescente como uno de los guitarristas de estudio más solicitados de la escena londinense de los sesenta.',
      'Tras pasar por The Yardbirds fundó Led Zeppelin en 1968, banda con la que redefinió los riffs eléctricos del hard rock y las técnicas de producción sonora.'
    ],
    secciones: [
      {
        intertitulo: 'Guitarrista de sesión en Londres y fundación de Led Zeppelin en 1968',
        parrafos: [
          'Grabó pistas clave para grupos como The Who, The Kinks y Donovan antes de asumir la guitarra solista en The Yardbirds junto a Jeff Beck.',
          'Convocó en 1968 a Robert Plant, John Paul Jones y John Bonham para conformar Led Zeppelin, grabando su disco debut en apenas treinta y seis horas.'
        ]
      },
      {
        intertitulo: 'Arquitectura acústica en \'Led Zeppelin IV\' y legado como productor',
        parrafos: [
          'En lugar de depender de efectos sintéticos, ubicó micrófonos a distancia en escaleras y castillos reales como Headley Grange para lograr baterías cavernosas y guitarras orquestales.',
          'Composiciones suyas como \'Whole Lotta Love\', \'Kashmir\' y \'Stairway to Heaven\' consolidaron el estándar sonoro del rock de estadio en todo el mundo.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Doble ingreso al Rock and Roll Hall of Fame:', detalle: 'incorporado como guitarrista de The Yardbirds (1992) y de Led Zeppelin (1995).' },
      { negrita: 'Producción completa de Led Zeppelin:', detalle: 'dirigió personalmente la mezcla y espacialidad acústica de todos los discos de estudio de la banda.' },
      { negrita: 'Premio Grammy por trayectoria y Kennedy Center (2012):', detalle: 'distinguido en Estados Unidos y Reino Unido por su influencia en la guitarra eléctrica.' }
    ]
  },
  '1-10:George Foreman': {
    lead: [
      'George Edward Foreman nació en Marshall, Texas, creció en Houston y encontró en el boxeo juvenil un camino disciplinado fuera de las calles.',
      'Medallista de oro olímpico con diecinueve años y dos veces campeón mundial de peso pesado, protagonizó la reconquista titular más longeva en la historia de la categoría.'
    ],
    secciones: [
      {
        intertitulo: 'Oro olímpico en México 1968 y corona invicta frente a Joe Frazier',
        parrafos: [
          'Con apenas veinticinco peleas amateurs ganó la medalla de oro en los Juegos Olímpicos de 1968 antes de debutar como profesional con pegada demoledora.',
          'En enero de 1973 derribó seis veces al campeón invicto Joe Frazier en dos asaltos en Kingston, defendiendo el cinturón hasta el histórico combate contra Muhammad Ali.'
        ]
      },
      {
        intertitulo: 'Regreso imposible en 1994 a los cuarenta y cinco años y éxito empresarial',
        parrafos: [
          'Retirado durante diez años entre 1977 y 1987 como pastor cristiano en Texas, retornó al cuadrilátero a los treinta y ocho años desafiando pronósticos médicos y deportivos.',
          'En noviembre de 1994 noqueó a Michael Moorer en Las Vegas para proclamarse campeón mundial con cuarenta y cinco años, además de comercializar más de cien millones de parrillas eléctricas.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Campeón olímpico de 1968:', detalle: 'conquistó el oro en peso pesado en Ciudad de México con menos de dos años de práctica.' },
      { negrita: 'Doble reinado mundial pesado:', detalle: 'obtuvo el título absoluto en 1973 ante Frazier y en 1994 ante Michael Moorer.' },
      { negrita: 'Salón de la Fama del Boxeo Internacional:', detalle: 'ingresó en Canastota en 2003 tras sumar setenta y seis victorias y sesenta y ocho nocauts.' }
    ]
  },
  '1-11:Alexander Hamilton': {
    lead: [
      'Alexander Hamilton nació en Charlestown, isla caribeña de Nieves, y emigró adolescente a Nueva York tras destacar por la brillantez de una carta publicada sobre un huracán.',
      'Primer secretario del Tesoro de Estados Unidos, diseñó el sistema financiero federal, la moneda común y la Guardia Costera estadounidense durante el gobierno de George Washington.'
    ],
    secciones: [
      {
        intertitulo: 'Estratega revolucionario junto a Washington y autor de \'El Federalista\'',
        parrafos: [
          'Sirvió cuatro años como edecán y redactor estratégico de George Washington en la Guerra de Independencia y lideró el asalto decisivo del reducto número diez en Yorktown.',
          'En 1787 y 1788 redactó cincuenta y un artículos de \'El Federalista\', defensa clásica del derecho constitucional republicano para lograr la ratificación de la Constitución.'
        ]
      },
      {
        intertitulo: 'Sistema financiero nacional y legado cultural en el siglo XXI',
        parrafos: [
          'Asumiendo el Tesoro en 1789, unificó las deudas estatales de guerra, fundó el Primer Banco de Estados Unidos y promovió el desarrollo manufacturero frente al modelo puramente agrario.',
          'Falleció en julio de 1804 tras un duelo con el vicepresidente Aaron Burr y su biografía inspiró en 2015 el musical \'Hamilton\' de Lin-Manuel Miranda.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Autor principal de \'El Federalista\' (1788):', detalle: 'escribió la mayoría de los ochenta y cinco ensayos fundacionales de teoría constitucional.' },
      { negrita: 'Arquitecto del Tesoro estadounidense:', detalle: 'creó en 1791 la estructura crediticia, el banco central inicial y el Servicio de Guardacostas.' },
      { negrita: 'Presencia en la moneda estadounidense:', detalle: 'su retrato figura en el billete de diez dólares desde la reorganización monetaria de 1928.' }
    ]
  },
  '1-12:Jeff Bezos': {
    lead: [
      'Jeffrey Preston Jorgensen, conocido como Jeff Bezos, nació en Albuquerque, Nuevo México, y se graduó con honores en ingeniería eléctrica y ciencias de la computación en Princeton.',
      'En julio de 1994 dejó su puesto directivo en Wall Street para fundar Amazon en un garaje de Bellevue, Washington, transformando el comercio electrónico y la nube global.'
    ],
    secciones: [
      {
        intertitulo: 'De librería electrónica en Washington a plataforma de nube AWS',
        parrafos: [
          'Inició Amazon vendiendo libros en los cincuenta estados estadounidenses y cuarenta y cinco países en sus primeras semanas de 1995 mediante envíos directos desde distribuidoras.',
          'Durante la década de 2000 amplió el negocio hacia comercio multiproducto, lectores digitales Kindle y Amazon Web Services, infraestructura informática dominante de internet.'
        ]
      },
      {
        intertitulo: 'Fundación espacial Blue Origin y adquisición de \'The Washington Post\'',
        parrafos: [
          'Creó en el año 2000 la empresa aeroespacial Blue Origin enfocada en cohetes reutilizables de despegue vertical como el vehículo suborbital New Shepard.',
          'En 2013 adquirió personalmente el diario \'The Washington Post\', impulsando su transición digital, y lanzó posteriormente el fondo filantrópico Bezos Earth Fund.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Fundación de Amazon (1994):', detalle: 'llevó la compañía desde un garaje en Seattle a convertirse en líder global de comercio y nube.' },
      { negrita: 'Lanzamiento de Kindle y AWS (2006–2007):', detalle: 'impulsó la lectura electrónica masiva y la infraestructura informática bajo demanda.' },
      { negrita: 'Vuelo suborbital de Blue Origin (2021):', detalle: 'viajó al borde del espacio a bordo de la nave reutilizable New Shepard.' }
    ]
  },
  '1-13:Liam Hemsworth': {
    lead: [
      'Liam Hemsworth nació en Melbourne, Australia, en una familia de actores junto a sus hermanos mayores Luke y Chris Hemsworth.',
      'Tras darse a conocer en la televisión australiana, alcanzó proyección mundial en la franquicia juvenil \'Los juegos del hambre\' y producciones cinematográficas internacionales.'
    ],
    secciones: [
      {
        intertitulo: 'Inicios en la ficción australiana y salto con \'La última canción\'',
        parrafos: [
          'Comenzó en series televisivas de Melbourne como \'Neighbours\' y \'The Elephant Princess\' antes de trasladarse a Estados Unidos en busca de audiciones cinematográficas.',
          'En 2010 protagonizó junto a Miley Cyrus el drama romántico \'La última canción\', basado en la novela de Nicholas Sparks, ganando reconocimiento juvenil inmediato.'
        ]
      },
      {
        intertitulo: 'Consagración en \'Los juegos del hambre\' y relevo épico en \'The Witcher\'',
        parrafos: [
          'Entre 2012 y 2015 encarnó a Gale Hawthorne en las cuatro películas de \'Los juegos del hambre\' junto a Jennifer Lawrence y Josh Hutcherson.',
          'Posteriormente participó en \'La modista\' (2015) junto a Kate Winslet, \'Día de la Independencia: Contraataque\' y asumió el rol de Geralt de Rivia en \'The Witcher\'.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Fenómeno mundial juvenil (2012–2015):', detalle: 'coprotagonizó las cuatro entregas de \'Los juegos del hambre\' con recaudación global superior a tres mil millones.' },
      { negrita: 'Cine australiano de autor:', detalle: 'compartió escena con Kate Winslet y Hugo Weaving en la multipremiada película \'La modista\' (2015).' },
      { negrita: 'Protagonista en fantasía televisiva:', detalle: 'elegido por Netflix para liderar las temporadas finales de la serie épica \'The Witcher\'.' }
    ]
  },
  '1-14:Jason Bateman': {
    lead: [
      'Jason Kent Bateman nació en Rye, Nueva York, y empezó a trabajar como actor infantil en la serie histórica \'La familia Ingalls\' a principios de los ochenta.',
      'Resurgió en la edad adulta como maestro de la comedia seca en \'Arrested Development\' y como director y actor dramático galardonado por \'Ozark\'.'
    ],
    secciones: [
      {
        intertitulo: 'Infancia televisiva y resurgimiento con el Globo de Oro de \'Arrested Development\'',
        parrafos: [
          'Tras encabezar comedias adolescentes en televisión durante los años ochenta, atravesó una década compleja hasta protagonizar \'Arrested Development\' entre 2003 y 2006.',
          'Su papel como el sensato Michael Bluth en medio de una familia disfuncional le otorgó el Globo de Oro en 2005 y renovó su presencia en el cine.'
        ]
      },
      {
        intertitulo: 'Salto a la dirección y premio Emmy por el drama \'Ozark\'',
        parrafos: [
          'Alternó comedias populares como \'Juno\', \'Quiero matar a mi jefe\' y \'Noche de juegos\' con actuaciones de voz como Nick Wilde en \'Zootopia\'.',
          'Desde 2017 protagonizó, produjo y dirigió capítulos clave de la serie dramática \'Ozark\', ganando el premio Primetime Emmy a mejor dirección en 2019.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Globo de Oro en comedia (2005):', detalle: 'premiado como mejor actor de serie cómica por su papel central en \'Arrested Development\'.' },
      { negrita: 'Premio Emmy de dirección (2019):', detalle: 'galardonado por dirigir el episodio inicial de la segunda temporada de \'Ozark\'.' },
      { negrita: 'Éxito en animación y suspense:', detalle: 'protagonizó \'El regalo\', \'El visitante\' de HBO y dio voz al zorro protagonista de \'Zootopia\'.' }
    ]
  },
  '1-15:Molière': {
    lead: [
      'Jean-Baptiste Poquelin, bautizado el 15 de enero de 1622 en París y universalmente célebre como Molière, fue dramaturgo, actor y director teatral del Grand Siècle francés.',
      'Mediante farsas ágiles y comedias de caracteres desnudó la hipocresía religiosa, la vanidad social y la pedantería médica de su tiempo con agudeza vigente.'
    ],
    secciones: [
      {
        intertitulo: 'De las giras por provincias a protegido teatral del rey Luis XIV',
        parrafos: [
          'Hijo de un tapicero real, renunció a heredar el cargo paterno en 1643 para fundar el Illustre Théâtre y recorrió trece años provincias francesas aprendiendo el oficio escénico.',
          'Al volver a París en 1658 conquistó al joven rey Luis XIV y estrenó \'Las preciosas ridículas\' (1659), inaugurando su etapa de triunfos palaciegos.'
        ]
      },
      {
        intertitulo: 'Obras maestras críticas: \'Tartufo\', \'El misántropo\' y \'El avaro\'',
        parrafos: [
          'Su comedia \'Tartufo\' (1664) enfrentó cinco años de censura eclesiástica antes de representarse sin cortes gracias al respaldo directo de la corona francesa.',
          'Murió en febrero de 1673 horas después de actuar en el estreno de \'El enfermo imaginario\', y su compañía dio origen a la histórica Comédie-Française.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Estreno de \'Las preciosas ridículas\' (1659):', detalle: 'consagró en París la sátira de costumbres en lengua viva y ritmo ágil.' },
      { negrita: 'Canon clásico universal (1664–1668):', detalle: 'escribió \'Tartufo\', \'Don Juan\', \'El misántropo\' y \'El avaro\' en un lapso de cinco años.' },
      { negrita: 'Nacimiento de la Comédie-Française (1680):', detalle: 'la fusión de su compañía teatral fundó la institución dramática nacional de Francia.' }
    ]
  },
  '1-16:Lin-Manuel Miranda': {
    lead: [
      'Lin-Manuel Miranda nació en Manhattan en el seno de una familia puertorriqueña y creció en el barrio de Washington Heights escuchando salsa, merengue y musicales de Broadway.',
      'Como compositor, dramaturgo y letrista renovó el teatro musical estadounidense al cruzar el hip hop, los ritmos latinos y la narrativa histórica en escena.'
    ],
    secciones: [
      {
        intertitulo: 'Revolución latina en Broadway con \'In the Heights\' y triunfo de \'Hamilton\'',
        parrafos: [
          'Estrenó \'In the Heights\' en Broadway en 2008, logrando cuatro premios Tony incluidos mejor musical y mejor partitura original antes de cumplir veintinueve años.',
          'Con \'Hamilton\' (2015) narró la biografía del estadista Alexander Hamilton mediante rap y R&B, ganando once premios Tony y el Premio Pulitzer de Teatro.'
        ]
      },
      {
        intertitulo: 'Bandas sonoras de Disney en \'Moana\' y fenómeno musical de \'Encanto\'',
        parrafos: [
          'Escribió las canciones de la película animada \'Moana\' (2016) y cinco años después compuso la música completa de \'Encanto\', inspirada en Colombia.',
          'Su canción \'No se habla de Bruno\' alcanzó el primer puesto en la lista Billboard estadounidense, algo inédito para Disney desde 1993.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Pulitzer y once premios Tony (2016):', detalle: 'consagración histórica con \'Hamilton\', además de beca MacArthur «Genius Grant» en 2015.' },
      { negrita: 'Éxito cinematográfico con Disney:', detalle: 'nominado al premio Óscar por \'How Far I\'ll Go\' (\'Moana\') y \'Dos Oruguitas\' (\'Encanto\').' },
      { negrita: 'Debut como director de cine (2021):', detalle: 'dirigió la adaptación musical biográfica \'Tick, Tick... Boom!\' protagonizada por Andrew Garfield.' }
    ]
  },
  '1-17:Michelle Obama': {
    lead: [
      'Michelle LaVaughn Robinson nació en Chicago, se graduó en sociología en Princeton y obtuvo su doctorado en Derecho en la Universidad de Harvard.',
      'Entre 2009 y 2017 se desempeñó como primera dama de Estados Unidos, impulsando agendas públicas de nutrición infantil, salud escolar y acceso femenino a la educación.'
    ],
    secciones: [
      {
        intertitulo: 'Trayectoria jurídica en Chicago y liderazgo social desde la Casa Blanca',
        parrafos: [
          'Antes de llegar a Washington trabajó en el bufete Sidley Austin, en la alcaldía de Chicago, en la organización juvenil Public Allies y en hospitales de la Universidad de Chicago.',
          'Desde la Casa Blanca lanzó en 2010 la campaña federal \'Let\'s Move!\', reformando menús escolares y ampliando huertos educativos para combatir el sedentarismo infantil.'
        ]
      },
      {
        intertitulo: 'Iniciativa global educativa y éxito editorial de \'Mi historia\'',
        parrafos: [
          'En 2015 impulsó \'Let Girls Learn\' para sostener la escolarización secundaria de millones de adolescentes en países en desarrollo mediante cooperación internacional.',
          'Publicado en 2018, su libro autobiográfico \'Mi historia\' (\'Becoming\') superó los diecisiete millones de copias vendidas y su versión en audiolibro ganó un premio Grammy.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Campaña \'Let\'s Move!\' (2010):', detalle: 'promovió la Ley de Niños Saludables y Sin Hambre aprobada por el Congreso estadounidense.' },
      { negrita: 'Fenómeno editorial de 2018:', detalle: 'sus memorias \'Mi historia\' se tradujeron a más de cincuenta idiomas en todo el mundo.' },
      { negrita: 'Dos premios Grammy hablados:', detalle: 'galardonada en 2020 y 2024 por los audiolibros narrados de \'Becoming\' y \'Con luz propia\'.' }
    ]
  },
  '1-17:Jim Carrey': {
    lead: [
      'James Eugene Carrey nació en Newmarket, Ontario, Canadá, y empezó a imitar personajes en clubes de comedia de Toronto antes de cumplir dieciocho años.',
      'Dueño de una expresividad corporal única, dominó la taquilla mundial de 1994 antes de demostrar profundidad dramática en cintas emblemáticas de autor.'
    ],
    secciones: [
      {
        intertitulo: 'Triple éxito histórico en 1994 con \'Ace Ventura\', \'La máscara\' y \'Tonto y retonto\'',
        parrafos: [
          'Tras destacar en el programa televisivo \'In Living Color\', estrenó en un solo año tres comedias consecutivas que encabezaron las recaudaciones mundiales.',
          'Ese impulso lo llevó a encarnar personajes icónicos de humor físico como el Acertijo en \'Batman eternamente\' y el protagonista verde de \'El Grinch\' (2000).'
        ]
      },
      {
        intertitulo: 'Giro dramático y dos Globos de Oro por \'El show de Truman\' y \'El lunático\'',
        parrafos: [
          'En \'El show de Truman\' (1998) de Peter Weir interpretó a un hombre cuya vida entera es televisada sin saberlo, ganando su primer Globo de Oro.',
          'Repitió el galardón en 2000 encarnando al comediante Andy Kaufman en \'El lunático\' y protagonizó en 2004 \'Eterno resplandor de una mente sin recuerdos\'.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Año récord de 1994:', detalle: 'primer actor en encabezar la taquilla estadounidense con tres éxitos estrenados en doce meses.' },
      { negrita: 'Dos Globos de Oro consecutivos (1999–2000):', detalle: 'premiado como mejor actor por \'El show de Truman\' y \'El lunático\'.' },
      { negrita: 'Clásico romántico de ciencia ficción:', detalle: 'protagonizó junto a Kate Winslet \'Eterno resplandor de una mente sin recuerdos\' (2004).' }
    ]
  },
  '1-18:Kevin Costner': {
    lead: [
      'Kevin Michael Costner nació en Lynwood, California, estudió negocios en Fullerton y apostó por el cine tras encontrarse fortuitamente con Richard Burton en un vuelo.',
      'Consolidado entre fines de los ochenta y principios de los noventa, brilló tanto frente a cámara como dirigiendo y produciendo wésterns modernos de aliento épico.'
    ],
    secciones: [
      {
        intertitulo: 'Clásicos de suspenso y béisbol antes de dirigir \'Danza con lobos\'',
        parrafos: [
          'Alcanzó estrellato inmediato en 1987 como Eliot Ness en \'Los intocables\' de Brian De Palma y en \'Sin salida\', seguido de \'La bella y el campeón\' y \'Campo de sueños\'.',
          'En 1990 debutó como director y productor con \'Danza con lobos\', superando recaudaciones históricas y cosechando siete premios Óscar incluidos película y dirección.'
        ]
      },
      {
        intertitulo: 'Trayectoria en dramas históricos y renacimiento televisivo con \'Yellowstone\'',
        parrafos: [
          'Protagonizó \'JFK\' (1991) de Oliver Stone, \'El guardaespaldas\' (1992) junto a Whitney Houston y \'Un mundo perfecto\' dirigido por Clint Eastwood.',
          'Desde 2018 lideró durante cinco temporadas la serie \'Yellowstone\' como el patriarca John Dutton, obteniendo un Globo de Oro al mejor actor dramático.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Dos premios Óscar en 1991:', detalle: 'ganó como director y productor de \'Danza con lobos\', además de tres nominaciones personales.' },
      { negrita: 'Éxito de \'El guardaespaldas\' (1992):', detalle: 'impulsó junto a Whitney Houston una de las bandas sonoras más vendidas de la historia.' },
      { negrita: 'Emmy y Globo de Oro televisivo:', detalle: 'galardonado por la miniserie \'Hatfields & McCoys\' (2012) y por la serie \'Yellowstone\' (2023).' }
    ]
  },
  '1-19:Dolly Parton': {
    lead: [
      'Dolly Rebecca Parton nació en las montañas Great Smoky de Tennessee en una familia de doce hermanos y comenzó a componer canciones antes de cumplir diez años.',
      'Con más de tres mil piezas registradas, figura entre las compositoras más prolíficas de la música estadounidense y lidera campañas filantrópicas de lectura infantil.'
    ],
    secciones: [
      {
        intertitulo: 'De los duetos country en Nashville a compositora universal de \'Jolene\'',
        parrafos: [
          'Irrumpió en televisión junto a Porter Wagoner en 1967 antes de lanzar su carrera solista con himnos propios como \'Coat of Many Colors\' (1971).',
          'Compuso en la misma jornada de 1973 \'Jolene\' e \'I Will Always Love You\', canción que alcanzó nueva cima mundial veinte años después en la voz de Whitney Houston.'
        ]
      },
      {
        intertitulo: 'Cine en \'Cómo eliminar a su jefe\', premios Grammy e \'Imagination Library\'',
        parrafos: [
          'Sumó diez premios Grammy competitivos y dos candidaturas al Óscar por los temas originales de \'Cómo eliminar a su jefe\' (1980) y \'Transamérica\' (2005).',
          'Creó en 1995 la biblioteca gratuita infantil Dolly Parton\'s Imagination Library, superando los doscientos millones de libros entregados y financiando investigación contra el COVID-19.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Repertorio de más de 3000 canciones:', detalle: 'veinticinco temas suyos alcanzaron el número uno en las listas country estadounidenses.' },
      { negrita: 'Salón de la Fama del Country y del Rock:', detalle: 'ingresó al Salón de la Fama del Country en 1999 y al del Rock and Roll en 2022.' },
      { negrita: 'Más de 200 millones de libros donados:', detalle: 'su programa Imagination Library envía mensualmente libros gratuitos a niños menores de cinco años.' }
    ]
  },
  '1-20:David Lynch': {
    lead: [
      'David Keith Lynch nació en Missoula, Montana, estudió pintura en la Academia de Bellas Artes de Pensilvania y dio el salto al cine experimental con \'Cabeza borradora\' (1977).',
      'Considerado uno de los cineastas más influyentes de su época, exploró las tensiones ocultas bajo la superficie idílica de las ciudades estadounidenses hasta su muerte en 2025.'
    ],
    secciones: [
      {
        intertitulo: 'Surrealismo cinematográfico de \'El hombre elefante\' a \'Terciopelo azul\'',
        parrafos: [
          'Obtuvo ocho nominaciones al Óscar con su segundo filme, \'El hombre elefante\' (1980), retrato conmovedor del Londres victoriano fotografiado en blanco y negro.',
          'Con \'Terciopelo azul\' (1986) y \'Corazón salvaje\' (1990) —ganadora de la Palma de Oro en Cannes— consolidó una poética personal de misterio sonoro y pesadilla suburbana.'
        ]
      },
      {
        intertitulo: 'Fenómeno televisivo de \'Twin Peaks\' y maestría en \'Mulholland Drive\'',
        parrafos: [
          'En 1990 cocreó junto a Mark Frost la serie \'Twin Peaks\', transformando para siempre las posibilidades artísticas de la ficción seriada en televisión.',
          'Dirigió en 2001 \'Mulholland Drive\', elegida por críticos internacionales como la mejor película del siglo XXI hasta entonces, antes de recibir un Óscar honorífico en 2019.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Palma de Oro en Cannes (1990):', detalle: 'premiado por \'Corazón salvaje\' y galardonado en 2001 como mejor director por \'Mulholland Drive\'.' },
      { negrita: 'Revolución televisiva con \'Twin Peaks\':', detalle: 'impulsó el relato serializado de autor y volvió en 2017 con una celebrada tercera temporada.' },
      { negrita: 'Premio Óscar honorífico (2019):', detalle: 'la Academia reconoció sus cuatro nominaciones previas y su obra visual multidisciplinaria.' }
    ]
  },
  '1-21:Plácido Domingo': {
    lead: [
      'José Plácido Domingo Embil nació en Madrid en el seno de una familia dedicada a la zarzuela y se mudó con ocho años a Ciudad de México.',
      'A lo largo de seis décadas en escenarios líricos superó ciento cincuenta roles operísticos distintos en seis idiomas, además de dirigir orquestas sinfónicas y teatros.'
    ],
    secciones: [
      {
        intertitulo: 'Repertorio operístico monumental y concierto de Los Tres Tenores en Roma',
        parrafos: [
          'Debutó como protagonista lírico en Monterrey en 1961 y conquistó los escenarios de la Ópera Metropolitana de Nueva York, La Scala de Milán, Viena y Covent Garden.',
          'Junto a Luciano Pavarotti y José Carreras cantó en las Termas de Caracalla el 7 de julio de 1990, iniciando el fenómeno discográfico mundial de Los Tres Tenores.'
        ]
      },
      {
        intertitulo: 'Transición al repertorio de barítono, dirección y certamen Operalia',
        parrafos: [
          'Desde 2009 sumó papeles verdianos de barítono como \'Simon Boccanegra\', \'Nabucco\' y \'Macbeth\', prolongando su actividad internacional más allá de los setenta y cinco años.',
          'Fundó en 1993 el concurso anual Operalia en apoyo de jóvenes cantantes líricos y dirigió producciones en la Ópera Nacional de Washington y la Ópera de Los Ángeles.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Más de 150 papeles en escena:', detalle: 'marcó un récord de amplitud estilística desde el repertorio italiano y francés hasta Wagner.' },
      { negrita: 'Doce premios Grammy y Latin Grammy:', detalle: 'reconocido tanto por grabaciones operísticas como por álbumes de música latina y zarzuela.' },
      { negrita: 'Creación del certamen Operalia (1993):', detalle: 'impulsó las carreras tempranas de figuras como Joyce DiDonato, Rolando Villazón y Sonya Yoncheva.' }
    ]
  },
  '1-22:Diane Lane': {
    lead: [
      'Diane Colleen Lane nació en Nueva York en el seno de una familia vinculada al teatro experimental y subió por primera vez a un escenario de La MaMa a los seis años.',
      'Debutó en cine a los catorce años junto a Laurence Olivier en \'Un pequeño romance\' (1979) y mantuvo una presencia ininterrumpida de cinco décadas en cine y televisión.'
    ],
    secciones: [
      {
        intertitulo: 'De los clásicos juveniles de Coppola a la madurez dramática en \'Infiel\'',
        parrafos: [
          'En 1983 trabajó bajo dirección de Francis Ford Coppola en dos adaptaciones de S. E. Hinton, \'Los marginados\' y \'La ley de la calle\', además de protagonizar \'Calles de fuego\'.',
          'Por su papel de Connie Sumner en \'Infiel\' (2002) de Adrian Lyne fue distinguida por críticos estadounidenses y nominada al Premio Óscar y al Globo de Oro.'
        ]
      },
      {
        intertitulo: 'Éxito de \'Bajo el sol de Toscana\' y nominaciones al Emmy',
        parrafos: [
          'Encabezó en 2003 \'Bajo el sol de Toscana\', comedia dramática convertida en referente afectivo sobre reinicios personales en la edad adulta.',
          'Actuó como Martha Kent en la franquicia de DC Comics, dio voz a la madre de Riley en \'Intensa-Mente\' y recibió nominaciones al Emmy por \'Paloma solitaria\' y \'Cinema Verite\'.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Portada de la revista \'Time\' (1979):', detalle: 'proclamada a los catorce años como joven promesa tras \'Un pequeño romance\'.' },
      { negrita: 'Candidatura al Óscar (2003):', detalle: 'reconocida por la crítica de Nueva York y Estados Unidos por \'Infiel\'.' },
      { negrita: 'Tres nominaciones al Primetime Emmy:', detalle: 'destacada en producciones televisivas como \'Paloma solitaria\', \'Cinema Verite\' y \'Feud: Capote vs. The Swans\'.' }
    ]
  },
  '1-23:Mariska Hargitay': {
    lead: [
      'Mariska Magdolna Hargitay nació en Santa Mónica, California, hija del atleta húngaro Mickey Hargitay y de la actriz Jayne Mansfield.',
      'Desde 1999 encarna a la detective y capitana Olivia Benson en \'Law & Order: Special Victims Unit\', batiendo marcas históricas de longevidad protagónica en televisión.'
    ],
    secciones: [
      {
        intertitulo: 'Consagración histórica como Olivia Benson con Emmy y Globo de Oro',
        parrafos: [
          'Formada en teatro en UCLA y tras papeles secundarios en series como \'ER\', asumió el liderazgo policial de la franquicia creada por Dick Wolf en septiembre de 1999.',
          'Por este rol ganó el Globo de Oro en 2005 y el Primetime Emmy a mejor actriz dramática en 2006, sumando ocho nominaciones consecutivas al galardón.'
        ]
      },
      {
        intertitulo: 'Labor social al frente de Joyful Heart Foundation contra la violencia',
        parrafos: [
          'Conmovida por las miles de cartas enviadas por televidentes reales, fundó en 2004 la organización sin fines de lucro Joyful Heart Foundation.',
          'Mediante esa institución impulsó reformas legislativas en múltiples estados estadounidenses para procesar miles de pruebas forenses pendientes y financiar atención psicológica a sobrevivientes.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Emmy y Globo de Oro (2005–2006):', detalle: 'única actriz de la franquicia \'Law & Order\' premiada con el Emmy protagónico.' },
      { negrita: 'Veintiséis temporadas al frente:', detalle: 'su personaje Olivia Benson ostenta el récord de permanencia en una serie dramática estadounidense de horario central.' },
      { negrita: 'Activismo con Joyful Heart Foundation:', detalle: 'promovió leyes de reforma forense en más de treinta estados norteamericanos.' }
    ]
  },
  '1-24:Neil Diamond': {
    lead: [
      'Neil Leslie Diamond nació en Brooklyn, Nueva York, recibió su primera guitarra a los dieciséis años y empezó escribiendo éxitos para otros artistas en el legendario edificio Brill.',
      'Con más de ciento treinta millones de álbumes vendidos, figura entre los cantautores estadounidenses con mayor número de sencillos populares en seis décadas.'
    ],
    secciones: [
      {
        intertitulo: 'Composiciones tempranas en el Brill Building y explosión de \'Sweet Caroline\'',
        parrafos: [
          'Antes de consolidarse como intérprete, escribió \'I\'m a Believer\' para The Monkees en 1966, sencillo que lideró listas mundiales durante siete semanas.',
          'Grabó éxitos propios como \'Sweet Caroline\' (1969), \'Cracklin\' Rosie\', \'Song Sung Blue\' y \'Forever in Blue Jeans\', convirtiéndose en himnos infaltables en estadios deportivos.'
        ]
      },
      {
        intertitulo: 'Éxitos en vivo con \'Hot August Night\' y Salón de la Fama del Rock',
        parrafos: [
          'Su disco doble grabado en directo en Los Ángeles en 1972, \'Hot August Night\', permaneció años entre los álbumes más escuchados en Australia, Europa y América.',
          'Ingresó al Salón de la Fama de Compositores (1984), al del Rock and Roll (2011) y recibió el Grammy honorífico a la trayectoria en 2018.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Más de 130 millones de discos vendidos:', detalle: 'colocó diez sencillos en el número uno de la lista Adult Contemporary estadounidense.' },
      { negrita: 'Salón de la Fama del Rock (2011):', detalle: 'distinguido en Nueva York y premiado luego con el Kennedy Center Honor en 2011.' },
      { negrita: 'Musical biográfico en Broadway (2022):', detalle: '\'A Beautiful Noise\' llevó su catálogo musical y vida creativa a los escenarios neoyorquinos.' }
    ]
  },
  '1-25:Alicia Keys': {
    lead: [
      'Alicia Augello Cook, conocida profesionalmente como Alicia Keys, nació en Hell\'s Kitchen, Manhattan, y comenzó a estudiar piano clásico desde los siete años de edad.',
      'Formada en la Professional Performing Arts School con conocimientos de Chopin y jazz, debutó en 2001 integrando piano acústico, R&B y soul contemporáneo.'
    ],
    secciones: [
      {
        intertitulo: 'Debut histórico con \'Songs in A Minor\' y cinco premios Grammy en 2002',
        parrafos: [
          'Lanzó \'Songs in A Minor\' en junio de 2001 impulsado por el sencillo \'Fallin\'\', vendiendo más de doce millones de copias en todo el mundo.',
          'En febrero de 2002 obtuvo cinco premios Grammy en una sola ceremonia, incluidos Mejor Artista Nuevo y Canción del Año, marcando la pauta de la década.'
        ]
      },
      {
        intertitulo: 'Diecisiete gramófonos dorados, \'Girl on Fire\' y compromiso humanitario',
        parrafos: [
          'Encadenó álbumes multiplatino como \'The Diary of Alicia Keys\' (\'If I Ain\'t Got You\'), \'As I Am\' (\'No One\'), \'Girl on Fire\' y el dúo \'Empire State of Mind\' con Jay-Z.',
          'Cofundó en 2003 la organización Keep a Child Alive para brindar acceso médico en África e India y creó el musical semiautobiográfico \'Hell\'s Kitchen\' (2024).'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Diecisiete premios Grammy acumulados:', detalle: 'incluido el álbum de R&B contemporáneo, canciones del año y colaboraciones memorables.' },
      { negrita: 'Debut de 2001:', detalle: '\'Songs in A Minor\' ganó cinco Grammy en una sola gala, igualando la marca femenina vigente.' },
      { negrita: 'Producción teatral \'Hell\'s Kitchen\' (2024):', detalle: 'llevó su historia juvenil neoyorquina a Broadway con trece nominaciones al Tony.' }
    ]
  },
  '1-26:José Mourinho': {
    lead: [
      'José Mário dos Santos Mourinho Félix nació en Setúbal, Portugal, hijo del guardameta e entrenador Félix Mourinho, y estudió ciencias del deporte en Lisboa.',
      'Tras ejercer como asistente técnico e intérprete de Bobby Robson y Louis van Gaal en Oporto y Barcelona, construyó uno de los palmarés más laureados del fútbol europeo.'
    ],
    secciones: [
      {
        intertitulo: 'Hazaña europea con el Porto y triplete histórico con el Inter de Milán',
        parrafos: [
          'Conquistó la Copa de la UEFA en 2003 y sorprendió al continente en 2004 alzando la Liga de Campeones al frente del FC Porto.',
          'En 2010 condujo al Inter de Milán al primer triplete de Liga, Copa y Champions League obtenido por un club italiano tras eliminar al Barcelona en semifinales.'
        ]
      },
      {
        intertitulo: 'Títulos ligueros en cuatro países y trilogía completa de trofeos UEFA',
        parrafos: [
          'Ganó campeonatos nacionales de liga en Portugal con Porto, en Inglaterra con Chelsea —cortando cincuenta años sin títulos en 2005—, en Italia con Inter y en España con el Real Madrid de los cien puntos.',
          'Tras ganar la Europa League con el Manchester United (2017) y la Conference League inaugural con la Roma (2022), completó las tres competencias europeas vigentes.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Dos Champions League (2004 y 2010):', detalle: 'campeón continental máximo tanto con el FC Porto como con el Inter de Milán.' },
      { negrita: 'Campeón en las tres copas europeas:', detalle: 'único entrenador en ganar Champions League, Europa League y Conference League.' },
      { negrita: 'Ligas en cuatro grandes campeonatos:', detalle: 'sumó coronas locales en Portugal, Inglaterra, Italia y España superando veinticinco títulos oficiales.' }
    ]
  },
  '1-27:Lewis Carroll': {
    lead: [
      'Charles Lutwidge Dodgson, célebre en la literatura universal bajo el seudónimo Lewis Carroll, nació en Daresbury, Cheshire, y enseñó matemáticas durante veintiséis años en Christ Church, Oxford.',
      'Publicada en 1865 tras improvisarla en un paseo en barca para las hermanas Liddell, \'Las aventuras de Alicia en el país de las maravillas\' transformó la literatura infantil.'
    ],
    secciones: [
      {
        intertitulo: 'Lógica matemática, fotografía victoriana y nacimiento de \'Alicia\' en Oxford',
        parrafos: [
          'Matemático académico autor de tratados sobre geometría, determinantes matriciales y sistemas electorales, destacó paralelamente como uno de los principales fotógrafos retratistas del periodo victoriano.',
          'Durante una excursión en barca por el río Támesis el 4 de julio de 1862 improvisó las peripecias de Alicia para Lorina, Edith y Alice Liddell.'
        ]
      },
      {
        intertitulo: 'Juegos verbales de \'A través del espejo\' y vigencia filosófica del absurdo',
        parrafos: [
          'En 1871 publicó \'A través del espejo\', articulada como una partida real de ajedrez e incluyendo el poema \'Jabberwocky\' y personajes como Humpty Dumpty.',
          'Sus paradojas lingüísticas, neologismos y acertijos lógicos continúan citándose en estudios de semántica, filosofía analítica, cine, ilustración y cultura popular contemporánea.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Publicación de 1865:', detalle: '\'Las aventuras de Alicia en el país de las maravillas\' abrió una nueva era libre de moralismo infantil rígido.' },
      { negrita: 'Secuela ajedrecística (1871):', detalle: 'estructuró \'A través del espejo\' mediante movimientos legales documentados sobre el tablero.' },
      { negrita: 'Pionero en lógica simbólica y fotografía:', detalle: 'aportó tratados matemáticos sobre inferencia lógica y más de tres mil negativos fotográficos conservados.' }
    ]
  },
  '1-28:Elijah Wood': {
    lead: [
      'Elijah Jordan Wood nació en Cedar Rapids, Iowa, debutó como actor infantil en \'Volver al futuro II\' (1989) y creció dentro de producciones familiares y dramas de estudio.',
      'A los dieciocho años fue elegido por Peter Jackson para encarnar a Frodo Bolsón en la trilogía neozelandesa \'El Señor de los Anillos\' (2001–2003).'
    ],
    secciones: [
      {
        intertitulo: 'Protagonismo en la Tierra Media y consagración global en \'El Señor de los Anillos\'',
        parrafos: [
          'Durante dieciséis meses de rodaje continuo en Nueva Zelanda encabezó el viaje hacia Mordor en la adaptación de las novelas épicas de J. R. R. Tolkien.',
          'Junto al elenco coral obtuvo el premio del Sindicato de Actores por \'El retorno del rey\' (2003), película que conquistó once premios Óscar.'
        ]
      },
      {
        intertitulo: 'Cine de autor independiente y fundación de la productora SpectreVision',
        parrafos: [
          'Evitó quedar encasillado en superproducciones participando en \'Eterno resplandor de una mente sin recuerdos\' (2004), \'Sin City\' y la serie cómica \'Wilfred\'.',
          'En 2010 cofundó la compañía SpectreVision para impulsar cine fantástico y de terror de autor como \'A Girl Walks Home Alone at Night\' y \'Mandy\'.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Trilogía \'El Señor de los Anillos\' (2001–2003):', detalle: 'interpretó a Frodo Bolsón en una de las sagas más premiadas y taquilleras del cine.' },
      { negrita: 'Doblaje premiado en animación:', detalle: 'dio voz al pingüino Mumble en \'Happy Feet\' (2006), ganadora del premio Óscar animado.' },
      { negrita: 'Productora SpectreVision:', detalle: 'consolidó una plataforma independiente referente para directores emergentes de género fantástico.' }
    ]
  },
  '1-29:Antón Chéjov': {
    lead: [
      'Antón Pávlovich Chéjov nació en Taganrog, a orillas del mar de Azov, estudió medicina en la Universidad de Moscú y ejerció gratuitamente la profesión entre campesinos.',
      'En apenas veinticinco años de escritura antes de morir de tuberculosis en 1904, renovó radicalmente tanto la narrativa breve como el arte dramático mundial.'
    ],
    secciones: [
      {
        intertitulo: 'Maestría del relato breve sin moraleja y el principio del «arma cargada»',
        parrafos: [
          'Comenzó publicando relatos humorísticos breves en semanarios moscovitas para sostener económicamente a su familia mientras completaba la carrera médica.',
          'Cuentos maduros como \'La dama del perrito\', \'Sala número seis\' y \'El beso\' sustituyeron los desenlaces cerrados por revelaciones psicológicas sutiles de la vida cotidiana.'
        ]
      },
      {
        intertitulo: 'Revolución escénica junto a Stanislavski en el Teatro de Arte de Moscú',
        parrafos: [
          'Tras el fracaso inicial de \'La gaviota\' en San Petersburgo en 1896, el Teatro de Arte de Moscú dirigido por Konstantín Stanislavski comprendió la fuerza de sus pausas y silencios.',
          'Con \'Tío Vania\' (1899), \'Las tres hermanas\' (1901) y \'El jardín de los cerezos\' (1904), estableció las bases de la actuación realista contemporánea.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Cuatro obras teatrales fundacionales:', detalle: 'transformó la escena occidental entre 1896 y 1904 junto al Teatro de Arte de Moscú.' },
      { negrita: 'Viaje e informe sobre Sajalín (1890):', detalle: 'cruzó Siberia para censar y documentar las duras condiciones sanitarias de la colonia penal.' },
      { negrita: 'Vocación médica constante:', detalle: 'atendió epidemias de cólera y financió escuelas rurales en Mélijovo mientras redactaba sus obras maestras.' }
    ]
  },
  '1-31:Justin Timberlake': {
    lead: [
      'Justin Randall Timberlake nació en Memphis, Tennessee, comenzó su carrera televisiva infantil en \'The Mickey Mouse Club\' y alcanzó fama mundial adolescente con la banda pop NSYNC.',
      'Desde su debut solista con \'Justified\' (2002), consolidó una trayectoria multifacética que abarca diez premios Grammy, cuatro premios Emmy y actuaciones dramáticas en cine.'
    ],
    secciones: [
      {
        intertitulo: 'Consolidación solista junto a Timbaland y Pharrell Williams',
        parrafos: [
          'Trabajando con The Neptunes publicó \'Justified\' (2002) con sencillos como \'Cry Me a River\', superando siete millones de copias y marcando su emancipación artística.',
          'En 2006 unió fuerzas con el productor Timbaland en \'FutureSex/LoveSounds\', disco electrónico y R&B con éxitos globales como \'SexyBack\', \'My Love\' y \'What Goes Around\'.'
        ]
      },
      {
        intertitulo: 'Regreso de \'The 20/20 Experience\', cine con Fincher y premios Emmy',
        parrafos: [
          'Tras una pausa dedicada al cine en títulos como \'Red social\' (2010) y \'Balada de un hombre común\' de los Coen, lanzó \'The 20/20 Experience\' en 2013.',
          'Recibió además cuatro premios Primetime Emmy por sus apariciones musicales y humorísticas en \'Saturday Night Live\' y una nominación al Óscar por \'Can\'t Stop the Feeling!\'.'
        ]
      }
    ],
    hitosClave: [
      { negrita: 'Diez premios Grammy competitivos:', detalle: 'galardonado tanto en categorías pop y dance como en grabaciones R&B y videos musicales.' },
      { negrita: 'Fenómeno pop de \'FutureSex/LoveSounds\' (2006):', detalle: 'colocó múltiples sencillos consecutivos en el primer puesto del Billboard Hot 100.' },
      { negrita: 'Papel en \'Red social\' (2010):', detalle: 'encarnó al emprendedor Sean Parker en el celebrado drama dirigido por David Fincher.' }
    ]
  }
};
