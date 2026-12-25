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
var MAPAS_HGSS = [0, 0, 0, 0, 0, 0, 230, 206, 209, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 170, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 190, 191, 192, 193, 194, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 126, 126, 126, 126, 126, 126, 126, 127, 127, 127, 127, 127, 127, 128, 129, 130, 131, 132, 133, 133, 133, 133, 6, 133, 133, 133, 133, 134, 135, 136, 137, 167, 168, 169, 188, 189, 207, 179, 180, 210, 129, 183, 183, 184, 184, 6, 197, 198, 200, 55, 204, 205, 208, 209, 211, 212, 134, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 178, 133, 133, 133, 133, 190, 134, 177, 128, 129, 131, 132, 130, 134, 136, 191, 178, 127, 199, 203, 224, 201, 184, 225, 195, 196, 210, 210, 204, 204, 128, 128, 128, 128, 6, 128, 129, 129, 129, 129, 128, 129, 180, 180, 182, 186, 227, 227, 6, 220, 211, 221, 221, 129, 211, 131, 131, 131, 131, 208, 208, 208, 208, 208, 131, 131, 131, 131, 131, 131, 131, 131, 215, 131, 131, 131, 131, 131, 131, 131, 118, 131, 131, 131, 131, 131, 131, 187, 187, 133, 206, 209, 131, 212, 212, 212, 212, 212, 212, 132, 132, 132, 132, 132, 132, 130, 130, 130, 130, 130, 217, 217, 217, 132, 130, 218, 218, 218, 191, 134, 213, 213, 213, 216, 216, 216, 222, 81, 81, 81, 81, 81, 81, 81, 81, 81, 111, 111, 80, 80, 80, 80, 80, 80, 80, 112, 112, 80, 113, 116, 114, 115, 234, 225, 225, 225, 225, 225, 225, 225, 225, 222, 136, 136, 136, 136, 136, 135, 135, 174, 174, 223, 174, 15, 15, 15, 15, 15, 15, 15, 226, 226, 226, 226, 226, 209, 209, 209, 209, 209, 209, 209, 209, 209, 209, 175, 209, 209, 209, 209, 209, 226, 226, 132, 182, 205, 205, 205, 205, 205, 205, 205, 205, 205, 205, 228, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 143, 143, 143, 143, 143, 143, 143, 143, 188, 132, 134, 136, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 126, 130, 143, 143, 158, 154, 156, 153, 163, 144, 144, 144, 134, 134, 148, 148, 148, 148, 148, 121, 148, 148, 148, 148, 148, 148, 148, 229, 118, 118, 150, 164, 168, 150, 150, 150, 150, 164, 164, 166, 167, 159, 141, 141, 141, 141, 141, 141, 141, 142, 142, 142, 142, 142, 142, 142, 173, 131, 144, 144, 144, 148, 212, 208, 198, 198, 199, 199, 200, 203, 203, 203, 203, 203, 203, 219, 219, 219, 219, 219, 219, 219, 158, 201, 153, 153, 154, 140, 140, 140, 140, 140, 140, 140, 145, 55, 145, 145, 145, 145, 158, 145, 218, 207, 207, 201, 209, 209, 209, 155, 142, 141, 139, 139, 139, 139, 139, 139, 139, 138, 138, 138, 138, 138, 146, 146, 176, 151, 151, 198, 137, 137, 0, 153, 198, 131, 148, 231, 231, 231, 232, 232, 232, 149, 229, 229, 229, 229, 153, 160, 227, 227, 131, 144, 0, 15];
var SALVAJES_HGSS = [7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 90, 93, 96, 99, 106, 107, 108, 113, 117, 119, 120, 121, 122, 123, 124, 126, 145, 146, 147, 151, 152, 153, 154, 155, 156, 176, 177, 178, 179, 181, 217, 237, 238, 239, 242, 243, 250, 251, 252, 315, 332, 333, 334, 335, 336, 337, 338, 339, 341, 342, 357, 414, 422, 448, 450, 451, 452, 453, 454, 455, 456, 459, 460, 461, 462, 463, 464, 486, 487, 490, 491, 492];

