// @ts-nocheck — archivo generado: pégalo entero en Supabase > Edge Functions > locke

// servidor/fuente/locke.ts
import { createClient } from "npm:@supabase/supabase-js@2";

// docs/js/nucleo/datos.js
var ESPECIES = ["", "Bulbasaur", "Ivysaur", "Venusaur", "Charmander", "Charmeleon", "Charizard", "Squirtle", "Wartortle", "Blastoise", "Caterpie", "Metapod", "Butterfree", "Weedle", "Kakuna", "Beedrill", "Pidgey", "Pidgeotto", "Pidgeot", "Rattata", "Raticate", "Spearow", "Fearow", "Ekans", "Arbok", "Pikachu", "Raichu", "Sandshrew", "Sandslash", "Nidoran♀", "Nidorina", "Nidoqueen", "Nidoran♂", "Nidorino", "Nidoking", "Clefairy", "Clefable", "Vulpix", "Ninetales", "Jigglypuff", "Wigglytuff", "Zubat", "Golbat", "Oddish", "Gloom", "Vileplume", "Paras", "Parasect", "Venonat", "Venomoth", "Diglett", "Dugtrio", "Meowth", "Persian", "Psyduck", "Golduck", "Mankey", "Primeape", "Growlithe", "Arcanine", "Poliwag", "Poliwhirl", "Poliwrath", "Abra", "Kadabra", "Alakazam", "Machop", "Machoke", "Machamp", "Bellsprout", "Weepinbell", "Victreebel", "Tentacool", "Tentacruel", "Geodude", "Graveler", "Golem", "Ponyta", "Rapidash", "Slowpoke", "Slowbro", "Magnemite", "Magneton", "Farfetch’d", "Doduo", "Dodrio", "Seel", "Dewgong", "Grimer", "Muk", "Shellder", "Cloyster", "Gastly", "Haunter", "Gengar", "Onix", "Drowzee", "Hypno", "Krabby", "Kingler", "Voltorb", "Electrode", "Exeggcute", "Exeggutor", "Cubone", "Marowak", "Hitmonlee", "Hitmonchan", "Lickitung", "Koffing", "Weezing", "Rhyhorn", "Rhydon", "Chansey", "Tangela", "Kangaskhan", "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu", "Starmie", "Mr. Mime", "Scyther", "Jynx", "Electabuzz", "Magmar", "Pinsir", "Tauros", "Magikarp", "Gyarados", "Lapras", "Ditto", "Eevee", "Vaporeon", "Jolteon", "Flareon", "Porygon", "Omanyte", "Omastar", "Kabuto", "Kabutops", "Aerodactyl", "Snorlax", "Articuno", "Zapdos", "Moltres", "Dratini", "Dragonair", "Dragonite", "Mewtwo", "Mew", "Chikorita", "Bayleef", "Meganium", "Cyndaquil", "Quilava", "Typhlosion", "Totodile", "Croconaw", "Feraligatr", "Sentret", "Furret", "Hoothoot", "Noctowl", "Ledyba", "Ledian", "Spinarak", "Ariados", "Crobat", "Chinchou", "Lanturn", "Pichu", "Cleffa", "Igglybuff", "Togepi", "Togetic", "Natu", "Xatu", "Mareep", "Flaaffy", "Ampharos", "Bellossom", "Marill", "Azumarill", "Sudowoodo", "Politoed", "Hoppip", "Skiploom", "Jumpluff", "Aipom", "Sunkern", "Sunflora", "Yanma", "Wooper", "Quagsire", "Espeon", "Umbreon", "Murkrow", "Slowking", "Misdreavus", "Unown", "Wobbuffet", "Girafarig", "Pineco", "Forretress", "Dunsparce", "Gligar", "Steelix", "Snubbull", "Granbull", "Qwilfish", "Scizor", "Shuckle", "Heracross", "Sneasel", "Teddiursa", "Ursaring", "Slugma", "Magcargo", "Swinub", "Piloswine", "Corsola", "Remoraid", "Octillery", "Delibird", "Mantine", "Skarmory", "Houndour", "Houndoom", "Kingdra", "Phanpy", "Donphan", "Porygon2", "Stantler", "Smeargle", "Tyrogue", "Hitmontop", "Smoochum", "Elekid", "Magby", "Miltank", "Blissey", "Raikou", "Entei", "Suicune", "Larvitar", "Pupitar", "Tyranitar", "Lugia", "Ho-Oh", "Celebi", "Treecko", "Grovyle", "Sceptile", "Torchic", "Combusken", "Blaziken", "Mudkip", "Marshtomp", "Swampert", "Poochyena", "Mightyena", "Zigzagoon", "Linoone", "Wurmple", "Silcoon", "Beautifly", "Cascoon", "Dustox", "Lotad", "Lombre", "Ludicolo", "Seedot", "Nuzleaf", "Shiftry", "Taillow", "Swellow", "Wingull", "Pelipper", "Ralts", "Kirlia", "Gardevoir", "Surskit", "Masquerain", "Shroomish", "Breloom", "Slakoth", "Vigoroth", "Slaking", "Nincada", "Ninjask", "Shedinja", "Whismur", "Loudred", "Exploud", "Makuhita", "Hariyama", "Azurill", "Nosepass", "Skitty", "Delcatty", "Sableye", "Mawile", "Aron", "Lairon", "Aggron", "Meditite", "Medicham", "Electrike", "Manectric", "Plusle", "Minun", "Volbeat", "Illumise", "Roselia", "Gulpin", "Swalot", "Carvanha", "Sharpedo", "Wailmer", "Wailord", "Numel", "Camerupt", "Torkoal", "Spoink", "Grumpig", "Spinda", "Trapinch", "Vibrava", "Flygon", "Cacnea", "Cacturne", "Swablu", "Altaria", "Zangoose", "Seviper", "Lunatone", "Solrock", "Barboach", "Whiscash", "Corphish", "Crawdaunt", "Baltoy", "Claydol", "Lileep", "Cradily", "Anorith", "Armaldo", "Feebas", "Milotic", "Castform", "Kecleon", "Shuppet", "Banette", "Duskull", "Dusclops", "Tropius", "Chimecho", "Absol", "Wynaut", "Snorunt", "Glalie", "Spheal", "Sealeo", "Walrein", "Clamperl", "Huntail", "Gorebyss", "Relicanth", "Luvdisc", "Bagon", "Shelgon", "Salamence", "Beldum", "Metang", "Metagross", "Regirock", "Regice", "Registeel", "Latias", "Latios", "Kyogre", "Groudon", "Rayquaza", "Jirachi", "Deoxys", "Turtwig", "Grotle", "Torterra", "Chimchar", "Monferno", "Infernape", "Piplup", "Prinplup", "Empoleon", "Starly", "Staravia", "Staraptor", "Bidoof", "Bibarel", "Kricketot", "Kricketune", "Shinx", "Luxio", "Luxray", "Budew", "Roserade", "Cranidos", "Rampardos", "Shieldon", "Bastiodon", "Burmy", "Wormadam", "Mothim", "Combee", "Vespiquen", "Pachirisu", "Buizel", "Floatzel", "Cherubi", "Cherrim", "Shellos", "Gastrodon", "Ambipom", "Drifloon", "Drifblim", "Buneary", "Lopunny", "Mismagius", "Honchkrow", "Glameow", "Purugly", "Chingling", "Stunky", "Skuntank", "Bronzor", "Bronzong", "Bonsly", "Mime Jr.", "Happiny", "Chatot", "Spiritomb", "Gible", "Gabite", "Garchomp", "Munchlax", "Riolu", "Lucario", "Hippopotas", "Hippowdon", "Skorupi", "Drapion", "Croagunk", "Toxicroak", "Carnivine", "Finneon", "Lumineon", "Mantyke", "Snover", "Abomasnow", "Weavile", "Magnezone", "Lickilicky", "Rhyperior", "Tangrowth", "Electivire", "Magmortar", "Togekiss", "Yanmega", "Leafeon", "Glaceon", "Gliscor", "Mamoswine", "Porygon-Z", "Gallade", "Probopass", "Dusknoir", "Froslass", "Rotom", "Uxie", "Mesprit", "Azelf", "Dialga", "Palkia", "Heatran", "Regigigas", "Giratina", "Cresselia", "Phione", "Manaphy", "Darkrai", "Shaymin", "Arceus", "Victini", "Snivy", "Servine", "Serperior", "Tepig", "Pignite", "Emboar", "Oshawott", "Dewott", "Samurott", "Patrat", "Watchog", "Lillipup", "Herdier", "Stoutland", "Purrloin", "Liepard", "Pansage", "Simisage", "Pansear", "Simisear", "Panpour", "Simipour", "Munna", "Musharna", "Pidove", "Tranquill", "Unfezant", "Blitzle", "Zebstrika", "Roggenrola", "Boldore", "Gigalith", "Woobat", "Swoobat", "Drilbur", "Excadrill", "Audino", "Timburr", "Gurdurr", "Conkeldurr", "Tympole", "Palpitoad", "Seismitoad", "Throh", "Sawk", "Sewaddle", "Swadloon", "Leavanny", "Venipede", "Whirlipede", "Scolipede", "Cottonee", "Whimsicott", "Petilil", "Lilligant", "Basculin", "Sandile", "Krokorok", "Krookodile", "Darumaka", "Darmanitan", "Maractus", "Dwebble", "Crustle", "Scraggy", "Scrafty", "Sigilyph", "Yamask", "Cofagrigus", "Tirtouga", "Carracosta", "Archen", "Archeops", "Trubbish", "Garbodor", "Zorua", "Zoroark", "Minccino", "Cinccino", "Gothita", "Gothorita", "Gothitelle", "Solosis", "Duosion", "Reuniclus", "Ducklett", "Swanna", "Vanillite", "Vanillish", "Vanilluxe", "Deerling", "Sawsbuck", "Emolga", "Karrablast", "Escavalier", "Foongus", "Amoonguss", "Frillish", "Jellicent", "Alomomola", "Joltik", "Galvantula", "Ferroseed", "Ferrothorn", "Klink", "Klang", "Klinklang", "Tynamo", "Eelektrik", "Eelektross", "Elgyem", "Beheeyem", "Litwick", "Lampent", "Chandelure", "Axew", "Fraxure", "Haxorus", "Cubchoo", "Beartic", "Cryogonal", "Shelmet", "Accelgor", "Stunfisk", "Mienfoo", "Mienshao", "Druddigon", "Golett", "Golurk", "Pawniard", "Bisharp", "Bouffalant", "Rufflet", "Braviary", "Vullaby", "Mandibuzz", "Heatmor", "Durant", "Deino", "Zweilous", "Hydreigon", "Larvesta", "Volcarona", "Cobalion", "Terrakion", "Virizion", "Tornadus", "Thundurus", "Reshiram", "Zekrom", "Landorus", "Kyurem", "Keldeo", "Meloetta", "Genesect"];
var HABILIDADES = ["—", "Hedor", "Llovizna", "Impulso", "Armadura Batalla", "Robustez", "Humedad", "Flexibilidad", "Velo Arena", "Elec. Estática", "Absorbe Elec", "Absorbe Agua", "Despiste", "Aclimatación", "Ojo Compuesto", "Insomnio", "Cambio Color", "Inmunidad", "Absorbe Fuego", "Polvo Escudo", "Ritmo Propio", "Ventosas", "Intimidación", "Sombra Trampa", "Piel Tosca", "Superguarda", "Levitación", "Efecto Espora", "Sincronía", "Cuerpo Puro", "Cura Natural", "Pararrayos", "Dicha", "Nado Rápido", "Clorofila", "Iluminación", "Calco", "Potencia", "Punto Tóxico", "Fuerza Mental", "Escudo Magma", "Velo Agua", "Imán", "Insonorizar", "Cura Lluvia", "Chorro Arena", "Presión", "Sebo", "Madrugar", "Cuerpo Llama", "Fuga", "Vista Lince", "Corte Fuerte", "Recogida", "Pereza", "Entusiasmo", "Gran Encanto", "Más", "Menos", "Predicción", "Viscosidad", "Mudar", "Agallas", "Escama Especial", "Viscosecreción", "Espesura", "Mar Llamas", "Torrente", "Enjambre", "Cabeza Roca", "Sequía", "Trampa Arena", "Espíritu Vital", "Humo Blanco", "Energía Pura", "Caparazón", "Esclusa de Aire", "Tumbos", "Electromotor", "Rivalidad", "Impasible", "Manto Níveo", "Gula", "Irascible", "Liviano", "Ignífugo", "Simple", "Piel Seca", "Descarga", "Puño Férreo", "Antídoto", "Adaptable", "Encadenado", "Hidratación", "Poder Solar", "Pies Rápidos", "Normalidad", "Francotirador", "Muro Mágico", "Indefenso", "Rezagado", "Experto", "Defensa Hoja", "Zoquete", "Rompemoldes", "Afortunado", "Detonación", "Anticipación", "Alerta", "Ignorante", "Cromolente", "Filtro", "Inicio Lento", "Intrépido", "Colector", "Gélido", "Roca Sólida", "Nevada", "Recogemiel", "Cacheo", "Audaz", "Multitipo", "Don Floral", "Mal Sueño", "Hurto", "Potencia Bruta", "Respondón", "Nerviosismo", "Competitivo", "Flaqueza", "Cuerpo Maldito", "Alma Cura", "Compiescolta", "Armadura Frágil", "Metal Pesado", "Metal Liviano", "Multiescamas", "Ímpetu Tóxico", "Ímpetu Ardiente", "Cosecha", "Telepatía", "Veleta", "Funda", "Toque Tóxico", "Regeneración", "Sacapecho", "Ímpetu Arena", "Piel Milagro", "Cálculo Final", "Ilusión", "Impostor", "Allanamiento", "Momia", "Autoestima", "Justiciero", "Cobardía", "Espejo Mágico", "Herbívoro", "Bromista", "Poder Arena", "Punta Acero", "Modo Daruma", "Tinovictoria", "Turbollama", "Terravoltaje"];
var NATURALEZAS = ["Fuerte", "Huraña", "Audaz", "Firme", "Pícara", "Osada", "Dócil", "Plácida", "Agitada", "Floja", "Miedosa", "Activa", "Seria", "Alegre", "Ingenua", "Modesta", "Afable", "Mansa", "Tímida", "Alocada", "Serena", "Amable", "Grosera", "Cauta", "Rara"];
var OBJETOS = ["", "Master Ball", "Ultra Ball", "Super Ball", "Poké Ball", "Safari Ball", "Malla Ball", "Buceo Ball", "Nido Ball", "Acopio Ball", "Turno Ball", "Lujo Ball", "Honor Ball", "Ocaso Ball", "Sana Ball", "Veloz Ball", "Gloria Ball", "Poción", "Antídoto", "Antiquemar", "Antihielo", "Despertar", "Antiparalizador", "Restaurar Todo", "Poción Máxima", "Hiperpoción", "Superpoción", "Cura Total", "Revivir", "Revivir Máximo", "Agua Fresca", "Refresco", "Limonada", "Leche Mu-mu", "Polvo Energía", "Raíz Energía", "Polvo Curación", "Hierba Revivir", "Éter", "Éter Máximo", "Elixir", "Elixir Máximo", "Galleta Lava", "Zumo de Baya", "Ceniza Sagrada", "Más PS", "Proteína", "Hierro", "Carbohidratos", "Calcio", "Caramelo Raro", "Más PP", "Zinc", "PP Máximos", "Barrita Plus", "Protección X", "Crítico X", "Ataque X", "Defensa X", "Velocidad X", "Precisión X", "Ataque Especial X", "Defensa Especial X", "Pokémuñeco", "Cola de Skitty", "Flauta Azul", "Flauta Amarilla", "Flauta Roja", "Flauta Negra", "Flauta Blanca", "Sal Cardumen", "Concha Cardumen", "Parte Roja", "Parte Azul", "Parte Amarilla", "Parte Verde", "Superrepelente", "Repelente Máximo", "Cuerda Huida", "Repelente", "Piedra Solar", "Piedra Lunar", "Piedra Fuego", "Piedra Trueno", "Piedra Agua", "Piedra Hoja", "Miniseta", "Seta Grande", "Perla", "Perla Grande", "Polvo Estelar", "Trozo de Estrella", "Pepita de Oro", "Escama Corazón", "Miel", "Abono Rápido", "Abono Lento", "Abono Fijador", "Abono Brote", "Fósil Raíz", "Fósil Garra", "Fósil Hélix", "Fósil Domo", "Ámbar Viejo", "Fósil Coraza", "Fósil Cráneo", "Hueso Raro", "Piedra Día", "Piedra Noche", "Piedra Alba", "Piedra Oval", "Piedra Espíritu", "Griseosfera", "Té", "(?)", "Autógrafo", "HidroROM", "FulgoROM", "PiroROM", "CrioROM", "(?)", "Caja de Pokémon", "Botiquín", "Estuche de MT", "Tarro de Caramelos", "Bolsillo de Mejoras", "Maleta", "Bolsillo de Captura", "Bolsillo de Combate", "(?)", "(?)", "(?)", "(?)", "(?)", "Corazón Dulce", "Diamansfera", "Lustresfera", "Carta Inicial", "Carta Favoritos", "Carta Invitar", "Carta Gracias", "Carta Pregunta", "Carta Gustos", "Carta Respuesta", "Carta Puente S", "Carta Puente F", "Carta Puente A", "Carta Puente V", "Carta Puente P", "Baya Zreza", "Baya Atania", "Baya Meloc", "Baya Safre", "Baya Perasi", "Baya Zanama", "Baya Aranja", "Baya Caquic", "Baya Ziuela", "Baya Zidra", "Baya Higog", "Baya Wiki", "Baya Ango", "Baya Guaya", "Baya Pabaya", "Baya Frambu", "Baya Oram", "Baya Latano", "Baya Peragu", "Baya Pinia", "Baya Grana", "Baya Algama", "Baya Ispero", "Baya Meluce", "Baya Uvav", "Baya Tamate", "Baya Mais", "Baya Aostan", "Baya Rautan", "Baya Monli", "Baya Wikano", "Baya Plama", "Baya Sambia", "Baya Rudion", "Baya Andano", "Baya Caoca", "Baya Pasio", "Baya Gualot", "Baya Tamar", "Baya Rimoya", "Baya Pomaro", "Baya Kebia", "Baya Acardo", "Baya Kouba", "Baya Payapa", "Baya Yecana", "Baya Alcho", "Baya Drasi", "Baya Anjiro", "Baya Dillo", "Baya Baribá", "Baya Chilan", "Baya Lichi", "Baya Gonlan", "Baya Aslac", "Baya Yapati", "Baya Aricoc", "Baya Zonlan", "Baya Arabol", "Baya Enigma", "Baya Lagro", "Baya Chiri", "Baya Jaboca", "Baya Magua", "Polvo Brillo", "Hierba Blanca", "Brazal Firme", "Repartir Experiencia", "Garra Rápida", "Cascabel Alivio", "Hierba Mental", "Cinta Elección", "Roca del Rey", "Polvo Plata", "Moneda Amuleto", "Amuleto", "Rocío Bondad", "Diente Marino", "Escama Marina", "Bola de Humo", "Piedra Eterna", "Cinta Aguante", "Huevo Suerte", "Periscopio", "Revest. Metálico", "Restos", "Escama de Dragón", "Bola Luminosa", "Arena Fina", "Piedra Dura", "Semilla Milagro", "Gafas de Sol", "Cinturón Negro", "Imán", "Agua Mística", "Pico Afilado", "Flecha Venenosa", "Hielo Perpetuo", "Hechizo", "Cuchara Torcida", "Carbón", "Colmillo de Dragón", "Pañuelo de Seda", "Mejora", "Cascabel Concha", "Incienso Marino", "Incienso Suave", "Puño Suerte", "Polvo Metálico", "Hueso Grueso", "Puerro", "Pañuelo Rojo", "Pañuelo Azul", "Pañuelo Rosa", "Pañuelo Verde", "Pañuelo Amarillo", "Lupa", "Cinta Fuerte", "Gafas Especiales", "Cinturón de Experto", "Refleluz", "Vidasfera", "Hierba Única", "Toxisfera", "Llamasfera", "Polvo Veloz", "Banda Aguante", "Telescopio", "Metrónomo", "Bola Férrea", "Cola Plúmbea", "Lazo Destino", "Lodo Negro", "Roca Helada", "Roca Suave", "Roca Calor", "Roca Lluvia", "Garra Garfio", "Pañuelo Elección", "Toxiestrella", "Brazal Recio", "Cinto Recio", "Lente Recia", "Banda Recia", "Tobillera Recia", "Pesa Recia", "Muda Concha", "Raíz Grande", "Gafas Elección", "Tabla Llama", "Tabla Linfa", "Tabla Trueno", "Tabla Pradal", "Tabla Helada", "Tabla Fuerte", "Tabla Tóxica", "Tabla Terrax", "Tabla Cielo", "Tabla Mental", "Tabla Bicho", "Tabla Pétrea", "Tabla Terror", "Tabla Draco", "Tabla Oscura", "Tabla Acero", "Incienso Raro", "Incienso Roca", "Incienso Lento", "Incienso Acua", "Incienso Floral", "Incienso Duplo", "Incienso Puro", "Protector", "Electrizador", "Magmatizador", "Disco Extraño", "Tela Terrible", "Garra Afilada", "Colmillo Agudo", "MT01", "MT02", "MT03", "MT04", "MT05", "MT06", "MT07", "MT08", "MT09", "MT10", "MT11", "MT12", "MT13", "MT14", "MT15", "MT16", "MT17", "MT18", "MT19", "MT20", "MT21", "MT22", "MT23", "MT24", "MT25", "MT26", "MT27", "MT28", "MT29", "MT30", "MT31", "MT32", "MT33", "MT34", "MT35", "MT36", "MT37", "MT38", "MT39", "MT40", "MT41", "MT42", "MT43", "MT44", "MT45", "MT46", "MT47", "MT48", "MT49", "MT50", "MT51", "MT52", "MT53", "MT54", "MT55", "MT56", "MT57", "MT58", "MT59", "MT60", "MT61", "MT62", "MT63", "MT64", "MT65", "MT66", "MT67", "MT68", "MT69", "MT70", "MT71", "MT72", "MT73", "MT74", "MT75", "MT76", "MT77", "MT78", "MT79", "MT80", "MT81", "MT82", "MT83", "MT84", "MT85", "MT86", "MT87", "MT88", "MT89", "MT90", "MT91", "MT92", "MO01", "MO02", "MO03", "MO04", "MO05", "MO06", "(?)", "(?)", "Kit de Explorador", "Saca Botín", "Reglamento", "Poké Radar", "Tarjeta de Puntos", "Guía de Viaje", "Caja de Sellos", "Caja Corazón", "Bolsa de Sellos", "Bloc de Amigos", "Llave de la Central", "Talismán", "Llave Galaxia", "Cadena Roja", "Mapa", "Buscapelea", "Monedero", "Caña Vieja", "Caña Buena", "Supercaña", "Psydugadera", "Pokochera", "Bici", "Llave de la Suite", "Carta del Prof. Oak", "Pluma Lunar", "Carné de Socio", "Flauta Azur", "Ticket del Barco", "Pase de Concurso", "Piedra Magma", "Paquete", "Cupón 1", "Cupón 2", "Cupón 3", "Llave del Almacén", "Medicina Secreta", "Cámara Lucha", "Gracídea", "Llave Secreta", "Caja Bonguri", "Bloc Unown", "Plantabayas", "Zahorí", "Tarjeta Azul", "Cola de Slowpoke", "Cascabel Claro", "Llave Magnética", "Llave del Sótano", "Squirgadera", "Escama Roja", "Objeto Perdido", "Magnetopase", "Maquinaria", "Pluma Plateada", "Pluma Arcoíris", "Huevo Misterioso", "Bonguri Rojo", "Bonguri Azul", "Bonguri Amarillo", "Bonguri Verde", "Bonguri Rosa", "Bonguri Blanco", "Bonguri Negro", "Rapid Ball", "Nivel Ball", "Cebo Ball", "Peso Ball", "Amor Ball", "Amigo Ball", "Luna Ball", "Competi Ball", "Parque Ball", "Álbum", "Reproductor GB", "Cascabel Oleaje", "Caramelo Furia", "Tarjeta de Datos 01", "Tarjeta de Datos 02", "Tarjeta de Datos 03", "Tarjeta de Datos 04", "Tarjeta de Datos 05", "Tarjeta de Datos 06", "Tarjeta de Datos 07", "Tarjeta de Datos 08", "Tarjeta de Datos 09", "Tarjeta de Datos 10", "Tarjeta de Datos 11", "Tarjeta de Datos 12", "Tarjeta de Datos 13", "Tarjeta de Datos 14", "Tarjeta de Datos 15", "Tarjeta de Datos 16", "Tarjeta de Datos 17", "Tarjeta de Datos 18", "Tarjeta de Datos 19", "Tarjeta de Datos 20", "Tarjeta de Datos 21", "Tarjeta de Datos 22", "Tarjeta de Datos 23", "Tarjeta de Datos 24", "Tarjeta de Datos 25", "Tarjeta de Datos 26", "Tarjeta de Datos 27", "Esfera Verde", "Cápsula Candado", "Prisma Rojo", "Prisma Azul", "Misticristal"];
var LUGARES4 = { "0": "Lugar misterioso", "1": "Pueblo Hojaverde", "2": "Pueblo Arena", "3": "Pueblo Aromaflor", "4": "Pueblo Sosiego", "5": "Pueblo Caelestis", "6": "Ciudad Jubileo", "7": "Ciudad Canal", "8": "Ciudad Pirita", "9": "Ciudad Vetusta", "10": "Ciudad Corazón", "11": "Ciudad Pradera", "12": "Ciudad Rocavelo", "13": "Ciudad Marina", "14": "Ciudad Puntaneva", "15": "Liga Pokémon", "16": "Ruta 201", "17": "Ruta 202", "18": "Ruta 203", "19": "Ruta 204", "20": "Ruta 205", "21": "Ruta 206", "22": "Ruta 207", "23": "Ruta 208", "24": "Ruta 209", "25": "Ruta 210", "26": "Ruta 211", "27": "Ruta 212", "28": "Ruta 213", "29": "Ruta 214", "30": "Ruta 215", "31": "Ruta 216", "32": "Ruta 217", "33": "Ruta 218", "34": "Ruta 219", "35": "Ruta 220", "36": "Ruta 221", "37": "Ruta 222", "38": "Ruta 223", "39": "Ruta 224", "40": "Ruta 225", "41": "Ruta 226", "42": "Ruta 227", "43": "Ruta 228", "44": "Ruta 229", "45": "Ruta 230", "46": "Mina Pirita", "47": "Valle Eólico", "48": "Bosque Vetusto", "49": "Forja Fuego", "50": "Monte Corona", "51": "Columna Lanza", "52": "Gran Pantano", "53": "Ruinas Sosiego", "54": "Calle Victoria", "55": "Parque Compi", "56": "Plaza Amistad", "57": "Senda Desolada", "58": "Prado Aromaflor", "59": "Puerta Pirita", "60": "Isla Plenilunio", "61": "Fuente Despedida", "62": "Cueva Retorno", "63": "Paraíso Floral", "64": "Templo Puntaneva", "65": "Cueva Extravío", "66": "Mina Ruinamaníaco", "67": "Túnel Maníaco", "68": "Jardín Trofeo", "69": "Isla Hierro", "70": "Vieja Mansión", "71": "Base Galaxia", "72": "Orilla Veraz", "73": "Orilla Valor", "74": "Orilla Agudeza", "75": "Vía Manantial", "76": "Lago Veraz", "77": "Lago Valor", "78": "Lago Agudeza", "79": "Isla Lunanueva", "80": "Torre Batalla", "81": "Zona de Combate", "82": "Zona Sobrevivir", "83": "Zona de Descanso", "84": "Montaña Dura", "85": "Vía Costera", "86": "Sala del Origen", "87": "Caverna Veraz", "88": "Caverna Valor", "89": "Caverna Agudeza", "90": "Jubileo TV", "91": "Poké-reloj S.A.", "92": "GTS", "93": "Dojo PKMN", "94": "Museo Minero", "95": "Floristería", "96": "Tienda de Bicis", "97": "Auditorio", "98": "Pokochería", "99": "Templo", "100": "Guardería PKMN", "101": "C. C. Rocavelo", "102": "Casino", "103": "Biblioteca Canal", "104": "Faro Visión", "105": "Mercado Marino", "106": "Mansión Pokémon", "107": "Casa Huellas", "108": "Cafetería", "109": "Gran Lago", "110": "Restaurante", "111": "Parque Batalla", "112": "Frente Batalla", "113": "Fábrica Batalla", "114": "Castillo Batalla", "115": "Ruleta Batalla", "116": "Sala Batalla", "117": "Mundo Distorsión", "118": "Terminal Global", "119": "Mansión", "120": "Café Revancha", "121": "Sala de ROTOM", "122": "Edificio Galaxia", "123": "Ruinas Hierro", "124": "Ruinas Iceberg", "125": "Ruinas Pico Roca", "126": "Pueblo Primavera", "127": "Ciudad Cerezo", "128": "Ciudad Malva", "129": "Pueblo Azalea", "130": "Ciudad Orquídea", "131": "Ciudad Trigal", "132": "Ciudad Olivo", "133": "Ciudad Iris", "134": "Pueblo Caoba", "135": "Lago de la Furia", "136": "Ciudad Endrino", "137": "Monte Plateado", "138": "Pueblo Paleta", "139": "Ciudad Verde", "140": "Ciudad Plateada", "141": "Ciudad Celeste", "142": "Pueblo Lavanda", "143": "Ciudad Carmín", "144": "Ciudad Azulona", "145": "Ciudad Fucsia", "146": "Isla Canela", "147": "Meseta Añil", "148": "Ciudad Azafrán", "149": "Ruta 1", "150": "Ruta 2", "151": "Ruta 3", "152": "Ruta 4", "153": "Ruta 5", "154": "Ruta 6", "155": "Ruta 7", "156": "Ruta 8", "157": "Ruta 9", "158": "Ruta 10", "159": "Ruta 11", "160": "Ruta 12", "161": "Ruta 13", "162": "Ruta 14", "163": "Ruta 15", "164": "Ruta 16", "165": "Ruta 17", "166": "Ruta 18", "167": "Ruta 19", "168": "Ruta 20", "169": "Ruta 21", "170": "Ruta 22", "171": "Ruta 23", "172": "Ruta 24", "173": "Ruta 25", "174": "Ruta 26", "175": "Ruta 27", "176": "Ruta 28", "177": "Ruta 29", "178": "Ruta 30", "179": "Ruta 31", "180": "Ruta 32", "181": "Ruta 33", "182": "Ruta 34", "183": "Ruta 35", "184": "Ruta 36", "185": "Ruta 37", "186": "Ruta 38", "187": "Ruta 39", "188": "Ruta 40", "189": "Ruta 41", "190": "Ruta 42", "191": "Ruta 43", "192": "Ruta 44", "193": "Ruta 45", "194": "Ruta 46", "195": "Ruta 47", "196": "Ruta 48", "197": "Cueva DIGLETT", "198": "Mt. Moon", "199": "Cueva Celeste", "200": "Túnel Roca", "201": "Central Energía", "202": "Zona Safari", "203": "Islas Espuma", "204": "Torre BELLSPROUT", "205": "Torre Campana", "206": "Torre Quemada", "207": "Parque Nacional", "208": "Torre Radio", "209": "Ruinas Alfa", "210": "Cueva Unión", "211": "Pozo SLOWPOKE", "212": "Faro", "213": "Escon. T. Rocket", "214": "Encinar", "215": "Túnel Trigal", "216": "Mt. Mortero", "217": "Ruta Helada", "218": "Islas Remolino", "219": "Cueva M Plateado", "220": "Cueva Oscura", "221": "Calle Victoria", "222": "Guarida Dragón", "223": "Cataratas Tohjo", "224": "Bosque Verde", "225": "Carpa Pokéathlon", "226": "S.S. Aqua", "227": "Entrada Safari", "228": "Cueva Acantilado", "229": "Acceso al Frente", "230": "Senda Dindón", "231": "Ruinas de Sinjoh", "232": "Torre Oculta", "233": "Pokéwalker", "234": "Paso Acantilado", "2000": "Pareja guardería", "2001": "Intercambio", "2002": "Intercambio", "2003": "Kanto", "2004": "Johto", "2005": "Hoenn", "2006": "Sinnoh", "2007": "----------", "2008": "Tierra lejana", "2009": "Viajero", "2010": "Quinoa", "2011": "Cintia", "2012": "Lugar misterioso", "2013": "Sr. Pokémon", "2014": "Cástor", "3000": "Lugar encantador", "3001": "Pokémon Ranger", "3002": "Lugar lejano", "3003": "Película Pokémon", "3004": "Película PKMN 06", "3005": "Película PKMN 07", "3006": "Película PKMN 08", "3007": "Película PKMN 09", "3008": "Película PKMN 10", "3009": "Película PKMN 11", "3010": "Película PKMN 12", "3011": "Película PKMN 13", "3012": "Película PKMN 14", "3013": "Película PKMN 15", "3014": "Película PKMN 16", "3015": "Animación PKMN", "3016": "Space World", "3017": "Space World 06", "3018": "Space World 07", "3019": "Space World 08", "3020": "Space World 09", "3021": "Space World 10", "3022": "Space World 11", "3023": "Space World 12", "3024": "Space World 13", "3025": "Space World 14", "3026": "Space World 15", "3027": "Space World 16", "3028": "Pokémon Festa", "3029": "Pokémon Festa 06", "3030": "Pokémon Festa 07", "3031": "Pokémon Festa 08", "3032": "Pokémon Festa 09", "3033": "Pokémon Festa 10", "3034": "Pokémon Festa 11", "3035": "Pokémon Festa 12", "3036": "Pokémon Festa 13", "3037": "Pokémon Festa 14", "3038": "Pokémon Festa 15", "3039": "Pokémon Festa 16", "3040": "POKéPARK", "3041": "POKéPARK 06", "3042": "POKéPARK 07", "3043": "POKéPARK 08", "3044": "POKéPARK 09", "3045": "POKéPARK 10", "3046": "POKéPARK 11", "3047": "POKéPARK 12", "3048": "POKéPARK 13", "3049": "POKéPARK 14", "3050": "POKéPARK 15", "3051": "POKéPARK 16", "3052": "Pokémon Center", "3053": "PC Tokio", "3054": "PC Osaka", "3055": "PC Fukuoka", "3056": "PC Nagoya", "3057": "PC Sapporo", "3058": "PC Yokohama", "3059": "Nintendo World", "3060": "Evento PKMN", "3061": "Evento PKMN 06", "3062": "Evento PKMN 07", "3063": "Evento PKMN 08", "3064": "Evento PKMN 09", "3065": "Evento PKMN 10", "3066": "Evento PKMN 11", "3067": "Evento PKMN 12", "3068": "Evento PKMN 13", "3069": "Evento PKMN 14", "3070": "Evento PKMN 15", "3071": "Evento PKMN 16", "3072": "Evento Wi-Fi", "3073": "Regalo Wi-Fi", "3074": "Club fans PKMN", "3075": "Sitio Evento", "3076": "Concierto Evento" };
var LUGARES5 = { "1": "Lugar misterioso", "2": "Lugar lejano", "4": "Pueblo Arcilla", "5": "Pueblo Terracota", "6": "Ciudad Gres", "7": "Ciudad Esmalte", "8": "Ciudad Porcelana", "9": "Ciudad Mayólica", "10": "Ciudad Fayenza", "11": "Ciudad Loza", "12": "Ciudad Teja", "13": "Ciudad Caolín", "14": "Ruta 1", "15": "Ruta 2", "16": "Ruta 3", "17": "Ruta 4", "18": "Ruta 5", "19": "Ruta 6", "20": "Ruta 7", "21": "Ruta 8", "22": "Ruta 9", "23": "Ruta 10", "24": "Ruta 11", "25": "Ruta 12", "26": "Ruta 13", "27": "Ruta 14", "28": "Ruta 15", "29": "Ruta 16", "30": "Ruta 17", "31": "Ruta 18", "32": "Solar de los Sueños", "33": "Bosque Azulejo", "34": "Zona Desierto", "35": "Castillo Ancestral", "36": "PWT", "37": "Cueva Electrorroca", "38": "Monte Tuerca", "39": "Torre Duodraco", "40": "Calle Victoria", "41": "Pueblo Ladrillo", "42": "Pueblo Arenisca", "43": "Pueblo Biscuit", "44": "Liga Pokémon", "45": "Palacio de N", "46": "Real Teselia", "47": "Estación Radial", "48": "Metro Batalla", "49": "Teatro Musical", "50": "Ciudad Negra", "51": "Bosque Blanco", "52": "Torre Unión", "53": "Cueva Manantial", "54": "Cueva Loza", "55": "Claro Filosofía", "56": "Torre de los Cielos", "57": "Pantano Teja", "58": "Centro Comercial", "59": "Gruta Superación", "60": "Laboratorio Transfer", "61": "Boquete Gigante", "62": "Isla Libertad", "63": "Laboratorio P+P", "64": "Puente Saeta", "65": "Puente de Fayenza", "66": "Puente Axial", "67": "Puente Villa", "68": "Puente Progreso", "69": "Zona Nexo", "70": "Santuario Abundancia", "71": "Bahía Arenisca", "72": "Bosque Perdidos", "73": "Cámara de Pruebas", "74": "Estancia Orientación", "75": "Bosque Nexo", "76": "Ciudad Mayólica", "77": "Ciudad Fayenza", "78": "Ciudad Loza", "79": "Ciudad Teja", "80": "Ciudad Caolín", "81": "Pueblo Arcilla", "82": "Bosque Blanco", "83": "Ciudad Negra", "84": "Alm. Frigoríficos", "85": "Cueva Electrorroca", "86": "Monte Tuerca", "87": "Torre Duodraco", "88": "Boquete Gigante", "89": "Puente de Fayenza", "90": "Puente Axial", "91": "Puente Villa", "92": "Puente Progreso", "93": "Ruta 5", "94": "Ruta 6", "95": "Ruta 7", "96": "Ruta 8", "97": "Ruta 9", "98": "Ruta 11", "99": "Ruta 12", "100": "Ruta 13", "101": "Ruta 14", "102": "Ruta 15", "103": "Ruta 16", "104": "Pueblo Ladrillo", "105": "Pueblo Arenisca", "106": "Acceso Terracota", "107": "Acceso Arenisca", "108": "Acceso Esmalte", "109": "Acceso Porcelana", "110": "Acceso Mayólica", "111": "Acceso Caolín", "112": "Acceso Negro", "113": "Acceso Blanco", "114": "Acceso Puente", "115": "Acceso Ruta", "116": "Ruinas Submarinas", "117": "Ciudad Engobe", "118": "Ciudad Hormigón", "119": "Ciudad Marga", "120": "Pokéwood", "121": "Galería Unión", "122": "Pueblo Ocre", "123": "Pueblo Chamota", "124": "Ruta 19", "125": "Ruta 20", "126": "Ruta 21", "127": "Ruta 22", "128": "Ruta 23", "129": "Cloacas Porcelana", "130": "Rancho Ocre", "131": "Polígono Hormigón", "132": "Montaña Reversia", "133": "Villa Horroris", "134": "Calle Victoria", "135": "Fragata Plasma", "136": "Pasadizo Ancestral", "137": "Túnel Yakón", "139": "Cavernogal Blanco", "140": "Rascacielos Negro", "141": "Gruta Marina", "142": "Cueva Psique", "143": "Claro Oculto", "144": "Acuatúnel", "145": "Acceso Hormigón", "146": "Acceso Engobe", "147": "Reserva Natural", "148": "Insigniárium", "149": "Ruinas Subterráneas", "150": "Sala Pico Roca", "151": "Sala Iceberg", "152": "Sala Hierro", "153": "Arboleda Promesa", "30002": "Intercambio", "30003": "Intercambio", "30004": "Kanto", "30005": "Johto", "30006": "Hoenn", "30007": "Sinnoh", "30008": "Tierra lejana", "30014": "Zona Nexo", "30015": "RAdar Pokémon", "40001": "Lugar encantador", "40002": "Lugar lejano", "40003": "Película Pokémon", "40004": "Película PKMN 10", "40005": "Película PKMN 11", "40006": "Película PKMN 12", "40007": "Película PKMN 13", "40008": "Película PKMN 14", "40009": "Película PKMN 15", "40010": "Película PKMN 16", "40011": "Película PKMN 17", "40012": "Película PKMN 18", "40013": "Película PKMN 19", "40014": "Película PKMN 20", "40015": "Centro Pokémon", "40016": "Animación PKMN", "40017": "CP Tokio", "40018": "CP Osaka", "40019": "CP Fukuoka", "40020": "CP Nagoya", "40021": "CP Sapporo", "40022": "CP Yokohama", "40023": "Campeonato Mundial", "40024": "Camp. Mundial 2010", "40025": "Camp. Mundial 2011", "40026": "Camp. Mundial 2012", "40027": "Camp. Mundial 2013", "40028": "Camp. Mundial 2014", "40029": "Camp. Mundial 2015", "40030": "Camp. Mundial 2016", "40031": "Camp. Mundial 2017", "40032": "Camp. Mundial 2018", "40033": "Camp. Mundial 2019", "40034": "Camp. Mundial 2020", "40035": "Campeonato", "40036": "Campeonato 2010", "40037": "Campeonato 2011", "40038": "Campeonato 2012", "40039": "Campeonato 2013", "40040": "Campeonato 2014", "40041": "Campeonato 2015", "40042": "Campeonato 2016", "40043": "Campeonato 2017", "40044": "Campeonato 2018", "40045": "Campeonato 2019", "40046": "Campeonato 2020", "40047": "Evento de VJ", "40048": "Evento de VJ 2010", "40049": "Evento de VJ 2011", "40050": "Evento de VJ 2012", "40051": "Evento de VJ 2013", "40052": "Evento de VJ 2014", "40053": "Evento de VJ 2015", "40054": "Evento de VJ 2016", "40055": "Evento de VJ 2017", "40056": "Evento de VJ 2018", "40057": "Evento de VJ 2019", "40058": "Evento de VJ 2020", "40059": "Evento PKMN", "40060": "Torneo", "40061": "Evento de Juegos", "40062": "Club Fans PKMN", "40063": "Pokémon Sunday", "40064": "Plaza Reto", "40065": "Reto Batalla", "40066": "Pista Entrenadores", "40067": "Tour de Batalla", "40068": "Concierto Pokémon", "40069": "Regalo Wi-Fi", "40070": "Pokémon Ranger", "40071": "Unión Ranger", "40072": "PBR", "40073": "Pokémon Dream World", "40074": "Evento PKMN 10", "40075": "Evento PKMN 11", "40076": "Evento PKMN 12", "40077": "Evento PKMN 13", "40078": "Evento PKMN 14", "40079": "Evento PKMN 15", "40080": "Evento PKMN 16", "40081": "Evento PKMN 17", "40082": "Evento PKMN 18", "40083": "Evento PKMN 19", "40084": "Evento PKMN 20", "40085": "Pokémon Festa", "40086": "Pokémon Festa 10", "40087": "Pokémon Festa 11", "40088": "Pokémon Festa 12", "40089": "Pokémon Festa 13", "40090": "Pokémon Festa 14", "40091": "Pokémon Festa 15", "40092": "Pokémon Festa 16", "40093": "Pokémon Festa 17", "40094": "Pokémon Festa 18", "40095": "Pokémon Festa 19", "40096": "Pokémon Festa 20", "40097": "POKÉPARK", "40098": "POKÉPARK 10", "40099": "POKÉPARK 11", "40100": "POKÉPARK 12", "40101": "POKÉPARK 13", "40102": "POKÉPARK 14", "40103": "POKÉPARK 15", "40104": "POKÉPARK 16", "40105": "POKÉPARK 17", "40106": "POKÉPARK 18", "40107": "POKÉPARK 19", "40108": "POKÉPARK 20", "40109": "Sitio Evento", "60001": "Persona lejana", "60002": "Pareja guardería", "60003": "Criapokémon" };
var MAPAS_PT = [0, 0, 0, 6, 6, 6, 6, 6, 91, 91, 91, 90, 90, 90, 90, 90, 90, 90, 90, 6, 6, 6, 6, 6, 6, 6, 6, 6, 118, 93, 6, 6, 6, 7, 7, 7, 7, 7, 103, 103, 103, 7, 7, 7, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 94, 8, 8, 8, 8, 8, 9, 9, 9, 9, 9, 9, 96, 122, 122, 122, 122, 9, 9, 9, 9, 21, 9, 9, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 23, 24, 27, 10, 10, 10, 10, 98, 97, 97, 99, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 102, 101, 101, 101, 101, 101, 101, 12, 12, 12, 12, 12, 12, 30, 13, 13, 13, 13, 13, 13, 13, 105, 13, 13, 13, 13, 13, 13, 104, 14, 14, 14, 14, 14, 14, 14, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 81, 81, 81, 81, 111, 40, 81, 81, 0, 46, 46, 46, 47, 47, 48, 48, 49, 49, 0, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 51, 51, 0, 11, 0, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 0, 54, 54, 54, 54, 54, 54, 0, 55, 0, 56, 57, 0, 58, 58, 59, 59, 60, 60, 84, 84, 84, 84, 0, 61, 62, 62, 62, 62, 62, 62, 63, 0, 0, 0, 64, 64, 64, 64, 64, 64, 65, 65, 66, 68, 69, 69, 69, 69, 69, 69, 69, 70, 70, 70, 70, 70, 70, 70, 70, 70, 0, 71, 71, 71, 71, 71, 71, 76, 76, 87, 77, 77, 88, 78, 78, 89, 79, 79, 111, 111, 0, 0, 80, 80, 80, 80, 80, 80, 0, 0, 72, 72, 73, 110, 109, 109, 74, 75, 16, 17, 18, 19, 19, 20, 20, 20, 21, 21, 0, 22, 23, 23, 24, 24, 24, 24, 24, 24, 25, 25, 25, 26, 26, 27, 106, 106, 106, 27, 27, 28, 28, 107, 109, 109, 109, 109, 29, 29, 30, 31, 31, 32, 32, 32, 33, 33, 33, 34, 36, 55, 36, 37, 37, 37, 37, 39, 40, 0, 0, 42, 0, 0, 43, 44, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 95, 3, 3, 4, 4, 4, 4, 100, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 82, 82, 82, 82, 120, 82, 82, 83, 83, 83, 83, 83, 83, 83, 119, 83, 0, 35, 38, 41, 0, 45, 85, 0, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 81, 2, 3, 4, 5, 82, 83, 7, 108, 80, 71, 15, 15, 71, 40, 41, 42, 43, 43, 43, 52, 52, 52, 52, 52, 52, 86, 86, 66, 67, 69, 53, 104, 6, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 97, 112, 112, 80, 113, 116, 114, 115, 101, 118, 118, 71, 117, 121, 122, 117, 117, 117, 117, 117, 117, 117, 117, 117, 117, 117, 51, 51, 6, 69, 123, 50, 124, 43, 125];
var SALVAJES_PT = [198, 199, 200, 203, 204, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 225, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 244, 245, 246, 247, 248, 249, 254, 258, 259, 262, 263, 264, 267, 268, 269, 270, 271, 272, 273, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 300, 301, 302, 303, 311, 312, 315, 318, 336, 340, 342, 343, 344, 345, 346, 347, 349, 350, 353, 354, 356, 357, 358, 359, 360, 361, 362, 363, 365, 366, 367, 371, 373, 380, 382, 383, 385, 388, 392, 395, 399, 400, 403, 406, 407, 469, 471, 504, 505, 506, 507, 508, 509, 512, 513, 515, 518, 519, 520, 521, 522, 523, 524, 525, 526, 527, 528, 529, 530, 531, 532];
var MAPAS_HGSS = [0, 0, 0, 0, 0, 0, 230, 206, 209, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 170, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 190, 191, 192, 193, 194, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 126, 126, 126, 126, 126, 126, 126, 127, 127, 127, 127, 127, 127, 128, 129, 130, 131, 132, 133, 133, 133, 133, 6, 133, 133, 133, 133, 134, 135, 136, 137, 167, 168, 169, 188, 189, 207, 179, 180, 210, 129, 183, 183, 184, 184, 6, 197, 198, 200, 55, 204, 205, 208, 209, 211, 212, 134, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 178, 133, 133, 133, 133, 190, 134, 177, 128, 129, 131, 132, 130, 134, 136, 191, 178, 127, 199, 203, 224, 201, 184, 225, 195, 196, 210, 210, 204, 204, 128, 128, 128, 128, 6, 128, 129, 129, 129, 129, 128, 129, 180, 180, 182, 186, 227, 227, 6, 220, 211, 221, 221, 129, 211, 131, 131, 131, 131, 208, 208, 208, 208, 208, 131, 131, 131, 131, 131, 131, 131, 131, 215, 131, 131, 131, 131, 131, 131, 131, 118, 131, 131, 131, 131, 131, 131, 187, 187, 133, 206, 209, 131, 212, 212, 212, 212, 212, 212, 132, 132, 132, 132, 132, 132, 130, 130, 130, 130, 130, 217, 217, 217, 132, 130, 218, 218, 218, 191, 134, 213, 213, 213, 216, 216, 216, 222, 81, 81, 81, 81, 81, 81, 81, 81, 81, 111, 111, 80, 80, 80, 80, 80, 80, 80, 112, 112, 80, 113, 116, 114, 115, 234, 225, 225, 225, 225, 225, 225, 225, 225, 222, 136, 136, 136, 136, 136, 135, 135, 174, 174, 223, 174, 15, 15, 15, 15, 15, 15, 15, 226, 226, 226, 226, 226, 209, 209, 209, 209, 209, 209, 209, 209, 209, 209, 175, 209, 209, 209, 209, 209, 226, 226, 132, 182, 205, 205, 205, 205, 205, 205, 205, 205, 205, 205, 228, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 143, 143, 143, 143, 143, 143, 143, 143, 188, 132, 134, 136, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 126, 130, 143, 143, 158, 154, 156, 153, 163, 144, 144, 144, 134, 134, 148, 148, 148, 148, 148, 121, 148, 148, 148, 148, 148, 148, 148, 229, 118, 118, 150, 164, 168, 150, 150, 150, 150, 164, 164, 166, 167, 159, 141, 141, 141, 141, 141, 141, 141, 142, 142, 142, 142, 142, 142, 142, 173, 131, 144, 144, 144, 148, 212, 208, 198, 198, 199, 199, 200, 203, 203, 203, 203, 203, 203, 219, 219, 219, 219, 219, 219, 219, 158, 201, 153, 153, 154, 140, 140, 140, 140, 140, 140, 140, 145, 55, 145, 145, 145, 145, 158, 145, 218, 207, 207, 201, 209, 209, 209, 155, 142, 141, 139, 139, 139, 139, 139, 139, 139, 138, 138, 138, 138, 138, 146, 146, 176, 151, 151, 198, 137, 137, 0, 153, 198, 131, 148, 231, 231, 231, 232, 232, 232, 149, 229, 229, 229, 229, 153, 160, 227, 227, 131, 144, 0, 15];
var SALVAJES_HGSS = [7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 90, 93, 96, 99, 106, 107, 108, 113, 117, 119, 120, 121, 122, 123, 124, 126, 145, 146, 147, 151, 152, 153, 154, 155, 156, 176, 177, 178, 179, 181, 217, 237, 238, 239, 242, 243, 250, 251, 252, 315, 332, 333, 334, 335, 336, 337, 338, 339, 341, 342, 357, 414, 422, 448, 450, 451, 452, 453, 454, 455, 456, 459, 460, 461, 462, 463, 464, 486, 487, 490, 491, 492];

// docs/js/nucleo/datos-bw.js
var MAPAS_BW = [50, 50, 50, 50, 50, 50, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 108, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 109, 46, 8, 8, 8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 47, 47, 47, 47, 47, 47, 47, 47, 47, 48, 48, 49, 49, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 110, 110, 110, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 111, 111, 111, 13, 13, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 52, 52, 52, 0, 0, 32, 32, 33, 33, 55, 34, 34, 115, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 36, 36, 36, 37, 37, 37, 37, 38, 38, 38, 38, 38, 38, 38, 39, 39, 39, 39, 39, 39, 39, 39, 39, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 73, 61, 61, 61, 61, 61, 62, 62, 62, 63, 63, 71, 116, 116, 116, 116, 116, 116, 116, 116, 64, 114, 114, 114, 65, 66, 67, 67, 67, 67, 67, 67, 67, 67, 68, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 69, 75, 75, 75, 75, 75, 75, 75, 75, 75, 76, 77, 78, 79, 80, 83, 82, 84, 85, 86, 87, 88, 89, 90, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 14, 115, 15, 106, 16, 16, 16, 53, 53, 17, 17, 17, 18, 18, 19, 19, 54, 54, 74, 19, 20, 56, 56, 56, 56, 56, 20, 20, 21, 57, 114, 22, 114, 58, 58, 59, 59, 59, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 24, 114, 24, 25, 114, 26, 26, 107, 26, 27, 112, 70, 70, 28, 112, 114, 60, 28, 29, 114, 72, 72, 31, 31, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 41, 41, 41, 41, 41, 41, 42, 42, 42, 42, 42, 42, 43, 43, 43, 43, 0, 30, 51, 51, 51];
var SALVAJES_BW = [113, 152, 154, 155, 157, 158, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 195, 196, 197, 200, 201, 202, 203, 205, 206, 207, 208, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 234, 238, 255, 317, 319, 321, 324, 325, 326, 329, 331, 333, 334, 335, 337, 339, 340, 341, 342, 345, 346, 348, 352, 353, 354, 355, 358, 365, 368, 370, 374, 376, 378, 383, 385, 387];
var MAPAS_B2W2 = [50, 50, 50, 50, 50, 50, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 108, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 109, 46, 8, 8, 8, 8, 148, 8, 8, 8, 8, 9, 9, 9, 9, 47, 47, 47, 47, 47, 47, 47, 47, 47, 48, 48, 49, 49, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 110, 110, 110, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 111, 111, 111, 13, 13, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 52, 52, 52, 0, 0, 32, 32, 33, 33, 55, 34, 34, 115, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 36, 36, 36, 37, 37, 37, 37, 38, 38, 38, 38, 38, 38, 38, 39, 39, 39, 39, 39, 39, 39, 39, 39, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 73, 61, 61, 61, 61, 61, 62, 62, 62, 63, 63, 71, 116, 116, 116, 116, 116, 116, 116, 116, 64, 114, 114, 114, 65, 66, 67, 67, 67, 67, 67, 67, 67, 67, 68, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 69, 75, 75, 75, 75, 75, 75, 75, 75, 75, 76, 77, 78, 79, 80, 83, 82, 84, 85, 86, 87, 88, 89, 90, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 14, 115, 15, 106, 16, 16, 16, 53, 53, 17, 17, 17, 18, 18, 19, 19, 54, 54, 74, 19, 20, 56, 56, 56, 56, 56, 20, 20, 21, 57, 114, 22, 114, 58, 58, 59, 59, 59, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 24, 114, 24, 25, 114, 26, 26, 107, 26, 27, 112, 70, 70, 28, 112, 114, 60, 28, 29, 114, 72, 72, 31, 31, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 41, 41, 41, 41, 41, 41, 42, 42, 114, 42, 42, 42, 43, 43, 43, 43, 0, 30, 51, 51, 51, 117, 117, 117, 117, 117, 117, 117, 117, 117, 117, 124, 146, 122, 122, 122, 122, 122, 130, 130, 125, 145, 118, 118, 118, 118, 118, 145, 118, 118, 131, 131, 123, 123, 123, 132, 133, 126, 144, 119, 119, 119, 119, 119, 119, 114, 119, 119, 127, 128, 128, 128, 139, 140, 139, 140, 139, 140, 140, 139, 140, 139, 8, 117, 121, 121, 139, 140, 8, 129, 129, 129, 129, 129, 8, 8, 118, 136, 136, 136, 137, 137, 137, 38, 133, 133, 133, 133, 133, 141, 141, 142, 143, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 10, 10, 10, 10, 10, 10, 10, 10, 17, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 149, 120, 120, 120, 133, 133, 133, 133, 134, 120, 135, 135, 135, 135, 135, 135, 135, 135, 135, 147, 9, 120, 134, 134, 134, 134, 134, 134, 134, 134, 134, 134, 6, 7, 42, 122, 13, 134, 10, 61, 67, 49, 37, 123, 149, 149, 150, 151, 152, 153];
var SALVAJES_B2W2 = [113, 152, 154, 155, 157, 158, 160, 161, 175, 176, 178, 180, 181, 182, 195, 196, 197, 200, 201, 202, 203, 205, 206, 207, 208, 228, 230, 231, 232, 233, 234, 238, 255, 317, 319, 321, 324, 325, 326, 329, 331, 333, 334, 335, 337, 339, 340, 341, 342, 345, 346, 348, 365, 368, 370, 374, 376, 378, 383, 385, 387, 437, 445, 446, 456, 457, 461, 462, 474, 475, 495, 496, 497, 498, 499, 500, 503, 504, 505, 506, 507, 508, 510, 511, 512, 513, 514, 515, 516, 531, 532, 533, 534, 535, 536, 537, 538, 539, 540, 541, 542, 551, 565, 569, 570, 571, 572, 584, 587, 588, 589, 590, 591, 592, 593, 594, 595, 596, 609, 610, 611, 612, 613];
var OBJETOS_BW = { "537": "Escama Bella", "538": "Mineral Evol", "539": "Piedra Pómez", "540": "Cas. Dentado", "541": "Globo Helio", "542": "Tarjeta Roja", "543": "Blanco", "544": "Ban. Atadura", "545": "Tubérculo", "546": "Pila", "547": "Botón Escape", "548": "G. Fuego", "549": "G. Agua", "550": "G. Eléctrica", "551": "G. Planta", "552": "G. Hielo", "553": "G. Lucha", "554": "G. Veneno", "555": "G. Tierra", "556": "G. Voladora", "557": "G. Psíquica", "558": "G. Bicho", "559": "G. Roca", "560": "G. Fantasma", "561": "G. Dragón", "562": "G. Siniestra", "563": "G. Acero", "564": "G. Normal", "565": "P. Vigor", "566": "P. Músculo", "567": "P. Aguante", "568": "P. Intelecto", "569": "P. Mente", "570": "P. Ímpetu", "571": "P. Bella", "572": "Fósil Tapa", "573": "Fósil Pluma", "574": "T. Libertad", "575": "Regalosfera", "576": "Ensueño Ball", "577": "Pokéseñuelo", "578": "Neceser", "579": "Crán. Dragón", "580": "Seta Aroma", "581": "Maxipepita", "582": "Sarta Perlas", "583": "Frag. Cometa", "584": "Real Cobre", "585": "Real Plata", "586": "Real Oro", "587": "Ánfora", "588": "Brazal", "589": "Efi. Antigua", "590": "Cor. Antigua", "591": "Porcehelado", "592": "Directo 2", "593": "Veloc. X 2", "594": "Especial X 2", "595": "D. Esp. X 2", "596": "Defensa X 2", "597": "Ataque X 2", "598": "Prec. X 2", "599": "Veloc. X 3", "600": "Especial X 3", "601": "D. Esp. X 3", "602": "Defensa X 3", "603": "Ataque X 3", "604": "Prec. X 3", "605": "Veloc. X 6", "606": "Especial X 6", "607": "D. Esp. X 6", "608": "Defensa X 6", "609": "Ataque X 6", "610": "Prec. X 6", "611": "Habilitador", "612": "Tiraobjeto", "613": "Activaobjeto", "614": "Quitaestado", "615": "Directo 3", "616": "Orbe Claro", "617": "Orbe Oscuro", "618": "MT93", "619": "MT94", "620": "MT95", "621": "Videomisor", "623": "Envío 1", "624": "Envío 2", "625": "Envío 3", "626": "Videomisor", "627": "C. Insignias", "628": "Punta ADN", "629": "Punta ADN", "630": "Pase", "631": "Amuleto Oval", "632": "Amuleto Iris", "633": "Tarj. Plasma", "634": "Pañ. Sucio", "635": "Acromáquina", "636": "Obj. Perdido", "637": "Obj. Perdido", "638": "Espejo Veraz" };

// docs/js/nucleo/datos-boundless.js
var BOLSILLOS_BOUNDLESS = { "0": [[1, 16], [55, 133], [135, 148], [213, 327], [426, 427], [485, 500], [505, 531], [534, 535], [537, 564], [571, 573], [575, 577], [580, 590], [592, 615], [639, 748], [772, 779], [781, 798], [803, 803], [810, 810], [813, 822], [824, 824], [850, 880], [886, 886]], "1": [[17, 54], [134, 134], [504, 504], [565, 570], [591, 591], [749, 771], [811, 812], [823, 823], [887, 887], [1400, 1400]], "2": [[328, 425], [618, 620], [1424, 1522], [1578, 1578]], "3": [[149, 212]], "4": [[428, 484], [501, 503], [532, 533], [536, 536], [574, 574], [578, 579], [616, 617], [621, 638], [780, 780], [799, 802], [804, 809], [881, 885], [1401, 1404]] };
var MAPAS_BOUNDLESS = [50, 50, 50, 50, 50, 50, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 108, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 109, 46, 8, 8, 8, 8, 148, 8, 8, 8, 8, 9, 9, 9, 9, 47, 47, 47, 47, 47, 47, 47, 47, 47, 48, 48, 49, 49, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 110, 110, 110, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 111, 111, 111, 13, 13, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 52, 52, 52, 0, 0, 32, 32, 33, 33, 55, 34, 34, 115, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 36, 36, 36, 37, 37, 37, 37, 38, 38, 38, 38, 38, 38, 38, 39, 39, 39, 39, 39, 39, 39, 39, 39, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 73, 61, 61, 61, 61, 61, 62, 62, 62, 63, 63, 71, 116, 116, 116, 116, 116, 116, 116, 116, 64, 114, 114, 114, 65, 66, 67, 67, 67, 67, 67, 67, 67, 67, 68, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 69, 75, 75, 75, 75, 75, 75, 75, 75, 75, 76, 77, 78, 79, 80, 83, 82, 84, 85, 86, 87, 88, 89, 90, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 14, 115, 15, 106, 16, 16, 16, 53, 53, 17, 17, 17, 18, 18, 19, 19, 54, 54, 74, 19, 20, 56, 56, 56, 56, 56, 20, 20, 21, 57, 114, 22, 114, 58, 58, 59, 59, 59, 23, 172, 23, 23, 23, 23, 23, 23, 23, 23, 24, 114, 24, 25, 114, 26, 26, 107, 26, 27, 112, 70, 70, 28, 112, 114, 60, 28, 29, 114, 72, 72, 31, 31, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 41, 41, 41, 41, 41, 41, 42, 42, 114, 42, 42, 42, 43, 43, 43, 43, 0, 30, 51, 51, 51, 117, 117, 117, 117, 117, 117, 117, 117, 117, 117, 124, 146, 122, 122, 122, 122, 122, 130, 130, 125, 145, 118, 118, 118, 118, 118, 145, 118, 118, 131, 131, 123, 123, 123, 132, 133, 126, 144, 119, 119, 119, 119, 119, 119, 114, 119, 119, 127, 128, 128, 128, 139, 140, 139, 140, 139, 140, 140, 139, 140, 139, 8, 117, 121, 121, 139, 140, 8, 129, 129, 129, 129, 129, 8, 8, 118, 136, 136, 136, 137, 137, 137, 38, 133, 133, 133, 133, 133, 141, 141, 142, 143, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 10, 10, 10, 10, 10, 10, 10, 10, 17, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 149, 120, 120, 120, 133, 133, 133, 133, 134, 120, 135, 135, 135, 135, 135, 135, 135, 135, 135, 147, 9, 120, 134, 134, 134, 134, 134, 134, 134, 134, 134, 134, 6, 7, 42, 122, 13, 134, 10, 61, 67, 49, 37, 123, 149, 149, 150, 151, 152, 153, 50, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 67, 111, 23, 171, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 256, 256, 256, 257, 258, 258, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 288, 289, 290, 290, 290, 290, 290, 290, 290, 274, 274, 256, 256, 256, 256, 256, 256, 256, 289, 291, 292, 291, 291, 291, 291, 291, 291, 291, 272, 272, 272, 272, 293, 293, 272, 272, 294, 295, 272, 296, 272, 287, 262, 262, 262, 262, 262, 297, 297, 297, 262, 262, 264, 298, 298, 298, 266, 266, 266, 266, 299, 300, 301, 301, 301, 266, 266, 300, 267, 302, 269, 303, 268, 304, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 279, 279, 279, 288, 281, 281, 283, 283, 279, 279, 279, 279, 279, 279, 283, 283, 283, 305, 258, 258, 258, 283, 259, 259, 259, 259, 259, 306, 307, 308, 309, 309, 309, 310, 258, 258, 260, 260, 306, 268, 268, 268, 268, 268, 268, 268, 268, 308, 308, 308, 308, 308, 308, 311, 308, 307, 296, 296, 296, 296, 296, 296, 296, 296, 296, 296, 268, 312, 313, 313, 313, 311, 311, 311, 314, 315, 314, 316, 315, 315, 317, 307, 307, 318, 277, 318, 319, 320, 320, 320, 320, 321, 321, 321, 312, 322, 323, 324, 325, 325, 325, 325, 325, 277, 277, 277, 277, 277, 277, 277, 277, 277, 277, 277, 277, 277, 277];
var SALVAJES_BOUNDLESS = [113, 152, 154, 155, 157, 158, 160, 161, 175, 176, 178, 180, 181, 182, 195, 196, 197, 200, 201, 202, 203, 205, 206, 207, 208, 228, 230, 231, 232, 233, 234, 238, 255, 317, 319, 321, 324, 325, 326, 329, 331, 333, 334, 335, 337, 339, 340, 341, 342, 345, 346, 348, 365, 368, 370, 374, 376, 378, 383, 385, 387, 437, 445, 446, 456, 457, 461, 462, 474, 475, 495, 496, 497, 498, 499, 500, 503, 504, 505, 506, 507, 508, 510, 511, 512, 513, 514, 515, 516, 531, 532, 533, 534, 535, 536, 537, 538, 539, 540, 541, 542, 551, 565, 569, 570, 571, 572, 584, 587, 588, 589, 590, 591, 592, 593, 594, 595, 596, 609, 610, 611, 612, 613, 614, 616, 617, 619, 620, 621, 622, 623, 624, 625, 635, 636, 1027, 1032, 1033, 1036, 1037, 1039, 1041, 1042, 1043, 1045, 1046, 1048, 1049, 1050, 1052, 1054, 1092, 1093, 1108, 1109, 1113, 1114, 1115, 1120, 1123, 1124, 1129, 1168, 1178, 1179, 1204, 1207, 1208, 1209, 1210, 1211, 1212, 1213, 1214, 1215, 1218, 1219, 1220, 1221, 1222, 1223, 1224, 1225, 1227, 1228, 1234, 1238, 1239, 1240, 1241, 1246, 1247, 1249, 1250, 1251, 1252, 1257];
var ESPECIES_BOUNDLESS = { "710": "Froakie", "711": "Frogadier", "712": "Greninja", "713": "Fletchling", "714": "Fletchindr", "715": "Talonflame", "716": "Flabébé", "717": "Floette", "718": "Florges", "719": "Pancham", "720": "Pangoro", "721": "Cutiefly", "722": "Ribombee", "723": "Rockruff", "724": "Lycanroc", "725": "Skwovet", "726": "Greedent", "727": "Obstagoon", "728": "Nymble", "729": "Lokix", "730": "Pawmi", "731": "Pawmo", "732": "Pawmot", "733": "Smoliv", "734": "Dolliv", "735": "Arboliva", "736": "Clodsire", "737": "Skrelp", "738": "Dragalge", "739": "Dewpider", "740": "Araquanid", "741": "Wimpod", "742": "Golisopod", "743": "Chewtle", "744": "Drednaw", "745": "Arrokuda", "746": "Barrskewda", "747": "Tadbulb", "748": "Bellibolt", "749": "Wiglett", "750": "Wugtrio", "751": "Skiddo", "752": "Gogoat", "753": "Mudbray", "754": "Mudsdale", "755": "Rookidee", "756": "Corvsquire", "757": "Corvknight", "758": "Nickit", "759": "Thievul", "760": "Lechonk", "761": "Oinkologne", "762": "Tarountula", "763": "Spidops", "764": "Fidough", "765": "Dachsbun", "766": "Wattrel", "767": "Kilwattrel", "768": "Dhelmise", "769": "Bunnelby", "770": "Diggersby", "771": "Wooloo", "772": "Dubwool", "773": "Yamper", "774": "Boltund", "775": "Spritzee", "776": "Aromatisse", "777": "Yungoos", "778": "Gumshoos", "779": "Pyukumuku", "780": "Varoom", "781": "Revavroom", "782": "Swirlix", "783": "Slurpuff", "784": "Rolycoly", "785": "Carkol", "786": "Coalossal", "787": "Dedenne", "788": "Pikipek", "789": "Trumbeak", "790": "Toucannon", "791": "Grubbin", "792": "Charjabug", "793": "Vikavolt", "794": "Silicobra", "795": "Sandaconda", "796": "Snom", "797": "Frosmoth", "798": "Nacli", "799": "Naclstack", "800": "Garganacl", "801": "Litleo", "802": "Pyroar", "803": "Helioptile", "804": "Heliolisk", "805": "Tandemaus", "806": "Maushold", "807": "Stufful", "808": "Bewear", "809": "Chespin", "810": "Quilladin", "811": "Chesnaught", "812": "Fennekin", "813": "Braixen", "814": "Delphox", "815": "Inkay", "816": "Malamar", "817": "Klawf", "818": "Comfey", "819": "Salandit", "820": "Salazzle", "821": "Mareanie", "822": "Toxapex", "823": "Bruxish", "824": "Perrserker", "825": "Clobbopus", "826": "Grapploct", "827": "Cufant", "828": "Copperajah", "829": "Toxel", "830": "Toxtricity", "831": "Charcadet", "832": "Armarouge", "833": "Ceruledge", "834": "Tinkatink", "835": "Tinkatuff", "836": "Tinkaton", "837": "Overqwil", "838": "Fomantis", "839": "Lurantis", "840": "Hatenna", "841": "Hattrem", "842": "Hatterene", "843": "Noibat", "844": "Noivern", "845": "Sizzlipede", "846": "Centskorch", "847": "Klefki", "848": "Togedemaru", "849": "Shroodle", "850": "Grafaiai", "851": "Glimmet", "852": "Glimmora", "853": "Sneasler", "854": "Impidimp", "855": "Morgrem", "856": "Grimmsnarl", "857": "Bombirdier", "858": "Toedscool", "859": "Toedscruel", "860": "Clauncher", "861": "Clawitzer", "862": "Gossifleur", "863": "Eldegoss", "864": "Falinks", "865": "Cramorant", "866": "Pincurchin", "867": "Espurr", "868": "Meowstic", "869": "Maschiff", "870": "Mabosstiff", "871": "Morelull", "872": "Shiinotic", "873": "Mimikyu", "874": "Goomy", "875": "Sliggoo", "876": "Goodra", "877": "Indeedee", "878": "Orthworm", "879": "Carbink", "880": "Sandygast", "881": "Bramblin", "882": "Applin", "883": "Scatterbug", "884": "Spewpa", "885": "Vivillon", "886": "Rellor", "887": "Blipbug", "888": "Dottler", "889": "Orbeetle", "890": "Morpeko", "891": "Flittle", "892": "Espathra", "893": "Cyclizar", "894": "Tyrunt", "895": "Tyrantrum", "896": "Sinistea", "897": "Poltegeist", "898": "Bounsweet", "899": "Steenee", "900": "Tsareena", "901": "Honedge", "902": "Doublade", "903": "Aegislash", "904": "Gimmighoul", "905": "Gholdengo", "906": "Rabsca", "907": "Crabrawler", "908": "Crabmnable", "909": "Passimian", "910": "Scorbunny", "911": "Raboot", "912": "Cinderace", "913": "Milcery", "914": "Alcremie", "915": "Furfrou", "916": "Pumpkaboo", "917": "Gourgeist", "918": "Phantump", "919": "Trevenant", "920": "Capsakid", "921": "Scovillain", "922": "Hawlucha", "923": "Sylveon", "924": "Farigiraf", "925": "Flamigo", "926": "Greavard", "927": "Houndstone", "928": "Minior", "929": "Oricorio", "930": "Squawkbily", "931": "Turtonator", "932": "Duraludon", "933": "Komala", "934": "Dreepy", "935": "Drakloak", "936": "Dragapult", "937": "Finizen", "938": "Palafin", "939": "Wishiwashi", "940": "Dondozo", "941": "Tatsugiri", "942": "Jangmo-o", "943": "Hakamo-o", "944": "Kommo-o", "945": "Eiscue", "946": "Drampa", "947": "Binacle", "948": "Barbaracle", "949": "Veluza", "950": "Bergmite", "951": "Avalugg", "952": "Flapple", "953": "Appletun", "954": "Kingambit", "955": "Cetitan", "956": "Arctovish", "957": "Dracovish", "958": "Basculgion", "959": "Spectrier", "960": "Yveltal", "961": "Tapu Lele", "962": "Urshifu", "963": "Amaura", "964": "Aurorus", "965": "Eternatus", "966": "Tapu Fini", "967": "Diancie", "968": "Munkidori", "969": "Tapu Bulu", "970": "Silvally", "971": "Marshadow", "972": "Glastrier", "973": "Kleavor", "974": "Pheromosa", "975": "Decidueye", "976": "Palossand", "977": "Rowlet", "978": "Dartrix", "979": "Litten", "980": "Torracat", "981": "Incineroar", "982": "Popplio", "983": "Brionne", "984": "Primarina", "985": "Grookey", "986": "Thwackey", "987": "Rillaboom", "988": "Sobble", "989": "Drizzile", "990": "Inteleon", "991": "Sprigatito", "992": "Floragato", "993": "Meowscrada", "994": "Fuecoco", "995": "Crocalor", "996": "Skeledirge", "997": "Quaxly", "998": "Quaxwell", "999": "Quaquaval", "1000": "Xerneas", "1001": "Solgaleo", "1002": "Lunala", "1003": "Zacian", "1004": "Zamazenta", "1005": "Baxcalibur", "1006": "Koraidon", "1007": "Miraidon", "1008": "Zygarde", "1009": "Wyrdeer", "1010": "Annihilape", "1011": "Ursaluna", "1012": "Tapu Koko", "1013": "Magearna", "1014": "Wo-Chien", "1015": "Ting-Lu", "1016": "Chi-Yu", "1017": "Buzzwole", "1018": "Nihilego", "1019": "Sirfetch'd", "1020": "Archaludon", "1021": "Volcanion", "1022": "Oranguru", "1023": "Cursola", "1024": "Mr. Rime", "1025": "Dracozolt", "1026": "Arctozolt", "1027": "Frigibax", "1028": "Arctibax", "1029": "Fezandipti", "1030": "Enamorus", "1031": "Dudnsparce", "1032": "Zeraora", "1033": "Cetoddle", "1034": "Dipplin", "1035": "Sinistcha", "1036": "Hydrapple", "1037": "Xurkitree", "1038": "Celesteela", "1039": "Kartana", "1040": "Guzzlord", "1041": "Poipole", "1042": "Naganadel", "1043": "Stakataka", "1044": "Blacphalon", "1045": "Meltan", "1046": "Melmetal", "1047": "Zarude", "1048": "Calyrex", "1049": "Bramblghst", "1050": "Poltchgist", "1051": "Ogerpon", "1052": "Cosmog", "1053": "Cosmoem", "1054": "Necrozma", "1055": "Colmilargo", "1056": "Colagrito", "1057": "Furioseta", "1058": "Melenalet.", "1059": "Reptalada", "1060": "Pelarena", "1061": "Bramaluna", "1062": "Ondulagua", "1063": "Flamariete", "1064": "Electrof.", "1065": "Hoopa", "1066": "Cód. Cero", "1067": "Runerigus", "1068": "Stonjorner", "1069": "Kubfu", "1070": "Regieleki", "1071": "Regidrago", "1072": "Ferrodada", "1073": "Ferrosaco", "1074": "Ferropalm.", "1075": "Ferrocu.", "1076": "Ferropol.", "1077": "Ferropúas", "1078": "Chien-Pao", "1079": "Ferropld.", "1080": "Ferroverd.", "1081": "Okidogi", "1082": "Ferromole", "1083": "Ferrotesta", "1084": "Terapagos", "1085": "Pecharunt" };
var HABILIDADES_BOUNDLESS = { "165": "Velo Aroma", "166": "Velo Flor", "167": "Carrillo", "168": "Mutatipo", "169": "Pelaje Recio", "170": "Prestidigitador", "171": "Antibalas", "172": "Tenacidad", "173": "Mandíbula Fuerte", "174": "Piel Helada", "175": "Velo Dulce", "176": "Cambio Táctico", "177": "Alas Vendaval", "178": "Megadisparador", "179": "Manto Frondoso", "180": "Simbiosis", "181": "Garra Dura", "182": "Piel Feérica", "183": "Baba", "184": "Piel Celeste", "185": "Amor Filial", "186": "Aura Oscura", "187": "Aura Feérica", "188": "Rompeaura", "189": "Mar del Albor", "190": "Tierra del Ocaso", "191": "Ráfaga Delta", "192": "Firmeza", "193": "Huida", "194": "Retirada", "195": "Hidrorrefuerzo", "196": "Ensañamiento", "197": "Escudo Limitado", "198": "Vigilante", "199": "Pompa", "200": "Acero Templado", "201": "Cólera", "202": "Quitanieves", "203": "Remoto", "204": "Voz Fluida", "205": "Primer auxilio", "206": "Piel Eléctrica", "207": "Cola Surf", "208": "Banco", "209": "Disfraz", "210": "Fuerte Afecto", "211": "Agrupamiento", "212": "Corrosión", "213": "Letargo Perenne", "214": "Regia Presencia", "215": "Revés", "216": "Pareja de Baile", "217": "Batería", "218": "Peluche", "219": "Cuerpo Vívido", "220": "Coránima", "221": "Rizos Rebeldes", "222": "Receptor", "223": "Reacción Química", "224": "Ultraimpulso", "225": "Sistema Alfa", "226": "Electrogénesis", "227": "Psicogénesis", "228": "Nebulogénesis", "229": "Herbogénesis", "230": "Guardia Metálica", "231": "Guardia Espectro", "232": "Armadura Prisma", "233": "Fuerza Cerebral", "234": "Espada Indómita", "235": "Escudo Recio", "236": "Líbero", "237": "Recogebolas", "238": "Pelusa", "239": "Hélice Caudal", "240": "Coraza Reflejo", "241": "Tragamisil", "242": "Acérrimo", "243": "Combustible", "244": "Punk Rock", "245": "Expulsarena", "246": "Escama de Hielo", "247": "Maduración", "248": "Cara de Hielo", "249": "Fuente Energía", "250": "Mimetismo", "251": "Antibarrera", "252": "Alma Acerada", "253": "Cuerpo Mortal", "254": "Alma Errante", "255": "Monotema", "256": "Gas Reactivo", "257": "Velo Pastel", "258": "Mutapetito", "259": "Mano Rápida", "260": "Puño Invisible", "261": "Medicina Extraña", "262": "Transistor", "263": "Mandíbula Dragón", "264": "Relincho Blanco", "265": "Relincho Negro", "266": "Unidad Ecuestre", "267": "Unidad Ecuestre", "268": "Olor Persistente", "269": "Disemillar", "270": "Termoconversión", "271": "Coraza Ira", "272": "Sal Purificadora", "273": "Cuerpo Horneado", "274": "Surcavientos", "275": "Perro Guardián", "276": "Transportarrocas", "277": "Energía Eólica", "278": "Cambio Heroico", "280": "Dinamo", "281": "Paleosíntesis", "282": "Carga Cuark", "283": "Cuerpo Áureo", "284": "Caldero Debacle", "285": "Espada Debacle", "286": "Tablilla Debacle", "287": "Abalorio Debacle", "288": "Latido Oricalco", "289": "Motor Hadrónico", "290": "Oportunista", "291": "Rumia", "292": "Cortante", "293": "General Supremo", "294": "Unísono", "295": "Capa Tóxica", "296": "Cola Armadura", "297": "Geofagia", "298": "Poder Fúngico", "299": "Ojo Mental", "300": "Néctar Dulce", "301": "Hospitalidad", "302": "Cadena Tóxica", "304": "Teracambio", "305": "Teracaparazón", "306": "Teraformación 0", "307": "Títere Tóxico", "308": "Turbotaladro", "309": "Piel Dragontina", "310": "Megasolar", "311": "Salpicante", "312": "Impulso Anguila", "313": "Crin de Fuego", "314": "Aura Protectora", "400": "Dosel", "401": "Ojo Certero", "402": "Caldera", "403": "Arenas Movedizas", "404": "Choque Tóxico", "405": "Golpe Único", "406": "Flujo Rápido", "407": "Motor del Alma", "408": "Desventaja", "409": "Núcleo Fundido", "410": "Puño del Trueno", "411": "Señor Tormenta", "412": "Núcleo Nulo", "413": "Pesadilla Eterna" };
var ATAQUES_BOUNDLESS = { "562": "Eructo", "564": "Red Viscosa", "565": "Aguijón Letal", "566": "Golpe Fantasma", "568": "Rugido Guerra", "570": "Carga Parábola", "572": "Tormenta Floral", "573": "Liofilización", "574": "Voz Cautivadora", "575": "Última Palabra", "577": "Beso Drenaje", "580": "Campo de Hierba", "581": "Campo de Niebla", "583": "Carantoña", "584": "Viento Feérico", "585": "Fuerza Lunar", "586": "Estruendo", "588": "Escudo Real", "589": "Camaradería", "590": "Confidencia", "591": "Tormenta Diam.", "592": "Chorro de Vapor", "593": "Paso Dimensional", "594": "Shuriken Agua", "595": "Llama Embrujada", "596": "Barrera Espin.", "598": "Onda Anómala", "601": "Geocontrol", "604": "Campo Eléctrico", "605": "Brillo Mágico", "608": "Ojitos Tiernos", "609": "Moflete Estát.", "611": "Acoso", "612": "Puño Incremento", "613": "Ala Mortífera", "614": "Mil Flechas", "615": "Mil Temblores", "616": "Fuerza Telúrica", "617": "Luz Aniquiladora", "618": "Pulso Primig.", "619": "Filo del Abismo", "620": "Ascenso Draco", "621": "Cerco Dimensión", "659": "Recogearena", "660": "Escaramuza", "661": "Búnker", "662": "Puntada Sombría", "663": "Lariat Oscuro", "664": "Aria Burbuja", "665": "Martillo Hielo", "667": "Fuerza Equina", "668": "Absorbefuerza", "669": "Cuchilla Solar", "670": "Follaje", "675": "Golpe Mordaza", "678": "Campo Psíquico", "679": "Plancha", "680": "Látigo Ígneo", "681": "Chulería", "684": "Cuerno Certero", "686": "Danza Despertar", "688": "Patada Tropical", "691": "Fragor Escamas", "692": "Martillo Dragón", "693": "Giro Vil", "694": "Velo Aurora", "705": "Cañón Floral", "706": "Psicocolmillo", "707": "Pataleta", "708": "Hueso Sombrío", "709": "Roca Veloz", "710": "Hidroariete", "711": "Láser Prisma", "712": "Robasombra", "713": "Meteoimpacto", "714": "Rayo Umbrío", "715": "Ojos Llorosos", "716": "Electropunzada", "717": "Furia Natural", "718": "Multiataque", "720": "Cabeza Sorpresa", "721": "Puños Plasma", "722": "Géiser Fotónico", "742": "Ferropuño Doble", "744": "Cañón Dinamax", "745": "Disparo Certero", "748": "Bastión Final", "751": "Dracoflechas", "754": "Electropico", "755": "Branquibocado", "775": "Estruendo Escama", "776": "Plancha Corp.", "778": "Batería Asalto", "780": "Balón Ígneo", "781": "Tajo Supremo", "782": "Embate Supremo", "783": "Rueda Aural", "784": "Vasto Impacto", "785": "Punzada Rama", "786": "Amplificador", "787": "Ácido Málico", "788": "Fuerza G", "789": "Choque Anímico", "790": "Cautivapor", "791": "Gota Vital", "792": "Obstrucción", "793": "Irreverencia", "794": "Asalto Estelar", "796": "Metaláser", "799": "Ráfaga Escamas", "800": "Rayo Meteórico", "801": "Moluscañón", "803": "Fitoimpulso", "806": "Golpe Rastrero", "807": "Envidia Ard.", "808": "Desahogo", "809": "Poltergeist", "812": "Viraje", "813": "Triple Axel", "814": "Ala Bis", "815": "Arenas Ard.", "816": "Cura Selvática", "817": "Golpe Oscuro", "818": "Azote Torrencial", "819": "Electrojaula", "820": "Dracoenergía", "821": "Mirada Heladora", "822": "Furia Candente", "823": "Patada Relámpago", "824": "Lanza Glacial", "825": "Orbes Espectro", "826": "Conjuro Funesto", "827": "Garra Nociva", "828": "Asalto Barrera", "830": "Hachazo Pétreo", "831": "Ciclón Primavera", "833": "Erupción de Ira", "834": "Envite Acuático", "835": "Clorofiláser", "836": "Viento Carámbano", "837": "Danza Triunfal", "838": "Arremetida", "839": "Mil Púas Tóxicas", "840": "Ala Aural", "841": "Rencor Reprimido", "842": "Retracción", "843": "Triple Flecha", "844": "Marcha Espectral", "845": "Tajo Metralla", "851": "Teraexplosión", "853": "Patada Hacha", "854": "Homenaje Póstumo", "855": "Fotocolisión", "857": "Puño Jet", "858": "Extracto Picante", "859": "Quemarrueda", "860": "Proliferación", "861": "Pirueta Helada", "862": "Asalto Espadón", "864": "Salazón", "865": "Triple Inmersión", "866": "Giro Mortífero", "868": "Deslome", "869": "Genufendiente", "870": "Truco Floral", "871": "Canto Ardiente", "872": "Danza Acuática", "873": "Furia Taurina", "874": "Fiebre Dorada", "875": "Psicohojas", "876": "Hidrovapor", "877": "Calamidad", "878": "Nitrochoque", "879": "Electroderrape", "882": "Limpieza General", "884": "Brinco", "885": "Abrecaminos", "886": "Agua Fría", "887": "Hipertaladro", "888": "Láser Doble", "889": "Puño Furia", "890": "Cañón Armadura", "891": "Espada Lamento", "893": "Martillo Colosal", "895": "Tajo Acuático", "901": "Luna Roja", "902": "Cañón Batidor", "903": "Bomba Caramelo", "904": "Garrote Liana", "905": "Electrorrayo", "906": "Teraclúster", "907": "Láser Veleidoso", "909": "Relámp. Súbito", "910": "Filo Potente", "911": "Tajo Taquión", "912": "Prensa Metálica", "915": "Cólera Ardiente", "916": "Plancha Volt.", "919": "Cadena Virul." };
var OBJETOS_BOUNDLESS = { "639": "Gengarita", "640": "Gardevoirita", "641": "Ampharosita", "642": "Venusaurita", "643": "Charizardita X", "644": "Blastoisita", "645": "Mewtwoita X", "646": "Mewtwoita Y", "647": "Blazikenita", "648": "Medichamita", "649": "Houndoomita", "650": "Aggronita", "651": "Banettita", "652": "Tyranitarita", "653": "Scizorita", "654": "Pinsirita", "655": "Aerodactylita", "656": "Lucarita", "657": "Abomasnowita", "658": "Kangaskhanita", "659": "Gyaradosita", "660": "Absolita", "661": "Charizardita Y", "662": "Alakazamita", "663": "Heracrossita", "664": "Mawilita", "665": "Manectricita", "666": "Garchompita", "667": "Latiasita", "668": "Latiosita", "669": "Swampertita", "670": "Sceptilita", "671": "Sableynita", "672": "Altarianita", "673": "Galladita", "674": "Audinita", "675": "Metagrossita", "676": "Sharpedonita", "677": "Slowbronita", "678": "Steelixita", "679": "Pidgeotita", "680": "Glalita", "681": "Diancita", "682": "Cameruptita", "683": "Lopunnita", "684": "Salamencita", "685": "Beedrillita", "686": "Clefablita", "687": "Victreebelita", "688": "Starmita", "689": "Dragonitita", "690": "Meganiumita", "691": "Feraligatrita", "692": "Skarmorita", "693": "Froslassita", "694": "Heatranita", "695": "Darkrainita", "696": "Emboarita", "697": "Excadrillita", "698": "Scolipedita", "699": "Scraftita", "700": "Eelektrossita", "701": "Chandelurita", "702": "Chesnaughtita", "703": "Delphoxita", "704": "Greninjanita", "705": "Pyroarita", "706": "Floettita", "707": "Malamarita", "708": "Barbaraclita", "709": "Dragalgita", "710": "Hawluchanita", "711": "Zygardita", "712": "Drampanita", "713": "Zeraoranita", "714": "Falinksita", "715": "Raichunita X", "716": "Raichunita Y", "717": "Chimechita", "718": "Absolita Z", "719": "Staraptorita", "720": "Garchompita Z", "721": "Lucarita Z", "722": "Golurkita", "723": "Meowsticita", "724": "Crabominablita", "725": "Golisopodita", "726": "Magearnita", "727": "Scovillainita", "728": "Baxcaliburita", "729": "Tatsugirita", "730": "Glimmoranita", "731": "Cordón Unión", "732": "Saquito Fragante", "733": "Dulce de Nata", "734": "Manzana Ácida", "735": "Manzana Dulce", "736": "Manzana Melosa", "737": "Metal Compuesto", "738": "Armadura Auspiciosa", "739": "Armadura Maldita", "740": "Piedra Hielo", "741": "Bloque de Turba", "742": "Energía Potenciadora", "743": "Mineral Negro", "744": "Tetera Agrietada", "745": "Cuenco Mediocre", "746": "Confite Fresa", "747": "Moneda de Gimmighoul", "748": "Manuscrito Sombras", "749": "Menta Huraña", "750": "Menta Firme", "751": "Menta Pícara", "752": "Menta Audaz", "753": "Menta Osada", "754": "Menta Agitada", "755": "Menta Floja", "756": "Menta Plácida", "757": "Menta Modesta", "758": "Menta Afable", "759": "Menta Alocada", "760": "Menta Mansa", "761": "Menta Serena", "762": "Menta Amable", "763": "Menta Cauta", "764": "Menta Grosera", "765": "Menta Miedosa", "766": "Menta Activa", "767": "Menta Alegre", "768": "Menta Ingenua", "769": "Menta Seria", "770": "Cápsula Habilidad", "771": "Parche Habilidad", "772": "Gran Diamansfera", "773": "Gran Lustresfera", "774": "Espada Oxidada", "775": "Escudo Oxidado", "776": "Máscara Fuente", "777": "Máscara Horno", "778": "Máscara Cimiento", "779": "Máscara Turquesa", "780": "Vasija Castigo", "781": "Disco Lucha", "782": "Disco Volador", "783": "Disco Veneno", "784": "Disco Tierra", "785": "Disco Roca", "786": "Disco Bicho", "787": "Disco Fantasma", "788": "Disco Acero", "789": "Disco Fuego", "790": "Disco Agua", "791": "Disco Planta", "792": "Disco Eléctrico", "793": "Disco Psíquico", "794": "Disco Hielo", "795": "Disco Dragón", "796": "Disco Siniestro", "797": "Disco Hada", "798": "Tabla Duende", "799": "Necrosol", "800": "Necroluna", "801": "Necrosol", "802": "Necroluna", "803": "Cubresuelos", "804": "Riendas Unión", "805": "Riendas Unión", "806": "Néctar Rojo", "807": "Néctar Amarillo", "808": "Néctar Rosa", "809": "Néctar Violeta", "810": "Manuscrito Aguas", "811": "Chapa Plateada", "812": "Chapa Dorada", "813": "Chaleco Asalto", "814": "Botas Gruesas", "815": "Seguro Debilidad", "816": "Gafa Protectora", "817": "Brazal Galanuez", "818": "Corona Galanuez", "819": "Semilla Electro", "820": "Semilla Psique", "821": "Semilla Bruma", "822": "Semilla Hierba", "823": "Mochi Reinicio", "824": "Hierba Copia", "850": "Pikachunita G", "851": "Machampita G", "852": "Snorlaxita G", "853": "Eeveeíta G", "854": "Charizardita G", "855": "Butterfreeíta G", "856": "Venusaurita G", "857": "Blastoisita G", "858": "Meowthita G", "859": "Gengarita G", "860": "Kinglerita G", "861": "Laprasita G", "862": "Garbodorita G", "863": "Melmetalita G", "864": "Rillaboomita G", "865": "Cinderacita G", "866": "Inteleonita G", "867": "Corviknightita G", "868": "Orbeetlita G", "869": "Drednawita G", "870": "Coalossalita G", "871": "Sandacondita G", "872": "Hatterenita G", "873": "Duraludonita G", "874": "Centiskorchita G", "875": "Grimmsnarlita G", "876": "Copperajita G", "877": "Toxtricita G", "878": "Urshifita G", "879": "Alcremita G", "880": "Terapagosita", "881": "Traje roquera", "882": "Traje aristócrata", "883": "Traje superstar", "884": "Traje erudita", "885": "Traje enmascarada", "886": "Ultranecrostal Z", "887": "Carameloraro ∞", "1000": "Galette Luminalia", "1001": "Piedra Activadora", "1002": "Carta del Prof. Oak", "1003": "Pase Monte Plateado", "1004": "Mapa Viejo", "1024": "MT96", "1025": "MT97", "1026": "MT98", "1027": "MT99", "1028": "MT100", "1029": "MT101", "1030": "MT102", "1031": "MT103", "1032": "MT104", "1033": "MT105", "1034": "MT106", "1035": "MT107", "1036": "MT108", "1037": "MT109", "1038": "MT110", "1039": "MT111", "1040": "MT112", "1041": "MT113", "1042": "MT114", "1043": "MT115", "1044": "MT116", "1045": "MT117", "1046": "MT118", "1047": "MT119", "1048": "MT120", "1049": "MT121", "1050": "MT122", "1051": "MT123", "1052": "MT124", "1053": "MT125", "1054": "MT126", "1055": "MT127", "1056": "MT128", "1057": "MT129", "1058": "MT130", "1059": "MT131", "1060": "MT132", "1061": "MT133", "1062": "MT134", "1063": "MT135", "1064": "MT136", "1065": "MT137", "1066": "MT138", "1067": "MT139", "1068": "MT140", "1069": "MT141", "1070": "MT142", "1071": "MT143", "1072": "MT144", "1073": "MT145", "1074": "MT146", "1075": "MT147", "1076": "MT148", "1077": "MT149", "1078": "MT150", "1079": "MT151", "1080": "MT152", "1081": "MT153", "1082": "MT154", "1083": "MT155", "1084": "MT156", "1085": "MT157", "1086": "MT158", "1087": "MT159", "1088": "MT160", "1089": "MT161", "1090": "MT162", "1091": "MT163", "1092": "MT164", "1093": "MT165", "1094": "MT166", "1095": "MT167", "1096": "MT168", "1097": "MT169", "1098": "MT170", "1099": "MT171", "1100": "MT172", "1101": "MT173", "1102": "MT174", "1103": "MT175", "1104": "MT176", "1105": "MT177", "1106": "MT178", "1107": "MT179", "1108": "MT180", "1109": "MT181", "1110": "MT182", "1111": "MT183", "1112": "MT184", "1113": "MT185", "1114": "MT186", "1115": "MT187", "1116": "MT188", "1117": "MT189", "1118": "MT190", "1119": "MT191", "1120": "MT192", "1121": "MT193", "1122": "MT194", "1178": "MO07" };
var LUGARES_BOUNDLESS = { "154": "Paraíso Floral", "155": "Monte Plateado", "156": "Cima del Monte Plateado", "157": "Cueva del Monte Plateado", "158": "Laderas del Monte Plateado", "159": "Monte Plateado P3", "160": "Monte Plateado P1", "161": "Faldas del Monte Plateado", "162": "Sala A del Monte Plateado", "163": "Sala B del Monte Plateado", "164": "Ultraabismo", "165": "Ultrabosque", "166": "Ultravalle", "167": "Ultradesierto", "168": "Ultrajungla", "169": "Mundo Distorsión", "170": "Casino oculto", "171": "Isla Suprema", "172": "Ruinas del Control de Medallas", "256": "Ciudad Olivo", "257": "Ruta 29", "258": "Pueblo Primavera", "259": "Ciudad Cerezo", "260": "Ruta 30", "261": "Ruta 31", "262": "Ciudad Malva", "263": "Acceso Ruta 31", "264": "Ruta 32", "265": "Ruta 33", "266": "Pueblo Azalea", "267": "Ruta 34", "268": "Ciudad Trigal", "269": "Ruta 35", "270": "Ruta 36", "271": "Ruta 37", "272": "Ciudad Iris", "273": "Ruta 38", "274": "Ruta 39", "275": "Acceso Ruta 35", "276": "Ruta 46", "277": "Ruinas Alfa", "278": "Ruta 42", "279": "Pueblo Caoba", "280": "Ruta 43", "281": "Lago de la Furia", "282": "Ruta 44", "283": "Ciudad Endrino", "284": "Acceso Ruta 29", "285": "Acceso Ruta 42", "286": "Acceso Ruta 32", "287": "Acceso Ruta 36", "288": "Acceso Ruta 43", "289": "Ruta 40", "290": "Faro de Olivo", "291": "Ciudad Orquídea", "292": "Ruta 41", "293": "Torre Quemada", "294": "Sendero Campana", "295": "Acceso Ruta 38", "296": "Torre Campana", "297": "Torre Bellsprout", "298": "Cueva Unión", "299": "Encinar", "300": "Acceso Encinar", "301": "Pozo Slowpoke", "302": "Parque Nacional", "303": "Acceso Parque Nacional", "304": "Carpa Pokéathlon", "305": "Ruta 45", "306": "Ruta 27", "307": "Ruta 26", "308": "Meseta Añil", "309": "Guarida Dragón", "310": "Paso Acantilado", "311": "Monte Mortero", "312": "Cataratas Tohjo", "313": "Calle Victoria", "314": "Cueva Oscura", "315": "Acceso Zona Safari", "316": "Ruta 48", "317": "Zona Safari", "318": "Ruta 28", "319": "Monte Plateado", "320": "Ruta Helada", "321": "Ruinas Sinjoh", "322": "Ruta 47", "323": "Cueva Acantilado", "324": "Torre Oculta", "325": "Islas Remolino" };

// docs/js/nucleo/datos-editor.js
var ATAQUES = ["", "Destructor", "Golpe Kárate", "Doble Bofetón", "Puño Cometa", "Megapuño", "Día de Pago", "Puño Fuego", "Puño Hielo", "Puño Trueno", "Arañazo", "Agarre", "Guillotina", "Viento Cortante", "Danza Espada", "Corte", "Tornado", "Ataque Ala", "Remolino", "Vuelo", "Atadura", "Atizar", "Látigo Cepa", "Pisotón", "Doble Patada", "Megapatada", "Patada Salto", "Patada Giro", "Ataque Arena", "Golpe Cabeza", "Cornada", "Ataque Furia", "Perforador", "Placaje", "Golpe Cuerpo", "Constricción", "Derribo", "Saña", "Doble Filo", "Agitacola", "Picotazo Veneno", "Doble Ataque", "Pin Misil", "Malicioso", "Mordisco", "Gruñido", "Rugido", "Canto", "Supersónico", "Bomba Sónica", "Anulación", "Ácido", "Ascuas", "Lanzallamas", "Neblina", "Pistola Agua", "Hidrobomba", "Surf", "Rayo Hielo", "Ventisca", "Psicorrayo", "Rayo Burbuja", "Rayo Aurora", "Hiperrayo", "Picotazo", "Pico Taladro", "Sumisión", "Patada Baja", "Contraataque", "Sísmico", "Fuerza", "Absorber", "Megaagotar", "Drenadoras", "Desarrollo", "Hoja Afilada", "Rayo Solar", "Polvo Veneno", "Paralizador", "Somnífero", "Danza Pétalo", "Disparo Demora", "Furia Dragón", "Giro Fuego", "Impactrueno", "Rayo", "Onda Trueno", "Trueno", "Lanzarrocas", "Terremoto", "Fisura", "Excavar", "Tóxico", "Confusión", "Psíquico", "Hipnosis", "Meditación", "Agilidad", "Ataque Rápido", "Furia", "Teletransporte", "Tinieblas", "Mimético", "Chirrido", "Doble Equipo", "Recuperación", "Fortaleza", "Reducción", "Pantalla de Humo", "Rayo Confuso", "Refugio", "Rizo Defensa", "Barrera", "Pantalla de Luz", "Niebla", "Reflejo", "Foco Energía", "Venganza", "Metrónomo", "Espejo", "Autodestrucción", "Bomba Huevo", "Lengüetazo", "Polución", "Residuos", "Hueso Palo", "Llamarada", "Cascada", "Tenaza", "Meteoros", "Cabezazo", "Clavo Cañón", "Restricción", "Amnesia", "Kinético", "Ovocuración", "Pat. Salto Alta", "Deslumbrar", "Comesueños", "Gas Venenoso", "Bombardeo", "Chupavidas", "Beso Amoroso", "Ataque Aéreo", "Transformación", "Burbuja", "Puño Mareo", "Espora", "Destello", "Psicoonda", "Salpicadura", "Armadura Ácida", "Martillazo", "Explosión", "Golpes Furia", "Huesomerang", "Descanso", "Avalancha", "Hipercolmillo", "Afilar", "Conversión", "Triataque", "Superdiente", "Cuchillada", "Sustituto", "Forcejeo", "Esquema", "Triple Patada", "Ladrón", "Telaraña", "Telépata", "Pesadilla", "Rueda Fuego", "Ronquido", "Maldición", "Azote", "Conversión 2", "Aerochorro", "Esporagodón", "Inversión", "Rencor", "Nieve Polvo", "Protección", "Ultrapuño", "Cara Susto", "Finta", "Beso Dulce", "Tambor", "Bomba Lodo", "Bofetón Lodo", "Pulpocañón", "Púas", "Electrocañón", "Profecía", "Mismo Destino", "Canto Mortal", "Viento Hielo", "Detección", "Ataque Óseo", "Fijar Blanco", "Enfado", "Tormenta Arena", "Gigadrenado", "Aguante", "Encanto", "Rodar", "Falso Tortazo", "Contoneo", "Batido", "Chispa", "Corte Furia", "Ala de Acero", "Mal de Ojo", "Atracción", "Sonámbulo", "Cascabel Cura", "Retribución", "Presente", "Frustración", "Velo Sagrado", "Divide Dolor", "Fuego Sagrado", "Magnitud", "Puño Dinámico", "Megacuerno", "Dragoaliento", "Relevo", "Otra Vez", "Persecución", "Giro Rápido", "Dulce Aroma", "Cola Férrea", "Garra Metal", "Llave Vital", "Sol Matinal", "Fotosíntesis", "Luz Lunar", "Poder Oculto", "Tajo Cruzado", "Ciclón", "Danza Lluvia", "Día Soleado", "Triturar", "Manto Espejo", "Autosugestión", "Veloc. Extrema", "Poder Pasado", "Bola Sombra", "Premonición", "Golpe Roca", "Torbellino", "Paliza", "Sorpresa", "Alboroto", "Reserva", "Escupir", "Tragar", "Onda Ígnea", "Granizo", "Tormento", "Camelo", "Fuego Fatuo", "Legado", "Imagen", "Puño Certero", "Estímulo", "Señuelo", "Adaptación", "Carga", "Mofa", "Refuerzo", "Truco", "Imitación", "Deseo", "Ayuda", "Arraigo", "Fuerza Bruta", "Capa Mágica", "Reciclaje", "Desquite", "Demolición", "Bostezo", "Desarme", "Esfuerzo", "Estallido", "Intercambio", "Sellar", "Alivio", "Rabia", "Robo", "Daño Secreto", "Buceo", "Empujón", "Camuflaje", "Luminicola", "Resplandor", "Bola Neblina", "Danza Pluma", "Danza Caos", "Patada Ígnea", "Chapoteo Lodo", "Bola Hielo", "Brazo Pincho", "Relajo", "Vozarrón", "Colmillo Veneno", "Garra Brutal", "Anillo Ígneo", "Hidrocañón", "Puño Meteoro", "Impresionar", "Meteorobola", "Aromaterapia", "Llanto Falso", "Aire Afilado", "Sofoco", "Rastreo", "Tumba Rocas", "Viento Plata", "Eco Metálico", "Silbato", "Cosquillas", "Masa Cósmica", "Salpicar", "Rayo Señal", "Puño Sombra", "Paranormal", "Gancho Alto", "Bucle Arena", "Frío Polar", "Agua Lodosa", "Semilladora", "Golpe Aéreo", "Carámbano", "Defensa Férrea", "Bloqueo", "Aullido", "Garra Dragón", "Planta Feroz", "Corpulencia", "Bote", "Disparo Lodo", "Cola Veneno", "Antojo", "Placaje Eléc", "Hoja Mágica", "Hidrochorro", "Paz Mental", "Hoja Aguda", "Danza Dragón", "Pedrada", "Onda Voltio", "Hidropulso", "Deseo Oculto", "Psicoataque", "Respiro", "Gravedad", "Gran Ojo", "Espabila", "Machada", "Giro Bola", "Deseo Cura", "Salmuera", "Don Natural", "Amago", "Picoteo", "Viento Afín", "Acupresión", "Represión Metal", "Ida y Vuelta", "A Bocajarro", "Vendetta", "Buena Baza", "Embargo", "Lanzamiento", "Psicocambio", "As Oculto", "Anticura", "Estrujón", "Truco Fuerza", "Bilis", "Conjuro", "Yo Primero", "Copión", "Cambiafuerza", "Cambiadefensa", "Castigo", "Última Baza", "Abatidoras", "Golpe Bajo", "Púas Tóxicas", "Cambiaalmas", "Acua Aro", "Levitón", "Envite Ígneo", "Palmeo", "Esfera Aural", "Pulimento", "Puya Nociva", "Pulso Umbrío", "Tajo Umbrío", "Acua Cola", "Bomba Germen", "Tajo Aéreo", "Tijera X", "Zumbido", "Pulso Dragón", "Carga Dragón", "Joya de Luz", "Puño Drenaje", "Onda Vacío", "Onda Certera", "Energibola", "Pájaro Osado", "Tierra Viva", "Trapicheo", "Gigaimpacto", "Maquinación", "Puño Bala", "Alud", "Esquirla Helada", "Garra Umbría", "Colmillo Rayo", "Colmillo Hielo", "Colmillo Ígneo", "Sombra Vil", "Bomba Fango", "Psicocorte", "Cabezazo Zen", "Disparo Espejo", "Cañón Resplandor", "Treparrocas", "Despejar", "Espacio Raro", "Cometa Draco", "Chispazo", "Humareda", "Lluevehojas", "Latigazo", "Romperrocas", "Veneno X", "Lanzamugre", "Cabeza de Hierro", "Bomba Imán", "Roca Afilada", "Seducción", "Trampa Rocas", "Hierba Lazo", "Cháchara", "Sentencia", "Picadura", "Rayo Carga", "Mazazo", "Acua Jet", "Al Ataque", "A Defender", "Auxilio", "Testarazo", "Doble Golpe", "Distorsión", "Corte Vacío", "Danza Lunar", "Agarrón", "Lluvia Ígnea", "Brecha Negra", "Fulgor Semilla", "Viento Aciago", "Golpe Umbrío", "Afilagarras", "Vasta Guardia", "Isoguardia", "Isofuerza", "Zona Extraña", "Psicocarga", "Carga Tóxica", "Aligerar", "Polvo Ira", "Telequinesis", "Zona Mágica", "Antiaéreo", "Llave Corsé", "Pirotecnia", "Onda Tóxica", "Danza Aleteo", "Cuerpo Pesado", "Sincrorruido", "Bola Voltio", "Empapar", "Nitrocarga", "Enrosque", "Puntapié", "Bomba Ácida", "Juego Sucio", "Onda Simple", "Danza Amiga", "Cede Paso", "Canon", "Eco Voz", "Guardia Baja", "Niebla Clara", "Poder Reserva", "Anticipo", "Cambio de Banda", "Escaldar", "Rompecoraza", "Pulso Cura", "Infortunio", "Caída Libre", "Cambio de Marcha", "Llave Giro", "Calcinación", "Último Lugar", "Acróbata", "Clonatipo", "Represalia", "Sacrificio", "Ofrenda", "Infierno", "Voto Agua", "Voto Fuego", "Voto Planta", "Voltiocambio", "Estoicismo", "Terratemblor", "Vaho Gélido", "Cola Dragón", "Avivar", "Electrotela", "Voltio Cruel", "Taladradora", "Golpe Bis", "Arrumaco", "Asta Drenaje", "Espada Santa", "Concha Filo", "Golpe Calor", "Ciclón de Hojas", "Rodillo de Púas", "Rizo Algodón", "Pulso Noche", "Onda Mental", "Plumerazo", "Vendaval", "Ariete", "Rueda Doble", "Bomba Ígnea", "Tecno Shock", "Canto Arcaico", "Sable Místico", "Mundo Gélido", "Ataque Fulgor", "Llama Azul", "Danza Llama", "Rayo Gélido", "Llama Gélida", "Alarido", "Chuzos", "V de Fuego", "Llama Fusión", "Rayo Fusión"];
var LETRAS4 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿŒœŞşªº���$¡¿!?,.�･/‘'“”„«»()♂♀+-*#=&~:;����������@�%����������� ���������°�＿��";

// docs/js/nucleo/letras3.js
var LETRAS3 = " ÀÁÂÇÈÉÊËÌ�ÎÏÒÓÔŒÙÚÛÑßàá�çèéêëì�îïòóôœùúûñºª�&+������=;��������������������������¿¡�������Í%()����������â������í���������������������<>��������������������������0123456789!?.-·…“”‘’♂♀¥,×/ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz▶:ÄÖÜäöü���������";

// docs/js/nucleo/datos-esm.js
var NACIONAL3 = [252, 253, 254, 255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 290, 291, 292, 276, 277, 285, 286, 327, 278, 279, 283, 284, 320, 321, 300, 301, 352, 343, 344, 299, 324, 302, 339, 340, 370, 341, 342, 349, 350, 318, 319, 328, 329, 330, 296, 297, 309, 310, 322, 323, 363, 364, 365, 331, 332, 361, 362, 337, 338, 298, 325, 326, 311, 312, 303, 307, 308, 333, 334, 360, 355, 356, 315, 287, 288, 289, 316, 317, 357, 293, 294, 295, 366, 367, 368, 359, 353, 354, 336, 335, 369, 304, 305, 306, 351, 313, 314, 345, 346, 347, 348, 280, 281, 282, 371, 372, 373, 374, 375, 376, 377, 378, 379, 382, 383, 384, 380, 381, 385, 386, 358];
var HABILIDADES3 = [[0, 0], [65, 0], [65, 0], [65, 0], [66, 0], [66, 0], [66, 0], [67, 0], [67, 0], [67, 0], [19, 0], [61, 0], [14, 0], [19, 0], [61, 0], [68, 0], [51, 0], [51, 0], [51, 0], [50, 62], [50, 62], [51, 0], [51, 0], [22, 61], [22, 61], [9, 0], [9, 0], [8, 0], [8, 0], [38, 0], [38, 0], [38, 0], [38, 0], [38, 0], [38, 0], [56, 0], [56, 0], [18, 0], [18, 0], [56, 0], [56, 0], [39, 0], [39, 0], [34, 0], [34, 0], [34, 0], [27, 0], [27, 0], [14, 0], [19, 0], [8, 71], [8, 71], [53, 0], [7, 0], [6, 13], [6, 13], [72, 0], [72, 0], [22, 18], [22, 18], [11, 6], [11, 6], [11, 6], [28, 39], [28, 39], [28, 39], [62, 0], [62, 0], [62, 0], [34, 0], [34, 0], [34, 0], [29, 64], [29, 64], [69, 5], [69, 5], [69, 5], [50, 18], [50, 18], [12, 20], [12, 20], [42, 5], [42, 5], [51, 39], [50, 48], [50, 48], [47, 0], [47, 0], [1, 60], [1, 60], [75, 0], [75, 0], [26, 0], [26, 0], [26, 0], [69, 5], [15, 0], [15, 0], [52, 75], [52, 75], [43, 9], [43, 9], [34, 0], [34, 0], [69, 31], [69, 31], [7, 0], [51, 0], [20, 12], [26, 0], [26, 0], [31, 69], [31, 69], [30, 32], [34, 0], [48, 0], [33, 0], [38, 0], [33, 41], [33, 41], [35, 30], [35, 30], [43, 0], [68, 0], [12, 0], [9, 0], [49, 0], [52, 0], [22, 0], [33, 0], [22, 0], [11, 75], [7, 0], [50, 0], [11, 0], [10, 0], [18, 0], [36, 0], [33, 75], [33, 75], [33, 4], [33, 4], [69, 46], [17, 47], [46, 0], [46, 0], [46, 0], [61, 0], [61, 0], [39, 0], [46, 0], [28, 0], [65, 0], [65, 0], [65, 0], [66, 0], [66, 0], [66, 0], [67, 0], [67, 0], [67, 0], [50, 51], [50, 51], [15, 51], [15, 51], [68, 48], [68, 48], [68, 15], [68, 15], [39, 0], [10, 35], [10, 35], [9, 0], [56, 0], [56, 0], [55, 32], [55, 32], [28, 48], [28, 48], [9, 0], [9, 0], [9, 0], [34, 0], [47, 37], [47, 37], [5, 69], [11, 6], [34, 0], [34, 0], [34, 0], [50, 53], [34, 0], [34, 0], [3, 14], [6, 11], [6, 11], [28, 0], [28, 0], [15, 0], [12, 20], [26, 0], [26, 0], [23, 0], [39, 48], [5, 0], [5, 0], [32, 50], [52, 8], [69, 5], [22, 50], [22, 22], [38, 33], [68, 0], [5, 0], [68, 62], [39, 51], [53, 0], [62, 0], [40, 49], [40, 49], [12, 0], [12, 0], [55, 30], [55, 0], [21, 0], [72, 55], [33, 11], [51, 5], [48, 18], [48, 18], [33, 0], [53, 0], [5, 0], [36, 0], [22, 0], [20, 0], [62, 0], [22, 0], [12, 0], [9, 0], [49, 0], [47, 0], [30, 32], [46, 0], [46, 0], [46, 0], [62, 0], [61, 0], [45, 0], [46, 0], [46, 0], [30, 0], [65, 0], [65, 0], [65, 0], [66, 0], [66, 0], [66, 0], [67, 0], [67, 0], [67, 0], [50, 0], [22, 0], [53, 0], [53, 0], [19, 0], [61, 0], [68, 0], [61, 0], [19, 0], [33, 44], [33, 44], [33, 44], [34, 48], [34, 48], [34, 48], [62, 0], [62, 0], [51, 0], [51, 0], [28, 36], [28, 36], [28, 36], [33, 0], [22, 0], [27, 0], [27, 0], [54, 0], [72, 0], [54, 0], [14, 0], [3, 0], [25, 0], [43, 0], [43, 0], [43, 0], [47, 62], [47, 62], [47, 37], [5, 42], [56, 0], [56, 0], [51, 0], [52, 22], [5, 69], [5, 69], [5, 69], [74, 0], [74, 0], [9, 31], [9, 31], [57, 0], [58, 0], [35, 68], [12, 0], [30, 38], [64, 60], [64, 60], [24, 0], [24, 0], [41, 12], [41, 12], [12, 0], [40, 0], [73, 0], [47, 20], [47, 20], [20, 0], [52, 71], [26, 26], [26, 26], [8, 0], [8, 0], [30, 0], [30, 0], [17, 0], [61, 0], [26, 0], [26, 0], [12, 0], [12, 0], [52, 75], [52, 75], [26, 0], [26, 0], [21, 0], [21, 0], [4, 0], [4, 0], [33, 0], [63, 0], [59, 0], [16, 0], [15, 0], [15, 0], [26, 0], [46, 0], [34, 0], [26, 0], [46, 0], [23, 0], [39, 0], [39, 0], [47, 0], [47, 0], [47, 0], [75, 0], [33, 0], [33, 0], [33, 69], [33, 0], [69, 0], [69, 0], [22, 0], [29, 0], [29, 0], [29, 0], [29, 0], [29, 0], [29, 0], [26, 0], [26, 0], [2, 0], [70, 0], [76, 0], [32, 0], [46, 0]];
var LUGARES3 = [null, "Villa Raíz", "Pueblo Escaso", "Pueblo Azuliza", "Pueblo Lavacalda", "Pueblo Pardal", "Pueblo Verdegal", "Pueblo Oromar", "Ciudad Petalia", "Ciudad Portual", "Ciudad Malvalona", "Ciudad Férrica", "Ciudad Arborada", "Ciudad Calagua", "Ciudad Algaria", "Arrecípolis", "Ciudad Colosalia", "Ruta 101", "Ruta 102", "Ruta 103", "Ruta 104", "Ruta 105", "Ruta 106", "Ruta 107", "Ruta 108", "Ruta 109", "Ruta 110", "Ruta 111", "Ruta 112", "Ruta 113", "Ruta 114", "Ruta 115", "Ruta 116", "Ruta 117", "Ruta 118", "Ruta 119", "Ruta 120", "Ruta 121", "Ruta 122", "Ruta 123", "Ruta 124", "Ruta 125", "Ruta 126", "Ruta 127", "Ruta 128", "Ruta 129", "Ruta 130", "Ruta 131", "Ruta 132", "Ruta 133", "Ruta 134", "Bajo el Agua", "Bajo el Agua", "Bajo el Agua", "Bajo el Agua", "Bajo el Agua", "Cueva Granito", "Monte Cenizo", "Zona Safari", "Frente Batalla", "Bosque Petalia", "Túnel Fervergal", "Nao Abandonada", "Malvalanova", "Cascada Meteoro", "Cascada Meteoro", "Monte Pírico", "Guarida", "Cueva Cardumen", "Caverna Abisal", "Bajo el Agua", "Calle Victoria", "Isla Espejismo", "Cueva Ancestral", "Isla del Sur", "Senda Ígnea", "Senda Ígnea", "Desfiladero", "Desfiladero", "Cámara Sellada", "Bajo el Agua", "Gruta Solar", "Cueva Insular", "Ruinas Desierto", "Tumba Antigua", "Interior Camión", "Pilar Celeste", "Base Secreta", "Sala de enlace", "Pueblo Paleta", "Ciudad Verde", "Ciudad Plateada", "Ciudad Celeste", "Pueblo Lavanda", "Ciudad Carmín", "Ciudad Azulona", "Ciudad Fucsia", "Isla Canela", "Meseta Añil", "Ciudad Azafrán", "Ruta 4", "Ruta 10", "Ruta 1", "Ruta 2", "Ruta 3", "Ruta 4", "Ruta 5", "Ruta 6", "Ruta 7", "Ruta 8", "Ruta 9", "Ruta 10", "Ruta 11", "Ruta 12", "Ruta 13", "Ruta 14", "Ruta 15", "Ruta 16", "Ruta 17", "Ruta 18", "Ruta 19", "Ruta 20", "Ruta 21", "Ruta 22", "Ruta 23", "Ruta 24", "Ruta 25", "Bosque Verde", "Mt. Moon", "S.S. Anne", "Vía Subterránea", "Vía Subterránea", "Cueva Diglett", "Calle Victoria", "Guarida Rocket", "Silph S.A.", "Mansión Pokémon", "Zona Safari", "Liga Pokémon", "Túnel Roca", "Islas Espuma", "Torre Pokémon", "Cueva Celeste", "Central Energía", "Isla Prima", "Isla Secunda", "Isla Tera", "Isla Quarta", "Isla Inta", "Isla Sétima", "Isla Exta", "Camino Candente", "Playa Tesoro", "Cabo Extremo", "Puente Unión", "Puerto Isla Tera", "Exta Archi7", "Sétima Archi7", "Uctava Archi7", "Ovena Archi7", "Lugar de Recreo", "Aquarinto", "Prado Isla Inta", "Pilar Recuerdo", "Isla Aislada", "Vía Verde", "Vía Acuática", "Valle Ruinas", "Torre Desafío", "Entrada al Cañón", "Cañón Sétano", "Ruinas Sete", "Idos Archi7", "Itres Archi7", "Icuatro Archi7", "Roca Ombligo", "Mt. Ascuas", "Bosque Baya", "Cueva Glaciada", "Almacén Rocket", "Torre Desafío", "Cueva Punteada", "Cueva Perdida", "Bosquejo", "Cueva Cambiante", "Cámaras Sete", "Vía Isla Tera", "Llave Sete", "Isla Origen", "Cámara Anémuna", "Cámara Tulipdos", "Cámara Trisante", "Cámara Quarciso", "Cámara Hibinca", "Cámara Seiris", "Cámara Pasiete", "Balneario Ascuas", "Centro Comercial Azulona", "Guarida Aqua", "Guarida Magma", "Torre Espejismo", "Isla Origen", "Isla Suprema", "Cueva Taller", "Cueva Marina", "Bajo el Agua", "Cueva Terrena", "Bajo el Agua", "Bajo el Agua", "Bajo el Agua", "Gruta Desértica", "Cueva Cambiante", "Roca Ombligo", "Colina Desafío", null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, "Un huevo de regalo", "Un intercambio", "Un encuentro del destino"];
var BOLSILLOS_ESM = { "0": [[17, 53], [55, 61], [63, 93], [213, 264], [1121, 1132]], "2": [[1, 12]], "3": [[328, 377], [420, 427]], "4": [[149, 183], [201, 208]], "7": [[99, 103], [1259, 1266], [1268, 1285], [1288, 1288], [1349, 1353], [1355, 1356], [1359, 1376]] };
var GRUPOS_ESM = [0, 57, 62, 67, 73, 80, 88, 97, 104, 111, 125, 133, 150, 160, 183, 196, 211, 226, 228, 230, 232, 235, 236, 237, 238, 346, 407, 496, 498, 499, 512, 513, 514, 517];
var MAPAS_ESM = [8, 9, 10, 11, 12, 13, 14, 15, 16, 1, 2, 3, 4, 5, 6, 7, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 209, 207, 208, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 20, 20, 27, 27, 28, 57, 30, 30, 30, 32, 33, 37, 64, 64, 64, 64, 61, 55, 83, 56, 56, 56, 56, 60, 57, 77, 75, 66, 66, 66, 66, 66, 66, 66, 66, 198, 198, 198, 70, 69, 69, 69, 69, 69, 69, 69, 69, 69, 69, 73, 73, 73, 73, 73, 73, 71, 71, 71, 68, 68, 68, 68, 68, 68, 63, 63, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 82, 84, 80, 80, 79, 79, 81, 198, 198, 198, 86, 86, 86, 86, 86, 86, 68, 86, 86, 199, 199, 199, 199, 199, 199, 199, 199, 200, 200, 200, 200, 210, 203, 203, 205, 204, 204, 206, 206, 211, 64, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 87, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 85, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 58, 58, 58, 58, 59, 59, 59, 59, 59, 74, 74, 58, 58, 58, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 59, 202, 202, 201, 201, 213, 213, 213, 213, 213, 213, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 212, 213, 20, 20, 25, 26, 26, 26, 26, 26, 26, 26, 26, 26, 26, 26, 26, 26, 29, 39, 35, 35, 35, 40];
var SALVAJES_ESM = [16, 17, 18, 19, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 38, 45, 238, 239, 240, 241, 242, 245, 246, 247, 248, 249, 251, 252, 253, 254, 255, 256, 257, 258, 259, 260, 266, 267, 268, 269, 270, 271, 272, 273, 275, 276, 277, 278, 279, 281, 282, 283, 284, 285, 286, 287, 290, 291, 317, 319, 321, 322, 324, 325, 326, 327, 328, 329, 330, 331, 332, 333, 334, 335, 336, 337, 338, 344, 345, 407, 408, 409, 410, 419, 420];

// docs/js/nucleo/juegos/dp.js
var dp_default = {
  nombre: "Diamante / Perla",
  gen: 4,
  codigos: ["ADA", "APA"],
  partida: { general: 49408, pie: 20, alm: 49408, almTam: 74208, cajas: 4, cajaTam: 4080, nCajas: 18, ent: 100, equipo: 152, mapa: 4664, x: 4672, y: 4676, medallasMax: 8, mochila: [1572, 476] },
  rutas: MAPAS_PT,
  salvajes: null,
  lugares: null,
  salon: null,
  vencidos: null,
  marcaFalsa: null,
  rivales: null,
  entrenadores: null,
  medallas: null,
  pasos: null,
  rom: null,
  mochila: null,
  ampliado: null
};

// docs/js/nucleo/juegos/pt.js
var LIDER = "Líder";
var ALTO = "Alto Mando";
var COMANDANTE = "Comandante del Equipo Galaxia";
var tres = (...l) => l.flatMap((n) => [n, n + 1, n + 2]);
var pt_default = {
  nombre: "Platino",
  gen: 4,
  codigos: ["CPU"],
  partida: { general: 53036, pie: 20, alm: 53036, almTam: 74212, cajas: 4, cajaTam: 4080, nCajas: 18, ent: 104, equipo: 160, mapa: 4736, x: 4744, y: 4748, medallasMax: 8, mochila: [1584, 476] },
  rutas: MAPAS_PT,
  salvajes: SALVAJES_PT,
  lugares: null,
  salon: "187:",
  vencidos: [4076 * 8 + 1360, 928],
  marcaFalsa: null,
  rivales: "pt",
  // Números de pret/pokeplatinum. El rival tiene tres de cada combate, según con qué Pokémon empezara. No están los combates en los que va de compañero
  entrenadores: [
    [LIDER, "Roco", 246, 858],
    [LIDER, "Gardenia", 315, 857],
    [LIDER, "Fantina", 318, 860],
    [LIDER, "Brega", 317, 854],
    [LIDER, "Mananti", 316, 859],
    [LIDER, "Acerón", 250, 856],
    [LIDER, "Inverna", 319, 853],
    [LIDER, "Lectro", 320, 855, 921],
    [ALTO, "Alecrán", 261, 866],
    [ALTO, "Gaia", 262, 867],
    [ALTO, "Fausto", 263, 868, 922],
    [ALTO, "Delos", 264, 869],
    ["Campeona", "Cintia", 267, 870],
    ["Rival", "Israel", ...tres(850, 247, 470, 473, 476, 479, 837, 871)],
    ["Jefe del Equipo Galaxia", "Helio", 913, 403, 404],
    [COMANDANTE, "Venus", 295, 405, 528, 926],
    [COMANDANTE, "Ceres", 406, 407, 927],
    [COMANDANTE, "Saturno", 408, 409]
  ],
  // En el orden en que las guarda el juego, que no es en el que se ganan
  medallas: { primera: 40, segunda: null, de: [246, 315, 317, 316, 318, 250, 319, 320], comparten: {}, nombres: ["Lignito", "Bosque", "Adoquín", "Ciénaga", "Reliquia", "Mina", "Carámbano", "Faro"] },
  pasos: [[246], [315], [318], [317], [316], [250], [319], [320], [261], [262], [263], [264], [267]],
  rom: { especies: "poketool/personal/pl_personal.narc", movs: "poketool/waza/pl_waza_tbl.narc", pp: 6, nivel: "poketool/personal/wotbl.narc", textos: "msgdata/pl_msg.narc", entrenadores: "poketool/trainer/trdata.narc", equipos: "poketool/trainer/trpoke.narc" },
  // Los objetos van en los mismos bolsillos que en HeartGold/SoulSilver, menos el 428, que aquí es clave, y solo hay hasta el 467
  mochila: {
    bolsillos: { 0: [[68, 112], [135, 136], [213, 327]], 1: [[17, 54]], 2: [[1, 16]], 3: [[328, 427]], 4: [[149, 212]], 5: [[137, 148]], 6: [[55, 67]], 7: [[428, 467]] },
    premios: { 0: [0, 165], 3: [215, 100], 1: [327, 40], 4: [367, 64], 2: [431, 15], 6: [446, 30] },
    editor: { 7: [165, 50], 5: [315, 12] },
    nombres: { 0: "Objetos", 1: "Medicinas", 2: "Poké Balls", 3: "MT y MO", 4: "Bayas", 5: "Cartas", 6: "Objetos de combate", 7: "Objetos clave" },
    clave: 7,
    mt: 3,
    maxMt: 99,
    max: 999,
    mo: [420, 427],
    sinMo: [],
    sumas: null
  },
  ampliado: null
};

// docs/js/nucleo/datos-premios.js
var BOLSILLOS4 = { "0": [[68, 136], [213, 327], [428, 428], [485, 491], [505, 531]], "1": [[17, 54]], "2": [[1, 16], [492, 500]], "3": [[328, 427]], "4": [[149, 212]], "5": [[137, 148]], "6": [[55, 67]], "7": [[429, 484], [501, 504], [532, 536]] };
var BOLSILLOS5 = { "0": [[1, 16], [55, 133], [135, 148], [213, 327], [426, 427], [485, 500], [505, 531], [537, 564], [571, 573], [575, 577], [580, 590], [592, 615]], "1": [[17, 54], [134, 134], [504, 504], [565, 570], [591, 591]], "2": [[328, 425], [618, 620]], "3": [[149, 212]], "4": [[428, 484], [501, 503], [532, 536], [574, 574], [578, 579], [616, 617], [621, 626]] };
var BOLSILLOS5B = { "0": [[1, 16], [55, 133], [135, 148], [213, 327], [426, 427], [485, 500], [505, 531], [537, 564], [571, 573], [575, 577], [580, 590], [592, 615]], "1": [[17, 54], [134, 134], [504, 504], [565, 570], [591, 591]], "2": [[328, 425], [618, 620]], "3": [[149, 212]], "4": [[428, 484], [501, 503], [532, 536], [574, 574], [578, 579], [616, 617], [621, 638]] };

// docs/js/nucleo/juegos/hgss.js
var LIDER2 = "Líder";
var ALTO2 = "Alto Mando";
var EJECUTIVO = "Ejecutivo del Team Rocket";
var hgss_default = {
  nombre: "HeartGold / SoulSilver",
  gen: 4,
  codigos: ["IPK", "IPG"],
  partida: { general: 63016, pie: 16, alm: 63232, almTam: 74512, cajas: 0, cajaTam: 4096, nCajas: 18, ent: 100, equipo: 152, mapa: 4660, x: 4668, y: 4672, medallasMax: 16, mochila: [1604, 486] },
  rutas: MAPAS_HGSS,
  salvajes: SALVAJES_HGSS,
  lugares: null,
  salon: "306:",
  vencidos: [4292 * 8 + 1360, 738],
  marcaFalsa: null,
  rivales: "hgss",
  // Lista de pret/pokeheartgold, comprobada con la ROM de Sacred Gold: conserva los números salvo el 2 y el 3, que en HeartGold son del rival y ahí son
  // reclutas, y por eso no están. Los de Giovanni, Máximo, Cintia, Lira y Eco, y los que siguen a cada ejecutivo, solo los usa el hack.
  entrenadores: [
    [LIDER2, "Pegaso", 20, 712],
    [LIDER2, "Antón", 21, 713],
    [LIDER2, "Blanca", 30, 714],
    [LIDER2, "Morti", 31, 715],
    [LIDER2, "Fredo", 32, 716],
    [LIDER2, "Yasmina", 33, 717],
    [LIDER2, "Aníbal", 34, 718],
    [LIDER2, "Débora", 35, 719, 734],
    [LIDER2, "Brock", 253, 720],
    [LIDER2, "Misty", 254, 721],
    [LIDER2, "Lt. Surge", 255, 722],
    [LIDER2, "Erika", 256, 723],
    [LIDER2, "Sachiko", 257, 724],
    [LIDER2, "Sabrina", 258, 725],
    [LIDER2, "Blaine", 259, 726],
    [LIDER2, "Azul", 261, 727],
    [ALTO2, "Mento", 245, 702],
    [ALTO2, "Koga", 247, 703],
    [ALTO2, "Bruno", 418, 704],
    [ALTO2, "Karen", 246, 705],
    ["Campeón", "Lance", 244, 701, 733],
    ["Entrenador", "Lance", 675],
    ["Entrenador", "Rojo", 260],
    ["Jefe del Team Rocket", "Giovanni", 700, 477],
    [EJECUTIVO, "Atenea", 478, 479, 107, 475],
    [EJECUTIVO, "Atlas", 485, 170, 476],
    [EJECUTIVO, "Protón", 486, 706, 473],
    [EJECUTIVO, "Petrel", 487, 488, 171, 474],
    ["Rival", "Plata", 1, ...Array.from({ length: 10 }, (_, i) => 263 + i), 285, 286, 287, 288, 289, 489, 490, 491],
    ["Campeón", "Máximo", 521],
    ["Campeona", "Cintia", 526],
    ["Entrenadora", "Lira", 11, 532],
    ["Entrenador", "Eco", 19, 531]
  ],
  medallas: {
    primera: 0,
    segunda: 8,
    de: [20, 21, 30, 31, 34, 33, 32, 35, 253, 254, 255, 256, 257, 258, 259, 261],
    comparten: {},
    nombres: ["Céfiro", "Colmena", "Planicie", "Niebla", "Tormenta", "Mineral", "Glaciar", "Dragón", "Roca", "Cascada", "Trueno", "Arcoíris", "Alma", "Pantano", "Volcán", "Tierra"]
  },
  pasos: [[20], [21], [30], [31], [32, 33, 34], [35], [245], [247], [418], [246], [244], [253, 254, 255, 256, 257, 258, 259], [261]],
  rom: { especies: "a/0/0/2", movs: "a/0/1/1", pp: 6, nivel: "a/0/3/3", textos: "a/0/2/7", entrenadores: "a/0/5/5", equipos: "a/0/5/6" },
  mochila: {
    bolsillos: BOLSILLOS4,
    premios: { 0: [0, 165], 3: [215, 101], 1: [328, 40], 4: [368, 64], 2: [432, 24], 6: [456, 30] },
    editor: { 7: [165, 50], 5: [316, 12] },
    nombres: { 0: "Objetos", 1: "Medicinas", 2: "Poké Balls", 3: "MT y MO", 4: "Bayas", 5: "Cartas", 6: "Objetos de combate", 7: "Objetos clave" },
    clave: 7,
    mt: 3,
    maxMt: 99,
    max: 999,
    mo: [420, 427],
    sinMo: [],
    sumas: null
  },
  ampliado: null
};

// docs/js/nucleo/juegos/bw.js
var LIDER3 = "Líder";
var ALTO3 = "Alto Mando";
var PLASMA = "del Equipo Plasma";
var EVENTOS = 131964 * 8;
var bw_default = {
  nombre: "Negro / Blanco",
  gen: 5,
  codigos: ["IRB", "IRA"],
  partida: { ranura: 147456, sumas: 147200, sumasTam: 140, ent: 103424, equipo: 101896, cajasDe: 1024, medallas: 135684, medallasMax: 8, mapa: 103684, pasos: 103804, dinero: 135680, mochila: [99328, 614], liga: EVENTOS + 2400 },
  // La lista de lugares es la de Negro 2/Blanco 2, donde el 36 pasó a ser el PWT. Es el único que cambia de nombre
  rutas: MAPAS_BW,
  salvajes: SALVAJES_BW,
  lugares: { 36: 84 },
  salon: null,
  vencidos: [EVENTOS + 1420, 616],
  marcaFalsa: null,
  rivales: "gen5",
  clases: 105,
  // Sacados de la ROM con herramientas/generar-datos-bw.py. Randomizar no cambia los números.
  entrenadores: [
    [LIDER3, "Zeo", 11],
    [LIDER3, "Millo", 12],
    [LIDER3, "Maíz", 13],
    [LIDER3, "Aloe", 21],
    [LIDER3, "Camus", 22],
    [LIDER3, "Camila", 23],
    [LIDER3, "Yakón", 24],
    [LIDER3, "Gerania", 25],
    [LIDER3, "Junco", 131],
    [LIDER3, "Iris", 132],
    [LIDER3, "Lirio", 133],
    [ALTO3, "Anís", 228, 563],
    [ALTO3, "Lotto", 229, 564],
    [ALTO3, "Aza", 230, 565],
    [ALTO3, "Catleya", 231, 566],
    ["Campeón", "Mirto", 407],
    ["Rey " + PLASMA, "N", 64, 65, 89, 218, 586, 587],
    ["Sabio " + PLASMA, "Ghechis", 232],
    ["Jefe del Metro", "Fero", 406],
    ["Jefe del Metro", "Caril", 614],
    ["Rival", "Cheren", 53, 54, 55, 56, 57, 58, 90, 91, 92, 287, 288, 289, 403, 404, 405, 539, 540, 541, 588, 589, 590, 591, 592, 593],
    ["Rival", "Bel", 59, 60, 61, 491, 492, 493, 494, 495, 496, 498, 499, 500, 507, 508, 509, 594, 595, 596]
  ],
  // La primera y la última dependen del inicial y de la versión: por ellas solas no se sabe a cuál se ganó
  medallas: { primera: 16, segunda: null, de: [null, 21, 22, 23, 24, 25, 131, null], comparten: { 11: 0, 12: 0, 13: 0, 132: 7, 133: 7 }, nombres: ["Trío", "Base", "Élitro", "Voltio", "Temblor", "Jet", "Candelizo", "Leyenda"] },
  // Acaba con N y Ghechis en vez de con el Campeón, que sale después de la liga. De los tres primeros líderes toca uno, según el inicial, y de Iris y Lirio, otro, según la versión
  pasos: [[11, 12, 13], [21], [22], [23], [24], [25], [131], [132, 133], [228, 229, 230, 231], [64, 65, 89, 218, 586, 587, 232]],
  rom: { especies: "a/0/1/6", movs: "a/0/2/1", pp: 5, nivel: "a/0/1/8", textos: "a/0/0/2", entrenadores: "a/0/9/2", equipos: "a/0/9/3" },
  mochila: {
    bolsillos: BOLSILLOS5,
    premios: { 0: [0, 310], 2: [393, 109], 1: [502, 48], 3: [550, 64] },
    editor: { 4: [310, 83] },
    nombres: { 0: "Objetos", 1: "Medicinas", 2: "MT y MO", 3: "Bayas", 4: "Objetos clave" },
    clave: 4,
    mt: 2,
    maxMt: 1,
    max: 999,
    mo: [420, 425],
    sinMo: [426, 427],
    sumas: [[25, 99328, 2496], [26, 101888, 1332], [52, 135680, 236]]
  },
  ampliado: null
};

// docs/js/nucleo/juegos/b2w2.js
var LIDER4 = "Líder";
var ALTO4 = "Alto Mando";
var PLASMA2 = "del Equipo Plasma";
var EVENTOS2 = 131678 * 8;
var b2w2_default = {
  nombre: "Negro 2 / Blanco 2",
  gen: 5,
  codigos: ["IRE", "IRD"],
  partida: { ranura: 155648, sumas: 155392, sumasTam: 148, ent: 103424, equipo: 101896, cajasDe: 1024, medallas: 135428, medallasMax: 8, mapa: 103684, pasos: 103804, dinero: 135424, mochila: [99328, 614], liga: EVENTOS2 + 2400 },
  rutas: MAPAS_B2W2,
  salvajes: SALVAJES_B2W2,
  lugares: null,
  salon: null,
  // 1520: la función que en Negro suma 1420, y comprobado ganando a una entrenadora de la Ruta 20
  vencidos: [EVENTOS2 + 1520, 814],
  marcaFalsa: null,
  rivales: "gen5",
  clases: 236,
  // Sacados de la ROM con herramientas/generar-datos-bw.py. Los dos juegos llevan los mismos. Los números del 764 al 780 son del modo Desafío.
  // El rival lleva el nombre que le pone el jugador: aquí, el oficial
  entrenadores: [
    [LIDER4, "Cheren", 156, 764],
    [LIDER4, "Hiedra", 157, 765],
    [LIDER4, "Camus", 154, 766],
    [LIDER4, "Camila", 153, 767],
    [LIDER4, "Yakón", 158, 768],
    [LIDER4, "Gerania", 155, 769],
    [LIDER4, "Lirio", 159, 770],
    [LIDER4, "Ciprián", 160, 771],
    [ALTO4, "Anís", 38, 143, 772, 777],
    [ALTO4, "Lotto", 39, 144, 774, 779],
    [ALTO4, "Aza", 40, 145, 773, 778],
    [ALTO4, "Catleya", 41, 146, 775, 780],
    ["Campeona", "Iris", 341, 536, 776, 781],
    ["Rival", "Matís", 161, 162, 163, 166, 167, 168, 368, 369, 370, 378, 379, 380, 588, 589, 590, 684, 685, 686, 693, 694, 695, 696, 697, 698, 701, 702, 703, 794, 795, 796],
    ["Sabio " + PLASMA2, "Ghechis", 345],
    ["Sabio " + PLASMA2, "Menek", 347, 497, 584, 704],
    ["Trío", "Sombrío", 348, 498, 499, 583, 687, 688, 689],
    ["Científico", "Acromo", 344, 358, 813],
    ["Entrenador", "N", 5, 6, 782, 783, 784, 785],
    ["Entrenador", "Cheren", 371, 632, 709, 710, 711],
    ["Entrenadora", "Bel", 4, 706, 707, 708],
    ["Entrenador", "Mirto", 582],
    ["Jefe del Metro", "Fero", 732],
    ["Jefe del Metro", "Caril", 733]
  ],
  medallas: { primera: 24, segunda: null, de: [156, 157, 154, 153, 158, 155, 159, 160], comparten: { 764: 0, 765: 1, 766: 2, 767: 3, 768: 4, 769: 5, 770: 6, 771: 7 }, nombres: ["Base", "Ponzoña", "Élitro", "Voltio", "Temblor", "Jet", "Leyenda", "Ola"] },
  // Tras la 8.ª medalla cuentan Acromo y Ghechis, y su nivel se queda hasta pasar la liga; contra cada miembro del Alto Mando manda el suyo (Jose, 31/12/2026).
  // Solo el modo normal: en el Desafío el juego sube los niveles en marcha y no salen en la ROM
  pasos: [[156], [157], [154], [153], [158], [155], [159], [160], [344, 345], [38, 39, 40, 41], [341]],
  rom: { especies: "a/0/1/6", movs: "a/0/2/1", pp: 5, nivel: "a/0/1/8", textos: "a/0/0/2", entrenadores: "a/0/9/1", equipos: "a/0/9/2" },
  mochila: {
    bolsillos: BOLSILLOS5B,
    premios: { 0: [0, 310], 2: [393, 109], 1: [502, 48], 3: [550, 64] },
    editor: { 4: [310, 83] },
    nombres: { 0: "Objetos", 1: "Medicinas", 2: "MT y MO", 3: "Bayas", 4: "Objetos clave" },
    clave: 4,
    mt: 2,
    maxMt: 1,
    max: 999,
    mo: [420, 425],
    sinMo: [426, 427],
    sumas: [[25, 99328, 2540], [26, 101888, 1332], [52, 135424, 240]]
  },
  ampliado: null
};

// docs/js/nucleo/juegos/esm.js
var LIDER5 = "Líder";
var ALTO5 = "Alto Mando";
var MARCAS = 8816 * 8;
var cuatro = (n) => [n, n + 1, n + 2, n + 3];
var esm_default = {
  nombre: "Esmeralda",
  gen: 3,
  codigos: ["BPE"],
  partida: {
    juego: 3,
    tamJugador: 3884,
    tamJuego: 15752,
    clave: 172,
    pc: [5272, 50],
    ent: 0,
    equipo: 4664,
    mapa: 4100,
    x: 4096,
    y: 4098,
    dinero: 5264,
    medallas: MARCAS + 2151,
    medallasMax: 8,
    liga: MARCAS + 2148,
    mochila: [5472, 186],
    cajas: 20484,
    cajaTam: 2400,
    nCajas: 14,
    grupos: GRUPOS_ESM,
    memoria: { punteros: 23948, separa: [4012, 15880], cuantos: 148713, equipo: 148716, rival: 149316, enCombate: 9977, tipo: 143340, rivales: 232394, prestado: 512, enJuego: null, resumen: null }
  },
  rutas: MAPAS_ESM,
  salvajes: SALVAJES_ESM,
  lugares: null,
  salon: null,
  vencidos: [MARCAS + 1280, 855],
  marcaFalsa: null,
  rivales: "gen3",
  // Números de pret/pokeemerald y nombres de la ROM española. Detrás del primer combate con cada líder van sus revanchas
  entrenadores: [
    [LIDER5, "Petra", 265, ...cuatro(770)],
    [LIDER5, "Marcial", 266, ...cuatro(774)],
    [LIDER5, "Erico", 267, ...cuatro(778)],
    [LIDER5, "Candela", 268, ...cuatro(782)],
    [LIDER5, "Norman", 269, ...cuatro(786)],
    [LIDER5, "Alana", 270, ...cuatro(790)],
    [LIDER5, "Vito y Leti", 271, ...cuatro(794)],
    [LIDER5, "Galano", 272, ...cuatro(798)],
    [ALTO5, "Sixto", 261],
    [ALTO5, "Fátima", 262],
    [ALTO5, "Nívea", 263],
    [ALTO5, "Dracón", 264],
    ["Campeón", "Plubio", 335],
    ["Entrenador", "Máximo", 804],
    ["Rival", "Bruno", 520, 521, 522, 523, 524, 525, 526, 527, 528, 592, 593, 599, 661, 662, 663],
    ["Rival", "Aura", 529, 530, 531, 532, 533, 534, 535, 536, 537, 600, 768, 769, 664, 665, 666],
    ["Rival", "Blasco", 656, 519, 657, 658, 659, 660],
    ["Jefe del Equipo Magma", "Magno", 601, 602, 734],
    ["Magma", "Tatiano", 514, 597, 732],
    ["Jefe del Equipo Aqua", "Aquiles", 34],
    ["Aqua", "Tolo", 30],
    ["Aqua", "Silvina", 32, 33]
  ],
  // El 32 y siguientes caben porque `insignias` lleva solo las de un juego: ver index.js
  medallas: { primera: 32, segunda: null, de: [265, 266, 267, 268, 269, 270, 271, 272], comparten: {}, nombres: ["Piedra", "Puño", "Dinamo", "Calor", "Equilibrio", "Pluma", "Mente", "Lluvia"] },
  pasos: [[265], [266], [267], [268], [269], [270], [271], [272], [261], [262], [263], [264], [335]],
  rom: { especies: null, movs: null, pp: 4, nivel: null, textos: null, entrenadores: null, equipos: null },
  mochila: {
    bolsillos: BOLSILLOS_ESM,
    premios: { 0: [0, 30], 2: [60, 16], 3: [76, 64], 4: [140, 46] },
    editor: { 7: [30, 30] },
    nombres: { 0: "Objetos", 2: "Poké Balls", 3: "MT y MO", 4: "Bayas", 7: "Objetos clave" },
    clave: 7,
    mt: 3,
    maxMt: 99,
    max: 99,
    mo: [420, 427],
    sinMo: [],
    sumas: null
  },
  ampliado: null
};

// docs/js/nucleo/datos-rfvh.js
var BOLSILLOS_RFVH = { "0": [[17, 53], [55, 61], [63, 93], [213, 264], [1121, 1132]], "2": [[1, 12]], "3": [[328, 377], [420, 427]], "4": [[149, 183], [201, 208]], "7": [[99, 103], [1259, 1266], [1268, 1285], [1288, 1288], [1349, 1353], [1355, 1356], [1359, 1374]] };
var GRUPOS_RFVH = [0, 5, 128, 188, 254, 258, 264, 272, 282, 288, 296, 316, 326, 334, 336, 346, 350, 352, 354, 356, 357, 358, 360, 362, 365, 367, 370, 372, 373, 374, 375, 376, 383, 388, 393, 401, 409, 414, 419, 420, 421, 422, 424];
var MAPAS_RFVH = [197, 197, 197, 197, 197, 127, 128, 128, 128, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 129, 130, 130, 130, 131, 131, 131, 132, 132, 132, 133, 133, 133, 134, 134, 134, 134, 134, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 136, 136, 136, 136, 137, 137, 137, 137, 137, 137, 137, 137, 137, 142, 142, 142, 138, 138, 138, 138, 138, 138, 139, 139, 140, 140, 140, 140, 140, 141, 141, 141, 141, 141, 141, 141, 143, 176, 176, 176, 176, 176, 176, 176, 176, 176, 176, 176, 176, 176, 177, 178, 178, 178, 178, 179, 181, 181, 181, 181, 181, 181, 183, 184, 175, 180, 180, 180, 180, 180, 180, 180, 180, 180, 180, 180, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 182, 189, 190, 191, 192, 193, 194, 195, 186, 187, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 175, 188, 196, 188, 175, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 99, 144, 145, 146, 147, 148, 149, 150, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 122, 123, 124, 125, 126, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 89, 89, 89, 89, 90, 90, 90, 90, 90, 90, 91, 91, 91, 91, 91, 91, 91, 91, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92, 93, 93, 93, 93, 93, 93, 94, 94, 94, 94, 94, 94, 94, 94, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 95, 96, 96, 96, 96, 96, 96, 96, 96, 96, 96, 97, 97, 97, 97, 97, 97, 97, 97, 98, 98, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 103, 103, 103, 103, 105, 105, 106, 106, 107, 107, 108, 109, 111, 111, 112, 112, 113, 113, 113, 116, 116, 117, 117, 117, 119, 119, 120, 123, 124, 126, 149, 149, 149, 149, 149, 149, 149, 144, 144, 144, 144, 144, 145, 145, 145, 145, 145, 146, 146, 146, 146, 146, 146, 146, 146, 147, 147, 147, 147, 147, 147, 147, 147, 148, 148, 148, 148, 148, 150, 150, 150, 150, 150, 155, 160, 153, 166, 166, 170];
var SALVAJES_RFVH = [5, 6, 7, 8, 42, 44, 45, 46, 64, 65, 66, 67, 68, 69, 70, 71, 77, 78, 79, 86, 87, 88, 89, 90, 91, 92, 95, 96, 97, 98, 99, 100, 102, 103, 104, 105, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 126, 127, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 244, 245, 248, 249, 251, 252];

// docs/js/nucleo/juegos/rfvh.js
var LIDER6 = "Líder";
var ALTO6 = "Alto Mando";
var MARCAS2 = 7904 * 8;
var tres2 = (...l) => l.flatMap((n) => [n, n + 1, n + 2]);
var rfvh_default = {
  nombre: "Rojo Fuego / Verde Hoja",
  gen: 3,
  codigos: ["BPR", "BPG"],
  partida: {
    juego: 4,
    tamJugador: 3876,
    tamJuego: 15720,
    clave: 3872,
    pc: [4760, 30],
    ent: 0,
    equipo: 4152,
    mapa: 4100,
    x: 4096,
    y: 4098,
    dinero: 4752,
    medallas: MARCAS2 + 2080,
    medallasMax: 8,
    liga: MARCAS2 + 2092,
    mochila: [4880, 186],
    cajas: 20484,
    cajaTam: 2400,
    nCajas: 14,
    grupos: GRUPOS_RFVH,
    memoria: { punteros: 20312, separa: [4004, 15848], cuantos: 147497, equipo: 148100, rival: 147500, enCombate: 13433, tipo: 142156, rivales: 231086, prestado: 66048, enJuego: 12352, resumen: 241146 }
  },
  rutas: MAPAS_RFVH,
  salvajes: SALVAJES_RFVH,
  lugares: null,
  salon: null,
  vencidos: [MARCAS2 + 1280, 743],
  marcaFalsa: [326, 327, 328],
  rivales: "gen3",
  // Números de pret/pokefirered. El rival tiene tres de cada combate, según con qué Pokémon empezara, y los dos últimos del Alto Mando y del Campeón son la segunda liga
  entrenadores: [
    [LIDER6, "Brock", 414],
    [LIDER6, "Misty", 415],
    [LIDER6, "Lt. Surge", 416],
    [LIDER6, "Erika", 417],
    [LIDER6, "Koga", 418],
    [LIDER6, "Sabrina", 420],
    [LIDER6, "Blaine", 419],
    [LIDER6, "Giovanni", 350],
    [ALTO6, "Lorelei", 410, 735],
    [ALTO6, "Bruno", 411, 736],
    [ALTO6, "Agatha", 412, 737],
    [ALTO6, "Lance", 413, 738],
    ["Campeón", "Azul", ...tres2(438, 739)],
    ["Rival", "Azul", ...tres2(326, 329, 332, 426, 429, 432, 435)],
    ["Jefe del Team Rocket", "Giovanni", 348, 349]
  ],
  // Las de Kanto, que en la web son las mismas que en HeartGold/SoulSilver
  medallas: { primera: 8, segunda: null, de: [414, 415, 416, 417, 418, 420, 419, 350], comparten: {}, nombres: ["Roca", "Cascada", "Trueno", "Arcoíris", "Alma", "Pantano", "Volcán", "Tierra"] },
  pasos: [[414], [415], [416], [417], [418], [420], [419], [350], [410], [411], [412], [413], [438, 439, 440]],
  rom: { especies: null, movs: null, pp: 4, nivel: null, textos: null, entrenadores: null, equipos: null },
  mochila: {
    bolsillos: BOLSILLOS_RFVH,
    premios: { 0: [0, 42], 2: [72, 13], 3: [85, 58], 4: [143, 43] },
    editor: { 7: [42, 30] },
    nombres: { 0: "Objetos", 2: "Poké Balls", 3: "MT y MO", 4: "Bayas", 7: "Objetos clave" },
    clave: 7,
    mt: 3,
    maxMt: 999,
    max: 999,
    mo: [420, 427],
    sinMo: [],
    sumas: null
  },
  ampliado: null
};

// docs/js/nucleo/juegos/bb2.js
var LIDER7 = "Líder";
var ALTO7 = "Alto Mando";
var TESELIA = [[156], [157], [154], [153], [158], [155], [159], [160], [344, 345], [38, 39, 40, 41], [341]];
var bb2_default = {
  nombre: "Boundless Black 2",
  gen: 5,
  codigos: ["IMW"],
  partida: { ...b2w2_default.partida, ranura: 806912, sumas: 221696, sumasTam: 180, medallasMax: 16 },
  rutas: MAPAS_BOUNDLESS,
  salvajes: SALVAJES_BOUNDLESS,
  lugares: null,
  salon: null,
  vencidos: [b2w2_default.vencidos[0], 1272],
  marcaFalsa: null,
  rivales: "gen5",
  clases: 445,
  // Del 814 en adelante son suyos. Plata y Matís llevan el nombre que les pone el jugador: aquí, el oficial
  entrenadores: [
    ...b2w2_default.entrenadores.map((e) => e[1] === "Matís" ? [...e, 824, 825, 826] : e[1] === "Acromo" ? [...e, 852] : e),
    [LIDER7, "Pegaso", 1086],
    [LIDER7, "Antón", 1108],
    [LIDER7, "Blanca", 1141],
    [LIDER7, "Morti", 1070],
    [LIDER7, "Aníbal", 1059],
    [LIDER7, "Yasmina", 1061],
    [LIDER7, "Fredo", 1153],
    [LIDER7, "Débora", 1213],
    [ALTO7, "Mento", 1237],
    [ALTO7, "Koga", 1238],
    [ALTO7, "Bruno", 1239],
    [ALTO7, "Karen", 1242],
    ["Campeón", "Lance", 1243],
    ["Rival", "Plata", 1083, 1244, 1260],
    ["Entrenadora", "Lira", 1113, 1251],
    ["Entrenador", "Rojo", 834],
    ["Campeona", "Cintia", 456, 1261],
    ["Jefe del Equipo Galaxia", "Helio", 854],
    ["Ejecutivo del Team Rocket", "Protón", 1207],
    [LIDER7, "Lt. Surge", 822],
    [LIDER7, "Misty", 856],
    [LIDER7, "Erico", 833],
    [LIDER7, "Valeria", 823],
    [LIDER7, "Lem", 868],
    [LIDER7, "Corelia", 869],
    ["Jefe del Team Skull", "Guzmán", 844],
    ["Presidenta", "Samina", 848, 849],
    [LIDER7, "Junco", 855],
    ["Entrenador", "Eusine", 1060],
    ["Científico del Team Flare", "Xero", 1179],
    ["Entrenador", "Kalm", 1180],
    ["Jefe del Team Flare", "Lysson", 1235, 1236],
    ["Entrenadora", "Liza", 1254],
    ["Entrenador", "Lucho", 1255],
    ["Entrenador", "A. Z.", 1262]
  ],
  // Las de Teselia, las mismas que en Negro 2, y detrás las de Johto, que en la web son las de HeartGold
  medallas: {
    primera: 24,
    segunda: 0,
    de: [...b2w2_default.medallas.de, 1086, 1108, 1141, 1070, 1059, 1061, 1153, 1213],
    comparten: b2w2_default.medallas.comparten,
    nombres: [...b2w2_default.medallas.nombres, "Céfiro", "Colmena", "Planicie", "Niebla", "Tormenta", "Mineral", "Glaciar", "Dragón"]
  },
  // Después de Iris sigue por Johto, por orden de nivel, hasta Lance; con él se acaba (Jose, 1/1/2027)
  pasos: [...TESELIA, [1059], [1061], [1070, 1086], [1108], [1141], [1153, 1213], [1237, 1238, 1239, 1242], [1243]],
  rom: b2w2_default.rom,
  // Los bolsillos son los de Negro 2, pero las MT nuevas van aparte (boundless.js). La 1178 del juego es la MO07
  mochila: { ...b2w2_default.mochila, bolsillos: BOLSILLOS_BOUNDLESS, mo: [420, 425, 1578] },
  ampliado: {
    tam: 1048576,
    especies: [710, 1085],
    ataques: 919,
    objetos: { ultimo: 1178, desde: 1e3, suma: 400 },
    cajas: [155392, 16, 73],
    copias: [524288, 655360],
    mt: 1024,
    memoria: { marcas: [2132240, 2146588], variables: [2132244, 2146012], mt: [2132236, 2132172] },
    medallas: 2914,
    liga: 299,
    vencidos: [1e3, 512],
    propios: [1520, 880],
    primeraLiga: [344, 345, 38, 39, 40, 41, 341]
  }
};

// docs/js/nucleo/juegos/index.js
var JUEGOS = { dp: dp_default, hgss: hgss_default, bw: bw_default, b2w2: b2w2_default, esm: esm_default, rfvh: rfvh_default, pt: pt_default, bb2: bb2_default };
var CONSOLAS = {
  ds: { id: "ds", nombre: "Nintendo DS", ext: ".nds", codigo: 12, partida: 524288, xy: true },
  gba: { id: "gba", nombre: "Game Boy Advance", ext: ".gba", codigo: 172, partida: 131072, xy: false }
};
var consolaDe = (perfil) => {
  const j = JUEGOS[perfil], c = CONSOLAS[j?.gen === 3 ? "gba" : "ds"];
  return j?.ampliado ? { ...c, partida: j.ampliado.tam } : c;
};
var EXTENSIONES = Object.values(CONSOLAS).map((c) => c.ext).join();

// docs/js/nucleo/gen3.js
var TAM_CAJA3 = 80;
var TAM_EQUIPO3 = 100;
var TAM_PARTIDA3 = 131072;
var u16 = (b, o) => b[o] | b[o + 1] << 8;
var u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
var p16 = (b, o, v) => {
  b[o] = v;
  b[o + 1] = v >> 8;
};
var p32 = (b, o, v) => {
  p16(b, o, v & 65535);
  p16(b, o + 2, v >>> 16);
};
var deInterna = (n) => n < 252 ? n : NACIONAL3[n - 277] || 0;
var INTERNA = new Map(NACIONAL3.map((n, i) => [n, i + 277]));
var aInterna = (n) => n < 252 ? n : INTERNA.get(n) || 0;
var ULTIMA3 = 386;
var TRAMOS = [
  [1, 12, 1],
  [13, 38, 17],
  [39, 43, 65],
  [44, 45, 43],
  [46, 51, 70],
  [63, 71, 45],
  [73, 79, 55],
  [80, 81, 63],
  [83, 86, 76],
  [93, 98, 80],
  [103, 104, 86],
  [106, 111, 88],
  [133, 167, 149],
  [168, 175, 201],
  [179, 225, 213],
  [254, 258, 260],
  [286, 287, 99],
  [289, 338, 328],
  [339, 346, 420],
  [354, 354, 103],
  [357, 358, 101]
];
var PROPIOS3 = 1e3;
var AL_DE_WEB = /* @__PURE__ */ new Map();
var DE_JUEGO = /* @__PURE__ */ new Map();
for (const [a, z, w] of TRAMOS) for (let i = a; i <= z; i++) {
  DE_JUEGO.set(i, w + i - a);
  AL_DE_WEB.set(w + i - a, i);
}
var objetoDeJuego = (n) => n ? DE_JUEGO.get(n) ?? PROPIOS3 + n : 0;
var objetoAlJuego = (n) => n ? AL_DE_WEB.get(n) ?? (n > PROPIOS3 ? n - PROPIOS3 : 0) : 0;
var deLasDos = (h, cual) => h[cual] || h[0];
function habilidadCon(datos, m) {
  const h = m.cual === void 0 ? null : datos?.especies[m.especie]?.h;
  return h ? deLasDos(h, m.cual) : m.habilidad;
}
var ponerHabilidades = (datos, lista) => {
  for (const m of lista) m.habilidad = habilidadCon(datos, m);
};
var ORDEN = ["ABCD", "ABDC", "ACBD", "ACDB", "ADBC", "ADCB", "BACD", "BADC", "BCAD", "BCDA", "BDAC", "BDCA", "CABD", "CADB", "CBAD", "CBDA", "CDAB", "CDBA", "DABC", "DACB", "DBAC", "DBCA", "DCAB", "DCBA"].map((o) => [...o].map((c) => c.charCodeAt(0) - 65));
var A = 32;
var B = 44;
var C = 56;
var D = 68;
var DETRAS = 136;
function descifrar3(b, o) {
  if (o + TAM_CAJA3 > b.length) return null;
  const pid = u32(b, o), id = u32(b, o + 4), clave = (pid ^ id) >>> 0, x = b.slice(o, o + TAM_CAJA3);
  let suma = 0;
  ORDEN[pid % 24].forEach((bloque, p) => {
    for (let i = 0; i < 12; i += 4) p32(x, A + bloque * 12 + i, (u32(b, o + A + p * 12 + i) ^ clave) >>> 0);
  });
  for (let i = A; i < TAM_CAJA3; i += 2) suma = suma + u16(x, i) & 65535;
  const especie = deInterna(u16(x, A)), iv = u32(x, D + 4);
  if (suma !== u16(x, 28) || !especie) return null;
  const c = new Uint8Array(DETRAS + TAM_CAJA3), mas = x[A + 8], datos = u16(x, D + 2);
  c.set(x, DETRAS);
  p32(c, 0, pid);
  p16(c, 6, suma);
  p16(c, 8, especie);
  p16(c, 10, objetoDeJuego(u16(x, A + 2)));
  p32(c, 12, id);
  p32(c, 16, u32(x, A + 4));
  c[20] = x[A + 9];
  c[66] = iv >>> 31;
  c[21] = deLasDos(HABILIDADES3[especie] || [0, 0], c[66]);
  c[23] = x[18];
  c.set(x.subarray(C, C + 6), 24);
  c.set(x.subarray(B, B + 12), 40);
  for (let i = 0; i < 4; i++) c[52 + i] = mas >> i * 2 & 3;
  for (let i = 0; i < 11; i++) p16(c, 72 + i * 2, i < 10 && x[8 + i] !== 255 ? x[8 + i] : 65535);
  p32(c, 56, iv & 2147483647);
  p16(c, 70, x[D + 1] + 1);
  c[131] = datos >> 11 & 15;
  c[132] = datos & 127 | datos >> 15 << 7;
  return c;
}
function cifrar3(c, detras = null) {
  const r2 = new Uint8Array(TAM_CAJA3 + (detras ? detras.length : 0));
  if (detras) r2.set(detras, TAM_CAJA3);
  const especie = u16(c, 8);
  if (!especie) return r2;
  const nuevo = c.length === DETRAS, x = nuevo ? new Uint8Array(TAM_CAJA3) : c.slice(DETRAS), pid = u32(c, 0), id = u32(c, 12), iv = u32(c, 56);
  p32(x, 0, pid);
  p32(x, 4, id);
  for (let i = 0; i < 10; i++) x[8 + i] = u16(c, 72 + i * 2) & 255;
  if (nuevo) {
    x[18] = c[23];
    for (let i = 0; i < 7; i++) x[20 + i] = u16(c, 104 + i * 2) & 255;
  }
  x[19] = 2 | iv >>> 28 & 4;
  p16(x, A, aInterna(especie));
  p16(x, A + 2, objetoAlJuego(u16(c, 10)));
  p32(x, A + 4, u32(c, 16));
  x[A + 8] = [0, 1, 2, 3].reduce((n, i) => n | (c[52 + i] & 3) << i * 2, 0);
  x[A + 9] = c[20];
  x.set(c.subarray(40, 52), B);
  x.set(c.subarray(24, 30), C);
  p32(x, D + 4, (iv & 2147483647 | c[66] << 31) >>> 0);
  x[D + 1] = u16(c, 70) - 1;
  p16(x, D + 2, c[132] & 127 | (nuevo ? c[95] || 3 : u16(x, D + 2) >> 7 & 15) << 7 | (c[131] & 15) << 11 | c[132] >> 7 << 15);
  let suma = 0;
  for (let i = A; i < TAM_CAJA3; i += 2) suma = suma + u16(x, i) & 65535;
  p16(x, 28, suma);
  r2.set(x);
  ORDEN[pid % 24].forEach((bloque, p) => {
    for (let i = 0; i < 12; i += 4) p32(r2, A + p * 12 + i, (u32(x, A + bloque * 12 + i) ^ pid ^ id) >>> 0);
  });
  return r2;
}
var JUGADOR = 0;
var JUEGO = 4096;
var CAJAS = 20480;
var FIN = 54224;
var TROZO = 3968;
var SECTOR = 4096;
var FIRMA = 134291493;
var tamanos = (P) => [P.tamJugador, TROZO, TROZO, TROZO, P.tamJuego - 3 * TROZO, ...Array(8).fill(TROZO), 2e3];
var sitio = (s) => s === 0 ? JUGADOR : s < 5 ? JUEGO + (s - 1) * TROZO : CAJAS + (s - 5) * TROZO;
function mochila(b, P, alJuego) {
  const clave = u32(b, P.clave), pasar = alJuego ? objetoAlJuego : objetoDeJuego;
  p32(b, P.dinero, (u32(b, P.dinero) ^ clave) >>> 0);
  for (let i = 0, o = P.mochila[0]; i < P.mochila[1]; i++, o += 4) {
    p16(b, o, pasar(u16(b, o)));
    p16(b, o + 2, u16(b, o + 2) ^ clave & 65535);
  }
  for (let i = 0, o = P.pc[0]; i < P.pc[1]; i++, o += 4) p16(b, o, pasar(u16(b, o)));
}
function suma3(b, o, n) {
  let t = 0;
  for (let i = 0; i < n; i += 4) t = t + u32(b, o + i) >>> 0;
  return (t >>> 16) + (t & 65535) & 65535;
}
function juntar3(sav, P) {
  if (sav.length < TAM_PARTIDA3) return { motivo: "tamaño" };
  const TAM = tamanos(P);
  let mejor = null, alguna = false;
  for (const copia of [0, 14]) {
    const secciones2 = Array(14).fill(-1);
    let vez = null, bien = true;
    for (let s = copia; s < copia + 14; s++) {
      const o = s * SECTOR, id = u16(sav, o + 4084), n = u32(sav, o + 4092);
      if (u32(sav, o + 4088) !== FIRMA) {
        bien = false;
        continue;
      }
      alguna = true;
      vez ??= n;
      if (id > 13 || n !== vez || suma3(sav, o, TAM[id]) !== u16(sav, o + 4086)) bien = false;
      else secciones2[id] = o;
    }
    if (bien && !secciones2.includes(-1) && (!mejor || (vez - mejor.vez | 0) > 0)) mejor = { secciones: secciones2, vez };
  }
  if (!mejor) return { motivo: alguna ? "a medio guardar" : "vacia" };
  const b = new Uint8Array(FIN);
  mejor.secciones.forEach((o, s) => b.set(sav.subarray(o, o + TAM[s]), sitio(s)));
  if (u32(b, JUGADOR + 172) === 1 !== (P.clave !== JUGADOR + 172)) return { motivo: "suma" };
  mochila(b, P, false);
  return { b, secciones: mejor.secciones };
}
function repartir3(sav, bloque, secciones2, P) {
  const TAM = tamanos(P), r2 = sav.slice(), b = bloque.slice();
  mochila(b, P, true);
  secciones2.forEach((o, s) => {
    r2.set(b.subarray(sitio(s), sitio(s) + TAM[s]), o);
    p16(r2, o + 4086, suma3(r2, o, TAM[s]));
  });
  return r2;
}
var MEMORIAS = Object.values(JUEGOS).filter((j) => j.gen === 3).map((j) => j.partida.memoria);

// docs/js/nucleo/pk.js
var ORDEN2 = [
  "ABCD",
  "ABDC",
  "ACBD",
  "ACDB",
  "ADBC",
  "ADCB",
  "BACD",
  "BADC",
  "BCAD",
  "BCDA",
  "BDAC",
  "BDCA",
  "CABD",
  "CADB",
  "CBAD",
  "CBDA",
  "CDAB",
  "CDBA",
  "DABC",
  "DACB",
  "DBAC",
  "DBCA",
  "DCAB",
  "DCBA"
].map((o) => [...o].map((c) => c.charCodeAt(0) - 65));
var TAM_CAJA = 136;
var TAM_EQUIPO4 = 236;
var TAM_EQUIPO5 = 220;
var sig = (s) => Math.imul(s, 1103515245) + 24691 >>> 0;
var barajado = (pid) => (pid >>> 13 & 31) % 24;
var hex8 = (n) => (n >>> 0).toString(16).padStart(8, "0");
function descifrar(b, o, claro = false, gen = 4) {
  if (gen === 3) return claro ? null : descifrar3(b, o);
  if (o + TAM_CAJA > b.length) return null;
  const v = new DataView(b.buffer, b.byteOffset + o, TAM_CAJA);
  const pid = v.getUint32(0, true), suma = v.getUint16(6, true);
  const sal = new Uint8Array(TAM_CAJA), w = new DataView(sal.buffer);
  for (let i = 0; i < 8; i++) sal[i] = b[o + i];
  const orden = ORDEN2[barajado(pid)];
  let s = suma, total = 0;
  for (let p = 0; p < 4; p++) {
    const base = 8 + orden[p] * 32;
    for (let i = 0; i < 16; i++) {
      s = sig(s);
      const x = v.getUint16(8 + p * 32 + i * 2, true) ^ (claro ? 0 : s >>> 16);
      total = total + x & 65535;
      w.setUint16(base + i * 2, x, true);
    }
  }
  return total === suma ? sal : null;
}
function mezclarDetras(b, pid) {
  const r2 = b.slice();
  let s = pid;
  for (let i = 0; i < r2.length; i += 2) {
    s = sig(s);
    r2[i] ^= s >>> 16;
    r2[i + 1] ^= s >>> 24;
  }
  return r2;
}
function cifrarPokemon(claro, detras = null, pidViejo = 0, gen = 4) {
  if (gen === 3) return cifrar3(claro, detras);
  const v = new DataView(claro.buffer, claro.byteOffset, TAM_CAJA), pid = v.getUint32(0, true), orden = ORDEN2[barajado(pid)];
  const sal = new Uint8Array(TAM_CAJA + (detras ? detras.length : 0)), w = new DataView(sal.buffer);
  let suma = 0;
  for (let i = 8; i < TAM_CAJA; i += 2) suma = suma + v.getUint16(i, true) & 65535;
  sal.set(claro.subarray(0, 8));
  w.setUint16(6, suma, true);
  let s = suma;
  for (let p = 0; p < 4; p++) for (let i = 0; i < 16; i++) {
    s = sig(s);
    w.setUint16(8 + p * 32 + i * 2, v.getUint16(8 + orden[p] * 32 + i * 2, true) ^ s >>> 16, true);
  }
  if (detras) sal.set(mezclarDetras(mezclarDetras(detras, pidViejo), pid), TAM_CAJA);
  return sal;
}
var MAX_MOTE = 10;
function leerMote(c, gen) {
  let r2 = "";
  for (let i = 0; i < MAX_MOTE; i++) {
    const x = c[72 + i * 2] | c[73 + i * 2] << 8;
    if (x === 65535 || !x && gen !== 3) break;
    r2 += gen === 5 ? String.fromCharCode(x) : (gen === 3 ? LETRAS3[x] : LETRAS4[x - 289]) || "�";
  }
  return r2;
}
var llano = (t) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9♀♂]/g, "");
function moteDe(c, gen) {
  const v = new DataView(c.buffer, c.byteOffset);
  if (gen !== 3) return v.getUint32(56, true) >>> 31 ? leerMote(c, gen) : "";
  const m = leerMote(c, 3);
  return llano(m) === llano(ESPECIES[v.getUint16(8, true)] || "") ? "" : m;
}
var ULTIMA = { 3: ULTIMA3, 4: 493, 5: 649 };
var esB2A = (c) => c[68] === 66 && c[69] === 50 && c[70] === 65 && c[71] === 1;
var esEspecie = (n, gen, ampliado) => n >= 1 && n <= ULTIMA[gen] || !!ampliado && n >= ampliado.especies[0] && n <= ampliado.especies[1];
var objetoAmpliado = (n, { objetos: o }) => n >= o.desde ? n + o.suma : n;
var objetoDelJuego = (n, ampliado) => ampliado && n >= ampliado.objetos.desde + ampliado.objetos.suma ? n - ampliado.objetos.suma : n;
function leerPokemon(b, o, gen, conEquipo, claro = false, ampliado = null) {
  const c = descifrar(b, o, claro, gen);
  if (!c) return null;
  const v = new DataView(c.buffer);
  const especie = v.getUint16(8, true);
  if (!esEspecie(especie, gen, ampliado)) return null;
  const pid = v.getUint32(0, true), id = v.getUint32(12, true);
  const exp = v.getUint32(16, true), idioma = c[23];
  if (exp > 164e4 || idioma > 8) return null;
  const mov = v.getUint16(40, true);
  if (mov < 1 || mov > (ampliado?.ataques ?? 700)) return null;
  const iv = v.getUint32(56, true);
  let lugar = v.getUint16(128, true), huevoLugar = v.getUint16(126, true);
  if (gen === 3) {
    lugar = v.getUint16(70, true);
    huevoLugar = c[132] & 127 ? 0 : lugar;
  } else if (gen === 4) {
    lugar = v.getUint16(70, true) || lugar;
    huevoLugar = v.getUint16(68, true) || huevoLugar;
  }
  const p = {
    clave: hex8(pid) + "-" + hex8(id),
    especie,
    pid,
    id,
    tid: id & 65535,
    sid: id >>> 16,
    objeto: ampliado ? objetoAmpliado(v.getUint16(10, true), ampliado) : v.getUint16(10, true),
    exp,
    ivs: iv & 1073741823,
    evs: c[24] + c[25] + c[26] + c[27] + c[28] + c[29],
    ev: [...c.slice(24, 30)],
    mote: moteDe(c, gen),
    habilidad: habilidadDe(c, ampliado),
    naturaleza: gen === 5 ? Math.min(c[65], 24) : pid % 25,
    esHuevo: !!(iv >>> 30 & 1),
    deHuevo: huevoLugar !== 0,
    lugar,
    nivelCaptura: c[132] & 127,
    gen,
    variocolor: ((pid >>> 16 ^ pid & 65535 ^ id >>> 16 ^ id & 65535) & 65535) < 8,
    movs: [0, 1, 2, 3].map((i) => v.getUint16(40 + i * 2, true)),
    pps: [...c.slice(48, 52)],
    nivel: null,
    ps: null,
    psMax: null,
    ...gen === 3 && { cual: c[66] }
  };
  if (conEquipo) {
    const f = gen === 3 ? estado3(b, o) : estadoEquipo(b, o, pid, claro);
    if (!f) return null;
    Object.assign(p, f);
  }
  return p;
}
function estado3(b, o) {
  if (o + 100 > b.length) return null;
  const pal = Array.from({ length: 10 }, (_, i) => b[o + 80 + i * 2] | b[o + 81 + i * 2] << 8), nivel = pal[2] & 255, ps = pal[3], psMax = pal[4];
  return nivel < 1 || nivel > 100 || psMax < 1 || psMax > 999 || ps > psMax ? null : { nivel, ps, psMax, valores: pal.slice(4), envenenado: !!(pal[0] & 136) };
}
function estadoEquipo(b, o, pid, claro) {
  if (o + 146 > b.length) return null;
  let s = pid;
  const pal = [];
  for (let i = 0; i < 10 && o + 138 + i * 2 <= b.length; i++) {
    s = sig(s);
    pal.push((b[o + 136 + i * 2] | b[o + 137 + i * 2] << 8) ^ (claro ? 0 : s >>> 16));
  }
  const nivel = pal[2] & 255, ps = pal[3], psMax = pal[4];
  if (nivel < 1 || nivel > 100 || psMax < 1 || psMax > 999 || ps > psMax) return null;
  return { nivel, ps, psMax, valores: pal.length === 10 ? pal.slice(4) : null, envenenado: !!(pal[0] & 136) };
}
var habilidadDe = (c, ampliado) => c[21] | (ampliado && esB2A(c) ? c[67] << 8 : 0);
function ponHabilidad(c, h, ampliado) {
  c[21] = h;
  if (ampliado && (h > 255 || esB2A(c))) c.set(h > 255 ? [h >> 8, 66, 50, 65, 1] : [0, 0, 0, 0, 0], 67);
}
var nombreEspecie = (n) => ESPECIES[n] || ESPECIES_BOUNDLESS[n] || `Pokémon n.º ${n}`;
var NUMERO = new Map([...ESPECIES.map((t, n) => [t, n]), ...Object.entries(ESPECIES_BOUNDLESS).map(([n, t]) => [t, +n])].filter(([t]) => t));
var numeroEspecie = (nombre) => NUMERO.get(nombre);
var nombreHabilidad = (n) => HABILIDADES[n] || HABILIDADES_BOUNDLESS[n] || `Habilidad n.º ${n}`;
var nombreNaturaleza = (n) => NATURALEZAS[n] || "—";
var nombreLugar = (n, gen, perfil) => n ? (gen === 3 ? LUGARES3 : gen === 5 ? LUGARES5 : LUGARES4)[JUEGOS[perfil]?.lugares?.[n] ?? n] || gen === 5 && LUGARES_BOUNDLESS[n] || `Lugar n.º ${n}` : null;
var MO4 = { 426: "MO07", 427: "MO08" };
var OBJETOS3 = Object.fromEntries("121 Carta Naranja|122 Carta Puerto|123 Carta Brillo|124 Carta Imán|125 Carta Madera|126 Carta Ola|127 Carta Imagen|128 Carta Sombra|129 Carta Tropical|130 Carta Sueño|131 Carta Fabulosa|132 Carta Retro|259 Bici Carrera|260 Monedero|261 Buscaobjetos|262 Caña Vieja|263 Caña Buena|264 Supercaña|265 Ticket Barco|266 Pase Concurso|268 Cubo Wailmer|269 Piezas Devon|270 Saco Hollín|271 Llave Sótano|272 Bici Acrobática|273 Tubo Pokécubos|274 Carta|275 Ticket Eón|276 Esfera Roja|277 Esfera Azul|278 Escáner|279 Gafas Aislantes|280 Meteorito|281 Llave Cabina 1|282 Llave Cabina 2|283 Llave Cabina 4|284 Llave Cabina 6|285 Llave Almacén|288 Detector Devon|349 Correo de Oak|350 Poké Flauta|351 Llave Secreta|352 Bono Bici|353 Dientes de Oro|355 Llave Magnética|356 Llave Ascensor|359 Scope Silph|360 Bicicleta|361 Mapa|362 Buscapelea|363 Memorín|364 Tubo MT-MO|365 Saco Bayas|366 Poké Tele|367 Tri-Ticket|368 Iris-Ticket|369 Té|370 Misti-Ticket|371 Ori-Ticket|372 Bote Polvos|373 Rubí|374 Zafiro|375 Signo Magma|376 Mapa Viejo".split("|").map((x) => {
  const [n, ...t] = x.split(" ");
  return [PROPIOS3 + +n, t.join(" ")];
}));
var AMPLIADOS = Object.fromEntries(Object.entries(OBJETOS_BOUNDLESS).map(([n, t]) => [objetoAmpliado(+n, JUEGOS.bb2.ampliado), t]));
var nombreObjeto = (n) => OBJETOS3[n] || MO4[n] || OBJETOS[n] || OBJETOS_BW[n] || AMPLIADOS[n] || `Objeto n.º ${n}`;

// docs/js/nucleo/boundless.js
var u162 = (b, o) => b[o] | b[o + 1] << 8;
var u322 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
var p322 = (b, o, v) => {
  b[o] = v;
  b[o + 1] = v >>> 8;
  b[o + 2] = v >>> 16;
  b[o + 3] = v >>> 24;
};
var letras = (t) => new TextEncoder().encode(t);
var RAIZ = [];
var CUBICA = [];
for (let n = 2; CUBICA.length < 64; n++) {
  let p = true;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) {
    p = false;
    break;
  }
  if (p) {
    const f = (x) => x % 1 * 2 ** 32 | 0;
    if (RAIZ.length < 8) RAIZ.push(f(n ** 0.5));
    CUBICA.push(f(n ** (1 / 3)));
  }
}
function sha256(...trozos2) {
  const largo = trozos2.reduce((n, t) => n + t.length, 0), m = new Uint8Array(largo + 9 + 63 & ~63), v = new DataView(m.buffer), H = Int32Array.from(RAIZ), w = new Int32Array(64);
  let o = 0;
  for (const t of trozos2) {
    m.set(t, o);
    o += t.length;
  }
  m[o] = 128;
  v.setUint32(m.length - 4, largo * 8);
  const gira = (x, n) => x >>> n | x << 32 - n;
  for (o = 0; o < m.length; o += 64) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) {
        w[i] = v.getInt32(o + i * 4);
        continue;
      }
      const a2 = w[i - 15], z = w[i - 2];
      w[i] = w[i - 16] + w[i - 7] + (gira(a2, 7) ^ gira(a2, 18) ^ a2 >>> 3) + (gira(z, 17) ^ gira(z, 19) ^ z >>> 10);
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const x = h + (gira(e, 6) ^ gira(e, 11) ^ gira(e, 25)) + (e & f ^ ~e & g) + CUBICA[i] + w[i] | 0, y = (gira(a, 2) ^ gira(a, 13) ^ gira(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
      h = g;
      g = f;
      f = e;
      e = d + x | 0;
      d = c;
      c = b;
      b = a;
      a = x + y | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((x, i) => {
      H[i] += x;
    });
  }
  const r2 = new Uint8Array(32), s = new DataView(r2.buffer);
  H.forEach((x, i) => s.setInt32(i * 4, x));
  return r2;
}
var CABECERA = 128;
var FORMAS = 17628;
var MAXIMO = 22104;
var FIN2 = 131056;
var FIRMA2 = letras("B2DEXEXT");
var ORDEN3 = ["ITEM", "EVNT", "FUSN", "TMHM", "RGNF", "RGNV", "HVAR"];
function secciones(b, o) {
  if (FIRMA2.some((x, i) => b[o + i] !== x)) return null;
  const ini = o + CABECERA, fin = ini + u322(b, o + 12), r2 = {};
  if (fin - ini > MAXIMO) return null;
  let p = ini + FORMAS + 4 + u162(b, ini + FORMAS) * 20;
  while (p < fin) {
    r2[String.fromCharCode(...b.subarray(p, p + 4))] = p + 8;
    p += 8 + u162(b, p + 6);
  }
  return p === fin ? r2 : null;
}
function bloqueDe(b, base, P, justo = false) {
  const suyo = u322(b, base + P.sumas + P.sumasTam), c = P.ampliado.copias.filter((o) => secciones(b, o) && (justo ? u322(b, o + 20) === suyo : u322(b, o + 20) <= suyo));
  return c.sort((x, y) => u322(b, y + 20) - u322(b, x + 20))[0] ?? -1;
}
function conSeccion(b, o, nombre, tam) {
  const hay = secciones(b, o);
  if (hay[nombre]) return hay[nombre];
  const ini = o + CABECERA, fin = ini + u322(b, o + 12), sigue = ORDEN3.slice(ORDEN3.indexOf(nombre) + 1).map((s) => hay[s]).find(Boolean), p = sigue ? sigue - 8 : fin;
  if (fin - ini + 8 + tam > MAXIMO) throw new Error("No cabe en el bloque propio");
  b.copyWithin(p + 8 + tam, p, fin);
  b.fill(0, p, p + 8 + tam);
  b.set(letras(nombre), p);
  b[p + 4] = 1;
  b[p + 6] = tam;
  b[p + 7] = tam >> 8;
  p322(b, o + 12, fin - ini + 8 + tam);
  return p + 8;
}
var LARGOS = [
  992,
  ...Array(24).fill(4080),
  2540,
  1332,
  176,
  168,
  4920,
  1988,
  3412,
  148,
  1624,
  2708,
  428,
  1004,
  92,
  480,
  168,
  1120,
  5120,
  676,
  224,
  844,
  1248,
  248,
  764,
  148,
  860,
  468,
  480,
  240,
  436,
  1244,
  52,
  60,
  428,
  2960,
  172,
  2128,
  644,
  16,
  168,
  364,
  128,
  252,
  5800,
  1176,
  96,
  252,
  996,
  240,
  ...Array(16).fill(4080),
  656
];
var MARCA = letras("B2DEX-native-v2\0");
function sellar(b, ext, P) {
  const fin = P.sumas + P.sumasTam + 16, trozos2 = [MARCA];
  b.copyWithin(P.ranura, 0, fin);
  LARGOS.reduce((o, n, i) => {
    const c = new Uint8Array(8);
    p322(c, 0, i);
    p322(c, 4, n);
    trozos2.push(c, b.subarray(o, o + n));
    return o + n + 4 + 255 & ~255;
  }, 0);
  b.set(sha256(...trozos2, b.subarray(P.sumas, fin)), ext + 52);
  const acaba = ext + CABECERA + u322(b, ext + 12);
  b.fill(255, acaba, ext + FIN2);
  b.fill(0, ext + 84, ext + 116);
  b.set(sha256(b.subarray(ext, acaba)), ext + 84);
}

// docs/js/nucleo/partida.js
var PERFILES = Object.fromEntries(Object.entries(JUEGOS).map(([id, j]) => [id, { nombre: j.nombre, gen: j.gen, ...j.partida, zonas: j.rutas, salvajes: j.salvajes && new Set(j.salvajes), vencidos: j.vencidos, rivales: j.rivales, clases: j.clases, ampliado: j.ampliado, ...j.ampliado && { nCajas: 24 + j.ampliado.cajas[1] } }]));
var POR_CODIGO = Object.fromEntries(Object.entries(JUEGOS).flatMap(([id, j]) => j.codigos.map((c) => [c, id])));
function crc16(b, ini, fin) {
  let c = 65535;
  for (let i = ini; i < fin; i++) {
    c ^= b[i] << 8;
    for (let k = 0; k < 8; k++) c = c & 32768 ? (c << 1 ^ 4129) & 65535 : c << 1 & 65535;
  }
  return c;
}
var u163 = (b, o) => b[o] | b[o + 1] << 8;
var u323 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
var bits = (n) => {
  let c = 0;
  for (; n; n &= n - 1) c++;
  return c;
};
var tamEquipo = (gen) => gen === 3 ? TAM_EQUIPO3 : gen === 5 ? TAM_EQUIPO5 : TAM_EQUIPO4;
var tamCaja = (gen) => gen === 3 ? TAM_CAJA3 : TAM_CAJA;
var bit = (b, o) => b[o >> 3] >> (o & 7) & 1;
var ULTIMO = { 3: 1376, 4: 536, 5: 638 };
function leerMochila(b, base, P, ext = null) {
  const r2 = {}, A2 = P.ampliado, ultimo = A2 ? A2.objetos.ultimo : ULTIMO[P.gen];
  for (let i = 0, o = base + P.mochila[0]; i < P.mochila[1]; i++, o += 4) {
    let objeto = u163(b, o);
    const n = u163(b, o + 2);
    if (!objeto) continue;
    if (objeto > ultimo || n < 1 || n > 999) return null;
    if (A2) objeto = objetoAmpliado(objeto, A2);
    r2[objeto] = (r2[objeto] || 0) + n;
  }
  if (ext?.mt >= 0) {
    for (let n = 0; n <= ultimo - A2.mt; n++) if (bit(b, ext.mt * 8 + n)) r2[objetoAmpliado(A2.mt + n, A2)] = 1;
  }
  return r2;
}
function ampliacionDe(b, base, P) {
  const o = bloqueDe(b, base, P), s = o < 0 ? {} : secciones(b, o), r2 = { marcas: s.RGNF ?? -1, variables: s.RGNV ?? -1, mt: s.TMHM ?? -1 };
  return r2.marcas < 0 && r2.mt < 0 ? null : r2;
}
function leerVencidos(b, base, P, ext) {
  if (P.ampliado) {
    const { vencidos: [desde, donde], propios: [primero, cuantos] } = P.ampliado, r3 = new Uint8Array(Math.ceil(P.vencidos[1] / 8)), suma = P.vencidos[0];
    for (let n = 0; n < P.vencidos[1]; n++) if (n < cuantos ? bit(b, base * 8 + suma + n) : n >= desde && ext?.variables >= 0 && bit(b, (ext.variables + donde) * 8 + n - desde)) r3[n >> 3] |= 1 << (n & 7);
    return r3;
  }
  const r2 = new Uint8Array(Math.ceil(P.vencidos[1] / 8)), o = base + (P.vencidos[0] >> 3), d = P.vencidos[0] & 7;
  for (let i = 0; i < r2.length; i++) r2[i] = u163(b, o + i) >> d;
  return r2;
}
function leerGeneral(b, base, id, enMemoria = false, ext = null) {
  const P = PERFILES[id];
  const t = base + P.ent;
  const g = { perfil: id, gen: P.gen, medallasMax: P.medallasMax };
  if (P.gen === 3) {
    g.tid = u163(b, t + 10);
    g.sid = u163(b, t + 12);
    g.horas = u163(b, t + 14);
    g.min = b[t + 16];
    g.seg = b[t + 17];
    const suyas = Array.from({ length: P.medallasMax }, (_, i) => bit(b, base + P.medallas + i));
    g.medallas = suyas.reduce((n, v) => n + v, 0);
    g.insignias = suyas.reduce((n, v, i) => n | v << JUEGOS[id].medallas.primera + i, 0);
    const grupo = b[base + P.mapa];
    g.mapa = P.grupos[grupo] + b[base + P.mapa + 1];
    g.lugar = P.zonas[g.mapa] || 0;
    g.hayPokemon = P.salvajes.has(g.mapa);
    g.liga = !!bit(b, P.liga);
    g.dinero = u323(b, base + P.dinero);
    g.mochila = leerMochila(b, base, P);
    g.pos = `${g.mapa}:${u163(b, base + P.x)}:${u163(b, base + P.y)}`;
  } else if (P.gen === 4) {
    g.tid = u163(b, t + 16);
    g.sid = u163(b, t + 18);
    g.medallas = bits(b[t + 26]) + (id === "hgss" ? bits(b[t + 31]) : 0);
    if (JUEGOS[id].medallas) g.insignias = (b[t + 26] | (id === "hgss" ? b[t + 31] << 8 : 0)) << JUEGOS[id].medallas.primera;
    g.horas = u163(b, t + 34);
    g.min = b[t + 36];
    g.seg = b[t + 37];
    g.mapa = u163(b, base + P.mapa);
    g.lugar = P.zonas[g.mapa] || 0;
    g.hayPokemon = !!P.salvajes?.has(g.mapa);
    g.dinero = u323(b, t + 20);
    g.liga = !!(b[t + 29] & 1);
    g.mochila = leerMochila(b, base, P);
    g.pos = `${g.mapa}:${u163(b, base + P.x)}:${u163(b, base + P.y)}`;
  } else {
    g.tid = u163(b, t + 20);
    g.sid = u163(b, t + 22);
    g.medallas = bits(b[base + P.medallas]);
    g.liga = !!(b[base + (P.liga >> 3)] >> (P.liga & 7) & 1);
    g.horas = u163(b, t + 36);
    g.min = b[t + 38];
    g.seg = b[t + 39];
    g.insignias = b[base + P.medallas] << JUEGOS[id].medallas.primera;
    if (P.ampliado) {
      const A2 = P.ampliado, marca = (n) => ext?.marcas >= 0 ? bit(b, ext.marcas * 8 + n) : 0;
      g.primeraLiga = g.liga;
      g.liga = !!marca(A2.liga);
      for (let i = 0; i < 8; i++) if (marca(A2.medallas + i)) {
        g.medallas++;
        g.insignias |= 1 << JUEGOS[id].medallas.segunda + i;
      }
    }
    g.mapa = u163(b, base + P.mapa);
    g.lugar = P.zonas[g.mapa] || 0;
    g.hayPokemon = P.salvajes.has(g.mapa);
    g.dinero = u323(b, base + P.dinero);
    g.mochila = leerMochila(b, base, P, ext);
    g.pos = `${g.mapa}:${u323(b, base + P.pasos)}`;
  }
  if (P.vencidos) g.vencidos = leerVencidos(b, base, P, ext);
  g.tiempo = g.horas * 3600 + g.min * 60 + g.seg;
  const e = base + P.equipo;
  g.numEquipo = b[e - 4];
  g.equipo = [];
  for (let i = 0; i < Math.min(g.numEquipo, 6); i++) {
    const o = e + i * tamEquipo(P.gen), m = leerPokemon(b, o, P.gen, true, false, P.ampliado) || enMemoria && leerPokemon(b, o, P.gen, true, true, P.ampliado);
    if (m) g.equipo.push(m);
  }
  g.coherente = g.min < 60 && g.seg < 60 && g.horas < 1e3 && g.numEquipo <= 6 && g.equipo.length === g.numEquipo;
  return g;
}
function activo(b, fin) {
  const cmp = (x, y) => x === 4294967295 && y !== 4294967294 ? 1 : y === 4294967295 && x !== 4294967294 ? 0 : x > y ? 0 : x < y ? 1 : 2;
  const o = fin - 20;
  const r2 = cmp(u323(b, o), u323(b, o + 262144));
  return r2 !== 2 ? r2 : cmp(u323(b, o + 4), u323(b, o + 262148)) === 1 ? 1 : 0;
}
var bloqueOk = (b, o, tam, pie) => u323(b, o + tam - 12) === tam && crc16(b, o, o + tam - pie) === u163(b, o + tam - 2);
function copiaHgss(b, P) {
  const c = [0, 262144].map((d) => ({
    d,
    gen: bloqueOk(b, d, P.general, P.pie),
    alm: bloqueOk(b, d + P.alm, P.almTam, P.pie),
    nGen: u323(b, d + P.general - 16),
    nAlm: u323(b, d + P.alm + P.almTam - 16)
  }));
  const gen = c.filter((x) => x.gen), alm = c.filter((x) => x.alm);
  if (!gen.length && !alm.length) return -1;
  const sigue = (x, y) => x === 0 && y === 4294967295 || x > y && !(x === 4294967295 && y === 0);
  const u = gen.length === 2 && sigue(gen[1].nGen, gen[0].nGen) ? gen[1] : gen[0];
  return u && u.alm && u.nGen === u.nAlm && gen.length >= alm.length ? u.d : -2;
}
function elegir(b, ini, tam, pie) {
  const ok = (d) => bloqueOk(b, d + ini, tam, pie);
  const pref = activo(b, ini + tam) * 262144;
  if (ok(pref)) return pref;
  const otra = pref ? 0 : 262144;
  return ok(otra) ? otra : -1;
}
function copiasDp(b, P) {
  const bloques = [[0, P.general], [P.alm, P.almTam]], sanas = bloques.map(([ini, tam]) => [0, 262144].filter((d2) => bloqueOk(b, d2 + ini, tam, P.pie)).length);
  if (!sanas[0] && !sanas[1]) return "suma";
  const d = bloques.map(([ini, tam]) => elegir(b, ini, tam, P.pie)), [g, a] = bloques.map(([ini, tam], i) => u323(b, d[i] + ini + tam - 20));
  return d.includes(-1) || sanas[0] < sanas[1] || g !== a ? "a medio guardar" : d;
}
function detectar(b) {
  if (b.length >= TAM_PARTIDA3 && b.length < 524288) return Object.keys(PERFILES).find((id) => PERFILES[id].gen === 3 && juntar3(b, PERFILES[id]).b) || null;
  if (b.length < 524288) return null;
  for (const id of ["pt", "hgss", "dp"]) {
    const f = PERFILES[id].general - 12;
    for (const d of [0, 262144]) if (u323(b, d + f) === PERFILES[id].general && u323(b, d + f + 4) >>> 24 === 32) return id;
  }
  for (const id of ["bb2", "b2w2", "bw"]) {
    const P = PERFILES[id];
    if (b.length >= consolaDe(id).partida) {
      for (const d of [0, P.ranura]) if (sumas5(b, d, P)) return id;
    }
  }
  return null;
}
var sumas5 = (b, d, P) => {
  const s = d + P.sumas, c = u163(b, s + P.sumasTam + 14);
  return c !== 0 && c !== 65535 && crc16(b, s, s + P.sumasTam) === c;
};
var equipo5ok = (b, d) => crc16(b, d + 101888, d + 101888 + 1332) === u163(b, d + 103222);
function ubicar(b, id) {
  const P = PERFILES[id];
  if (P.gen === 4) {
    if (id !== "hgss") {
      const c = copiasDp(b, P);
      return typeof c === "string" ? { motivo: c } : { base: c[0], cajas: c[1] + P.alm + P.cajas };
    }
    const base2 = copiaHgss(b, P);
    return base2 < 0 ? { motivo: base2 === -2 ? "a medio guardar" : "suma" } : { base: base2, cajas: base2 + P.alm + P.cajas };
  }
  const base = [0, P.ranura].find((d) => sumas5(b, d, P) && equipo5ok(b, d));
  return base === void 0 ? { motivo: "suma" } : { base, cajas: base + P.cajasDe };
}
function analizarPartida(b, idForzado) {
  if (!b || b.length < (PERFILES[idForzado] ? consolaDe(idForzado).partida : 524288) && !(b.length >= TAM_PARTIDA3 && !idForzado)) return { valida: false, motivo: "tamaño" };
  const id = idForzado && PERFILES[idForzado] ? idForzado : detectar(b);
  if (!id) return { valida: false, motivo: "vacia" };
  const P = PERFILES[id];
  let base, baseAlm, motivo;
  if (P.gen === 3) {
    ({ b, motivo } = juntar3(b, P));
    base = 0;
    baseAlm = P.cajas;
  } else ({ base, cajas: baseAlm, motivo } = ubicar(b, id));
  if (motivo) return { valida: false, motivo, perfil: id };
  const ext = P.ampliado ? ampliacionDe(b, base, P) : null, g = leerGeneral(b, base, id, false, ext), cajas = [], anchoCaja = P.gen === 5 ? 4096 : P.cajaTam, hueco = tamCaja(P.gen);
  if (P.gen === 5 && !g.tid && !g.sid && !g.tiempo && !g.numEquipo) return { valida: false, motivo: "vacia", perfil: id };
  for (let c = 0; c < (P.nCajas || 24); c++) for (let i = 0; i < 30; i++) {
    const o = (P.ampliado && c > 23 ? base + P.ampliado.cajas[0] + (c - 24) * anchoCaja : baseAlm + c * anchoCaja) + i * hueco;
    if (!u323(b, o) && !u163(b, o + 6)) continue;
    const m = leerPokemon(b, o, P.gen, false, false, P.ampliado);
    if (m) cajas.push({ ...m, caja: c + 1, hueco: i + 1 });
  }
  if (!g.coherente) return { valida: false, motivo: "incoherente", perfil: id };
  return { valida: true, ...g, cajas, conBloque: !!ext };
}

// docs/js/nucleo/comparar.js
var todos = (a) => new Map([...a.cajas, ...a.equipo].filter((m) => !m.esHuevo).map((m) => [m.clave, m]));
var nombres = (l) => [...new Set(l)].slice(0, 6);
function objetosDe(a) {
  const r2 = new Map(Object.entries(a.mochila).map(([o, n]) => [+o, n]));
  for (const m of [...a.equipo, ...a.cajas]) if (m.objeto) r2.set(m.objeto, (r2.get(m.objeto) || 0) + 1);
  return r2;
}
function comparar(antes, ahora, vistos) {
  const r2 = {}, hoy = todos(ahora), ayer = antes ? todos(antes) : /* @__PURE__ */ new Map();
  const cambiados = [...hoy.values()].filter((m) => {
    const p = ayer.get(m.clave);
    return p && (p.ivs !== m.ivs || p.lugar !== m.lugar || p.nivelCaptura !== m.nivelCaptura || m.exp < p.exp);
  });
  if (cambiados.length) r2.pokemon_cambiado = nombres(cambiados.map((m) => nombreEspecie(m.especie)));
  const pasados = [...hoy.values()].filter((m) => m.evs > 510);
  if (pasados.length) r2.pokemon_imposible = nombres(pasados.map((m) => nombreEspecie(m.especie)));
  if (antes) {
    const min = Math.max(0, ahora.tiempo - antes.tiempo) / 60;
    const rapidos = ahora.equipo.filter((m) => {
      const p = antes.equipo.find((x) => x.clave === m.clave), sube = p ? m.nivel - p.nivel : 0;
      return sube > 10 && sube > min * 2;
    });
    if (rapidos.length) r2.niveles_rapidos = nombres(rapidos.map((m) => nombreEspecie(m.especie)));
  }
  if (ahora.medallas - (antes ? antes.medallas : 0) > vistos.medallas) r2.medalla_sin_ver = [];
  if (antes && antes.mochila && ahora.mochila) {
    const tenia = objetosDe(antes), sobran = [];
    for (const [o, n] of objetosDe(ahora)) {
      const de_mas = n - (tenia.get(o) || 0) - (vistos.objetos[o] || 0);
      if (de_mas > 0) sobran.push([o, de_mas]);
    }
    const nuevos = [...hoy.keys()].filter((k) => !ayer.has(k)).length;
    if (sobran.reduce((t, [, n]) => t + n, 0) > nuevos) r2.objetos_sin_ver = sobran.sort((a, b) => b[1] - a[1]).slice(0, 6).map(([o, n]) => nombreObjeto(o) + (n > 1 ? " ×" + n : ""));
  }
  return r2;
}

// docs/js/nucleo/cifrado.js
var S = crypto.subtle;
var CURVA = { name: "ECDH", namedCurve: "P-256" };
var AES = { name: "AES-GCM", length: 256 };
var texto = (t) => new TextEncoder().encode(t);
var aB64 = (b) => {
  let s = "";
  for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
  return btoa(s);
};
var deB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
var derivar = async (base, sesion, uso, extraible, usos) => S.deriveKey(
  { name: "HKDF", hash: "SHA-256", salt: texto(sesion), info: texto("xdeseros " + uso) },
  await S.importKey("raw", base, "HKDF", false, ["deriveKey"]),
  AES,
  extraible,
  usos
);
var gcm = (iv, sesion, uso) => ({ name: "AES-GCM", iv, additionalData: texto(uso + " " + sesion) });
var unir = (iv, c) => {
  const r2 = new Uint8Array(12 + c.byteLength);
  r2.set(iv);
  r2.set(new Uint8Array(c), 12);
  return r2;
};
var juntar = (iv, c) => aB64(unir(iv, c));
var nuevoIv = () => crypto.getRandomValues(new Uint8Array(12));
async function crearPar() {
  const p = await S.generateKey(CURVA, false, ["deriveBits"]);
  return { privada: p.privateKey, publica: aB64(new Uint8Array(await S.exportKey("raw", p.publicKey))) };
}
var comun = async (privada, publica, sesion) => derivar(await S.deriveBits({ name: "ECDH", public: await S.importKey("raw", deB64(publica), CURVA, false, []) }, privada, 256), sesion, "entrada", false, ["wrapKey", "unwrapKey"]);
function llaveDeSesion(secreto, sesion) {
  if (!secreto) throw new Error("Falta la clave secreta del servidor");
  return derivar(texto(secreto), sesion, "partida", true, ["encrypt", "decrypt"]);
}
async function entregarLlave(llave, publica, sesion) {
  const par = await crearPar(), iv = nuevoIv();
  return { publica: par.publica, llave: juntar(iv, await S.wrapKey("raw", llave, await comun(par.privada, publica, sesion), gcm(iv, sesion, "llave"))) };
}
async function cifrar(llave, datos, sesion, sentido) {
  const iv = nuevoIv();
  return juntar(iv, await S.encrypt(gcm(iv, sesion, sentido), llave, datos));
}
async function descifrar2(llave, cifrado, sesion, sentido) {
  const b = deB64(cifrado);
  return new Uint8Array(await S.decrypt(gcm(b.subarray(0, 12), sesion, sentido), llave, b.subarray(12)));
}

// docs/js/nucleo/premios.js
var u164 = (b, o) => b[o] | b[o + 1] << 8;
var u324 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
var p162 = (b, o, v) => {
  b[o] = v;
  b[o + 1] = v >> 8;
};
var p323 = (b, o, v) => {
  p162(b, o, v & 65535);
  p162(b, o + 2, v >>> 16);
};
var MOCHILA = Object.fromEntries(Object.entries(JUEGOS).filter(([, j]) => j.mochila).map(([id, { mochila: m }]) => [id, { ...m, editor: { ...m.premios, ...m.editor } }]));
var bolsillo = (M, objeto) => Object.keys(M.bolsillos).find((k) => M.bolsillos[k].some(([a, z]) => objeto >= a && objeto <= z));
var esMo = (M, n) => n >= M.mo[0] && n <= M.mo[1] || n === M.mo[2];
var MAX_DINERO = 999999;
var NoSePuede = class extends Error {
};
function bolsilloDe(perfil, objeto) {
  const M = MOCHILA[perfil];
  if (!M || esMo(M, objeto)) return null;
  const p = bolsillo(M, objeto);
  return p !== void 0 && M.premios[p] ? +p : null;
}
var maximoDe = (perfil, objeto) => {
  const M = MOCHILA[perfil];
  return !M ? 999 : bolsilloDe(perfil, objeto) === M.mt ? M.maxMt : M.max;
};
function bolsilloEditable(perfil, objeto) {
  const M = MOCHILA[perfil];
  if (!M || M.sinMo.includes(objeto)) return null;
  const p = bolsillo(M, objeto);
  return p === void 0 || !M.editor[p] ? null : +p;
}
var maximoEditable = (perfil, objeto) => bolsilloEditable(perfil, objeto) === MOCHILA[perfil].clave || esMo(MOCHILA[perfil], objeto) ? 1 : maximoDe(perfil, objeto);
var seEdita = (perfil) => !!MOCHILA[perfil];
function codigosDe(texto2, gen) {
  if (gen === 3) {
    const r3 = [...texto2].map((l) => l === "�" ? -1 : LETRAS3.indexOf(l === "'" ? "’" : l));
    return r3.includes(-1) ? null : r3;
  }
  const g5 = gen === 5;
  const r2 = [...texto2].map((l) => {
    if (l.length > 1) return -1;
    if (g5) return l.charCodeAt(0) < 32 ? -1 : l.charCodeAt(0);
    const i = l === "�" ? -1 : LETRAS4.indexOf(l === "’" ? "'" : l);
    return i < 0 ? -1 : 289 + i;
  });
  return r2.includes(-1) ? null : r2;
}
var seis = (n) => Array.from({ length: 6 }, (_, i) => n >>> i * 5 & 31);
var enBits = (l) => l.reduce((r2, v, i) => r2 | v << i * 5, 0) >>> 0;
function experiencia(crece, n) {
  if (n <= 1) return 0;
  const c = n ** 3, f = Math.floor;
  switch (crece) {
    case 1:
      return f(n <= 50 ? c * (100 - n) / 50 : n <= 68 ? c * (150 - n) / 100 : n <= 98 ? c * f((1911 - 10 * n) / 3) / 500 : c * (160 - n) / 100);
    case 2:
      return f(n <= 15 ? c * (f((n + 1) / 3) + 24) / 50 : n <= 36 ? c * (n + 14) / 50 : c * (f(n / 2) + 32) / 50);
    case 3:
      return f(6 * c / 5) - 15 * n * n + 100 * n - 140;
    case 4:
      return f(4 * c / 5);
    case 5:
      return f(5 * c / 4);
    default:
      return c;
  }
}
function nivelDe(crece, exp) {
  let n = 1;
  while (n < 100 && experiencia(crece, n + 1) <= exp) n++;
  return n;
}
function caracteristicas(base, ivs, nivel, nat, evs = []) {
  const sube = nat / 5 | 0, baja = nat % 5;
  return base.map((b, i) => {
    const x = Math.floor((2 * b + (ivs >>> i * 5 & 31) + Math.floor((evs[i] || 0) / 4)) * nivel / 100);
    if (!i) return b === 1 ? 1 : x + nivel + 10;
    return Math.floor((x + 5) * (sube === baja ? 10 : i - 1 === sube ? 11 : i - 1 === baja ? 9 : 10) / 10);
  });
}
function primerosAtaques(datos, especie) {
  const n = datos.especies[especie].n;
  return [...new Set(n.filter((_, i) => i % 2))].slice(0, 4);
}
function otraHabilidad(datos, especie, tiene) {
  const [a, z] = datos.especies[especie]?.h || [];
  return !a || !z || a === z ? null : a === tiene ? 1 : 0;
}
var primeraHabilidad = (datos, especie) => datos.especies[especie].h.find(Boolean) || 0;
function fallaPokemon(datos, m) {
  const e = datos.especies[m.especie];
  if (!e) return "Ese Pokémon no existe en este juego.";
  if (!(Number.isInteger(m.nivel) && m.nivel >= 1 && m.nivel <= 100)) return "El nivel va de 1 a 100.";
  if (m.sexo && m.sexo !== sexoDe(e.s, m.sexo === "h" ? 0 : 255)) return "Ese Pokémon no puede ser de ese sexo.";
  return null;
}
var sexoDe = (razon, pid) => razon === 255 ? null : razon === 254 ? "h" : razon === 0 ? "m" : (pid & 255) < razon ? "h" : "m";
var esVario = (pid, id) => ((pid >>> 16 ^ pid & 65535 ^ id >>> 16 ^ id & 65535) & 65535) < 8;
function buscarPid(id, vario, vale2, azar) {
  for (let i = 0; i < 2e6; i++) {
    const bajo = azar() & 65535, alto = vario ? (bajo ^ id >>> 16 ^ id & 65535 ^ azar() & 7) & 65535 : azar() & 65535, pid = (alto << 16 | bajo) >>> 0;
    if (pid && esVario(pid, id) === vario && vale2(pid)) return pid;
  }
  throw new Error("No se ha encontrado un número de personalidad");
}
var alAzar = () => crypto.getRandomValues(new Uint32Array(1))[0];
function abrirPartida(original, perfil, azar = alAzar, anterior = null) {
  const P = PERFILES[perfil], A2 = P.ampliado, H = MOCHILA[perfil]?.premios;
  if (!H) throw new NoSePuede("En este juego todavía no se pueden dar premios.");
  const g3 = P.gen === 3, g5 = P.gen === 5, junta = g3 && juntar3(original, P), donde = g3 ? { base: 0, cajas: P.cajas, motivo: junta.motivo } : ubicar(original, perfil);
  if (donde.motivo) throw new NoSePuede("La partida guardada no se puede leer.");
  const b = g3 ? junta.b : original.slice();
  if (A2 && donde.base) {
    b.copyWithin(0, donde.base, donde.base + P.sumas + P.sumasTam + 16);
    donde.cajas -= donde.base;
    donde.base = 0;
  }
  const propio = A2 ? bloqueDe(b, 0, P, true) : -1;
  if (A2 && propio < 0) throw new NoSePuede("La partida guardada no se puede leer.");
  const { base, cajas } = donde, t = base + P.ent, TAM_CAJA2 = tamCaja(P.gen), ID = g3 ? 10 : g5 ? 20 : 16;
  const descifrar4 = (b2, o) => descifrar(b2, o, false, P.gen), cifrarPokemon2 = (c, detras, viejo) => cifrarPokemon(c, detras, viejo, P.gen), mezclarDetras2 = (d, pid) => g3 ? d.slice() : mezclarDetras(d, pid);
  const oDinero = P.dinero ? base + P.dinero : t + 20, mochila2 = base + P.mochila[0], tamCaja2 = g5 ? 4096 : P.cajaTam;
  const id = u324(b, t + ID), dondeCaja = (c) => c > 23 && A2 ? base + A2.cajas[0] + (c - 24) * tamCaja2 : cajas + c * tamCaja2, hueco = (i) => dondeCaja(i / 30 | 0) + i % 30 * TAM_CAJA2, nHuecos = (P.nCajas || 24) * 30;
  const equipo = (i) => base + P.equipo + i * tamEquipo(P.gen), cuantos = () => Math.min(6, b[base + P.equipo - 4]);
  const marcaMt = (n) => A2 && bolsilloEditable(perfil, n) === MOCHILA[perfil].mt && objetoDelJuego(n, A2) >= A2.mt ? objetoDelJuego(n, A2) - A2.mt : -1;
  const tieneMt = (k) => {
    const o = secciones(b, propio).TMHM;
    return o ? b[o + (k >> 3)] >> (k & 7) & 1 : 0;
  };
  const ponMt = (k, si) => {
    if (!si && !tieneMt(k)) return;
    const o = conSeccion(b, propio, "TMHM", 64) + (k >> 3);
    b[o] = b[o] & ~(1 << (k & 7)) | si << (k & 7);
  };
  const antes = !g3 && anterior?.length === original.length && ubicar(anterior, perfil).base === base ? anterior : original;
  function sumas() {
    if (!g5) {
      for (const [o, tam] of [[base, P.general], [cajas - P.cajas, P.almTam]])
        p162(b, o + tam - 2, crc16(b, o, o + tam - P.pie));
      return;
    }
    const pon = (i, o, n) => {
      const c = crc16(b, base + o, base + o + n);
      p162(b, base + o + n + 2, c);
      p162(b, base + P.sumas + i * 2, c);
    };
    for (let c = 0; c < 24; c++) pon(1 + c, P.cajasDe + c * 4096, 4080);
    if (A2) for (let c = 0; c < A2.cajas[1]; c++) pon(A2.cajas[2] + c, A2.cajas[0] + c * 4096, 4080);
    for (const [i, o, n] of MOCHILA[perfil].sumas) pon(i, o, n);
    p162(b, base + P.sumas + P.sumasTam + 14, crc16(b, base + P.sumas, base + P.sumas + P.sumasTam));
  }
  function repetirCajas() {
    if (A2 || !g5 && perfil !== "hgss") return;
    const salto = g5 ? base ? -P.ranura : P.ranura : base ? -262144 : 262144, finAlm = cajas + salto + P.almTam;
    const sana = g5 ? sumas5(original, base + salto, P) : crc16(original, finAlm - P.almTam, finAlm - P.pie) === u164(original, finAlm - 2);
    let hubo = false;
    for (let c = 0; c < nHuecos / 30; c++) {
      const o = cajas + c * tamCaja2, fin = o + 30 * TAM_CAJA2;
      let k = o;
      while (k < fin && b[k] === antes[k]) k++;
      if (k === fin) continue;
      hubo = true;
      b.copyWithin(o + salto, o, o + tamCaja2);
      if (g5 && sana) p162(b, base + salto + P.sumas + (1 + c) * 2, u164(b, base + P.sumas + (1 + c) * 2));
    }
    if (!hubo || !sana) return;
    if (g5) {
      const s = base + salto + P.sumas;
      p162(b, s + P.sumasTam + 14, crc16(b, s, s + P.sumasTam));
    } else p162(b, finAlm - 2, crc16(b, finAlm - P.almTam, finAlm - P.pie));
  }
  function firmar(c) {
    if (g3) {
      c[95] = P.juego;
      c[23] = Array.from({ length: cuantos() }, (_, i) => descifrar4(b, equipo(i))?.[23]).find(Boolean) || 7;
      for (let i = 0; i < 8; i++) p162(c, 104 + i * 2, b[t + i]);
      return b[t + 8] & 1;
    }
    c[23] = b[t + (g5 ? 30 : 25)];
    c[95] = b[t + (g5 ? 31 : 28)];
    c.set(b.subarray(t + (g5 ? 4 : 0), t + (g5 ? 20 : 16)), 104);
    return b[t + (g5 ? 33 : 24)] & 1;
  }
  function crear(datos, m, lugar, dia) {
    const falla = fallaPokemon(datos, m);
    if (falla) throw new NoSePuede(falla);
    const e = datos.especies[m.especie], nat = m.naturaleza ?? azar() % 25;
    const pid = buscarPid(id, !!m.variocolor, (p) => (!m.sexo || sexoDe(e.s, p) === m.sexo) && (g5 || p % 25 === nat) && (g5 ? p >>> 16 & 1 : p & 1) === (e.h[0] ? 0 : 1), azar);
    const c = new Uint8Array(TAM_CAJA), ataques2 = primerosAtaques(datos, m.especie), sexo = sexoDe(e.s, pid);
    p323(c, 0, pid);
    p162(c, 8, m.especie);
    p162(c, 10, objetoDelJuego(m.objeto || 0, A2));
    p323(c, 12, id);
    p323(c, 16, experiencia(e.c, m.nivel));
    c[20] = e.a;
    ponHabilidad(c, primeraHabilidad(datos, m.especie), A2);
    const sexoSuyo = firmar(c);
    ataques2.forEach((a, i) => {
      p162(c, 40 + i * 2, a);
      c[48 + i] = datos.pp[a];
    });
    p323(c, 56, Array.from({ length: 6 }, (_, i) => m.ivs?.[i] ?? azar() & 31).reduce((r2, v, i) => r2 | v << i * 5, 0) >>> 0);
    c[64] = sexo === "h" ? 2 : sexo === null ? 4 : 0;
    if (g5) c[65] = nat;
    for (let i = 0; i < 11; i++) p162(c, 72 + i * 2, i < e.q.length && i < 10 ? e.q[i] : 65535);
    c.set([dia.getUTCFullYear() - 2e3, dia.getUTCMonth() + 1, dia.getUTCDate()], 123);
    if (g5) p162(c, 128, lugar);
    else {
      p162(c, 70, lugar);
      p162(c, 128, lugar > 111 ? 3002 : lugar);
    }
    c[131] = 4;
    c[132] = m.nivel | sexoSuyo << 7;
    return c;
  }
  function buscar2(clave) {
    const sitios = [...Array.from({ length: cuantos() }, (_, i) => [equipo(i), tamEquipo(P.gen)]), ...Array.from({ length: nHuecos }, (_, i) => [hueco(i), TAM_CAJA2])];
    for (const [o, tam] of sitios) {
      if (!u324(b, o) || hex8(u324(b, o)) !== clave.slice(0, 8)) continue;
      const c = descifrar4(b, o);
      if (c && hex8(u324(c, 12)) === clave.slice(9)) return { o, tam, c };
    }
    throw new NoSePuede("Ese Pokémon ya no está en la partida guardada.");
  }
  function rehacer(datos, clave, { vario, nat, cual }) {
    const { o, tam, c } = buscar2(clave), viejo = u324(c, 0), suyo = u324(c, 12), especie = u164(c, 8), s = datos.especies[especie]?.s, bit2 = (p) => g5 ? p >>> 16 & 1 : p & 1;
    if (u324(c, 56) >>> 30 & 1) throw new NoSePuede("Los huevos no se pueden cambiar.");
    const letra = (p) => (p >>> 18 & 192 | p >>> 12 & 48 | p >>> 6 & 12 | p & 3) % 28;
    const gusano = (p) => (p >>> 16) % 10 < 5;
    const suNat = nat ?? (g5 ? c[65] : viejo % 25), suBit = cual === void 0 || cual === 2 ? bit2(viejo) : cual, color = vario ?? esVario(viejo, suyo);
    const vale2 = (p) => (g5 || p % 25 === suNat) && bit2(p) === suBit && sexoDe(s, p) === sexoDe(s, viejo) && (especie !== 265 || gusano(p) === gusano(viejo)) && (!g3 || especie !== 201 || letra(p) === letra(viejo));
    if (color !== esVario(viejo, suyo) || !vale2(viejo)) p323(c, 0, buscarPid(suyo, color, vale2, azar));
    if (g5) c[65] = suNat;
    if (cual !== void 0) {
      ponHabilidad(c, datos.especies[especie].h[cual], A2);
      if (g5) c[66] = c[66] & ~1 | (cual === 2 ? 1 : 0);
      if (g3) c[66] = cual;
    }
    let detras = b.slice(o + TAM_CAJA2, o + tam);
    if (nat !== void 0 && detras.length) {
      const d = mezclarDetras2(detras, viejo);
      caracteristicas(datos.especies[especie].b, u324(c, 56), d[4], suNat, c.subarray(24, 30)).slice(1).forEach((x, i) => p162(d, 10 + i * 2, x));
      detras = mezclarDetras2(d, viejo);
    }
    b.set(cifrarPokemon2(c, detras, viejo), o);
    return { clave: claveDe(c), especie, naturaleza: suNat, habilidad: suHabilidad(c, datos) };
  }
  const claveDe = (c) => hex8(u324(c, 0)) + "-" + hex8(u324(c, 12));
  const suHabilidad = (c, datos) => {
    const h = g3 && datos?.especies[u164(c, 8)]?.h;
    return h ? h[c[66]] || h[0] : habilidadDe(c, A2);
  };
  const suObjeto = (c) => A2 ? objetoAmpliado(u164(c, 10), A2) : u164(c, 10);
  const deEditor = MOCHILA[perfil].editor;
  function ficha(o, tam, donde2, datos) {
    const c = descifrar4(b, o), especie = c && u164(c, 8);
    if (!especie || especie > (A2?.especies[1] ?? ULTIMA[P.gen])) return null;
    const pid = u324(c, 0), e = datos?.especies[especie], d = tam > TAM_CAJA2 ? mezclarDetras2(b.slice(o + TAM_CAJA2, o + tam), pid) : null, bits2 = u324(c, 56);
    return {
      clave: claveDe(c),
      ...donde2,
      especie,
      id: u324(c, 12),
      exp: u324(c, 16),
      nivel: d ? d[4] : e ? nivelDe(e.c, u324(c, 16)) : null,
      mote: moteDe(c, P.gen),
      naturaleza: g5 ? Math.min(c[65], 24) : pid % 25,
      habilidad: suHabilidad(c, datos),
      objeto: suObjeto(c),
      ataques: [0, 1, 2, 3].map((i) => u164(c, 40 + i * 2)),
      ivs: seis(bits2),
      evs: [...c.subarray(24, 30)],
      sexo: e ? sexoDe(e.s, pid) : null,
      variocolor: esVario(pid, u324(c, 12)),
      huevo: !!(bits2 >>> 30 & 1),
      lugar: !g5 && u164(c, 70) || u164(c, 128),
      nivelCaptura: c[132] & 127,
      ...d && { ps: u164(d, 6), psMax: u164(d, 8), estado: u324(d, 0) }
    };
  }
  const entre = (v, min, max, que) => {
    if (!Number.isInteger(v) || v < min || v > max) throw new NoSePuede(`${que}: tiene que ser un número entre ${min} y ${max}.`);
  };
  return {
    /** llenar: si ya tiene y no caben todos, los que quepan. */
    objeto(n, cantidad, llenar = false) {
      const bol = bolsilloDe(perfil, n);
      if (bol === null) throw new NoSePuede("Ese objeto no se puede dar.");
      const [ini, cuantos2] = H[bol], max = maximoDe(perfil, n), k = marcaMt(n), suyo = objetoDelJuego(n, A2);
      let libre = -1;
      if (k >= 0) {
        if (tieneMt(k)) {
          if (llenar) return;
          throw new NoSePuede("No caben más en la mochila.");
        }
        if (cantidad > max) throw new NoSePuede("No caben tantos en la mochila.");
        ponMt(k, 1);
        return;
      }
      for (let i = ini; i < ini + cuantos2; i++) {
        const o = mochila2 + i * 4, x = u164(b, o);
        if (x === suyo) {
          const hay = u164(b, o + 2);
          if (llenar) cantidad = Math.min(cantidad, max - hay);
          if (hay + cantidad > max) throw new NoSePuede("No caben más en la mochila.");
          p162(b, o + 2, hay + cantidad);
          return;
        }
        if (!x && libre < 0) libre = o;
      }
      if (libre < 0) throw new NoSePuede("No queda sitio en ese bolsillo de la mochila.");
      if (cantidad > max) throw new NoSePuede("No caben tantos en la mochila.");
      p162(b, libre, suyo);
      p162(b, libre + 2, cantidad);
    },
    dinero(n) {
      const hay = u324(b, oDinero);
      if (hay >= MAX_DINERO) throw new NoSePuede("Ya llevas todo el dinero que cabe.");
      p323(b, oDinero, Math.min(MAX_DINERO, hay + n));
    },
    /** m: { especie, nivel, naturaleza?, sexo?, variocolor?, objeto?, ivs? }. Lo que no se dice sale al azar, como en uno capturado. Ataques y habilidad no se eligen: ver primerosAtaques. sitio: el hueco de las cajas, contando desde 0; sin él, el primero libre. */
    pokemon(datos, m, lugar = 0, dia = /* @__PURE__ */ new Date(), sitio2 = null) {
      const ocupado = (i) => u324(b, hueco(i)) || u164(b, hueco(i) + 6);
      if (sitio2 === null) {
        sitio2 = 0;
        while (sitio2 < nHuecos && ocupado(sitio2)) sitio2++;
      } else {
        entre(sitio2, 0, nHuecos - 1, "Hueco");
        if (ocupado(sitio2)) throw new NoSePuede("Ese hueco ya está ocupado.");
      }
      if (sitio2 === nHuecos) throw new NoSePuede("No queda sitio en las cajas del PC.");
      const c = crear(datos, m, lugar, dia);
      b.set(cifrarPokemon2(c), hueco(sitio2));
      return { clave: claveDe(c), caja: (sitio2 / 30 | 0) + 1 };
    },
    /** Cuántos lleva de un objeto en la mochila. */
    tiene(n) {
      const bol = bolsilloDe(perfil, n);
      if (bol === null) return 0;
      const k = marcaMt(n), suyo = objetoDelJuego(n, A2);
      if (k >= 0) return tieneMt(k);
      for (let i = H[bol][0]; i < H[bol][0] + H[bol][1]; i++) if (u164(b, mochila2 + i * 4) === suyo) return u164(b, mochila2 + i * 4 + 2);
      return 0;
    },
    /** Convierte en variocolor uno del jugador. Cambia su número de personalidad, y con él su clave: devuelve la nueva. */
    variocolor(datos, clave) {
      const { c } = buscar2(clave);
      if (esVario(u324(c, 0), u324(c, 12))) throw new NoSePuede("Ese Pokémon ya es variocolor.");
      return rehacer(datos, clave, { vario: true });
    },
    naturaleza: (datos, clave, nat) => rehacer(datos, clave, { nat }),
    /** Le pone la otra habilidad de su especie en esa ROM. */
    habilidad(datos, clave) {
      const { c } = buscar2(clave), cual = otraHabilidad(datos, u164(c, 8), suHabilidad(c, datos));
      if (cual === null) throw new NoSePuede("Ese Pokémon no tiene otra habilidad.");
      return rehacer(datos, clave, { cual });
    },
    /** Todos los PS y sin problemas de estado. En las cajas no se guarda ninguno de los dos. */
    curar(clave) {
      const { o, tam, c } = buscar2(clave);
      if (tam === TAM_CAJA2) return;
      const pid = u324(c, 0), d = mezclarDetras2(b.slice(o + TAM_CAJA2, o + tam), pid);
      p323(d, 0, 0);
      p162(d, 6, u164(d, 8));
      b.set(mezclarDetras2(d, pid), o + TAM_CAJA2);
    },
    /** Quita uno del jugador y pone en su mismo hueco otro nuevo de su nivel, con el objeto que llevaba. */
    cambiar(datos, clave, m, lugar = 0, dia = /* @__PURE__ */ new Date()) {
      const { o, tam, c: v } = buscar2(clave), e = datos.especies[u164(v, 8)];
      if (u324(v, 56) >>> 30 & 1) throw new NoSePuede("Los huevos no se pueden cambiar.");
      const nivel = nivelDe(e.c, u324(v, 16)), c = crear(datos, { ...m, nivel, objeto: suObjeto(v) }, lugar, dia), pid = u324(c, 0), nat = g5 ? c[65] : pid % 25;
      if (tam > TAM_CAJA2) {
        const d = mezclarDetras2(b.slice(o + TAM_CAJA2, o + tam), u324(v, 0)), [ps, ...resto] = caracteristicas(datos.especies[m.especie].b, u324(c, 56), nivel, nat);
        p323(d, 0, 0);
        d[4] = nivel;
        p162(d, 6, ps);
        p162(d, 8, ps);
        resto.forEach((x, i) => p162(d, 10 + i * 2, x));
        b.set(mezclarDetras2(d, pid), o + TAM_CAJA2);
      }
      b.set(cifrarPokemon2(c), o);
      return { clave: claveDe(c), nivel, naturaleza: nat, habilidad: suHabilidad(c, datos) };
    },
    /* ── Para el editor de los administradores ── */
    /** Los del equipo y los de las cajas. Lo dañado va en `rotos`, por su sitio. */
    lista(datos = null) {
      const l = [], rotos = [], mira = (o, tam, donde2) => {
        const m = ficha(o, tam, donde2, datos);
        if (m) l.push(m);
        else rotos.push(donde2);
      };
      for (let i = 0; i < cuantos(); i++) mira(equipo(i), tamEquipo(P.gen), { caja: 0, hueco: i + 1 });
      for (let i = 0; i < nHuecos; i++) if (u324(b, hueco(i)) || u164(b, hueco(i) + 6)) mira(hueco(i), TAM_CAJA2, { caja: (i / 30 | 0) + 1, hueco: i % 30 + 1 });
      l.rotos = rotos;
      return l;
    },
    /** Cambia lo que venga en x: nivel, ataques, naturaleza, cual (qué habilidad de su especie: 0, 1 o 2, la oculta), objeto, ivs, evs, variocolor, mote ('' se lo quita) y curar. Devuelve su clave, que puede ser otra. */
    editar(datos, clave, x) {
      const e = datos.especies[u164(buscar2(clave).c, 8)];
      if (!e) throw new NoSePuede("Ese Pokémon no existe en este juego.");
      if (u324(buscar2(clave).c, 56) >>> 30 & 1) throw new NoSePuede("Los huevos no se pueden cambiar.");
      if (x.nivel !== void 0) entre(x.nivel, 1, 100, "Nivel");
      if (x.naturaleza !== void 0) entre(x.naturaleza, 0, 24, "Naturaleza");
      if (x.cual !== void 0 && !e.h[x.cual]) throw new NoSePuede("Esa habilidad no es de su especie.");
      if (x.objeto) {
        const p = bolsilloEditable(perfil, x.objeto);
        if (p === null || p === MOCHILA[perfil].clave || P.gen === 4 && p === 5) throw new NoSePuede("Ese objeto no lo puede llevar un Pokémon.");
      }
      if (x.ivs) {
        if (x.ivs.length !== 6) throw new NoSePuede("Faltan IV.");
        x.ivs.forEach((v) => entre(v, 0, 31, "IV"));
      }
      if (x.evs) {
        if (x.evs.length !== 6) throw new NoSePuede("Faltan EV.");
        x.evs.forEach((v) => entre(v, 0, 255, "EV"));
        if (x.evs.reduce((s, v) => s + v) > 510) throw new NoSePuede("Los EV no pueden sumar más de 510.");
      }
      const ataques2 = x.ataques?.filter(Boolean);
      if (ataques2) {
        if (!ataques2.length || ataques2.length > 4) throw new NoSePuede("Tiene que saber entre 1 y 4 ataques.");
        if (new Set(ataques2).size !== ataques2.length) throw new NoSePuede("Hay un ataque repetido.");
        const malo = ataques2.find((a) => !(ATAQUES[a] || A2 && ATAQUES_BOUNDLESS[a]) || !datos.pp[a]);
        if (malo !== void 0) throw new NoSePuede(`${ATAQUES[malo] || "Ese ataque"} no existe en este juego.`);
      }
      const letras2 = x.mote ? codigosDe(x.mote, P.gen) : null;
      if (x.mote && (!letras2 || letras2.length > MAX_MOTE)) throw new NoSePuede(letras2 ? `El mote no puede pasar de ${MAX_MOTE} letras.` : "El mote lleva alguna letra que el juego no puede escribir.");
      if (x.variocolor !== void 0 || x.naturaleza !== void 0 || x.cual !== void 0) clave = rehacer(datos, clave, { vario: x.variocolor, nat: x.naturaleza, cual: x.cual }).clave;
      const { o, tam, c } = buscar2(clave), pid = u324(c, 0);
      if (x.nivel !== void 0 && x.nivel !== nivelDe(e.c, u324(c, 16))) p323(c, 16, experiencia(e.c, x.nivel));
      if (x.objeto !== void 0) p162(c, 10, objetoDelJuego(x.objeto, A2));
      if (x.ivs) p323(c, 56, (u324(c, 56) & 3221225472 | enBits(x.ivs)) >>> 0);
      if (x.evs) c.set(x.evs, 24);
      if (ataques2) {
        const tenia = [0, 1, 2, 3].map((i) => [u164(c, 40 + i * 2), c[48 + i], c[52 + i]]);
        for (let i = 0; i < 4; i++) {
          const a = ataques2[i] || 0, v = tenia.find((t2) => a && t2[0] === a) || [a, a ? datos.pp[a] : 0, 0];
          p162(c, 40 + i * 2, a);
          c[48 + i] = v[1];
          c[52 + i] = v[2];
        }
      }
      if (x.mote !== void 0) {
        const l = letras2 || e.q;
        for (let i = 0; i < 11; i++) p162(c, 72 + i * 2, i < l.length && i < MAX_MOTE ? l[i] : 65535);
        p323(c, 56, (u324(c, 56) & 2147483647 | (letras2 ? 2147483648 : 0)) >>> 0);
      }
      let detras = null;
      if (tam > TAM_CAJA2) {
        detras = mezclarDetras2(b.slice(o + TAM_CAJA2, o + tam), pid);
        const nivel = nivelDe(e.c, u324(c, 16)), ps = u164(detras, 6), falta = u164(detras, 8) - ps;
        const [max, ...resto] = caracteristicas(e.b, u324(c, 56), nivel, g5 ? c[65] : pid % 25, c.subarray(24, 30));
        if (x.nivel !== void 0 || x.ivs || x.evs || x.naturaleza !== void 0) {
          detras[4] = nivel;
          p162(detras, 8, max);
          p162(detras, 6, ps ? Math.max(1, max - falta) : 0);
          resto.forEach((v, i) => p162(detras, 10 + i * 2, v));
        }
        if (x.curar) {
          p323(detras, 0, 0);
          p162(detras, 6, u164(detras, 8));
        }
        detras = mezclarDetras2(detras, pid);
      }
      b.set(cifrarPokemon2(c, detras, pid), o);
      return claveDe(c);
    },
    /** Lo saca de la partida. En el equipo, los de detrás avanzan. */
    quitar(clave) {
      const { o, tam } = buscar2(clave), vacio = cifrarPokemon2(new Uint8Array(TAM_CAJA), tam > TAM_CAJA2 ? new Uint8Array(tam - TAM_CAJA2) : null);
      if (tam === TAM_CAJA2) {
        b.set(vacio, o);
        return;
      }
      const n = cuantos(), quedan = this.lista().filter((m) => !m.caja && m.clave !== clave && !m.huevo);
      if (!quedan.length) throw new NoSePuede("No se puede dejar el equipo sin ningún Pokémon.");
      b.copyWithin(o, o + tam, equipo(n));
      b.set(vacio, equipo(n - 1));
      b[base + P.equipo - 4] = n - 1;
    },
    /** La mochila entera: [{ n, c, bolsillo }]. */
    bolsa() {
      const r2 = [];
      for (const p of Object.keys(deEditor).filter((k) => k !== "bolsillos")) for (let i = deEditor[p][0]; i < deEditor[p][0] + deEditor[p][1]; i++) {
        const n = u164(b, mochila2 + i * 4);
        if (n) r2.push({ n: A2 ? objetoAmpliado(n, A2) : n, c: u164(b, mochila2 + i * 4 + 2), bolsillo: +p });
      }
      if (A2) {
        for (let k = 0; k <= A2.objetos.ultimo - A2.mt; k++) if (tieneMt(k)) r2.push({ n: objetoAmpliado(A2.mt + k, A2), c: 1, bolsillo: MOCHILA[perfil].mt });
      }
      return r2;
    },
    /** Deja justo esa cantidad de un objeto; con 0, lo quita. */
    ponObjeto(n, c) {
      const bol = bolsilloEditable(perfil, n);
      if (bol === null) throw new NoSePuede("Ese objeto no existe en este juego.");
      entre(c, 0, maximoEditable(perfil, n), "Cantidad");
      const k = marcaMt(n), suyo = objetoDelJuego(n, A2);
      if (k >= 0) return ponMt(k, c);
      const [ini, caben] = deEditor[this.bolsa().find((o) => o.n === n)?.bolsillo ?? bol], l = Array.from({ length: caben }, (_, i) => [u164(b, mochila2 + (ini + i) * 4), u164(b, mochila2 + (ini + i) * 4 + 2)]).filter((x) => x[0]), hay = l.find((x) => x[0] === suyo);
      if (hay) hay[1] = c;
      else if (c) {
        if (l.length === caben) throw new NoSePuede("No queda sitio en ese bolsillo de la mochila.");
        l.push([suyo, c]);
      }
      const queda = l.filter((x) => x[1]);
      for (let i = 0; i < caben; i++) {
        p162(b, mochila2 + (ini + i) * 4, queda[i]?.[0] || 0);
        p162(b, mochila2 + (ini + i) * 4 + 2, queda[i]?.[1] || 0);
      }
    },
    /** Para deshacer si algo falla a medias. */
    copia: () => b.slice(),
    volver(c) {
      b.set(c);
    },
    ponDinero(n) {
      entre(n, 0, MAX_DINERO, "Dinero");
      p323(b, oDinero, n);
    },
    /** Lo que se compara para saber qué se ha cambiado: ver diferencias.js. */
    foto(datos = null) {
      return { lista: this.lista(datos), bolsa: this.bolsa(), dinero: u324(b, oDinero) };
    },
    cerrar() {
      if (g3) return repartir3(original, b, junta.secciones, P);
      sumas();
      repetirCajas();
      if (A2) sellar(b, propio, P);
      return b;
    }
  };
}

// docs/js/nucleo/listas.js
var r = (a, z = a) => Array.from({ length: z - a + 1 }, (_, i) => a + i);
var PIEDRAS = r(80, 85).concat(r(107, 109));
var POCIONES = [[8, 23], [7, 24], [5, 25], [1, 26], [0, 17]];
var LISTAS = {
  bayas: { nombre: "Bayas", una: "una baya", todas: "todas las bayas", icono: 158, de: r(149, 212) },
  piedras: { nombre: "Piedras evolutivas", una: "una piedra evolutiva", todas: "todas las piedras evolutivas", icono: 82, de: PIEDRAS },
  evolutivos: { nombre: "Objetos evolutivos", una: "un objeto evolutivo", todas: "todos los objetos evolutivos", icono: 109, de: [...PIEDRAS, 110, 221, 226, 227, 233, 235, 252, ...r(321, 327), 537] },
  competitivos: {
    nombre: "Objetos competitivos",
    una: "un objeto competitivo",
    todas: "todos los objetos competitivos",
    icono: 275,
    de: [213, 214, 217, 219, 220, 221, 222, 230, 232, 233, 234, 236, ...r(237, 251), 253, 256, 257, 258, 259, ...r(265, 273), ...r(274, 278), 281, ...r(282, 286), 287, 288, 295, 296, ...r(297, 313), 326, 327, ...r(538, 564)]
  },
  medicinas: { nombre: "Medicinas", una: "una medicina", todas: "todas las medicinas", icono: 25, de: r(17, 41).concat(134) },
  vitaminas: { nombre: "Vitaminas", una: "una vitamina", todas: "todas las vitaminas", icono: 46, de: [...r(45, 49), 51, 52, 53] },
  balls: { nombre: "Poké Balls (sin Master Ball)", una: "una Poké Ball", todas: "todas las Poké Balls menos la Master Ball", icono: 2, de: [2, 3, 4, ...r(6, 15), ...r(492, 498)] },
  fosiles: { nombre: "Fósiles", una: "un fósil", todas: "todos los fósiles", icono: 101, de: [...r(99, 105), 572, 573] },
  mt: { nombre: "MT", una: "una MT", todas: "todas las MT", icono: 328, de: [...r(328, 419), 618, 619, 620, ...r(1424, 1522)] },
  todos: { nombre: "Cualquier objeto", una: "el objeto que quieras", todas: "un objeto cualquiera", icono: 1, de: null },
  pocion: { nombre: "La mejor poción que se puede comprar", una: "la mejor poción que puedas comprar", todas: "la mejor poción que puedas comprar", icono: 25, segunMedallas: true, de: [17] }
};
var RAROS = /* @__PURE__ */ new Set([5, 16, 428, 500, 576, ...r(112, 133), ...r(135, 136), ...r(505, 531)]);
var vale = (perfil) => (n) => bolsilloDe(perfil, n) !== null && !/n\.º|\(\?\)/.test(nombreObjeto(n));
var deLista = (l, perfil, medallas = 0) => {
  const x = LISTAS[l];
  if (!x) return [];
  return (x.segunMedallas ? [POCIONES.find(([m]) => medallas >= m)[1]] : x.de || r(1, 638).filter((n) => !RAROS.has(n))).filter(vale(perfil));
};
function expandir(objetos, perfil, medallas = 0) {
  const m = /* @__PURE__ */ new Map();
  for (const o of objetos) for (const n of o.l ? deLista(o.l, perfil, medallas) : [o.n]) if (!m.has(n) || !o.l) m.set(n, Math.min(o.c, maximoDe(perfil, n)));
  return [...m].map(([n, c]) => ({ n, c }));
}
var veces = (c) => c > 1 ? ` ×${c}` : "";
var enTexto = (objetos, cada = "todas") => objetos.map((o) => (o.l ? LISTAS[o.l]?.[cada] || "" : nombreObjeto(o.n)) + veces(o.c));

// docs/js/nucleo/rom.js
var TABLAS = Object.fromEntries(Object.entries(JUEGOS).filter(([, j]) => j.rom).map(([id, j]) => [id, { gen: j.gen, ultima: j.ampliado?.especies[1] ?? ULTIMA[j.gen], ampliado: j.ampliado, ...j.rom }]));
var VERSION = 2;
var PIKACHU = {
  4: [314, 333, 335, 325, 327, 332, 345],
  5: [..."Pikachu"].map((c) => c.charCodeAt(0))
};

// docs/js/nucleo/entrenadores.js
var LISTAS2 = Object.values(JUEGOS).flatMap((j) => j.entrenadores || []).map(([cargo, nombre]) => `${cargo} ${nombre}`);
var PUESTO = new Map([...new Set(LISTAS2)].map((n, i) => [n, i]));
var numeroMedalla = (m, i) => i < 8 ? m.primera + i : m.segunda + i - 8;
var MEDALLAS = [];
for (const { medallas: m } of Object.values(JUEGOS)) m?.nombres.forEach((n, i) => {
  MEDALLAS[numeroMedalla(m, i)] = n;
});
var CUANTAS_MEDALLAS = MEDALLAS.length;
var nombreMedalla = (n) => MEDALLAS[n] ? "Medalla " + MEDALLAS[n] : null;
var POR_NUMERO = Object.fromEntries(Object.entries(JUEGOS).map(([id, j]) => [id, new Map((j.entrenadores || []).flatMap(([cargo, nombre, ...ns]) => ns.map((n) => [n, { cargo, nombre }])))]));
var buscar = (n, perfil) => POR_NUMERO[perfil]?.get(n);
var importante = (n, perfil) => !!buscar(n, perfil);
var cargoEntrenador = (n, perfil) => buscar(n, perfil)?.cargo || null;
var nombreEntrenador = (n, perfil) => {
  const e = buscar(n, perfil);
  return e ? `${e.cargo} ${e.nombre}` : `Entrenador n.º ${n}`;
};
var premiables = (perfil) => (JUEGOS[perfil]?.entrenadores || []).map(([cargo, nombre]) => ({ cargo, nombre: `${cargo} ${nombre}` }));
var insigniasDibujables = (a) => a.perfil === "hgss" ? a.insignias ?? null : null;
function ganadosEn(a) {
  const r2 = /* @__PURE__ */ new Set(), v = a.vencidos || [], m = JUEGOS[a.perfil]?.medallas;
  for (const n of POR_NUMERO[a.perfil]?.keys() || []) if (v[n >> 3] >> (n & 7) & 1 && !JUEGOS[a.perfil].marcaFalsa?.includes(n)) r2.add(n);
  m?.de.forEach((n, i) => {
    if (n && (a.insignias || 0) >>> numeroMedalla(m, i) & 1) r2.add(n);
  });
  return [...r2];
}

// docs/js/nucleo/adaptar.js
var MT = new Set(LISTAS.mt.de);
function fallaObjeto(perfil, { n, c = 1 }) {
  if (bolsilloDe(perfil, n) === null) return `${nombreObjeto(n)} no se puede dar en este juego`;
  return c > maximoDe(perfil, n) ? `De ${nombreObjeto(n)} caben ${maximoDe(perfil, n)} como mucho` : null;
}
function especiesDe(perfil) {
  const { gen = 4, ampliado = null } = PERFILES[perfil] || {};
  return Array.from({ length: ampliado?.especies[1] ?? ULTIMA[gen] }, (_, i) => i + 1).filter((n) => esEspecie(n, gen, ampliado));
}
var DE_PARTIDA = ["objetos", "pokemon", "variocolor", "naturaleza", "habilidad", "revivir"];
function porAdaptar(e, perfil, juego) {
  if (!perfil || !e) return null;
  if (e.tipo === "sorteo") {
    for (const x of e.efectos) {
      const m = porAdaptar(x, perfil, juego);
      if (m) return m;
    }
    return null;
  }
  if (!seEdita(perfil) && (DE_PARTIDA.includes(e.tipo) || e.que === "intercambios")) return "En este juego solo funcionan los premios de vidas y de rutas";
  const objetos = [...(e.objetos || []).filter((o) => !o.l), ...e.objeto ? [{ n: e.objeto }] : []];
  for (const o of objetos) {
    const m = fallaObjeto(perfil, o);
    if (m) return m;
  }
  const especies = () => especiesDe(perfil), falta = [e.especie, ...e.especies || []].find((n) => n && !especies().includes(n));
  if (falta) return `${nombreEspecie(falta)} no existe en este juego`;
  const mt = juego !== perfil && objetos.find((o) => MT.has(o.n));
  return mt ? `${nombreObjeto(mt.n)} puede enseñar otro ataque en este juego` : null;
}

// servidor/fuente/overlay.ts
var MAX_FONDO = 35e5;
var num = (v, max) => Number.isInteger(v) && v > 0 && v <= max ? v : 0;
function equipoDe(l, muertos = /* @__PURE__ */ new Set()) {
  return (Array.isArray(l) ? l : []).slice(0, 6).map((m) => m?.esHuevo === true ? { huevo: true } : { especie: num(m?.especie, 2e3), nombre: nombreEspecie(num(m?.especie, 2e3)), nivel: num(m?.nivel, 100), ...m?.variocolor === true && { variocolor: true }, ...(m?.ps === 0 || muertos.has(m?.clave)) && { caido: true } }).filter((m) => m.huevo || m.especie);
}
var FIRMAS = { png: (c) => c.startsWith("PNG"), webp: (c) => c.startsWith("RIFF") && c.slice(8, 12) === "WEBP", jpeg: (c) => c.startsWith("ÿØÿ") };
function limpiarImagen(datos, tipos, max, falla) {
  const m = typeof datos === "string" && datos.length <= max && /^data:image\/([a-z]+);base64,([A-Za-z0-9+/]+=*)$/.exec(datos);
  if (!m || !tipos.includes(m[1]) || !FIRMAS[m[1]](atob(m[2].slice(0, 16)))) falla("La imagen no es válida o pesa demasiado");
  return datos;
}
var limpiarFondo = (datos, falla) => limpiarImagen(datos, ["png", "webp"], MAX_FONDO, falla);
function crearOverlay({ db: db2, q: q2, Fallo: Fallo2, ultimaPartida: ultimaPartida2, leerPartida: leerPartida2 }) {
  const mal = (m) => {
    throw new Fallo2(400, m);
  };
  const publico = (o) => o && { clave: o.clave, camara: o.camara, capturas: o.capturas, muertes: o.muertes };
  const suyo = (id) => q2(db2.from("overlays").select("*").eq("jugador", id).maybeSingle());
  const conMuertos = async (id, l) => equipoDe(l, new Set((await q2(db2.from("muertes").select("clave").eq("jugador", id).eq("anulada", false))).map((m) => m.clave)));
  const nueva = () => crypto.randomUUID().replaceAll("-", "");
  async function mi_overlay(j) {
    return { overlay: publico(await suyo(j.id)) };
  }
  async function guardar_overlay(j, c) {
    const x = {};
    for (const k of ["camara", "capturas", "muertes"]) if (c[k] !== void 0) x[k] = c[k] === true;
    if (await suyo(j.id)) {
      if (c.otra === true) x.clave = nueva();
      if (Object.keys(x).length) await q2(db2.from("overlays").update(x).eq("jugador", j.id));
      return mi_overlay(j);
    }
    let equipo = [];
    try {
      const p = await ultimaPartida2(j.id), cfg = p && await q2(db2.from("config").select("perfil").single());
      if (p) equipo = await conMuertos(j.id, (await leerPartida2(p, cfg.perfil)).a.equipo);
    } catch (e) {
      console.error(e);
    }
    await q2(db2.from("overlays").upsert({ jugador: j.id, clave: nueva(), equipo, ...x }, { onConflict: "jugador", ignoreDuplicates: true }));
    return mi_overlay(j);
  }
  async function quitar_overlay(j) {
    await q2(db2.from("overlays").delete().eq("jugador", j.id));
    return { overlay: null };
  }
  const ponerEquipo = async (id, equipo) => {
    if (await suyo(id)) await q2(db2.from("overlays").update({ equipo: await conMuertos(id, equipo) }).eq("jugador", id));
  };
  const ADMIN2 = {
    async admin_fondo(c) {
      if (!["con", "sin"].includes(c.variante)) mal("Elige con cámara o sin cámara");
      const datos = c.datos === null ? null : limpiarFondo(c.datos, mal);
      await q2(db2.from("fondos").delete().eq("variante", c.variante));
      if (datos) await q2(db2.from("fondos").insert({ variante: c.variante, datos, version: crypto.randomUUID() }));
      return { ok: true };
    }
  };
  return { ADMIN: ADMIN2, JUGADOR: { mi_overlay, guardar_overlay, quitar_overlay }, ponerEquipo, tiene: async (id) => !!await suyo(id) };
}

// servidor/fuente/cartas.ts
var PONEN_PARTIDA = ["partida_guardada", "partida_restaurada", "partida_editada", "partida_borrada", "jugador_reiniciado"];
var RAREZAS = { comun: 60, rara: 25, epica: 10, legendaria: 5 };
function limpiarRarezas(x, falla) {
  const r2 = Object.fromEntries(Object.keys(RAREZAS).map((k) => {
    const v = Number(x?.[k]);
    if (x?.[k] === "" || x?.[k] == null || !Number.isInteger(v) || v < 0 || v > 100) falla("Cada probabilidad tiene que ser un número entero entre 0 y 100");
    return [k, v];
  }));
  if (Object.values(r2).reduce((a, b) => a + b) !== 100) falla("Las cuatro probabilidades tienen que sumar 100");
  return r2;
}
var LEGENDARIOS = /* @__PURE__ */ new Set([
  144,
  145,
  146,
  150,
  151,
  243,
  244,
  245,
  249,
  250,
  251,
  ...Array.from({ length: 10 }, (_, i) => 377 + i),
  ...Array.from({ length: 15 }, (_, i) => 480 + i),
  ...Array.from({ length: 12 }, (_, i) => 638 + i),
  // De Boundless Black 2, con los míticos y los ultraentes
  959,
  960,
  961,
  962,
  965,
  966,
  967,
  968,
  969,
  970,
  971,
  972,
  974,
  1e3,
  1001,
  1002,
  1003,
  1004,
  1006,
  1007,
  1008,
  1012,
  1013,
  1014,
  1015,
  1016,
  1017,
  1018,
  1021,
  1029,
  1030,
  1032,
  1037,
  1038,
  1039,
  1040,
  1041,
  1042,
  1043,
  1044,
  1045,
  1046,
  1047,
  1048,
  1051,
  1052,
  1053,
  1054,
  1065,
  1069,
  1070,
  1071,
  1078,
  1081,
  1084,
  1085
]);
var DE_PORTADA = /* @__PURE__ */ new Set([
  150,
  249,
  250,
  382,
  383,
  384,
  483,
  484,
  487,
  643,
  644,
  646,
  960,
  1e3,
  1001,
  1002,
  1003,
  1004,
  1006,
  1007,
  1054
]);
var NIVEL_PREMIO = 1;
var MAX_LISTA = 24;
var FALTAN_DATOS = "Faltan los datos de tu ROM para esto. Avisa a un administrador.";
var alAzar2 = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
function girarRuleta(premios, azar = alAzar2) {
  let x = azar() * premios.reduce((s, p) => s + p.peso, 0);
  return premios.find((p) => (x -= p.peso) < 0) || premios.at(-1);
}
function especieAlAzar(datos, salvo, legendarios, azar = alAzar2) {
  const l = datos.especies.map((_, n) => n).filter((n) => datos.especies[n] && n !== salvo && !DE_PORTADA.has(n) && (legendarios === true || LEGENDARIOS.has(n) === (legendarios === "solo")));
  return l[Math.floor(azar() * l.length)];
}
function sacarCartas(mazo, n, rarezas = RAREZAS, azar = alAzar2) {
  const salen = mazo.filter((c) => rarezas[c.rareza] > 0), r2 = [];
  let pila = [];
  while (salen.length && r2.length < n) {
    if (!pila.length) pila = [...salen];
    const hay = [...new Set(pila.map((c2) => c2.rareza))];
    let x = azar() * hay.reduce((s, k) => s + rarezas[k], 0);
    const rareza = hay.find((k) => (x -= rarezas[k]) < 0) ?? hay.at(-1), suyas = pila.filter((c2) => c2.rareza === rareza), c = suyas[Math.floor(azar() * suyas.length)];
    pila.splice(pila.indexOf(c), 1);
    r2.push(c);
  }
  return r2;
}
var numero = (falla) => (v, min, max, que) => {
  const x = Number(v);
  if (v === "" || v === null || !Number.isInteger(x) || x < min || x > max) falla(`${que}: tiene que ser un número entre ${min} y ${max}`);
  return x;
};
function limpiarObjetos(l, perfil, falla, filas = 6, cantidad = 99) {
  const n = numero(falla), objetos = (Array.isArray(l) ? l : []).map((o) => {
    if (o?.l === void 0) return { n: n(o?.n, 1, 2e3, "Objeto"), c: n(o?.c, 1, cantidad, "Cantidad") };
    if (typeof o.l !== "string" || !Object.hasOwn(LISTAS, o.l)) falla("Esa lista de objetos no existe");
    return { l: o.l, c: n(o.c, 1, cantidad, "Cantidad") };
  });
  if (objetos.length > filas) falla(`Como mucho, ${filas} objetos distintos`);
  if (new Set(objetos.map((o) => o.l || o.n)).size !== objetos.length) falla("Hay un objeto repetido");
  for (const o of objetos) {
    const m = o.l ? null : fallaObjeto(perfil, o);
    if (m) falla(m);
  }
  return objetos;
}
var REGALOS = ["cofres", "tiradas", "intercambios"];
var NOMBRES = { cofres: ["cofre", "cofres"], tiradas: ["tirada de ruleta", "tiradas de ruleta"], intercambios: ["wondertrade", "wondertrades"] };
var MAX_POR_ENTRENADOR = 60;
function limpiarPorEntrenador(l, perfil, falla, ademas = []) {
  const n = numero(falla), hay = /* @__PURE__ */ new Set([...premiables(perfil).map((x) => x.nombre), ...ademas]);
  if (!Array.isArray(l) || l.length > MAX_POR_ENTRENADOR) falla(`Como mucho, ${MAX_POR_ENTRENADOR} premios por entrenador`);
  return l.map((x) => {
    if (!hay.has(x?.e)) falla("Elige un entrenador de este juego");
    if (!REGALOS.includes(x.que)) falla("Elige qué dar");
    return { e: x.e, que: x.que, n: n(x.n, 1, 20, "Cantidad"), cada: x.cada === true };
  });
}
function premiosPorEntrenador(reglas, antes, nuevos, perfil) {
  const ya = new Set(antes.map((n) => nombreEntrenador(n, perfil))), ahora = new Set(nuevos.map((n) => nombreEntrenador(n, perfil)));
  return reglas.filter((r2) => ahora.has(r2.e) && (r2.cada || !ya.has(r2.e)));
}
var EN_SORTEO = ["objetos", "vida", "premios"];
function limpiarEfecto(e, perfil, datos, falla) {
  const n = numero(falla);
  switch (e?.tipo) {
    case "objetos": {
      const objetos = limpiarObjetos(e.objetos, perfil, falla), dinero = n(e.dinero || 0, 0, 999999, "Dinero");
      if (!objetos.length && !dinero) falla("Elige algún objeto o pon dinero");
      const modo = ["elige", "azar"].includes(e.modo) ? e.modo : null, reparto = ["elige", "ambos"].includes(e.reparto) ? e.reparto : null;
      if (modo && expandir(objetos, perfil).length + (objetos.some((o) => o.l) ? 1 : 0) < 2) falla("Pon al menos dos objetos, o una lista, para sacar uno");
      if (!modo && objetos.some((o) => o.l === "todos")) falla("«Cualquier objeto» solo vale para elegir uno o sacarlo al azar");
      if (modo === "elige" && reparto) falla("Si el jugador elige el objeto, no se puede repartir con otro");
      return { tipo: "objetos", objetos, ...dinero && { dinero }, ...modo && { modo }, ...reparto && { reparto } };
    }
    case "pokemon": {
      if (!datos) falla("Antes hay que leer los datos de la ROM del locke");
      const lista = Array.isArray(e.especies) ? [...new Set(e.especies.slice(0, MAX_LISTA + 1).map((x) => n(x, 1, 1085, "Pokémon")))] : null;
      if (lista && (lista.length < 2 || lista.length > MAX_LISTA)) falla(`Pon entre 2 y ${MAX_LISTA} Pokémon para elegir`);
      const m = { ...lista ? { especies: lista, ...e.sorteo === true && { sorteo: true } } : e.azar === true ? { azar: true, legendarios: e.legendarios === "solo" ? "solo" : e.legendarios !== false } : { especie: n(e.especie, 1, 1085, "Pokémon") } };
      const ilegal = (lista || [m.especie]).find((x) => DE_PORTADA.has(x));
      if (ilegal) falla(`${nombreEspecie(ilegal)} es un legendario de portada y no es legal`);
      if (e.naturaleza !== void 0 && e.naturaleza !== null && e.naturaleza !== "") m.naturaleza = n(e.naturaleza, 0, 24, "Naturaleza");
      if (["m", "h"].includes(e.sexo)) m.sexo = e.sexo;
      if (e.variocolor === true) m.variocolor = true;
      if (e.perfecto === true) m.perfecto = true;
      if (e.objeto) {
        m.objeto = n(e.objeto, 1, 2e3, "Objeto");
        if (bolsilloDe(perfil, m.objeto) === null) falla(`${nombreObjeto(m.objeto)} no se puede dar en este juego`);
      }
      for (const x of lista || (m.azar ? [] : [m.especie])) {
        const mal = fallaPokemon(datos, { ...lista ? {} : m, especie: x, nivel: NIVEL_PREMIO });
        if (mal) falla(mal);
      }
      return { tipo: "pokemon", ...m };
    }
    case "vida": {
      const cantidad = n(e.cantidad, -99, 99, "Vidas");
      if (!cantidad) falla("Vidas: no puede ser 0");
      return { tipo: "vida", cantidad };
    }
    case "ruta":
      return { tipo: "ruta", ...e.mismo === true && { mismo: true } };
    case "variocolor":
      if (!datos) falla("Antes hay que leer los datos de la ROM del locke");
      return { tipo: "variocolor" };
    case "naturaleza":
      if (!datos) falla("Antes hay que leer los datos de la ROM del locke");
      return { tipo: "naturaleza", ...e.azar === true ? { azar: true } : e.naturaleza === void 0 || e.naturaleza === null || e.naturaleza === "" ? {} : { naturaleza: n(e.naturaleza, 0, 24, "Naturaleza") } };
    case "habilidad":
      if (!datos) falla("Antes hay que leer los datos de la ROM del locke");
      return { tipo: "habilidad" };
    case "revivir":
      return { tipo: "revivir", ...e.vida === true && { vida: true } };
    case "premios": {
      if (!REGALOS.includes(e.que)) falla("Elige qué dar");
      return { tipo: "premios", que: e.que, n: n(e.n, 1, 20, "Cantidad"), ...e.que === "cofres" && e.cartas && { cartas: n(e.cartas, 1, 10, "Cartas del cofre") } };
    }
    case "dar_vida":
      return { tipo: "dar_vida" };
    case "manual":
      return { tipo: "manual", ...e.jugador === true && { jugador: true } };
    case "sorteo": {
      const l = Array.isArray(e.efectos) ? e.efectos : [];
      if (l.length < 2 || l.length > 10) falla("Pon entre 2 y 10 resultados");
      return { tipo: "sorteo", efectos: l.map((x) => {
        if (x?.tipo === "nada") return { tipo: "nada" };
        if (!EN_SORTEO.includes(x?.tipo)) falla("Ese resultado no puede ir en un sorteo");
        const r2 = limpiarEfecto(x, perfil, datos, falla);
        if (r2.modo === "elige" || r2.reparto) falla("En un sorteo, el resultado no puede pedir nada al jugador");
        return r2;
      }) };
    }
    default:
      return falla("Elige qué da la carta");
  }
}
function enAlgunJuego(juego, f) {
  let fallo;
  for (const p of [...Object.keys(PERFILES).filter((p2) => p2 === juego), ...Object.keys(PERFILES).filter((p2) => p2 !== juego)]) try {
    return f(p);
  } catch (e) {
    fallo ??= e;
  }
  throw fallo;
}
var TODOS_PREMIABLES = Object.keys(PERFILES).flatMap((p) => premiables(p).map((x) => x.nombre));
var sinRom = (perfil) => {
  const especies = [null];
  for (const n of especiesDe(perfil)) especies[n] = { s: 127 };
  return { especies };
};
var efectoDeArchivo = (e, juego, falla) => enAlgunJuego(juego, (p) => limpiarEfecto(e, p, sinRom(p), falla));
var juegoDe = (x) => Object.hasOwn(PERFILES, String(x)) ? x : null;
function limpiarCarta(c, falla) {
  const nombre = String(c?.nombre || "").trim().slice(0, 40), texto2 = String(c?.texto || "").trim().slice(0, 160);
  if (!nombre) falla("Falta el nombre");
  if (!Object.hasOwn(RAREZAS, c.rareza)) falla("Rareza no válida");
  if (!/^#[0-9a-f]{6}$/i.test(c.color)) falla("Color no válido");
  return { nombre, texto: texto2, color: c.color, rareza: c.rareza, activa: c.activa !== false };
}
function limpiarPremio(c, falla) {
  const nombre = String(c?.nombre || "").trim().slice(0, 24);
  if (!nombre) falla("Falta el nombre");
  if (!/^#[0-9a-f]{6}$/i.test(c.color)) falla("Color no válido");
  return { nombre, color: c.color, peso: numero(falla)(c.peso, 1, 1e3, "Peso"), activa: c.activa !== false };
}
function deArchivo(l, que, falla) {
  if (!Array.isArray(l) || l.length > 500) falla("El archivo no es válido");
  return l.map((c) => {
    const nombre = String(c?.nombre || "sin nombre").slice(0, 40), mal = (m) => falla(`${que === "cartas" ? "Carta" : "Premio"} «${nombre}»: ${m}`);
    const x = que === "cartas" ? { ...limpiarCarta(c, mal), dibujo: /^[0-9a-f]{64}$/.test(c.dibujo) ? c.dibujo : null } : limpiarPremio(c, mal);
    return { ...x, juego: juegoDe(c.juego), efecto: que === "ruleta" && c.efecto?.tipo === "nada" ? { tipo: "nada" } : efectoDeArchivo(c.efecto, c.juego, mal) };
  });
}
var enOrden = (x) => Array.isArray(x) ? x.map(enOrden) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, enOrden(x[k])])) : x;
var senas = ({ nombre, texto: texto2, color, rareza, peso, dibujo, efecto }) => JSON.stringify([nombre, texto2, color, rareza, peso, dibujo ?? null, enOrden(efecto)]);
function paraEstaRom(e, datos) {
  const { tipo: _, perfecto, especies: _l, sorteo: _s, azar: _a, legendarios: _g, ...resto } = e, m = { ...resto, nivel: NIVEL_PREMIO };
  if (perfecto) m.ivs = [31, 31, 31, 31, 31, 31];
  if (m.sexo && fallaPokemon(datos, m)) delete m.sexo;
  return m;
}
function crearCartas({ db: db2, q: q2, Fallo: Fallo2, suceso: suceso2, uuid: uuid2, entero: entero2, trozos: trozos2, ultimaPartida: ultimaPartida2, leerPartida: leerPartida2, archivarPremio: archivarPremio2, estadoRutas: estadoRutas2 }) {
  const mal = (m) => {
    throw new Fallo2(400, m);
  };
  const datosDe = async (sha) => sha ? (await q2(db2.from("datos_rom").select("datos").eq("sha256", sha).maybeSingle()))?.datos ?? null : null;
  const conf = () => q2(db2.from("config").select("*").single());
  const publica = (c) => ({ id: c.id, ...c.carta });
  const abierto = async () => {
    const c = await conf();
    if (!c.abierto) throw new Fallo2(403, "El locke está cerrado por los administradores.");
    return c;
  };
  async function sumar(id, campo, n) {
    for (let i = 0; i < 20; i++) {
      const hay = (await q2(db2.from("jugadores").select(campo).eq("id", id).single()))[campo];
      if (hay + n < 0) return false;
      if ((await q2(db2.from("jugadores").update({ [campo]: Math.min(999, hay + n) }).eq("id", id).eq(campo, hay).select("id"))).length) return true;
    }
    throw new Error("No se ha podido cambiar " + campo);
  }
  async function premiarMedallas(id, medallas) {
    const j = await q2(db2.from("jugadores").select("medallas_premiadas").eq("id", id).single()), nuevas = medallas - j.medallas_premiadas;
    if (nuevas <= 0) return;
    if (!(await q2(db2.from("jugadores").update({ medallas_premiadas: medallas }).eq("id", id).eq("medallas_premiadas", j.medallas_premiadas).select("id"))).length) return;
    const cfg = await conf(), tiradas = cfg.medalla_tiradas * nuevas, intercambios = cfg.medalla_intercambios * nuevas;
    if (tiradas) await sumar(id, "tiradas", tiradas);
    if (intercambios) await sumar(id, "intercambios", intercambios);
    if (tiradas || intercambios) await suceso2(id, null, "premios_dados", { tiradas, intercambios, medallas: nuevas });
  }
  async function dar(ids, que, n, cartas2 = null) {
    if (que !== "cofres") {
      for (const id of ids) await sumar(id, que, n);
      return;
    }
    for (const t of trozos2(ids.flatMap((jugador) => Array.from({ length: n }, () => ({ jugador, ...cartas2 && { cartas: cartas2 } }))), 500)) await q2(db2.from("cofres").insert(t));
  }
  async function ganadosAhora(id) {
    const ev = await q2(db2.from("eventos").select("tipo, datos").eq("jugador", id).in("tipo", ["combate_fin", "reinicio", "sesion_inicio", ...PONEN_PARTIDA]).order("id", { ascending: false }).limit(300));
    const fin = ev.findIndex((e) => e.tipo !== "combate_fin");
    return (fin < 0 ? ev : ev.slice(0, fin)).filter((e) => e.datos.resultado === "ganado").flatMap((e) => e.datos.numeros || []);
  }
  async function premiarEntrenadores(id, a, vistos) {
    const { entrenadores_ganados: antes } = await q2(db2.from("jugadores").select("entrenadores_ganados").eq("id", id).single());
    const ya = antes ? antes.split(",").map(Number) : [], nuevos = [.../* @__PURE__ */ new Set([...ganadosEn(a), ...vistos])].filter((n) => importante(n, a.perfil) && !ya.includes(n));
    if (!nuevos.length && antes !== null) return;
    const cambio = db2.from("jugadores").update({ entrenadores_ganados: [...ya, ...nuevos].sort((x, y) => x - y).join(",") }).eq("id", id);
    if (!(await q2((antes === null ? cambio.is("entrenadores_ganados", null) : cambio.eq("entrenadores_ganados", antes)).select("id"))).length) return;
    if (antes === null) return;
    const tocan = premiosPorEntrenador((await conf()).premios_entrenadores, ya, nuevos, a.perfil);
    if (!tocan.length) return;
    const suma = {};
    for (const r2 of tocan) suma[r2.que] = (suma[r2.que] || 0) + r2.n;
    for (const k in suma) await dar([id], k, suma[k]);
    await suceso2(id, null, "premios_dados", { ...suma, por: [...new Set(tocan.map((r2) => r2.e))] });
  }
  async function cartas(j) {
    const [cof, car, rul, yo] = await Promise.all([
      q2(db2.from("cofres").select("id").eq("jugador", j.id).is("abierto", null).order("id")),
      q2(db2.from("cartas_jugador").select("*").eq("jugador", j.id).is("usada", null).order("id")),
      conf().then((c) => premiosRuleta(c.perfil)),
      q2(db2.from("jugadores").select("tiradas, intercambios").eq("id", j.id).single())
    ]);
    return { cofres: cof.map((c) => c.id), cartas: car.map(publica), ruleta: rul.map((p) => ({ id: p.id, nombre: p.nombre, color: p.color })), tiradas: yo.tiradas, intercambios: yo.intercambios };
  }
  const queSalen = (l, perfil) => l.filter((x) => !porAdaptar(x.efecto, perfil, x.juego));
  const premiosRuleta = async (perfil) => queSalen(await q2(db2.from("ruleta").select("*").eq("activa", true).order("id")), perfil);
  async function girar(j) {
    const premios = await premiosRuleta((await abierto()).perfil);
    if (!premios.length) throw new Fallo2(409, "La ruleta todavía no tiene premios. Avisa a un administrador.");
    if (!await sumar(j.id, "tiradas", -1)) throw new Fallo2(409, "No te quedan tiradas.");
    const p = girarRuleta(premios);
    let hecho = null;
    try {
      if (["premios", "vida"].includes(p.efecto.tipo)) hecho = (await aplicar(j, null, p.efecto, {}, null)).resumen;
      else if (p.efecto.tipo !== "nada") await q2(db2.from("cartas_jugador").insert({ jugador: j.id, cofre: null, carta: { nombre: p.nombre, texto: "", color: p.color, rareza: "comun", ruleta: true, efecto: p.efecto } }));
    } catch (e) {
      await sumar(j.id, "tiradas", 1);
      throw e;
    }
    await suceso2(j.id, null, "ruleta", { premio: p.nombre, ...hecho && { resumen: hecho } });
    return { sale: p.id, nada: p.efecto.tipo === "nada", hecho, ...await cartas(j) };
  }
  async function abrir_cofre(j, c) {
    const cfg = await abierto(), id = entero2(c.cofre, 1, 1e15);
    const mazo = queSalen(await q2(db2.from("cartas").select("*").eq("activa", true).order("id")), cfg.perfil).filter((x) => cfg.cofre_rarezas[x.rareza] > 0);
    if (!mazo.length) throw new Fallo2(409, "Todavía no hay cartas. Avisa a un administrador.");
    const [cofre] = await q2(db2.from("cofres").update({ abierto: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", id).eq("jugador", j.id).is("abierto", null).select("id, cartas"));
    if (!cofre) throw new Fallo2(409, "Ese cofre ya está abierto.");
    let filas;
    try {
      filas = await q2(db2.from("cartas_jugador").insert(sacarCartas(mazo, cofre.cartas ?? cfg.cofre_cartas, cfg.cofre_rarezas).map((x) => ({ jugador: j.id, cofre: id, carta: { nombre: x.nombre, texto: x.texto, color: x.color, rareza: x.rareza, efecto: x.efecto, ...x.dibujo && { dibujo: x.dibujo } } }))).select());
    } catch (e) {
      await q2(db2.from("cofres").update({ abierto: null }).eq("id", id));
      throw e;
    }
    await suceso2(j.id, null, "cofre_abierto", { cartas: filas.map((f) => f.carta.nombre) });
    return { nuevas: filas.map(publica), ...await cartas(j) };
  }
  async function opciones_carta(j, c) {
    const f = await q2(db2.from("cartas_jugador").select("*").eq("id", entero2(c.carta, 1, 1e15)).eq("jugador", j.id).is("usada", null).maybeSingle());
    if (!f) throw new Fallo2(404, "Esa carta ya no está.");
    const e = f.carta.efecto, campos = [], pide = (nombre, texto2, opciones, vacio = "No hay nada que elegir.") => campos.push({ nombre, pide: texto2, opciones, vacio });
    const pokemon = async (vale2, vacio) => pide("objetivo", "Pokémon", await susPokemon(j, vale2), vacio), VIVO = "No tienes ningún Pokémon vivo";
    if (e.tipo === "ruta" && e.mismo) pide("objetivo", "Captura fallida", (await estadoRutas2(j.id)).fallidas.map((x) => ({ valor: x.ruta, texto: `${nombreEspecie(x.especie)}, en ${x.ruta}` })), "No tienes ninguna captura de ruta fallida.");
    else if (e.tipo === "ruta") pide("objetivo", "Ruta", (await estadoRutas2(j.id)).gastadas.sort().map((r2) => ({ valor: r2, texto: r2 })), "Todavía no has gastado la captura de ninguna ruta.");
    if (e.tipo === "pokemon" && e.especies && !e.sorteo) pide("objetivo", "Pokémon", e.especies.map((n) => ({ valor: n, texto: nombreEspecie(n) })));
    if (e.tipo === "variocolor") await pokemon((m) => !m.variocolor, `${VIVO} que no sea ya variocolor.`);
    if (e.tipo === "habilidad") {
      const datos = await datosDelJugador(j, await conf()), tiene = (m) => habilidadCon(datos, m), otra = (m) => otraHabilidad(datos, m.especie, tiene(m));
      pide("objetivo", "Pokémon", await susPokemon(j, (m) => otra(m) !== null, (m) => `, ${nombreHabilidad(tiene(m))} → ${nombreHabilidad(datos.especies[m.especie].h[otra(m)])}`), `${VIVO} con otra habilidad posible.`);
    }
    if (e.tipo === "naturaleza") {
      pide("objetivo", "Pokémon", await susPokemon(j, (m) => m.naturaleza !== e.naturaleza, (m) => `, ${nombreNaturaleza(m.naturaleza)}`), `${VIVO} al que cambiársela.`);
      if (!e.azar && e.naturaleza === void 0) pide("segundo", "Naturaleza nueva", NATURALEZAS.map((texto2, valor) => ({ valor, texto: texto2 })));
    }
    if (e.tipo === "revivir") pide("objetivo", "Pokémon", (await revivibles(j)).map((m) => ({ valor: m.clave, texto: ponerNombre(m) })), "No tienes ningún Pokémon muerto en tu partida guardada.");
    if (e.tipo === "objetos" && e.modo === "elige") pide("objetivo", "Objeto", (await queElegir(j, e)).map((o) => ({ valor: o.n, texto: enTexto([o])[0] })), "Ya tienes todos los que puedes elegir.");
    if (e.reparto || e.tipo === "dar_vida" || e.jugador) {
      const otros = (await q2(db2.from("jugadores").select("id, nick").eq("activo", true).order("nick"))).filter((x) => x.id !== j.id).map((x) => ({ valor: x.id, texto: x.nick }));
      pide("jugador", e.reparto === "elige" ? "Para quién" : "Jugador", e.reparto === "elige" ? [{ valor: j.id, texto: "Para mí" }, ...otros] : otros, "No hay otros jugadores.");
    }
    return { campos };
  }
  const opciones_intercambio = async (j) => ({ campos: [{ nombre: "objetivo", pide: "Pokémon que das", vacio: "No tienes ningún Pokémon vivo que dar.", opciones: await susPokemon(j, () => true) }] });
  const ponerNombre = (m) => nombreEspecie(m.especie) + (m.nivel ? ` Nv. ${m.nivel}` : " (en el PC)") + (m.lugar ? `, de ${nombreLugar(m.lugar, m.gen)}` : "");
  const suPartida = async (j) => {
    const p = await ultimaPartida2(j.id);
    if (!p) throw new Fallo2(409, "Antes tienes que guardar la partida dentro del juego.");
    const cfg = await conf();
    return { ...await leerPartida2(p, cfg.perfil), perfil: cfg.perfil };
  };
  async function susPokemon(j, vale2, mas = () => "") {
    const { a } = await suPartida(j), muertos = await susMuertos(j.id);
    return [...a.equipo, ...a.cajas].filter((m) => sirve(m, muertos) && vale2(m)).map((m) => ({ valor: m.clave, especie: m.especie, texto: ponerNombre(m) + mas(m) }));
  }
  async function revivibles(j) {
    const { a } = await suPartida(j), muertos = await susMuertos(j.id);
    return [...a.equipo, ...a.cajas].filter((m) => !m.esHuevo && muertos.has(m.clave));
  }
  async function queElegir(j, e) {
    const { a, sav, perfil } = await suPartida(j), p = abrirPartida(sav, perfil);
    return expandir(e.objetos, perfil, a.medallas).filter((o) => !(o.n >= 328 && o.n <= 419 || o.n >= 618 && o.n <= 620) || !p.tiene(o.n));
  }
  const susMuertos = async (id) => new Set((await q2(db2.from("muertes").select("clave").eq("jugador", id).eq("anulada", false))).map((m) => m.clave));
  const sirve = (m, muertos) => !m.esHuevo && !muertos.has(m.clave) && m.ps !== 0;
  async function juegoCerrado(id) {
    await q2(db2.rpc("cerrar_caducadas"));
    if ((await q2(db2.from("sesiones").select("id").eq("jugador", id).is("fin", null).limit(1))).length) throw new Fallo2(409, "Tienes el juego abierto en otra pestaña o equipo. Ciérralo antes.");
  }
  const datosDelJugador = async (j, cfg) => {
    const ran = await q2(db2.from("randomizados").select("sha256").eq("jugador", j.id).maybeSingle()), datos = await datosDe(ran ? ran.sha256 : cfg.rom_sha256);
    if (datos?.v !== VERSION) throw new Fallo2(409, FALTAN_DATOS);
    return datos;
  };
  async function intercambiar(j, c) {
    const cfg = await abierto();
    await juegoCerrado(j.id);
    const previa = await ultimaPartida2(j.id);
    if (!previa) throw new Fallo2(409, "Antes tienes que guardar la partida dentro del juego.");
    const { sav, a } = await leerPartida2(previa, cfg.perfil), datos = await datosDelJugador(j, cfg), da = [...a.equipo, ...a.cajas].find((x) => x.clave === c.objetivo);
    if (!da || !sirve(da, await susMuertos(j.id))) mal("Elige un Pokémon de tu partida que siga vivo");
    if (!await sumar(j.id, "intercambios", -1)) throw new Fallo2(409, "No te quedan intercambios.");
    let r2;
    const especie = especieAlAzar(datos, da.especie, cfg.wonder_legendarios);
    try {
      const p = abrirPartida(sav, cfg.perfil);
      r2 = p.cambiar(datos, c.objetivo, { especie }, a.lugar || 0);
      await archivarPremio2(j, previa, p.cerrar(), cfg.perfil, { regalo: r2.clave, origen: "wondertrade" });
    } catch (e) {
      await sumar(j.id, "intercambios", 1);
      if (e instanceof NoSePuede) throw new Fallo2(409, e.message);
      throw e;
    }
    const datosSuceso = { especie, pokemon: nombreEspecie(especie), nivel: r2.nivel, naturaleza: nombreNaturaleza(r2.naturaleza), habilidad: nombreHabilidad(r2.habilidad), clave: r2.clave, da: nombreEspecie(da.especie), clave_da: da.clave };
    await suceso2(j.id, null, "wondertrade", datosSuceso);
    return { recibe: { ...datosSuceso, especie_da: da.especie, equipo: a.equipo.includes(da) }, ...await cartas(j) };
  }
  async function usar_carta(j, c) {
    const cfg = await abierto(), id = entero2(c.carta, 1, 1e15);
    await juegoCerrado(j.id);
    const [f] = await q2(db2.from("cartas_jugador").update({ usada: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", id).eq("jugador", j.id).is("usada", null).select());
    if (!f) throw new Fallo2(409, "Esa carta ya se ha usado.");
    try {
      let e = f.carta.efecto;
      const azar = await echarASuertes(j, cfg, e);
      if (azar) {
        e = azar;
        await q2(db2.from("cartas_jugador").update({ carta: { ...f.carta, texto: "", efecto: e } }).eq("id", id));
      }
      const r2 = await aplicar(j, cfg, e, c, f.carta);
      await suceso2(j.id, null, "carta_usada", { nombre: f.carta.nombre, ...r2 });
      return { hecho: r2.resumen, ...await cartas(j) };
    } catch (e) {
      await q2(db2.from("cartas_jugador").update({ usada: null }).eq("id", id));
      if (e instanceof NoSePuede) throw new Fallo2(409, e.message);
      throw e;
    }
  }
  async function echarASuertes(j, cfg, e) {
    const una = (l) => l[Math.floor(alAzar2() * l.length)];
    if (e.tipo === "sorteo") {
      const x = una(e.efectos);
      return await echarASuertes(j, cfg, x) || x;
    }
    if (e.tipo === "pokemon" && e.sorteo) {
      const { especies, sorteo: _, ...x } = e;
      return { ...x, especie: una(especies) };
    }
    if (e.tipo === "pokemon" && e.azar) {
      const { azar: _, legendarios, ...x } = e;
      return { ...x, especie: especieAlAzar(await datosDelJugador(j, cfg), 0, legendarios) };
    }
    if (e.tipo === "objetos" && e.modo === "azar") {
      const { a } = await suPartida(j), { modo: _, ...x } = e;
      return { ...x, objetos: [una(expandir(e.objetos, cfg.perfil, a.medallas))] };
    }
    return null;
  }
  async function sumarVidas(id, cuantas) {
    const { vidas } = await q2(db2.from("jugadores").select("vidas").eq("id", id).single()), n = (await susMuertos(id)).size;
    const ahora = cuantas > 0 ? Math.min(999, Math.max(vidas, n) + cuantas) : Math.min(vidas, Math.max(n, vidas + cuantas));
    await q2(db2.from("jugadores").update({ vidas: ahora }).eq("id", id));
    return { antes: vidas, ahora };
  }
  const otroJugador = async (j, id) => (typeof id === "string" && id !== j.id ? await q2(db2.from("jugadores").select("id, nick").eq("id", uuid2(id)).eq("activo", true).maybeSingle()) : null) || mal("Elige a otro jugador");
  const VIDAS = (n) => n === 1 ? "una vida" : `${n} vidas`;
  async function aplicar(j, cfg, e, c, carta) {
    const objetivo = c.objetivo;
    if (e.tipo === "nada") return { resumen: "No te llevas nada." };
    if (e.tipo === "vida") {
      await sumarVidas(j.id, e.cantidad);
      return { resumen: e.cantidad > 0 ? `Recuperas ${VIDAS(e.cantidad)}.` : `Pierdes ${VIDAS(-e.cantidad)}.` };
    }
    if (e.tipo === "premios") {
      await dar([j.id], e.que, e.n, e.cartas);
      return { resumen: `Recibes ${e.n} ${NOMBRES[e.que][e.n === 1 ? 0 : 1]}.` };
    }
    if (e.tipo === "dar_vida") {
      const otro = await otroJugador(j, c.jugador), quedan = j.vidas - (await susMuertos(j.id)).size;
      if (quedan < 2) throw new Fallo2(409, "Te quedarías sin vidas.");
      await sumarVidas(j.id, -1);
      const v = await sumarVidas(otro.id, 1);
      await suceso2(otro.id, null, "vidas_cambiadas", { ...v, de: j.nick });
      return { resumen: `Das una vida a ${otro.nick}.` };
    }
    if (e.tipo === "manual") {
      const otro = e.jugador ? await otroJugador(j, c.jugador) : null;
      return { resumen: `${otro ? `Con ${otro.nick}. ` : ""}La administración se encarga: ya tiene el aviso.`, manual: true };
    }
    if (e.reparto) {
      const { reparto, ...solo } = e, otro = reparto === "elige" && c.jugador === j.id ? null : await otroJugador(j, c.jugador);
      const pasar = async () => {
        await q2(db2.from("cartas_jugador").insert({ jugador: otro.id, cofre: null, carta: { ...carta, ruleta: void 0, efecto: solo } }));
        await suceso2(otro.id, null, "premios_dados", { carta: carta.nombre, de: j.nick });
      };
      if (reparto === "elige" && otro) {
        await pasar();
        return { resumen: `Se la das a ${otro.nick}.` };
      }
      const r2 = await aplicar(j, cfg, solo, c, carta);
      if (!otro) return r2;
      await pasar();
      return { ...r2, resumen: `${r2.resumen} ${otro.nick} recibe otra igual.` };
    }
    if (e.tipo === "ruta" && e.mismo) {
      const x = (await estadoRutas2(j.id)).fallidas.find((y) => y.ruta === objetivo) || mal("Elige una de tus capturas de ruta fallidas"), pokemon = nombreEspecie(x.especie);
      return { resumen: `Puedes volver a capturar a ${pokemon} en ${objetivo}. Solo a ${pokemon}: los demás que salgan allí no cuentan.`, ruta_repite: objetivo, especie: x.especie, pokemon };
    }
    if (e.tipo === "ruta") {
      if (typeof objetivo !== "string" || !(await estadoRutas2(j.id)).gastadas.includes(objetivo)) mal("Elige una de las rutas donde ya has gastado la captura");
      return { resumen: `Puedes volver a capturar en ${objetivo}.`, ruta_libre: objetivo };
    }
    if (e.tipo === "revivir") return revivir(j, cfg, e, objetivo);
    const previa = await ultimaPartida2(j.id);
    if (!previa) throw new Fallo2(409, "Antes tienes que guardar la partida dentro del juego.");
    const { sav, a } = await leerPartida2(previa, cfg.perfil), p = abrirPartida(sav, cfg.perfil), extra = {};
    let resumen = "", claves = null;
    const datos = e.tipo === "objetos" ? null : await datosDelJugador(j, cfg);
    if (e.tipo === "objetos") {
      const l0 = e.modo === "elige" ? (await queElegir(j, e)).filter((o) => o.n === Number(objetivo)) : expandir(e.objetos, cfg.perfil, a.medallas);
      if (e.modo === "elige" && !l0.length) mal("Elige uno de los objetos de la carta");
      const enLista = (n) => !e.modo && !e.objetos.some((o) => o.n === n);
      for (const o of l0) p.objeto(o.n, o.c, enLista(o.n));
      if (e.dinero) p.dinero(e.dinero);
      const l = [...enTexto(e.objetos.some((o) => o.l && o.l !== "pocion") && !e.modo ? e.objetos : l0), ...e.dinero ? [e.dinero + " ₽"] : []];
      resumen = `Recibes ${l.join(", ")}.`;
    } else if (e.tipo === "pokemon") {
      const especie = e.especies ? e.especies.find((n) => n === Number(objetivo)) : e.especie;
      if (!especie) mal("Elige uno de los Pokémon de la carta");
      const r2 = p.pokemon(datos, paraEstaRom({ ...e, especie }, datos), a.lugar || 0);
      Object.assign(extra, { especie, pokemon: nombreEspecie(especie), nivel: NIVEL_PREMIO, clave: r2.clave, ...e.variocolor && { variocolor: true } });
      resumen = `${nombreEspecie(especie)} te espera en la caja ${r2.caja} del PC.`;
      claves = { regalo: r2.clave, origen: "premio" };
    } else {
      const m = [...a.equipo, ...a.cajas].find((x) => x.clave === objetivo), quien2 = m && nombreEspecie(m.especie);
      let r2, cambio;
      if (!m || e.tipo === "variocolor" && m.variocolor || !sirve(m, await susMuertos(j.id))) mal(`Elige un Pokémon de tu partida que siga vivo${e.tipo === "variocolor" ? " y no sea ya variocolor" : ""}`);
      if (e.tipo === "variocolor") {
        r2 = p.variocolor(datos, objetivo);
        cambio = { variocolor: true };
        resumen = `Tu ${quien2} ahora es variocolor.`;
      } else if (e.tipo === "habilidad") {
        r2 = p.habilidad(datos, objetivo);
        cambio = { habilidad: nombreHabilidad(r2.habilidad) };
        resumen = `Tu ${quien2} cambia ${nombreHabilidad(habilidadCon(datos, m))} por ${cambio.habilidad}.`;
      } else {
        const nat = e.azar ? Math.floor(alAzar2() * 25) : e.naturaleza ?? entero2(c.segundo, 0, 24);
        r2 = p.naturaleza(datos, objetivo, nat);
        cambio = { naturaleza: nombreNaturaleza(nat) };
        resumen = `Tu ${quien2} ahora tiene naturaleza ${cambio.naturaleza}.`;
      }
      Object.assign(extra, { especie: m.especie, pokemon: quien2, clave: r2.clave, antes: objetivo });
      claves = { antes: objetivo, ahora: r2.clave, cambio };
    }
    await archivarPremio2(j, previa, p.cerrar(), cfg.perfil, claves);
    return { resumen, ...extra };
  }
  async function revivir(j, cfg, e, objetivo) {
    const previa = await ultimaPartida2(j.id), m = (await revivibles(j)).find((x) => x.clave === objetivo);
    if (!m) mal("Elige uno de tus Pokémon muertos");
    const { sav } = await leerPartida2(previa, cfg.perfil), p = abrirPartida(sav, cfg.perfil);
    p.curar(objetivo);
    const [fila] = await q2(db2.from("muertes").delete().eq("jugador", j.id).eq("clave", objetivo).select());
    try {
      await archivarPremio2(j, previa, p.cerrar(), cfg.perfil, null);
    } catch (x) {
      if (fila) {
        const { id: _, ...f } = fila;
        await q2(db2.from("muertes").insert(f));
      }
      throw x;
    }
    if (!e.vida) await q2(db2.from("jugadores").update({ vidas: Math.max(0, j.vidas - 1) }).eq("id", j.id));
    return { resumen: `${nombreEspecie(m.especie)} vuelve a la vida${e.vida ? " y recuperas la vida que perdiste" : ""}.`, especie: m.especie, pokemon: nombreEspecie(m.especie), clave: m.clave };
  }
  async function objetosIniciales(j, cfg, previa) {
    const l = (cfg.objetos_iniciales || []).filter((o) => o.l || bolsilloDe(cfg.perfil, o.n) !== null);
    if (!l.length) return null;
    if (!previa) return { esperan: enTexto(l) };
    const marcar = (si) => q2(db2.from("jugadores").update({ iniciales_dados: si }).eq("id", j.id).eq("iniciales_dados", !si).select("id"));
    if (!(await marcar(true)).length) return null;
    try {
      const { sav } = await leerPartida2(previa, cfg.perfil), p = abrirPartida(sav, cfg.perfil);
      for (const o of expandir(l, cfg.perfil)) p.objeto(o.n, o.c, true);
      await archivarPremio2(j, previa, p.cerrar(), cfg.perfil, null);
    } catch (e) {
      console.error(e);
      await marcar(false);
      return null;
    }
    await suceso2(j.id, null, "objetos_iniciales", { objetos: enTexto(l) });
    return { dados: enTexto(l) };
  }
  async function dibujos(_j, c) {
    const ids = (Array.isArray(c.ids) ? c.ids : []).filter((x) => /^[0-9a-f]{64}$/.test(x)).slice(0, 20);
    return { dibujos: ids.length ? await q2(db2.from("dibujos").select("id, datos").in("id", ids)) : [] };
  }
  async function guardarDibujo(datos) {
    const id = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(datos)))].map((x) => x.toString(16).padStart(2, "0")).join("");
    await q2(db2.from("dibujos").upsert({ id, datos, creado: (/* @__PURE__ */ new Date()).toISOString() }, { onConflict: "id", ignoreDuplicates: true }));
    return id;
  }
  async function limpiarDibujos() {
    try {
      const usados = new Set((await q2(db2.from("cartas").select("dibujo"))).map((x) => x.dibujo));
      for (const { id } of await q2(db2.from("dibujos").select("id").lt("creado", new Date(Date.now() - 36e5).toISOString()))) if (!usados.has(id) && !(await q2(db2.from("cartas_jugador").select("id").is("usada", null).eq("carta->>dibujo", id).limit(1))).length) await q2(db2.from("dibujos").delete().eq("id", id));
    } catch (e) {
      console.error(e);
    }
  }
  const ADMIN2 = {
    async admin_carta(c) {
      const cfg = await conf(), carta = limpiarCarta(c, mal);
      if (!cfg.perfil) mal("Antes hay que elegir la ROM del locke");
      const x = { ...carta, juego: cfg.perfil, efecto: limpiarEfecto(c.efecto, cfg.perfil, await datosDe(cfg.rom_sha256), mal) };
      const id = c.id && entero2(c.id, 1, 1e15);
      if (c.imagen !== void 0) x.dibujo = c.imagen === null ? null : await guardarDibujo(limpiarImagen(c.imagen, ["webp", "jpeg", "png"], 2e5, mal));
      if (id) await q2(db2.from("cartas").update(x).eq("id", id));
      else await q2(db2.from("cartas").insert(x));
      await limpiarDibujos();
      return { ok: true };
    },
    async admin_ruleta(c) {
      const cfg = await conf(), premio = limpiarPremio(c, mal);
      if (!cfg.perfil) mal("Antes hay que elegir la ROM del locke");
      const x = { ...premio, juego: cfg.perfil, efecto: c.efecto?.tipo === "nada" ? { tipo: "nada" } : limpiarEfecto(c.efecto, cfg.perfil, await datosDe(cfg.rom_sha256), mal) };
      if (c.id) await q2(db2.from("ruleta").update(x).eq("id", entero2(c.id, 1, 1e15)));
      else await q2(db2.from("ruleta").insert(x));
      return { ok: true };
    },
    async admin_borrar_ruleta(c) {
      await q2(db2.from("ruleta").delete().eq("id", entero2(c.id, 1, 1e15)));
      return { ok: true };
    },
    async admin_borrar_carta(c) {
      await q2(db2.from("cartas").delete().eq("id", entero2(c.id, 1, 1e15)));
      await limpiarDibujos();
      return { ok: true };
    },
    /** Las imágenes de un archivo, en tandas, antes que sus cartas. */
    async admin_importar_dibujos(c) {
      const l = Array.isArray(c.imagenes) ? c.imagenes.slice(0, 10) : [];
      for (const x of l) await guardarDibujo(limpiarImagen(x, ["webp", "jpeg", "png"], 2e5, mal));
      return { ok: true };
    },
    async admin_dar(c) {
      const n = entero2(c.cantidad, 1, 20), que = c.que;
      if (!REGALOS.includes(que)) mal("Elige qué dar");
      const ids = [...new Set((Array.isArray(c.jugadores) ? c.jugadores : []).map(uuid2))];
      if (!ids.length) mal("Elige a algún jugador");
      const hay = await q2(db2.from("jugadores").select("id").in("id", ids));
      if (hay.length !== ids.length) mal("Alguno de esos jugadores ya no existe");
      await dar(hay.map((j) => j.id), que, n);
      await q2(db2.from("eventos").insert(hay.map((j) => ({ jugador: j.id, tipo: que === "cofres" ? "cofres_dados" : "premios_dados", datos: que === "cofres" ? { cantidad: n } : { [que]: n } }))));
      return { ok: true };
    },
    /** Los datos que el navegador del administrador ha leído de una ROM en uso: la del locke o la randomizada de un jugador. */
    async admin_datos_rom(c) {
      const d = c.datos, sha2563 = String(c.sha256);
      if (!/^[0-9a-f]{64}$/.test(sha2563)) mal("Huella no válida");
      const cfg = await conf(), A2 = PERFILES[cfg.perfil]?.ampliado, existe = (i) => !A2 || esEspecie(i, 5, A2);
      if (d?.v !== VERSION || ![3, 4, 5].includes(d.gen) || !Array.isArray(d.pp) || !Array.isArray(d.especies) || d.especies.length < 380 || d.especies.length > (A2 ? A2.especies[1] + 1 : 700) || d.especies.some((e, i) => i && existe(i) && !(e && Array.isArray(e.h) && Array.isArray(e.n) && Array.isArray(e.b) && Array.isArray(e.q))) || JSON.stringify(d).length > 1e6) mal("Datos de la ROM no válidos");
      const usa = cfg.rom_sha256 === sha2563 || (await q2(db2.from("randomizados").select("jugador").eq("sha256", sha2563).limit(1))).length;
      if (!usa) mal("Esa ROM no la usa nadie en este locke");
      await q2(db2.from("datos_rom").delete().eq("sha256", sha2563));
      await q2(db2.from("datos_rom").insert({ sha256: sha2563, datos: d }));
      const enUso = [cfg.rom_sha256, ...(await q2(db2.from("randomizados").select("sha256"))).map((r2) => r2.sha256)];
      const sobran = (await q2(db2.from("datos_rom").select("sha256"))).map((r2) => r2.sha256).filter((s) => !enUso.includes(s));
      if (sobran.length) await q2(db2.from("datos_rom").delete().in("sha256", sobran));
      return { ok: true };
    }
  };
  async function importar(que, l, sustituir) {
    const hay = await q2(db2.from(que).select("*").order("id"));
    if (que === "cartas") {
      const ids = /* @__PURE__ */ new Set();
      for (const t of trozos2([...new Set(l.map((x) => x.dibujo).filter(Boolean))], 50)) for (const d of await q2(db2.from("dibujos").select("id").in("id", t))) ids.add(d.id);
      for (const x of l) if (!ids.has(x.dibujo)) x.dibujo = null;
    }
    const ya = new Set(sustituir ? [] : hay.map(senas)), nuevas = l.filter((x) => !ya.has(senas(x)));
    if (nuevas.length) await q2(db2.from(que).insert(nuevas));
    if (sustituir) for (const t of trozos2(hay.map((x) => x.id), 100)) await q2(db2.from(que).delete().in("id", t));
    if (que === "cartas") await limpiarDibujos();
    return nuevas.length;
  }
  return { importar, ADMIN: ADMIN2, JUGADOR: { cartas, dibujos, abrir_cofre, opciones_carta, usar_carta, girar, opciones_intercambio, intercambiar }, premiarMedallas, ganadosAhora, premiarEntrenadores, objetosIniciales };
}

// docs/js/nucleo/diferencias.js
var LISTA_ATAQUES = [...Object.entries(ATAQUES), ...Object.entries(ATAQUES_BOUNDLESS)].map(([n, t]) => ({ n: +n, t })).filter((o) => o.n && o.t);
var nombreAtaque = (n) => ATAQUES[n] || ATAQUES_BOUNDLESS[n] || `Ataque n.º ${n}`;
var igual = (a, b) => String(a) === String(b);
var quien = (m) => (m.huevo ? "Huevo de " : "") + nombreEspecie(m.especie) + (m.mote ? ` «${m.mote}»` : "");
var ataques = (m) => m.ataques.filter(Boolean).map(nombreAtaque).join(", ");
function emparejar(antes, ahora) {
  const hay = new Set(ahora.map((m) => m.clave)), habia = new Set(antes.map((m) => m.clave)), nuevos = ahora.filter((m) => !habia.has(m.clave)), r2 = [];
  for (const m of antes.filter((x) => !hay.has(x.clave))) {
    const l = nuevos.filter((x2) => x2.id === m.id && x2.lugar === m.lugar && x2.nivelCaptura === m.nivelCaptura && x2.especie === m.especie), x = l.find((y) => y.caja === m.caja && y.hueco === m.hueco) || (l.length === 1 ? l[0] : null);
    if (x) {
      r2.push([m.clave, x.clave]);
      nuevos.splice(nuevos.indexOf(x), 1);
    }
  }
  return r2;
}
function diferencias(antes, ahora, claves = []) {
  const r2 = [], de = new Map(claves.map(([a2, b2]) => [b2, a2])), previos = new Map(antes.lista.map((m) => [m.clave, m])), vistos = /* @__PURE__ */ new Set();
  for (const m of ahora.lista) {
    const k = previos.has(m.clave) ? m.clave : de.get(m.clave), p = previos.get(k);
    if (!p) {
      r2.push(`Añadido: ${quien(m)}${m.nivel ? `, nivel ${m.nivel}` : ""}`);
      continue;
    }
    vistos.add(k);
    const c = [], pon = (que, x, y) => {
      if (!igual(x, y)) c.push(`${que} ${x} → ${y}`);
    };
    if (p.especie !== m.especie) c.push(`ahora es ${nombreEspecie(m.especie)}`);
    if (p.nivel !== null && m.nivel !== null) pon("nivel", p.nivel, m.nivel);
    if (p.exp !== m.exp && (p.nivel === m.nivel || p.nivel === null || m.nivel === null)) c.push("experiencia cambiada");
    if (!igual(p.ataques, m.ataques)) c.push("ataques: " + ataques(m));
    pon("naturaleza", nombreNaturaleza(p.naturaleza), nombreNaturaleza(m.naturaleza));
    pon("habilidad", nombreHabilidad(p.habilidad), nombreHabilidad(m.habilidad));
    if (p.objeto !== m.objeto) c.push(m.objeto ? `lleva ${nombreObjeto(m.objeto)}` : `ya no lleva ${nombreObjeto(p.objeto)}`);
    pon("IV", p.ivs.join("/"), m.ivs.join("/"));
    pon("EV", p.evs.join("/"), m.evs.join("/"));
    if (p.variocolor !== m.variocolor) c.push(m.variocolor ? "ahora es variocolor" : "ya no es variocolor");
    if (p.mote !== m.mote) c.push(m.mote ? `mote «${m.mote}»` : "sin mote");
    if (p.huevo && !m.huevo) c.push("ha salido del huevo");
    if (m.psMax && p.psMax && (m.ps === m.psMax && p.ps < p.psMax || p.estado && !m.estado)) c.push("curado");
    if (c.length) r2.push(`${quien(p)}: ${c.join(", ")}`);
  }
  for (const m of antes.lista) if (!vistos.has(m.clave)) r2.push(`Quitado: ${quien(m)}${m.nivel ? `, nivel ${m.nivel}` : ""}`);
  const cuenta = (l) => l.reduce((t, o) => t.set(o.n, (t.get(o.n) || 0) + o.c), /* @__PURE__ */ new Map()), a = cuenta(antes.bolsa), b = cuenta(ahora.bolsa);
  for (const n of /* @__PURE__ */ new Set([...a.keys(), ...b.keys()])) if ((a.get(n) || 0) !== (b.get(n) || 0)) r2.push(`${nombreObjeto(n)}: ${a.get(n) || 0} → ${b.get(n) || 0}`);
  if (antes.dinero !== ahora.dinero) r2.push(`Dinero: ${antes.dinero} → ${ahora.dinero}`);
  return r2;
}

// docs/js/nucleo/configuracion.js
var DE_COFRE = ["cofre_cartas", "cofre_rarezas"];
var DE_PREMIOS = ["medalla_tiradas", "medalla_intercambios", "wonder_legendarios", "premios_entrenadores"];
var DE_AJUSTES = ["vidas_iniciales", "muertes_desde", "muertes_hasta_liga", "turbo", "ver_pokemon", "bloquear_sin_vidas", "objetos_iniciales"];

// docs/js/nucleo/muertes.js
var reglasMuertes = (cfg) => ({ desde: cfg.muertes_desde ?? 1, hastaLiga: cfg.muertes_hasta_liga !== false });
function noCuenta({ medallas, liga }, reglas) {
  if (!reglas) return null;
  return liga && reglas.hastaLiga ? "liga" : medallas < reglas.desde ? "inicio" : null;
}

// servidor/fuente/locke.ts
var secretas = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
var SECRETA = secretas.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
var db = createClient(
  Deno.env.get("SUPABASE_URL"),
  SECRETA,
  { auth: { persistSession: false, autoRefreshToken: false } }
);
var MAX_PARTIDAS = 3;
var MAX_PARCHE = 17e6;
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
var Fallo = class extends Error {
  constructor(estado, m, codigo = "") {
    super(m);
    this.estado = estado;
    this.codigo = codigo;
  }
};
var responder = (d, estado = 200) => new Response(JSON.stringify(d), { status: estado, headers: { ...CORS, "Content-Type": "application/json" } });
async function q(p) {
  const { data, error } = await p;
  if (error) throw new Error(error.message || String(error));
  return data;
}
async function descomprimir(gz, max = 1048576) {
  const l = new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
  const trozos2 = [];
  let n = 0;
  for (; ; ) {
    const { done, value } = await l.read();
    if (done) break;
    n += value.length;
    if (n > max) {
      await l.cancel();
      throw new Fallo(413, "La partida es demasiado grande");
    }
    trozos2.push(value);
  }
  const b = new Uint8Array(n);
  let o = 0;
  for (const t of trozos2) {
    b.set(t, o);
    o += t.length;
  }
  return b;
}
var trozos = (l, n = 100) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));
var sha2562 = async (b) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map((x) => x.toString(16).padStart(2, "0")).join("");
var entero = (v, min, max) => {
  const n = Number(v);
  if (v === "" || v === null || !Number.isInteger(n) || n < min || n > max) throw new Fallo(400, `El valor debe ser un número entre ${min} y ${max}`);
  return n;
};
var uuid = (v) => {
  if (typeof v !== "string" || !/^[0-9a-f-]{36}$/i.test(v)) throw new Fallo(400, "Identificador no válido");
  return v;
};
var suceso = (jugador, sesion, tipo, datos = {}) => q(db.from("eventos").insert({ jugador, sesion, tipo, datos }));
async function vidasDe(j) {
  const m = await q(db.from("muertes").select("clave").eq("jugador", j.id).eq("anulada", false));
  return { vidas_max: j.vidas, muertes: m.length, vidas: Math.max(j.vidas - m.length, 0) };
}
async function sesionViva(jug, c) {
  const s = await q(db.from("sesiones").select("*").eq("id", uuid(c.sesion)).eq("jugador", jug.id).maybeSingle());
  if (!s) throw new Fallo(409, "Esta sesión ya no existe", "sesion");
  if (s.fin) {
    if (s.motivo !== "sin_senal") throw new Fallo(409, "El juego se ha abierto en otro sitio o la sesión se ha cerrado. Vuelve a entrar.", "sesion");
    const otra = await q(db.from("sesiones").select("id").eq("jugador", jug.id).gt("inicio", s.inicio).limit(1));
    if (otra.length) throw new Fallo(409, "El juego se ha abierto en otro sitio. Vuelve a entrar.", "sesion");
    await q(db.from("sesiones").update({ fin: null, motivo: null }).eq("id", s.id));
    await suceso(jug.id, s.id, "sesion_reanudada", { sin_senal_desde: s.latido });
  }
  await q(db.from("sesiones").update({ latido: (/* @__PURE__ */ new Date()).toISOString(), ...c.tiempo !== void 0 && { tiempo: num2(c.tiempo, 4e6) } }).eq("id", s.id));
  return s;
}
async function ultimaPartida(jugador) {
  return (await q(db.from("partidas").select("*").eq("jugador", jugador).order("orden", { ascending: false }).limit(1)))[0] || null;
}
async function bajar(archivo) {
  const { data, error } = await db.storage.from("partidas").download(archivo);
  if (error || !data) throw new Error("No se ha podido leer la partida guardada: " + (error?.message || ""));
  return new Uint8Array(await data.arrayBuffer());
}
var AVANCE = ["inicial", "salvaje", "captura", "muerte", "combate", "medalla", "objeto"];
var MARGEN = 120;
async function avisarSinGuardar(jug, previa) {
  const s = (await q(db.from("sesiones").select("*").eq("jugador", jug.id).order("inicio", { ascending: false }).limit(1)))[0];
  if (!s) return;
  const base = (await q(db.from("eventos").select("id, momento").eq("jugador", jug.id).in("tipo", PONEN_PARTIDA).order("id", { ascending: false }).limit(1)))[0];
  if (base && Date.parse(s.latido) <= Date.parse(base.momento)) return;
  const reinicio = (await q(db.from("eventos").select("id").eq("sesion", s.id).eq("tipo", "reinicio").order("id", { ascending: false }).limit(1)))[0];
  const ev = await q(db.from("eventos").select("tipo").eq("sesion", s.id).in("tipo", AVANCE).gt("id", Math.max(base?.id ?? 0, reinicio?.id ?? 0)));
  const tiempo = s.tiempo == null ? 0 : Math.max(0, s.tiempo - (previa?.tiempo ?? 0));
  if (!ev.length && tiempo < MARGEN) return;
  const hubo = {};
  for (const e of ev) hubo[e.tipo] = (hubo[e.tipo] || 0) + 1;
  await suceso(jug.id, s.id, "sin_guardar", { tiempo, hubo, motivo: s.motivo || "reemplazada" });
}
async function estadoRutas(jugador) {
  const desde = (await q(db.from("eventos").select("id").eq("jugador", jugador).eq("tipo", "jugador_reiniciado").order("id", { ascending: false }).limit(1)))[0]?.id ?? 0;
  const [gasta, abre] = await Promise.all([
    q(db.from("eventos").select("id, tipo, ruta:datos->>ruta, clave:datos->>clave, especie:datos->>especie").eq("jugador", jugador).in("tipo", ["salvaje", "captura"]).eq("datos->>primero", "true").gt("id", desde)),
    q(db.from("eventos").select("id, ruta:datos->>ruta_libre, repite:datos->>ruta_repite, especie:datos->>especie").eq("jugador", jugador).eq("tipo", "carta_usada").gt("id", desde))
  ]);
  const libre = /* @__PURE__ */ new Map();
  for (const e of abre) if (e.ruta) libre.set(e.ruta, Math.max(libre.get(e.ruta) ?? 0, e.id));
  const ultima = /* @__PURE__ */ new Map();
  for (const e of gasta) if (e.id > (libre.get(e.ruta) ?? 0) && e.id > (ultima.get(e.ruta)?.id ?? 0)) ultima.set(e.ruta, e);
  const segundas = abre.filter((e) => e.repite && !gasta.some((g) => g.ruta === e.repite && g.id > e.id)).map((e) => ({ ruta: e.repite, especie: Number(e.especie) }));
  const l = [...ultima.values()].filter((e) => e.tipo === "salvaje" && !segundas.some((s) => s.ruta === e.ruta)), claves = l.map((e) => e.clave), tiene = /* @__PURE__ */ new Set();
  if (l.length) for (const x of (await Promise.all([q(db.from("eventos").select("clave:datos->>clave").eq("jugador", jugador).eq("tipo", "captura").in("datos->>clave", claves)), q(db.from("capturas").select("clave").eq("jugador", jugador).in("clave", claves))])).flat()) tiene.add(x.clave);
  return { gastadas: [...ultima.keys()], fallidas: l.filter((e) => !tiene.has(e.clave)).map((e) => ({ ruta: e.ruta, especie: Number(e.especie) })), segundas };
}
async function iniciar(jug, c) {
  if (typeof c.publica !== "string" || c.publica.length !== 88) throw new Fallo(400, "La página está anticuada. Recárgala para jugar.");
  await q(db.rpc("cerrar_caducadas"));
  const cfg = await q(db.from("config").select("*").single());
  if (!cfg.abierto) throw new Fallo(403, "El locke está cerrado por los administradores.");
  if (!cfg.rom_sha256 || !cfg.perfil) throw new Fallo(403, "Los administradores todavía no han elegido la ROM del locke.");
  if (c.rom !== cfg.rom_sha256) throw new Fallo(403, `Esa ROM no es la del locke${cfg.rom_nombre ? ` (se juega con «${cfg.rom_nombre}»)` : ""}.`, "rom");
  const ran = await q(db.from("randomizados").select("*").eq("jugador", jug.id).maybeSingle());
  if (ran && !ran.archivo) throw new Fallo(403, "Falta cargar tu ROM randomizada. Avisa a un administrador.");
  if (ran && ran.base !== cfg.rom_sha256) throw new Fallo(403, "Tu ROM randomizada se hizo con otra ROM del locke. Avisa a un administrador.");
  const v = await vidasDe(jug);
  if (cfg.bloquear_sin_vidas && v.vidas <= 0) throw new Fallo(403, "Te has quedado sin vidas.");
  let previa = await ultimaPartida(jug.id);
  let gz = previa ? await bajar(previa.archivo) : null;
  let url = "";
  if (ran) {
    const { data, error } = await db.storage.from("partidas").createSignedUrl(ran.archivo, 600);
    if (error) throw new Error("No se ha podido leer el randomizado: " + error.message);
    url = data.signedUrl;
  }
  await avisarSinGuardar(jug, previa);
  const ahora = (/* @__PURE__ */ new Date()).toISOString();
  const abiertas = await q(db.from("sesiones").update({ fin: ahora, motivo: "reemplazada" }).eq("jugador", jug.id).is("fin", null).select("id, inicio"));
  for (const s of abiertas) await suceso(jug.id, s.id, "sesion_cierre", { motivo: "reemplazada", duracion: Math.round((Date.now() - Date.parse(s.inicio)) / 1e3) });
  const iniciales = await CARTAS.objetosIniciales(jug, cfg, previa);
  if (iniciales?.dados) {
    previa = await ultimaPartida(jug.id);
    gz = await bajar(previa.archivo);
  }
  const ediciones = await edicionesSinVer(jug);
  const ses = await q(db.from("sesiones").insert({ jugador: jug.id }).select().single());
  await suceso(jug.id, ses.id, "sesion_inicio", { navegador: String(c.navegador || "").slice(0, 200), partida: previa ? "continua" : "nueva", tiempo: previa?.tiempo ?? 0 });
  const [caps, mue, balls, desde] = await Promise.all([
    q(db.from("capturas").select("clave, especie").eq("jugador", jug.id)),
    q(db.from("muertes").select("clave, especie_nombre").eq("jugador", jug.id)),
    // Si después se borró la partida o se reinició al jugador, vuelve a empezar sin Poké Balls
    q(db.from("eventos").select("tipo").eq("jugador", jug.id).in("tipo", ["poke_balls", "partida_borrada", "jugador_reiniciado"]).order("id", { ascending: false }).limit(1)),
    q(db.from("eventos").select("id").eq("jugador", jug.id).eq("tipo", "jugador_reiniciado").order("id", { ascending: false }).limit(1))
  ]);
  const perdonados = await q(db.from("eventos").select("clave:datos->>clave").eq("jugador", jug.id).eq("tipo", "muerte").in("datos->>no_cuenta", ["inicio", "liga"]).gt("id", desde[0]?.id ?? 0));
  const { gastadas: rutas, segundas } = await estadoRutas(jug.id);
  const llave = await llaveDeSesion(SECRETA, ses.id);
  return {
    sesion: ses.id,
    entrega: await entregarLlave(llave, c.publica, ses.id),
    partida: gz && await cifrar(llave, gz, ses.id, "bajar"),
    perfil: cfg.perfil,
    turbo: cfg.turbo,
    ver_pokemon: cfg.ver_pokemon,
    medallas: previa ? jug.medallas : null,
    balls: balls[0]?.tipo === "poke_balls",
    rutas,
    segundas,
    randomizado: ran && { id: ran.id, url, sha256: ran.sha256, clave: await cifrar(llave, deB64(ran.clave), ses.id, "randomizado") },
    especies: [.../* @__PURE__ */ new Set([...caps.map((x) => x.especie), ...mue.map((x) => numeroEspecie(x.especie_nombre))])].filter((n) => n > 0),
    propios: caps.map((x) => x.clave),
    muertos: mue.map((x) => x.clave),
    perdonados: [...new Set(perdonados.map((x) => x.clave))],
    reglas: reglasMuertes(cfg),
    iniciales,
    ediciones,
    nick: jug.nick,
    overlay: await OVERLAY.tiene(jug.id),
    ...v
  };
}
var TIPOS = /* @__PURE__ */ new Set(["salvaje", "captura", "no_capturado", "muerte", "muerto_pelea", "sobrenivel", "medalla", "reinicio", "inicial", "combate", "combate_fin", "objeto", "poke_balls"]);
var FINALES = ["ganado", "perdido", "terminado", "reinicio", "cierre"];
var num2 = (v, max = 1e6) => Number.isInteger(v) && v >= 0 && v <= max ? v : null;
var generacion = (g) => g === 3 || g === 5 ? g : 4;
var entrenadores = (d) => (Array.isArray(d.entrenadores) ? d.entrenadores : []).map((n) => num2(n, 2e3)).filter((n) => n).slice(0, 2);
async function registrar(jug, ses, lista) {
  if (!Array.isArray(lista) || !lista.length) return;
  let filas = [];
  const muertes = [];
  const cfg = await q(db.from("config").select("*").single()), perfil = cfg.perfil, reglas = reglasMuertes(cfg);
  for (const e of lista.slice(0, 100)) {
    if (!e || !TIPOS.has(e.tipo) || !/^[0-9a-f-]{36}$/i.test(e.uid || "")) continue;
    const d = e.datos || {}, gen = generacion(d.gen);
    const ruta = nombreLugar(num2(d.lugar, 65535) || 0, gen, perfil);
    let datos;
    if (d.clave !== void 0) {
      if (!/^[0-9a-f]{8}-[0-9a-f]{8}$/.test(d.clave)) continue;
      datos = {
        clave: d.clave,
        especie: num2(d.especie, 2e3),
        pokemon: nombreEspecie(num2(d.especie, 2e3) ?? 0),
        nivel: num2(d.nivel, 100),
        naturaleza: nombreNaturaleza(num2(d.naturaleza, 24) ?? 99),
        habilidad: nombreHabilidad(num2(d.habilidad, 2e3) ?? 0),
        ruta,
        ...d.variocolor === true && { variocolor: true }
      };
      if ((e.tipo === "salvaje" || e.tipo === "captura") && ruta) {
        for (const k of ["primero", "repetido", "fuera", "segunda"]) if (d[k] === true) datos[k] = true;
      }
      if (e.tipo === "muerte" || e.tipo === "muerto_pelea") {
        const motivo = noCuenta({ medallas: num2(d.medallas, 24) ?? jug.medallas, liga: d.liga === true }, reglas);
        if (motivo && e.tipo === "muerto_pelea") continue;
        if (motivo) datos.no_cuenta = motivo;
      }
      if (e.tipo === "sobrenivel") {
        datos.tope = num2(d.tope, 100);
        datos.lider = nombreEntrenador(num2(d.de, 2e3) ?? 0, perfil);
      }
      if (e.tipo === "no_capturado") datos.resultado = ["debilitado", "escapado", "reinicio", "cierre"].includes(d.resultado) ? d.resultado : "escapado";
    } else if (e.tipo === "medalla") {
      const nuevas = (Array.isArray(d.nuevas) ? d.nuevas : []).filter((n) => num2(n, CUANTAS_MEDALLAS - 1) !== null).slice(0, 16);
      datos = { total: num2(d.total, 16), ruta, ...nuevas.length && { nuevas, nombres: nuevas.map(nombreMedalla) } };
    } else if (e.tipo === "combate") {
      if (!Array.isArray(d.rivales) || !d.rivales.length) continue;
      const quienes = entrenadores(d);
      datos = { ...quienes.length && { entrenadores: quienes.map((n) => nombreEntrenador(n, perfil)), lider: quienes.some((n) => cargoEntrenador(n, perfil) === "Líder") }, equipo: d.rivales.slice(0, 12).map((m) => `${nombreEspecie(num2(m?.especie, 2e3) ?? 0)} ${num2(m?.nivel, 100) ?? "?"}`), ruta };
    } else if (e.tipo === "combate_fin") {
      const ids = entrenadores(d);
      datos = {
        resultado: FINALES.includes(d.resultado) ? d.resultado : "terminado",
        ruta,
        ...ids.length && { numeros: ids, entrenadores: ids.map((n) => nombreEntrenador(n, perfil)), lider: ids.some((n) => cargoEntrenador(n, perfil) === "Líder") }
      };
    } else if (e.tipo === "objeto") {
      if (!num2(d.objeto, 2e3) || !num2(d.cantidad, 999)) continue;
      datos = { objeto: d.objeto, nombre: nombreObjeto(d.objeto), cantidad: d.cantidad, comprado: d.comprado === true, ruta };
    } else if (e.tipo === "poke_balls") datos = { cantidad: num2(d.cantidad, 9999), ruta };
    else if (e.tipo === "reinicio") datos = { tiempo_antes: num2(d.tiempo_antes, 4e6), tiempo_ahora: num2(d.tiempo_ahora, 4e6) };
    else continue;
    const t = Date.parse(e.momento), momento = new Date(t > Date.now() - 864e5 && t <= Date.now() ? t : Date.now()).toISOString();
    filas.push({ uid: e.uid, jugador: jug.id, sesion: ses.id, tipo: e.tipo, datos, momento });
    if (e.tipo === "muerte" && !datos.no_cuenta) muertes.push({ jugador: jug.id, clave: datos.clave, especie_nombre: datos.pokemon, nivel: datos.nivel, ruta, momento });
  }
  if (muertes.length) await q(db.from("muertes").upsert(muertes, { onConflict: "jugador,clave", ignoreDuplicates: true }));
  const pelean = filas.filter((f) => f.tipo === "muerto_pelea").map((f) => f.datos.clave);
  if (pelean.length) {
    const cuentan = new Set((await q(db.from("muertes").select("clave").eq("jugador", jug.id).eq("anulada", false).in("clave", pelean))).map((x) => x.clave));
    filas = filas.filter((f) => f.tipo !== "muerto_pelea" || cuentan.has(f.datos.clave));
  }
  if (filas.length) await q(db.from("eventos").upsert(filas, { onConflict: "uid", ignoreDuplicates: true }));
}
async function latido(jug, c) {
  const s = await sesionViva(jug, c);
  await registrar(jug, s, c.eventos);
  if (Array.isArray(c.equipo)) await OVERLAY.ponerEquipo(jug.id, c.equipo).catch((e) => console.error(e));
  return vidasDe(jug);
}
var MAX_TICKETS = 5;
async function ticket(jug, c) {
  const texto2 = String(c.texto ?? "").normalize("NFC").trim();
  if (texto2.length < 5) throw new Fallo(400, "Escribe qué ha pasado.");
  if (texto2.length > 1e3) throw new Fallo(400, "El texto es demasiado largo: el máximo son 1000 letras.");
  const abiertos = await q(db.from("tickets").select("id").eq("jugador", jug.id).is("resuelto", null).limit(MAX_TICKETS));
  if (abiertos.length >= MAX_TICKETS) throw new Fallo(429, `Ya tienes ${MAX_TICKETS} tickets sin resolver. Espera a que los administradores los miren.`);
  const g = c.juego && typeof c.juego === "object" ? c.juego : null, navegador = String(c.navegador || "").slice(0, 200);
  let datos;
  if (g) datos = { jugando: true, ruta: nombreLugar(num2(g.lugar, 65535) || 0, generacion(g.gen), (await q(db.from("config").select("perfil").single())).perfil), medallas: num2(g.medallas, 24), tiempo: num2(g.tiempo, 4e6), navegador };
  else {
    const p = (await q(db.from("eventos").select("datos").eq("jugador", jug.id).eq("tipo", "partida_guardada").order("id", { ascending: false }).limit(1)))[0];
    datos = { jugando: false, ruta: jug.ultimo_guardado ? p?.datos.ruta ?? null : null, medallas: jug.medallas, tiempo: jug.tiempo, navegador };
  }
  await q(db.from("tickets").insert({ jugador: jug.id, texto: texto2, datos }));
  await suceso(jug.id, null, "ticket", { texto: texto2 });
  return { ok: true };
}
async function cerrar(jug, c) {
  const s = await sesionViva(jug, c);
  await registrar(jug, s, c.eventos);
  await q(db.from("sesiones").update({ fin: (/* @__PURE__ */ new Date()).toISOString(), motivo: "jugador" }).eq("id", s.id));
  await suceso(jug.id, s.id, "sesion_cierre", { motivo: "jugador", duracion: Math.round((Date.now() - Date.parse(s.inicio)) / 1e3), sin_guardar: c.sin_guardar === true });
  return { ok: true };
}
async function datosRomDe(jug, cfg) {
  const ran = await q(db.from("randomizados").select("sha256").eq("jugador", jug.id).maybeSingle()), datos = (await q(db.from("datos_rom").select("datos").eq("sha256", ran?.sha256 ?? cfg.rom_sha256).maybeSingle()))?.datos;
  return datos?.v === VERSION ? datos : null;
}
async function sincronizar(jug, sesion, a, { restaurar = false, regalos = [], origen = "premio", caidas = !restaurar } = {}) {
  if (a.gen === 3) ponerHabilidades(await datosRomDe(jug, await q(db.from("config").select("rom_sha256").single())), [...a.equipo, ...a.cajas]);
  const todos2 = /* @__PURE__ */ new Map();
  for (const m of [...a.equipo, ...a.cajas]) if (!m.esHuevo && !todos2.has(m.clave)) todos2.set(m.clave, m);
  const previas = new Map((await q(db.from("capturas").select("*").eq("jugador", jug.id))).map((x) => [x.clave, x]));
  if (restaurar) {
    const sobran = [...previas.keys()].filter((k) => !todos2.has(k));
    for (const t of trozos(sobran)) await q(db.from("capturas").delete().eq("jugador", jug.id).in("clave", t));
  }
  const nuevas = [...todos2.values()].filter((m) => !previas.has(m.clave));
  const vistos = /* @__PURE__ */ new Set(), avisados = /* @__PURE__ */ new Set();
  if (nuevas.length) {
    const ev = [];
    for (const t of trozos(nuevas.map((m) => m.clave))) ev.push(...await q(db.from("eventos").select("tipo, clave:datos->>clave").eq("jugador", jug.id).in("tipo", ["salvaje", "captura", "inicial"]).in("datos->>clave", t)));
    for (const e of ev) (e.tipo === "salvaje" ? vistos : avisados).add(e.clave);
    const filas = nuevas.map((m) => ({
      jugador: jug.id,
      clave: m.clave,
      especie: m.especie,
      especie_nombre: nombreEspecie(m.especie),
      especie_actual: nombreEspecie(m.especie),
      nivel: m.nivelCaptura || m.nivel,
      nivel_actual: m.nivel,
      naturaleza: nombreNaturaleza(m.naturaleza),
      habilidad: nombreHabilidad(m.habilidad),
      lugar: m.lugar,
      ruta: nombreLugar(m.lugar, m.gen) || "Lugar desconocido",
      variocolor: m.variocolor,
      origen: regalos.includes(m.clave) ? origen : m.tid !== a.tid || m.sid !== a.sid ? "intercambio" : m.deHuevo ? "huevo" : vistos.has(m.clave) ? "salvaje" : "otro"
    }));
    await q(db.from("capturas").upsert(filas, { onConflict: "jugador,clave", ignoreDuplicates: true }));
    if (!restaurar) {
      for (const f of filas) if (!avisados.has(f.clave) && !regalos.includes(f.clave)) await suceso(
        jug.id,
        sesion,
        "obtenido",
        { clave: f.clave, especie: f.especie, pokemon: f.especie_nombre, nivel: f.nivel, naturaleza: f.naturaleza, habilidad: f.habilidad, ruta: f.ruta, origen: f.origen }
      );
    }
  }
  await Promise.all([...todos2.values()].map((m) => {
    const p = previas.get(m.clave);
    if (!p) return null;
    const x = {}, esp = nombreEspecie(m.especie), hab = nombreHabilidad(m.habilidad);
    if (p.especie_actual !== esp) x.especie_actual = esp;
    if (p.habilidad !== hab) x.habilidad = hab;
    if (m.nivel && p.nivel_actual !== m.nivel) x.nivel_actual = m.nivel;
    return Object.keys(x).length ? q(db.from("capturas").update(x).eq("id", p.id)) : null;
  }));
  const caidos = !caidas ? [] : a.equipo.filter((m) => m.ps === 0 && !m.esHuevo);
  const motivo = caidos.length ? noCuenta(a, reglasMuertes(await q(db.from("config").select("*").single()))) : null;
  for (const m of caidos) {
    const datos = { clave: m.clave, especie: m.especie, pokemon: nombreEspecie(m.especie), nivel: m.nivel, ruta: nombreLugar(a.lugar, a.gen, a.perfil), fuente: "partida" };
    const libre = (await q(db.from("eventos").select("id").eq("jugador", jug.id).eq("tipo", "muerte").eq("datos->>clave", m.clave).in("datos->>no_cuenta", ["inicio", "liga"]).limit(1))).length;
    if (libre) continue;
    if (motivo) {
      if (!(await q(db.from("muertes").select("id").eq("jugador", jug.id).eq("clave", m.clave))).length) await suceso(jug.id, sesion, "muerte", { ...datos, no_cuenta: motivo });
      continue;
    }
    const ins = await q(db.from("muertes").upsert(
      { jugador: jug.id, clave: m.clave, especie_nombre: nombreEspecie(m.especie), nivel: m.nivel, ruta: nombreLugar(a.lugar, a.gen, a.perfil) },
      { onConflict: "jugador,clave", ignoreDuplicates: true }
    ).select("id"));
    if (ins.length) await suceso(jug.id, sesion, "muerte", datos);
  }
  await q(db.from("jugadores").update({ medallas: a.medallas, medallas_max: a.medallasMax, insignias: insigniasDibujables(a), tiempo: a.tiempo, ultimo_guardado: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", jug.id));
  await OVERLAY.ponerEquipo(jug.id, a.equipo).catch((e) => console.error(e));
}
async function archivar(jug, sesion, gz, sha, a, avisos, sustituye = null) {
  const id = crypto.randomUUID(), archivo = `${jug.id}/${id}.sav.gz`;
  const { error } = await db.storage.from("partidas").upload(archivo, gz, { contentType: "application/gzip" });
  if (error) throw new Error("No se ha podido guardar: " + error.message);
  await q(db.from("partidas").insert({ id, jugador: jug.id, sesion, archivo, sha256: sha, tiempo: a.tiempo, medallas: a.medallas, avisos }));
  const viejas = [...sustituye ? [sustituye] : [], ...await q(db.from("partidas").select("id, archivo").eq("jugador", jug.id).order("orden", { ascending: false }).range(MAX_PARTIDAS + (sustituye ? 1 : 0), MAX_PARTIDAS + 50))];
  if (viejas.length) {
    await db.storage.from("partidas").remove(viejas.map((v) => v.archivo));
    await q(db.from("partidas").delete().in("id", viejas.map((v) => v.id)));
  }
}
var leerPartida = async (p, perfil) => {
  const sav = await descomprimir(await bajar(p.archivo)), a = analizarPartida(sav, perfil);
  if (!a.valida) throw new Fallo(422, "Tu partida guardada no se puede leer. Avisa a un administrador.");
  return { sav, a };
};
async function archivarPremio(jug, previa, sav, perfil, claves) {
  const a = analizarPartida(sav, perfil);
  if (!a.valida) throw new Error("La partida con el premio no es válida: " + a.motivo);
  const gz = await comprimir(sav);
  await q(db.from("sesiones").update({ motivo: "premio" }).eq("jugador", jug.id).eq("motivo", "sin_senal"));
  if ((await ultimaPartida(jug.id))?.id !== previa.id) throw new Fallo(409, "Tu partida acaba de cambiar. Vuelve a intentarlo.");
  await archivar(jug, null, gz, await sha2562(sav), a, ["premio"], previa.avisos.includes("premio") ? previa : null);
  try {
    await expulsar(jug, "premio");
    if (claves?.antes) await cambiarClave(jug, claves.antes, claves.ahora, claves.cambio);
    await sincronizar(jug, null, a, { regalos: claves?.regalo ? [claves.regalo] : [], origen: claves?.origen });
  } catch (e) {
    console.error(e);
  }
}
var comprimir = async (b) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
async function cambiarClave(jug, antes, ahora, cambio = {}) {
  for (const t of ["capturas", "muertes"]) await q(db.from(t).update({ clave: ahora, ...t === "capturas" && cambio }).eq("jugador", jug.id).eq("clave", antes));
}
async function editarPartida(jug, c) {
  const mal = (m, estado = 400, codigo) => {
    throw new Fallo(estado, m, codigo);
  };
  if (typeof c.datos !== "string" || c.datos.length > 15e5) mal("Partida no válida", 413);
  let sav;
  try {
    sav = await descomprimir(deB64(c.datos));
  } catch (e) {
    if (e instanceof Fallo) throw e;
    mal("El archivo ha llegado dañado", 422);
  }
  const cfg = await q(db.from("config").select("perfil, rom_sha256").single()), previa = await ultimaPartida(jug.id), motivo = String(c.motivo || "").trim().slice(0, 300);
  const cambiada = () => mal(`${jug.nick} ha guardado mientras tanto. Vuelve a abrir su partida para no pisar lo nuevo.`, 409);
  if ((previa?.id ?? null) !== (c.base ?? null)) cambiada();
  if (previa?.sha256 === await sha2562(sav)) mal("No hay ningún cambio que guardar");
  let a = analizarPartida(sav, cfg.perfil);
  if (!a.valida) mal("Esa partida no se puede leer con el juego del locke", 422);
  let lineas = [], claves = [], nuevos = [], quitados = [];
  if (previa) {
    const vieja = await descomprimir(await bajar(previa.archivo)), v = analizarPartida(vieja, cfg.perfil);
    if (v.valida && (v.tid !== a.tid || v.sid !== a.sid)) mal("Esa partida es de otro entrenador, no de este jugador", 422);
    if (v.valida && seEdita(cfg.perfil)) {
      const p = abrirPartida(sav, cfg.perfil, void 0, vieja), usa = await datosRomDe(jug, cfg), antes = abrirPartida(vieja, cfg.perfil).foto(usa), ahora = p.foto(usa);
      if (ahora.lista.rotos.length > antes.lista.rotos.length) {
        const r2 = ahora.lista.rotos.at(-1);
        mal(`Hay un Pokémon dañado en ${r2.caja ? `la caja ${r2.caja}` : "el equipo"}, hueco ${r2.hueco}`, 422);
      }
      const de = new Set(antes.lista.map((m) => m.clave)), a_ = new Set(ahora.lista.map((m) => m.clave));
      claves = (Array.isArray(c.claves) ? c.claves : emparejar(antes.lista, ahora.lista)).filter((x) => Array.isArray(x) && de.has(x[0]) && !a_.has(x[0]) && a_.has(x[1]) && !de.has(x[1]));
      const siguen = new Set(claves.flat());
      nuevos = [...a_].filter((k) => !de.has(k) && !siguen.has(k));
      quitados = [...de].filter((k) => !a_.has(k) && !siguen.has(k));
      lineas = diferencias(antes, ahora, claves);
      sav = p.cerrar();
      a = analizarPartida(sav, cfg.perfil);
      if (!a.valida) throw new Error("La partida editada no es válida: " + a.motivo);
    }
    if (v.valida && v.medallas !== a.medallas) lineas.push(`Medallas: ${v.medallas} → ${a.medallas}`);
  }
  const sha = await sha2562(sav);
  if (c.archivo === true) lineas.push(previa ? "Partida cambiada con un archivo" : "Partida puesta desde un archivo");
  await q(db.rpc("cerrar_caducadas"));
  if ((await q(db.from("sesiones").select("id").eq("jugador", jug.id).is("fin", null).limit(1))).length) {
    if (c.cerrar !== true) mal(`${jug.nick} está jugando`, 409, "jugando");
    await expulsar(jug, "edicion");
  }
  await q(db.from("sesiones").update({ motivo: "edicion" }).eq("jugador", jug.id).eq("motivo", "sin_senal"));
  if (((await ultimaPartida(jug.id))?.id ?? null) !== (previa?.id ?? null)) cambiada();
  await archivar(jug, null, await comprimir(sav), sha, a, ["editada"]);
  await expulsar(jug, "edicion");
  await suceso(jug.id, null, "partida_editada", { cambios: lineas.slice(0, 80), ...lineas.length > 80 && { mas: lineas.length - 80 }, motivo, tiempo: a.tiempo, medallas: a.medallas });
  for (const [x, y] of claves) await cambiarClave(jug, x, y);
  for (const t of trozos(quitados)) await q(db.from("capturas").delete().eq("jugador", jug.id).in("clave", t));
  await sincronizar(jug, null, a, { regalos: nuevos, origen: "administrador", caidas: false });
  const suyos = new Map([...a.equipo, ...a.cajas].map((m) => [m.clave, m]));
  for (const x of await q(db.from("capturas").select("id, clave, naturaleza, variocolor").eq("jugador", jug.id))) {
    const m = suyos.get(x.clave);
    if (m && (nombreNaturaleza(m.naturaleza) !== x.naturaleza || m.variocolor !== x.variocolor)) await q(db.from("capturas").update({ naturaleza: nombreNaturaleza(m.naturaleza), variocolor: m.variocolor }).eq("id", x.id));
  }
  return { ok: true };
}
async function edicionesSinVer(jug) {
  const [ultima] = await q(db.from("eventos").select("id").eq("jugador", jug.id).eq("tipo", "sesion_inicio").order("id", { ascending: false }).limit(1));
  return (await q(db.from("eventos").select("datos").eq("jugador", jug.id).eq("tipo", "partida_editada").gt("id", ultima?.id ?? 0).order("id"))).map((e) => ({ cambios: e.datos.cambios, mas: e.datos.mas || 0, motivo: e.datos.motivo }));
}
async function desdeCuando(jug) {
  const ev = await q(db.from("eventos").select("id, tipo, momento, tiempo:datos->>tiempo").eq("jugador", jug.id).in("tipo", PONEN_PARTIDA).order("id", { ascending: false }).limit(20));
  let i = 0;
  while (ev[i]?.tipo === "partida_guardada" && ev[i + 1]?.tipo === "partida_guardada" && ev[i].tiempo === ev[i + 1].tiempo) i++;
  return ev[i];
}
async function sospechas(jug, previa, a, perfil, base) {
  try {
    const antes = previa ? analizarPartida(await descomprimir(await bajar(previa.archivo)), perfil) : null;
    if (antes && !antes.valida) return {};
    const ev = await q(db.from("eventos").select("tipo, datos").eq("jugador", jug.id).in("tipo", ["objeto", "medalla"]).gt("id", base?.id ?? 0).order("id", { ascending: false }));
    const objetos = {};
    for (const e of ev) if (e.tipo === "objeto") objetos[e.datos.objeto] = (objetos[e.datos.objeto] || 0) + e.datos.cantidad;
    const medallas = ev.filter((e) => e.tipo === "medalla").reduce((t, e) => t + Math.max(1, e.datos.nuevas?.length || 0), 0);
    return comparar(antes, a, { objetos, medallas });
  } catch (e) {
    console.error(e);
    return {};
  }
}
async function guardar(jug, c) {
  const s = await sesionViva(jug, c);
  await registrar(jug, s, c.eventos);
  if (typeof c.datos !== "string" || c.datos.length > 15e5) throw new Fallo(413, "Partida no válida");
  let gz, sav;
  try {
    gz = await descifrar2(await llaveDeSesion(SECRETA, s.id), c.datos, s.id, "subir");
    sav = await descomprimir(gz);
  } catch (e) {
    if (e instanceof Fallo) throw e;
    throw new Fallo(422, "La partida ha llegado dañada", "invalida");
  }
  const cfg = await q(db.from("config").select("perfil").single());
  const a = analizarPartida(sav, cfg.perfil);
  if (!a.valida) throw new Fallo(422, "La partida no es válida (" + a.motivo + ")", "invalida");
  const sha = await sha2562(sav), previa = await ultimaPartida(jug.id);
  if (previa?.sha256 === sha) return { ok: true, repetida: true, ...await vidasDe(jug) };
  const avisos = [];
  if (previa && a.tiempo < previa.tiempo) avisos.push("tiempo_retrocede");
  const base = await desdeCuando(jug), real = (Date.now() - Math.max(Date.parse(s.inicio), previa && base ? Date.parse(base.momento) : 0)) / 1e3;
  if (a.tiempo - (previa?.tiempo ?? 0) > real * 3.5 + 120) avisos.push("tiempo_imposible");
  if (previa && previa.sesion !== s.id && a.medallas < previa.medallas) avisos.push("medallas_bajan");
  const detalle = await sospechas(jug, previa, a, cfg.perfil, base);
  avisos.push(...Object.keys(detalle));
  await archivar(jug, s.id, gz, sha, a, avisos);
  await sincronizar(jug, s.id, a);
  const vistos = await CARTAS.ganadosAhora(jug.id).catch((e) => {
    console.error(e);
    return [];
  });
  await suceso(jug.id, s.id, "partida_guardada", { tiempo: a.tiempo, medallas: a.medallas, equipo: a.equipo.map((m) => `${nombreEspecie(m.especie)} ${m.nivel}`), ruta: nombreLugar(a.lugar, a.gen, a.perfil), avisos, detalle });
  await CARTAS.premiarMedallas(jug.id, a.medallas).catch((e) => console.error(e));
  await CARTAS.premiarEntrenadores(jug.id, a, vistos).catch((e) => console.error(e));
  return { ok: true, ...await vidasDe(jug) };
}
var jugadorDe = async (id) => {
  const j = await q(db.from("jugadores").select("*").eq("id", uuid(id)).maybeSingle());
  if (!j) throw new Fallo(404, "Ese jugador no existe");
  return j;
};
async function expulsar(j, motivo) {
  const ab = await q(db.from("sesiones").update({ fin: (/* @__PURE__ */ new Date()).toISOString(), motivo }).eq("jugador", j.id).is("fin", null).select("id, inicio"));
  for (const s of ab) await suceso(j.id, s.id, "sesion_cierre", { motivo, duracion: Math.round((Date.now() - Date.parse(s.inicio)) / 1e3) });
}
async function vaciarTodo() {
  await q(db.from("config").update({ rom_sha256: null, rom_nombre: null, perfil: null }).eq("id", 1));
  await q(db.from("datos_rom").delete().neq("sha256", ""));
  const almacen = db.storage.from("partidas");
  const listar = async (c) => {
    const { data, error } = await almacen.list(c, { limit: 1e3 });
    if (error) throw new Error(error.message);
    return data;
  };
  for (; ; ) {
    const carpetas = await listar("");
    let borrados = 0;
    for (const t of trozos(carpetas, 5)) await Promise.all(t.map(async (c) => {
      const f = await listar(c.name);
      if (!f.length) return;
      const { error } = await almacen.remove(f.map((x) => `${c.name}/${x.name}`));
      if (error) throw new Error(error.message);
      borrados += f.length;
    }));
    if (!borrados) break;
  }
  const admins = new Set((await q(db.from("admins").select("user_id"))).map((a) => a.user_id)), js = await q(db.from("jugadores").select("id"));
  for (const t of trozos(js, 5)) await Promise.all(t.map(async (j) => {
    if (admins.has(j.id)) return q(db.from("jugadores").delete().eq("id", j.id));
    const { error } = await db.auth.admin.deleteUser(j.id);
    if (error) throw new Error(error.message);
  }));
  return js.length;
}
async function quitarParches(id, salvo = "") {
  const { data, error } = await db.storage.from("partidas").list(id, { limit: 1e3 });
  if (error) throw new Error(error.message);
  const sobran = data.filter((f) => f.name.endsWith(".parche") && `${id}/${f.name}` !== salvo).map((f) => `${id}/${f.name}`);
  if (sobran.length) {
    const r2 = await db.storage.from("partidas").remove(sobran);
    if (r2.error) throw new Error(r2.error.message);
  }
}
async function sinEmpezar(id) {
  if (await ultimaPartida(id)) throw new Fallo(409, "Este jugador ya tiene una partida guardada. Para cambiar su ROM hay que borrársela antes.");
}
async function randomizadoDe(id, sha) {
  const r2 = await q(db.from("randomizados").select("archivo, sha256").eq("jugador", id).maybeSingle());
  if (!r2 || r2.sha256 !== sha) await sinEmpezar(id);
  return r2;
}
async function vaciarAlmacen(id) {
  const f = await q(db.from("partidas").select("archivo").eq("jugador", id));
  if (f.length) {
    const { error } = await db.storage.from("partidas").remove(f.map((x) => x.archivo));
    if (error) throw new Error(error.message);
  }
}
var esAdmin = async (id) => !!await q(db.from("admins").select("user_id").eq("user_id", id).maybeSingle());
var nombreDe = (v) => {
  const n = String(v || "").normalize("NFC").trim().replace(/\s+/g, " ");
  if (!/^[\p{L}\p{N} _.-]{2,20}$/u.test(n)) throw new Fallo(400, "El nombre debe tener de 2 a 20 letras, números, espacios, puntos o guiones");
  return n;
};
var correoDe = (v) => {
  const c = String(v || "").trim().toLowerCase();
  if (c.length > 254 || !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(c)) throw new Fallo(400, "El correo no es válido");
  return c;
};
async function sinRepetir(nick, correo) {
  const js = await q(db.from("jugadores").select("nick, correo"));
  if (nick && js.some((j) => j.nick.toLowerCase() === nick.toLowerCase())) throw new Fallo(400, "Ya hay un jugador con ese nombre");
  const otro = js.find((j) => j.correo === correo);
  if (otro) throw new Fallo(400, `Ese correo ya es de ${otro.nick}`);
}
async function limpiarAjustes(c, archivo) {
  const x = {}, mal = (m) => {
    throw new Fallo(400, m);
  };
  if (c.titulo !== void 0) {
    x.titulo = String(c.titulo).trim().slice(0, 60);
    if (!x.titulo) throw new Fallo(400, "Falta el título");
  }
  if (c.vidas_iniciales !== void 0) x.vidas_iniciales = entero(c.vidas_iniciales, 0, 999);
  if (c.perfil !== void 0) {
    if (!PERFILES[c.perfil]) throw new Fallo(400, "Juego no compatible");
    x.perfil = c.perfil;
  }
  if (c.rom_sha256 !== void 0) {
    if (!/^[0-9a-f]{64}$/.test(c.rom_sha256)) throw new Fallo(400, "Huella no válida");
    x.rom_sha256 = c.rom_sha256;
    x.rom_nombre = String(c.rom_nombre || "").slice(0, 120);
  }
  if (c.objetos_iniciales !== void 0) {
    const limpia = (p) => limpiarObjetos(c.objetos_iniciales, p, mal, 20, 999), perfil = x.perfil ?? (await q(db.from("config").select("perfil").single())).perfil;
    if (!archivo && !perfil) mal("Antes hay que elegir la ROM del locke");
    x.objetos_iniciales = archivo ? enAlgunJuego(archivo.juego, limpia) : limpia(perfil);
  }
  if (c.premios_entrenadores !== void 0) {
    const cfg = await q(db.from("config").select("perfil, premios_entrenadores").single());
    x.premios_entrenadores = limpiarPorEntrenador(c.premios_entrenadores, x.perfil ?? cfg.perfil, mal, archivo ? TODOS_PREMIABLES : (cfg.premios_entrenadores || []).map((r2) => r2.e));
  }
  if (c.cofre_cartas !== void 0) x.cofre_cartas = entero(c.cofre_cartas, 1, 10);
  if (c.cofre_rarezas !== void 0) x.cofre_rarezas = limpiarRarezas(c.cofre_rarezas, mal);
  for (const k of ["medalla_tiradas", "medalla_intercambios"]) if (c[k] !== void 0) x[k] = entero(c[k], 0, 10);
  if (c.muertes_desde !== void 0) x.muertes_desde = entero(c.muertes_desde, 0, 8);
  for (const k of ["turbo", "ver_pokemon", "bloquear_sin_vidas", "abierto", "muertes_hasta_liga", "wonder_legendarios"]) if (c[k] !== void 0) x[k] = c[k] === true;
  return x;
}
var ADMIN = {
  async admin_leidas(c, quien2) {
    const ids = (Array.isArray(c.eventos) ? c.eventos : []).slice(0, 500).filter((n) => Number.isSafeInteger(n) && n > 0);
    for (const t of trozos(ids)) {
      const hay = await q(db.from("eventos").select("id").in("id", t));
      if (hay.length) await q(db.from("notificaciones_leidas").upsert(hay.map((e) => ({ admin: quien2, evento: e.id })), { onConflict: "admin,evento", ignoreDuplicates: true }));
    }
    return { ok: true };
  },
  async admin_ticket(c) {
    const t = await q(db.from("tickets").update({ resuelto: c.resuelto === true ? (/* @__PURE__ */ new Date()).toISOString() : null }).eq("id", entero(c.ticket, 1, Number.MAX_SAFE_INTEGER)).select("id"));
    if (!t.length) throw new Fallo(404, "Ese ticket ya no existe");
    return { ok: true };
  },
  async admin_refrescar() {
    await q(db.rpc("cerrar_caducadas"));
    return { ok: true };
  },
  async admin_config(c) {
    const x = await limpiarAjustes(c);
    if (Object.keys(x).length) await q(db.from("config").update(x).eq("id", 1));
    return { ok: true };
  },
  /** Carga un archivo de configuración. Se comprueba entero antes de guardar nada. */
  async admin_importar(c) {
    const mal = (m) => {
      throw new Fallo(400, m);
    }, de = (o, claves) => Object.fromEntries(claves.filter((k) => o?.[k] !== void 0).map((k) => [k, o[k]]));
    const cartas = c.cartas && deArchivo(c.cartas, "cartas", mal), ruleta = c.ruleta && deArchivo(c.ruleta, "ruleta", mal);
    const x = await limpiarAjustes({ ...de(c.cofre, DE_COFRE), ...de(c.premios, DE_PREMIOS), ...de(c.ajustes, DE_AJUSTES) }, { juego: c.juego });
    const n = {};
    if (cartas?.length) n.cartas = await CARTAS.importar("cartas", cartas, c.sustituir === true);
    if (ruleta?.length) n.ruleta = await CARTAS.importar("ruleta", ruleta, c.sustituir === true);
    if (Object.keys(x).length) await q(db.from("config").update(x).eq("id", 1));
    return n;
  },
  async admin_crear_jugador(c) {
    const nick = nombreDe(c.nick), correo = correoDe(c.correo);
    const cfg = await q(db.from("config").select("vidas_iniciales").single());
    const vidas = c.vidas === void 0 || c.vidas === "" ? cfg.vidas_iniciales : entero(c.vidas, 0, 999);
    await sinRepetir(nick, correo);
    let id = await q(db.rpc("cuenta_de", { correo }));
    const nueva = !id;
    if (nueva) {
      const { data, error } = await db.auth.admin.createUser({ email: correo, email_confirm: true });
      if (error) throw new Error(error.message);
      id = data.user.id;
    }
    try {
      await q(db.from("jugadores").insert({ id, nick, correo, vidas }));
    } catch (e) {
      if (nueva) await db.auth.admin.deleteUser(id);
      throw e;
    }
    return { nick, correo };
  },
  async admin_correo(c) {
    const j = await jugadorDe(c.jugador), correo = correoDe(c.correo);
    if (correo === j.correo) return { nick: j.nick, correo };
    if (await esAdmin(j.id)) throw new Fallo(400, "También es administrador: su correo se cambia en Supabase.");
    await sinRepetir(null, correo);
    if (await q(db.rpc("cuenta_de", { correo }))) throw new Fallo(400, "Ese correo ya es de otra cuenta");
    await expulsar(j, "correo");
    const { error } = await db.auth.admin.updateUserById(j.id, { email: correo, email_confirm: true });
    if (error) throw new Error(error.message);
    await q(db.rpc("olvidar_google", { cuenta: j.id }));
    await q(db.from("jugadores").update({ correo }).eq("id", j.id));
    return { nick: j.nick, correo };
  },
  async admin_vidas(c) {
    const j = await jugadorDe(c.jugador), v = entero(c.vidas, 0, 999);
    await q(db.from("jugadores").update({ vidas: v }).eq("id", j.id));
    await suceso(j.id, null, "vidas_cambiadas", { antes: j.vidas, ahora: v });
    return { ok: true };
  },
  async admin_vidas_todos(c) {
    const v = entero(c.vidas, 0, 999), js = await q(db.from("jugadores").select("id, vidas"));
    await q(db.from("jugadores").update({ vidas: v }).gte("vidas", 0));
    if (js.length) await q(db.from("eventos").insert(js.filter((j) => j.vidas !== v).map((j) => ({ jugador: j.id, tipo: "vidas_cambiadas", datos: { antes: j.vidas, ahora: v } }))));
    return { ok: true };
  },
  async admin_activar(c) {
    const j = await jugadorDe(c.jugador);
    await q(db.from("jugadores").update({ activo: c.activo === true }).eq("id", j.id));
    if (c.activo !== true) await expulsar(j, "desactivado");
    return { ok: true };
  },
  async admin_muerte(c) {
    const m = await q(db.from("muertes").update({ anulada: c.anulada === true }).eq("id", entero(c.muerte, 1, 1e15)).select().maybeSingle());
    if (!m) throw new Fallo(404, "Esa muerte no existe");
    await suceso(m.jugador, null, m.anulada ? "muerte_anulada" : "muerte_restaurada", { pokemon: m.especie_nombre, clave: m.clave });
    return { ok: true };
  },
  async admin_descargar(c) {
    const p = await q(db.from("partidas").select("archivo").eq("id", uuid(c.partida)).maybeSingle());
    if (!p) throw new Fallo(404, "Esa partida no existe");
    return { datos: aB64(await bajar(p.archivo)) };
  },
  async admin_restaurar(c) {
    const p = await q(db.from("partidas").select("*").eq("id", uuid(c.partida)).maybeSingle());
    if (!p) throw new Fallo(404, "Esa partida no existe");
    const j = await jugadorDe(p.jugador), gz = await bajar(p.archivo);
    const cfg = await q(db.from("config").select("perfil").single());
    const a = analizarPartida(await descomprimir(gz), cfg.perfil);
    if (!a.valida) throw new Fallo(422, "Esa copia no se puede leer con el juego configurado");
    await expulsar(j, "restauracion");
    await archivar(j, null, gz, p.sha256, a, ["restaurada"]);
    await sincronizar(j, null, a, { restaurar: true });
    await suceso(j.id, null, "partida_restaurada", { de: p.momento, tiempo: a.tiempo, medallas: a.medallas });
    return { ok: true };
  },
  /** Primer paso: dónde subir el parche. Va directo al almacén porque no cabe en una llamada a la función. */
  async admin_randomizado_subir(c) {
    const j = await jugadorDe(c.jugador), actual = await randomizadoDe(j.id, c.sha256);
    await quitarParches(j.id, actual?.archivo || "");
    const id = crypto.randomUUID(), { data, error } = await db.storage.from("partidas").createSignedUploadUrl(`${j.id}/${id}.parche`);
    if (error) throw new Error(error.message);
    return { id, ruta: data.path, token: data.token, max: MAX_PARCHE };
  },
  /** Segundo paso, con el parche ya subido. */
  async admin_randomizado(c) {
    const j = await jugadorDe(c.jugador), id = uuid(c.id), archivo = `${j.id}/${id}.parche`, actual = await randomizadoDe(j.id, c.sha256);
    const cfg = await q(db.from("config").select("rom_sha256").single());
    if (!cfg.rom_sha256 || c.base !== cfg.rom_sha256) throw new Fallo(400, "La ROM base no es la del locke");
    if (!/^[0-9a-f]{64}$/.test(c.sha256) || !/^[A-Za-z0-9+/]{43}=$/.test(c.clave)) throw new Fallo(400, "Datos del randomizado no válidos");
    const { data, error } = await db.storage.from("partidas").list(j.id, { limit: 1e3 });
    if (error) throw new Error(error.message);
    const bytes = data.find((f) => f.name === id + ".parche")?.metadata?.size;
    if (!bytes) throw new Fallo(400, "El randomizado no ha llegado al servidor. Vuelve a intentarlo.");
    if (bytes > MAX_PARCHE) {
      await quitarParches(j.id, actual?.archivo || "");
      throw new Fallo(413, "El randomizado es demasiado grande");
    }
    const nombre = String(c.nombre || "ROM").trim().slice(0, 120);
    await expulsar(j, "randomizado");
    await q(db.from("randomizados").delete().eq("jugador", j.id));
    await q(db.from("randomizados").insert({ jugador: j.id, id, archivo, clave: c.clave, base: c.base, sha256: c.sha256, bytes, nombre }));
    await quitarParches(j.id, archivo);
    await suceso(j.id, null, "randomizado", { nombre });
    return { ok: true };
  },
  async admin_quitar_randomizado(c) {
    const j = await jugadorDe(c.jugador);
    await sinEmpezar(j.id);
    await expulsar(j, "randomizado");
    await q(db.from("randomizados").delete().eq("jugador", j.id));
    await quitarParches(j.id);
    await suceso(j.id, null, "randomizado", {});
    return { ok: true };
  },
  /** Enlace temporal para exportar el parche de un jugador. */
  async admin_parche(c) {
    const r2 = await q(db.from("randomizados").select("archivo").eq("jugador", uuid(c.jugador)).maybeSingle());
    if (!r2?.archivo) throw new Fallo(404, "No tiene ROM randomizada");
    const { data, error } = await db.storage.from("partidas").createSignedUrl(r2.archivo, 600);
    if (error) throw new Error(error.message);
    return { url: data.signedUrl };
  },
  async admin_nuevo_locke(c) {
    const cfg = await q(db.from("config").select("titulo").single());
    if (c.confirmar !== cfg.titulo) throw new Fallo(400, "El título escrito no coincide. No se ha borrado nada.");
    return { jugadores: await vaciarTodo() };
  },
  async admin_editar_partida(c) {
    return editarPartida(await jugadorDe(c.jugador), c);
  },
  async admin_borrar_partida(c) {
    return borrarPartida(await jugadorDe(c.jugador), "administrador");
  },
  async admin_reiniciar(c) {
    const j = await jugadorDe(c.jugador);
    await expulsar(j, "reiniciado");
    await vaciarAlmacen(j.id);
    for (const t of ["partidas", "capturas", "muertes", "cartas_jugador", "cofres"]) await q(db.from(t).delete().eq("jugador", j.id));
    await q(db.from("jugadores").update({ tiradas: 0, intercambios: 0, medallas_premiadas: 0, entrenadores_ganados: "", iniciales_dados: false, medallas: 0, insignias: null, tiempo: 0, ultimo_guardado: null }).eq("id", j.id));
    await OVERLAY.ponerEquipo(j.id, []);
    await suceso(j.id, null, "jugador_reiniciado");
    return { ok: true };
  },
  async admin_borrar(c) {
    const j = await jugadorDe(c.jugador);
    await vaciarAlmacen(j.id);
    await quitarParches(j.id);
    if (await esAdmin(j.id)) {
      await q(db.from("jugadores").delete().eq("id", j.id));
      return { ok: true };
    }
    const { error } = await db.auth.admin.deleteUser(j.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  }
};
async function borrarPartida(j, quien2) {
  const p = await ultimaPartida(j.id);
  if (!p) throw new Fallo(404, "No hay ninguna partida guardada.");
  await expulsar(j, "borrada");
  await vaciarAlmacen(j.id);
  for (const t of ["partidas", "capturas"]) await q(db.from(t).delete().eq("jugador", j.id));
  await q(db.from("jugadores").update({ iniciales_dados: false, medallas: 0, insignias: null, tiempo: 0, ultimo_guardado: null }).eq("id", j.id));
  await OVERLAY.ponerEquipo(j.id, []);
  await suceso(j.id, null, "partida_borrada", { quien: quien2, tiempo: p.tiempo, medallas: p.medallas });
  return { ok: true };
}
async function borrar_partida(jug) {
  const cfg = await q(db.from("config").select("abierto").single());
  if (!cfg.abierto) throw new Fallo(403, "El locke está cerrado por los administradores.");
  return borrarPartida(jug, "jugador");
}
var CARTAS = crearCartas({ db, q, Fallo, suceso, uuid, entero, trozos, ultimaPartida, leerPartida, archivarPremio, estadoRutas });
var OVERLAY = crearOverlay({ db, q, Fallo, ultimaPartida, leerPartida });
Object.assign(ADMIN, CARTAS.ADMIN, OVERLAY.ADMIN);
var JUGADOR2 = { iniciar, latido, guardar, cerrar, borrar_partida, ticket, ...CARTAS.JUGADOR, ...OVERLAY.JUGADOR };
async function atender(req) {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const c = await req.json().catch(() => null);
    if (!c || typeof c !== "object") throw new Fallo(400, "Petición no válida");
    const ficha = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data, error } = await db.auth.getUser(ficha);
    if (error || !data?.user) throw new Fallo(401, "Tu sesión ha caducado. Vuelve a entrar.", "entrar");
    const uid = data.user.id;
    if (ADMIN[c.accion]) {
      if (!await esAdmin(uid)) throw new Fallo(403, "Solo para administradores");
      return responder(await ADMIN[c.accion](c, uid));
    }
    if (JUGADOR2[c.accion]) {
      const j = await q(db.from("jugadores").select("*").eq("id", uid).maybeSingle());
      if (!j) throw new Fallo(403, "Esa cuenta de Google no está dada de alta como jugador. Pídeselo a un administrador.", "entrar");
      if (!j.activo) throw new Fallo(403, "Tu cuenta está desactivada", "sesion");
      return responder(await JUGADOR2[c.accion](j, c));
    }
    throw new Fallo(400, "Acción desconocida");
  } catch (e) {
    if (e instanceof Fallo) return responder({ error: e.message, codigo: e.codigo }, e.estado);
    console.error(e);
    return responder({ error: "Error del servidor. Inténtalo de nuevo." }, 500);
  }
}
Deno.serve(atender);
export {
  atender
};
