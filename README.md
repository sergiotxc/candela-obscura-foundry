# Candela Obscura para Foundry VTT v14 (no oficial, en español)

Sistema no oficial para jugar a *Candela Obscura*™ (Darrington Press) en Foundry VTT v14, con todos los textos en español. Incluye fichas de investigador, círculo y PNJ, tiradas de acción con dados dorados y resistencia, marcas y cicatrices, asistentes de creación de investigadores y círculos, Iluminación, avance, recursos entre encargos y cuentas atrás.

> **Necesitas el reglamento.** El sistema solo trae resúmenes mecánicos propios, con el nombre original y la página de cada regla. No incluye texto ni mapas del libro.

Es un proyecto de aficionados, gratuito y sin ánimo de lucro. No está afiliado a Darrington Press ni a Critical Role, ni cuenta con su aval.

## Instalación

**Desde Foundry (recomendado)**

1. En Foundry, ve a **Sistemas de juego → Instalar sistema**.
2. Pega esta URL en **URL del manifiesto** y pulsa **Instalar**:

   ```
   https://github.com/sergiotxc/candela-obscura-foundry/releases/latest/download/system.json
   ```

3. Crea un mundo con el sistema **Candela Obscura (no oficial, en español)**.

Foundry avisará cuando haya versiones nuevas.

**A mano**: descarga `candela-obscura.zip` de la [última release](https://github.com/sergiotxc/candela-obscura-foundry/releases/latest), crea la carpeta `Data/systems/candela-obscura/` y descomprime el ZIP dentro. Debe quedar `Data/systems/candela-obscura/system.json`.

Requiere Foundry VTT v14.

**¿Sigues en Foundry v13?** Usa la versión 1.0.6 (rama `main`), con este manifiesto:

```
https://github.com/sergiotxc/candela-obscura-foundry/releases/download/v1.0.6/system.json
```

## Capturas

| Ficha de investigador | Ficha de círculo |
| :---: | :---: |
| ![Ficha de investigador](docs/img/investigador.webp) | ![Ficha de círculo](docs/img/circulo.webp) |

| Tarjeta de tirada en el chat | Asistente de creación |
| :---: | :---: |
| ![Tarjeta de tirada](docs/img/tirada.webp) | ![Asistente de creación de investigador](docs/img/creacion.webp) |

## Uso

- **Nuevo investigador** y **Nuevo círculo** (botones del directorio de actores) abren los asistentes de creación.
- Pulsa una acción en la ficha para tirar. La tarjeta del chat permite tomar el dado dorado o quemar resistencia.
- En la ficha del círculo: recursos, Iluminación, **Cerrar encargo** y equipo de círculo. Cierra el encargo antes de usar **Entre encargos**.
- **Cuentas atrás**: botón del directorio de actores.
- El compendio **Manual del sistema** lo explica todo con detalle, incluidos los datos que el reglamento no trae. Las macros están en **Macros de Candela Obscura**.
- Con *Dice So Nice* hay dados 3D de resina turquesa perlada y dorados color champán.

## Desarrollo

Requiere Node 18 o superior.

```
npm install
npm test               # pruebas de la lógica de dados
npm run build:src      # genera packs-src/ (JSON), sin Foundry
npm run build:packs    # compila los compendios a packs/ (cierra Foundry antes)
```

Los datos fuente están en `tools/data-*.mjs`; `packs-src/` y `packs/` se generan y no se versionan. Al publicar una release en GitHub (Releases → Draft a new release, con una etiqueta `vX.Y.Z` nueva), GitHub Actions ejecuta las pruebas, compila los compendios y le adjunta `system.json` y `candela-obscura.zip`. Antes, añade la sección de esa versión a `CHANGELOG.md`.

## Créditos y licencias

- Basado en [candelafvtt](https://github.com/ceriath/candelafvtt) de Ceriath, sistema no oficial para Foundry V12. Licencia de este proyecto: [GNU AGPL-3.0](LICENSE.txt), la misma del original.
- Contenido de juego bajo la Darrington Press Community Gaming License. Aviso completo en [THIRD-PARTY-LICENSE.txt](THIRD-PARTY-LICENSE.txt).
- La terminología en castellano sigue la de la edición de Devir (traducción de Guillermo Ruiz), salvo «Sangrado». Devir no respalda este proyecto.
- El uso en Foundry exige que sea no comercial: este proyecto no admite donaciones ni contenido de pago.