// docs/js/nucleo/datos-bw.js
var MAPAS_BW = [50, 50, 50, 50, 50, 50, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 108, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 109, 46, 8, 8, 8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 47, 47, 47, 47, 47, 47, 47, 47, 47, 48, 48, 49, 49, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 110, 110, 110, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 111, 111, 111, 13, 13, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 52, 52, 52, 0, 0, 32, 32, 33, 33, 55, 34, 34, 115, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 36, 36, 36, 37, 37, 37, 37, 38, 38, 38, 38, 38, 38, 38, 39, 39, 39, 39, 39, 39, 39, 39, 39, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 73, 61, 61, 61, 61, 61, 62, 62, 62, 63, 63, 71, 116, 116, 116, 116, 116, 116, 116, 116, 64, 114, 114, 114, 65, 66, 67, 67, 67, 67, 67, 67, 67, 67, 68, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 69, 75, 75, 75, 75, 75, 75, 75, 75, 75, 76, 77, 78, 79, 80, 83, 82, 84, 85, 86, 87, 88, 89, 90, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 14, 115, 15, 106, 16, 16, 16, 53, 53, 17, 17, 17, 18, 18, 19, 19, 54, 54, 74, 19, 20, 56, 56, 56, 56, 56, 20, 20, 21, 57, 114, 22, 114, 58, 58, 59, 59, 59, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 24, 114, 24, 25, 114, 26, 26, 107, 26, 27, 112, 70, 70, 28, 112, 114, 60, 28, 29, 114, 72, 72, 31, 31, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 41, 41, 41, 41, 41, 41, 42, 42, 42, 42, 42, 42, 43, 43, 43, 43, 0, 30, 51, 51, 51];
var SALVAJES_BW = [113, 152, 154, 155, 157, 158, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 195, 196, 197, 200, 201, 202, 203, 205, 206, 207, 208, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 234, 238, 255, 317, 319, 321, 324, 325, 326, 329, 331, 333, 334, 335, 337, 339, 340, 341, 342, 345, 346, 348, 352, 353, 354, 355, 358, 365, 368, 370, 374, 376, 378, 383, 385, 387];
var OBJETOS_BW = { "537": "Escama Bella", "538": "Mineral Evol", "539": "Piedra Pómez", "540": "Cas. Dentado", "541": "Globo Helio", "542": "Tarjeta Roja", "543": "Blanco", "544": "Ban. Atadura", "545": "Tubérculo", "546": "Pila", "547": "Botón Escape", "548": "G. Fuego", "549": "G. Agua", "550": "G. Eléctrica", "551": "G. Planta", "552": "G. Hielo", "553": "G. Lucha", "554": "G. Veneno", "555": "G. Tierra", "556": "G. Voladora", "557": "G. Psíquica", "558": "G. Bicho", "559": "G. Roca", "560": "G. Fantasma", "561": "G. Dragón", "562": "G. Siniestra", "563": "G. Acero", "564": "G. Normal", "565": "P. Vigor", "566": "P. Músculo", "567": "P. Aguante", "568": "P. Intelecto", "569": "P. Mente", "570": "P. Ímpetu", "571": "P. Bella", "572": "Fósil Tapa", "573": "Fósil Pluma", "574": "T. Libertad", "575": "Regalosfera", "576": "Ensueño Ball", "577": "Pokéseñuelo", "578": "Neceser", "579": "Crán. Dragón", "580": "Seta Aroma", "581": "Maxipepita", "582": "Sarta Perlas", "583": "Frag. Cometa", "584": "Real Cobre", "585": "Real Plata", "586": "Real Oro", "587": "Ánfora", "588": "Brazal", "589": "Efi. Antigua", "590": "Cor. Antigua", "591": "Porcehelado", "592": "Directo 2", "593": "Veloc. X 2", "594": "Especial X 2", "595": "D. Esp. X 2", "596": "Defensa X 2", "597": "Ataque X 2", "598": "Prec. X 2", "599": "Veloc. X 3", "600": "Especial X 3", "601": "D. Esp. X 3", "602": "Defensa X 3", "603": "Ataque X 3", "604": "Prec. X 3", "605": "Veloc. X 6", "606": "Especial X 6", "607": "D. Esp. X 6", "608": "Defensa X 6", "609": "Ataque X 6", "610": "Prec. X 6", "611": "Habilitador", "612": "Tiraobjeto", "613": "Activaobjeto", "614": "Quitaestado", "615": "Directo 3", "616": "Orbe Claro", "617": "Orbe Oscuro", "618": "MT93", "619": "MT94", "620": "MT95", "621": "Videomisor", "623": "Envío 1", "624": "Envío 2", "625": "Envío 3", "626": "Videomisor" };

