---
name: nuevo-juego
description: >
  Añadir un juego, un hack o una plataforma al locke, o completar uno a medias: qué
  datos hacen falta, dónde se buscan, en qué fichero va cada uno, qué trampas hay y
  cómo se comprueba. Actívala al preparar el locke para otra ROM (Platino, Diamante,
  Negro 2, hacks de DS, GBA, 3DS, fangames de RPG Maker), al valorar si un juego es
  viable, o cuando con una ROM fallen el registro, las rutas, los entrenadores, el
  level cap, los premios o el editor de partidas.
---

# Añadir un juego al locke

## 1. Saber de qué caso se trata

```bash
node herramientas/comprobar-juego.mjs ROM [PARTIDA.sav]
```

Dice la plataforma, qué funciones están hechas para ese juego, qué falta y en qué fichero, y qué no cuadra. No saca nada del equipo. Una partida ya avanzada (medallas, cajas y mochila con cosas) comprueba mucho más que una recién empezada.

| Resultado | Camino |
|---|---|
| DS y todas las funciones en «sí» | **Hack de un juego hecho**: apartado 2 |
| DS y alguna función en «NO» | **Juego a medias**: `referencias/ds.md` |
| Código de DS sin perfil y «hack ampliado» | No entra tal cual: trae más especies que el juego original. Puede valer si conserva los números y el formato, como Boundless Black 2: su ficha (`bb2.js`, con `ampliado`) y `referencias/ds.md` |
| Código de DS sin perfil | Hack con otro código (basta añadirlo a `codigos` en la ficha de ese juego) o juego sin soporte: `referencias/ds.md` |
| GBA | `referencias/gba.md`. Esmeralda y Rojo Fuego/Verde Hoja están hechas: para otro, copiar la ficha más parecida |
| 3DS | `referencias/3ds.md` |
| RPG Maker | `referencias/fangames.md` |

Antes de escribir código, decirle a Jose: el caso, qué funciones tendrá y cuáles no, y qué decisiones son suyas (qué funciones hacen falta para ese locke, el orden de los líderes para el level cap y qué entrenadores dan premio).

**Condiciones para que un juego entre.** Si falla una, se dice antes de empezar:
- La partida conserva el formato original. Un hack que añade especies, ataques o cajas suele cambiarlo. Antes de prometer premios o editor, cambiar solo el dinero de una partida, rehacer las sumas y ver si el juego la acepta. Si la rechaza es que lleva una comprobación propia: hay que buscarla en el código del hack, como en Boundless Black 2 (`docs/js/nucleo/boundless.js`).
- Hay un emulador de navegador que lo mueve y deja leer su memoria.
- Hay de dónde sacar los datos: PKHeX, una decompilación de pret o la propia ROM.

## 2. Hack de un juego hecho

El formato es el mismo; cambian los datos. Repasar cada línea «FALTA» y «mirar» del comprobador:

- **Especies con otro nombre**: si son otros Pokémon y no solo el idioma, el hack no es compatible.
- **Entrenadores**: comparar cada nombre de la web con el de la ROM; `!` marca los que mezclan varios. Que salgan en otro idioma es normal si la ROM no está en español. En HeartGold/SoulSilver sin modificar, «Ash» es el relleno de los números sin usar y sus `!` no son un fallo. Un hack puede reutilizar un número para otro personaje y añadir combates nuevos: los que se llaman como uno importante y no están en la web salen en su propia línea. Antes de añadirlos, comprobar en el juego que son rivales: también pueden ser compañeros en un combate doble. Se corrige en `entrenadores.js`. Si el original y el hack se contradicen, manda el del torneo y se apunta en `README.md`, «Juegos compatibles».
- **Level cap**: los niveles salen de la ROM, pero el orden de los líderes está a mano en `tope.js`. Comprobarlo con la guía del hack.
- **Objetos**: los que salgan sin nombre no se entienden en el registro.
- **Rutas**: la ROM no las comprueba. Si el hack añade mapas, sale «un sitio sin nombre» al pisarlos.
- **La huella**: solo entra la ROM exacta que carga el administrador. Fijar la versión del hack antes de repartirla.

Después, el apartado 4.

## 3. Juego nuevo o a medias

Orden de trabajo. Cada paso se apoya en el anterior y se puede dar por terminado solo:

