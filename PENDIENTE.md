# XDESEROS Locke · Ideas y pendientes

Lo que falta por hacer. El orden dentro de «Ideas» no indica prioridad: se hacen cuando toque. Al terminar algo, se quita de aquí y, si cambia el uso, se documenta en el `README.md`.

El repositorio es público: aquí no se detallan fallos de seguridad ni formas de hacer trampas.

## Antes del torneo

1. Entrada con Google (abajo, «Cuentas con Google»). Va antes de desplegar: cambia cómo se crean las cuentas.
2. Desplegar en la cuenta de Supabase del locke (`README.md`).
3. Activar la copia de seguridad diaria (repositorio `pokemon-locke-copias`). Necesita el paso 2.
4. Probar con la ROM de Sacred Gold del torneo y 2 o 3 personas: guardar, cerrar, retomar, restaurar, capturas y muertes. La lectura de este hack no está probada con la ROM real.
5. Medir el rendimiento en 2 o 3 móviles reales con la ROM del torneo, y de paso que los botones en pantalla resulten cómodos, antes de decir que se puede jugar en móvil: velocidad, sonido y memoria (en iPhone el navegador cierra la página si se pasa). Si va justo: probar con varios hilos, que en GitHub Pages necesitan un service worker para las cabeceras, y espaciar la lectura de memoria.
6. Decidir si la clasificación la verá mucho público. Si es así, ponerle caché antes: se consulta cada 30 s por pestaña y el plan gratuito de Supabase incluye 5 GB de tráfico al mes.

## Cuentas con Google

Decidido (Jose, 24/12/2026): los jugadores entran con su cuenta de Google, como en `daily-pwt`. Sustituye al nombre y código de ahora.

- Solo entra quien los administradores hayan dado de alta antes, por su correo. Esos son los jugadores del locke; con cualquier otra cuenta de Google no se crea nada ni se puede jugar.
- La comprobación la hace el servidor con el correo verificado por Google. La página solo enseña el mensaje.
- Los correos son datos personales: solo los ven los administradores, y no salen en ninguna vista `publico_*`.
- En la ficha de cada jugador, los administradores cargan también su ROM randomizada. Se guarda como parche sobre la ROM base, no entera (abajo, «Que el jugador no tenga la ROM randomizada»).
- Usar el botón oficial de Google con `signInWithIdToken`, como `daily-pwt` (su DEC-70). El cliente de Google es uno propio del locke, no el de `daily-pwt`: lo crea Jose, y también se usa en la cuenta de Supabase del locke.
- `pokemon-locke-copias` restaura hoy las cuentas con código: hay que cambiarlo a la vez.
- Los administradores entran también con Google.
- El nombre público de cada jugador lo pone el administrador al darlo de alta.

## Ideas

**Nivel de protección del save y la ROM** (Jose, 23/12/2026): basta con que no estén al alcance de cualquiera que busque un poco. No se persigue impedírselo a quien sepa programar: se descartan ejecutar el juego en un servidor (coste y retardo), modificar el emulador para descifrar por trozos y ofuscar el código.

- **Comprobar con la ROM los eventos nuevos.** Ya se registran (`docs/js/nucleo/rastreador.js`): inicial, primeras Poké Balls, objetos (encontrados o comprados) y combates contra entrenadores, con su equipo y su resultado. Solo están probados con memoria fabricada. Mirar en Sacred Gold:
  - que la mochila y la lista de entrenadores vencidos están donde en HeartGold; si la mochila no cuadra, no se registra ningún objeto
  - que el hack conserva los números de los entrenadores, porque de ahí salen los nombres de líderes, Alto Mando y rival (`docs/js/nucleo/entrenadores.js`). Al resto se le nombra por su número
  - que al guardar, cerrar en cuanto la web lo dé por guardado y volver, el juego no diga que la partida está corrupta. El fallo que lo causaba está corregido con partidas fabricadas
  - que un combate perdido, uno doble y una revancha por teléfono salen bien
  - si hay demasiados sucesos de objetos en el registro

  En Platino y Diamante/Perla no se sabe a qué entrenador se ha ganado, y en 5.ª generación tampoco se registran objetos ni Poké Balls: falta buscar dónde los guarda cada juego. No hacen falta para el primer torneo.
