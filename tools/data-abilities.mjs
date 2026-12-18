/**
 * Habilidades de Candela Obscura (Core Rulebook, p. 27-32 y 41).
 * Los textos son resúmenes mecánicos en español; el nombre original y la página permiten consultar el libro.
 * Formato: [nombre, original, descripción, usos opcionales {max, per}]
 */
const once = { max: 1, per: "assignment" };

export const ROLE_ABILITIES = {
  face: { page: 27, list: [
    ["Conozco a alguien", "I Know a Guy", "Una vez por encargo, pregunta al DJ a quién conoces cerca que pueda ayudaros. El DJ te dice quién es y por qué podría saber algo sobre la investigación.", once],
    ["Labia", "Sweet Talk", "Después de charlar un rato con alguien, tienes +1d en las tiradas de Lectura contra esa persona. Si tu resistencia actual de Astucia es 2 o más, ese dado es dorado."],
    ["Calma bajo presión", "Cool Under Pressure", "En cualquier tirada de riesgo alto puedes gastar Astucia en lugar del impulso al que pertenece la acción."]
  ] },
  muscle: { page: 27, list: [
    ["Detrás de mí", "Behind Me", "Gasta 1 de Coraje para elegir a un aliado de tu escena que vaya a recibir una marca de un fenómeno. Describe cómo te interpones y recibe tú la marca."],
    ["Subidón de adrenalina", "Adrenaline Rush", "Por cada marca que recibas puedes recuperar de inmediato 1 punto de un impulso a tu elección."],
    ["Resiliencia", "Endurance", "Cuando recibas marcas suficientes para quedar incapacitado, tira tantos d6 como tu resistencia actual de Coraje. Con un 6 no quedas incapacitado ni recibes cicatriz."]
  ] },
  scholar: { page: 27, list: [
    ["Instruido/a", "Well-Read", "Cuando gastes Intuición en una tirada y el resultado sea 3 o menos, recuperas la Intuición que gastaste."],
    ["Investigador/a de lo oculto", "Occult Researcher", "Recibe 1 marca de Cerebro para pedir al DJ un detalle oculto importante que reconocerías por tus estudios y que aún no se haya revelado en la escena. Si no hay ninguno, borra la marca."],
    ["Notas meticulosas", "Meticulous Notes", "Si tu resistencia actual de Astucia es 2 o más, tienes +1d en todas las tiradas de Concentración. Al terminar un encargo, la rueda de Iluminación sube 1 punto adicional gracias a tus notas."]
  ] },
  slink: { page: 27, list: [
    ["Exploración", "Scout", "Si tienes tiempo de observar un lugar, gasta 1 de Intuición para hacer una pregunta: ¿qué noto aquí que los demás no ven?, ¿qué hay aquí que pueda sernos útil?, ¿qué camino debemos seguir?"],
    ["Se veía venir", "Saw This Coming", "Tres veces por encargo, da +1d a la tirada de un miembro del círculo sin gastar impulso, contando cómo os preparasteis juntos para una situación así.", { max: 3, per: "assignment" }],
    ["Desafío a la muerte", "Death Defy", "Una vez por encargo, cuando un enemigo vaya a causarte 1 o más marcas, sales ileso. Describe cómo tu rapidez mental te libra del daño.", once]
  ] },
  weird: { page: 27, list: [
    ["Grandes protecciones", "Great Wards", "Puedes inscribir y mantener un símbolo protector en una persona a la vez. Describe el material que debe sostener para fijarlo (sal, arena…). Esa persona tiene +1d en Movimiento contra fenómenos."],
    ["Que entren", "Let Them In", "Cada vez que recibas 1 o más marcas de Sangrado, haz al DJ una pregunta sobre el origen de ese sangrado."],
    ["Ritual", "Ritual", "Con unos minutos de preparación, recibe 1 marca de Sangrado para hacer un ritual sobre ti o un aliado: <em>Círculo de protección</em> (absorbe 1 marca de Cuerpo de quien esté dentro), <em>Revitalizar</em> (recupera 1 resistencia) o <em>Visión remota</em> (un instante)."]
  ] }
};