// docs/js/nucleo/pk.js
var ORDEN = [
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
function descifrar(b, o, claro = false) {
  if (o + TAM_CAJA > b.length) return null;
  const v = new DataView(b.buffer, b.byteOffset + o, TAM_CAJA);
  const pid = v.getUint32(0, true), suma = v.getUint16(6, true);
  const sal = new Uint8Array(TAM_CAJA), w = new DataView(sal.buffer);
  for (let i = 0; i < 8; i++) sal[i] = b[o + i];
  const orden = ORDEN[barajado(pid)];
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
function leerPokemon(b, o, gen, conEquipo, claro = false) {
  const c = descifrar(b, o, claro);
  if (!c) return null;
  const v = new DataView(c.buffer);
  const especie = v.getUint16(8, true);
  if (especie < 1 || especie > (gen === 5 ? 649 : 493)) return null;
  const pid = v.getUint32(0, true), id = v.getUint32(12, true);
  const exp = v.getUint32(16, true), idioma = c[23];
  if (exp > 164e4 || idioma > 8) return null;
  const mov = v.getUint16(40, true);
  if (mov < 1 || mov > 700) return null;
  const iv = v.getUint32(56, true);
  let lugar = v.getUint16(128, true), huevoLugar = v.getUint16(126, true);
  if (gen === 4) {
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
    objeto: v.getUint16(10, true),
    exp,
    ivs: iv & 1073741823,
    evs: c[24] + c[25] + c[26] + c[27] + c[28] + c[29],
    habilidad: c[21],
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
    psMax: null
  };
  if (conEquipo) {
    const f = estadoEquipo(b, o, pid, claro);
    if (!f) return null;
    Object.assign(p, f);
  }
  return p;
}
function estadoEquipo(b, o, pid, claro) {
  if (o + 146 > b.length) return null;
  let s = pid;
  const pal = [];
  for (let i = 0; i < 5; i++) {
    s = sig(s);
    pal.push((b[o + 136 + i * 2] | b[o + 137 + i * 2] << 8) ^ (claro ? 0 : s >>> 16));
  }
  const nivel = pal[2] & 255, ps = pal[3], psMax = pal[4];
  if (nivel < 1 || nivel > 100 || psMax < 1 || psMax > 999 || ps > psMax) return null;
  return { nivel, ps, psMax, envenenado: !!(pal[0] & 136) };
}
var nombreEspecie = (n) => ESPECIES[n] || `Pokémon n.º ${n}`;
var nombreHabilidad = (n) => HABILIDADES[n] || `Habilidad n.º ${n}`;
var nombreNaturaleza = (n) => NATURALEZAS[n] || "—";
var L5 = { ...LUGARES5, 36: LUGARES5[84] };
var nombreLugar = (n, gen) => n ? (gen === 5 ? L5 : LUGARES4)[n] || `Lugar n.º ${n}` : null;
var nombreObjeto = (n) => OBJETOS[n] || OBJETOS_BW[n] || `Objeto n.º ${n}`;

// docs/js/nucleo/partida.js
var PERFILES = {
  dp: {
    nombre: "Diamante / Perla",
    gen: 4,
    general: 49408,
    pie: 20,
    alm: 49408,
    almTam: 74208,
    cajas: 4,
    cajaTam: 4080,
    nCajas: 18,
    ent: 100,
    equipo: 152,
    mapa: 4664,
    x: 4672,
    y: 4676,
    medallasMax: 8,
    zonas: MAPAS_PT,
    mochila: [1572, 476]
  },
  pt: {
    nombre: "Platino",
    gen: 4,
    general: 53036,
    pie: 20,
    alm: 53036,
    almTam: 74212,
    cajas: 4,
    cajaTam: 4080,
    nCajas: 18,
    ent: 104,
    equipo: 160,
    mapa: 4736,
    x: 4744,
    y: 4748,
    medallasMax: 8,
    zonas: MAPAS_PT,
    mochila: [1584, 476]
  },
  hgss: {
    nombre: "HeartGold / SoulSilver",
    gen: 4,
    general: 63016,
    pie: 16,
    alm: 63232,
    almTam: 74512,
    cajas: 0,
    cajaTam: 4096,
    nCajas: 18,
    ent: 100,
    equipo: 152,
    mapa: 4660,
    x: 4668,
    y: 4672,
    medallasMax: 16,
    zonas: MAPAS_HGSS,
    mochila: [1604, 486],
    vencidos: [4292 * 8 + 1360, 738],
    rivales: "hgss",
    salvajes: new Set(SALVAJES_HGSS)
  },
  bw: {
    nombre: "Negro / Blanco",
    gen: 5,
    ranura: 147456,
    sumas: 147200,
    sumasTam: 140,
    ent: 103424,
    equipo: 101896,
    cajasDe: 1024,
    medallas: 135684,
    medallasMax: 8,
    mapa: 103684,
    pasos: 103804,
    dinero: 135680,
    zonas: MAPAS_BW,
    salvajes: new Set(SALVAJES_BW),
    mochila: [99328, 614],
    vencidos: [131964 * 8 + 1420, 616],
    rivales: "bw",
    liga: 131964 * 8 + 2400
  },
  b2w2: {
    nombre: "Negro 2 / Blanco 2",
    gen: 5,
    ranura: 155648,
    sumas: 155392,
    sumasTam: 148,
    ent: 103424,
    equipo: 101896,
    cajasDe: 1024,
    medallas: 135428,
    medallasMax: 8,
    liga: 131678 * 8 + 2400
  }
};
function crc16(b, ini, fin) {
  let c = 65535;
  for (let i = ini; i < fin; i++) {
    c ^= b[i] << 8;
    for (let k = 0; k < 8; k++) c = c & 32768 ? (c << 1 ^ 4129) & 65535 : c << 1 & 65535;
  }
  return c;
}
var u16 = (b, o) => b[o] | b[o + 1] << 8;
var u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
var bits = (n) => {
  let c = 0;
  for (; n; n &= n - 1) c++;
  return c;
};
var tamEquipo = (gen) => gen === 5 ? TAM_EQUIPO5 : TAM_EQUIPO4;
function leerMochila(b, base, P) {
  const r = {};
  for (let i = 0, o = base + P.mochila[0]; i < P.mochila[1]; i++, o += 4) {
    const objeto = u16(b, o), n = u16(b, o + 2);
    if (!objeto) continue;
    if (objeto > (P.gen === 5 ? 638 : 536) || n < 1 || n > 999) return null;
    r[objeto] = (r[objeto] || 0) + n;
  }
  return r;
}
function leerVencidos(b, base, P) {
  const r = new Uint8Array(Math.ceil(P.vencidos[1] / 8)), o = base + (P.vencidos[0] >> 3), d = P.vencidos[0] & 7;
  for (let i = 0; i < r.length; i++) r[i] = u16(b, o + i) >> d;
  return r;
}
function leerGeneral(b, base, id, enMemoria = false) {
  const P = PERFILES[id];
  const t = base + P.ent;
  const g = { perfil: id, gen: P.gen, medallasMax: P.medallasMax };
  if (P.gen === 4) {
    g.tid = u16(b, t + 16);
    g.sid = u16(b, t + 18);
    g.medallas = bits(b[t + 26]) + (id === "hgss" ? bits(b[t + 31]) : 0);
    if (id === "hgss") g.insignias = b[t + 26] | b[t + 31] << 8;
    g.horas = u16(b, t + 34);
    g.min = b[t + 36];
    g.seg = b[t + 37];
    g.mapa = u16(b, base + P.mapa);
    g.lugar = P.zonas[g.mapa] || 0;
    g.hayPokemon = !!P.salvajes?.has(g.mapa);
    g.dinero = u32(b, t + 20);
    g.liga = !!(b[t + 29] & 1);
    g.mochila = leerMochila(b, base, P);
    g.pos = `${g.mapa}:${u16(b, base + P.x)}:${u16(b, base + P.y)}`;
  } else {
    g.tid = u16(b, t + 20);
    g.sid = u16(b, t + 22);
    g.medallas = bits(b[base + P.medallas]);
    g.liga = !!(b[base + (P.liga >> 3)] >> (P.liga & 7) & 1);
    g.horas = u16(b, t + 36);
    g.min = b[t + 38];
    g.seg = b[t + 39];
    if (P.mapa) {
      g.insignias = b[base + P.medallas] << 16;
      g.mapa = u16(b, base + P.mapa);
      g.lugar = P.zonas[g.mapa] || 0;
      g.hayPokemon = P.salvajes.has(g.mapa);
      g.dinero = u32(b, base + P.dinero);
      g.mochila = leerMochila(b, base, P);
      g.pos = `${g.mapa}:${u32(b, base + P.pasos)}`;
    } else {
      g.mapa = null;
      g.lugar = 0;
      g.pos = `${u32(b, base + 103808)}:${u32(b, base + 103812)}:${u32(b, base + 103820)}`;
    }
  }
  if (P.vencidos) g.vencidos = leerVencidos(b, base, P);
  g.tiempo = g.horas * 3600 + g.min * 60 + g.seg;
  const e = base + P.equipo;
  g.numEquipo = b[e - 4];
  g.equipo = [];
  for (let i = 0; i < Math.min(g.numEquipo, 6); i++) {
    const o = e + i * tamEquipo(P.gen), m = leerPokemon(b, o, P.gen, true) || enMemoria && leerPokemon(b, o, P.gen, true, true);
    if (m) g.equipo.push(m);
  }
  g.coherente = g.min < 60 && g.seg < 60 && g.horas < 1e3 && g.numEquipo <= 6 && g.equipo.length === g.numEquipo;
  return g;
}
function activo(b, fin) {
  const cmp = (x, y) => x === 4294967295 && y !== 4294967294 ? 1 : y === 4294967295 && x !== 4294967294 ? 0 : x > y ? 0 : x < y ? 1 : 2;
  const o = fin - 20;
  const r = cmp(u32(b, o), u32(b, o + 262144));
  return r !== 2 ? r : cmp(u32(b, o + 4), u32(b, o + 262148)) === 1 ? 1 : 0;
}
var bloqueOk = (b, o, tam, pie) => u32(b, o + tam - 12) === tam && crc16(b, o, o + tam - pie) === u16(b, o + tam - 2);
function copiaHgss(b, P) {
  const c = [0, 262144].map((d) => ({
    d,
    gen: bloqueOk(b, d, P.general, P.pie),
    alm: bloqueOk(b, d + P.alm, P.almTam, P.pie),
    nGen: u32(b, d + P.general - 16),
    nAlm: u32(b, d + P.alm + P.almTam - 16)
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
function detectar(b) {
  if (b.length < 524288) return null;
  for (const id of ["pt", "hgss", "dp"]) {
    const f = PERFILES[id].general - 12;
    for (const d of [0, 262144]) if (u32(b, d + f) === PERFILES[id].general && u32(b, d + f + 4) >>> 24 === 32) return id;
  }
  for (const id of ["b2w2", "bw"]) {
    const P = PERFILES[id];
    for (const d of [0, P.ranura]) if (sumas5(b, d, P)) return id;
  }
  return null;
}
var sumas5 = (b, d, P) => {
  const s = d + P.sumas, c = u16(b, s + P.sumasTam + 14);
  return c !== 0 && c !== 65535 && crc16(b, s, s + P.sumasTam) === c;
};
var equipo5ok = (b, d) => crc16(b, d + 101888, d + 101888 + 1332) === u16(b, d + 103222);
function analizarPartida(b, idForzado) {
  if (!b || b.length < 524288) return { valida: false, motivo: "tamaño" };
  const id = idForzado && PERFILES[idForzado] ? idForzado : detectar(b);
  if (!id) return { valida: false, motivo: "vacia" };
  const P = PERFILES[id];
  let g, cajas = [], base, baseAlm, tamCaja;
  if (P.gen === 4) {
    base = id === "hgss" ? copiaHgss(b, P) : elegir(b, 0, P.general, P.pie);
    if (base === -2) return { valida: false, motivo: "a medio guardar", perfil: id };
    baseAlm = id === "hgss" ? base : elegir(b, P.alm, P.almTam, P.pie);
    if (base < 0 || baseAlm < 0) return { valida: false, motivo: "suma", perfil: id };
    g = leerGeneral(b, base, id);
    baseAlm += P.alm + P.cajas;
    tamCaja = P.cajaTam;
  } else {
    base = [0, P.ranura].find((d) => sumas5(b, d, P) && equipo5ok(b, d));
    if (base === void 0) return { valida: false, motivo: "suma", perfil: id };
    g = leerGeneral(b, base, id);
    if (!g.tid && !g.sid && !g.tiempo && !g.numEquipo) return { valida: false, motivo: "vacia", perfil: id };
    baseAlm = base + P.cajasDe;
    tamCaja = 4096;
  }
  for (let c = 0; c < (P.nCajas || 24); c++) for (let i = 0; i < 30; i++) {
    const o = baseAlm + c * tamCaja + i * TAM_CAJA;
    if (!u32(b, o) && !u16(b, o + 6)) continue;
    const m = leerPokemon(b, o, P.gen, false);
    if (m) cajas.push(m);
  }
  if (!g.coherente) return { valida: false, motivo: "incoherente", perfil: id };
  return { valida: true, ...g, cajas };
}

// docs/js/nucleo/comparar.js
var todos = (a) => new Map([...a.cajas, ...a.equipo].filter((m) => !m.esHuevo).map((m) => [m.clave, m]));
var nombres = (l) => [...new Set(l)].slice(0, 6);
function objetosDe(a) {
  const r = new Map(Object.entries(a.mochila).map(([o, n]) => [+o, n]));
  for (const m of [...a.equipo, ...a.cajas]) if (m.objeto) r.set(m.objeto, (r.get(m.objeto) || 0) + 1);
  return r;
}
function comparar(antes, ahora, vistos) {
  const r = {}, hoy = todos(ahora), ayer = antes ? todos(antes) : /* @__PURE__ */ new Map();
  const cambiados = [...hoy.values()].filter((m) => {
    const p = ayer.get(m.clave);
    return p && (p.ivs !== m.ivs || p.lugar !== m.lugar || p.nivelCaptura !== m.nivelCaptura || m.exp < p.exp);
  });
  if (cambiados.length) r.pokemon_cambiado = nombres(cambiados.map((m) => nombreEspecie(m.especie)));
  const pasados = [...hoy.values()].filter((m) => m.evs > 510);
  if (pasados.length) r.pokemon_imposible = nombres(pasados.map((m) => nombreEspecie(m.especie)));
  if (antes) {
    const min = Math.max(0, ahora.tiempo - antes.tiempo) / 60;
    const rapidos = ahora.equipo.filter((m) => {
      const p = antes.equipo.find((x) => x.clave === m.clave), sube = p ? m.nivel - p.nivel : 0;
      return sube > 10 && sube > min * 2;
    });
    if (rapidos.length) r.niveles_rapidos = nombres(rapidos.map((m) => nombreEspecie(m.especie)));
  }
  if (ahora.medallas - (antes ? antes.medallas : 0) > vistos.medallas) r.medalla_sin_ver = [];
  if (antes && antes.mochila && ahora.mochila) {
    const tenia = objetosDe(antes), sobran = [];
    for (const [o, n] of objetosDe(ahora)) {
      const de_mas = n - (tenia.get(o) || 0) - (vistos.objetos[o] || 0);
      if (de_mas > 0) sobran.push([o, de_mas]);
    }
    const nuevos = [...hoy.keys()].filter((k) => !ayer.has(k)).length;
    if (sobran.reduce((t, [, n]) => t + n, 0) > nuevos) r.objetos_sin_ver = sobran.sort((a, b) => b[1] - a[1]).slice(0, 6).map(([o, n]) => nombreObjeto(o) + (n > 1 ? " ×" + n : ""));
  }
  return r;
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
  const r = new Uint8Array(12 + c.byteLength);
  r.set(iv);
  r.set(new Uint8Array(c), 12);
  return r;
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

// docs/js/nucleo/muertes.js
var reglasMuertes = (cfg) => ({ desde: cfg.muertes_desde ?? 1, hastaLiga: cfg.muertes_hasta_liga !== false });
function noCuenta({ medallas, liga }, reglas) {
  if (!reglas) return null;
  return liga && reglas.hastaLiga ? "liga" : medallas < reglas.desde ? "inicio" : null;
}

// docs/js/nucleo/entrenadores.js
var LIDER = "Líder";
var ALTO = "Alto Mando";
var EJECUTIVO = "Ejecutivo del Team Rocket";
var HGSS = [
  [LIDER, "Pegaso", 20, 712],
  [LIDER, "Antón", 21, 713],
  [LIDER, "Blanca", 30, 714],
  [LIDER, "Morti", 31, 715],
  [LIDER, "Fredo", 32, 716],
  [LIDER, "Yasmina", 33, 717],
  [LIDER, "Aníbal", 34, 718],
  [LIDER, "Débora", 35, 719, 734],
  [LIDER, "Brock", 253, 720],
  [LIDER, "Misty", 254, 721],
  [LIDER, "Lt. Surge", 255, 722],
  [LIDER, "Erika", 256, 723],
  [LIDER, "Sachiko", 257, 724],
  [LIDER, "Sabrina", 258, 725],
  [LIDER, "Blaine", 259, 726],
  [LIDER, "Azul", 261, 727],
  [ALTO, "Mento", 245, 702],
  [ALTO, "Koga", 247, 703],
  [ALTO, "Bruno", 418, 704],
  [ALTO, "Karen", 246, 705],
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
];
var PLASMA = "del Equipo Plasma";
var BW = [
  [LIDER, "Zeo", 11],
  [LIDER, "Millo", 12],
  [LIDER, "Maíz", 13],
  [LIDER, "Aloe", 21],
  [LIDER, "Camus", 22],
  [LIDER, "Camila", 23],
  [LIDER, "Yakón", 24],
  [LIDER, "Gerania", 25],
  [LIDER, "Junco", 131],
  [LIDER, "Iris", 132],
  [LIDER, "Lirio", 133],
  [ALTO, "Anís", 228, 563],
  [ALTO, "Lotto", 229, 564],
  [ALTO, "Aza", 230, 565],
  [ALTO, "Catleya", 231, 566],
  ["Campeón", "Mirto", 407],
  ["Rey " + PLASMA, "N", 64, 65, 89, 218, 586, 587],
  ["Sabio " + PLASMA, "Ghechis", 232],
  ["Jefe del Metro", "Fero", 406],
  ["Jefe del Metro", "Caril", 614],
  ["Rival", "Cheren", 53, 54, 55, 56, 57, 58, 90, 91, 92, 287, 288, 289, 403, 404, 405, 539, 540, 541, 588, 589, 590, 591, 592, 593],
  ["Rival", "Bel", 59, 60, 61, 491, 492, 493, 494, 495, 496, 498, 499, 500, 507, 508, 509, 594, 595, 596]
];
var PUESTO = new Map(HGSS.map(([cargo, nombre], i) => [`${cargo} ${nombre}`, i]));
var MEDALLAS = [
  "Céfiro",
  "Colmena",
  "Planicie",
  "Niebla",
  "Tormenta",
  "Mineral",
  "Glaciar",
  "Dragón",
  "Roca",
  "Cascada",
  "Trueno",
  "Arcoíris",
  "Alma",
  "Pantano",
  "Volcán",
  "Tierra",
  "Trío",
  "Base",
  "Élitro",
  "Voltio",
  "Temblor",
  "Jet",
  "Candelizo",
  "Leyenda"
];
var nombreMedalla = (n) => MEDALLAS[n] ? "Medalla " + MEDALLAS[n] : null;
var porNumero = (lista) => new Map(lista.flatMap(([cargo, nombre, ...ns]) => ns.map((n) => [n, { cargo, nombre }])));
var POR_NUMERO = { 4: porNumero(HGSS), 5: porNumero(BW) };
var buscar = (n, gen) => POR_NUMERO[gen === 5 ? 5 : 4].get(n);
var cargoEntrenador = (n, gen) => buscar(n, gen)?.cargo || null;
var nombreEntrenador = (n, gen) => {
  const e = buscar(n, gen);
  return e ? `${e.cargo} ${e.nombre}` : `Entrenador n.º ${n}`;
};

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
var sha256 = async (b) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map((x) => x.toString(16).padStart(2, "0")).join("");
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
  await q(db.from("sesiones").update({ latido: (/* @__PURE__ */ new Date()).toISOString(), ...c.tiempo !== void 0 && { tiempo: num(c.tiempo, 4e6) } }).eq("id", s.id));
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
  const base = (await q(db.from("eventos").select("id, momento").eq("jugador", jug.id).in("tipo", ["partida_guardada", "partida_restaurada", "partida_borrada", "jugador_reiniciado"]).order("id", { ascending: false }).limit(1)))[0];
  if (base && Date.parse(s.latido) <= Date.parse(base.momento)) return;
  const reinicio = (await q(db.from("eventos").select("id").eq("sesion", s.id).eq("tipo", "reinicio").order("id", { ascending: false }).limit(1)))[0];
  const ev = await q(db.from("eventos").select("tipo").eq("sesion", s.id).in("tipo", AVANCE).gt("id", Math.max(base?.id ?? 0, reinicio?.id ?? 0)));
  const tiempo = s.tiempo == null ? 0 : Math.max(0, s.tiempo - (previa?.tiempo ?? 0));
  if (!ev.length && tiempo < MARGEN) return;
  const hubo = {};
  for (const e of ev) hubo[e.tipo] = (hubo[e.tipo] || 0) + 1;
  await suceso(jug.id, s.id, "sin_guardar", { tiempo, hubo, motivo: s.motivo || "reemplazada" });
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
  const previa = await ultimaPartida(jug.id);
  const gz = previa ? await bajar(previa.archivo) : null;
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
  const rutas = await q(db.from("eventos").select("ruta:datos->>ruta").eq("jugador", jug.id).in("tipo", ["salvaje", "captura"]).eq("datos->>primero", "true").gt("id", desde[0]?.id ?? 0));
  const llave = await llaveDeSesion(SECRETA, ses.id);
  return {
    sesion: ses.id,
    entrega: await entregarLlave(llave, c.publica, ses.id),
    partida: gz && await cifrar(llave, gz, ses.id, "bajar"),
    perfil: cfg.perfil,
    turbo: cfg.turbo,
    medallas: previa ? jug.medallas : null,
    balls: balls[0]?.tipo === "poke_balls",
    rutas: [...new Set(rutas.map((x) => x.ruta))],
    randomizado: ran && { id: ran.id, url, sha256: ran.sha256, clave: await cifrar(llave, deB64(ran.clave), ses.id, "randomizado") },
    especies: [.../* @__PURE__ */ new Set([...caps.map((x) => x.especie), ...mue.map((x) => ESPECIES.indexOf(x.especie_nombre))])].filter((n) => n > 0),
    propios: caps.map((x) => x.clave),
    muertos: mue.map((x) => x.clave),
    perdonados: [...new Set(perdonados.map((x) => x.clave))],
    reglas: reglasMuertes(cfg),
    nick: jug.nick,
    ...v
  };
}
var TIPOS = /* @__PURE__ */ new Set(["salvaje", "captura", "no_capturado", "muerte", "muerto_pelea", "medalla", "reinicio", "inicial", "combate", "combate_fin", "objeto", "poke_balls"]);
var FINALES = ["ganado", "perdido", "terminado", "reinicio", "cierre"];
var num = (v, max = 1e6) => Number.isInteger(v) && v >= 0 && v <= max ? v : null;
var entrenadores = (d) => (Array.isArray(d.entrenadores) ? d.entrenadores : []).map((n) => num(n, 2e3)).filter((n) => n).slice(0, 2);
async function registrar(jug, ses, lista) {
  if (!Array.isArray(lista) || !lista.length) return;
  let filas = [];
  const muertes = [];
  const reglas = lista.some((e) => e?.tipo === "muerte" || e?.tipo === "muerto_pelea") ? reglasMuertes(await q(db.from("config").select("*").single())) : null;
  for (const e of lista.slice(0, 100)) {
    if (!e || !TIPOS.has(e.tipo) || !/^[0-9a-f-]{36}$/i.test(e.uid || "")) continue;
    const d = e.datos || {}, gen = d.gen === 5 ? 5 : 4;
    const ruta = nombreLugar(num(d.lugar, 65535) || 0, gen);
    let datos;
    if (d.clave !== void 0) {
      if (!/^[0-9a-f]{8}-[0-9a-f]{8}$/.test(d.clave)) continue;
      datos = {
        clave: d.clave,
        especie: num(d.especie, 2e3),
        pokemon: nombreEspecie(num(d.especie, 2e3) ?? 0),
        nivel: num(d.nivel, 100),
        naturaleza: nombreNaturaleza(num(d.naturaleza, 24) ?? 99),
        habilidad: nombreHabilidad(num(d.habilidad, 400) ?? 0),
        ruta,
        ...d.variocolor === true && { variocolor: true }
      };
      if ((e.tipo === "salvaje" || e.tipo === "captura") && ruta) {
        for (const k of ["primero", "repetido", "fuera"]) if (d[k] === true) datos[k] = true;
      }
      if (e.tipo === "muerte" || e.tipo === "muerto_pelea") {
        const motivo = noCuenta({ medallas: num(d.medallas, 24) ?? jug.medallas, liga: d.liga === true }, reglas);
        if (motivo && e.tipo === "muerto_pelea") continue;
        if (motivo) datos.no_cuenta = motivo;
      }
      if (e.tipo === "no_capturado") datos.resultado = ["debilitado", "escapado", "reinicio", "cierre"].includes(d.resultado) ? d.resultado : "escapado";
    } else if (e.tipo === "medalla") {
      const nuevas = (Array.isArray(d.nuevas) ? d.nuevas : []).filter((n) => num(n, 23) !== null).slice(0, 16);
      datos = { total: num(d.total, 16), ruta, ...nuevas.length && { nuevas, nombres: nuevas.map(nombreMedalla) } };
    } else if (e.tipo === "combate") {
      if (!Array.isArray(d.rivales) || !d.rivales.length) continue;
      const quienes = entrenadores(d);
      datos = { ...quienes.length && { entrenadores: quienes.map((n) => nombreEntrenador(n, gen)), lider: quienes.some((n) => cargoEntrenador(n, gen) === "Líder") }, equipo: d.rivales.slice(0, 12).map((m) => `${nombreEspecie(num(m?.especie, 2e3) ?? 0)} ${num(m?.nivel, 100) ?? "?"}`), ruta };
    } else if (e.tipo === "combate_fin") {
      const ids = entrenadores(d);
      datos = {
        resultado: FINALES.includes(d.resultado) ? d.resultado : "terminado",
        ruta,
        ...ids.length && { entrenadores: ids.map((n) => nombreEntrenador(n, gen)), lider: ids.some((n) => cargoEntrenador(n, gen) === "Líder") }
      };
    } else if (e.tipo === "objeto") {
      if (!num(d.objeto, 2e3) || !num(d.cantidad, 999)) continue;
      datos = { objeto: d.objeto, nombre: nombreObjeto(d.objeto), cantidad: d.cantidad, comprado: d.comprado === true, ruta };
    } else if (e.tipo === "poke_balls") datos = { cantidad: num(d.cantidad, 9999), ruta };
    else if (e.tipo === "reinicio") datos = { tiempo_antes: num(d.tiempo_antes, 4e6), tiempo_ahora: num(d.tiempo_ahora, 4e6) };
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
  return vidasDe(jug);
}
async function cerrar(jug, c) {
  const s = await sesionViva(jug, c);
  await registrar(jug, s, c.eventos);
  await q(db.from("sesiones").update({ fin: (/* @__PURE__ */ new Date()).toISOString(), motivo: "jugador" }).eq("id", s.id));
  await suceso(jug.id, s.id, "sesion_cierre", { motivo: "jugador", duracion: Math.round((Date.now() - Date.parse(s.inicio)) / 1e3), sin_guardar: c.sin_guardar === true });
  return { ok: true };
}
async function sincronizar(jug, sesion, a, { restaurar = false } = {}) {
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
      origen: m.tid !== a.tid || m.sid !== a.sid ? "intercambio" : m.deHuevo ? "huevo" : vistos.has(m.clave) ? "salvaje" : "otro"
    }));
    await q(db.from("capturas").upsert(filas, { onConflict: "jugador,clave", ignoreDuplicates: true }));
    if (!restaurar) {
      for (const f of filas) if (!avisados.has(f.clave)) await suceso(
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
  const caidos = restaurar ? [] : a.equipo.filter((m) => m.ps === 0 && !m.esHuevo);
  const motivo = caidos.length ? noCuenta(a, reglasMuertes(await q(db.from("config").select("*").single()))) : null;
  for (const m of caidos) {
    const datos = { clave: m.clave, especie: m.especie, pokemon: nombreEspecie(m.especie), nivel: m.nivel, ruta: nombreLugar(a.lugar, a.gen), fuente: "partida" };
    const libre = (await q(db.from("eventos").select("id").eq("jugador", jug.id).eq("tipo", "muerte").eq("datos->>clave", m.clave).in("datos->>no_cuenta", ["inicio", "liga"]).limit(1))).length;
    if (libre) continue;
    if (motivo) {
      if (!(await q(db.from("muertes").select("id").eq("jugador", jug.id).eq("clave", m.clave))).length) await suceso(jug.id, sesion, "muerte", { ...datos, no_cuenta: motivo });
      continue;
    }
    const ins = await q(db.from("muertes").upsert(
      { jugador: jug.id, clave: m.clave, especie_nombre: nombreEspecie(m.especie), nivel: m.nivel, ruta: nombreLugar(a.lugar, a.gen) },
      { onConflict: "jugador,clave", ignoreDuplicates: true }
    ).select("id"));
    if (ins.length) await suceso(jug.id, sesion, "muerte", datos);
  }
  await q(db.from("jugadores").update({ medallas: a.medallas, medallas_max: a.medallasMax, insignias: a.gen === 4 ? a.insignias ?? null : null, tiempo: a.tiempo, ultimo_guardado: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", jug.id));
}
async function archivar(jug, sesion, gz, sha, a, avisos) {
  const id = crypto.randomUUID(), archivo = `${jug.id}/${id}.sav.gz`;
  const { error } = await db.storage.from("partidas").upload(archivo, gz, { contentType: "application/gzip" });
  if (error) throw new Error("No se ha podido guardar: " + error.message);
  await q(db.from("partidas").insert({ id, jugador: jug.id, sesion, archivo, sha256: sha, tiempo: a.tiempo, medallas: a.medallas, avisos }));
  const viejas = await q(db.from("partidas").select("id, archivo").eq("jugador", jug.id).order("orden", { ascending: false }).range(MAX_PARTIDAS, MAX_PARTIDAS + 50));
  if (viejas.length) {
    await db.storage.from("partidas").remove(viejas.map((v) => v.archivo));
    await q(db.from("partidas").delete().in("id", viejas.map((v) => v.id)));
  }
}
async function sospechas(jug, previa, a, perfil) {
  try {
    const antes = previa ? analizarPartida(await descomprimir(await bajar(previa.archivo)), perfil) : null;
    if (antes && !antes.valida) return {};
    const base = (await q(db.from("eventos").select("id").eq("jugador", jug.id).in("tipo", ["partida_guardada", "partida_restaurada", "partida_borrada", "jugador_reiniciado"]).order("id", { ascending: false }).limit(1)))[0];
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
  const sha = await sha256(sav), previa = await ultimaPartida(jug.id);
  if (previa?.sha256 === sha) return { ok: true, repetida: true, ...await vidasDe(jug) };
  const avisos = [];
  if (previa && a.tiempo < previa.tiempo) avisos.push("tiempo_retrocede");
  const real = (Date.now() - Date.parse(previa && previa.momento > s.inicio ? previa.momento : s.inicio)) / 1e3;
  if (a.tiempo - (previa?.tiempo ?? 0) > real * 3.5 + 120) avisos.push("tiempo_imposible");
  if (previa && previa.sesion !== s.id && a.medallas < previa.medallas) avisos.push("medallas_bajan");
  const detalle = await sospechas(jug, previa, a, cfg.perfil);
  avisos.push(...Object.keys(detalle));
  await archivar(jug, s.id, gz, sha, a, avisos);
  await sincronizar(jug, s.id, a);
  await suceso(jug.id, s.id, "partida_guardada", { tiempo: a.tiempo, medallas: a.medallas, equipo: a.equipo.map((m) => `${nombreEspecie(m.especie)} ${m.nivel}`), ruta: nombreLugar(a.lugar, a.gen), avisos, detalle });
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
    const r = await db.storage.from("partidas").remove(sobran);
    if (r.error) throw new Error(r.error.message);
  }
}
async function sinEmpezar(id) {
  if (await ultimaPartida(id)) throw new Fallo(409, "Este jugador ya tiene una partida guardada. Para cambiar su ROM hay que borrársela antes.");
}
async function randomizadoDe(id, sha) {
  const r = await q(db.from("randomizados").select("archivo, sha256").eq("jugador", id).maybeSingle());
  if (!r || r.sha256 !== sha) await sinEmpezar(id);
  return r;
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
var ADMIN = {
  async admin_leidas(c, quien) {
    const ids = (Array.isArray(c.eventos) ? c.eventos : []).slice(0, 500).filter((n) => Number.isSafeInteger(n) && n > 0);
    for (const t of trozos(ids)) {
      const hay = await q(db.from("eventos").select("id").in("id", t));
      if (hay.length) await q(db.from("notificaciones_leidas").upsert(hay.map((e) => ({ admin: quien, evento: e.id })), { onConflict: "admin,evento", ignoreDuplicates: true }));
    }
    return { ok: true };
  },
  async admin_refrescar() {
    await q(db.rpc("cerrar_caducadas"));
    return { ok: true };
  },
  async admin_config(c) {
    const x = {};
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
    if (c.muertes_desde !== void 0) x.muertes_desde = entero(c.muertes_desde, 0, 8);
    for (const k of ["turbo", "bloquear_sin_vidas", "abierto", "muertes_hasta_liga"]) if (c[k] !== void 0) x[k] = c[k] === true;
    if (Object.keys(x).length) await q(db.from("config").update(x).eq("id", 1));
    return { ok: true };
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
    const r = await q(db.from("randomizados").select("archivo").eq("jugador", uuid(c.jugador)).maybeSingle());
    if (!r?.archivo) throw new Fallo(404, "No tiene ROM randomizada");
    const { data, error } = await db.storage.from("partidas").createSignedUrl(r.archivo, 600);
    if (error) throw new Error(error.message);
    return { url: data.signedUrl };
  },
  async admin_nuevo_locke(c) {
    const cfg = await q(db.from("config").select("titulo").single());
    if (c.confirmar !== cfg.titulo) throw new Fallo(400, "El título escrito no coincide. No se ha borrado nada.");
    return { jugadores: await vaciarTodo() };
  },
  async admin_borrar_partida(c) {
    return borrarPartida(await jugadorDe(c.jugador), "administrador");
  },
  async admin_reiniciar(c) {
    const j = await jugadorDe(c.jugador);
    await expulsar(j, "reiniciado");
    await vaciarAlmacen(j.id);
    for (const t of ["partidas", "capturas", "muertes"]) await q(db.from(t).delete().eq("jugador", j.id));
    await q(db.from("jugadores").update({ medallas: 0, insignias: null, tiempo: 0, ultimo_guardado: null }).eq("id", j.id));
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
async function borrarPartida(j, quien) {
  const p = await ultimaPartida(j.id);
  if (!p) throw new Fallo(404, "No hay ninguna partida guardada.");
  await expulsar(j, "borrada");
  await vaciarAlmacen(j.id);
  for (const t of ["partidas", "capturas"]) await q(db.from(t).delete().eq("jugador", j.id));
  await q(db.from("jugadores").update({ medallas: 0, insignias: null, tiempo: 0, ultimo_guardado: null }).eq("id", j.id));
  await suceso(j.id, null, "partida_borrada", { quien, tiempo: p.tiempo, medallas: p.medallas });
  return { ok: true };
}
async function borrar_partida(jug) {
  const cfg = await q(db.from("config").select("abierto").single());
  if (!cfg.abierto) throw new Fallo(403, "El locke está cerrado por los administradores.");
  return borrarPartida(jug, "jugador");
}
var JUGADOR = { iniciar, latido, guardar, cerrar, borrar_partida };
async function atender(req) {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const ficha = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const { data, error } = await db.auth.getUser(ficha);
    if (error || !data?.user) throw new Fallo(401, "Tu sesión ha caducado. Vuelve a entrar.", "entrar");
    const c = await req.json(), uid = data.user.id;
    if (ADMIN[c.accion]) {
      if (!await esAdmin(uid)) throw new Fallo(403, "Solo para administradores");
      return responder(await ADMIN[c.accion](c, uid));
    }
    if (JUGADOR[c.accion]) {
      const j = await q(db.from("jugadores").select("*").eq("id", uid).maybeSingle());
      if (!j) throw new Fallo(403, "Esa cuenta de Google no está dada de alta como jugador. Pídeselo a un administrador.", "entrar");
      if (!j.activo) throw new Fallo(403, "Tu cuenta está desactivada", "sesion");
      return responder(await JUGADOR[c.accion](j, c));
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
