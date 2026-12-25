// Envoltorio de EmulatorJS: sin menús de estados, trucos ni importar/exportar, y sin guardar nada en el navegador.
import { buscarRam, CABECERA, TAM_RAM } from './nucleo/escaner.js';

const RUTA = new URL('../emulador/', import.meta.url).href;
// DeSmuME y no melonDS: con melonDS, HeartGold/SoulSilver no pueden continuar una partida («A communication error has occurred»), porque el
// menú de continuar enciende el inalámbrico de la consola y ese núcleo falla ahí. Comprobado con Sacred Gold; además DeSmuME gasta algo menos.
const NUCLEO = 'desmume', GUARDADO = '/data/saves/DeSmuME/xdeseros.dsv';
// DeSmuME guarda el chip de 512 KB seguido de esta ficha (tamaño y tipo del chip), y sin ella no reconoce la partida. Al servidor va sin ella.
const FIN_FICHA = '|-DESMUME SAVE-|';
const FICHA = [...new TextEncoder().encode('|<--Snip above here to create a raw sav by excluding this DeSmuME savedata footer:'),
  1, 0, 4, 0, 0, 0, 8, 0, 6, 0, 0, 0, 3, 0, 0, 0, 0, 0, 8, 0, 0, 0, 0, 0, ...new TextEncoder().encode(FIN_FICHA)];
const conFicha = p => { const r = new Uint8Array(p.length + FICHA.length); r.set(p); r.set(FICHA, p.length); return r; };
const sinFicha = p => (new TextDecoder().decode(p.subarray(-FIN_FICHA.length)) === FIN_FICHA ? p.slice(0, -FICHA.length) : p);
const SCRIPTS = ['emulator.js', 'nipplejs.js', 'shaders.js', 'storage.js', 'gamepad.js', 'GameManager.js', 'socket.io.min.js', 'compression.js'];

// Se ejecutan dentro de una función, no como <script>, para que no dejen nombres sueltos en la página
async function cargar(src) {
  const r = await fetch(src).catch(() => null); if (!r?.ok) throw new Error('No se pudo cargar ' + src);
  new Function(await r.text() + '\n//# sourceURL=' + src).call(window);
}
/** Lo que EmulatorJS cuelga de `window`: solo hace falta mientras arranca. */
const recoger = () => { for (const k of Object.getOwnPropertyNames(window)) if (/^(EJS_|EmulatorJS$|GamepadHandler$|nipplejs$|io$)/.test(k) && !Reflect.deleteProperty(window, k)) window[k] = undefined; };

/* El núcleo saca el sonido con un AudioContext suyo, que el volumen de EmulatorJS no alcanza (solo sabe de OpenAL). Se le da uno cuya salida
   pasa antes por un control de volumen. Se queda puesto porque RetroArch puede abrir otro a mitad de partida. */
