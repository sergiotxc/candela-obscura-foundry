/**
 * Equipo y artefactos.
 * Fuente principal: Core Rulebook (p. 52-53 y 190-191). Las piezas de las hojas de personaje que el libro
 * no describe se toman de las hojas oficiales de Darrington Press (nov. 2023); su descripción es redacción propia.
 * Formato: [nombre, original, efecto, descripción, usos]
 */

export const GEAR = {
  candela: { page: 52, list: [
    ["Vial de Contención de Sangrado", "Bleed Containment Vial", "Evita marcas de Sangrado por su contenido", "Recipiente pequeño para guardar restos de fenómenos mágicos y examinarlos después. Protege a quien lo lleva de recibir marcas de Sangrado por lo que hay dentro, aunque carga con una sustancia peligrosa."],
    ["Arma de mano", "Hand Weapon", "", "Pistola, cuchillo, puño americano u otro objeto peligroso y fácil de ocultar."],
    ["Detector de Sangrado", "Bleed Detector", "", "Linterna, catalejo, caja de música u otro mecanismo que permite percibir rastros de fenómenos. Inventad con el DJ un objeto arcano a medida de vuestro investigador."]
  ] },
  specialty: { page: 0, list: [
    ["Credenciales de Prensa", "Press Credentials", "", "Equipo del Periodista. Se usa con la habilidad Acceso exclusivo."],
    ["Cámara", "Camera", "", "Equipo del Periodista y del Detective."],
    ["Material de laboratorio", "Laboratory Equipment", "", "Equipo del Profesor y del Doctor. Se usa con la habilidad Mezcla química del Profesor."],
    ["Protección corporal", "Body Armor", "Absorbe 1 de Cuerpo", "Permite absorber 1 marca de Cuerpo. Equipo del Soldado y del Delincuente."],
    ["Salvaguarda", "Ward", "Absorbe 1 de Sangrado", "Protección mística propia del Ocultista: al usarla absorbe 1 marca de Sangrado."],
    ["Herramientas de Ladrón", "Burglary Equipment", "", "Permite entrar en un edificio sin hacer ruido. Equipo del Delincuente."],
    ["Cuchillo ritual", "Ritual Knife", "", "Cuchillo ritual de la habilidad Filo Fantasma del Ocultista."],
    ["Texto arcano", "Arcane Text", "", "Grimorio, tratado o cuaderno de saber oculto que el Ocultista lleva encima: símbolos, rituales, criaturas y testimonios de fenómenos. Consultar textos arcanos es una de las claves de Iluminación del Ocultista. Sirve, por ejemplo, para identificar un sello, reconocer una criatura o descifrar el sentido de un ritual al tirar Concentración o Sentido."],
    ["Herramientas de excavación", "Excavation Tools", "", "Palas plegables, picos, cepillos, cinceles y cuerdas para abrir catas, apartar escombros y extraer restos sin dañarlos. Encaja con las claves del Explorador: estudiar un artefacto y hablar sobre historia. Permite tirar para excavar, abrir una tumba sellada o llegar a las ruinas de Oldfaire bajo la ciudad."],
    ["Polvo de destello y bomba de humo", "Flash Powder & Smoke Bomb", "", "Polvos químicos de los números de magia: un fogonazo cegador y una nube espesa que deslumbran, desconciertan y tapan la vista a los presentes. Apoya las tiradas de Ocultación con la habilidad Distracción, o las de Ocultación y Movimiento para escapar o desaparecer a la vista de todos."],
    ["Documentos falsificados", "Forged Documents", "", "Credenciales, placas, órdenes o informes falsos, lo bastante buenos para pasar una inspección rápida. Equipo del Detective. Permite acceder a una escena, un archivo o un testigo haciéndote pasar por quien no eres, apoyando tiradas de Persuasión u Ocultación."],
    ["Papeles falsificados", "Forged Paperwork", "", "Salvoconductos, permisos, cartas de recomendación o registros falsos, lo bastante buenos para pasar una inspección rápida. Equipo del Delincuente; hacer algo ilegal y plantar cara a la autoridad son claves suyas. Permite entrar donde no te corresponde o hacerte pasar por otra persona, apoyando tiradas de Persuasión u Ocultación."],
    ["Arma oculta", "Hidden Weapon", "", "Navaja en la manga, bastón espada, pistola de bolsillo o cualquier arma pensada para no ser vista hasta el momento justo. Equipo del Mago. A diferencia del arma de mano, su gracia está en que nadie sepa que la llevas: sirve para atacar por sorpresa con Ataque o para pasar un registro con Ocultación."],
    ["Artilugio de espectáculo de magia", "Magic Show Gimmick", "", "Utilería de mago: barajas trucadas, pañuelos, espejos, compartimentos secretos, cajas de doble fondo. Realizar un truco es una de las claves de Iluminación del Mago. Hace más eficaces las tiradas de Ocultación y Persuasión en un engaño o una distracción, y combina con habilidades como Distracción o Escapista."],
    ["Suministros ocultistas", "Occult Supplies", "", "Velas, tiza, sal, incienso, hierbas, huesos y frascos con los ingredientes de rituales y protecciones. Coleccionar curiosidades es una de las claves del Ocultista. Permite preparar un círculo, una ofrenda o un ritual sobre la marcha, y acompaña a habilidades como Ritual prohibido o Filo Fantasma."],
    ["Material de investigación", "Research Materials", "", "Notas, mapas, recortes de prensa, libros de consulta y fichas reunidos antes del encargo. Equipo del Explorador y del Profesor; la investigación de referencia es una clave del Profesor. Permite consultar datos concretos sobre un lugar, una persona o un fenómeno al tirar Concentración o Sondeo, y encaja con la habilidad Buena documentación."],
    ["Pequeño invento mundano", "Small Mundane Invention", "", "Un aparato ingenioso de fabricación propia: ganzúa mecánica, linterna de bolsillo, grabador, abridor de cerraduras de resorte o cualquier invención modesta y sin magia. Equipo del Profesor. Describe qué hace al marcarlo: sirve para resolver un problema práctico que de otro modo no tendría solución, a menudo con Control."],
    ["Equipo de supervivencia", "Survival Gear", "", "Mochila con cantimplora, botiquín de campo, manta, cerillas, cuerda, cuchillo y raciones. Correr hacia el peligro es una de las claves del Explorador. Permite aguantar en las ruinas, en parajes salvajes o a la intemperie, y hace más eficaces las tiradas de Movimiento y Sondeo fuera de la ciudad."],
    ["Equipo de vigilancia", "Surveillance Equipment", "", "Binoculares, cuadernos de notas, aparatos de escucha y lo necesario para observar un lugar o a una persona sin ser visto. Equipo del Periodista; seguir una pista es una de sus claves. Permite vigilar o escuchar desde lejos, apoyando tiradas de Sondeo u Ocultación."],
    ["Arma pesada", "Heavy Weapon", "", "Fusil, escopeta, mazo u otra arma grande y contundente que no pasa desapercibida. Equipo del Soldado; usar una acción violenta y proteger a alguien son claves suyas. Hace más eficaces las tiradas de Ataque o Control en combate, a costa de llamar la atención."],
    ["Explosivos", "Explosives", "", "Cargas de dinamita, granadas o pólvora con mecha. Equipo del Soldado; actuar tácticamente es una de sus claves. Permite volar una puerta, derribar un muro o cortar el paso a una amenaza, a menudo con Control, y casi nunca sin consecuencias."],
    ["Equipo médico", "Medical Equipment", "", "Maletín con vendas, instrumental quirúrgico, suturas, jeringas y frascos. Equipo del Doctor; ayudar a un aliado es una de sus claves. Permite atender heridas sobre la marcha y acompaña a habilidades como Curar o Reanimación."],
    ["Manual de referencia", "Relevant Textbook", "", "Tratado de anatomía, farmacopea o medicina adecuado al caso. Equipo del Doctor. Permite consultar un dato concreto sobre una herida, una enfermedad, un veneno o un cadáver al tirar Concentración, y combina con la habilidad Disección."],
    ["Equipo de investigación", "Investigation Equipment", "", "Lupa, polvos para huellas, cinta métrica, sobres para pruebas y cuaderno. Equipo del Detective; revelar una pista es una de sus claves. Hace más eficaces las tiradas de Sondeo para reunir pruebas, y combina con la habilidad Inspección."],
    ["Arma extraña", "Strange Weapon", "", "Un arma poco corriente, de aspecto antiguo, ritual o inquietante, que el Médium lleva consigo. Equipo del Médium. Permite defenderse con Ataque o Control; si tiene algún poder sobre los fenómenos, decidid con el DJ cuál es."],
    ["Herramientas de adivinación", "Divination Tools", "", "Cartas, péndulo, bola de cristal, huesos o tablero espiritista con los que el Médium busca respuestas al otro lado. Equipo del Médium; sentir un fenómeno y contactar con alguien son claves suyas. Apoya las tiradas de Sentido y habilidades como Contacto o Lectura en frío."],
    ["Texto ocultista", "Occult Text", "", "Libro, manuscrito o recopilación de saber esotérico sobre espíritus, rituales y fenómenos. Equipo del Médium. Sirve para identificar un fenómeno o entender un rito al tirar Concentración o Sentido."]
  ] },
  additional: { page: 190, list: [
    ["Atomizador", "Atomizer", "", "Frasco con pera pulverizadora para rociar perfume, medicina u otro líquido."], ["Botiquín básico", "Basic First Aid Kit", "", "Estuche con vendas, gasas, yodo, esparadrapo y unas tijeras para curas rápidas."], ["Binoculares", "Binoculars", "", "Binoculares de campaña para ver con detalle lo que está lejos."],
    ["Guía de la ciudad", "City Guide", "", "Guía impresa de la ciudad, con calles, barrios, transportes y lugares de interés."], ["Brújula", "Compass", "", "Brújula de bolsillo para orientarse cuando no hay calles ni estrellas que seguir."], ["Herramientas de construcción", "Construction Tools", "", "Martillo, sierra, clavos, nivel y demás herramientas para levantar, reparar o apuntalar."],
    ["Palanca", "Crowbar", "", "Barra de hierro para forzar puertas, cajas, ventanas y tablones."], ["Dictáfono", "Dictaphone", "", "Aparato de cilindros para grabar la voz y reproducirla después."], ["Disfraz", "Disguise Kit", "", "Maquillaje, pelucas, bigotes postizos y prendas para cambiar de aspecto."],
    ["Reloj de bolsillo elegante", "Fancy Pocket Watch", "", "Reloj de bolsillo caro y bien labrado, que habla de la posición de quien lo lleva."], ["Material inflamable", "Flammable Material", "", "Aceite, queroseno, trapos o yesca: cualquier cosa que prenda con facilidad."], ["Linterna", "Flashlight", "", "Linterna eléctrica de mano para iluminar donde no llega el gas."],
    ["Acero y pedernal", "Flint & Steel", "", "Acero y pedernal para encender fuego sin cerillas."], ["Farol de gas", "Gas Lantern", "", "Farol de gas portátil que da una luz cálida y constante."], ["Encendedor", "Lighter", "", "Encendedor de bolsillo."],
    ["Sabueso fiel", "Loyal Hound", "", "Un perro fiel que te acompaña: rastrea, avisa y defiende."], ["Lupa", "Magnifying Glass", "", "Lupa para examinar de cerca huellas, letra pequeña, fibras y detalles."], ["Mapa", "Map", "", "Mapa de la zona del encargo, de la ciudad o de las tierras que la rodean."],
    ["Carné de socio", "Membership Card", "", "Carné que acredita que perteneces a un club, sociedad o institución y te abre sus puertas."], ["Cámara cinematográfica", "Motion Picture Camera", "", "Cámara de manivela que registra imágenes en movimiento sobre película."], ["Aguja e hilo", "Needle & Thread", "", "Aguja e hilo para remendar ropa, lona o, en caso de apuro, una herida."],
    ["Candado y llave", "Padlock & Key", "", "Candado resistente con su llave, para cerrar una puerta, un baúl o una cadena."], ["Microscopio de bolsillo", "Pocket Microscope", "", "Microscopio plegable de bolsillo para examinar muestras sobre el terreno."], ["Herramientas de precisión", "Precision Tools", "", "Destornilladores, pinzas y limas finas para relojería, mecanismos y cerraduras."],
    ["Cuerda", "Rope", "", "Rollo de cuerda resistente."], ["Cizallas", "Shears", "", "Tijeras grandes y robustas para cortar tela, cuerda, alambre o setos."], ["Silbato", "Whistle", "", "Silbato para avisar, llamar o pedir ayuda a distancia."]
  ] },
  special: { page: 190, list: [
    ["Perfume Encantado de Cassandra", "Cassandra’s Enchanting Perfume", "+1 Persuasión, −1 Ocultación durante las próximas 6 horas", "", 5],
    ["Guía de Referencia Alquímica del Dr. Malcolm", "Dr. Malcolm’s Alchemical Reference Guide", "+1 Concentración en tiradas relacionadas con la alquimia o la magia", ""],
    ["Puño Americano de Elio", "Elio’s Brass Knuckles", "Al tirar Ataque, recibe 1 marca de Cuerpo para añadir +1d", ""],
    ["Catalejo de Esther", "Esther’s Spy Glass", "Permite tirar Sondeo desde mucho más lejos", ""],
    ["Guante Mecánico", "Mechanical Glove", "Al tirar Control, recibe 1 marca de Cerebro para añadir +1d", ""],
    ["Vial de Morfina", "Morphine Vial", "Absorbe 1 de Cuerpo", "", 1],
    ["Protección de Obsidiana", "Obsidian Ward", "Absorbe 1 de Sangrado", "", 1],
    ["Té de Hierbas de Otto e Hijo", "Otto & Son’s Herbal Tea", "+1 Concentración en la siguiente tirada", "", 3],
    ["Luces de Fosfeno", "Phosphenes’ Lights", "", "Iluminadores de mano que emiten un resplandor que solo ve quien los sostiene."],
    ["Píldoras de Porcelana", "Porcelain Pills", "Recibe 1 marca de Cuerpo para absorber 1 de Sangrado", "", 3],
    ["Sales Aromáticas", "Smelling Salts", "Absorbe 1 de Cerebro", "", 1],
    ["Café de la casa de Taylor", "Taylor House Coffee", "+1 Movimiento, −1 Control durante las próximas 6 horas", "", 3]
  ] },
  artifact: { page: 191, list: [
    ["Adjunto de Ascendente", "Ascendant’s Assistant", "+1 Persuasión y +1 Sentido; recibe 1 de Sangrado por cada tirada con resultado de 3 o menos", "Símbolo sagrado del Heraldo Divino que lucen los Ascendientes de mayor rango."],
    ["Cadenas de Protección", "Chains of Protection", "Cada portador puede recibir las marcas destinadas al otro", "Par de pulseras enlazadas."],
    ["Ouija de Cobre", "Copper Spirit Board", "Recibe 1 de Sangrado y tira Sentido: éxito parcial, una pregunta; éxito total, tres", "Tablero antiguo, en parte ilegible por la pátina, que abre una conexión más allá del velo."],
    ["Rifle de Ellington", "Ellington’s Rifle", "Al tirar Control para dispararlo, puedes recibir 1 marca de Sangrado para +2d", "Rifle de retroceso mínimo diseñado por el armero Samuel Ellington, a quien perteneció este ejemplar."],
    ["La Radio Lúgubre", "The Grim Radio", "Tira Sentido: éxito parcial, una pregunta; éxito total, tres. Solo una vez por cadáver", "Conectada a un cadáver, permite sintonizar la voz del muerto. Después, el cuerpo queda visiblemente exangüe."],
    ["Colgante de Amatista de Lady Grace", "Lady Grace’s Amethyst Pendant", "Al tirar Persuasión, puedes recibir 1 marca de Sangrado para +2d", "Collar con una piedra púrpura que, según dicen, aparta la mirada de los defectos de quien lo lleva."],
    ["Máscaras de la Reclusa", "Masks of the Recluse", "Adoptas el rostro y la voz de otra persona; 1 marca de Sangrado al ponértela y otra al quitártela", "Rostros e identidades robados a sus víctimas por la criatura arácnida llamada la Reclusa."],
    ["El Péndulo Petrificado", "The Petrified Pendulum", "Al tirar Sentido, puedes recibir 1 marca de Sangrado para +2d", "Péndulo de una misteriosa sustancia ambarina que amplifica la conexión con los espíritus. Colgado de un objeto, oscila por sí solo."],
    ["Balanza de la Justicia", "Scales of Justice", "Tira Sentido: éxito parcial, idea general; éxito total, respuesta precisa. Sin marcas de Sangrado por fallo o éxito parcial", "Instrumento antiguo con el que los Fareros pesan sin riesgo el sangrado que satura un objeto."],
    ["Jabón de Sombra", "Shadow Soap", "", "Borra la sombra de quien se lava con él. El efecto se pierde a medida que la persona se ensucia y no dura más de un día."],
    ["Gafas de Visión Verdadera", "Spectacles of True Sight", "Al tirar Lectura, puedes recibir 1 marca de Sangrado para +2d", "Gafas que dejan ver con más claridad las intenciones de una persona. Pasadas de moda en cualquier círculo social."],
    ["La Alianza Intacta", "The Unbroken Band", "Absorbe todas las marcas de un golpe; después tira 1d6: con 4 o menos, 1 de Sangrado; con 1, incapacitado y cicatriz", "Antiguo anillo de protección. Cuando su portador vaya a recibir 1 o más marcas, puede absorberlas todas y tirar el dado."],
    ["La Punta Susurrante", "The Whisper Point", "Ambos reciben 1 de Cuerpo y 1 de Sangrado al coser y al retirar la costura", "Aguja que permite coser un trozo del propio cuerpo a la piel de otra persona. Mientras dure la costura, pueden comunicarse a cualquier distancia."]
  ] }
};
