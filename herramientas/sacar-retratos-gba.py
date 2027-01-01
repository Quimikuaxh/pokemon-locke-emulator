"""Saca de una ROM de Esmeralda, Rojo Fuego o Verde Hoja los retratos de los entrenadores, para generar-iconos.py.
Uso: python3 sacar-retratos-gba.py ROM.gba CARPETA NOMBRE=NÚMERO…   (necesita Pillow)      Deja CARPETA/NOMBRE.png; NÚMERO es el del entrenador en la ROM.
La tabla de entrenadores y las de dibujos y paletas no están en un sitio fijo: se buscan por su forma, como en docs/js/nucleo/rom3.js."""
import pathlib, struct, sys
from PIL import Image
b = pathlib.Path(sys.argv[1]).read_bytes(); salida = pathlib.Path(sys.argv[2]); salida.mkdir(parents=True, exist_ok=True)
u16 = lambda o: struct.unpack_from('<H', b, o)[0]; u32 = lambda o: struct.unpack_from('<I', b, o)[0]; rom = lambda x: 0x8000000 <= x < 0x8000000 + len(b)

def lz(o):
    """Descomprime un bloque LZ77 de la GBA."""
    assert b[o] == 0x10; n = u32(o) >> 8; r = bytearray(); o += 4
    while len(r) < n:
        f = b[o]; o += 1
        for k in range(8):
            if len(r) >= n: break
            if f << k & 0x80:
                l, d = (b[o] >> 4) + 3, ((b[o] & 15) << 8 | b[o + 1]) + 1; o += 2
                for _ in range(l): r.append(r[-d])
            else: r.append(b[o]); o += 1
    return bytes(r[:n])
def seguidos(vale, n):
    o = 0
    while o + n * 40 < len(b):
        k = 0
        while vale(o, k): k += 1
        if k >= n: yield o, k
        o += 4
retrato = lambda o, k: rom(u32(o + k * 8)) and u16(o + k * 8 + 4) in (0x800, 0x1000) and u16(o + k * 8 + 6) == k
paleta = lambda o, k: rom(u32(o + k * 8)) and u16(o + k * 8 + 4) == k and u16(o + k * 8 + 6) == 0
def entrenador(o, k):
    o += k * 40; return b[o] < 4 and b[o + 4] and 1 <= b[o + 32] <= 6 and not b[o + 33] and u32(o + 24) <= 1 and rom(u32(o + 36))
dibujos, cuantos = next((o, k) for o, k in seguidos(retrato, 80) if k < 200)   # la de los Pokémon es igual, pero con más de 400
tabla = next(seguidos(entrenador, 700))[0] - 40
paletas = next(o for o, k in seguidos(paleta, cuantos) if k < 200 and b[u32(o) - 0x8000000] == 0x10)
for x in sys.argv[3:]:
    nombre, n = x.split('='); i = b[tabla + int(n) * 40 + 3]; d = lz(u32(dibujos + i * 8) - 0x8000000); p = struct.unpack('<16H', lz(u32(paletas + i * 8) - 0x8000000)[:32])
    im = Image.new('RGBA', (64, 64))
    for t in range(64):
        for y in range(8):
            for z in range(8):
                c = d[t * 32 + y * 4 + z // 2] >> z % 2 * 4 & 15
                if c: im.putpixel((t % 8 * 8 + z, t // 8 * 8 + y), tuple((p[c] >> s & 31) * 255 // 31 for s in (0, 5, 10)) + (255,))
    im.save(salida / f'{nombre}.png')
print(len(sys.argv) - 3, 'retratos')
