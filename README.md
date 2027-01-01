# XDESEROS · Locke comunitario

Web para jugar un locke de Pokémon (Nintendo DS y Game Boy Advance) desde el navegador, con las partidas guardadas en el servidor, y clasificación y registro solo para administradores.

| Página | Para quién |
|---|---|
| `index.html` | La dirección principal: lleva a `jugar.html` |
| `jugar.html` | Jugadores, con su cuenta de Google |
| `admin.html` | Administradores: registro, clasificación (vidas, medallas y capturas por ruta), jugadores, partidas y ajustes. El enlace del menú solo les sale a ellos, después de entrar |
| `privacidad.html` | Política de privacidad, enlazada en el pie. Hay que actualizarla si cambia qué datos se guardan o quién los ve |

En móviles y tabletas, la página de juego pone los botones de la consola en pantalla (en ordenador se juega con teclado o mando) y agrupa volumen, controles, turbo y cierre en «Ajustes». Al cerrar el juego vuelve la cabecera, con «Administración» (si se es administrador) y «Salir». El turbo pide ×3, pero solo acelera lo que dé el procesador: en un móvil que va justo a velocidad normal no se nota. No es un fallo ni depende del refresco de la pantalla.

## 1. Publicar la web en GitHub Pages
1. Crea un repositorio **público** en https://github.com/new (GitHub Pages gratis lo necesita público).
2. En el repositorio vacío, pulsa **uploading an existing file** y arrastra **el contenido** de esta carpeta (no la carpeta en sí). Pulsa **Commit changes**.
3. Ve a **Settings > Pages**. En *Source* deja **Deploy from a branch**, elige la rama **main** y la carpeta **/docs**, y pulsa **Save**.
4. En un par de minutos la web estará en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPOSITORIO/`.

En este punto ya funciona en **modo prueba**: cada visitante juega solo en su navegador, no hay contraseñas y nadie ve lo de los demás.

> **No subas nunca la ROM ni partidas `.sav` al repositorio.** Cada jugador carga su propia ROM y la web comprueba que sea la correcta.

## 2. Activar el locke real con Supabase
### Base de datos
1. Crea una cuenta y un proyecto gratis en https://supabase.com
2. En **SQL Editor**, pega entero `servidor/1-base-de-datos.sql` y pulsa **Run**.

### Función del servidor
1. En **Edge Functions**, crea una función desde el editor.
2. Llámala exactamente `locke`, borra el ejemplo, pega entero `servidor/2-funcion-locke.ts` y despliega. No hay que configurar claves.
3. En los ajustes de la función, desactiva **Verify JWT with legacy secret**. La función ya comprueba por su cuenta quién llama, y esa comprobación previa rechaza las sesiones de los proyectos con claves nuevas.

### Entrada con Google
Jugadores y administradores entran con su cuenta de Google. Solo pasan los correos dados de alta.
1. En https://console.cloud.google.com crea un proyecto para el locke. En **Google Auth Platform**, rellena la marca (página principal, la dirección de la web; política de privacidad, la misma dirección con `privacidad.html`; dominio autorizado, `quimikuaxh.github.io`) y el público **Externo**, y pulsa **Publicar aplicación** (sin publicar, solo entran los correos que pongas como usuarios de prueba).
2. En **Clientes**, crea uno de tipo **Aplicación web** y pon en **Orígenes autorizados de JavaScript** `https://quimikuaxh.github.io`. No hace falta ninguna URI de redirección. Apunta el identificador y el secreto.
3. En Supabase, en **Authentication > Sign In / Providers**:
   - activa **Google** con ese identificador y ese secreto
   - desactiva **Email**: nadie entra con contraseña
   - desactiva **Allow new users to sign up**: así una cuenta de Google que no esté dada de alta no crea nada

### Administradores
1. En **Authentication > Users**, añade un usuario con el correo de Google del administrador, marcado como confirmado. Pide una contraseña: pon una larga cualquiera, no se usa.
2. En **SQL Editor** ejecuta, con ese correo:
   ```sql
   select public.hacer_admin('tu@correo.com');
   ```
3. Repite con cada administrador. Si alguno también juega, dalo de alta además como jugador con el mismo correo.

### Conectar la web
En GitHub, abre `docs/js/config.js`, pulsa el lápiz y rellena:
- `SUPABASE_URL`: la dirección del proyecto (`https://….supabase.co`)
- `CLAVE_PUBLICA`: la clave **publicable** (`sb_publishable_…`)
- `CLIENTE_GOOGLE`: el identificador del cliente de Google (`….apps.googleusercontent.com`)

Estos tres datos pueden estar en un repositorio público. La clave **secreta** de Supabase (`sb_secret_…`) y el secreto de Google no deben estar en ningún archivo.

Guarda con **Commit changes**. Cuando desaparezca la franja de «Modo prueba», la web ya usa el servidor.

### Preparar el locke
Entra en `admin.html`:
1. **Ajustes del locke**: elige el archivo de la ROM (`.nds` o `.gba`) y las vidas. El archivo no se sube; solo se guarda su huella.
2. **Jugadores**: da de alta a cada uno con su nombre, que es el que sale en la clasificación, y su correo de Google. El correo solo lo ven los administradores. Si te equivocas, cámbialo desde su ficha: el anterior deja de servir.
3. Si se juega con randomizado, en la ficha de cada jugador, **ROM randomizada**: elige la suya, hecha a partir de la ROM del locke.

