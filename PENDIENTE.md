# XDESEROS Locke · Ideas y pendientes

Lo que falta por hacer. El orden dentro de «Ideas» no indica prioridad: se hacen cuando toque. Al terminar algo, se quita de aquí y, si cambia el uso, se documenta en el `README.md`.

El repositorio es público: aquí no se detallan fallos de seguridad ni formas de hacer trampas.

## Antes del torneo

1. Desplegar en la cuenta de Supabase del locke y activar GitHub Pages (`README.md`).
2. Activar la copia de seguridad diaria (repositorio `pokemon-locke-copias`). Necesita el paso 1.
3. Probar con la ROM de Sacred Gold del torneo y 2 o 3 personas: guardar, cerrar, retomar, restaurar, capturas y muertes. La lectura de este hack no está probada con la ROM real.
4. Decidir si la clasificación la verá mucho público. Si es así, ponerle caché antes: se consulta cada 30 s por pestaña y el plan gratuito de Supabase incluye 5 GB de tráfico al mes.

## Ideas

**Nivel de protección del save y la ROM** (Jose, 23/12/2026): basta con que no estén al alcance de cualquiera que busque un poco. No se persigue impedírselo a quien sepa programar: se descartan ejecutar el juego en un servidor (coste y retardo), modificar el emulador para descifrar por trozos y ofuscar el código.

- **Quitar la barra inferior del emulador** (la del botón de play y demás). Por decidir: la página de juego dice que los controles se cambian con el icono del mando de esa barra, así que hace falta otro sitio para los controles y el volumen.
- **Página de juego sin scroll.** Las flechas de dirección no deben mover la página, y lo ideal es que quepa entera en la ventana, sin scroll.
- **Registrar más eventos.** Va antes que los avisos al jugador y que el aviso de cierre sin guardar, porque los dos se apoyan en estos eventos. Lista abierta:
  - combates contra entrenadores: inicio y resultado
  - combates contra líderes de gimnasio, distinguidos del resto
  - elección del inicial
  - primera vez que se tienen Poké Balls (desde ahí se puede capturar y cuentan las rutas)

  Vía prevista: leerlos de la memoria del juego, como ahora los salvajes; el inicial, del equipo, y las Poké Balls, de la mochila. Por comprobar con la ROM real: que se pueda saber qué entrenador es, y no solo que hay un combate.
- **Avisos al jugador en una esquina.** Una ventanita cuando pueda o tenga que hacer algo concreto; por ejemplo, al entrar por primera vez en una ruta donde aún no ha atrapado ningún Pokémon, avisar de que puede atrapar uno. No debe salir antes de tener Poké Balls. Regla (Jose, 23/12/2026): con Poké Balls, si falla el primer encuentro de la ruta, se pierde su captura; los encuentros anteriores a tenerlas no gastan la ruta. Por decidir: qué otros avisos hay. En 4.ª generación (Sacred Gold incluido) la web ya sabe en qué ruta está el jugador; en 5.ª, no.
- **Que el jugador no pueda sacar su save**, ni para modificarlo ni para adelantar la partida por su cuenta y ver combates futuros. Cifrar la partida en los envíos entre la web y el servidor, en los dos sentidos: es la parte prioritaria, porque el servidor no puede detectar lo que se juega fuera de la web. Aparte, reforzar en el servidor la detección de partidas manipuladas. El cifrado disuade, pero no lo impide del todo: el emulador corre en el navegador del jugador y necesita la partida descifrada (`README.md`, «Límites»). Detalle en `privado/save.md`, que no se sube.
- **Que el jugador no tenga la ROM randomizada.** Cada uno carga su ROM base y la web le aplica en memoria el randomizado, guardado como parche en un almacén privado del servidor. Se descarta guardar la ROM entera: sería distribuir el juego, y pesa mucho más. Como con el save, dificulta sacarla, pero no lo impide del todo. Previsto (Jose, 23/12/2026, sin cerrar): un randomizado distinto por jugador. Eso implica:
  - el panel de administración asigna a cada jugador su parche, y la huella que se comprueba es la de la ROM base, común a todos
  - por cada jugador se guardan la semilla, la configuración y la versión del randomizador, visibles solo para administradores: con eso y la misma ROM base se regenera su ROM. La copia de seguridad (`pokemon-locke-copias`) incluye esos datos en vez de los parches, que ocupan más. Por comprobar: que dos generaciones con la misma semilla den un archivo idéntico
  - la web usa el parche, no la semilla: randomizar en el navegador o en el servidor obligaría a portar el randomizador, y la semilla en manos del jugador le bastaría para generar su ROM en local
  - el parche no se cambia con la partida empezada
  - el parche se aplica en memoria en cada arranque y la ROM resultante no se guarda nunca en el navegador. Para no descargarlo cada vez, se guarda cifrado en el navegador y el servidor da la clave al iniciar sesión de juego

  Por comprobar antes de programarlo: que Sacred Gold randomizado se lea bien, y cuánto pesa cada parche. Con 30 jugadores tienen que caber junto a los saves en 1 GB (unos 17 MB por parche como mucho). Medir también el tiempo de arranque y la memoria, sobre todo en móvil.
- **Aviso al volver tras cerrar sin guardar.** Si lo último que registró el servidor es posterior a la última partida guardada, avisar a los administradores cuando el jugador vuelve a entrar y dejarlo en el registro. Es un aviso, no una sanción: también salta con un corte de luz o un cierre del navegador. Lo ven solo los administradores, en principio (Jose, 23/12/2026).