export const SPECIALTY_ABILITIES = {
  journalist: { page: 28, list: [
    ["Acceso exclusivo", "Insider Access", "Una vez por encargo, accede automáticamente a una persona o lugar importante usando el equipo Credenciales de Prensa.", once],
    ["Libro abierto", "Open Book", "Cuando intentes conectar con alguien compartiendo algo muy personal, añade a la tirada de Persuasión tantos dados como tu resistencia actual de Astucia. Con un éxito, la otra persona corresponde."],
    ["Detector de mentiras", "Lie Detector", "Al tirar Lectura para saber si alguien dice la verdad, dora un dado adicional. El primer punto de Astucia que gastes en la tirada vale +2d en vez de +1d."],
    ["Rueda de prensa", "Press Conference", "Gasta 1 de Astucia para reunir a un grupo grande de gente y hacer anuncios, preguntas o montar una distracción. Todas tus tiradas de Astucia ante esa asamblea tienen +1d."],
    ["En las trincheras", "In the Trenches", "Una vez por encargo, quema 1 resistencia de Astucia para absorber 1 marca de Cuerpo.", once],
    ["Buena documentación", "Well-Researched", "Gasta 1 de Intuición para hacer al DJ una pregunta concreta sobre un lugar, grupo o concepto que pudiste investigar antes del encargo. Te dirá lo que sabes de esa preparación."]
  ] },
  magician: { page: 28, list: [
    ["Distracción", "Misdirection", "Cuando uses palabras o actos para apartar la atención de un objetivo de lo que ocurre de verdad, tira Ocultación. El primer punto de Astucia que gastéis tú o un aliado en esa tirada vale +2d en vez de +1d."],
    ["Escapista", "Escape Artist", "Gasta 1 de Coraje para librarte automáticamente de cuerdas, esposas, grilletes o de una criatura que te tenga agarrado."],
    ["Discurso ensayado", "Practiced Patter", "En las tiradas de Persuasión u Ocultación puedes gastar Intuición en lugar de Astucia."],
    ["Buen ojo", "Uncanny Eye", "Gasta 1 de Intuición para preguntar al DJ: ¿cómo puedo aprovechar algo de aquí?, ¿qué hay aquí que no funciona como parece?, ¿qué está fuera de lugar?"],
    ["Floritura", "Flourish", "En una tirada en la que podrías gastar Astucia, si fallas o sacas un éxito parcial puedes gastar 2 de Astucia para subir el resultado un escalón: de fallo a éxito parcial o de éxito parcial a éxito total."],
    ["El prestigio", "The Prestige", "Tienes un truco que es magia de verdad. Tira Sentido al hacerlo; con un éxito recibes 1 marca de Sangrado. Elige uno al adquirir la habilidad: cambiar de aspecto, levitar, invocar un objeto mundano, teletransportarte una distancia corta o proyectar la voz."]
  ] },
  explorer: { page: 29, list: [
    ["Léxico oscuro", "Obscure Lexicon", "Ante un idioma antiguo o esotérico, gasta 1 de Intuición para entender lo que dice."],
    ["Experiencia de campo", "Field Experience", "Una vez por encargo, cuenta al grupo en qué se parece una aventura anterior a la situación actual: todos los miembros de tu círculo recuperan 1 de Coraje.", once],
    ["Cuestión de voluntad", "Mind Over Matter", "Cuando te indiquen una acción concreta para una tirada, recibe 1 marca de Cerebro para usar otra en su lugar; puedes gastar el impulso de la acción elegida. Describe cómo te adaptas."],
    ["Tenacidad", "Tenacious", "Mientras tengas 1 o más marcas de Sangrado, dora un dado adicional en las tiradas de Movimiento, Ataque y Control que hagas en peligro."],
    ["Salvarse por los pelos", "Narrow Escape", "+1d en Movimiento cuando intentes escapar de una trampa o una emboscada."],
    ["Otra vez no", "Not Again", "Una vez por encargo, acepta una cicatriz para lograr un éxito total automático en una acción. Es como si la hubieras tenido siempre: cuenta cómo te la hiciste y por qué esa lección te ayuda ahora. No ajustes tus puntuaciones de acción por esta cicatriz.", once]
  ] },
  soldier: { page: 29, list: [
    ["Formación básica", "Basic Training", "Al tirar Sondeo en un lugar peligroso, añade tantos dados como tu resistencia actual de Coraje."],
    ["Preparación", "Geared Up", "Tú y un aliado de tu círculo podéis marcar un hueco de equipo adicional en cada encargo."],
    ["Francotirador/a", "Sharpshooter", "Antes de un ataque a distancia con un arma, gasta 1 de Coraje para afinar la puntería: +2d en tu siguiente disparo contra ese objetivo."],
    ["Estratega", "Tactician", "En una situación peligrosa, gasta 1 de Coraje para preguntar al DJ: ¿cómo me pongo a salvo?, ¿cuál es la mayor amenaza inmediata para mi círculo?, ¿adónde va a moverse el objetivo?"],
    ["Compartimentación", "Compartmentalization", "Una vez por encargo, quema 1 resistencia de Coraje para absorber 1 marca de Cerebro.", once],
    ["Guardia voluntaria", "Volunteer Duty", "Entre encargos, en lugar de gastar recursos puedes echar una mano a tu Farero: describe cómo ayudas a la organización y repón 1 punto de cualquier recurso del círculo. No puedes gastar recursos durante ese descanso."]
  ] },
  doctor: { page: 30, list: [
    ["Curar", "Patch Up", "Con unos momentos de calma, tira Concentración para curar 1 marca de Cuerpo a un aliado. Con 4-5 te cuesta 2 de Intuición; con 6, 1 de Intuición. Con 3 o menos puedes recibir 1 marca de Cerebro para quedarte con el resultado de 4-5."],
    ["No combatiente", "Non-Combatant", "Si todavía no has herido a nadie en este encargo, cuando recibas una marca cada uno de tus aliados en la escena recupera 1 punto de un impulso a su elección."],
    ["Disección", "Dissection", "Al tirar Concentración para diseccionar materia orgánica afectada por el sangrado, dora un dado adicional. No puedes recibir marcas de Sangrado por esa inspección."],
    ["Reanimación", "Resuscitation", "Cuando un aliado cercano recibe una cicatriz, tira Concentración para reanimarlo en el acto. Con 6 funciona: conserva la cicatriz, pero vuelve a estar en pie. Con 4-5 funciona si pagas 3 puntos de impulso a tu elección. No se puede usar con la cuarta cicatriz de un PJ."],
    ["Salvavidas", "Lifesaver", "Entre encargos, gasta 1 de Coser para tratar la cicatriz de un aliado y tira Concentración: con crítico rellena tres casillas, con 6 dos y con 4-5 una. Cuando el track está lleno, la cicatriz se cura y se puede desplazar 1 punto de acción."],
    ["Golpe anatómico", "Anatomical Strike", "Al atacar a un enemigo puedes tirar Concentración en lugar de Ataque."]
  ] },
  professor: { page: 30, list: [
    ["Mentalidad de acero", "Steel Mind", "Una vez por encargo, cuando vayas a recibir 1 marca de Cerebro, quema 1 resistencia de Intuición para absorberla.", once],
    ["Recursos universitarios", "University Resources", "Una vez por sesión, describe a alguien que conoces de tu etapa como docente y pregunta al DJ dónde se le puede encontrar en la zona.", { max: 1, per: "session" }],
    ["Aprendo de mis errores", "Learn from My Mistakes", "Cada vez que saques 3 o menos en una tirada, describe la lección que aprendes del fallo y recupera 1 punto de un impulso a tu elección."],
    ["La prudencia es fundamental", "Better Part of Valor", "Al tirar Control o Movimiento para huir del peligro, dora un dado. En esa tirada, el primer punto de Coraje que gastes vale +2d en vez de +1d."],
    ["Prolijo/a", "Verbose", "Cuando ayudas a un aliado con un discurso o una conversación, el dado que le das es dorado."],
    ["Mezcla química", "Chemical Concoction", "Cuando lleves el equipo Material de laboratorio, puedes dedicar unos minutos a preparar una mezcla que sea ácida, explosiva, inflamable, ruidosa, somnífera, pegajosa o tóxica."]
  ] },
  criminal: { page: 31, list: [
    ["Tener calle", "Street Smarts", "En las tiradas de Sondeo puedes gastar cualquier impulso, no solo Intuición."],
    ["Influencia", "Leverage", "Tras un éxito en Lectura, puedes preguntar al DJ qué quiere de verdad tu objetivo. En las tiradas de Persuasión que aprovechen esa información, añade tantos dados como tu resistencia actual de Astucia."],
    ["Curtido/a", "Hardened", "Cuando recibas una cicatriz puedes elegir no desplazar ningún punto de acción."],
    ["Nacido/a en las sombras", "Born in the Shadows", "Cuando intentes evitar la vigilancia o que te detecten, dora un dado adicional de Ocultación."],
    ["Secretos del oficio", "Tricks of the Trade", "En una tirada de Ocultación o Persuasión, gasta 1 de Coraje para bajar el riesgo antes de tirar. No puedes usarla si la tirada ya es de riesgo bajo."],
    ["Mangante", "Sticky Fingers", "Tras un ataque cuerpo a cuerpo con éxito, gasta 1 de Astucia para birlarle un objeto al objetivo sin que lo note: su cartera, un arma, un documento importante…"]
  ] },
  detective: { page: 31, list: [
    ["Palacio mental", "Mind Palace", "Cuando quieras deducir cómo se relacionan dos pistas o hacia dónde apuntan, quema 1 resistencia de Intuición. El DJ te da la información deducida."],
    ["Interrogatorio", "Interrogation", "Al interrogar a alguien que se resiste a revelar información, añade a la tirada de Lectura tantos dados como tu resistencia actual de Astucia."],
    ["Contra la pared", "Back Against the Wall", "En una tirada de riesgo alto, puedes recibir 1 marca de Cerebro para que cada punto de Coraje que gastes valga +2d en vez de +1d."],
    ["Inspección", "Inspection", "Al tirar Sondeo para reunir pruebas de lo que pudo ocurrir en un lugar, dora un dado adicional."],
    ["Vigilancia", "Stakeout", "Cuando sigas a un sospechoso o hagas vigilancia, puedes usar Sondeo en lugar de Ocultación."],
    ["Un paso por delante", "One Step Ahead", "Una vez por encargo, saca un objeto mundano útil que llevabas encima desde el principio. Anótalo como equipo marcado con «No ocupa hueco»: no cuenta para tu límite de equipo.", once]
  ] },
  medium: { page: 32, list: [
    ["Miasma", "Miasma", "Gasta 1 de Intuición para saber si el sangrado ha afectado a una persona u objeto, y de qué manera."],
    ["Doblar cucharas", "Bending Spoons", "Tira Sentido para controlar con la mente un objeto de la sala: accionar un interruptor, volcar algo, mover un objeto pequeño, apagar una luz… Con un éxito parcial puedes recibir 1 marca de Sangrado para convertirlo en éxito total."],
    ["Lectura en frío", "Cold Read", "Con un éxito en Sentido sabes qué dolencia, tensión o pérdida arrastra una persona, aunque intente ocultarlo."],
    ["Premoniciones", "Premonitions", "Cuando un aliado vaya a recibir 1 o más marcas, quema 1 resistencia de Intuición para avisarle del peligro y absorber una de esas marcas."],
    ["Últimos momentos", "Last Moments", "Tocando un cadáver, quema 1 resistencia de Intuición para oír, oler y sentir sus últimos momentos de vida. Si además recibes 1 marca de Sangrado, ves una imagen fija de lo último que vio antes de morir."],
    ["Contacto", "Commune", "Puedes conectar con un fenómeno sintiente cercano para comunicarte con él: recibe 1 marca de Cerebro y tira Sentido para hacerle una pregunta. Con un éxito obtienes respuesta; con 4-5, el fenómeno te hace otra pregunta a cambio."]
  ] },
  occultist: { page: 32, list: [
    ["Filo Fantasma", "Ghostblade", "Puedes sintonizar contigo un cuchillo ritual. Si lo bañas en tu sangre (recibe 1 marca de Cuerpo), es especialmente eficaz contra seres mágicos y puede herir a enemigos invisibles o etéreos."],
    ["Sangre de la Alianza", "Blood of the Covenant", "La primera vez que un fenómeno peligroso cause una marca a alguien de tu círculo, recuperas tantos puntos, en el impulso que quieras, como tu resistencia actual de Intuición."],
    ["Hablo tu idioma", "Speak Their Language", "Puedes hablar la lengua sobrenatural de cualquier fenómeno que encuentres. Describe la forma extraña o aterradora en que os comunicáis."],
    ["Hacer de cebo", "Play the Bait", "Sabes atraer la atención de un fenómeno. Tira Sentido para hacer que un fenómeno cercano venga hacia ti."],
    ["Expande tus sentidos", "Extend Your Senses", "Al tirar Sentido para entender mejor un fenómeno que has encontrado, añade tantos dados como tu resistencia actual de Intuición."],
    ["Ritual prohibido", "Forbidden Ritual", "Conoces un ritual muy complejo y extremadamente peligroso que logra el resultado deseado. Al usarlo recibes de inmediato una cicatriz de Sangrado. Decide qué ritual es y su efecto: alterar el entorno, conjurar un fenómeno o salvar a una persona moribunda."]
  ] }
};

