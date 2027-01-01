"""Genera docs/js/nucleo/datos.js a partir de PKHeX (textos en español) y pret (mapas).
Uso: python3 generar-datos.py CARPETA_CON_PKHeX_pokeplatinum_pokeheartgold"""
import json,re,sys,pathlib
R=pathlib.Path(sys.argv[1]); T=R/'PKHeX/PKHeX.Core/Resources/text'
def lin(p): return (T/p).read_text('utf-8-sig').replace('\r','').split('\n')
esp=lin('other/es/text_Species_es.txt')[:650]; esp[0]=''
hab=lin('other/es/text_Abilities_es.txt')[:165]
nat=lin('other/es/text_Natures_es.txt')[:25]
obj=lin('items/text_Items_es.txt')[:537]; obj[0]=''
def l4():
    d={}
    for b in (0,2000,3000):
        for i,s in enumerate(lin(f'locations/gen4/text_hgss_{b:05d}_es.txt')):
            if s.strip(): d[b+i]=s.strip()
    return d
def l5():
    d={}
    for b in (0,30000,40000,60000):
        for i,s in enumerate(lin(f'locations/gen5/text_bw2_{b:05d}_es.txt')):
            if s.strip() and '\\x' not in s and '－' not in s: d[b+i if b==0 else b+i]=s.strip()
    return d
loc4,loc5=l4(),l5()
# HGSS: cabecera de mapa -> lugar
inc=R/'pokeheartgold/include/constants'
maps={m[1]:int(m[2]) for m in re.finditer(r'#define (MAP_\w+)\s+(\d+)',(inc/'maps.h').read_text())}
secs={m[1]:int(m[2]) for m in re.finditer(r'#define (MAPSEC_\w+)\s+(\d+)',(inc/'map_sections.h').read_text())}
hg={}
cur=None
# Mapas donde salen Pokémon salvajes andando (hierba o cueva); los de solo agua no cuentan
enc={e['map'] for e in json.loads((R/'pokeheartgold/files/fielddata/encountdata/gs_enc_data.json').read_text())['encounters'] if e['land']['rate']}
andando=[]
for l in (R/'pokeheartgold/src/data/map_headers.h').read_text().split('\n'):
    if m:=re.search(r'\[(MAP_\w+)\] = \{',l): cur=maps[m[1]]
    elif m:=re.search(r'\.mapsec = (MAPSEC_\w+)',l): hg[cur]=secs[m[1]]
    elif (m:=re.search(r'\.wildEncounterBank = ENCDATA_(\w+)',l)) and m[1] in enc: andando.append(cur)
# Platino
ids=[x.strip() for x in (R/'pokeplatinum/generated/map_headers.txt').read_text().split('\n') if x.strip()]
mens=[m['id'] for m in json.loads((R/'pokeplatinum/res/text/location_names.json').read_text())['messages']]
pt={}
for p in (R/'pokeplatinum/res/field/maps').glob('*/header.json'):
    j=json.loads(p.read_text()); n='MAP_HEADER_'+p.parent.name.upper()
    k=j.get('locationName')
    if n in ids and k in mens: pt[ids.index(n)]=mens.index(k)
andando_pt=[ids.index('MAP_HEADER_'+p.parent.name.upper()) for p in (R/'pokeplatinum/res/field/maps').glob('*/encounters.json') if json.loads(p.read_text()).get('land_rate')]
def arr(d): return [d.get(i,0) for i in range(max(d)+1)]
out=pathlib.Path(__file__).parent.parent/'docs/js/nucleo/datos.js'
j=lambda x: json.dumps(x,ensure_ascii=False,separators=(',',':'))
out.write_text(f"""// Archivo generado por herramientas/generar-datos.py. No editar a mano.
export const ESPECIES={j(esp)};
export const HABILIDADES={j(hab)};
export const NATURALEZAS={j(nat)};
export const OBJETOS={j(obj)};
export const LUGARES4={j(loc4)};
export const LUGARES5={j(loc5)};
export const MAPAS_PT={j(arr(pt))};
export const SALVAJES_PT={j(sorted(andando_pt))};
export const MAPAS_HGSS={j(arr(hg))};
export const SALVAJES_HGSS={j(sorted(andando))};
""")
print(len(esp),len(hab),len(nat),len(loc4),len(loc5),'pt',len(pt),'/',len(ids),'hg',len(hg),'/',len(maps))
for n,t in (('MAP_HEADER_ROUTE_201',pt),('MAP_HEADER_ETERNA_FOREST',pt)): print(n,loc4[t[ids.index(n)]])
for n in ('MAP_ROUTE_29','MAP_ILEX_FOREST','MAP_VIRIDIAN_FOREST'): print(n, loc4.get(hg.get(maps.get(n))))
print(esp[1],esp[487],esp[649],hab[1],hab[164],nat[0],nat[24],loc5[14], loc5.get(60001), loc4.get(2000), loc4.get(2001))

# Para el editor de partidas: los ataques y el alfabeto de 4.ª generación, desde el 0
ata=lin('other/es/text_Moves_es.txt')[:560]; ata[0]=''
tabla=(R/'PKHeX/PKHeX.Core/PKM/Strings/StringConverter4Util.cs').read_text('utf-8-sig').split('TableINT =>')[1].split('TableKOR =>')[0].replace('HGM, HGF',"'♂', '♀'")
letras=''.join(a.replace('\\','') for a in re.findall(r"'(\\.|[^'\\])'",tabla[tabla.index("'0', '1'"):]))
letras=re.sub('[①-⓿_]','\ufffd',letras.replace('⑧','×').replace('⑨','÷'))
(out.parent/'datos-editor.js').write_text(f"""// Archivo generado por herramientas/generar-datos.py. No editar a mano.
export const ATAQUES={j(ata)};
// Cada letra, por su número a partir del 0x121. Las que no se pueden escribir van como \\uFFFD
export const LETRAS4={j(letras)};
""")
