# Registro de cambios

## [2.0.0]

Versión para Foundry VTT v14 (preparada para la 14.371). Para Foundry v13, sigue disponible la 1.0.6.

### Cambiado

- Compatibilidad: Foundry v14. El manifiesto declara el tipo de paquete («system»).
- Los textos con datos usan `game.i18n.localize(clave, datos)`, que en v14 sustituye a `game.i18n.format`.
- Las tarjetas de tirada aplican el modo de visibilidad del chat de v14 (`ChatMessage.applyMode`) en lugar del antiguo modo de tirada.
- Los compendios se generan con las estadísticas de documento que pide v14 (fechas de creación y modificación).

### Corregido

- Los enlaces a documentos dentro de las fichas (notas de PNJ, objetos, habilidades) no se leían con el tema oscuro: ahora son etiquetas claras con borde.
- Las cabeceras de las tablas del asistente de creación y del diálogo de marcas salían en tinta sobre una franja oscura.
- En la ficha de PNJ, el campo «Especialidad u ocupación» tiene más ancho y baja de línea si no cabe.
- Los diálogos de ancho automático (ayudar, cicatriz…) tienen un ancho mínimo para que etiquetas y botones no se partan.

## [1.0.6]

Primera versión pública.

- Fichas de investigador, círculo y PNJ para Foundry VTT v13, con todos los textos en español.
- Tiradas de acción con dados dorados, resistencias, marcas y cicatrices.
- Asistentes de creación de investigadores y círculos; Iluminación, avance, recursos entre encargos y cuentas atrás.
- Compendios de habilidades, equipo y artefactos, macros y manual del sistema.
- Dados 3D para Dice So Nice.
