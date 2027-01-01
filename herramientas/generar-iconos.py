"""Genera las hojas de iconos del registro (docs/img/pokemon.webp, objetos.webp, medallas.webp y entrenadores.webp).
Uso: python3 generar-iconos.py CARPETA   (necesita Pillow)
CARPETA lleva los originales, que no se guardan en el repositorio. Basta con los que se añadan o cambien: las demás casillas se conservan.
  pokemon/       NÚMERO.png, de 40×30: recortes de play.pokemonshowdown.com/sprites/pokemonicons-sheet.png, que va por número nacional. El nombre es el número
                 en la web: el nacional hasta el 649, y del 710 en adelante el de Boundless Black 2, que los tiene en otro orden
  mapa.json      { casilla: nombre del fichero }. La casilla es el número del objeto en el juego, o lo que diga casillaObjeto (pk.js), de item_game_indices.csv e items.csv de PokeAPI. Los números de 4.ª y 5.ª
                 generación coinciden, y los huecos de la 4.ª (116-119, 134) y los de después del 536 son solo de la 5.ª
  objetos/       sprites/items de PokeAPI/sprites
  medallas/      sprites/badges de PokeAPI/sprites: 1-8 Kanto, 9-16 Johto, y 33, 34 y 36-41 Negro/Blanco, y la 35 y la 42 las propias de Negro 2/Blanco 2.
                 hoenn-1 a hoenn-8: recortadas de la ficha de entrenador del juego, de 16×16 y con el fondo transparente.
                 sinnoh-1 a sinnoh-8: las ocho primeras de res/graphics/trainer_case/badge_case_sprites.png de pret/pokeplatinum, sin el color 0
  entrenadores/  play.pokemonshowdown.com/sprites/trainers. Los que acaban en -gba, con sacar-retratos-gba.py.
                 Los de Platino, desde leader_roark: el primer dibujo (80×80) de res/trainers/classes/NOMBRE/front.png de pret/pokeplatinum, sin el color 0
                 Los que acaban en -bb y los objetos boundless-NÚMERO, con sacar-iconos-boundless.mjs
Todas usan casillas de 40×30 en 12 columnas."""
import json, pathlib, sys
from PIL import Image
R = pathlib.Path(sys.argv[1]); SALIDA = pathlib.Path(__file__).parent.parent / 'docs/img'
AN, AL, COL = 40, 30, 12
# En el mismo orden que PUESTO, de docs/js/nucleo/entrenadores.js: las listas de docs/js/nucleo/juegos/ una detrás de otra, sin repetir a quien ya ha salido
ENTRENADORES = ('falkner bugsy whitney morty pryce jasmine chuck clair brock misty ltsurge erika janine sabrina blaine blue '
                'will koga bruno karen lance lance red giovanni ariana archer proton petrel silver steven cynthia-gen4 lyra ethan '
                'chili cilan cress lenora burgh elesa clay skyla brycen iris drayden shauntal marshal grimsley caitlin alder '
                'n ghetsis-gen5bw ingo emmet cheren bianca '
                'cheren-gen5bw2 roxie marlon iris-gen5bw2 hugh zinzolin shadowtriad colress n cheren bianca alder '
                'petra-gba marcial-gba erico-gba candela-gba norman-gba alana-gba vito-leti-gba galano-gba sixto-gba fatima-gba nivea-gba dracon-gba plubio-gba maximo-gba '
                'bruno-gba aura-gba blasco-gba magno-gba tatiano-gba aquiles-gba tolo-gba silvina-gba '
                'koga-gba giovanni-gba lorelei-gba agatha-gba lance-gba campeon-azul-gba azul-gba '
                'leader_roark leader_gardenia leader_fantina leader_maylene leader_wake leader_byron leader_candice leader_volkner '
                'elite_four_aaron elite_four_bertha elite_four_flint elite_four_lucian rival galactic_boss commander_mars commander_jupiter commander_saturn '
                'valerie-bb clemont-bb korrina-bb guzma-bb lusamine-bb eusine-bb xerosic-bb calem-bb lysandre-bb hilda-bb hilbert-bb az-bb').split()
# Johto, Kanto, Negro/Blanco, Negro 2/Blanco 2, Esmeralda y Platino. Las de Rojo Fuego/Verde Hoja son las de Kanto
MEDALLAS = [*range(9, 17), *range(1, 9), 33, 34, 36, 37, 38, 39, 40, 41, 34, 35, 36, 37, 38, 39, 41, 42, *(f'hoenn-{n}' for n in range(1, 9)), *(f'sinnoh-{n}' for n in range(1, 9))]

# Píxeles a la derecha para los que llevan algo más alto que la cabeza
AJUSTE = {'janine': -19, 'bugsy': -8, 'clair': 9, 'lenora': -8, 'skyla': 5, 'ghetsis-gen5bw': -22, 'ingo': 11, 'emmet': -11, 'plubio-gba': 15, 'vito-leti-gba': -13, 'koga-gba': -11, 'giovanni-gba': 2, 'azul-gba': 5, 'valerie-bb': -9, 'clemont-bb': -12, 'korrina-bb': -3}

def abrir(p):
    im = Image.open(p).convert('RGBA'); return im.crop(im.getchannel('A').getbbox())
def entero(p, lado):
    """Centrado en la casilla. Solo se reduce: ampliar un dibujo de píxeles lo emborrona."""
    im = abrir(p)
    if max(im.size) > lado: im.thumbnail((lado, lado), Image.LANCZOS)
    c = Image.new('RGBA', (AN, AL)); c.paste(im, ((AN - im.width) // 2, (AL - im.height) // 2)); return c
def busto(p):
    """Cabeza y hombros al tamaño original, centrados por la cabeza."""
    im = abrir(p); x0, _, x1, _ = im.crop((0, 0, im.width, 7)).getchannel('A').getbbox(); x = (x0 + x1) // 2 - 16 + AJUSTE.get(p.stem, 0)
    c = Image.new('RGBA', (AN, AL)); c.paste(im.crop((x, 0, x + 32, AL)), (4, 0)); return c   # 32 de ancho: deja aire con el texto
def hoja(nombre, casillas):
    antes = Image.open(SALIDA / nombre).convert('RGBA') if (SALIDA / nombre).exists() else Image.new('RGBA', (COL * AN, AL))
    h = Image.new('RGBA', (COL * AN, max(antes.height, -(-(max(casillas) + 1) // COL) * AL))); h.paste(antes, (0, 0))
    for i, im in casillas.items(): h.paste(im, (i % COL * AN, i // COL * AL))
    h.save(SALIDA / nombre, lossless=True, method=6, exact=False); print(nombre, len(casillas), h.size, (SALIDA / nombre).stat().st_size)

# Solo se regenera la hoja cuya carpeta esté
if (R / 'pokemon').is_dir(): hoja('pokemon.webp', {int(p.stem): Image.open(p).convert('RGBA') for p in (R / 'pokemon').glob('*.png')})
if (R / 'objetos').is_dir(): hoja('objetos.webp', {int(n): entero(R / f'objetos/{s}.png', 28) for n, s in json.loads((R / 'mapa.json').read_text()).items()})
if (R / 'medallas').is_dir(): hoja('medallas.webp', {i: entero(R / f'medallas/{n}.png', 28) for i, n in enumerate(MEDALLAS) if (R / f'medallas/{n}.png').exists()})
if (R / 'entrenadores').is_dir(): hoja('entrenadores.webp', {i: busto(R / f'entrenadores/{n}.png') for i, n in enumerate(ENTRENADORES) if (R / f'entrenadores/{n}.png').exists()})