### ROM randomizada
- Cada jugador puede tener una distinta. Todos eligen en su navegador la misma ROM del locke, sin randomizar, y la web la convierte en la suya al arrancar.
- La ROM no se sube: el navegador del administrador la compara con la del locke y sube solo los cambios (el parche), cifrados. En el navegador del jugador quedan la ROM del locke y el parche, también cifrado, pero nunca la ROM randomizada.
- Quien no tenga, juega con la ROM del locke tal cual. Si unos tienen y otros no, la lista de jugadores marca «Sin randomizar».
- Con la partida empezada no se puede cambiar. Si hace falta, hay que borrarle antes la partida.
- Si se cambia la ROM del locke, hay que volver a cargarlas todas.
- **Guarda los archivos `.nds` randomizados**: la copia de seguridad no los incluye. También salen al exportar los datos. Se descartó apuntar la semilla y los ajustes en la web: no los necesita, y guardar el archivo es más seguro que confiar en regenerarlo igual.

### Al terminar: exportar y empezar otro locke
La web se usa por ediciones: se juega un locke, se termina y el siguiente empieza de cero. Las dos cosas están al final de **Ajustes del locke**.
- **Exportar los datos** (opcional): descarga un `.zip` con todo o solo con una parte.
  - *Registro*: sucesos, capturas y muertes, en `.csv` para Excel
  - *Partidas*: las `.sav` que se conservan de cada jugador
  - *Jugadores*: nombre, correo, vidas, medallas y tiempo, en `.csv`
  - *ROM randomizadas*: un parche `.bps` por jugador. Con la ROM del locke y un programa como Floating IPS sale su `.nds`. Enteras serían varios GB
- **Empezar otro locke**: borra jugadores y sus cuentas, partidas, ROM randomizadas y registro. Se conservan los administradores (aunque también jugaran), las cartas, la ruleta y los ajustes, menos la ROM, que se elige de nuevo (ver «Cartas y ruleta de un locke a otro»). No se puede deshacer y pide escribir el título del locke. Si se corta a medias, se repite. Las copias diarias tampoco sustituyen a la exportación: caducan a los 14 días.

