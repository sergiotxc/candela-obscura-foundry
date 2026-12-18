/**
 * Páginas del compendio «Manual del sistema». Texto propio en español; las páginas citadas son las impresas
 * del Core Rulebook (2023-11). Formato: [título, HTML].
 */
export const MANUAL_TITLE = "Manual del sistema Candela Obscura";

export const MANUAL_PAGES = [
  ["Primeros pasos", `
<p>Este sistema no oficial permite jugar a <em>Candela Obscura</em> (Darrington Press) en Foundry VTT v14. Necesitas el reglamento: aquí solo hay resúmenes mecánicos con el nombre original y la página para consultar cada regla.</p>
<h2>Preparar la mesa</h2>
<ol>
<li>En el directorio de actores pulsa <strong>Nuevo investigador</strong>. Se abre el asistente de creación (pasos 1-7, p. 19-33): rol y especialidad, puntuaciones de acción, impulsos, resistencias, acciones doradas, habilidades y detalles.</li>
<li>Pulsa <strong>Nuevo círculo</strong> y sigue el asistente de círculo (p. 39-41): pregunta de círculo, nombre, sede de sección, habilidad de círculo, miembros y recursos.</li>
<li>Para añadir más tarde un investigador a un círculo, arrástralo sobre la ficha del círculo (o el círculo sobre la ficha del investigador).</li>
<li>Arrastra a la barra de macros las del compendio <strong>Macros de Candela Obscura</strong> que vayáis a usar.</li>
</ol>
<p>Las habilidades se encuentran en el compendio <strong>Habilidades</strong> y el equipo en <strong>Equipo y artefactos</strong>. Arrástralos a las fichas.</p>
<h2>La ficha de investigador</h2>
<p>El candado de la ficha protege puntuaciones, máximos, dorados, rol y especialidad. Desbloquéalo solo para corregir algo a mano; el asistente y el avance lo hacen por ti.</p>`],

  ["Tiradas de acción", `
<h2>Reserva de dados (p. 8-11)</h2>
<p>Pulsa el nombre de una acción en la ficha: el diálogo se abre con esa acción. La macro genérica <em>Tirada de acción</em> deja elegirla. La reserva es:</p>
<ul>
<li>tantos d6 como la puntuación de la acción (0-3);</li>
<li>+1d por cada punto del impulso de esa acción que gastes;</li>
<li>+1d por cada aliado que te ayude (cada uno gasta 1 punto de su propio impulso con el botón <strong>Ayudar</strong> de su ficha);</li>
<li>dados extra de habilidades, equipo o entrenamiento.</li>
</ul>
<p>Nunca se tiran más de 6 dados. Cuenta el dado más alto: <strong>1-3 fallo</strong>, <strong>4-5 éxito parcial</strong>, <strong>6 éxito total</strong> y varios 6 son un <strong>crítico</strong>.</p>
<h2>Puntuación 0 (p. 11)</h2>
<p>Si la acción vale 0 y no añades dados, se tiran 2 y te quedas con el peor. No puede haber crítico.</p>
<h2>Dados dorados (p. 12)</h2>
<p>Una acción dorada cambia un dado normal por uno dorado. En la tarjeta del chat puedes <strong>tomar el dorado</strong> aunque sea menor que el más alto: recuperas 1 punto del impulso de esa acción.</p>
<h2>Resistencia (p. 13)</h2>
<p>Tienes 1 punto de resistencia por cada 3 puntos de impulso máximo. Con <strong>Quemar resistencia</strong> repites la tirada solo con los dados de la puntuación de la acción, y el nuevo resultado sustituye al anterior.</p>
<h2>Tirada libre</h2>
<p>La macro <em>Tirada libre</em> lanza dados normales y dorados sin ficha, para casos que no encajan en una acción.</p>`],

  ["Marcas y cicatrices", `
<h2>Marcas (p. 14)</h2>
<p>Hay tres tipos: <strong>Cuerpo</strong>, <strong>Cerebro</strong> y <strong>Sangrado</strong>, con 3 casillas cada uno. Usa <strong>Recibir marcas</strong>: indica las recibidas y las absorbidas por equipo o habilidades.</p>
<p>La cuarta marca de un tipo borra esa categoría, arrastra el sobrante, deja al investigador <strong>incapacitado</strong> y le da una <strong>cicatriz</strong>. El diálogo de cicatriz pide desplazar 1 punto de una acción a otra.</p>
<h2>Cicatrices</h2>
<p>La cuarta cicatriz es mortal (p. 74). La ficha lo avisa.</p>
<p>El número de casillas para curar una cicatriz con la habilidad del Doctor <em>Salvavidas</em> (Lifesaver) no está en el reglamento: ajústalo en la configuración del sistema (<em>Casillas del track de curación de cicatrices</em>). Con 0, cada cicatriz lleva un contador libre.</p>
<h2>Borrar marcas</h2>
<p>Entre encargos, el recurso <strong>Coser</strong> del círculo borra todas las marcas de un investigador.</p>`],

  ["Equipo", `
<h2>Huecos (p. 14 y 52-53)</h2>
<p>Cada investigador tiene 3 huecos de equipo por encargo. No hace falta elegir antes: durante el juego, declara que llevas una pieza de tu ficha y márcala. Los huecos se liberan al cerrar el encargo.</p>
<h2>Equipo de círculo</h2>
<p>Se crea en la ficha del círculo. Al asignarlo a un miembro ocupa uno de sus huecos y deja de estar disponible para los demás durante el encargo.</p>
<h2>Lo que falta</h2>
<ul>
<li>El equipo propio de cada especialidad aparece en las hojas oficiales, no en el reglamento. El compendio incluye las piezas que el libro menciona y las del sistema de referencia, sin asignar a especialidades: elegidlas con el DJ.</li>
<li>No hay lista de equipo de círculo en ninguna fuente: cread las piezas a mano.</li>
</ul>`],

  ["Ciclo de encargo", `
<h2>Durante el encargo</h2>
<p>Tirad acciones, recibid marcas y marcad el equipo según se use. El DJ puede llevar <strong>cuentas atrás</strong> (ver su página).</p>
<h2>Al terminar: primero «Cerrar encargo»</h2>
<p>En la ficha del círculo pulsa <strong>Cerrar encargo</strong> <em>antes</em> de que nadie use «Entre encargos». Al cerrar se descartan los dados de entrenamiento que no se hayan usado, así que si se hace después se perderían los recién comprados.</p>
<p>El cierre suma la <strong>Iluminación</strong> (p. 54-55):</p>
<ul>
<li>+1 por cada una de las 3 preguntas de Iluminación respondidas con un sí;</li>
<li>+2 si algunos jugadores cumplieron sus claves, +4 si las cumplieron todos;</li>
<li>Iluminación adicional por habilidades como <em>Notas meticulosas</em> (Meticulous Notes).</li>
</ul>
<p>La rueda tiene 24 casillas con hitos en la 7, la 14 y la 21. Al completarlo se reponen los recursos, el círculo gana otra habilidad de círculo y cada jugador usa <strong>Avance</strong> para elegir 2 opciones distintas: +1 punto de acción, +2 puntos de impulso, una habilidad nueva o dorar otra acción.</p>
<h2>Después: «Entre encargos»</h2>
<p>Cada jugador puede gastar hasta 2 recursos del círculo (p. 41):</p>
<ul>
<li><strong>Coser</strong>: borra las marcas.</li>
<li><strong>Recargar</strong>: recupera impulsos y resistencias.</li>
<li><strong>Entrenar</strong>: 1d6 para el siguiente encargo.</li>
</ul>
<p>Los recursos empiezan en 1 + número de miembros en cada recurso y no se reponen hasta completar la rueda de Iluminación. Un jugador que no es propietario del círculo puede usar «Entre encargos»: la petición se envía al DJ, que debe estar conectado.</p>`],

  ["Cuentas atrás", `
<p>Pulsa <strong>Cuentas atrás</strong> en el directorio de actores (o usa la macro). El DJ crea cada cuenta atrás con un valor, normalmente entre 3 y 6, y decide si la ven los jugadores (p. 166-167).</p>
<ul>
<li><strong>Finalización</strong>: progreso de una tarea. Crítico −3, éxito total −2, éxito parcial −1.</li>
<li><strong>Consecuencia</strong>: algo malo se acerca. Éxito parcial −1, fallo −2.</li>
</ul>
<p>Para una cuenta por fases, escribe varios valores separados por comas. Cuando una fase llega a 0, el DJ pulsa <strong>Siguiente fase</strong>.</p>`],

  ["Macros", `
<p>Todas están en el compendio <strong>Macros de Candela Obscura</strong>. Usan el investigador del token seleccionado; si no hay, el personaje asignado al usuario, o el único investigador del que sea propietario.</p>
<ul>
<li><strong>Tirada de acción</strong> y una macro por cada acción (Movimiento, Ataque…).</li>
<li><strong>Tirada libre</strong>.</li>
<li><strong>Ayudar a un aliado</strong>.</li>
<li><strong>Recibir marcas</strong>.</li>
<li><strong>Entre encargos</strong>, <strong>Cerrar encargo</strong> y <strong>Avance</strong>.</li>
<li><strong>Cuentas atrás</strong>.</li>
<li><strong>Nuevo investigador</strong>, <strong>Nuevo círculo</strong> y <strong>Pregunta de círculo</strong>.</li>
</ul>
<p>También puedes arrastrar una acción de la ficha, una habilidad o una pieza de equipo a la barra de macros.</p>`],

  ["Datos que faltan en el reglamento", `
<p>Estas cosas no están en el <em>Core Rulebook</em>. El sistema no las inventa:</p>
<ul>
<li><strong>Equipo de cada especialidad</strong>: está en las hojas de personaje oficiales. El compendio lo trae sin asignar.</li>
<li><strong>Equipo de círculo</strong>: no hay lista; se crea a mano en la ficha del círculo.</li>
<li><strong>Casillas del track de curación de Salvavidas (Lifesaver)</strong>: ajuste del sistema; por defecto, contador libre.</li>
<li><strong>Preguntas de relación</strong>: la ficha tira 1d6 e indica el tipo de relación y la página del libro donde están las preguntas.</li>
</ul>
<p>La cantidad de recursos de cada tipo (1 + número de miembros) es una interpretación apoyada en el ejemplo de juego de la p. 62.</p>`],

  ["Créditos y licencia", `
<p><em>Candela Obscura</em> es un juego de Darrington Press. Este sistema no es oficial ni está respaldado por Darrington Press ni por Critical Role. Los términos siguen la edición oficial en castellano de Devir (traducción de Guillermo Ruiz), salvo <em>Sangrado</em>, que se mantiene por decisión de la mesa.</p>
<p>Basado en <a href="https://github.com/ceriath/candelafvtt">candelafvtt</a> de Ceriath (sistema no oficial para Foundry V12), del que se han tomado datos que el reglamento no trae.</p>
<p>Este sistema se distribuye bajo la licencia <strong>GNU AGPL-3.0</strong>, la misma del sistema original. Consulta <code>LICENSE.txt</code>.</p>`]
];