1. **Partida guardada**: que `analizarPartida` la lea y cuadre con el juego.
2. **Memoria**: que `escanear` encuentre el mismo bloque con el juego en marcha.
3. **Rutas, mochila, dinero y medallas**.
4. **Entrenadores**: contra quién se lucha y a quién se ha ganado.
5. **Lectura de la ROM** y level cap.
6. **Escribir en la partida**: premios y editor. Al final, porque un fallo aquí estropea partidas.

Si solo hacen falta algunas funciones, se puede parar antes: lo que no tiene datos no se enseña.

Dónde va cada cosa. Repasar la tabla entera, también lo que parezca que no cambia:

| Qué | Fichero |
|---|---|
| **Los datos del juego**: códigos, posiciones, rutas, entrenadores, medallas, level cap, tablas de la ROM y mochila | Su ficha, `docs/js/nucleo/juegos/`, apuntada en `index.js`, donde está qué es cada campo. Lo que no se sepa va a `null` |
| Cómo se lee la partida y cómo se reconoce el juego | `docs/js/nucleo/partida.js`: `detectar`, `leerGeneral` |
| Formato del Pokémon | `pk.js` |
| Bloque en memoria y rival del combate | `escaner.js`: `RIVALES` |
| Sucesos y rarezas de cada juego (créditos, reinicios) | `rastreador.js` |
| Cómo se lee la ROM | `rom.js`; subir `VERSION` si se leen datos nuevos |
| Sumas de control y copias al escribir | `premios.js`: `sumas`, `repetirCajas` |
| Bolsillos y nombres generados | `datos*.js`, con su generador de `herramientas/` |
| Última especie y qué premios valen | `adaptar.js`, `listas.js` |
| Dibujos de medallas y entrenadores | `herramientas/generar-iconos.py`, en el mismo orden que `PUESTO`, de `entrenadores.js` |
| Juegos admitidos en la base de datos | `servidor/1-base-de-datos.sql`: `check` de `config.perfil`. Está en el `create table`, así que en una base ya creada hace falta un `alter table` |
| Función del servidor | `servidor/fuente/`: buscar `gen` y `perfil` |
| Partidas y Pokémon de prueba | `pruebas/fabrica.js` |
| Uso y pendientes | `README.md` («Juegos compatibles») y `PENDIENTE.md` |

Buscar además los tratos especiales, que no salen en la tabla:

```bash
grep -rnE "gen === |gen ===|perfil === |perfil !== |0x80000|\.nds|consolaDe" docs/js servidor/fuente --include=*.js --include=*.ts --exclude-dir=generado --exclude-dir=prueba
```

`pruebas/juegos.test.js` comprueba que la ficha esté completa y que sus números cuadren entre sí. No sabe si son los del juego: eso solo se ve en el paso 4.

### Randomizado por jugador, fuera de la web

En la web ya está hecho (`docs/js/randomizado.js`). En 3DS y fangames hace falta una aplicación, con el mismo principio:

- El jugador tiene el juego original. El servidor guarda solo los cambios de su randomizado, cifrados, y da la llave al entrar, para esa sesión.
- Los cambios se aplican en memoria. En el disco nunca queda un archivo randomizado limpio, tampoco temporal.
- El objetivo es el de `PENDIENTE.md`, «Nivel de protección»: que no esté al alcance de quien busque un poco. Impedirlo del todo no es posible en un juego que corre en el equipo del jugador, y no se persigue.
- Mejor que cifrar es **no mandar lo que todavía no toca**: si el juego lo permite, el servidor entrega los datos según se avanza.
- Cada jugador lleva un randomizado distinto, y el servidor sigue comprobando las partidas.

- **Móvil**: en DS y GBA vale la misma web. En 3DS y fangames hace falta otra aplicación para Android, y en iPhone no hay una vía razonable. Preguntar cuántos jugarán desde el móvil antes de elegir plataforma.

Cómo se aplica en cada plataforma: `referencias/3ds.md` y `referencias/fangames.md`.

## 4. Comprobar

1. El comprobador, con la ROM y una partida avanzada, sin «FALTA» y con cada «mirar» revisado.
2. `npm run construir`, `npm test` y `npm run test:e2e`.
3. **En el juego**, con la web en modo prueba y la ROM real. Los datos inventados no detectan un número mal copiado. Marcar lo visto en `PENDIENTE.md`, juego por juego:

