#!/bin/bash
# Compila el núcleo DeSmuME de docs/emulador/cores. Hace falta Docker, git, python3 y unos 5 GB libres; tarda unos minutos.
#   herramientas/nucleo/compilar.sh CARPETA_DE_TRABAJO
# El código es el de EmulatorJS sin cambios: lo que lo hace más rápido que el núcleo que distribuyen ellos es el compilador, más nuevo.
set -euo pipefail
DESMUME=c6317a446c3146ee30efe55a5c0763975a100ce7      # github.com/EmulatorJS/desmume
RETROARCH=97f2cfa65d01d57406e4ce9459242c8ada7c7e3b    # github.com/EmulatorJS/RetroArch, rama v1.22.2
EMSDK=emscripten/emsdk:4.0.23@sha256:86537645c51e44899812d29820ee3b64b96c321ebb2aba4416a04ceeb1bcde62

AQUI=$(cd "$(dirname "$0")" && pwd); CORES=$AQUI/../../docs/emulador/cores
T=$(mkdir -p "${1:?Falta la carpeta de trabajo}" && cd "$1" && pwd); cd "$T"
traer() { # repositorio commit
  [ -d "$1/.git" ] || { git init -q "$1"; git -C "$1" remote add origin "https://github.com/EmulatorJS/$1"; }
  git -C "$1" cat-file -e "$2^{commit}" 2>/dev/null || git -C "$1" fetch -q --depth 1 origin "$2"
  git -C "$1" checkout -q -f "$2"; git -C "$1" clean -qfdx
}
traer desmume $DESMUME & traer RetroArch $RETROARCH & wait
rm -rf gles2 gles3; mkdir gles2 gles3; for g in gles2 gles3; do git -C RetroArch archive HEAD | tar -x -C $g; done

INICIO=$(date -u -Is)
docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$T:/src" $EMSDK bash -ec '
  cp -r /emsdk/upstream/emscripten/cache /tmp/cache; export EM_CACHE=/tmp/cache
  echo "int main(){}" > /tmp/z.c; emcc -s USE_ZLIB=1 -s FULL_ES3=1 -s MAX_WEBGL_VERSION=2 /tmp/z.c -o /tmp/z.js   # zlib, una vez y antes de compilar en paralelo
  cd /src/desmume/desmume/src/frontend/libretro; emmake make -j$(nproc) -f Makefile.libretro platform=emscripten > /src/desmume.log 2>&1
  enlazar() { # carpeta, OpenGL ES 3 (1) o 2 (0, para navegadores sin WebGL 2)
    cd /src/$1; cp /src/desmume/desmume/src/frontend/libretro/desmume_libretro_emscripten.bc libretro_emscripten.a
    emmake make -j$(($(nproc) / 2)) -f Makefile.emulatorjs TARGET=desmume_libretro.js HAVE_OPENGLES3=$2 HAVE_7ZIP=1 HAVE_CHD=1 HAVE_THREADS=0 \
      PTHREAD_POOL_SIZE=0 ASYNC=0 HAVE_AL=0 HAVE_RWEBAUDIO=1 STACK_SIZE=4194304 INITIAL_HEAP=134217728 > /src/$1.log 2>&1; }
  enlazar gles3 1 & a=$!; enlazar gles2 0 & b=$!; wait $a; wait $b'

python3 -I - "$T" "$CORES" "$INICIO" "$(date -u -Is)" <<'P'
import json, sys, zipfile
t, cores, inicio, fin = sys.argv[1:]
opciones = {'defaultWebGL2': True, 'supportsMouse': True}
nucleo = {'name': 'desmume', 'extensions': ['nds', 'bin'], 'options': opciones, 'save': 'dsv', 'license': 'license.txt', 'repo': 'https://github.com/EmulatorJS/desmume'}
for carpeta, archivo in (('gles3', 'desmume-wasm.data'), ('gles2', 'desmume-legacy-wasm.data')):
    with zipfile.ZipFile(f'{cores}/{archivo}', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for f in ('desmume_libretro.js', 'desmume_libretro.wasm'): z.write(f'{t}/{carpeta}/{f}', f)
        z.write(f'{t}/desmume/desmume/COPYING', 'license.txt')
        z.writestr('core.json', json.dumps(nucleo)); z.writestr('build.json', json.dumps({'minimumEJSVersion': '4.2.3'}))
# EmulatorJS guarda el núcleo en el navegador y solo lo vuelve a bajar si cambia buildStart
with open(f'{cores}/reports/desmume.json', 'w') as f: f.write(json.dumps({'core': 'desmume', 'buildStart': inicio, 'buildEnd': fin, 'options': opciones}) + '\n')
P
ls -l "$CORES"
