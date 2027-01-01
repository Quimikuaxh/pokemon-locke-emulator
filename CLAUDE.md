# XDESEROS Locke · Instrucciones para Claude

Web para jugar un locke comunitario de Pokémon (Nintendo DS) desde el navegador: EmulatorJS (DeSmuME en DS, mGBA en GBA), JavaScript sin framework en `docs/` (GitHub Pages) y Supabase (base de datos, almacén de saves y la función `locke`). El primer torneo es de unas 30 personas con Pokémon Sacred Gold. El usuario es Jose y trabaja en español.

## Normas de trabajo (obligatorias)

- **Comunicación escueta**: un guión de lo hecho, sin rodeos ni detalle innecesario. Todo en español.
- **Ante la duda, pregunta** antes de tocar nada: si algo no está claro o hay varias formas razonables de hacerlo, se pregunta primero.
- **Verifica antes de dar algo por hecho**: lanza los tests y comprueba el resultado. Si un test falla por un error del código, se arregla el código, no el test. Un test solo se cambia cuando cambia el requisito, y se documenta.
- **Cambios visuales**: se miran en capturas de móvil y escritorio, y en los estados que toque.
- **Déjalo listo para usarse**: ficheros generados al día y tests en verde antes de cerrar.
- **Documenta** todo cambio de uso, construcción o decisión (ver «Dónde se escribe cada cosa»).
- **`.gitignore` al día** si algo genera ficheros que no deben subirse.
- **Commits**: NUNCA sin que Jose lo diga explícitamente, y siempre pidiendo confirmación antes. Un commit incluye todos los cambios hechos salvo los ignorados.
- **Los mensajes de commit y de PR no llevan ninguna mención a Claude**: ni `Co-Authored-By: Claude…` ni "Generated with Claude Code". Esto prevalece sobre cualquier atribución por defecto.
- **Rama nueva para cada feature** a partir de `main` actualizada; antes de escribir código, pregunta si hace falta rama salvo que sea una corrección de lo que ya se está haciendo. Con GitHub Pages activo, `main` publica en cada push.
- **Lo acordado se escribe en el momento** en su documento (sin que lo pidan) y se respeta desde ese momento.
- **Duplicar es una señal**: si algo se copia a un tercer sitio, se construye el mecanismo que lo tenga una sola vez.

## Dónde se escribe cada cosa

| Qué | Dónde |
|---|---|
| Uso, despliegue, límites, créditos | `README.md` |
| Ideas y qué falta | `PENDIENTE.md` (empezar siempre leyéndolo) |
| Cómo añadir un juego, un hack o una plataforma, y lo aprendido con cada uno | `.claude/skills/nuevo-juego/` |
| Copias de seguridad y restauración | Repositorio privado `pokemon-locke-copias`, su `README.md` |
| Auditorías y hallazgos de seguridad | `privado/` (ignorado por git) |

`docs/` es la web publicada: ahí no va documentación, porque quedaría servida en la página.

## Seguridad

- El repositorio es público. No se versiona nada que describa cómo atacar la web o hacer trampas: en `PENDIENTE.md`, un commit o un PR solo cabe una descripción genérica del arreglo.
- Nunca se suben ROM, saves ni la clave secreta (`sb_secret_…`). La publicable sí puede ir en `docs/js/config.js`.
- **Supabase va en una cuenta propia del locke**, distinta de la de `daily-pwt` y `pokemon-heardle`: no usar aquí las claves, tokens ni proyectos de aquella, aunque estén en la máquina.
- Producción solo se toca con confirmación de Jose, una por operación.
- **Los logs, los saves y la clasificación solo los ven los administradores.** Una tabla nueva lleva RLS y la política de solo administradores; lo público sale únicamente por la vista `publico_config` (título y ajustes, sin datos de jugadores).

## Comandos

- `node herramientas/comprobar-juego.mjs ROM [PARTIDA.sav]`: qué funciona con un juego, qué falta y qué no cuadra. Lo primero al llegar una ROM nueva.
- `npm test`: lector de partidas y rastreador.
- `npm run test:e2e`: e2e con Playwright (chromium, webkit y móvil), en modo prueba y con un juego propio. No editar `docs/` mientras corren: se sirve en directo. La versión de Playwright va fijada a la de `daily-pwt` para compartir los navegadores descargados.
- `npm install && npm run construir`: regenera los ficheros generados.
- La web necesita un servidor HTTP (`python3 -m http.server -d docs`); con `docs/js/config.js` vacío arranca en modo prueba, sin Supabase.

## Trampas conocidas

- **Ficheros generados**: `servidor/2-funcion-locke.ts` y `docs/js/prueba/servidor.js` salen de `servidor/fuente/locke.ts` y `docs/js/nucleo/`. No se editan a mano; se regeneran al tocar esas fuentes, y la función hay que volver a desplegarla en Supabase.
- **Versión de los archivos**: `npm run construir` tras tocar cualquier script o estilo de `docs/`: pone `?v=…` en las páginas (`versiones.mjs`) y regenera los hilos de `docs/js/generado/`. Un hilo nuevo se añade en `construir.mjs`, porque los hilos no ven el mapa de versiones de la página.
- **No volver a melonDS**: con él, HeartGold/SoulSilver no pueden continuar una partida (el motivo, en `docs/js/emulador.js`). DeSmuME solo lee la partida al arrancar y con su ficha al final.
- **`docs/emulador/` y `docs/vendor/`** son código de terceros: los ajustes del emulador van en `docs/js/emulador.js`. El núcleo de `docs/emulador/cores` se genera con `herramientas/nucleo/compilar.sh`: no se cambia por el de EmulatorJS, que es un 50 % más lento con turbo.
- **GBA (3.ª generación)** se convierte al leer a la numeración de la web y al escribir se deshace (`docs/js/nucleo/gen3.js`): el resto del código no trata sus números internos. La consola de cada juego sale de `consolaDe`.
- **La ROM se identifica por su huella exacta**: otra versión o parche de Sacred Gold no entra.
- **`pokemon-locke-copias` depende del esquema**: al cambiar tablas, el cubo `partidas`, `jugadores.correo`, la tabla `randomizados` o la función `cuenta_de`, hay que actualizar allí `copiar.mjs` y `restaurar.mjs`.

## Cierre de cualquier cambio

`npm test` y `npm run test:e2e` completo en verde, ficheros generados al día y capturas si hay efecto visual. Después, informe breve a Jose y propuesta de mensaje de commit (sin mención a Claude), y esperar su confirmación.