- [ ] Empezar de cero: inicial, primeras Poké Balls y primer guardado
- [ ] Guardar, salir, volver a entrar y continuar
- [ ] Llegar a una ruta nueva: nombre correcto y aviso
- [ ] Salvaje capturado, debilitado y del que se huye
- [ ] Entrenador normal ganado y perdido; combate doble
- [ ] Líder: nombre desde el principio del combate, medalla, premio y level cap antes y después
- [ ] Muerte en combate y por veneno; revivir y volver a pelear
- [ ] Comprar un objeto y coger uno del suelo
- [ ] Subir de nivel y evolucionar dentro de un combate
- [ ] Reiniciar la consola sin guardar, con y sin algo que perder
- [ ] Rival, villanos, Alto Mando y Campeón
- [ ] Créditos de la liga: ni reinicio falso ni partida dañada
- [ ] Premio de cada tipo, sacarlo del PC, y guardar y continuar después
- [ ] Editor: cambiar uno del equipo, añadir en una caja, objeto clave, MO y mote con tildes, y seguir guardando
- [ ] ROM randomizada: se lee igual y el parche cabe en el máximo
- [ ] Turbo, sonido y móvil

4. Desplegar en este orden: SQL, función y web. Con confirmación de Jose para cada paso.

## 5. Trampas

Todas han dado problemas en los juegos hechos. Comprobarlas en cada juego nuevo:

- **La memoria se lee a medias.** El juego descifra un Pokémon mientras lo usa y lo vuelve a cifrar. Una lectura que no cuadra no es un cambio: se espera a la siguiente.
- **Hay varias copias de la partida en memoria.** La vieja puede tener vivo a un muerto, o muerto a uno revivido.
- **El guardado puede ir en varios pasos.** HeartGold/SoulSilver guarda primero los datos y luego las cajas; en medio, cada bloque está bien y la partida no vale.
- **Una partida recién formateada tiene las sumas correctas** y no lleva nada dentro.
- **El tiempo de juego no siempre avanza en memoria.** En Negro/Blanco solo al guardar, así que no sirve para notar un reinicio.
- **El fin de los créditos reinicia la consola** y no es un reinicio del jugador.
- **La vida del rival no siempre baja en memoria.** En Negro/Blanco se sabe que ha caído por la experiencia o el dinero.
- **Los líderes no siempre dejan marca de vencido**: se los reconoce por la medalla o por el combate visto.
- **Líderes que comparten medalla** (los tres primeros de Teselia, Iris y Lirio): por la medalla sola no se sabe cuál fue.
- **Los números de entrenador y de lugar son de cada juego, no de la generación.** A `nombreEntrenador`, `importante` y `nombreLugar` se les pasa el perfil.
- **La marca de vencido se comprueba ganando a un entrenador normal**, que es quien la lleva: los combates de guion, como los del rival, no la ponen. Un primer bit equivocado no da error, da por ganado a otro.
- **Al buscar un número en el código de la ROM, mirar las dos formas en que se escribe**: entero, o como uno pequeño desplazado (1520 es 190 << 3). En Negro 2, buscar solo la primera llevó a otro número parecido (1480).
- **Las cajas se escriben en las dos copias de la partida.** Al guardar, el juego solo reescribe en la otra copia las cajas que ha tocado él, pero suma todas: si allí queda la vieja, la partida sale corrupta en el siguiente guardado (`repetirCajas`).
- **Cambiar naturaleza, variocolor o habilidad cambia el número interno** y con él la clave del Pokémon en capturas y muertes.
- **El juego no recalcula las características al cargar**: si se cambia el nivel de uno del equipo, se escriben también.
- **El núcleo del emulador decide si se puede continuar.** Probar guardar, cerrar y continuar antes que nada: melonDS no puede con HeartGold/SoulSilver.
- **Los nombres generados traen huecos** (`(?)`): objetos que existen en un juego y no en otro de su generación.

## Reglas

- No subir ROM, partidas ni textos largos sacados de un juego. Los generadores solo dejan números y nombres sueltos.
- Los clones de PKHeX y pret se borran al acabar.
- El repositorio es público: aquí no se escribe nada que ayude a hacer trampas.
- Lo que se aprenda con un juego se añade a este fichero o a su referencia en el mismo cambio.
