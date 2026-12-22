export const PARES_CONTEXTUALES: Record<string, { texto: string; enlaces: { href: string; label: string }[] }> = {
  'feliz-cumpleanos-abuelo': {
    texto: '¿Buscás saludos para ambos abuelos?',
    enlaces: [
      { href: '/feliz-cumpleanos-abuela/', label: 'Frases para mi abuela' },
      { href: '/feliz-cumpleanos-abuelito/', label: 'Feliz cumpleaños abuelito' }
    ]
  },
  'feliz-cumpleanos-abuela': {
    texto: '¿Buscás saludos para ambos abuelos?',
    enlaces: [
      { href: '/feliz-cumpleanos-abuelo/', label: 'Frases para mi abuelo' },
      { href: '/feliz-cumpleanos-abuelita-cartas-hermosas/', label: 'Cartas para abuelita' }
    ]
  },
  'feliz-cumpleanos-papa': {
    texto: 'Más formatos para saludar a papá:',
    enlaces: [
      { href: '/cumpleanos-para-un-papa/', label: 'Cumpleaños para un papá' },
      { href: '/cartas-para-mi-papa-que-lo-haga-llorar/', label: 'Cartas emotivas para papá' }
    ]
  },
  'feliz-cumpleanos-mama': {
    texto: 'Más formatos para saludar a mamá:',
    enlaces: [
      { href: '/cartas-para-mi-madre/', label: 'Cartas largas para mamá' },
      { href: '/poemas-para-mi-mama/', label: 'Poemas para mi mamá' }
    ]
  },
  'feliz-cumpleanos-primo': {
    texto: 'Explorá más opciones para tu primo:',
    enlaces: [
      { href: '/feliz-cumpleanos-primo-querido/', label: 'Feliz cumpleaños primo querido' },
      { href: '/frases-para-un-primo/', label: 'Frases breves para un primo' },
      { href: '/feliz-cumpleanos-primo-hermano/', label: 'Para primo hermano' },
      { href: '/vintage-feliz-cumpleanos-prima/', label: 'Vintage para mi prima' }
    ]
  },
  'frases-para-un-primo': {
    texto: 'Explorá más mensajes para un primo:',
    enlaces: [
      { href: '/feliz-cumpleanos-primo/', label: 'Feliz cumpleaños primo (50 mensajes)' },
      { href: '/feliz-cumpleanos-primo-querido/', label: 'Feliz cumpleaños primo querido' },
      { href: '/frases-para-un-primo-que-esta-lejos/', label: 'Para un primo lejos' }
    ]
  },
  'feliz-cumpleanos-20-anos': {
    texto: '¿Cumplís 20 años vos hoy?',
    enlaces: [
      { href: '/feliz-cumpleanos-para-mi/', label: 'Auto-felicitaciones y frases para mí' },
      { href: '/feliz-cumpleanos-a-mi-mismo-frases/', label: 'Feliz cumpleaños a mí (para publicar)' },
      { href: '/feliz-cumpleanos-para-mi-hija-de-20-anos/', label: 'Para hija de 20 años' }
    ]
  },
  'feliz-cumpleanos-para-mi': {
    texto: '¿Festejás hoy en primera persona o en otro idioma?',
    enlaces: [
      { href: '/feliz-cumpleanos-a-mi-mismo-frases/', label: 'Feliz cumpleaños a mí (para postear)' },
      { href: '/como-se-escribe-feliz-cumpleanos-en-ingles/', label: 'Happy birthday to me y significado' },
      { href: '/feliz-cumpleanos-20-anos/', label: 'Frases de 20 años' },
      { href: '/feliz-cumpleanos-30-anos/', label: 'Frases de 30 años' }
    ]
  },
  'frases-para-mi-hija-de-5-anos': {
    texto: 'Más dedicatorias para tu hija:',
    enlaces: [
      { href: '/feliz-cumpleanos-hija/', label: 'Feliz cumpleaños hija (todas las edades)' },
      { href: '/carta-para-mi-hija/', label: 'Cartas largas para mi hija' }
    ]
  },
  // Meses del año vinculados con fechas especiales del calendario
  'cumpleanos-en-enero': {
    texto: 'Categoría Enero y fechas del mes:',
    enlaces: [
      { href: '/enero/', label: 'Enero: cumpleaños del 1 al 31' },
      { href: '/frases-comienzo-de-ano-nuevo/', label: 'Comienzo de Año Nuevo (enero)' },
      { href: '/feliz-ano-nuevo-familia/', label: 'Feliz Año Nuevo en familia' },
      { href: '/feliz-dia-de-reyes/', label: 'Feliz Día de Reyes (6 de enero)' },
      { href: '/guias/fin-de-ano-y-comienzo-de-ano-nuevo-frases-balance-y-brindis-reales/', label: 'Guía de balance y comienzo de enero' }
    ]
  },
  'cumpleanos-en-febrero': {
    texto: 'Fechas especiales de Febrero:',
    enlaces: [
      { href: '/feliz-san-valentin/', label: 'Feliz San Valentín (14 de febrero)' },
      { href: '/feliz-cumpleanos-mi-amor/', label: 'Cumpleaños para mi amor' }
    ]
  },
  'cumpleanos-en-marzo': {
    texto: 'Fechas especiales de Marzo:',
    enlaces: [
      { href: '/feliz-dia-de-la-mujer/', label: 'Día de la Mujer (8 de marzo)' },
      { href: '/felices-pascuas/', label: 'Felices Pascuas' }
    ]
  },
  'cumpleanos-en-abril': {
    texto: 'Celebraciones de Abril:',
    enlaces: [
      { href: '/felices-pascuas/', label: 'Felices Pascuas en familia' },
      { href: '/feliz-dia-de-la-familia/', label: 'Día de la Familia' }
    ]
  },
  'cumpleanos-en-mayo': {
    texto: 'Fechas destacadas de Mayo:',
    enlaces: [
      { href: '/feliz-dia-del-trabajador/', label: 'Día del Trabajador (1.° de mayo)' },
      { href: '/feliz-dia-de-la-madre/', label: 'Feliz Día de la Madre' }
    ]
  },
  'cumpleanos-en-junio': {
    texto: 'Celebraciones especiales de Junio:',
    enlaces: [
      { href: '/feliz-dia-del-padre/', label: 'Feliz Día del Padre' },
      { href: '/feliz-dia-de-la-familia/', label: 'Día de la Familia' }
    ]
  },
  'cumpleanos-en-julio': {
    texto: 'Fechas especiales de Julio:',
    enlaces: [
      { href: '/feliz-dia-del-amigo/', label: 'Feliz Día del Amigo (20 de julio)' },
      { href: '/feliz-dia-de-los-abuelos/', label: 'Día de los Abuelos (26 de julio)' }
    ]
  },
  'cumpleanos-en-agosto': {
    texto: 'Celebraciones de Agosto:',
    enlaces: [
      { href: '/feliz-dia-del-nino/', label: 'Feliz Día del Niño / de las Infancias' },
      { href: '/feliz-dia-de-los-abuelos/', label: 'Día de los Abuelos' }
    ]
  },
  'cumpleanos-en-septiembre': {
    texto: 'Fechas especiales de Septiembre:',
    enlaces: [
      { href: '/feliz-primavera-mensajes/', label: 'Feliz Primavera (21 de septiembre)' },
      { href: '/feliz-dia-del-maestro/', label: 'Feliz Día del Maestro (11 de septiembre)' }
    ]
  },
  'cumpleanos-en-octubre': {
    texto: 'Celebraciones de Octubre:',
    enlaces: [
      { href: '/feliz-dia-de-la-madre/', label: 'Feliz Día de la Madre' },
      { href: '/feliz-halloween-mensajes/', label: 'Mensajes de Halloween' }
    ]
  },
  'cumpleanos-en-noviembre': {
    texto: 'Fechas especiales de Noviembre y fin de año:',
    enlaces: [
      { href: '/feliz-dia-de-la-familia/', label: 'Día de la Familia' },
      { href: '/feliz-nochebuena/', label: 'Preparar saludos de Nochebuena' }
    ]
  },
  'cumpleanos-en-diciembre': {
    texto: 'Categoría Diciembre y fechas del mes:',
    enlaces: [
      { href: '/diciembre/', label: 'Diciembre: cumpleaños del 1 al 31' },
      { href: '/feliz-dia-de-la-virgen/', label: 'Día de la Virgen (8 de dic.)' },
      { href: '/frases-para-el-arbolito-de-navidad/', label: 'Arbolito de Navidad (8 de dic.)' },
      { href: '/feliz-nochebuena/', label: 'Feliz Nochebuena (24 de dic.)' },
      { href: '/mensajes-de-feliz-navidad/', label: 'Mensajes de feliz Navidad' },
      { href: '/frases-de-fin-de-ano/', label: 'Frases de fin de año (31 de dic.)' }
    ]
  },
  // Fechas especiales del año conectadas con meses y destinatarios
  'feliz-dia-de-reyes': {
    texto: 'Relacionado con Enero, Año Nuevo e infancias:',
    enlaces: [
      { href: '/enero/6/', label: 'Cumpleaños el 6 de enero (Reyes)' },
      { href: '/enero/', label: 'Enero: cumpleaños del 1 al 31' },
      { href: '/frases-comienzo-de-ano-nuevo/', label: 'Comienzo de Año Nuevo' },
      { href: '/cumpleanos-en-enero/', label: 'Cumpleaños en Enero' },
      { href: '/feliz-dia-del-nino/', label: 'Día del Niño' },
      { href: '/guias/dia-de-reyes-6-de-enero-mensajes-notitas-para-chicos-y-tradiciones/', label: 'Guía de Reyes: notitas y tradiciones' }
    ]
  },
  'feliz-san-valentin': {
    texto: 'Más dedicatorias de amor y pareja en Febrero:',
    enlaces: [
      { href: '/cumpleanos-en-febrero/', label: 'Cumpleaños en Febrero' },
      { href: '/feliz-cumpleanos-mi-amor/', label: 'Para mi amor' },
      { href: '/feliz-aniversario-mi-amor/', label: 'Aniversario de pareja' }
    ]
  },
  'feliz-dia-de-la-mujer': {
    texto: 'Más dedicatorias para mujeres especiales:',
    enlaces: [
      { href: '/cumpleanos-en-marzo/', label: 'Cumpleaños en Marzo' },
      { href: '/feliz-cumpleanos-mujer/', label: 'Cumpleaños para mujer' },
      { href: '/feliz-cumpleanos-mama/', label: 'Saludos para mamá' }
    ]
  },
  'felices-pascuas': {
    texto: 'Meses y fechas familiares cercanas:',
    enlaces: [
      { href: '/cumpleanos-en-marzo/', label: 'Cumpleaños en Marzo' },
      { href: '/cumpleanos-en-abril/', label: 'Cumpleaños en Abril' },
      { href: '/feliz-dia-de-la-familia/', label: 'Día de la Familia' }
    ]
  },
  'feliz-dia-del-trabajador': {
    texto: 'Saludos laborales y mes de Mayo:',
    enlaces: [
      { href: '/cumpleanos-en-mayo/', label: 'Cumpleaños en Mayo' },
      { href: '/feliz-cumpleanos-para-un-companero-de-trabajo/', label: 'Compañero de trabajo' },
      { href: '/feliz-cumpleanos-jefe/', label: 'Saludos formales para jefe' }
    ]
  },
  'feliz-dia-de-la-madre': {
    texto: 'Más colecciones y cartas para mamá:',
    enlaces: [
      { href: '/cumpleanos-en-mayo/', label: 'Cumpleaños en Mayo' },
      { href: '/cumpleanos-en-octubre/', label: 'Cumpleaños en Octubre' },
      { href: '/feliz-cumpleanos-mama/', label: 'Cumpleaños de mamá' }
    ]
  },
  'feliz-dia-del-padre': {
    texto: 'Más mensajes para papá y mes de Junio:',
    enlaces: [
      { href: '/cumpleanos-en-junio/', label: 'Cumpleaños en Junio' },
      { href: '/feliz-cumpleanos-papa/', label: 'Cumpleaños de papá' },
      { href: '/cartas-para-mi-papa-que-lo-haga-llorar/', label: 'Cartas emotivas para papá' }
    ]
  },
  'feliz-dia-del-amigo': {
    texto: 'Más dedicatorias de amistad y Julio:',
    enlaces: [
      { href: '/cumpleanos-en-julio/', label: 'Cumpleaños en Julio' },
      { href: '/feliz-cumpleanos-amiga/', label: 'Cumpleaños de amiga' },
      { href: '/feliz-cumpleanos-amigo/', label: 'Cumpleaños de amigo' }
    ]
  },
  'feliz-dia-de-los-abuelos': {
    texto: 'Más saludos para abuelos y Julio/Agosto:',
    enlaces: [
      { href: '/cumpleanos-en-julio/', label: 'Cumpleaños en Julio' },
      { href: '/feliz-cumpleanos-abuela/', label: 'Para mi abuela' },
      { href: '/feliz-cumpleanos-abuelo/', label: 'Para mi abuelo' }
    ]
  },
  'feliz-dia-del-nino': {
    texto: 'Más dedicatorias infantiles y mes de Agosto:',
    enlaces: [
      { href: '/cumpleanos-en-agosto/', label: 'Cumpleaños en Agosto' },
      { href: '/feliz-cumpleanos-nino/', label: 'Cumpleaños de niño' },
      { href: '/feliz-cumpleanos-para-una-nina/', label: 'Cumpleaños de niña' },
      { href: '/feliz-cumpleanos-para-un-sobrino/', label: 'Para un sobrino' }
    ]
  },
  'feliz-dia-del-maestro': {
    texto: 'Más dedicatorias educativas y Septiembre:',
    enlaces: [
      { href: '/cumpleanos-en-septiembre/', label: 'Cumpleaños en Septiembre' },
      { href: '/feliz-cumpleanos-maestra/', label: 'Cumpleaños de maestra' },
      { href: '/feliz-primavera-mensajes/', label: 'Feliz Primavera' }
    ]
  },
  'feliz-primavera-mensajes': {
    texto: 'Septiembre, juventud y energía positiva:',
    enlaces: [
      { href: '/cumpleanos-en-septiembre/', label: 'Cumpleaños en Septiembre' },
      { href: '/feliz-cumpleanos-amiga/', label: 'Frases para amiga' },
      { href: '/motivaciones/', label: 'Motivaciones diarias ✨' }
    ]
  },
  'feliz-halloween-mensajes': {
    texto: 'Octubre, amigos y saludos con humor:',
    enlaces: [
      { href: '/cumpleanos-en-octubre/', label: 'Cumpleaños en Octubre' },
      { href: '/feliz-cumpleanos-gracioso/', label: 'Cumpleaños gracioso' },
      { href: '/feliz-cumpleanos-amigo/', label: 'Saludos para amigos' }
    ]
  },
  'feliz-dia-de-la-virgen': {
    texto: 'Ruta completa del 8 de diciembre y fiestas en casa:',
    enlaces: [
      { href: '/frases-para-el-arbolito-de-navidad/', label: 'Frases para el arbolito de Navidad' },
      { href: '/diciembre/8/', label: 'Cumpleaños el 8 de diciembre' },
      { href: '/feliz-nochebuena/', label: 'Feliz Nochebuena (24 de dic.)' },
      { href: '/mensajes-de-feliz-navidad/', label: 'Mensajes de feliz Navidad' },
      { href: '/guias/dia-de-la-virgen-y-arbolito-de-navidad-8-de-diciembre-mensajes-y-significado/', label: 'Guía del 8 de diciembre: Virgen y arbolito' }
    ]
  },
  'frases-para-el-arbolito-de-navidad': {
    texto: 'Celebrá el 8 de diciembre y seguí con las fiestas:',
    enlaces: [
      { href: '/feliz-dia-de-la-virgen/', label: 'Feliz Día de la Virgen (8 de dic.)' },
      { href: '/diciembre/8/', label: 'Cumpleaños el 8 de diciembre' },
      { href: '/feliz-navidad-en-familia/', label: 'Feliz Navidad en familia' },
      { href: '/mensajes-de-feliz-navidad/', label: 'Mensajes de feliz Navidad' },
      { href: '/guias/dia-de-la-virgen-y-arbolito-de-navidad-8-de-diciembre-mensajes-y-significado/', label: 'Significado del árbol y adornos (Guía)' }
    ]
  },
  'feliz-nochebuena': {
    texto: 'Completá tus saludos de Diciembre y fiestas:',
    enlaces: [
      { href: '/mensajes-de-feliz-navidad/', label: 'Mensajes de feliz Navidad (amigos y trabajo)' },
      { href: '/diciembre/24/', label: 'Cumpleaños el 24 de diciembre' },
      { href: '/feliz-navidad-en-familia/', label: 'Feliz Navidad en familia' },
      { href: '/frases-para-el-arbolito-de-navidad/', label: 'Arbolito de Navidad (8 de dic.)' },
      { href: '/guias/navidad-y-nochebuena-frases-mensajes-y-como-felicitar-sin-cadenas/', label: 'Guía de Navidad sin cadenas' }
    ]
  },
  'mensajes-de-feliz-navidad': {
    texto: 'Más dedicatorias navideñas y cierre de año:',
    enlaces: [
      { href: '/feliz-navidad-en-familia/', label: 'Feliz Navidad en familia' },
      { href: '/diciembre/25/', label: 'Cumpleaños el 25 de diciembre' },
      { href: '/feliz-nochebuena/', label: 'Feliz Nochebuena (24 de dic.)' },
      { href: '/frases-de-fin-de-ano/', label: 'Frases de fin de año (31 de dic.)' },
      { href: '/guias/navidad-y-nochebuena-frases-mensajes-y-como-felicitar-sin-cadenas/', label: 'Cómo felicitar en Navidad sin cadenas' }
    ]
  },
  'feliz-navidad-en-familia': {
    texto: 'Toda la ruta de fiestas en Diciembre:',
    enlaces: [
      { href: '/mensajes-de-feliz-navidad/', label: 'Mensajes de feliz Navidad' },
      { href: '/diciembre/25/', label: 'Cumpleaños el 25 de diciembre' },
      { href: '/feliz-nochebuena/', label: 'Feliz Nochebuena (24 de dic.)' },
      { href: '/frases-de-fin-de-ano/', label: 'Frases de fin de año (31 de dic.)' },
      { href: '/guias/navidad-y-nochebuena-frases-mensajes-y-como-felicitar-sin-cadenas/', label: 'Guía completa de Navidad' }
    ]
  },
  'frases-de-fin-de-ano': {
    texto: 'Del cierre del 31 de diciembre al arranque de enero:',
    enlaces: [
      { href: '/frases-comienzo-de-ano-nuevo/', label: 'Comienzo de Año Nuevo (enero)' },
      { href: '/diciembre/31/', label: 'Cumpleaños el 31 de diciembre' },
      { href: '/diciembre/', label: 'Diciembre (cumpleaños del 1 al 31)' },
      { href: '/feliz-ano-nuevo-familia/', label: 'Feliz Año Nuevo en familia' },
      { href: '/guias/fin-de-ano-y-comienzo-de-ano-nuevo-frases-balance-y-brindis-reales/', label: 'Guía de fin de año y brindis' }
    ]
  },
  'feliz-ano-nuevo-familia': {
    texto: 'Cierre de Diciembre y comienzo de Enero:',
    enlaces: [
      { href: '/enero/1/', label: 'Cumpleaños el 1 de enero' },
      { href: '/enero/', label: 'Enero (cumpleaños del 1 al 31)' },
      { href: '/frases-de-fin-de-ano/', label: 'Frases de fin de año (31 de dic.)' },
      { href: '/frases-comienzo-de-ano-nuevo/', label: 'Frases para el comienzo de Año Nuevo' },
      { href: '/feliz-dia-de-reyes/', label: 'Feliz Día de Reyes (6 de enero)' },
      { href: '/guias/fin-de-ano-y-comienzo-de-ano-nuevo-frases-balance-y-brindis-reales/', label: 'Guía de cierre y comienzo de enero' }
    ]
  },
  'frases-comienzo-de-ano-nuevo': {
    texto: 'Arranque de enero, familia y Reyes:',
    enlaces: [
      { href: '/enero/1/', label: 'Cumpleaños el 1 de enero' },
      { href: '/enero/', label: 'Enero (cumpleaños del 1 al 31)' },
      { href: '/feliz-ano-nuevo-familia/', label: 'Feliz Año Nuevo en familia' },
      { href: '/frases-de-fin-de-ano/', label: 'Frases de fin de año (balance)' },
      { href: '/feliz-dia-de-reyes/', label: 'Feliz Día de Reyes (6 de enero)' },
      { href: '/guias/fin-de-ano-y-comienzo-de-ano-nuevo-frases-balance-y-brindis-reales/', label: 'Guía de propósitos reales para enero' }
    ]
  },
  'feliz-dia-de-la-familia': {
    texto: 'Más fechas familiares y distancia:',
    enlaces: [
      { href: '/feliz-dia-de-la-madre/', label: 'Día de la Madre' },
      { href: '/feliz-dia-del-padre/', label: 'Día del Padre' },
      { href: '/feliz-cumpleanos-a-distancia/', label: 'Abrazos a distancia' }
    ]
  },
  // Destinatarios con cruce natural hacia fechas anuales
  'feliz-cumpleanos-novia': {
    texto: '¿Buscás también saludos románticos del año?',
    enlaces: [
      { href: '/feliz-san-valentin/', label: 'Feliz San Valentín' },
      { href: '/feliz-aniversario-mi-amor/', label: 'Feliz aniversario mi amor' }
    ]
  },
  'feliz-cumpleanos-novio': {
    texto: '¿Buscás también saludos románticos del año?',
    enlaces: [
      { href: '/feliz-san-valentin/', label: 'Feliz San Valentín' },
      { href: '/feliz-aniversario-mi-amor/', label: 'Feliz aniversario mi amor' }
    ]
  },
  'feliz-cumpleanos-amiga': {
    texto: 'Celebrá la amistad con humor, distancia o cualquier día:',
    enlaces: [
      { href: '/feliz-dia-del-amigo/', label: 'Feliz Día del Amigo' },
      { href: '/feliz-cumpleanos-a-distancia/', label: 'Amiga a la distancia' },
      { href: '/feliz-no-cumpleanos/', label: 'Feliz no cumpleaños' },
      { href: '/frases-de-cumpleanos-para-memes/', label: 'Frases para memes y stickers' }
    ]
  },
  'feliz-cumpleanos-amigo': {
    texto: 'Más dedicatorias para tu amigo y celebraciones:',
    enlaces: [
      { href: '/feliz-cumpleanos-amigo-especial/', label: 'Feliz cumpleaños amigo especial' },
      { href: '/mensajes-para-un-amigo-especial-en-su-cumpleanos/', label: 'Mensajes para amigo especial' },
      { href: '/feliz-dia-del-amigo/', label: 'Feliz Día del Amigo' },
      { href: '/feliz-cumpleanos-gracioso/', label: 'Saludos graciosos' }
    ]
  },
  'feliz-cumpleanos-nino': {
    texto: 'Otras fechas mágicas para chicos:',
    enlaces: [
      { href: '/feliz-dia-del-nino/', label: 'Feliz Día del Niño' },
      { href: '/feliz-dia-de-reyes/', label: 'Feliz Día de Reyes' }
    ]
  },
  'feliz-cumpleanos-para-una-nina': {
    texto: 'Otras fechas mágicas para chicas:',
    enlaces: [
      { href: '/feliz-dia-del-nino/', label: 'Feliz Día del Niño' },
      { href: '/feliz-dia-de-reyes/', label: 'Feliz Día de Reyes' }
    ]
  },
  'feliz-cumpleanos-maestra': {
    texto: 'Más saludos escolares del calendario:',
    enlaces: [
      { href: '/feliz-dia-del-maestro/', label: 'Feliz Día del Maestro' },
      { href: '/cumpleanos-en-septiembre/', label: 'Cumpleaños en Septiembre' }
    ]
  },
  'condolencias': {
    texto: 'Otras colecciones serenas de recuerdo, pésame y acompañamiento:',
    enlaces: [
      { href: '/condolencias-por-fallecimiento-de-madre/', label: 'Condolencias por fallecimiento de madre' },
      { href: '/condolencias-por-fallecimiento-de-padre/', label: 'Condolencias por fallecimiento de padre' },
      { href: '/mensajes-de-pesame-cortos-para-whatsapp/', label: 'Pésame corto para WhatsApp' },
      { href: '/aniversario-luctuoso-recuerdos-serenos/', label: 'Aniversario luctuoso sereno' },
      { href: '/frases-tristes-para-recordar-momentos/', label: 'Frases tristes para recordar momentos' },
      { href: '/calendario/', label: 'Ver calendario de fechas' }
    ]
  },
  'condolencias-por-fallecimiento-de-madre': {
    texto: 'Más acompañamiento y recuerdo en el duelo:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias generales (50 textos)' },
      { href: '/condolencias-por-fallecimiento-de-padre/', label: 'Condolencias por padre' },
      { href: '/felicitaciones-a-madre-fallecida/', label: 'Recuerdo para madre fallecida' },
      { href: '/aniversario-luctuoso-recuerdos-serenos/', label: 'Aniversario luctuoso' }
    ]
  },
  'condolencias-por-fallecimiento-de-padre': {
    texto: 'Más acompañamiento y recuerdo en el duelo:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias generales (50 textos)' },
      { href: '/condolencias-por-fallecimiento-de-madre/', label: 'Condolencias por madre' },
      { href: '/frases-lindas-para-mi-padre-fallecido-que-esta-en-el-cielo/', label: 'Recuerdo para padre fallecido' },
      { href: '/aniversario-luctuoso-recuerdos-serenos/', label: 'Aniversario luctuoso' }
    ]
  },
  'condolencias-para-un-amigo-en-duelo': {
    texto: 'Más textos sobrios para acompañar en el duelo:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias generales' },
      { href: '/mensajes-de-pesame-cortos-para-whatsapp/', label: 'Pésame corto por WhatsApp' },
      { href: '/frases-para-acompanar-a-una-familia-en-duelo/', label: 'Acompañar a una familia en duelo' }
    ]
  },
  'condolencias-para-companero-de-trabajo': {
    texto: 'Más condolencias sobrias y laborales:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias generales' },
      { href: '/mensajes-de-pesame-cortos-para-whatsapp/', label: 'Pésame corto por WhatsApp' },
      { href: '/frases-para-acompanar-a-una-familia-en-duelo/', label: 'Acompañar a una familia' }
    ]
  },
  'mensajes-de-pesame-cortos-para-whatsapp': {
    texto: 'Más opciones respetuosas de pésame y consuelo:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias completas' },
      { href: '/condolencias-para-un-amigo-en-duelo/', label: 'Para un amigo en duelo' },
      { href: '/palabras-de-consuelo-cristianas-para-duelo/', label: 'Consuelo cristiano para duelo' }
    ]
  },
  'palabras-de-consuelo-cristianas-para-duelo': {
    texto: 'Más acompañamiento sereno y palabras de fe:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias y pésame' },
      { href: '/feliz-cumpleanos-hasta-el-cielo/', label: 'Mensajes hasta el cielo' },
      { href: '/aniversario-luctuoso-recuerdos-serenos/', label: 'Aniversario luctuoso' }
    ]
  },
  'aniversario-luctuoso-recuerdos-serenos': {
    texto: 'Más palabras serenas para honrar una fecha de duelo:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias y selector de fecha de duelo' },
      { href: '/frases-para-una-persona-fallecida/', label: 'Para una persona fallecida' },
      { href: '/calendario/', label: 'Calendario anual de fechas' }
    ]
  },
  'frases-para-acompanar-a-una-familia-en-duelo': {
    texto: 'Más textos sobrios para enviar a familiares:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias generales' },
      { href: '/condolencias-por-fallecimiento-de-madre/', label: 'Condolencias por madre' },
      { href: '/condolencias-por-fallecimiento-de-padre/', label: 'Condolencias por padre' }
    ]
  },
  'frases-tristes-para-recordar-momentos': {
    texto: 'Más textos serenos de nostalgia, memoria y acompañamiento:',
    enlaces: [
      { href: '/frases-de-nostalgia-y-recuerdos/', label: 'Frases de nostalgia y recuerdos' },
      { href: '/mensajes-cuando-extranas-a-alguien/', label: 'Cuando extrañas a alguien' },
      { href: '/condolencias/', label: 'Condolencias y fecha de duelo' }
    ]
  },
  'frases-de-nostalgia-y-recuerdos': {
    texto: 'Seguí explorando recuerdos y palabras honestas:',
    enlaces: [
      { href: '/frases-tristes-para-recordar-momentos/', label: 'Frases tristes para recordar momentos' },
      { href: '/mensajes-cuando-extranas-a-alguien/', label: 'Cuando extrañas a alguien' },
      { href: '/condolencias/', label: 'Condolencias y acompañamiento' }
    ]
  },
  'mensajes-cuando-extranas-a-alguien': {
    texto: 'Otras colecciones para expresar nostalgia o ausencia:',
    enlaces: [
      { href: '/frases-tristes-para-recordar-momentos/', label: 'Frases tristes para recordar momentos' },
      { href: '/frases-de-nostalgia-y-recuerdos/', label: 'Frases de nostalgia y recuerdos' },
      { href: '/feliz-cumpleanos-a-distancia/', label: 'Saludos a distancia' },
      { href: '/condolencias/', label: 'Condolencias y fecha de duelo' }
    ]
  },
  'mas-de-10-anos-de-novios': {
    texto: 'Todos los aniversarios y meses de novios:',
    enlaces: [
      { href: '/felices-10-anos-de-novios/', label: 'Felices 10 años de novios' },
      { href: '/felices-5-anos-de-novios/', label: 'Felices 5 años de novios' },
      { href: '/feliz-1-ano-de-novios/', label: 'Feliz 1 año de novios' },
      { href: '/categorias/#aniversarios', label: 'Ver todos los meses y años (27 colecciones)' }
    ]
  },
  'felices-10-anos-de-novios': {
    texto: '¿Cumplen más de 10 años juntos?',
    enlaces: [
      { href: '/mas-de-10-anos-de-novios/', label: 'Más de 10 años (elegí tu número exacto de años)' },
      { href: '/felices-9-anos-de-novios/', label: 'Felices 9 años de novios' },
      { href: '/categorias/#aniversarios', label: 'Ver todos los meses y años de novios' }
    ]
  },
  'banderines-de-cumpleanos-para-imprimir': {
    texto: 'Armá e imprimí tus banderines y carteles ahora mismo:',
    enlaces: [
      { href: '/herramientas/#banderines-imprimir', label: 'Abrir generador interactivo de banderines A4' },
      { href: '/feliz-cumpleanos-letras-bonitas-y-cursivas/', label: 'Letras bonitas y cursivas para carteles' },
      { href: '/decoracion-y-regalos-de-cumpleanos/', label: 'Ideas de decoración y regalos' },
      { href: '/invitaciones-de-cumpleanos-para-editar-e-imprimir/', label: 'Invitaciones para editar e imprimir' },
      { href: '/guias/banderines-de-cumpleanos-para-imprimir-medidas-y-plantillas/', label: 'Guía de medidas y papeles' }
    ]
  },
  'frases-para-una-persona-fallecida': {
    texto: 'Acompañamiento en fechas de duelo y pésame:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias y mensajes de pésame (50 textos)' },
      { href: '/aniversario-luctuoso-recuerdos-serenos/', label: 'Aniversario luctuoso sereno' },
      { href: '/feliz-cumpleanos-hasta-el-cielo/', label: 'Mensajes hasta el cielo' },
      { href: '/calendario/', label: 'Calendario de fechas sin año' }
    ]
  },
  'feliz-cumpleanos-hasta-el-cielo': {
    texto: 'Acompañamiento en fechas de duelo y pésame:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias y palabras de pésame' },
      { href: '/frases-para-una-persona-fallecida/', label: 'Para una persona fallecida' }
    ]
  },
  'felicitaciones-a-madre-fallecida': {
    texto: 'Más textos serenos de recuerdo y condolencias:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias y mensajes de pésame' },
      { href: '/frases-lindas-para-mi-padre-fallecido-que-esta-en-el-cielo/', label: 'Recuerdo para padre fallecido' }
    ]
  },
  'frases-lindas-para-mi-padre-fallecido-que-esta-en-el-cielo': {
    texto: 'Más textos serenos de recuerdo y condolencias:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias y mensajes de pésame' },
      { href: '/felicitaciones-a-madre-fallecida/', label: 'Recuerdo para madre fallecida' }
    ]
  },
  'frases-para-una-hermana-fallecida-en-su-cumpleanos': {
    texto: 'Más textos serenos de recuerdo y condolencias:',
    enlaces: [
      { href: '/condolencias/', label: 'Condolencias y mensajes de pésame' },
      { href: '/feliz-cumpleanos-hasta-el-cielo/', label: 'Mensajes hasta el cielo' }
    ]
  },
  'frases-para-invitacion-de-cumpleanos': {
    texto: 'Completá tu fiesta con decoración y postales:',
    enlaces: [
      { href: '/herramientas/#banderines-imprimir', label: 'Crear banderines para imprimir A4' },
      { href: '/banderines-de-cumpleanos-para-imprimir/', label: '40 ideas de banderines para imprimir' },
      { href: '/tarjetas-bonitas-para-felicitar-en-un-cumpleanos/', label: 'Postales y tarjetas para imprimir' },
      { href: '/guias/tematicas-de-cumpleanos-ideas-originales-para-fiestas/', label: '24 temáticas de cumpleaños' }
    ]
  },
  'tarjetas-bonitas-para-felicitar-en-un-cumpleanos': {
    texto: 'Más recursos para imprimir y celebrar:',
    enlaces: [
      { href: '/herramientas/#banderines-imprimir', label: 'Generador de banderines para imprimir' },
      { href: '/feliz-cumpleanos-letras-bonitas-y-cursivas/', label: 'Letras bonitas y cursivas' },
      { href: '/banderines-de-cumpleanos-para-imprimir/', label: '40 ideas de banderines para imprimir' },
      { href: '/frases-para-invitacion-de-cumpleanos/', label: 'Invitaciones de cumpleaños' },
      { href: '/guias/banderines-de-cumpleanos-para-imprimir-medidas-y-plantillas/', label: 'Medidas y plantillas de banderines' }
    ]
  },
  'feliz-cumpleanos-general': {
    texto: 'Recursos populares para tu festejo:',
    enlaces: [
      { href: '/banderines-de-cumpleanos-para-imprimir/', label: 'Banderines para imprimir (40 ideas)' },
      { href: '/decoracion-y-regalos-de-cumpleanos/', label: 'Decoración y regalos' },
      { href: '/canciones-y-mananitas-de-cumpleanos/', label: 'Canciones y mañanitas' },
      { href: '/calendario/', label: 'Calendario de fechas e hitos' },
      { href: '/guias/tematicas-de-cumpleanos-ideas-originales-para-fiestas/', label: 'Ideas de temáticas de cumpleaños' }
    ]
  },
  // Nuevas colecciones multilingües y temáticas (g14 / g17)
  'feliz-cumpleanos-en-italiano': {
    texto: 'Explorá saludos en otros idiomas con traducción:',
    enlaces: [
      { href: '/feliz-cumpleanos-en-portugues/', label: 'Feliz cumpleaños en portugués' },
      { href: '/feliz-cumpleanos-en-frances/', label: 'Feliz cumpleaños en francés' },
      { href: '/las-38-mejores-frases-en-ingles-traducidas/', label: 'Cumpleaños en inglés traducido' },
      { href: '/guias/feliz-cumpleanos-en-otros-idiomas-ingles-italiano-frances-y-portugues/', label: 'Guía de idiomas sin errores' }
    ]
  },
  'feliz-cumpleanos-en-portugues': {
    texto: 'Explorá saludos en otros idiomas con traducción:',
    enlaces: [
      { href: '/feliz-cumpleanos-en-italiano/', label: 'Feliz cumpleaños en italiano' },
      { href: '/feliz-cumpleanos-en-frances/', label: 'Feliz cumpleaños en francés' },
      { href: '/las-38-mejores-frases-en-ingles-traducidas/', label: 'Cumpleaños en inglés traducido' },
      { href: '/guias/feliz-cumpleanos-en-otros-idiomas-ingles-italiano-frances-y-portugues/', label: 'Guía de idiomas sin errores' }
    ]
  },
  'feliz-cumpleanos-en-frances': {
    texto: 'Explorá saludos en otros idiomas con traducción:',
    enlaces: [
      { href: '/feliz-cumpleanos-en-italiano/', label: 'Feliz cumpleaños en italiano' },
      { href: '/feliz-cumpleanos-en-portugues/', label: 'Feliz cumpleaños en portugués' },
      { href: '/las-38-mejores-frases-en-ingles-traducidas/', label: 'Cumpleaños en inglés traducido' },
      { href: '/guias/feliz-cumpleanos-en-otros-idiomas-ingles-italiano-frances-y-portugues/', label: 'Guía de idiomas sin errores' }
    ]
  },
  'las-38-mejores-frases-en-ingles-traducidas': {
    texto: 'Más colecciones multilingües con traducción y ortografía:',
    enlaces: [
      { href: '/como-se-escribe-feliz-cumpleanos-en-ingles/', label: 'Cómo se escribe y significado en inglés' },
      { href: '/feliz-cumpleanos-en-coreano/', label: 'Feliz cumpleaños en coreano (hangul)' },
      { href: '/feliz-cumpleanos-en-italiano/', label: 'Feliz cumpleaños en italiano' },
      { href: '/feliz-cumpleanos-en-portugues/', label: 'Feliz cumpleaños en portugués' },
      { href: '/feliz-cumpleanos-en-frances/', label: 'Feliz cumpleaños en francés' }
    ]
  },
  'invitaciones-de-cumpleanos-para-editar-e-imprimir': {
    texto: 'Todo para armar tu fiesta e invitaciones:',
    enlaces: [
      { href: '/frases-para-invitacion-de-cumpleanos/', label: 'Textos para invitaciones' },
      { href: '/banderines-de-cumpleanos-para-imprimir/', label: 'Banderines para imprimir (40 ideas)' },
      { href: '/decoracion-y-regalos-de-cumpleanos/', label: 'Decoración y regalos económicos' }
    ]
  },
  'decoracion-y-regalos-de-cumpleanos': {
    texto: 'Completá tu celebración casera sin gastar de más:',
    enlaces: [
      { href: '/banderines-de-cumpleanos-para-imprimir/', label: 'Banderines para imprimir A4' },
      { href: '/invitaciones-de-cumpleanos-para-editar-e-imprimir/', label: 'Invitaciones para imprimir' },
      { href: '/feliz-cumpleanos-retro-vintage-elegante/', label: 'Temática retro vintage' }
    ]
  },
  'feliz-cumpleanos-superheroes-ninos': {
    texto: 'Más temáticas de cumpleaños e imprimibles:',
    enlaces: [
      { href: '/feliz-cumpleanos-princesas-y-hadas/', label: 'Princesas y hadas' },
      { href: '/feliz-cumpleanos-futbol-y-deportes/', label: 'Fútbol y deportes' },
      { href: '/banderines-de-cumpleanos-para-imprimir/', label: 'Banderines A4 temáticos' }
    ]
  },
  'feliz-cumpleanos-princesas-y-hadas': {
    texto: 'Más temáticas infantiles e invitaciones:',
    enlaces: [
      { href: '/feliz-cumpleanos-superheroes-ninos/', label: 'Superhéroes para niños' },
      { href: '/feliz-cumpleanos-para-una-nina/', label: 'Cumpleaños de niña' },
      { href: '/invitaciones-de-cumpleanos-para-editar-e-imprimir/', label: 'Invitaciones para imprimir' }
    ]
  },
  'feliz-cumpleanos-futbol-y-deportes': {
    texto: 'Más temáticas y dedicatorias para amigos:',
    enlaces: [
      { href: '/feliz-cumpleanos-superheroes-ninos/', label: 'Temática superhéroes' },
      { href: '/feliz-cumpleanos-amigo/', label: 'Cumpleaños para un amigo' },
      { href: '/decoracion-y-regalos-de-cumpleanos/', label: 'Decoración y regalos' }
    ]
  },
  'feliz-cumpleanos-retro-vintage-elegante': {
    texto: 'Otras colecciones clásicas, vintage y para adultos:',
    enlaces: [
      { href: '/vintage-feliz-cumpleanos-prima/', label: 'Vintage feliz cumpleaños prima' },
      { href: '/cumpleanos-feliz-para-adultos/', label: 'Cumpleaños feliz para adultos' },
      { href: '/decoracion-y-regalos-de-cumpleanos/', label: 'Decoración y regalos' },
      { href: '/discursos-cortos-de-cumpleanos-para-leer/', label: 'Discursos cortos para leer' }
    ]
  },
  'canciones-y-mananitas-de-cumpleanos': {
    texto: 'Completá el momento musical, la torta y el brindis:',
    enlaces: [
      { href: '/dedicatorias-con-mariachi-y-las-mananitas/', label: 'Dedicatorias con mariachi y Las Mañanitas' },
      { href: '/brindis-de-cumpleanos/', label: 'Brindis de cumpleaños' },
      { href: '/discursos-cortos-de-cumpleanos-para-leer/', label: 'Discursos cortos para leer' },
      { href: '/guias/canciones-de-cumpleanos-las-mananitas-feliz-cumpleanos-y-tradiciones/', label: 'Guía de canciones y tradiciones' }
    ]
  },
  'discursos-cortos-de-cumpleanos-para-leer': {
    texto: 'Más palabras en voz alta para celebrar:',
    enlaces: [
      { href: '/brindis-de-cumpleanos/', label: 'Brindis de cumpleaños' },
      { href: '/canciones-y-mananitas-de-cumpleanos/', label: 'Canciones y mañanitas' },
      { href: '/cumpleanos-65-anos/', label: 'Homenajes de 65 años' }
    ]
  },
  'tarjetas-de-cumpleanos-para-whatsapp-estados': {
    texto: 'Más recursos para WhatsApp, estados y redes:',
    enlaces: [
      { href: '/agradecimiento-por-saludos-cumpleanos/', label: 'Agradecimiento por saludos' },
      { href: '/invitaciones-de-cumpleanos-para-editar-e-imprimir/', label: 'Invitaciones digitales e impresas' },
      { href: '/feliz-cumpleanos-letras-bonitas-y-cursivas/', label: 'Letras bonitas y cursivas' },
      { href: '/frases-de-cumpleanos-para-memes/', label: 'Frases para memes y stickers' }
    ]
  },
  'agradecimiento-por-saludos-cumpleanos': {
    texto: 'Más formas de agradecer después del festejo:',
    enlaces: [
      { href: '/frases-de-agradecimiento/', label: 'Frases de agradecimiento' },
      { href: '/palabras-de-agradecimiento/', label: 'Palabras de agradecimiento' },
      { href: '/tarjetas-de-cumpleanos-para-whatsapp-estados/', label: 'Tarjetas para estados WhatsApp' }
    ]
  },
  'oracion-de-cumpleanos-cristiana': {
    texto: 'Más mensajes de fe y bendiciones:',
    enlaces: [
      { href: '/feliz-cumpleanos-cristiano/', label: 'Feliz cumpleaños cristiano' },
      { href: '/palabras-de-agradecimiento-a-dios-por-mi-cumpleanos/', label: 'Agradecimiento a Dios' },
      { href: '/palabras-de-consuelo-cristianas-para-duelo/', label: 'Consuelo cristiano para duelo' }
    ]
  },
  'cumpleanos-en-la-oficina-y-equipo': {
    texto: 'Más saludos cordiales para el trabajo:',
    enlaces: [
      { href: '/feliz-cumpleanos-para-un-companero-de-trabajo/', label: 'Para compañero de trabajo' },
      { href: '/feliz-cumpleanos-jefe/', label: 'Feliz cumpleaños jefe' },
      { href: '/feliz-jubilacion-y-retiro/', label: 'Feliz jubilación y retiro' }
    ]
  },
  'cumpleanos-65-anos': {
    texto: 'Celebraciones de madurez, retiro y familia:',
    enlaces: [
      { href: '/feliz-jubilacion-y-retiro/', label: 'Feliz jubilación y retiro' },
      { href: '/cumpleanos-90-anos/', label: 'Cumpleaños 90 años' },
      { href: '/discursos-cortos-de-cumpleanos-para-leer/', label: 'Discursos para homenajes' }
    ]
  },
  'cumpleanos-90-anos': {
    texto: 'Más dedicatorias llenas de respeto para mayores:',
    enlaces: [
      { href: '/feliz-cumpleanos-abuelo/', label: 'Para mi abuelo' },
      { href: '/feliz-cumpleanos-abuela/', label: 'Para mi abuela' },
      { href: '/cumpleanos-65-anos/', label: 'Cumpleaños 65 años' }
    ]
  },
  'feliz-cumpleanos-para-mi-si-estoy-lejos-o-solo': {
    texto: 'Más palabras serenas para vos y para la distancia:',
    enlaces: [
      { href: '/feliz-cumpleanos-para-mi/', label: 'Feliz cumpleaños para mí' },
      { href: '/feliz-cumpleanos-a-distancia/', label: 'Cumpleaños a la distancia' },
      { href: '/motivaciones/', label: 'Motivaciones diarias ✨' }
    ]
  },
  // Clusters bidireccionales basados en URLs mas visitadas y palabras clave de Google Search Console
  'frases-para-un-hijo-que-esta-lejos': {
    texto: 'Más dedicatorias para un hijo lejos y saludos a distancia:',
    enlaces: [
      { href: '/feliz-cumpleanos-hijo-en-otro-pais/', label: 'Hijo que vive en otro país' },
      { href: '/feliz-cumpleanos-a-distancia/', label: 'Feliz cumpleaños a distancia' },
      { href: '/feliz-cumpleanos-hijo/', label: 'Feliz cumpleaños hijo (todas las edades)' },
      { href: '/feliz-15-anos-hijo/', label: 'Feliz 15 años hijo' }
    ]
  },
  'feliz-cumpleanos-hijo-en-otro-pais': {
    texto: 'Seguí explorando saludos para un hijo y a la distancia:',
    enlaces: [
      { href: '/frases-para-un-hijo-que-esta-lejos/', label: 'Frases para un hijo que está lejos' },
      { href: '/feliz-cumpleanos-a-distancia/', label: 'Cumpleaños a distancia' },
      { href: '/carta-a-mi-hijo-para-demostrarle-nuestro-amor/', label: 'Carta larga para mi hijo' },
      { href: '/feliz-cumpleanos-hijo-dios-te-bendiga/', label: 'Bendiciones para un hijo' }
    ]
  },
  'feliz-cumpleanos-a-distancia': {
    texto: 'Más opciones para celebrar a pesar de los kilómetros:',
    enlaces: [
      { href: '/frases-para-un-hijo-que-esta-lejos/', label: 'Hijo que está lejos' },
      { href: '/feliz-cumpleanos-hijo-en-otro-pais/', label: 'Hijo en otro país' },
      { href: '/feliz-cumpleanos-a-distancia-mi-amor/', label: 'Mi amor a la distancia' },
      { href: '/frases-para-una-hija-que-esta-lejos/', label: 'Hija que está lejos' },
      { href: '/felicitaciones-a-un-amigo-que-esta-lejos/', label: 'Amigo a la distancia' }
    ]
  },
  'carta-para-mi-hermana-menor-que-la-haga-llorar': {
    texto: 'Más mensajes y cartas para tu hermana:',
    enlaces: [
      { href: '/feliz-cumpleanos-hermana-menor/', label: 'Feliz cumpleaños hermana menor (50 frases)' },
      { href: '/feliz-cumpleanos-hermana/', label: 'Feliz cumpleaños hermana' },
      { href: '/carta-para-mi-hermana-mayor/', label: 'Carta para hermana mayor' },
      { href: '/feliz-cumpleanos-para-hermana-querida/', label: 'Para hermana querida' }
    ]
  },
  'feliz-cumpleanos-hermana-menor': {
    texto: 'Explorá cartas emotivas y saludos para hermanas:',
    enlaces: [
      { href: '/carta-para-mi-hermana-menor-que-la-haga-llorar/', label: 'Carta para hermana menor que la haga llorar' },
      { href: '/feliz-cumpleanos-hermana/', label: 'Feliz cumpleaños hermana' },
      { href: '/feliz-cumpleanos-hermana-dios-te-bendiga/', label: 'Hermana, Dios te bendiga' },
      { href: '/feliz-cumpleanos-gemelas-hermosas/', label: 'Gemelas hermosas' }
    ]
  },
  'feliz-cumpleanos-para-un-yerno': {
    texto: 'Más variaciones para felicitar a tu yerno y familia política:',
    enlaces: [
      { href: '/frases-para-felicitar-a-mi-yerno/', label: 'Frases para felicitar a mi yerno' },
      { href: '/feliz-cumpleanos-para-un-cunado/', label: 'Saludos para cuñado' },
      { href: '/feliz-cumpleanos-suegra/', label: 'Saludos para suegra' },
      { href: '/feliz-cumpleanos-para-el-padre-de-mi-hija/', label: 'Padre de mi hija' }
    ]
  },
  'frases-para-felicitar-a-mi-yerno': {
    texto: 'Más opciones para tu yerno y la mesa familiar:',
    enlaces: [
      { href: '/feliz-cumpleanos-para-un-yerno/', label: 'Feliz cumpleaños para un yerno' },
      { href: '/feliz-cumpleanos-para-un-cunado/', label: 'Para un cuñado' },
      { href: '/feliz-cumpleanos-papa/', label: 'Saludos para papá' },
      { href: '/feliz-cumpleanos-para-mi-madrina-querida/', label: 'Para mi madrina querida' }
    ]
  },
  'feliz-15-anos-hijo': {
    texto: 'Más frases de 15 años y etapas para tu hijo:',
    enlaces: [
      { href: '/frases-de-15-anos-para-un-hijo-varon/', label: 'Frases de 15 años para un hijo varón' },
      { href: '/frases-de-15-anos/', label: 'Frases de 15 años (general)' },
      { href: '/feliz-17-anos-hijo/', label: 'Feliz 17 años hijo' },
      { href: '/feliz-18-anos-hijo/', label: 'Feliz 18 años hijo' }
    ]
  },
  'frases-de-15-anos-para-un-hijo-varon': {
    texto: 'Más dedicatorias para tu hijo en sus 15 y adolescencia:',
    enlaces: [
      { href: '/feliz-15-anos-hijo/', label: 'Feliz 15 años hijo' },
      { href: '/palabras-para-mi-hijo-de-14-anos/', label: 'Hijo de 14 años' },
      { href: '/frases-para-un-hijo-que-esta-lejos/', label: 'Hijo que está lejos' },
      { href: '/feliz-cumpleanos-hijo-dios-te-bendiga/', label: 'Hijo, Dios te bendiga' }
    ]
  },
  'feliz-cumpleanos-mi-amor': {
    texto: 'Más variaciones románticas para tu amor:',
    enlaces: [
      { href: '/feliz-cumpleanos-mi-amor-cortos-whatsapp/', label: 'Mensajes cortos para WhatsApp' },
      { href: '/feliz-cumpleanos-a-distancia-mi-amor/', label: 'Mi amor a la distancia' },
      { href: '/feliz-cumpleanos-mi-amor-para-el-hombre-de-mi-vida/', label: 'Para el hombre de mi vida' },
      { href: '/feliz-aniversario-mi-amor/', label: 'Feliz aniversario mi amor' }
    ]
  },
  'feliz-cumpleanos-mi-amor-cortos-whatsapp': {
    texto: 'Más colecciones románticas y a la distancia:',
    enlaces: [
      { href: '/feliz-cumpleanos-mi-amor/', label: 'Feliz cumpleaños mi amor (50 largos)' },
      { href: '/feliz-cumpleanos-a-distancia-mi-amor/', label: 'Mi amor a la distancia' },
      { href: '/feliz-cumpleanos-a-distancia/', label: 'Cumpleaños a distancia' },
      { href: '/feliz-san-valentin/', label: 'Frases de San Valentín' }
    ]
  },
  'feliz-cumpleanos-gemelas': {
    texto: 'Más saludos dobles para gemelas y gemelos:',
    enlaces: [
      { href: '/feliz-cumpleanos-gemelas-hermosas/', label: 'Feliz cumpleaños gemelas hermosas' },
      { href: '/feliz-cumpleanos-para-sobrinas-gemelas/', label: 'Para sobrinas gemelas' },
      { href: '/feliz-cumpleanos-para-gemelos/', label: 'Feliz cumpleaños para gemelos' },
      { href: '/feliz-cumpleanos-hermana-menor/', label: 'Para hermana menor' }
    ]
  },
  'feliz-cumpleanos-gemelas-hermosas': {
    texto: 'Seguí explorando felicitaciones para gemelas y sobrinas:',
    enlaces: [
      { href: '/feliz-cumpleanos-gemelas/', label: 'Feliz cumpleaños gemelas (50 mensajes)' },
      { href: '/feliz-cumpleanos-para-sobrinas-gemelas/', label: 'Para sobrinas gemelas' },
      { href: '/feliz-cumpleanos-para-gemelos/', label: 'Feliz cumpleaños para gemelos' },
      { href: '/bendiciones-para-mi-sobrina-en-su-cumpleanos/', label: 'Bendiciones para sobrina' }
    ]
  },
  'feliz-cumpleanos-papa-de-tu-hija': {
    texto: 'Otras miradas para felicitar a papá y al padre de tu hija:',
    enlaces: [
      { href: '/feliz-cumpleanos-para-el-padre-de-mi-hija/', label: 'Feliz cumpleaños para el padre de mi hija' },
      { href: '/feliz-cumpleanos-papa/', label: 'Feliz cumpleaños papá' },
      { href: '/cartas-para-mi-papa-que-lo-haga-llorar/', label: 'Cartas emotivas para papá' },
      { href: '/feliz-cumpleanos-para-un-yerno/', label: 'Para un yerno' }
    ]
  },
  'feliz-cumpleanos-para-el-padre-de-mi-hija': {
    texto: 'Más dedicatorias para papá, crianza compartida y familia:',
    enlaces: [
      { href: '/feliz-cumpleanos-papa-de-tu-hija/', label: 'Feliz cumpleaños papá de tu hija' },
      { href: '/feliz-cumpleanos-papa/', label: 'Feliz cumpleaños papá' },
      { href: '/feliz-cumpleanos-para-un-yerno/', label: 'Saludos para un yerno' },
      { href: '/feliz-dia-del-padre/', label: 'Feliz Día del Padre' }
    ]
  },
  'feliz-cumpleanos-para-doctora': {
    texto: 'Más saludos para médicas, doctores y profesiones de salud:',
    enlaces: [
      { href: '/mensajes-para-una-medica-en-su-cumpleanos/', label: 'Mensajes para una médica en su cumpleaños' },
      { href: '/feliz-cumpleanos-doctor/', label: 'Feliz cumpleaños doctor' },
      { href: '/cumpleanos-en-la-oficina-y-equipo/', label: 'Oficina y equipo de trabajo' }
    ]
  },
  'mensajes-para-una-medica-en-su-cumpleanos': {
    texto: 'Más dedicatorias profesionales de salud y gratitud:',
    enlaces: [
      { href: '/feliz-cumpleanos-para-doctora/', label: 'Feliz cumpleaños para doctora' },
      { href: '/feliz-cumpleanos-doctor/', label: 'Feliz cumpleaños doctor' },
      { href: '/feliz-cumpleanos-para-una-profesora-muy-especial/', label: 'Para una profesora especial' }
    ]
  },
  'feliz-cumpleanos-sobrina-dios-te-bendiga': {
    texto: 'Más bendiciones cristianas y dedicatorias para sobrinas:',
    enlaces: [
      { href: '/bendiciones-para-mi-sobrina-en-su-cumpleanos/', label: 'Bendiciones para mi sobrina en su cumpleaños' },
      { href: '/frases-cristianas-para-una-sobrina/', label: 'Frases cristianas para una sobrina' },
      { href: '/feliz-cumpleanos-sobrina-querida/', label: 'Feliz cumpleaños sobrina querida' },
      { href: '/feliz-cumpleanos-para-una-sobrina/', label: 'Para una sobrina (50 mensajes)' }
    ]
  },
  'bendiciones-para-mi-sobrina-en-su-cumpleanos': {
    texto: 'Más saludos con fe y cariño para tu sobrina:',
    enlaces: [
      { href: '/feliz-cumpleanos-sobrina-dios-te-bendiga/', label: 'Feliz cumpleaños sobrina, Dios te bendiga' },
      { href: '/frases-cristianas-para-una-sobrina/', label: 'Frases cristianas para sobrina' },
      { href: '/feliz-cumpleanos-para-sobrinas-gemelas/', label: 'Para sobrinas gemelas' },
      { href: '/feliz-cumpleanos-dios-te-bendiga/', label: 'Dios te bendiga (general)' }
    ]
  },
  'feliz-cumpleanos-amigo-especial': {
    texto: 'Más mensajes para un amigo especial y lealtad sincera:',
    enlaces: [
      { href: '/mensajes-para-un-amigo-especial-en-su-cumpleanos/', label: 'Mensajes para un amigo especial en su cumpleaños' },
      { href: '/feliz-cumpleanos-amigo/', label: 'Feliz cumpleaños amigo' },
      { href: '/feliz-cumpleanos-mejor-amigo/', label: 'Para mi mejor amigo' },
      { href: '/mensajes-largos-para-un-amigo/', label: 'Mensajes largos para un amigo' }
    ]
  },
  'mensajes-para-un-amigo-especial-en-su-cumpleanos': {
    texto: 'Seguí explorando saludos para amigos especiales:',
    enlaces: [
      { href: '/feliz-cumpleanos-amigo-especial/', label: 'Feliz cumpleaños amigo especial' },
      { href: '/feliz-cumpleanos-amigo/', label: 'Feliz cumpleaños para un amigo' },
      { href: '/feliz-cumpleanos-amigo-dios-te-bendiga/', label: 'Amigo, Dios te bendiga' },
      { href: '/felicitaciones-a-un-amigo-que-esta-lejos/', label: 'Amigo que está lejos' }
    ]
  },
  'frases-para-un-nieto': {
    texto: 'Más colecciones para felicitar a tu nieto con amor de abuelos:',
    enlaces: [
      { href: '/frases-para-felicitar-a-un-nieto/', label: 'Frases para felicitar a un nieto' },
      { href: '/feliz-cumpleanos-para-mi-nieto/', label: 'Feliz cumpleaños para mi nieto' },
      { href: '/feliz-cumpleanos-para-mi-nieto-precioso/', label: 'Para mi nieto precioso' },
      { href: '/cumpleanos-de-una-abuela-para-su-nieto/', label: 'De una abuela para su nieto' }
    ]
  },
  'feliz-cumpleanos-para-mi-nieto': {
    texto: 'Más saludos tiernos para tu nieto:',
    enlaces: [
      { href: '/frases-para-felicitar-a-un-nieto/', label: 'Frases para felicitar a un nieto' },
      { href: '/frases-para-un-nieto/', label: 'Frases para un nieto' },
      { href: '/feliz-cumpleanos-para-mi-nieto-precioso/', label: 'Para mi nieto precioso' },
      { href: '/feliz-dia-de-los-abuelos/', label: 'Día de los Abuelos' }
    ]
  },
  'frases-para-felicitar-a-un-nieto': {
    texto: 'Más frases y recuerdos para nietos:',
    enlaces: [
      { href: '/frases-para-un-nieto/', label: 'Frases para un nieto (50 mensajes)' },
      { href: '/feliz-cumpleanos-para-mi-nieto/', label: 'Feliz cumpleaños para mi nieto' },
      { href: '/cumpleanos-de-una-abuela-para-su-nieto/', label: 'De una abuela a su nieto' },
      { href: '/feliz-15-anos-hijo/', label: '15 años para un hijo' }
    ]
  },
  'feliz-cumpleanos-madrina': {
    texto: 'Más dedicatorias para agradecer a tu madrina querida:',
    enlaces: [
      { href: '/feliz-cumpleanos-para-mi-madrina-querida/', label: 'Feliz cumpleaños para mi madrina querida' },
      { href: '/feliz-cumpleanos-tia-querida/', label: 'Para mi tía querida' },
      { href: '/feliz-cumpleanos-sobrina-dios-te-bendiga/', label: 'Sobrina, Dios te bendiga' },
      { href: '/bendiciones-para-mi-sobrina-en-su-cumpleanos/', label: 'Bendiciones para sobrina' }
    ]
  },
  'feliz-cumpleanos-para-mi-madrina-querida': {
    texto: 'Más saludos familiares para madrinas, tías y sobrinas:',
    enlaces: [
      { href: '/feliz-cumpleanos-madrina/', label: 'Feliz cumpleaños madrina (50 mensajes)' },
      { href: '/feliz-cumpleanos-tia-querida/', label: 'Feliz cumpleaños tía querida' },
      { href: '/feliz-cumpleanos-sobrina-dios-te-bendiga/', label: 'Sobrina, Dios te bendiga' },
      { href: '/feliz-cumpleanos-para-un-yerno/', label: 'Para un yerno' }
    ]
  },
  'feliz-cumpleanos-hijo': {
    texto: 'Etapas y variaciones especiales para tu hijo:',
    enlaces: [
      { href: '/frases-para-un-hijo-que-esta-lejos/', label: 'Hijo que está lejos' },
      { href: '/feliz-cumpleanos-hijo-en-otro-pais/', label: 'Hijo en otro país' },
      { href: '/feliz-15-anos-hijo/', label: 'Feliz 15 años hijo' },
      { href: '/frases-de-15-anos-para-un-hijo-varon/', label: '15 años para hijo varón' }
    ]
  },
  'feliz-cumpleanos-hermana': {
    texto: 'Más opciones para tu hermana menor y mayor:',
    enlaces: [
      { href: '/carta-para-mi-hermana-menor-que-la-haga-llorar/', label: 'Carta para hermana menor que la haga llorar' },
      { href: '/feliz-cumpleanos-hermana-menor/', label: 'Feliz cumpleaños hermana menor' },
      { href: '/carta-para-mi-hermana-mayor/', label: 'Carta para hermana mayor' },
      { href: '/feliz-cumpleanos-gemelas-hermosas/', label: 'Gemelas hermosas' }
    ]
  },
  'feliz-cumpleanos-doctor': {
    texto: 'Más dedicatorias para médicas y doctores:',
    enlaces: [
      { href: '/feliz-cumpleanos-para-doctora/', label: 'Feliz cumpleaños para doctora' },
      { href: '/mensajes-para-una-medica-en-su-cumpleanos/', label: 'Mensajes para una médica' },
      { href: '/cumpleanos-en-la-oficina-y-equipo/', label: 'Oficina y equipo' }
    ]
  },
  // Nuevos clústeres de tendencias de Google Trends (g20)
  'feliz-no-cumpleanos': {
    texto: 'Más ideas originales para saludar en cualquier momento:',
    enlaces: [
      { href: '/frases-de-cumpleanos-para-memes/', label: 'Frases para memes y stickers' },
      { href: '/feliz-cumpleanos-gracioso/', label: 'Feliz cumpleaños gracioso' },
      { href: '/feliz-cumpleanos-amiga/', label: 'Feliz cumpleaños para una amiga' },
      { href: '/feliz-cumpleanos-a-mi-mismo-frases/', label: 'Feliz cumpleaños a mí' }
    ]
  },
  'feliz-cumpleanos-en-coreano': {
    texto: 'Explorá saludos en otros idiomas con traducción y pronunciación:',
    enlaces: [
      { href: '/como-se-escribe-feliz-cumpleanos-en-ingles/', label: 'Cómo se escribe en inglés y significado' },
      { href: '/las-38-mejores-frases-en-ingles-traducidas/', label: '38 frases en inglés traducidas' },
      { href: '/feliz-cumpleanos-en-italiano/', label: 'Feliz cumpleaños en italiano' },
      { href: '/feliz-cumpleanos-en-frances/', label: 'Feliz cumpleaños en francés' }
    ]
  },
  'vintage-feliz-cumpleanos-prima': {
    texto: 'Más estilos y dedicatorias para tu prima y familia:',
    enlaces: [
      { href: '/feliz-cumpleanos-prima/', label: 'Feliz cumpleaños prima (50 mensajes)' },
      { href: '/feliz-cumpleanos-retro-vintage-elegante/', label: 'Retro vintage elegante' },
      { href: '/feliz-cumpleanos-prima-dios-te-bendiga/', label: 'Prima, Dios te bendiga' },
      { href: '/feliz-cumpleanos-primo-querido/', label: 'Feliz cumpleaños primo querido' }
    ]
  },
  'cumpleanos-feliz-para-adultos': {
    texto: 'Más colecciones elegantes para adultos y etapas clave:',
    enlaces: [
      { href: '/feliz-cumpleanos-retro-vintage-elegante/', label: 'Estilo retro vintage elegante' },
      { href: '/feliz-cumpleanos-30-anos/', label: 'Cumpleaños de 30 años' },
      { href: '/feliz-cumpleanos-50-anos/', label: 'Cumpleaños de 50 años' },
      { href: '/discursos-cortos-de-cumpleanos-para-leer/', label: 'Discursos cortos para leer' }
    ]
  },
  'frases-de-cumpleanos-para-memes': {
    texto: 'Más humor liviano y recursos para compartir por chat:',
    enlaces: [
      { href: '/feliz-cumpleanos-gracioso/', label: 'Feliz cumpleaños gracioso' },
      { href: '/feliz-no-cumpleanos/', label: 'Feliz no cumpleaños' },
      { href: '/tarjetas-de-cumpleanos-para-whatsapp-estados/', label: 'Tarjetas para estados WhatsApp' },
      { href: '/feliz-cumpleanos-amiga/', label: 'Saludos para una amiga' }
    ]
  },
  'como-se-escribe-feliz-cumpleanos-en-ingles': {
    texto: 'Seguí explorando idiomas, ortografía y auto-felicitaciones:',
    enlaces: [
      { href: '/las-38-mejores-frases-en-ingles-traducidas/', label: '38 frases en inglés traducidas' },
      { href: '/feliz-cumpleanos-en-coreano/', label: 'Feliz cumpleaños en coreano' },
      { href: '/feliz-cumpleanos-a-mi-mismo-frases/', label: 'Feliz cumpleaños a mí (publicaciones)' },
      { href: '/guias/mensajes-de-cumpleanos-en-ingles-y-espanol-bilingues/', label: 'Guía bilingüe inglés-español' }
    ]
  },
  'dedicatorias-con-mariachi-y-las-mananitas': {
    texto: 'Más saludos musicales, brindis y serenatas de cumpleaños:',
    enlaces: [
      { href: '/canciones-y-mananitas-de-cumpleanos/', label: 'Canciones y mañanitas de cumpleaños' },
      { href: '/brindis-de-cumpleanos/', label: 'Brindis de cumpleaños' },
      { href: '/feliz-cumpleanos-mama/', label: 'Feliz cumpleaños mamá' },
      { href: '/guias/canciones-de-cumpleanos-las-mananitas-feliz-cumpleanos-y-tradiciones/', label: 'Historia de Las Mañanitas y tradiciones' }
    ]
  },
  'feliz-cumpleanos-letras-bonitas-y-cursivas': {
    texto: 'Completá tus carteles, globos y plantillas para imprimir:',
    enlaces: [
      { href: '/banderines-de-cumpleanos-para-imprimir/', label: 'Banderines para imprimir A4' },
      { href: '/tarjetas-bonitas-para-felicitar-en-un-cumpleanos/', label: 'Tarjetas bonitas para felicitar' },
      { href: '/decoracion-y-regalos-de-cumpleanos/', label: 'Decoración y regalos' },
      { href: '/herramientas/#tarjeta', label: 'Crear postal personalizada' }
    ]
  },
  'feliz-cumpleanos-a-mi-mismo-frases': {
    texto: 'Más dedicatorias en primera persona y versiones en inglés:',
    enlaces: [
      { href: '/feliz-cumpleanos-para-mi/', label: 'Feliz cumpleaños para mí (general)' },
      { href: '/reflexion-para-mi-mismo/', label: 'Reflexión para mí mismo' },
      { href: '/como-se-escribe-feliz-cumpleanos-en-ingles/', label: 'Cómo se escribe Happy birthday to me' },
      { href: '/feliz-no-cumpleanos/', label: 'Feliz no cumpleaños' }
    ]
  },
  'feliz-cumpleanos-primo-querido': {
    texto: 'Más mensajes familiares para primos, tíos y sobrinos:',
    enlaces: [
      { href: '/feliz-cumpleanos-primo/', label: 'Feliz cumpleaños primo (50 mensajes)' },
      { href: '/feliz-cumpleanos-primo-hermano/', label: 'Para primo hermano' },
      { href: '/vintage-feliz-cumpleanos-prima/', label: 'Vintage feliz cumpleaños prima' },
      { href: '/feliz-cumpleanos-prima/', label: 'Feliz cumpleaños prima' }
    ]
  },
  'feliz-cumpleanos-prima': {
    texto: 'Explorá más estilos y dedicatorias para tu prima:',
    enlaces: [
      { href: '/vintage-feliz-cumpleanos-prima/', label: 'Vintage feliz cumpleaños prima' },
      { href: '/feliz-cumpleanos-prima-dios-te-bendiga/', label: 'Prima, Dios te bendiga' },
      { href: '/feliz-cumpleanos-prima-hermana/', label: 'Feliz cumpleaños prima hermana' },
      { href: '/feliz-cumpleanos-primo-querido/', label: 'Feliz cumpleaños primo querido' }
    ]
  },
  'feliz-cumpleanos-gracioso': {
    texto: 'Más humor ingenioso para WhatsApp y memes:',
    enlaces: [
      { href: '/frases-de-cumpleanos-para-memes/', label: 'Frases de cumpleaños para memes' },
      { href: '/feliz-no-cumpleanos/', label: 'Feliz no cumpleaños' },
      { href: '/feliz-cumpleanos-amigo/', label: 'Feliz cumpleaños para un amigo' }
    ]
  },
  'feliz-cumpleanos-para-una-tia': {
    texto: 'Más saludos familiares para tías, tíos y padrinos:',
    enlaces: [
      { href: '/feliz-cumpleanos-tia-querida/', label: 'Feliz cumpleaños tía querida' },
      { href: '/feliz-cumpleanos-para-mi-tio/', label: 'Feliz cumpleaños para mi tío' },
      { href: '/vintage-feliz-cumpleanos-prima/', label: 'Vintage para mi prima' }
    ]
  },
  'feliz-cumpleanos-para-mi-tio': {
    texto: 'Más dedicatorias para tíos, padrinos y primos:',
    enlaces: [
      { href: '/frases-para-un-tio/', label: 'Frases para un tío' },
      { href: '/feliz-cumpleanos-padrino/', label: 'Feliz cumpleaños padrino' },
      { href: '/feliz-cumpleanos-primo-querido/', label: 'Feliz cumpleaños primo querido' }
    ]
  },
  'feliz-cumpleanos-padrino': {
    texto: 'Más saludos para padrinos, madrinas y familia cercana:',
    enlaces: [
      { href: '/feliz-cumpleanos-para-mi-madrina-querida/', label: 'Para mi madrina querida' },
      { href: '/feliz-cumpleanos-para-mi-tio/', label: 'Feliz cumpleaños para mi tío' },
      { href: '/cumpleanos-feliz-para-adultos/', label: 'Cumpleaños feliz para adultos' }
    ]
  }
};