export const CIRCLE_ABILITIES = { page: 41, list: [
  ["Entrenamiento de resistencia", "Stamina Training", "El círculo empieza cada encargo con tres dados dorados que cualquiera puede añadir como +1d a cualquier tirada. Una vez tirado, el dado se gasta."],
  ["Nadie se queda atrás", "Nobody Left Behind", "Cuando un miembro del círculo cae incapacitado por exceso de marcas, cualquier tirada en esa escena para protegerlo o sacarlo del peligro tiene +1d."],
  ["Estamos juntos en esto", "In This Together", "Cuando gastas impulso para ayudar a un aliado en una tirada y el resultado es 3 o menos, los dos recuperáis 1 punto de un impulso a vuestra elección."],
  ["Interdisciplinar", "Interdisciplinary", "Al elegir una habilidad nueva en un avance, una vez por campaña cada personaje puede elegirla de un rol o una especialidad que no sean los suyos."],
  ["Gestión de recursos", "Resource Management", "Cuando el círculo alcanza un hito de la rueda de Iluminación, recupera 1 punto de Coser, Recargar o Entrenar."],
  ["Una última vez", "One Last Run", "Al elegir esta habilidad, el siguiente encargo es el último. En ese avance todos toman las cuatro opciones en vez de solo dos."]
] };