- **Más avisos al jugador en una esquina.** Ya hay uno: al llegar a una ruta donde aún puede capturar (una vez por sesión y ruta, y solo si tiene o ha tenido Poké Balls). Regla (Jose, 23/12/2026): con Poké Balls, si falla el primer encuentro de la ruta, se pierde su captura; los encuentros anteriores a tenerlas no gastan la ruta. El rastreador marca ese primer encuentro (`primero` en el evento `salvaje`) y el servidor devuelve las rutas gastadas al entrar.
  - Solo avisa en HeartGold/SoulSilver y donde salen salvajes andando (`SALVAJES_HGSS`), para no hacerlo en cada pueblo. Pescar o surfear en otro sitio también gasta su captura, sin aviso previo.
  - Un encuentro gasta la ruta aunque se reinicie sin guardar o se restaure una partida anterior: si no, bastaría con reiniciar para repetirlo.
  - Comprobar con la ROM que los mapas con salvajes son los mismos en Sacred Gold.
  - Por decidir (Jose): qué otros avisos hay, por ejemplo al perder la captura de una ruta, y qué pasa con repetidos, variocolores, regalos y huevos.
- **Que el jugador no pueda sacar su save.** El cifrado de la partida en los envíos, en los dos sentidos, ya está (`docs/js/nucleo/cifrado.js`). La detección de partidas manipuladas en el servidor, también (`docs/js/nucleo/comparar.js`): falta comprobar con la ROM que el juego normal no da falsos avisos. El cifrado disuade, pero no lo impide del todo: el emulador corre en el navegador del jugador y necesita la partida descifrada (`README.md`, «Límites»). Detalle en `privado/save.md`, que no se sube.
- **Que el jugador no tenga la ROM randomizada.** Cada uno carga su ROM base y la web le aplica en memoria el randomizado, guardado como parche en un almacén privado del servidor. Se descarta guardar la ROM entera: sería distribuir el juego, y pesa mucho más. Como con el save, dificulta sacarla, pero no lo impide del todo. Previsto (Jose, 23/12/2026, sin cerrar): un randomizado distinto por jugador. Eso implica:
  - el panel de administración asigna a cada jugador su parche, y la huella que se comprueba es la de la ROM base, común a todos
  - por cada jugador se guardan la semilla, la configuración y la versión del randomizador, visibles solo para administradores: con eso y la misma ROM base se regenera su ROM. La copia de seguridad (`pokemon-locke-copias`) incluye esos datos en vez de los parches, que ocupan más. Por comprobar: que dos generaciones con la misma semilla den un archivo idéntico
  - la web usa el parche, no la semilla: randomizar en el navegador o en el servidor obligaría a portar el randomizador, y la semilla en manos del jugador le bastaría para generar su ROM en local
  - el parche no se cambia con la partida empezada
  - el parche se aplica en memoria en cada arranque y la ROM resultante no se guarda nunca en el navegador. En el navegador quedan solo la ROM base y un parche: el nuevo sustituye al anterior, para que no se acumulen. Para no descargarlo cada vez, se guarda cifrado en el navegador y el servidor da la clave al iniciar sesión de juego

  Por comprobar antes de programarlo: que Sacred Gold randomizado se lea bien, y cuánto pesa cada parche. Con 30 jugadores tienen que caber junto a los saves en 1 GB (unos 17 MB por parche como mucho). Medir también el tiempo de arranque y la memoria, sobre todo en móvil.

- **Ruleta de premios y wondertrade** (Jose, 23/12/2026; más adelante, detalle por definir). Se podrán usar tras ciertos puntos de la partida, se verán en la web, y la propia web meterá el premio o el Pokémon en el save, como con PKHeX. A tener en cuenta:
  - lo hace el servidor sobre la última partida guardada, nunca el navegador, y queda en el registro
  - solo con el juego cerrado: si está abierto, su siguiente guardado pisaría el premio. El jugador lo recibe al volver a entrar
  - falta escribir en el save (hoy solo se lee): Pokémon a una caja, objetos a la mochila, y recalcular las sumas de control. Se guarda copia antes, como en cualquier partida
  - el wondertrade cambia dos partidas a la vez: o se aplican las dos o ninguna
  - los puntos de control salen de los eventos (ver «Comprobar con la ROM los eventos nuevos»), y la detección de partidas manipuladas tiene que reconocer estos cambios como propios
  - por definir: qué premios hay, qué puntos los dan, y cómo cuentan en vidas y capturas los Pokémon recibidos

## Otras plataformas (valorado el 23/12/2026, sin probar)

- **GBA**: viable, la primera después de DS. EmulatorJS ya trae núcleo de GBA; falta el lector de saves y de memoria de 3.ª generación.
- **Fangames de RPG Maker XP**: viable como proyecto aparte. Mejor un complemento para Pokémon Essentials que envíe los eventos y el save al servidor que emularlos en el navegador, que exige ajustes por juego. Se jugaría en Windows y hacen falta los scripts del fangame.
- **3DS**: viable solo como programa de escritorio, a partir de un emulador de código abierto modificado para leer la memoria y hablar con el servidor. Es la más cara: instaladores, actualizaciones y lector de 6.ª y 7.ª generación. En navegador se descarta: no hay un emulador web que sirva para jugar y portarlo no daría rendimiento.