## Cómo funciona el seguimiento
- **Las medallas y capturas de la clasificación** salen de la partida guardada dentro del juego. Si alguien captura y reinicia sin guardar, la captura queda en el registro de administradores, pero no en la clasificación.
- **Muertes**: se cuentan en directo cuando un miembro del equipo llega a 0 PS, aunque después no se guarde. Cada Pokémon quita como mucho una vida. En la ficha del jugador se puede anular una muerte.
- **Muertes que no cuentan**: en «Ajustes del locke» se elige desde cuántas medallas quitan vida las muertes (lo normal, desde la primera; también puede ser desde el principio) y si dejan de quitarla al pasarse la liga. Se mira la partida en el momento de la muerte: el combate del líder que cierra la zona inicial tampoco cuenta, y el del Campeón sí. En HeartGold/SoulSilver la liga es la de Johto, así que Kanto queda fuera; en Boundless Black 2, que tiene dos, es la segunda, con Lance. Las que no cuentan salen en el registro como «Muerte (no cuenta)», y ese Pokémon se puede seguir usando: si vuelve a caer cuando ya cuentan, quita vida. Cambiar el ajuste no revisa las muertes ya registradas.
- **Muertos que pelean**: si un jugador revive a un Pokémon cuya muerte contó y combate con él, les llega una notificación a los administradores y queda en el registro como «Pelea un muerto». Llevarlo en el equipo sin que pelee no avisa. Se sabe porque gasta PP, pierde vida en un combate o vuelve a caer, y suele llegar al acabar el combate. Si sale y se retira sin atacar ni recibir daño, no se detecta. Tampoco avisa con muertes anuladas ni donde las muertes no cuentan.
- **Level cap**: si un jugador combate con un Pokémon que pasa del nivel máximo, le sale un aviso en el juego, les llega una notificación a los administradores y queda en el registro como «Supera el level cap». Se repite en cada combate. No se impide combatir ni quita vida.
  - El máximo es el nivel del Pokémon más alto del próximo líder o miembro del Alto Mando, leído de la ROM con la que juega cada uno, también si es randomizada. Tener justo ese nivel vale.
  - Cuenta el nivel con el que empieza el combate: lo que suba durante él no avisa hasta el siguiente.
  - Contra un líder o miembro del Alto Mando manda el suyo. En los demás combates, si hay varios que se pueden hacer en distinto orden (Fredo, Yasmina y Aníbal; todo Kanto menos Azul), el más alto de ellos, hasta ganarles a todos: así el máximo no baja al conseguir una medalla.
  - En la liga va combate a combate; los de fuera se miden con el primero (en Negro/Blanco, donde el Alto Mando va en cualquier orden, con el más alto). El último es Lance, N y Ghechis en Negro/Blanco, o Iris en Negro 2/Blanco 2. Después, en HeartGold/SoulSilver sigue Kanto; tras Azul, o tras la liga en los demás, ya no hay máximo.
  - En Negro 2/Blanco 2, desde la octava medalla hasta la liga el máximo es el de Acromo y Ghechis (52). Solo vale en el modo normal: en el modo Desafío los rivales tienen más nivel del que dice la ROM y el máximo saldría bajo.
  - Se sabe que combate porque gasta PP o pierde vida: puede avisar en pleno combate o al acabar. Ir en el equipo, ganar experiencia con Repartir Experiencia o salir y retirarse sin atacar ni recibir daño no avisa.
  - El jugador lo ve siempre en la esquina superior izquierda del juego: 10 segundos completo, con quién lo marca, y después solo el número (al pulsarlo se despliega). Se despliega solo cada vez que cambia. En un combate enseña el que manda en él, así que contra un líder o en la liga puede cambiar al empezar. Sin máximo no sale.
  - En Esmeralda va líder a líder, y en la liga combate a combate hasta Plubio. Máximo queda fuera.
  - En Rojo Fuego/Verde Hoja va líder a líder, y en la liga combate a combate hasta el Campeón. Las Islas Sete y la segunda liga no tienen máximo.
  - En Platino va líder a líder (Roco, Gardenia, Fantina, Brega, Mananti, Acerón, Inverna y Lectro), y en la liga combate a combate hasta Cintia. Las revanchas y la Zona de Combate no tienen máximo.
  - En Boundless Black 2 va por Teselia como en Negro 2/Blanco 2 hasta Iris, y sigue por Johto: Aníbal, Yasmina, Morti y Pegaso, Antón, Blanca, Fredo y Débora, el Alto Mando de Johto y Lance. Solo vale en la dificultad normal del hack.
  - Solo en los [juegos completos](#juegos-compatibles) y sus hacks.
- **Salvajes**: se apuntan al empezar el combate y, al acabar, si se capturó, se debilitó o se escapó.
- **Qué captura vale**: la web lo anota para los administradores, no impide capturar.
  - *Primer salvaje de la ruta*, desde que se tienen Poké Balls. Si no se captura, la ruta queda gastada.
  - *Repetidos*: si ya se ha tenido alguno de su línea evolutiva, vivo o muerto, no cuenta como primero y la ruta sigue libre. Si aun así se captura, la gasta.
  - *Variocolores*: se pueden capturar siempre. Si es el primero de la ruta, la gasta.
  - *Regalos y huevos*: valen, no gastan la ruta y no tienen aviso.
  - Cualquier otra captura sale en el registro con «OJO: la captura de esta ruta ya estaba gastada», y al jugador le sale un aviso en el juego al capturar.
  - Las líneas evolutivas son las originales: si una ROM randomizada cambia las evoluciones, no se tiene en cuenta.
- **Cierres**: si el jugador cierra la pestaña se apunta al momento. Si se va la luz, a los 3 minutos sin señal.
- **Borrar la partida**: el jugador puede borrar la suya antes de empezar a jugar («Borrar mi partida»), y un administrador la de cualquiera desde su ficha («Borrar partida»). El juego empieza de cero y desaparecen sus medallas y capturas de la clasificación, pero las muertes, las rutas gastadas y el registro se quedan. No se puede deshacer desde la web, solo con la copia de seguridad diaria. Con el locke cerrado, los jugadores no pueden. «Empezar de cero», en la ficha, borra además las muertes y libera las rutas.
- **Guardado a medias**: los juegos de 4.ª generación guardan en dos pasos. La web espera a que terminen los dos antes de enviar la partida y avisa si se intenta cerrar antes; si se enviara a medias, el juego la daría por corrupta.
- **Partidas manipuladas**: al guardar, el servidor compara la partida con la anterior y con lo registrado. Si algo no cuadra, el registro lo marca con «OJO» y dice qué es. Es un aviso para que lo mire un administrador, no una prueba ni una sanción: la partida se guarda igual.
- **Salir sin guardar**: si el jugador avanzó en el juego y se fue sin guardar, cuando vuelve a entrar sale «Salió sin guardar» en el registro, con el tiempo perdido y lo que había pasado. Es un aviso, no una sanción: también salta con un corte de luz. Con menos de 2 minutos sin guardar y sin nada registrado, no avisa.

## Objetos iniciales
En **Ajustes del locke > Objetos con los que se empieza** se ponen hasta 20 objetos distintos y su cantidad (999 como mucho), por ejemplo 999 Caramelos Raros y 5 Escamas Corazón. Cada jugador los recibe una vez por partida, sin hacer nada en el panel: se escriben en su partida guardada, no en la ROM, así que tiene que guardar por primera vez, cerrar el juego y volver a entrar. Un aviso se lo recuerda. Si borra la partida y empieza otra, los recibe de nuevo. Cambiar la lista no afecta a quien ya los tiene. Las partidas empezadas antes de ponerla también los reciben. Si ya lleva alguno de esos objetos, se le suman los que quepan. Restaurar una partida anterior a la entrega no los devuelve: se dan entonces con una carta.

### Cartas y ruleta de un locke a otro
Al empezar otro locke siguen ahí. Con la ROM nueva elegida, la pestaña **Premios** marca «Sin adaptar», con el motivo, lo que no vale en ese juego. **No sale en los cofres ni en la ruleta** hasta que se cambia y se guarda; lo demás sigue igual.
- No vale un objeto o un Pokémon que no existe en ese juego, más cantidad de la que cabe, o un tipo de premio que ahí no funciona.
- Una **MT concreta** se marca siempre al cambiar de juego, porque el mismo número puede enseñar otro ataque. Si vale como está, «Dejar así». Con otra ROM del mismo juego no se marca, y las de la lista «MT» y los objetos iniciales tampoco.
- Los **premios por entrenador** de otro juego se ven como «de otro juego» y no se dan hasta elegir a alguien de este.
- Los **objetos iniciales** que no existen no se dan, y Ajustes avisa de cuáles son. Los demás, sí.

**Guardar o cargar la configuración** (en Ajustes del locke): un archivo `.json` con las partes que se marquen, para guardarlo o llevarlo a otra instalación.
- Lleva las cartas con sus imágenes y las probabilidades del cofre, la ruleta, los premios por medalla y entrenador, y las vidas, reglas, turbo, «Mis Pokémon» y objetos iniciales. No lleva el título, la ROM ni nada de los jugadores.
- Al cargarlo, las cartas y la ruleta se añaden a las que hay, sin repetir las iguales, o las sustituyen. Los premios por medalla y entrenador y los ajustes siempre se sustituyen. Quien ya tiene una carta la conserva.
- Se comprueba entero antes de guardar: si algo está mal, dice qué y no cambia nada. Vale el de un locke con otro juego: se marca lo que haya que adaptar.

## Cofres, ruleta y wondertrade
Los administradores dan cofres; de cada uno salen cartas, que el jugador guarda y usa cuando quiere. Todo está en la pestaña **Premios** del panel.
1. **Leer los ataques y habilidades**: se hace solo al elegir la ROM del locke o cargar una randomizada. Si falta alguna, la pestaña lo pide. Salen de la ROM con la que juega cada uno, y sin ellos no funcionan el wondertrade ni los premios de Pokémon.
2. **Crear cartas**: nombre, texto (vacío, dice lo que da), color, rareza y qué da (ver «Qué puede dar una carta»). Cambiar o borrar una carta no toca las que ya están repartidas.
3. **Dar cofres** a uno, a varios o a todos. Cuántas cartas salen de cada cofre se elige en la misma pestaña (3 por defecto) y el jugador se las queda todas. La probabilidad de cada rareza (normal, rara, épica y legendaria) se pone ahí mismo, en porcentajes que suman 100; por defecto, 60, 25, 10 y 5. Para cada carta se sortea primero la rareza, entre las que tienen cartas, y luego una de las suyas: así, crear más cartas normales no hace más difíciles las legendarias. No se repite ninguna mientras haya otras.

El jugador los ve en la página de jugar, antes de abrir el juego. A tener en cuenta:
- Se usan **con el juego cerrado** y el premio se escribe en su última partida guardada: si estuviera abierto, el siguiente guardado lo pisaría. Si algo falla (no hay sitio, aún no ha guardado…), la carta no se gasta. Usarla no se puede deshacer; un administrador puede restaurar la partida anterior, pero la carta sigue gastada.
- Los **Pokémon de premio** llegan al PC a nivel 1, con los 4 primeros ataques que su especie aprende por nivel y su primera habilidad, en la ROM de ese jugador. Es así siempre, sin elegirlos, para que valgan también en las randomizadas. Cuentan como los regalos: no gastan ruta, y si mueren quitan vida.
- **Variocolor**: conserva sexo, naturaleza, habilidad, nivel y ataques. No vale para muertos ni huevos.
- Los premios quedan en el registro y no hacen saltar los avisos de partida manipulada.
- Funciona en los [juegos completos](#juegos-compatibles). En los demás juegos, solo las cartas de vidas y rutas.
- No se pueden dar objetos clave, cartas del juego ni MO.

### Qué puede dar una carta
| Qué da | Opciones |
|---|---|
| Objetos y dinero | Todo, uno a elegir o uno al azar. Para quien la usa, para otro jugador o para los dos |
| Un Pokémon | Uno concreto, uno al azar de todos (con, sin o solo legendarios), o de una lista de 2 a 24: a elegir o al azar |
| Variocolor, naturaleza o habilidad | El jugador elige uno de los suyos que siga vivo. La naturaleza, a elegir, al azar o fija; la habilidad, la otra de su especie en su ROM |
| Revivir | Elige un muerto que siga en su partida guardada: vuelve a contar como vivo y se cura. La vida perdida solo se recupera si se marca |
| Vidas | Ganar o perder. También dar una a otro jugador, si le queda al menos una |
| Repetir la captura de una ruta | Con lo próximo que salga o, si se marca, solo de una captura fallida y con el mismo Pokémon |
| Cofres, tiradas o wondertrades | Cuántos y, en los cofres, de cuántas cartas |
| Una cosa al azar | Entre 2 y 10 resultados de objetos, vidas, cofres y demás, o nada. Lo que sale queda escrito en la carta: si falla al aplicarlo, no se puede volver a tirar |
| Lo aplica la administración | Para lo que la web no puede hacer sola. Al usarla llega una notificación |

- **Listas de objetos**: donde se pone un objeto, también en los iniciales, se puede escribir «Lista: Bayas», MT, piedras evolutivas, objetos evolutivos, competitivos, medicinas, vitaminas, Poké Balls, fósiles o cualquier objeto. «La mejor poción que se puede comprar» depende de las medallas del jugador. Al elegir una MT solo salen las que no tiene. Están en `docs/js/nucleo/listas.js`.
- **Legendarios de portada** (Mewtwo, Lugia, Ho-Oh, Kyogre, Groudon, Rayquaza, Dialga, Palkia, Giratina, Reshiram, Zekrom y Kyurem; en Boundless Black 2, también Xerneas, Yveltal, Solgaleo, Lunala, Necrozma, Zacian, Zamazenta, Koraidon y Miraidon): no son legales. No salen al azar ni en el wondertrade, y no se pueden poner en un premio. Los demás, sí.
- **Repetir una ruta en el registro**: la carta queda apuntada con la ruta. El siguiente salvaje que cuente sale como el de la ruta y su captura no se marca con «OJO». Con la de «mismo Pokémon», solo vale esa especie en esa ruta y una vez: capturar otro allí sí se marca. No distingue los Pokémon estáticos.

**Imagen propia**: cada carta puede llevar la suya, que se elige en el editor (PNG, JPEG o WebP) y sustituye al icono de lo que da. El navegador la reduce a 640 píxeles de lado y unos 140 KB como mucho. Las imágenes van en la tabla `dibujos`, no en la carta, y cada una se guarda una sola vez: `id` es la huella de sus datos. Cada navegador se queda con una copia (`docs/js/dibujos.js`) para bajarla solo la primera vez: el plan gratuito de Supabase da 5 GB de descarga al mes. Quien ya tiene una carta conserva la imagen con la que le salió; las que no usa nadie se borran solas al guardar o borrar cartas. Los premios de la ruleta no llevan imagen.

**Ruleta**: tiene su propia lista de premios, aparte de las cartas, sin límite: con más de 60, los nombres apenas se leen en la rueda. Cada uno lleva un peso: cuanto más, más sale, y el panel enseña la probabilidad. Puede dar lo mismo que una carta, o nada. Lo que toca lo decide el servidor. Los cofres, tiradas, wondertrades y vidas se aplican al momento; lo demás el jugador lo guarda en «Premios de la ruleta», aparte de sus cartas, para usarlo cuando quiera.

**Música de la ruleta**: suena mientras la ventana está abierta, con un clic cada vez que la aguja cambia de premio y una musiquilla al ganar. El altavoz la silencia y se recuerda en ese navegador. Solo se abre con el juego cerrado, así que nunca suena encima de él. En modo prueba no hay música.

Los dos archivos, `casino.m4a` (Casino de Rojo Fuego y Verde Hoja) y `premio.m4a` (premio de las tragaperras), van en el cubo público `sonidos` de Supabase, no en el repositorio: es música con derechos de autor. Si faltan, la ruleta funciona sin sonido. Para rehacerlos, con las pistas 42 y 43 del disco 1 de `pkmn-frlg-soundtrack` (Internet Archive):

```bash
ffmpeg -i "42 - Game Corner.flac" -t 46.5 -vn -ar 48000 -ac 2 -c:a aac -b:a 96k -movflags +faststart casino.m4a
```

```bash
ffmpeg -i "43 - Win.flac" -vn -af silenceremove=start_periods=1:start_threshold=-60dB -ar 48000 -ac 2 -c:a aac -b:a 96k -movflags +faststart premio.m4a
```

Si se cambia `casino.m4a` por otra música, hay que poner sus puntos de repetición en `BUCLE`, en `docs/js/sonido.js`.

**Wondertrade**: el jugador elige uno de sus Pokémon vivos y recibe otro al azar, con naturaleza al azar, el mismo nivel y el objeto que llevaba el suyo, en el mismo hueco del equipo o del PC. No es entre jugadores. Pueden tocar legendarios legales, salvo que se desmarque. El que da se pierde, y el nuevo cuenta como los de premio. No vale para muertos ni huevos.

**Cómo se consiguen tiradas y wondertrades**: solos al guardar con una medalla nueva, en la cantidad que ponga la administración (0 por defecto), o a mano, como los cofres. Cada medalla se paga una vez, aunque se restaure o se empiece de nuevo; solo vuelve a contar si un administrador reinicia al jugador. Las que ya tenía antes de poner los premios no se pagan.

**Premios por ganar a un entrenador** (pestaña «Premios», solo en los [juegos completos](#juegos-compatibles)): a cada líder, rival, miembro del Alto Mando, campeón u otro importante se le pueden poner cofres, tiradas o wondertrades. El jugador los recibe al guardar después de ganarle, sumados a los de la medalla. «Solo la primera vez» paga el primer combate ganado; «En cada combate distinto» paga también los siguientes encuentros con el rival y las revanchas, como mucho uno por guardado y sin repetir el mismo combate. Si reinicia sin guardar, no lo cobra. Se sabe a quién ha ganado por la partida (marca de vencido y medalla) y por el registro del combate.

## Cambiar la partida de un jugador
En la ficha del jugador, **Cambiar su partida**. Lo que se cambia es su partida guardada, no la ROM.

- **Abrir el editor** (en los [juegos completos](#juegos-compatibles) y sus parches): dos pestañas.
  - **Pokémon**: el equipo y las cajas en cuadrícula. Se pulsa uno para cambiarlo (nivel, ataques, naturaleza, habilidad, objeto, IV, EV, variocolor, mote y curarlo) o quitarlo, y un hueco con + para añadir otro ahí. Al equipo no se puede añadir. Los huevos solo se pueden quitar.
  - **Mochila y dinero**: «Añadir un objeto» lo pone en su bolsillo, también objetos clave y MO; si ya lo tiene, lleva hasta él. La cantidad se cambia con − y +, o escribiéndola, y ✕ lo quita.
- **Cada cambio se aplica al momento en el editor, pero no en la partida**: «Deshacer» quita los últimos (hasta 30), y «Revisar y guardar» enseña la lista, deja escribir un motivo y lo guarda.
- **Con PKHeX**, para lo demás (medallas, historia…) y los otros juegos: descargar la partida en «Partidas guardadas», cambiarla, exportarla como `.sav` y subirla. Tiene que ser del mismo entrenador y no llevar ningún Pokémon dañado nuevo.
- **Si está jugando**, se pregunta: esperar o cerrarle el juego, y entonces pierde lo que no haya guardado. Si guarda mientras se edita, no se pisa: hay que volver a abrir el editor.
- **Al volver a entrar** le sale qué se ha cambiado y el motivo. También queda en el registro.
- **Para deshacerlo**, restaurar la anterior en «Partidas guardadas».
- **Las muertes no cambian**: curar a un Pokémon no anula su muerte, que se anula aparte, y ponerlo a 0 PS no la crea. Un Pokémon quitado sale de sus capturas, pero su ruta sigue gastada.
- **Hacen falta los datos de su ROM** (los mismos que para los premios). Sin ellos solo se puede quitar Pokémon y cambiar mochila y dinero.

## Mis Pokémon
Mientras juega, cada jugador tiene el botón **Mis Pokémon**: ve los suyos con IV, EV, naturaleza (y qué sube y baja), habilidad, objeto, ataques y características. Solo se puede mirar.
- El equipo sale como está en ese momento; las cajas, como estaban al guardar por última vez en el juego.
- De un huevo no se dice qué lleva dentro.
- Se quita para todos en **Ajustes del locke > Reglas**. Quien ya esté jugando lo nota al volver a entrar.
- El nivel y las características de los de las cajas salen de la ROM y solo se saben en los [juegos completos](#juegos-compatibles). Los IV y EV se ven en todos los juegos.

## Overlay para OBS
Cada jugador puede crear el suyo en la página de jugar, en «Overlay para OBS». Le da una dirección propia que enseña los 6 Pokémon de su equipo al día y, si quiere, cada captura y cada muerte cuando pasan. Puede llevar hueco para la cámara o no.
- **En OBS**: fuente «Navegador» con esa dirección, 1920×1080. La captura del juego y la cámara van en los huecos, por encima o por debajo.
- Los que han muerto en el locke salen apagados aunque se curen. El equipo se actualiza a los pocos segundos; si el overlay se crea con el juego ya abierto, solo al guardar.
- Quien tenga la dirección ve ese equipo sin entrar en la web. El jugador puede cambiarla o quitarla cuando quiera.
- **La imagen de detrás** es la misma para todos y solo la carga la administración, en «Ajustes», una con cámara y otra sin ella. Se diseña sobre la plantilla (PNG de 1920×1080 que se descarga ahí mismo o en la página de jugar). Se guarda en la base de datos, no en el almacén de las partidas. Las medidas están en `docs/js/plantilla.js`: si se cambian, hay que rehacer las imágenes.

## Notificaciones
La campanita del panel, arriba a la derecha, abre las notificaciones. Reúne lo que un administrador debería mirar, con un contador de las que tiene sin leer: muertos que pelean, combates por encima del level cap, salidas sin guardar, tickets, capturas que no contaban, cartas que tiene que aplicar la administración y partidas guardadas con «OJO». Todo ello sigue también en el registro. Cada administrador marca las suyas como leídas, una a una o todas, sin afectar a los demás. Se actualiza cada 15 segundos con el panel abierto; no se envían correos ni avisos fuera de la web. Las copias de seguridad no guardan cuáles estaban leídas.

## Tickets
El jugador escribe a los administradores con «Abrir un ticket», antes de elegir la ROM o mientras juega (en móvil, dentro de «Ajustes»). Solo rellena la descripción, de hasta 1000 letras. La ruta, las medallas, el tiempo jugado y el navegador se añaden solos: los de ese momento si está jugando, o los de su última partida guardada si no.

Llega a la campanita y queda en el registro. En la pestaña «Tickets» del panel se marca como resuelto o se vuelve a abrir. La web no lleva respuestas: se contesta por fuera. Cada jugador puede tener 5 sin resolver a la vez. Siguen ahí aunque se empiece de cero con un jugador, y se borran al borrarlo o al empezar otro locke.

## Juegos compatibles
Diamante, Perla, Platino, HeartGold, SoulSilver, Negro, Blanco, Negro 2, Blanco 2, y Esmeralda, Rojo Fuego y Verde Hoja (GBA, solo las españolas), y los hacks que mantengan el formato original de partida. El registro completo (rutas, objetos, dinero, Poké Balls, medallas y nombres de líderes, rivales y Alto Mando) está hecho para Platino, HeartGold/SoulSilver, Negro/Blanco, Negro 2/Blanco 2, Esmeralda y Rojo Fuego/Verde Hoja: son los juegos completos. Se sabe contra quién se lucha desde que empieza el combate, también si se pierde. En Diamante/Perla, además de las capturas y las muertes, solo hay rutas, objetos y dinero. En Negro 2/Blanco 2, el rival sale con su nombre oficial, Matís, aunque el jugador le haya puesto otro; en Rojo Fuego/Verde Hoja, como Azul, y en Platino, como Israel. Platino está comprobado con la ROM inglesa; con la española falta (`PENDIENTE.md`). Los hacks que añadan especies nuevas no son compatibles, salvo Boundless Black 2.

**Boundless Black 2** (v1.1.0 en español) tiene lo mismo que los demás juegos completos, con las 8 medallas de Teselia y las 8 de Johto, y sus Pokémon, objetos, MT, ataques y habilidades nuevos valen en los premios, el wondertrade y el editor. Si ya era el juego del locke, hay que leer su ROM una vez en «Premios». Las partidas se cambian con el editor de la web, no con PKHeX, que no conoce lo que añade el hack. Otra versión del hack hay que comprobarla antes.

Para saber qué funcionará con una ROM antes de usarla: `node herramientas/comprobar-juego.mjs ROM PARTIDA.sav` (la partida es opcional). Trabaja en el equipo, sin subir nada. Cómo se añade un juego: `.claude/skills/nuevo-juego/SKILL.md`.

Los nombres de los entrenadores de HeartGold/SoulSilver siguen a Sacred Gold: incluyen los combates que añade el hack (Giovanni, Máximo, Cintia, Lira, Eco y más de los ejecutivos). Los números 2 y 3, que en HeartGold sin modificar son del rival, en el hack son reclutas; por eso salen con su número en los dos.

## Límites
- **El juego va algo más lento mientras guarda.** Es el emulador ejecutando el código con el que el juego escribe en el cartucho (medido con melonDS y Pokémon Negro: unos 7 ms más por fotograma; con DeSmuME falta medirlo). La web no influye: leer la partida cuesta menos de 1 ms. Los emuladores con hilos no valen: exigen servir la página aislada (COOP/COEP), que GitHub Pages no permite.
- **El turbo se nota menos en el mundo de HeartGold/SoulSilver.** Ese mundo es en 3D y el límite es un solo núcleo del procesador: una gráfica mejor apenas ayuda. En un portátil con un i5-10210U, Sacred Gold va ahí a unos 95 fotogramas por segundo con turbo (×1,6). Con el turbo puesto solo se dibuja 1 de cada 3 fotogramas; saltarse más, o quitar «advanced timing», apenas añade nada.
- **El núcleo DeSmuME está compilado aquí** (ver «Para programar»), con el código de EmulatorJS sin cambios y un compilador más nuevo. En ese mismo punto, el que distribuye EmulatorJS se queda en 64 con turbo y 51-52 sin él. Probado y descartado: SIMD y optimización global al enlazar (no ganan nada), y buscar bucles de espera que saltarse (Sacred Gold no los tiene). DeSmuME fuera del navegador llega a 300, porque traduce el juego a código del procesador; dentro habría que escribir ese traductor para WebAssembly.
- **Se usa DeSmuME y no melonDS en todos los juegos.** Con melonDS, Sacred Gold no puede continuar una partida guardada: sale «A communication error has occurred». Además es más lento: en el mundo de Sacred Gold, 48 fotogramas por segundo frente a los 53 del DeSmuME de EmulatorJS, sin saltar fotogramas en ninguno. Las partidas hechas con melonDS sirven.
- El emulador se ejecuta en el ordenador del jugador, así que la partida pasa por su navegador. Entre la web y el servidor va cifrada, con una llave distinta en cada sesión. La web no ofrece ninguna forma de descargarla ni de cargar otra, pero alguien con conocimientos de programación podría llegar a manipularla. El servidor avisa si el tiempo de juego no cuadra y marca los Pokémon sin encuentro registrado.
- El plan gratuito de Supabase pausa los proyectos tras una semana sin uso. Se reactivan desde su panel.
- De cada jugador se conservan las 3 últimas partidas guardadas: la actual y dos por si acaso.
- El plan gratuito de Supabase no hace copias de seguridad. La copia diaria está en un repositorio privado aparte, `pokemon-locke-copias`, con sus instrucciones para activarla y restaurarla.

## Para programar
- Ideas y pendientes: `PENDIENTE.md`. Normas de trabajo: `CLAUDE.md`.
- Estilo: tema oscuro único, con los colores en las variables de `:root` de `docs/css/estilo.css` (no escribir colores sueltos si ya hay variable). Una sola fuente, de un solo grosor: se destaca con tamaño y color, no con negrita; los tamaños, con `--mini`, `--grande` y `--enorme`. Las tablas se hacen con `tabla` y `fila` de `docs/js/util.js`, que en móvil las convierten en fichas.
- `npm test`: pruebas del lector de partidas y del rastreador.
- `npm run test:e2e`: pruebas de la web en Chromium, WebKit y móvil (unos 2-3 min; la primera vez, `npm run test:e2e:instalar`). Van siempre en modo prueba, aunque `config.js` tenga los datos reales, y con un juego propio (`pruebas/juego-de-prueba.js`), sin ROM comerciales. `npm run test:e2e:humo` lanza solo lo básico, que es lo que corre GitHub en cada subida.
- Para probar la página a mano sin ROM: `node pruebas/juego-de-prueba.js prueba.nds` y elegir ese archivo en modo prueba. `__xd.avisar({ titulo: 'Hola' })` en la consola enseña una ventanita.
- `python3 herramientas/generar-datos.py CARPETA` (la que contiene los repositorios `PKHeX`, `pokeplatinum` y `pokeheartgold`): regenera `docs/js/nucleo/datos.js` y `datos-editor.js` (nombres de ataques y alfabeto de 4.ª generación).
- `python3 herramientas/generar-datos-bw.py NEGRO.nds NEGRO2.nds`: regenera `docs/js/nucleo/datos-bw.js` (rutas, zonas con salvajes y objetos) con dos ROM españolas sin randomizar, una de Negro o Blanco y otra de Negro 2 o Blanco 2, y escribe por pantalla los números de los entrenadores importantes, que van a mano en la ficha de cada juego (`docs/js/nucleo/juegos/`).
- `node herramientas/generar-datos-gba.mjs ROM.gba`: con la ROM española de Esmeralda sin randomizar regenera `docs/js/nucleo/datos-esm.js` (especies, habilidades, bolsillos, mapas y zonas con salvajes); con la de Rojo Fuego o la de Verde Hoja, `datos-rfvh.js` (bolsillos, mapas y zonas con salvajes). Las dos dan lo mismo.
- `node herramientas/generar-datos-boundless.mjs BOUNDLESS.nds`: regenera `docs/js/nucleo/datos-boundless.js` (nombres, mapas, zonas con salvajes, bolsillos de los objetos y líneas evolutivas de lo que añade Boundless Black 2) con su ROM española.
- `node herramientas/sacar-iconos-boundless.mjs BOUNDLESS.nds CARPETA`: saca de esa ROM los objetos nuevos y los retratos que faltan, para `generar-iconos.py`.
- `python3 herramientas/sacar-retratos-gba.py`: saca de una ROM de GBA los retratos de los entrenadores, para `generar-iconos.py`.
- `node herramientas/generar-premios.mjs HEARTGOLD.nds NEGRO.nds NEGRO2.nds`: regenera `docs/js/nucleo/datos-premios.js`, con el bolsillo de la mochila en el que va cada objeto.
- `node herramientas/generar-lineas.mjs CARPETA`: regenera `docs/js/nucleo/lineas.js` (líneas evolutivas) con el paquete `@pkmn/dex` de una carpeta que lo tenga instalado.
- `herramientas/nucleo/compilar.sh CARPETA`: vuelve a compilar el núcleo DeSmuME de `docs/emulador/cores` (con Docker, unos 5 GB y unos minutos). Lleva fijadas las versiones del código y del compilador. Después hay que probar con una ROM real guardar, continuar y el registro.
- `npm install && npm run construir`: regenera los ficheros generados. Hay que lanzarlo **después de tocar cualquier script o estilo de `docs/`**, porque también pone en las páginas la versión de cada archivo (`?v=…`). Sin ella, tras publicar, el navegador puede mezclar archivos viejos y nuevos durante 10 minutos y dejar la página en «Cargando…». `npm test` falla si las versiones no están al día. La web y la función se publican a la vez: si solo se actualiza una, no se puede entrar a jugar.

## Licencia y créditos
GPL-3.0. Emulación: EmulatorJS 4.2.3, RetroArch (GPL-3.0), DeSmuME (GPL-2.0) y mGBA (MPL-2.0), este sin cambios; el código exacto del núcleo está en `herramientas/nucleo/compilar.sh`. Formato de partidas y textos en español: PKHeX. Tablas de mapas: proyectos pret. Diseño de las cartas: «Cartas Stream», de Ignacio Pérez López. Líneas evolutivas: @pkmn/dex (MIT). Tipografía: réplica de la de Diamante y Perla, de hexparrot/pokemon-assets (MIT). Iconos de Pokémon y retratos de entrenadores: Pokémon Showdown. Iconos de objetos y medallas: PokeAPI. Boundless Black 2, sus objetos y algunos retratos: magickappy y los autores que cita en su hack. Música y premio de la ruleta: Pokémon Rojo Fuego y Verde Hoja (Nintendo, Creatures Inc. y GAME FREAK inc.), del Super Music Collection alojado en Internet Archive.

---
**Ignacio Pérez López**

Es un proyecto de fans, no oficial y sin ánimo de lucro. Pokémon y sus nombres son marcas de Nintendo, Creatures Inc., GAME FREAK inc. y The Pokémon Company. Este sitio no está afiliado a ninguna de ellas.
