"""Genera docs/js/nucleo/datos-bw.js a partir de dos ROM españolas sin randomizar: Pokémon Negro o Blanco, y Negro 2 o Blanco 2.
Uso: python3 generar-datos-bw.py NEGRO.nds NEGRO2.nds      Además escribe por pantalla los entrenadores importantes, para entrenadores.js.
De la ROM solo salen números de mapa y nombres sueltos; la ROM no se guarda en el repositorio."""
import json, pathlib, re, struct, sys
from collections import defaultdict

def ficheros(d=0xF000, ruta=''):
    o, n, _ = struct.unpack_from('<IHH', b, FNT + (d & 0xFFF) * 8); o += FNT
    while (k := b[o]):
        nombre = b[o + 1:o + 1 + (k & 127)].decode('latin1'); o += 1 + (k & 127)
        if k & 128: yield from ficheros(struct.unpack_from('<H', b, o)[0], ruta + nombre + '/'); o += 2
        else: yield ruta + nombre, n; n += 1
def narc(ruta):
    a, z = struct.unpack_from('<II', b, FAT + RUTAS[ruta] * 8); c = b[a:z]
    n = struct.unpack_from('<H', c, 0x18)[0]; g = 0x10 + struct.unpack_from('<I', c, 0x14)[0]; g += struct.unpack_from('<I', c, g + 4)[0] + 8
    return [c[g + x:g + y] for x, y in (struct.unpack_from('<II', c, 0x1C + i * 8) for i in range(n))]
def textos(c):
    """Cada línea va cifrada; las que empiezan por F100 llevan además 9 bits por letra."""
    lineas, seccion = struct.unpack_from('<H', c, 2)[0], struct.unpack_from('<I', c, 12)[0]; r = []; semilla = 0x7C89
    for i in range(lineas):
        o, n, _ = struct.unpack_from('<IHH', c, seccion + 4 + i * 8); k = semilla; v = []; semilla = (semilla + 0x2983) & 0xFFFF
        for x in struct.unpack_from(f'<{n}H', c, seccion + o): v.append(x ^ k); k = ((k << 3) | (k >> 13)) & 0xFFFF
        if v and v[0] == 0xF100:
            t = sum(x << 16 * j for j, x in enumerate(v[1:])); v = [t >> 9 * j & 511 for j in range((n - 1) * 16 // 9)]; v = v[:v.index(511)] if 511 in v else v
        r.append(''.join(map(chr, v)).split('\uffff')[0])
    return r

# Dónde está cada cosa: bancos de objetos, lugares, entrenadores y sus clases; salvajes; y datos de los entrenadores
JUEGOS = [('BW', (b'IRB', b'IRA'), (54, 89, 190, 191), 'a/1/2/6', 'a/0/9/2'), ('B2W2', (b'IRE', b'IRD'), (64, 109, 382, 383), 'a/1/2/7', 'a/0/9/1')]
IMPORTANTES = 'Cheren', 'Bel', 'N', 'Ghechis', 'Rival', 'Acromo', 'Menek', 'Sombrío', 'Mirto'
j = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
if len(sys.argv) != 3: sys.exit(__doc__)
salida = '// Archivo generado por herramientas/generar-datos-bw.py. No editar a mano.\n'
for (juego, codigos, bancos, salvajes, entrenadores), rom in zip(JUEGOS, sys.argv[1:]):
    b = pathlib.Path(rom).read_bytes(); FNT, _, FAT, _ = struct.unpack_from('<4I', b, 0x40)
    if b[12:15] not in codigos: sys.exit(f'{rom} no es la ROM que toca: van primero Negro o Blanco y después Negro 2 o Blanco 2')
    RUTAS = dict(ficheros()); T = narc('a/0/0/2'); OBJETOS, LUGARES, NOMBRES, CLASES = (textos(T[i]) for i in bancos)
    z = narc('a/0/1/2')[0]; zonas = [z[i:i + 48] for i in range(0, len(z), 48)]; enc = narc(salvajes)
    # Los 3 bits altos son otra cosa en Negro 2. El primer byte de cada tabla es la frecuencia en hierba o cueva
    andando = [i for i, q in enumerate(zonas) if (n := struct.unpack_from('<H', q, 20)[0] & 0x1FFF) < len(enc) and enc[n][0]]
    salida += f'export const MAPAS_{juego}={j([q[26] for q in zonas])};\nexport const SALVAJES_{juego}={j(andando)};\n'
    print(juego, len(zonas), 'mapas,', len(andando), 'con salvajes andando')
    d = defaultdict(list)
    for i, x in enumerate(narc(entrenadores)): d[CLASES[x[1]], NOMBRES[i]].append(i)
    for k, v in d.items():
        if k[0] in ('Líder', 'Alto Mando', 'Campeón', 'Campeona', 'Jefe Metro') or k[1] in IMPORTANTES: print(*k, v)
    for c in T:
        m = [x[1] for y in textos(c) if (x := re.match(r'(Medalla \w+)\ufffeConseguida', y))]
        if m: print(m); break
# Los objetos de Negro 2 son los de Negro y unos pocos más, con los mismos números
salida += f"export const OBJETOS_BW={j({i: n for i, n in enumerate(OBJETOS) if i > 536 and n != '(?)'})};\n"
(pathlib.Path(__file__).parent.parent / 'docs/js/nucleo/datos-bw.js').write_text(salida)