function abrirAltavoz() {
  const Base = window.AudioContext || window.webkitAudioContext, abiertos = new Set(); let nivel = 0;
  if (!Base) return () => {};
  window.AudioContext = class extends Base {
    #salida;
    constructor(...a) {
      super(...a); this.#salida = this.createGain(); this.#salida.gain.value = nivel; this.#salida.connect(super.destination); abiertos.add(this);
    }
    get destination() { return this.#salida ?? super.destination; }
    set nivel(v) { this.#salida.gain.value = v; }
    close() { abiertos.delete(this); return super.close(); }
  };
  // Safari solo deja sonar si se reactiva dentro de un toque o una tecla
  for (const t of ['pointerup', 'touchend', 'keydown']) document.addEventListener(t, () => { for (const c of abiertos) if (c.state !== 'running') c.resume().catch(() => {}); }, { capture: true, passive: true });
  return v => { nivel = v; for (const c of abiertos) c.nivel = v; };
}

export async function arrancar({ contenedor, rom, partida, turbo = false, alFallar }) {
  if (!document.querySelector('link[data-emu]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = RUTA + 'emulator.css'; l.dataset.emu = '1'; document.head.append(l);
  }
  for (const s of SCRIPTS) await cargar(RUTA + 'src/' + s);
  // EmulatorJS lo consulta al arrancar para grabar vídeo (aquí desactivado) y sin él no arranca
  window.MediaRecorder ||= class { static isTypeSupported() { return false; } };
  const idioma = await (await fetch(RUTA + 'localization/es-ES.json')).json();

  const G = window.EJS_GameManager.prototype;
  // Los archivos viven solo en memoria: nada de IndexedDB
  // La partida se deja puesta antes de encender: DeSmuME solo la lee al arrancar
  G.mountFileSystems = function () {
    this.mkdir('/data'); this.mkdir('/data/saves');
    if (partida) this.writeFile(GUARDADO, conFicha(partida));
    return Promise.resolve();
  };
  for (const f of ['loadState', 'getState', 'quickSave', 'quickLoad', 'setCheat', 'toggleRewind']) G[f] = () => false;
  if (!turbo) for (const f of ['toggleFastForward', 'setFastForwardRatio']) G[f] = () => {};
  const simular = G.simulateInput;
  G.simulateInput = function (j, i, v) { if (i >= 24 && !(turbo && i === 27)) return; return simular.call(this, j, i, v); };

  // Soltar un archivo encima no debe cargar estados
  for (const t of ['dragenter', 'dragover', 'drop']) contenedor.addEventListener(t, e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);

  const altavoz = abrirAltavoz();
  const cabecera = rom.slice(0, 0x40000);   // lo único que hace falta conservar de la ROM
  const no = false;
  const emu = new window.EmulatorJS('#' + contenedor.id, {
    gameUrl: new File([rom], 'xdeseros.nds'), dataPath: RUTA, system: NUCLEO, gameName: 'xdeseros', startOnLoad: true,
    disableDatabases: true, language: 'es-ES', langJson: idioma, color: '#e8a33d', threads: false, volume: 0.5, cheats: [],
    disableCue: true, shaders: {}, defaultOptions: { 'save-state-location': 'browser', 'rewindEnabled': 'disabled',
      'desmume_pointer_type': 'touch' },   // se toca donde se hace clic; con «Mouse» cuenta lo que se mueve el ratón y no cae en su sitio
    hideSettings: ['save-state-location', 'save-state-slot', 'rewindEnabled', 'rewind-granularity', ...(turbo ? [] : ['fastForward', 'ff-ratio'])],
    buttonOpts: { restart: no, saveState: no, loadState: no, saveSavFiles: no, loadSavFiles: no, cheat: no, cacheManager: no,
      netplay: no, quickSave: no, quickLoad: no, exitEmulation: no, screenRecord: no, contextMenu: no, contextMenuButton: no, diskButton: no }
  });
  // Al ir a cerrar la pestaña, EmulatorJS apaga el juego aunque luego se cancele: se evita
  const avisar = emu.callEvent;
  emu.callEvent = (ev, d) => (ev === 'exit' ? 0 : avisar.call(emu, ev, d));

  // EmulatorJS captura el ratón al hacer clic en la pantalla: el cursor desaparece y no se llega a los botones de la página
  Object.defineProperty(emu, 'enableMouseLock', { get: () => false, set() {} });

  await new Promise((ok, mal) => {
    const fallo = emu.startGameError.bind(emu);
    emu.startGameError = m => { fallo(m); mal(new Error(m)); alFallar?.(m); };
    emu.on('start', ok);
  });
  recoger(); altavoz(emu.muted ? 0 : emu.volume);
  const gm = emu.gameManager;
  // Escape cierra los controles, salvo mientras se elige una tecla
  emu.elements.parent.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || emu.controlMenu.style.display === 'none' || !emu.controlPopup.parentElement.parentElement.hidden) return;
    e.preventDefault(); e.stopImmediatePropagation(); emu.controlMenu.style.display = 'none';
  }, true);

  const ruta = gm.getSaveFilePath();

  let base = -1, ultimaBusqueda = 0;
  const cabeceraEn = (h, b) => { for (let i = 0; i < CABECERA; i += 4) if (h[b + 0x3FFE00 + i] !== cabecera[i]) return false; return true; };
  return {
    emu, ruta,
    /** Copia de la RAM de la DS (o null si todavía no se ha localizado). */
    ram(destino) {
      const h = gm.Module.HEAPU8;
      if (base >= 0 && !cabeceraEn(h, base)) base = -1;
      if (base < 0 && Date.now() - ultimaBusqueda > 3000) { ultimaBusqueda = Date.now(); base = buscarRam(h, cabecera); }
      if (base < 0) return null;
      const d = destino && destino.byteLength === TAM_RAM ? new Uint8Array(destino) : new Uint8Array(TAM_RAM);
      d.set(h.subarray(base, base + TAM_RAM));
      return d;
    },
    /** Contenido actual del chip de guardado. */
    partida() {
      gm.functions.saveSaveFiles();
      return gm.FS.analyzePath(ruta).exists ? sinFicha(gm.FS.readFile(ruta)) : null;
    },
    /** Pulsa o suelta un botón de la consola (número de libretro). */
    pulsar(n, si) { gm.simulateInput(0, n, si ? 1 : 0); },
    /** Turbo de hasta ×3, lo que dé el procesador. Mientras dura solo se dibuja 1 de cada 3 fotogramas (a ×3 se siguen viendo 60 por segundo): el mundo de HeartGold/SoulSilver
        es en 3D y deja al procesador sin margen. Medido ahí con Sacred Gold: de 60 a 95 por segundo. */
    turbo(si) { gm.setVariable('desmume_frameskip', si ? '2' : '0'); gm.functions.toggleFastForward(si ? 1 : 0); },
    pausar(si) { si ? emu.pause() : emu.play(); },
    /** Volumen de 0 a 1. Sin argumento, devuelve el actual. */
    volumen(v) {
      if (v === undefined) return emu.muted ? 0 : emu.volume;
      emu.volume = v; emu.muted = v === 0; emu.setVolume(v); altavoz(v);
    },
    abrirControles() { emu.controlMenu.style.display = ''; emu.elements.parent.focus(); },
    enfocar() { emu.elements.parent.focus({ preventScroll: true }); }
  };
}
