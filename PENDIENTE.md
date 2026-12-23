# XDESEROS Locke · Ideas y pendientes

Lo que falta por hacer. El orden dentro de «Ideas» no indica prioridad: se hacen cuando toque. Al terminar algo, se quita de aquí y, si cambia el uso, se documenta en el `README.md`.

El repositorio es público: aquí no se detallan fallos de seguridad ni formas de hacer trampas.

## Antes del torneo

1. Desplegar en la cuenta de Supabase del locke y activar GitHub Pages (`README.md`).
2. Activar la copia de seguridad diaria (repositorio `pokemon-locke-copias`). Necesita el paso 1.
3. Probar con la ROM de Sacred Gold del torneo y 2 o 3 personas: guardar, cerrar, retomar, restaurar, capturas y muertes. La lectura de este hack no está probada con la ROM real.
4. Medir el rendimiento en 2 o 3 móviles reales con la ROM del torneo, antes de decir que se puede jugar en móvil: velocidad, sonido y memoria (en iPhone el navegador cierra la página si se pasa). Si va justo: probar con varios hilos, que en GitHub Pages necesitan un service worker para las cabeceras, y espaciar la lectura de memoria.
5. Decidir si la clasificación la verá mucho público. Si es así, ponerle caché antes: se consulta cada 30 s por pestaña y el plan gratuito de Supabase incluye 5 GB de tráfico al mes.

## Ideas

**Nivel de protección del save y la ROM** (Jose, 23/12/2026): basta con que no estén al alcance de cualquiera que busque un poco. No se persigue impedírselo a quien sepa programar: se descartan ejecutar el juego en un servidor (coste y retardo), modificar el emulador para descifrar por trozos y ofuscar el código.

- **Botones en pantalla para móvil** (Jose, 23/12/2026). Hace falta antes del torneo si alguien va a jugar en móvil: ahora solo se puede usar la pantalla táctil. Solo se muestran en dispositivos táctiles, no en ordenador. Los que trae EmulatorJS no salen con nuestro arranque automático y, si se activan, van encima del juego; mejor unos propios debajo de las dos pantallas, para no tapar la táctil.
- **Registrar más eventos.** Va antes que los avisos al jugador y que el aviso de cierre sin guardar, porque los dos se apoyan en estos eventos. Lista abierta:
  - combates contra entrenadores: inicio y resultado
  - combates contra líderes de gimnasio, distinguidos del resto
  - elección del inicial
  - objetos recogidos
  - primera vez que se tienen Poké Balls (desde ahí se puede capturar y cuentan las rutas)

  Vía prevista: leerlos de la memoria del juego, como ahora los salvajes; el inicial, del equipo, y las Poké Balls, de la mochila. Por comprobar con la ROM real: que se pueda saber qué entrenador es, y no solo que hay un combate.
- **Avisos al jugador en una esquina.** La ventanita ya está hecha (`docs/js/avisos.js`); falta decidir y lanzar los avisos. Una ventanita cuando pueda o tenga que hacer algo concreto; por ejemplo, al entrar por primera vez en una ruta donde aún no ha atrapado ningún Pokémon, avisar de que puede atrapar uno. No debe salir antes de tener Poké Balls. Regla (Jose, 23/12/2026): con Poké Balls, si falla el primer encuentro de la ruta, se pierde su captura; los encuentros anteriores a tenerlas no gastan la ruta. Por decidir: qué otros avisos hay. En 4.ª generación (Sacred Gold incluido) la web ya sabe en qué ruta está el jugador; en 5.ª, no.
- **Más iconos en el registro de administración.** Los de Pokémon ya están (`docs/js/iconos.js`, también en el equipo de cada guardado). Faltan objetos recogidos, entrenadores y medallas: los dos primeros necesitan antes registrar esos eventos (ver «Registrar más eventos»). En `daily-pwt` hay ya objetos (`public/sprites/items`) y entrenadores de 5.ª generación; los de HeartGold/SoulSilver hay que buscarlos. Las imágenes se guardan en este repositorio, sin depender de otra web al usarlo.
- **Que el jugador no pueda sacar su save**, ni para modificarlo ni para adelantar la partida por su cuenta y ver combates futuros. Cifrar la partida en los envíos entre la web y el servidor, en los dos sentidos: es la parte prioritaria, porque el servidor no puede detectar lo que se juega fuera de la web. Aparte, reforzar en el servidor la detección de partidas manipuladas. El cifrado disuade, pero no lo impide del todo: el emulador corre en el navegador del jugador y necesita la partida descifrada (`README.md`, «Límites»). Detalle en `privado/save.md`, que no se sube.
- **Que el jugador no tenga la ROM randomizada.** Cada uno carga su ROM base y la web le aplica en memoria el randomizado, guardado como parche en un almacén privado del servidor. Se descarta guardar la ROM entera: sería distribuir el juego, y pesa mucho más. Como con el save, dificulta sacarla, pero no lo impide del todo. Previsto (Jose, 23/12/2026, sin cerrar): un randomizado distinto por jugador. Eso implica:
  - el panel de administración asigna a cada jugador su parche, y la huella que se comprueba es la de la ROM base, común a todos
  - por cada jugador se guardan la semilla, la configuración y la versión del randomizador, visibles solo para administradores: con eso y la misma ROM base se regenera su ROM. La copia de seguridad (`pokemon-locke-copias`) incluye esos datos en vez de los parches, que ocupan más. Por comprobar: que dos generaciones con la misma semilla den un archivo idéntico
  - la web usa el parche, no la semilla: randomizar en el navegador o en el servidor obligaría a portar el randomizador, y la semilla en manos del jugador le bastaría para generar su ROM en local
  - el parche no se cambia con la partida empezada
  - el parche se aplica en memoria en cada arranque y la ROM resultante no se guarda nunca en el navegador. Para no descargarlo cada vez, se guarda cifrado en el navegador y el servidor da la clave al iniciar sesión de juego

  Por comprobar antes de programarlo: que Sacred Gold randomizado se lea bien, y cuánto pesa cada parche. Con 30 jugadores tienen que caber junto a los saves en 1 GB (unos 17 MB por parche como mucho). Medir también el tiempo de arranque y la memoria, sobre todo en móvil.
- **Aviso al volver tras cerrar sin guardar.** Si lo último que registró el servidor es posterior a la última partida guardada, avisar a los administradores cuando el jugador vuelve a entrar y dejarlo en el registro. Es un aviso, no una sanción: también salta con un corte de luz o un cierre del navegador. Lo ven solo los administradores, en principio (Jose, 23/12/2026).

- **Ruleta de premios y wondertrade** (Jose, 23/12/2026; más adelante, detalle por definir). Se podrán usar tras ciertos puntos de la partida, se verán en la web, y la propia web meterá el premio o el Pokémon en el save, como con PKHeX. A tener en cuenta:
  - lo hace el servidor sobre la última partida guardada, nunca el navegador, y queda en el registro
  - solo con el juego cerrado: si está abierto, su siguiente guardado pisaría el premio. El jugador lo recibe al volver a entrar
  - falta escribir en el save (hoy solo se lee): Pokémon a una caja, objetos a la mochila, y recalcular las sumas de control. Se guarda copia antes, como en cualquier partida
  - el wondertrade cambia dos partidas a la vez: o se aplican las dos o ninguna
  - los puntos de control salen de los eventos (ver «Registrar más eventos»), y la detección de partidas manipuladas tiene que reconocer estos cambios como propios
  - por definir: qué premios hay, qué puntos los dan, y cómo cuentan en vidas y capturas los Pokémon recibidos

## Otras plataformas (valorado el 23/12/2026, sin probar)

- **GBA**: viable, la primera después de DS. EmulatorJS ya trae núcleo de GBA; falta el lector de saves y de memoria de 3.ª generación.
- **Fangames de RPG Maker XP**: viable como proyecto aparte. Mejor un complemento para Pokémon Essentials que envíe los eventos y el save al servidor que emularlos en el navegador, que exige ajustes por juego. Se jugaría en Windows y hacen falta los scripts del fangame.
- **3DS**: viable solo como programa de escritorio, a partir de un emulador de código abierto modificado para leer la memoria y hablar con el servidor. Es la más cara: instaladores, actualizaciones y lector de 6.ª y 7.ª generación. En navegador se descarta: no hay un emulador web que sirva para jugar y portarlo no daría rendimiento.
