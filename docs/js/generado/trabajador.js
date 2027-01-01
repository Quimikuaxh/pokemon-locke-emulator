// Archivo generado por construir.mjs. No editar a mano.

// docs/js/nucleo/datos.js
var ESPECIES = ["", "Bulbasaur", "Ivysaur", "Venusaur", "Charmander", "Charmeleon", "Charizard", "Squirtle", "Wartortle", "Blastoise", "Caterpie", "Metapod", "Butterfree", "Weedle", "Kakuna", "Beedrill", "Pidgey", "Pidgeotto", "Pidgeot", "Rattata", "Raticate", "Spearow", "Fearow", "Ekans", "Arbok", "Pikachu", "Raichu", "Sandshrew", "Sandslash", "Nidoran♀", "Nidorina", "Nidoqueen", "Nidoran♂", "Nidorino", "Nidoking", "Clefairy", "Clefable", "Vulpix", "Ninetales", "Jigglypuff", "Wigglytuff", "Zubat", "Golbat", "Oddish", "Gloom", "Vileplume", "Paras", "Parasect", "Venonat", "Venomoth", "Diglett", "Dugtrio", "Meowth", "Persian", "Psyduck", "Golduck", "Mankey", "Primeape", "Growlithe", "Arcanine", "Poliwag", "Poliwhirl", "Poliwrath", "Abra", "Kadabra", "Alakazam", "Machop", "Machoke", "Machamp", "Bellsprout", "Weepinbell", "Victreebel", "Tentacool", "Tentacruel", "Geodude", "Graveler", "Golem", "Ponyta", "Rapidash", "Slowpoke", "Slowbro", "Magnemite", "Magneton", "Farfetch’d", "Doduo", "Dodrio", "Seel", "Dewgong", "Grimer", "Muk", "Shellder", "Cloyster", "Gastly", "Haunter", "Gengar", "Onix", "Drowzee", "Hypno", "Krabby", "Kingler", "Voltorb", "Electrode", "Exeggcute", "Exeggutor", "Cubone", "Marowak", "Hitmonlee", "Hitmonchan", "Lickitung", "Koffing", "Weezing", "Rhyhorn", "Rhydon", "Chansey", "Tangela", "Kangaskhan", "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu", "Starmie", "Mr. Mime", "Scyther", "Jynx", "Electabuzz", "Magmar", "Pinsir", "Tauros", "Magikarp", "Gyarados", "Lapras", "Ditto", "Eevee", "Vaporeon", "Jolteon", "Flareon", "Porygon", "Omanyte", "Omastar", "Kabuto", "Kabutops", "Aerodactyl", "Snorlax", "Articuno", "Zapdos", "Moltres", "Dratini", "Dragonair", "Dragonite", "Mewtwo", "Mew", "Chikorita", "Bayleef", "Meganium", "Cyndaquil", "Quilava", "Typhlosion", "Totodile", "Croconaw", "Feraligatr", "Sentret", "Furret", "Hoothoot", "Noctowl", "Ledyba", "Ledian", "Spinarak", "Ariados", "Crobat", "Chinchou", "Lanturn", "Pichu", "Cleffa", "Igglybuff", "Togepi", "Togetic", "Natu", "Xatu", "Mareep", "Flaaffy", "Ampharos", "Bellossom", "Marill", "Azumarill", "Sudowoodo", "Politoed", "Hoppip", "Skiploom", "Jumpluff", "Aipom", "Sunkern", "Sunflora", "Yanma", "Wooper", "Quagsire", "Espeon", "Umbreon", "Murkrow", "Slowking", "Misdreavus", "Unown", "Wobbuffet", "Girafarig", "Pineco", "Forretress", "Dunsparce", "Gligar", "Steelix", "Snubbull", "Granbull", "Qwilfish", "Scizor", "Shuckle", "Heracross", "Sneasel", "Teddiursa", "Ursaring", "Slugma", "Magcargo", "Swinub", "Piloswine", "Corsola", "Remoraid", "Octillery", "Delibird", "Mantine", "Skarmory", "Houndour", "Houndoom", "Kingdra", "Phanpy", "Donphan", "Porygon2", "Stantler", "Smeargle", "Tyrogue", "Hitmontop", "Smoochum", "Elekid", "Magby", "Miltank", "Blissey", "Raikou", "Entei", "Suicune", "Larvitar", "Pupitar", "Tyranitar", "Lugia", "Ho-Oh", "Celebi", "Treecko", "Grovyle", "Sceptile", "Torchic", "Combusken", "Blaziken", "Mudkip", "Marshtomp", "Swampert", "Poochyena", "Mightyena", "Zigzagoon", "Linoone", "Wurmple", "Silcoon", "Beautifly", "Cascoon", "Dustox", "Lotad", "Lombre", "Ludicolo", "Seedot", "Nuzleaf", "Shiftry", "Taillow", "Swellow", "Wingull", "Pelipper", "Ralts", "Kirlia", "Gardevoir", "Surskit", "Masquerain", "Shroomish", "Breloom", "Slakoth", "Vigoroth", "Slaking", "Nincada", "Ninjask", "Shedinja", "Whismur", "Loudred", "Exploud", "Makuhita", "Hariyama", "Azurill", "Nosepass", "Skitty", "Delcatty", "Sableye", "Mawile", "Aron", "Lairon", "Aggron", "Meditite", "Medicham", "Electrike", "Manectric", "Plusle", "Minun", "Volbeat", "Illumise", "Roselia", "Gulpin", "Swalot", "Carvanha", "Sharpedo", "Wailmer", "Wailord", "Numel", "Camerupt", "Torkoal", "Spoink", "Grumpig", "Spinda", "Trapinch", "Vibrava", "Flygon", "Cacnea", "Cacturne", "Swablu", "Altaria", "Zangoose", "Seviper", "Lunatone", "Solrock", "Barboach", "Whiscash", "Corphish", "Crawdaunt", "Baltoy", "Claydol", "Lileep", "Cradily", "Anorith", "Armaldo", "Feebas", "Milotic", "Castform", "Kecleon", "Shuppet", "Banette", "Duskull", "Dusclops", "Tropius", "Chimecho", "Absol", "Wynaut", "Snorunt", "Glalie", "Spheal", "Sealeo", "Walrein", "Clamperl", "Huntail", "Gorebyss", "Relicanth", "Luvdisc", "Bagon", "Shelgon", "Salamence", "Beldum", "Metang", "Metagross", "Regirock", "Regice", "Registeel", "Latias", "Latios", "Kyogre", "Groudon", "Rayquaza", "Jirachi", "Deoxys", "Turtwig", "Grotle", "Torterra", "Chimchar", "Monferno", "Infernape", "Piplup", "Prinplup", "Empoleon", "Starly", "Staravia", "Staraptor", "Bidoof", "Bibarel", "Kricketot", "Kricketune", "Shinx", "Luxio", "Luxray", "Budew", "Roserade", "Cranidos", "Rampardos", "Shieldon", "Bastiodon", "Burmy", "Wormadam", "Mothim", "Combee", "Vespiquen", "Pachirisu", "Buizel", "Floatzel", "Cherubi", "Cherrim", "Shellos", "Gastrodon", "Ambipom", "Drifloon", "Drifblim", "Buneary", "Lopunny", "Mismagius", "Honchkrow", "Glameow", "Purugly", "Chingling", "Stunky", "Skuntank", "Bronzor", "Bronzong", "Bonsly", "Mime Jr.", "Happiny", "Chatot", "Spiritomb", "Gible", "Gabite", "Garchomp", "Munchlax", "Riolu", "Lucario", "Hippopotas", "Hippowdon", "Skorupi", "Drapion", "Croagunk", "Toxicroak", "Carnivine", "Finneon", "Lumineon", "Mantyke", "Snover", "Abomasnow", "Weavile", "Magnezone", "Lickilicky", "Rhyperior", "Tangrowth", "Electivire", "Magmortar", "Togekiss", "Yanmega", "Leafeon", "Glaceon", "Gliscor", "Mamoswine", "Porygon-Z", "Gallade", "Probopass", "Dusknoir", "Froslass", "Rotom", "Uxie", "Mesprit", "Azelf", "Dialga", "Palkia", "Heatran", "Regigigas", "Giratina", "Cresselia", "Phione", "Manaphy", "Darkrai", "Shaymin", "Arceus", "Victini", "Snivy", "Servine", "Serperior", "Tepig", "Pignite", "Emboar", "Oshawott", "Dewott", "Samurott", "Patrat", "Watchog", "Lillipup", "Herdier", "Stoutland", "Purrloin", "Liepard", "Pansage", "Simisage", "Pansear", "Simisear", "Panpour", "Simipour", "Munna", "Musharna", "Pidove", "Tranquill", "Unfezant", "Blitzle", "Zebstrika", "Roggenrola", "Boldore", "Gigalith", "Woobat", "Swoobat", "Drilbur", "Excadrill", "Audino", "Timburr", "Gurdurr", "Conkeldurr", "Tympole", "Palpitoad", "Seismitoad", "Throh", "Sawk", "Sewaddle", "Swadloon", "Leavanny", "Venipede", "Whirlipede", "Scolipede", "Cottonee", "Whimsicott", "Petilil", "Lilligant", "Basculin", "Sandile", "Krokorok", "Krookodile", "Darumaka", "Darmanitan", "Maractus", "Dwebble", "Crustle", "Scraggy", "Scrafty", "Sigilyph", "Yamask", "Cofagrigus", "Tirtouga", "Carracosta", "Archen", "Archeops", "Trubbish", "Garbodor", "Zorua", "Zoroark", "Minccino", "Cinccino", "Gothita", "Gothorita", "Gothitelle", "Solosis", "Duosion", "Reuniclus", "Ducklett", "Swanna", "Vanillite", "Vanillish", "Vanilluxe", "Deerling", "Sawsbuck", "Emolga", "Karrablast", "Escavalier", "Foongus", "Amoonguss", "Frillish", "Jellicent", "Alomomola", "Joltik", "Galvantula", "Ferroseed", "Ferrothorn", "Klink", "Klang", "Klinklang", "Tynamo", "Eelektrik", "Eelektross", "Elgyem", "Beheeyem", "Litwick", "Lampent", "Chandelure", "Axew", "Fraxure", "Haxorus", "Cubchoo", "Beartic", "Cryogonal", "Shelmet", "Accelgor", "Stunfisk", "Mienfoo", "Mienshao", "Druddigon", "Golett", "Golurk", "Pawniard", "Bisharp", "Bouffalant", "Rufflet", "Braviary", "Vullaby", "Mandibuzz", "Heatmor", "Durant", "Deino", "Zweilous", "Hydreigon", "Larvesta", "Volcarona", "Cobalion", "Terrakion", "Virizion", "Tornadus", "Thundurus", "Reshiram", "Zekrom", "Landorus", "Kyurem", "Keldeo", "Meloetta", "Genesect"];
var MAPAS_PT = [0, 0, 0, 6, 6, 6, 6, 6, 91, 91, 91, 90, 90, 90, 90, 90, 90, 90, 90, 6, 6, 6, 6, 6, 6, 6, 6, 6, 118, 93, 6, 6, 6, 7, 7, 7, 7, 7, 103, 103, 103, 7, 7, 7, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 94, 8, 8, 8, 8, 8, 9, 9, 9, 9, 9, 9, 96, 122, 122, 122, 122, 9, 9, 9, 9, 21, 9, 9, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 23, 24, 27, 10, 10, 10, 10, 98, 97, 97, 99, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 102, 101, 101, 101, 101, 101, 101, 12, 12, 12, 12, 12, 12, 30, 13, 13, 13, 13, 13, 13, 13, 105, 13, 13, 13, 13, 13, 13, 104, 14, 14, 14, 14, 14, 14, 14, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 81, 81, 81, 81, 111, 40, 81, 81, 0, 46, 46, 46, 47, 47, 48, 48, 49, 49, 0, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 51, 51, 0, 11, 0, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 0, 54, 54, 54, 54, 54, 54, 0, 55, 0, 56, 57, 0, 58, 58, 59, 59, 60, 60, 84, 84, 84, 84, 0, 61, 62, 62, 62, 62, 62, 62, 63, 0, 0, 0, 64, 64, 64, 64, 64, 64, 65, 65, 66, 68, 69, 69, 69, 69, 69, 69, 69, 70, 70, 70, 70, 70, 70, 70, 70, 70, 0, 71, 71, 71, 71, 71, 71, 76, 76, 87, 77, 77, 88, 78, 78, 89, 79, 79, 111, 111, 0, 0, 80, 80, 80, 80, 80, 80, 0, 0, 72, 72, 73, 110, 109, 109, 74, 75, 16, 17, 18, 19, 19, 20, 20, 20, 21, 21, 0, 22, 23, 23, 24, 24, 24, 24, 24, 24, 25, 25, 25, 26, 26, 27, 106, 106, 106, 27, 27, 28, 28, 107, 109, 109, 109, 109, 29, 29, 30, 31, 31, 32, 32, 32, 33, 33, 33, 34, 36, 55, 36, 37, 37, 37, 37, 39, 40, 0, 0, 42, 0, 0, 43, 44, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 95, 3, 3, 4, 4, 4, 4, 100, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 82, 82, 82, 82, 120, 82, 82, 83, 83, 83, 83, 83, 83, 83, 119, 83, 0, 35, 38, 41, 0, 45, 85, 0, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 81, 2, 3, 4, 5, 82, 83, 7, 108, 80, 71, 15, 15, 71, 40, 41, 42, 43, 43, 43, 52, 52, 52, 52, 52, 52, 86, 86, 66, 67, 69, 53, 104, 6, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 62, 97, 112, 112, 80, 113, 116, 114, 115, 101, 118, 118, 71, 117, 121, 122, 117, 117, 117, 117, 117, 117, 117, 117, 117, 117, 117, 51, 51, 6, 69, 123, 50, 124, 43, 125];
var SALVAJES_PT = [198, 199, 200, 203, 204, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 225, 227, 228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 244, 245, 246, 247, 248, 249, 254, 258, 259, 262, 263, 264, 267, 268, 269, 270, 271, 272, 273, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 289, 290, 291, 292, 293, 294, 295, 296, 297, 298, 299, 300, 301, 302, 303, 311, 312, 315, 318, 336, 340, 342, 343, 344, 345, 346, 347, 349, 350, 353, 354, 356, 357, 358, 359, 360, 361, 362, 363, 365, 366, 367, 371, 373, 380, 382, 383, 385, 388, 392, 395, 399, 400, 403, 406, 407, 469, 471, 504, 505, 506, 507, 508, 509, 512, 513, 515, 518, 519, 520, 521, 522, 523, 524, 525, 526, 527, 528, 529, 530, 531, 532];
var MAPAS_HGSS = [0, 0, 0, 0, 0, 0, 230, 206, 209, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 170, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 190, 191, 192, 193, 194, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 126, 126, 126, 126, 126, 126, 126, 127, 127, 127, 127, 127, 127, 128, 129, 130, 131, 132, 133, 133, 133, 133, 6, 133, 133, 133, 133, 134, 135, 136, 137, 167, 168, 169, 188, 189, 207, 179, 180, 210, 129, 183, 183, 184, 184, 6, 197, 198, 200, 55, 204, 205, 208, 209, 211, 212, 134, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 178, 133, 133, 133, 133, 190, 134, 177, 128, 129, 131, 132, 130, 134, 136, 191, 178, 127, 199, 203, 224, 201, 184, 225, 195, 196, 210, 210, 204, 204, 128, 128, 128, 128, 6, 128, 129, 129, 129, 129, 128, 129, 180, 180, 182, 186, 227, 227, 6, 220, 211, 221, 221, 129, 211, 131, 131, 131, 131, 208, 208, 208, 208, 208, 131, 131, 131, 131, 131, 131, 131, 131, 215, 131, 131, 131, 131, 131, 131, 131, 118, 131, 131, 131, 131, 131, 131, 187, 187, 133, 206, 209, 131, 212, 212, 212, 212, 212, 212, 132, 132, 132, 132, 132, 132, 130, 130, 130, 130, 130, 217, 217, 217, 132, 130, 218, 218, 218, 191, 134, 213, 213, 213, 216, 216, 216, 222, 81, 81, 81, 81, 81, 81, 81, 81, 81, 111, 111, 80, 80, 80, 80, 80, 80, 80, 112, 112, 80, 113, 116, 114, 115, 234, 225, 225, 225, 225, 225, 225, 225, 225, 222, 136, 136, 136, 136, 136, 135, 135, 174, 174, 223, 174, 15, 15, 15, 15, 15, 15, 15, 226, 226, 226, 226, 226, 209, 209, 209, 209, 209, 209, 209, 209, 209, 209, 175, 209, 209, 209, 209, 209, 226, 226, 132, 182, 205, 205, 205, 205, 205, 205, 205, 205, 205, 205, 228, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 202, 143, 143, 143, 143, 143, 143, 143, 143, 188, 132, 134, 136, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 144, 126, 130, 143, 143, 158, 154, 156, 153, 163, 144, 144, 144, 134, 134, 148, 148, 148, 148, 148, 121, 148, 148, 148, 148, 148, 148, 148, 229, 118, 118, 150, 164, 168, 150, 150, 150, 150, 164, 164, 166, 167, 159, 141, 141, 141, 141, 141, 141, 141, 142, 142, 142, 142, 142, 142, 142, 173, 131, 144, 144, 144, 148, 212, 208, 198, 198, 199, 199, 200, 203, 203, 203, 203, 203, 203, 219, 219, 219, 219, 219, 219, 219, 158, 201, 153, 153, 154, 140, 140, 140, 140, 140, 140, 140, 145, 55, 145, 145, 145, 145, 158, 145, 218, 207, 207, 201, 209, 209, 209, 155, 142, 141, 139, 139, 139, 139, 139, 139, 139, 138, 138, 138, 138, 138, 146, 146, 176, 151, 151, 198, 137, 137, 0, 153, 198, 131, 148, 231, 231, 231, 232, 232, 232, 149, 229, 229, 229, 229, 153, 160, 227, 227, 131, 144, 0, 15];
var SALVAJES_HGSS = [7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 90, 93, 96, 99, 106, 107, 108, 113, 117, 119, 120, 121, 122, 123, 124, 126, 145, 146, 147, 151, 152, 153, 154, 155, 156, 176, 177, 178, 179, 181, 217, 237, 238, 239, 242, 243, 250, 251, 252, 315, 332, 333, 334, 335, 336, 337, 338, 339, 341, 342, 357, 414, 422, 448, 450, 451, 452, 453, 454, 455, 456, 459, 460, 461, 462, 463, 464, 486, 487, 490, 491, 492];

// docs/js/nucleo/datos-bw.js
var MAPAS_BW = [50, 50, 50, 50, 50, 50, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 108, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 109, 46, 8, 8, 8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 47, 47, 47, 47, 47, 47, 47, 47, 47, 48, 48, 49, 49, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 110, 110, 110, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 111, 111, 111, 13, 13, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 52, 52, 52, 0, 0, 32, 32, 33, 33, 55, 34, 34, 115, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 36, 36, 36, 37, 37, 37, 37, 38, 38, 38, 38, 38, 38, 38, 39, 39, 39, 39, 39, 39, 39, 39, 39, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 73, 61, 61, 61, 61, 61, 62, 62, 62, 63, 63, 71, 116, 116, 116, 116, 116, 116, 116, 116, 64, 114, 114, 114, 65, 66, 67, 67, 67, 67, 67, 67, 67, 67, 68, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 69, 75, 75, 75, 75, 75, 75, 75, 75, 75, 76, 77, 78, 79, 80, 83, 82, 84, 85, 86, 87, 88, 89, 90, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 14, 115, 15, 106, 16, 16, 16, 53, 53, 17, 17, 17, 18, 18, 19, 19, 54, 54, 74, 19, 20, 56, 56, 56, 56, 56, 20, 20, 21, 57, 114, 22, 114, 58, 58, 59, 59, 59, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 24, 114, 24, 25, 114, 26, 26, 107, 26, 27, 112, 70, 70, 28, 112, 114, 60, 28, 29, 114, 72, 72, 31, 31, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 41, 41, 41, 41, 41, 41, 42, 42, 42, 42, 42, 42, 43, 43, 43, 43, 0, 30, 51, 51, 51];
var SALVAJES_BW = [113, 152, 154, 155, 157, 158, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 195, 196, 197, 200, 201, 202, 203, 205, 206, 207, 208, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 230, 231, 232, 234, 238, 255, 317, 319, 321, 324, 325, 326, 329, 331, 333, 334, 335, 337, 339, 340, 341, 342, 345, 346, 348, 352, 353, 354, 355, 358, 365, 368, 370, 374, 376, 378, 383, 385, 387];
var MAPAS_B2W2 = [50, 50, 50, 50, 50, 50, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 108, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 109, 46, 8, 8, 8, 8, 148, 8, 8, 8, 8, 9, 9, 9, 9, 47, 47, 47, 47, 47, 47, 47, 47, 47, 48, 48, 49, 49, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 110, 110, 110, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 111, 111, 111, 13, 13, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 52, 52, 52, 0, 0, 32, 32, 33, 33, 55, 34, 34, 115, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 36, 36, 36, 37, 37, 37, 37, 38, 38, 38, 38, 38, 38, 38, 39, 39, 39, 39, 39, 39, 39, 39, 39, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 73, 61, 61, 61, 61, 61, 62, 62, 62, 63, 63, 71, 116, 116, 116, 116, 116, 116, 116, 116, 64, 114, 114, 114, 65, 66, 67, 67, 67, 67, 67, 67, 67, 67, 68, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 69, 75, 75, 75, 75, 75, 75, 75, 75, 75, 76, 77, 78, 79, 80, 83, 82, 84, 85, 86, 87, 88, 89, 90, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 14, 115, 15, 106, 16, 16, 16, 53, 53, 17, 17, 17, 18, 18, 19, 19, 54, 54, 74, 19, 20, 56, 56, 56, 56, 56, 20, 20, 21, 57, 114, 22, 114, 58, 58, 59, 59, 59, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 24, 114, 24, 25, 114, 26, 26, 107, 26, 27, 112, 70, 70, 28, 112, 114, 60, 28, 29, 114, 72, 72, 31, 31, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 41, 41, 41, 41, 41, 41, 42, 42, 114, 42, 42, 42, 43, 43, 43, 43, 0, 30, 51, 51, 51, 117, 117, 117, 117, 117, 117, 117, 117, 117, 117, 124, 146, 122, 122, 122, 122, 122, 130, 130, 125, 145, 118, 118, 118, 118, 118, 145, 118, 118, 131, 131, 123, 123, 123, 132, 133, 126, 144, 119, 119, 119, 119, 119, 119, 114, 119, 119, 127, 128, 128, 128, 139, 140, 139, 140, 139, 140, 140, 139, 140, 139, 8, 117, 121, 121, 139, 140, 8, 129, 129, 129, 129, 129, 8, 8, 118, 136, 136, 136, 137, 137, 137, 38, 133, 133, 133, 133, 133, 141, 141, 142, 143, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 10, 10, 10, 10, 10, 10, 10, 10, 17, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 149, 120, 120, 120, 133, 133, 133, 133, 134, 120, 135, 135, 135, 135, 135, 135, 135, 135, 135, 147, 9, 120, 134, 134, 134, 134, 134, 134, 134, 134, 134, 134, 6, 7, 42, 122, 13, 134, 10, 61, 67, 49, 37, 123, 149, 149, 150, 151, 152, 153];
var SALVAJES_B2W2 = [113, 152, 154, 155, 157, 158, 160, 161, 175, 176, 178, 180, 181, 182, 195, 196, 197, 200, 201, 202, 203, 205, 206, 207, 208, 228, 230, 231, 232, 233, 234, 238, 255, 317, 319, 321, 324, 325, 326, 329, 331, 333, 334, 335, 337, 339, 340, 341, 342, 345, 346, 348, 365, 368, 370, 374, 376, 378, 383, 385, 387, 437, 445, 446, 456, 457, 461, 462, 474, 475, 495, 496, 497, 498, 499, 500, 503, 504, 505, 506, 507, 508, 510, 511, 512, 513, 514, 515, 516, 531, 532, 533, 534, 535, 536, 537, 538, 539, 540, 541, 542, 551, 565, 569, 570, 571, 572, 584, 587, 588, 589, 590, 591, 592, 593, 594, 595, 596, 609, 610, 611, 612, 613];

// docs/js/nucleo/datos-boundless.js
var BOLSILLOS_BOUNDLESS = { "0": [[1, 16], [55, 133], [135, 148], [213, 327], [426, 427], [485, 500], [505, 531], [534, 535], [537, 564], [571, 573], [575, 577], [580, 590], [592, 615], [639, 748], [772, 779], [781, 798], [803, 803], [810, 810], [813, 822], [824, 824], [850, 880], [886, 886]], "1": [[17, 54], [134, 134], [504, 504], [565, 570], [591, 591], [749, 771], [811, 812], [823, 823], [887, 887], [1400, 1400]], "2": [[328, 425], [618, 620], [1424, 1522], [1578, 1578]], "3": [[149, 212]], "4": [[428, 484], [501, 503], [532, 533], [536, 536], [574, 574], [578, 579], [616, 617], [621, 638], [780, 780], [799, 802], [804, 809], [881, 885], [1401, 1404]] };
var MAPAS_BOUNDLESS = [50, 50, 50, 50, 50, 50, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 108, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 109, 46, 8, 8, 8, 8, 148, 8, 8, 8, 8, 9, 9, 9, 9, 47, 47, 47, 47, 47, 47, 47, 47, 47, 48, 48, 49, 49, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 110, 110, 110, 9, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 13, 111, 111, 111, 13, 13, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 52, 52, 52, 0, 0, 32, 32, 33, 33, 55, 34, 34, 115, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 36, 36, 36, 37, 37, 37, 37, 38, 38, 38, 38, 38, 38, 38, 39, 39, 39, 39, 39, 39, 39, 39, 39, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 73, 61, 61, 61, 61, 61, 62, 62, 62, 63, 63, 71, 116, 116, 116, 116, 116, 116, 116, 116, 64, 114, 114, 114, 65, 66, 67, 67, 67, 67, 67, 67, 67, 67, 68, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 69, 75, 75, 75, 75, 75, 75, 75, 75, 75, 76, 77, 78, 79, 80, 83, 82, 84, 85, 86, 87, 88, 89, 90, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 14, 115, 15, 106, 16, 16, 16, 53, 53, 17, 17, 17, 18, 18, 19, 19, 54, 54, 74, 19, 20, 56, 56, 56, 56, 56, 20, 20, 21, 57, 114, 22, 114, 58, 58, 59, 59, 59, 23, 172, 23, 23, 23, 23, 23, 23, 23, 23, 24, 114, 24, 25, 114, 26, 26, 107, 26, 27, 112, 70, 70, 28, 112, 114, 60, 28, 29, 114, 72, 72, 31, 31, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 41, 41, 41, 41, 41, 41, 42, 42, 114, 42, 42, 42, 43, 43, 43, 43, 0, 30, 51, 51, 51, 117, 117, 117, 117, 117, 117, 117, 117, 117, 117, 124, 146, 122, 122, 122, 122, 122, 130, 130, 125, 145, 118, 118, 118, 118, 118, 145, 118, 118, 131, 131, 123, 123, 123, 132, 133, 126, 144, 119, 119, 119, 119, 119, 119, 114, 119, 119, 127, 128, 128, 128, 139, 140, 139, 140, 139, 140, 140, 139, 140, 139, 8, 117, 121, 121, 139, 140, 8, 129, 129, 129, 129, 129, 8, 8, 118, 136, 136, 136, 137, 137, 137, 38, 133, 133, 133, 133, 133, 141, 141, 142, 143, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 132, 10, 10, 10, 10, 10, 10, 10, 10, 17, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 135, 149, 120, 120, 120, 133, 133, 133, 133, 134, 120, 135, 135, 135, 135, 135, 135, 135, 135, 135, 147, 9, 120, 134, 134, 134, 134, 134, 134, 134, 134, 134, 134, 6, 7, 42, 122, 13, 134, 10, 61, 67, 49, 37, 123, 149, 149, 150, 151, 152, 153, 50, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 67, 111, 23, 171, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 256, 256, 256, 257, 258, 258, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 288, 289, 290, 290, 290, 290, 290, 290, 290, 274, 274, 256, 256, 256, 256, 256, 256, 256, 289, 291, 292, 291, 291, 291, 291, 291, 291, 291, 272, 272, 272, 272, 293, 293, 272, 272, 294, 295, 272, 296, 272, 287, 262, 262, 262, 262, 262, 297, 297, 297, 262, 262, 264, 298, 298, 298, 266, 266, 266, 266, 299, 300, 301, 301, 301, 266, 266, 300, 267, 302, 269, 303, 268, 304, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 268, 279, 279, 279, 288, 281, 281, 283, 283, 279, 279, 279, 279, 279, 279, 283, 283, 283, 305, 258, 258, 258, 283, 259, 259, 259, 259, 259, 306, 307, 308, 309, 309, 309, 310, 258, 258, 260, 260, 306, 268, 268, 268, 268, 268, 268, 268, 268, 308, 308, 308, 308, 308, 308, 311, 308, 307, 296, 296, 296, 296, 296, 296, 296, 296, 296, 296, 268, 312, 313, 313, 313, 311, 311, 311, 314, 315, 314, 316, 315, 315, 317, 307, 307, 318, 277, 318, 319, 320, 320, 320, 320, 321, 321, 321, 312, 322, 323, 324, 325, 325, 325, 325, 325, 277, 277, 277, 277, 277, 277, 277, 277, 277, 277, 277, 277, 277, 277];
var SALVAJES_BOUNDLESS = [113, 152, 154, 155, 157, 158, 160, 161, 175, 176, 178, 180, 181, 182, 195, 196, 197, 200, 201, 202, 203, 205, 206, 207, 208, 228, 230, 231, 232, 233, 234, 238, 255, 317, 319, 321, 324, 325, 326, 329, 331, 333, 334, 335, 337, 339, 340, 341, 342, 345, 346, 348, 365, 368, 370, 374, 376, 378, 383, 385, 387, 437, 445, 446, 456, 457, 461, 462, 474, 475, 495, 496, 497, 498, 499, 500, 503, 504, 505, 506, 507, 508, 510, 511, 512, 513, 514, 515, 516, 531, 532, 533, 534, 535, 536, 537, 538, 539, 540, 541, 542, 551, 565, 569, 570, 571, 572, 584, 587, 588, 589, 590, 591, 592, 593, 594, 595, 596, 609, 610, 611, 612, 613, 614, 616, 617, 619, 620, 621, 622, 623, 624, 625, 635, 636, 1027, 1032, 1033, 1036, 1037, 1039, 1041, 1042, 1043, 1045, 1046, 1048, 1049, 1050, 1052, 1054, 1092, 1093, 1108, 1109, 1113, 1114, 1115, 1120, 1123, 1124, 1129, 1168, 1178, 1179, 1204, 1207, 1208, 1209, 1210, 1211, 1212, 1213, 1214, 1215, 1218, 1219, 1220, 1221, 1222, 1223, 1224, 1225, 1227, 1228, 1234, 1238, 1239, 1240, 1241, 1246, 1247, 1249, 1250, 1251, 1252, 1257];
var ESPECIES_BOUNDLESS = { "710": "Froakie", "711": "Frogadier", "712": "Greninja", "713": "Fletchling", "714": "Fletchindr", "715": "Talonflame", "716": "Flabébé", "717": "Floette", "718": "Florges", "719": "Pancham", "720": "Pangoro", "721": "Cutiefly", "722": "Ribombee", "723": "Rockruff", "724": "Lycanroc", "725": "Skwovet", "726": "Greedent", "727": "Obstagoon", "728": "Nymble", "729": "Lokix", "730": "Pawmi", "731": "Pawmo", "732": "Pawmot", "733": "Smoliv", "734": "Dolliv", "735": "Arboliva", "736": "Clodsire", "737": "Skrelp", "738": "Dragalge", "739": "Dewpider", "740": "Araquanid", "741": "Wimpod", "742": "Golisopod", "743": "Chewtle", "744": "Drednaw", "745": "Arrokuda", "746": "Barrskewda", "747": "Tadbulb", "748": "Bellibolt", "749": "Wiglett", "750": "Wugtrio", "751": "Skiddo", "752": "Gogoat", "753": "Mudbray", "754": "Mudsdale", "755": "Rookidee", "756": "Corvsquire", "757": "Corvknight", "758": "Nickit", "759": "Thievul", "760": "Lechonk", "761": "Oinkologne", "762": "Tarountula", "763": "Spidops", "764": "Fidough", "765": "Dachsbun", "766": "Wattrel", "767": "Kilwattrel", "768": "Dhelmise", "769": "Bunnelby", "770": "Diggersby", "771": "Wooloo", "772": "Dubwool", "773": "Yamper", "774": "Boltund", "775": "Spritzee", "776": "Aromatisse", "777": "Yungoos", "778": "Gumshoos", "779": "Pyukumuku", "780": "Varoom", "781": "Revavroom", "782": "Swirlix", "783": "Slurpuff", "784": "Rolycoly", "785": "Carkol", "786": "Coalossal", "787": "Dedenne", "788": "Pikipek", "789": "Trumbeak", "790": "Toucannon", "791": "Grubbin", "792": "Charjabug", "793": "Vikavolt", "794": "Silicobra", "795": "Sandaconda", "796": "Snom", "797": "Frosmoth", "798": "Nacli", "799": "Naclstack", "800": "Garganacl", "801": "Litleo", "802": "Pyroar", "803": "Helioptile", "804": "Heliolisk", "805": "Tandemaus", "806": "Maushold", "807": "Stufful", "808": "Bewear", "809": "Chespin", "810": "Quilladin", "811": "Chesnaught", "812": "Fennekin", "813": "Braixen", "814": "Delphox", "815": "Inkay", "816": "Malamar", "817": "Klawf", "818": "Comfey", "819": "Salandit", "820": "Salazzle", "821": "Mareanie", "822": "Toxapex", "823": "Bruxish", "824": "Perrserker", "825": "Clobbopus", "826": "Grapploct", "827": "Cufant", "828": "Copperajah", "829": "Toxel", "830": "Toxtricity", "831": "Charcadet", "832": "Armarouge", "833": "Ceruledge", "834": "Tinkatink", "835": "Tinkatuff", "836": "Tinkaton", "837": "Overqwil", "838": "Fomantis", "839": "Lurantis", "840": "Hatenna", "841": "Hattrem", "842": "Hatterene", "843": "Noibat", "844": "Noivern", "845": "Sizzlipede", "846": "Centskorch", "847": "Klefki", "848": "Togedemaru", "849": "Shroodle", "850": "Grafaiai", "851": "Glimmet", "852": "Glimmora", "853": "Sneasler", "854": "Impidimp", "855": "Morgrem", "856": "Grimmsnarl", "857": "Bombirdier", "858": "Toedscool", "859": "Toedscruel", "860": "Clauncher", "861": "Clawitzer", "862": "Gossifleur", "863": "Eldegoss", "864": "Falinks", "865": "Cramorant", "866": "Pincurchin", "867": "Espurr", "868": "Meowstic", "869": "Maschiff", "870": "Mabosstiff", "871": "Morelull", "872": "Shiinotic", "873": "Mimikyu", "874": "Goomy", "875": "Sliggoo", "876": "Goodra", "877": "Indeedee", "878": "Orthworm", "879": "Carbink", "880": "Sandygast", "881": "Bramblin", "882": "Applin", "883": "Scatterbug", "884": "Spewpa", "885": "Vivillon", "886": "Rellor", "887": "Blipbug", "888": "Dottler", "889": "Orbeetle", "890": "Morpeko", "891": "Flittle", "892": "Espathra", "893": "Cyclizar", "894": "Tyrunt", "895": "Tyrantrum", "896": "Sinistea", "897": "Poltegeist", "898": "Bounsweet", "899": "Steenee", "900": "Tsareena", "901": "Honedge", "902": "Doublade", "903": "Aegislash", "904": "Gimmighoul", "905": "Gholdengo", "906": "Rabsca", "907": "Crabrawler", "908": "Crabmnable", "909": "Passimian", "910": "Scorbunny", "911": "Raboot", "912": "Cinderace", "913": "Milcery", "914": "Alcremie", "915": "Furfrou", "916": "Pumpkaboo", "917": "Gourgeist", "918": "Phantump", "919": "Trevenant", "920": "Capsakid", "921": "Scovillain", "922": "Hawlucha", "923": "Sylveon", "924": "Farigiraf", "925": "Flamigo", "926": "Greavard", "927": "Houndstone", "928": "Minior", "929": "Oricorio", "930": "Squawkbily", "931": "Turtonator", "932": "Duraludon", "933": "Komala", "934": "Dreepy", "935": "Drakloak", "936": "Dragapult", "937": "Finizen", "938": "Palafin", "939": "Wishiwashi", "940": "Dondozo", "941": "Tatsugiri", "942": "Jangmo-o", "943": "Hakamo-o", "944": "Kommo-o", "945": "Eiscue", "946": "Drampa", "947": "Binacle", "948": "Barbaracle", "949": "Veluza", "950": "Bergmite", "951": "Avalugg", "952": "Flapple", "953": "Appletun", "954": "Kingambit", "955": "Cetitan", "956": "Arctovish", "957": "Dracovish", "958": "Basculgion", "959": "Spectrier", "960": "Yveltal", "961": "Tapu Lele", "962": "Urshifu", "963": "Amaura", "964": "Aurorus", "965": "Eternatus", "966": "Tapu Fini", "967": "Diancie", "968": "Munkidori", "969": "Tapu Bulu", "970": "Silvally", "971": "Marshadow", "972": "Glastrier", "973": "Kleavor", "974": "Pheromosa", "975": "Decidueye", "976": "Palossand", "977": "Rowlet", "978": "Dartrix", "979": "Litten", "980": "Torracat", "981": "Incineroar", "982": "Popplio", "983": "Brionne", "984": "Primarina", "985": "Grookey", "986": "Thwackey", "987": "Rillaboom", "988": "Sobble", "989": "Drizzile", "990": "Inteleon", "991": "Sprigatito", "992": "Floragato", "993": "Meowscrada", "994": "Fuecoco", "995": "Crocalor", "996": "Skeledirge", "997": "Quaxly", "998": "Quaxwell", "999": "Quaquaval", "1000": "Xerneas", "1001": "Solgaleo", "1002": "Lunala", "1003": "Zacian", "1004": "Zamazenta", "1005": "Baxcalibur", "1006": "Koraidon", "1007": "Miraidon", "1008": "Zygarde", "1009": "Wyrdeer", "1010": "Annihilape", "1011": "Ursaluna", "1012": "Tapu Koko", "1013": "Magearna", "1014": "Wo-Chien", "1015": "Ting-Lu", "1016": "Chi-Yu", "1017": "Buzzwole", "1018": "Nihilego", "1019": "Sirfetch'd", "1020": "Archaludon", "1021": "Volcanion", "1022": "Oranguru", "1023": "Cursola", "1024": "Mr. Rime", "1025": "Dracozolt", "1026": "Arctozolt", "1027": "Frigibax", "1028": "Arctibax", "1029": "Fezandipti", "1030": "Enamorus", "1031": "Dudnsparce", "1032": "Zeraora", "1033": "Cetoddle", "1034": "Dipplin", "1035": "Sinistcha", "1036": "Hydrapple", "1037": "Xurkitree", "1038": "Celesteela", "1039": "Kartana", "1040": "Guzzlord", "1041": "Poipole", "1042": "Naganadel", "1043": "Stakataka", "1044": "Blacphalon", "1045": "Meltan", "1046": "Melmetal", "1047": "Zarude", "1048": "Calyrex", "1049": "Bramblghst", "1050": "Poltchgist", "1051": "Ogerpon", "1052": "Cosmog", "1053": "Cosmoem", "1054": "Necrozma", "1055": "Colmilargo", "1056": "Colagrito", "1057": "Furioseta", "1058": "Melenalet.", "1059": "Reptalada", "1060": "Pelarena", "1061": "Bramaluna", "1062": "Ondulagua", "1063": "Flamariete", "1064": "Electrof.", "1065": "Hoopa", "1066": "Cód. Cero", "1067": "Runerigus", "1068": "Stonjorner", "1069": "Kubfu", "1070": "Regieleki", "1071": "Regidrago", "1072": "Ferrodada", "1073": "Ferrosaco", "1074": "Ferropalm.", "1075": "Ferrocu.", "1076": "Ferropol.", "1077": "Ferropúas", "1078": "Chien-Pao", "1079": "Ferropld.", "1080": "Ferroverd.", "1081": "Okidogi", "1082": "Ferromole", "1083": "Ferrotesta", "1084": "Terapagos", "1085": "Pecharunt" };
var OBJETOS_BOUNDLESS = { "639": "Gengarita", "640": "Gardevoirita", "641": "Ampharosita", "642": "Venusaurita", "643": "Charizardita X", "644": "Blastoisita", "645": "Mewtwoita X", "646": "Mewtwoita Y", "647": "Blazikenita", "648": "Medichamita", "649": "Houndoomita", "650": "Aggronita", "651": "Banettita", "652": "Tyranitarita", "653": "Scizorita", "654": "Pinsirita", "655": "Aerodactylita", "656": "Lucarita", "657": "Abomasnowita", "658": "Kangaskhanita", "659": "Gyaradosita", "660": "Absolita", "661": "Charizardita Y", "662": "Alakazamita", "663": "Heracrossita", "664": "Mawilita", "665": "Manectricita", "666": "Garchompita", "667": "Latiasita", "668": "Latiosita", "669": "Swampertita", "670": "Sceptilita", "671": "Sableynita", "672": "Altarianita", "673": "Galladita", "674": "Audinita", "675": "Metagrossita", "676": "Sharpedonita", "677": "Slowbronita", "678": "Steelixita", "679": "Pidgeotita", "680": "Glalita", "681": "Diancita", "682": "Cameruptita", "683": "Lopunnita", "684": "Salamencita", "685": "Beedrillita", "686": "Clefablita", "687": "Victreebelita", "688": "Starmita", "689": "Dragonitita", "690": "Meganiumita", "691": "Feraligatrita", "692": "Skarmorita", "693": "Froslassita", "694": "Heatranita", "695": "Darkrainita", "696": "Emboarita", "697": "Excadrillita", "698": "Scolipedita", "699": "Scraftita", "700": "Eelektrossita", "701": "Chandelurita", "702": "Chesnaughtita", "703": "Delphoxita", "704": "Greninjanita", "705": "Pyroarita", "706": "Floettita", "707": "Malamarita", "708": "Barbaraclita", "709": "Dragalgita", "710": "Hawluchanita", "711": "Zygardita", "712": "Drampanita", "713": "Zeraoranita", "714": "Falinksita", "715": "Raichunita X", "716": "Raichunita Y", "717": "Chimechita", "718": "Absolita Z", "719": "Staraptorita", "720": "Garchompita Z", "721": "Lucarita Z", "722": "Golurkita", "723": "Meowsticita", "724": "Crabominablita", "725": "Golisopodita", "726": "Magearnita", "727": "Scovillainita", "728": "Baxcaliburita", "729": "Tatsugirita", "730": "Glimmoranita", "731": "Cordón Unión", "732": "Saquito Fragante", "733": "Dulce de Nata", "734": "Manzana Ácida", "735": "Manzana Dulce", "736": "Manzana Melosa", "737": "Metal Compuesto", "738": "Armadura Auspiciosa", "739": "Armadura Maldita", "740": "Piedra Hielo", "741": "Bloque de Turba", "742": "Energía Potenciadora", "743": "Mineral Negro", "744": "Tetera Agrietada", "745": "Cuenco Mediocre", "746": "Confite Fresa", "747": "Moneda de Gimmighoul", "748": "Manuscrito Sombras", "749": "Menta Huraña", "750": "Menta Firme", "751": "Menta Pícara", "752": "Menta Audaz", "753": "Menta Osada", "754": "Menta Agitada", "755": "Menta Floja", "756": "Menta Plácida", "757": "Menta Modesta", "758": "Menta Afable", "759": "Menta Alocada", "760": "Menta Mansa", "761": "Menta Serena", "762": "Menta Amable", "763": "Menta Cauta", "764": "Menta Grosera", "765": "Menta Miedosa", "766": "Menta Activa", "767": "Menta Alegre", "768": "Menta Ingenua", "769": "Menta Seria", "770": "Cápsula Habilidad", "771": "Parche Habilidad", "772": "Gran Diamansfera", "773": "Gran Lustresfera", "774": "Espada Oxidada", "775": "Escudo Oxidado", "776": "Máscara Fuente", "777": "Máscara Horno", "778": "Máscara Cimiento", "779": "Máscara Turquesa", "780": "Vasija Castigo", "781": "Disco Lucha", "782": "Disco Volador", "783": "Disco Veneno", "784": "Disco Tierra", "785": "Disco Roca", "786": "Disco Bicho", "787": "Disco Fantasma", "788": "Disco Acero", "789": "Disco Fuego", "790": "Disco Agua", "791": "Disco Planta", "792": "Disco Eléctrico", "793": "Disco Psíquico", "794": "Disco Hielo", "795": "Disco Dragón", "796": "Disco Siniestro", "797": "Disco Hada", "798": "Tabla Duende", "799": "Necrosol", "800": "Necroluna", "801": "Necrosol", "802": "Necroluna", "803": "Cubresuelos", "804": "Riendas Unión", "805": "Riendas Unión", "806": "Néctar Rojo", "807": "Néctar Amarillo", "808": "Néctar Rosa", "809": "Néctar Violeta", "810": "Manuscrito Aguas", "811": "Chapa Plateada", "812": "Chapa Dorada", "813": "Chaleco Asalto", "814": "Botas Gruesas", "815": "Seguro Debilidad", "816": "Gafa Protectora", "817": "Brazal Galanuez", "818": "Corona Galanuez", "819": "Semilla Electro", "820": "Semilla Psique", "821": "Semilla Bruma", "822": "Semilla Hierba", "823": "Mochi Reinicio", "824": "Hierba Copia", "850": "Pikachunita G", "851": "Machampita G", "852": "Snorlaxita G", "853": "Eeveeíta G", "854": "Charizardita G", "855": "Butterfreeíta G", "856": "Venusaurita G", "857": "Blastoisita G", "858": "Meowthita G", "859": "Gengarita G", "860": "Kinglerita G", "861": "Laprasita G", "862": "Garbodorita G", "863": "Melmetalita G", "864": "Rillaboomita G", "865": "Cinderacita G", "866": "Inteleonita G", "867": "Corviknightita G", "868": "Orbeetlita G", "869": "Drednawita G", "870": "Coalossalita G", "871": "Sandacondita G", "872": "Hatterenita G", "873": "Duraludonita G", "874": "Centiskorchita G", "875": "Grimmsnarlita G", "876": "Copperajita G", "877": "Toxtricita G", "878": "Urshifita G", "879": "Alcremita G", "880": "Terapagosita", "881": "Traje roquera", "882": "Traje aristócrata", "883": "Traje superstar", "884": "Traje erudita", "885": "Traje enmascarada", "886": "Ultranecrostal Z", "887": "Carameloraro ∞", "1000": "Galette Luminalia", "1001": "Piedra Activadora", "1002": "Carta del Prof. Oak", "1003": "Pase Monte Plateado", "1004": "Mapa Viejo", "1024": "MT96", "1025": "MT97", "1026": "MT98", "1027": "MT99", "1028": "MT100", "1029": "MT101", "1030": "MT102", "1031": "MT103", "1032": "MT104", "1033": "MT105", "1034": "MT106", "1035": "MT107", "1036": "MT108", "1037": "MT109", "1038": "MT110", "1039": "MT111", "1040": "MT112", "1041": "MT113", "1042": "MT114", "1043": "MT115", "1044": "MT116", "1045": "MT117", "1046": "MT118", "1047": "MT119", "1048": "MT120", "1049": "MT121", "1050": "MT122", "1051": "MT123", "1052": "MT124", "1053": "MT125", "1054": "MT126", "1055": "MT127", "1056": "MT128", "1057": "MT129", "1058": "MT130", "1059": "MT131", "1060": "MT132", "1061": "MT133", "1062": "MT134", "1063": "MT135", "1064": "MT136", "1065": "MT137", "1066": "MT138", "1067": "MT139", "1068": "MT140", "1069": "MT141", "1070": "MT142", "1071": "MT143", "1072": "MT144", "1073": "MT145", "1074": "MT146", "1075": "MT147", "1076": "MT148", "1077": "MT149", "1078": "MT150", "1079": "MT151", "1080": "MT152", "1081": "MT153", "1082": "MT154", "1083": "MT155", "1084": "MT156", "1085": "MT157", "1086": "MT158", "1087": "MT159", "1088": "MT160", "1089": "MT161", "1090": "MT162", "1091": "MT163", "1092": "MT164", "1093": "MT165", "1094": "MT166", "1095": "MT167", "1096": "MT168", "1097": "MT169", "1098": "MT170", "1099": "MT171", "1100": "MT172", "1101": "MT173", "1102": "MT174", "1103": "MT175", "1104": "MT176", "1105": "MT177", "1106": "MT178", "1107": "MT179", "1108": "MT180", "1109": "MT181", "1110": "MT182", "1111": "MT183", "1112": "MT184", "1113": "MT185", "1114": "MT186", "1115": "MT187", "1116": "MT188", "1117": "MT189", "1118": "MT190", "1119": "MT191", "1120": "MT192", "1121": "MT193", "1122": "MT194", "1178": "MO07" };

// docs/js/nucleo/datos-editor.js
var LETRAS4 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿŒœŞşªº���$¡¿!?,.�･/‘'“”„«»()♂♀+-*#=&~:;����������@�%����������� ���������°�＿��";

// docs/js/nucleo/letras3.js
var LETRAS3 = " ÀÁÂÇÈÉÊËÌ�ÎÏÒÓÔŒÙÚÛÑßàá�çèéêëì�îïòóôœùúûñºª�&+������=;��������������������������¿¡�������Í%()����������â������í���������������������<>��������������������������0123456789!?.-·…“”‘’♂♀¥,×/ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz▶:ÄÖÜäöü���������";

// docs/js/nucleo/datos-esm.js
var NACIONAL3 = [252, 253, 254, 255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 290, 291, 292, 276, 277, 285, 286, 327, 278, 279, 283, 284, 320, 321, 300, 301, 352, 343, 344, 299, 324, 302, 339, 340, 370, 341, 342, 349, 350, 318, 319, 328, 329, 330, 296, 297, 309, 310, 322, 323, 363, 364, 365, 331, 332, 361, 362, 337, 338, 298, 325, 326, 311, 312, 303, 307, 308, 333, 334, 360, 355, 356, 315, 287, 288, 289, 316, 317, 357, 293, 294, 295, 366, 367, 368, 359, 353, 354, 336, 335, 369, 304, 305, 306, 351, 313, 314, 345, 346, 347, 348, 280, 281, 282, 371, 372, 373, 374, 375, 376, 377, 378, 379, 382, 383, 384, 380, 381, 385, 386, 358];
var HABILIDADES3 = [[0, 0], [65, 0], [65, 0], [65, 0], [66, 0], [66, 0], [66, 0], [67, 0], [67, 0], [67, 0], [19, 0], [61, 0], [14, 0], [19, 0], [61, 0], [68, 0], [51, 0], [51, 0], [51, 0], [50, 62], [50, 62], [51, 0], [51, 0], [22, 61], [22, 61], [9, 0], [9, 0], [8, 0], [8, 0], [38, 0], [38, 0], [38, 0], [38, 0], [38, 0], [38, 0], [56, 0], [56, 0], [18, 0], [18, 0], [56, 0], [56, 0], [39, 0], [39, 0], [34, 0], [34, 0], [34, 0], [27, 0], [27, 0], [14, 0], [19, 0], [8, 71], [8, 71], [53, 0], [7, 0], [6, 13], [6, 13], [72, 0], [72, 0], [22, 18], [22, 18], [11, 6], [11, 6], [11, 6], [28, 39], [28, 39], [28, 39], [62, 0], [62, 0], [62, 0], [34, 0], [34, 0], [34, 0], [29, 64], [29, 64], [69, 5], [69, 5], [69, 5], [50, 18], [50, 18], [12, 20], [12, 20], [42, 5], [42, 5], [51, 39], [50, 48], [50, 48], [47, 0], [47, 0], [1, 60], [1, 60], [75, 0], [75, 0], [26, 0], [26, 0], [26, 0], [69, 5], [15, 0], [15, 0], [52, 75], [52, 75], [43, 9], [43, 9], [34, 0], [34, 0], [69, 31], [69, 31], [7, 0], [51, 0], [20, 12], [26, 0], [26, 0], [31, 69], [31, 69], [30, 32], [34, 0], [48, 0], [33, 0], [38, 0], [33, 41], [33, 41], [35, 30], [35, 30], [43, 0], [68, 0], [12, 0], [9, 0], [49, 0], [52, 0], [22, 0], [33, 0], [22, 0], [11, 75], [7, 0], [50, 0], [11, 0], [10, 0], [18, 0], [36, 0], [33, 75], [33, 75], [33, 4], [33, 4], [69, 46], [17, 47], [46, 0], [46, 0], [46, 0], [61, 0], [61, 0], [39, 0], [46, 0], [28, 0], [65, 0], [65, 0], [65, 0], [66, 0], [66, 0], [66, 0], [67, 0], [67, 0], [67, 0], [50, 51], [50, 51], [15, 51], [15, 51], [68, 48], [68, 48], [68, 15], [68, 15], [39, 0], [10, 35], [10, 35], [9, 0], [56, 0], [56, 0], [55, 32], [55, 32], [28, 48], [28, 48], [9, 0], [9, 0], [9, 0], [34, 0], [47, 37], [47, 37], [5, 69], [11, 6], [34, 0], [34, 0], [34, 0], [50, 53], [34, 0], [34, 0], [3, 14], [6, 11], [6, 11], [28, 0], [28, 0], [15, 0], [12, 20], [26, 0], [26, 0], [23, 0], [39, 48], [5, 0], [5, 0], [32, 50], [52, 8], [69, 5], [22, 50], [22, 22], [38, 33], [68, 0], [5, 0], [68, 62], [39, 51], [53, 0], [62, 0], [40, 49], [40, 49], [12, 0], [12, 0], [55, 30], [55, 0], [21, 0], [72, 55], [33, 11], [51, 5], [48, 18], [48, 18], [33, 0], [53, 0], [5, 0], [36, 0], [22, 0], [20, 0], [62, 0], [22, 0], [12, 0], [9, 0], [49, 0], [47, 0], [30, 32], [46, 0], [46, 0], [46, 0], [62, 0], [61, 0], [45, 0], [46, 0], [46, 0], [30, 0], [65, 0], [65, 0], [65, 0], [66, 0], [66, 0], [66, 0], [67, 0], [67, 0], [67, 0], [50, 0], [22, 0], [53, 0], [53, 0], [19, 0], [61, 0], [68, 0], [61, 0], [19, 0], [33, 44], [33, 44], [33, 44], [34, 48], [34, 48], [34, 48], [62, 0], [62, 0], [51, 0], [51, 0], [28, 36], [28, 36], [28, 36], [33, 0], [22, 0], [27, 0], [27, 0], [54, 0], [72, 0], [54, 0], [14, 0], [3, 0], [25, 0], [43, 0], [43, 0], [43, 0], [47, 62], [47, 62], [47, 37], [5, 42], [56, 0], [56, 0], [51, 0], [52, 22], [5, 69], [5, 69], [5, 69], [74, 0], [74, 0], [9, 31], [9, 31], [57, 0], [58, 0], [35, 68], [12, 0], [30, 38], [64, 60], [64, 60], [24, 0], [24, 0], [41, 12], [41, 12], [12, 0], [40, 0], [73, 0], [47, 20], [47, 20], [20, 0], [52, 71], [26, 26], [26, 26], [8, 0], [8, 0], [30, 0], [30, 0], [17, 0], [61, 0], [26, 0], [26, 0], [12, 0], [12, 0], [52, 75], [52, 75], [26, 0], [26, 0], [21, 0], [21, 0], [4, 0], [4, 0], [33, 0], [63, 0], [59, 0], [16, 0], [15, 0], [15, 0], [26, 0], [46, 0], [34, 0], [26, 0], [46, 0], [23, 0], [39, 0], [39, 0], [47, 0], [47, 0], [47, 0], [75, 0], [33, 0], [33, 0], [33, 69], [33, 0], [69, 0], [69, 0], [22, 0], [29, 0], [29, 0], [29, 0], [29, 0], [29, 0], [29, 0], [26, 0], [26, 0], [2, 0], [70, 0], [76, 0], [32, 0], [46, 0]];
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
var EXTENSIONES = Object.values(CONSOLAS).map((c) => c.ext).join();

// docs/js/nucleo/gen3.js
var TAM_CAJA3 = 80;
var TAM_EQUIPO3 = 100;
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
var JUGADOR = 0;
var JUEGO = 4096;
var CAJAS = 20480;
var FIN = 54224;
function mochila(b, P, alJuego) {
  const clave = u32(b, P.clave), pasar = alJuego ? objetoAlJuego : objetoDeJuego;
  p32(b, P.dinero, (u32(b, P.dinero) ^ clave) >>> 0);
  for (let i = 0, o = P.mochila[0]; i < P.mochila[1]; i++, o += 4) {
    p16(b, o, pasar(u16(b, o)));
    p16(b, o + 2, u16(b, o + 2) ^ clave & 65535);
  }
  for (let i = 0, o = P.pc[0]; i < P.pc[1]; i++, o += 4) p16(b, o, pasar(u16(b, o)));
}
var RAPIDA = 262144;
var GRANDE = 33554432;
var dentro = (p, n) => p >= GRANDE && p + n <= GRANDE + RAPIDA && !(p & 3);
var CAJAS_TAM = 33744;
var sonPunteros = (a, b, c, M) => a - b === M.separa[0] && c - a === M.separa[1] && dentro(b, M.separa[0]) && dentro(c, CAJAS_TAM);
var MEMORIAS = Object.values(JUEGOS).filter((j) => j.gen === 3).map((j) => j.partida.memoria);
var estan = (h, base, M) => {
  const o = base + RAPIDA + M.punteros;
  return sonPunteros(u32(h, o), u32(h, o + 4), u32(h, o + 8), M);
};
function mirarRam3(ram, P) {
  const M = P.memoria;
  if (!estan(ram, 0, M)) return null;
  if (M.resumen && ram[M.resumen] > 1) return { resumen: true };
  if (M.enJuego && !u32(ram, RAPIDA + M.enJuego)) return null;
  const o = RAPIDA + M.punteros, b = new Uint8Array(FIN), trae = (i, n, a) => {
    const p = u32(ram, o + i * 4) - GRANDE;
    b.set(ram.subarray(p, p + n), a);
  };
  trae(0, P.tamJuego, JUEGO);
  trae(1, P.tamJugador, JUGADOR);
  trae(2, CAJAS_TAM, CAJAS);
  mochila(b, P, false);
  const cuantos = ram[M.cuantos], guardados = b[P.equipo - 4];
  if (cuantos > 6 || guardados && !cuantos) return null;
  b[P.equipo - 4] = cuantos;
  b.set(ram.subarray(M.equipo, M.equipo + 600), P.equipo);
  const enCombate = ram[RAPIDA + M.enCombate] >> 1 & 1, tipo = u32(ram, M.tipo);
  return { b, combate: enCombate ? { tipo, quienes: tipo & 8 ? [.../* @__PURE__ */ new Set([u16(ram, M.rivales), tipo & 32768 ? u16(ram, M.rivales + 2) : 0])].filter(Boolean) : [] } : null };
}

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
var MAX_MOTE = 10;
function leerMote(c, gen) {
  let r = "";
  for (let i = 0; i < MAX_MOTE; i++) {
    const x = c[72 + i * 2] | c[73 + i * 2] << 8;
    if (x === 65535 || !x && gen !== 3) break;
    r += gen === 5 ? String.fromCharCode(x) : (gen === 3 ? LETRAS3[x] : LETRAS4[x - 289]) || "�";
  }
  return r;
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
var NUMERO = new Map([...ESPECIES.map((t, n) => [t, n]), ...Object.entries(ESPECIES_BOUNDLESS).map(([n, t]) => [t, +n])].filter(([t]) => t));
var OBJETOS3 = Object.fromEntries("121 Carta Naranja|122 Carta Puerto|123 Carta Brillo|124 Carta Imán|125 Carta Madera|126 Carta Ola|127 Carta Imagen|128 Carta Sombra|129 Carta Tropical|130 Carta Sueño|131 Carta Fabulosa|132 Carta Retro|259 Bici Carrera|260 Monedero|261 Buscaobjetos|262 Caña Vieja|263 Caña Buena|264 Supercaña|265 Ticket Barco|266 Pase Concurso|268 Cubo Wailmer|269 Piezas Devon|270 Saco Hollín|271 Llave Sótano|272 Bici Acrobática|273 Tubo Pokécubos|274 Carta|275 Ticket Eón|276 Esfera Roja|277 Esfera Azul|278 Escáner|279 Gafas Aislantes|280 Meteorito|281 Llave Cabina 1|282 Llave Cabina 2|283 Llave Cabina 4|284 Llave Cabina 6|285 Llave Almacén|288 Detector Devon|349 Correo de Oak|350 Poké Flauta|351 Llave Secreta|352 Bono Bici|353 Dientes de Oro|355 Llave Magnética|356 Llave Ascensor|359 Scope Silph|360 Bicicleta|361 Mapa|362 Buscapelea|363 Memorín|364 Tubo MT-MO|365 Saco Bayas|366 Poké Tele|367 Tri-Ticket|368 Iris-Ticket|369 Té|370 Misti-Ticket|371 Ori-Ticket|372 Bote Polvos|373 Rubí|374 Zafiro|375 Signo Magma|376 Mapa Viejo".split("|").map((x) => {
  const [n, ...t] = x.split(" ");
  return [PROPIOS3 + +n, t.join(" ")];
}));
var AMPLIADOS = Object.fromEntries(Object.entries(OBJETOS_BOUNDLESS).map(([n, t]) => [objetoAmpliado(+n, JUEGOS.bb2.ampliado), t]));

// docs/js/nucleo/boundless.js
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
var FIRMA = letras("B2DEXEXT");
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

// docs/js/nucleo/partida.js
var PERFILES = Object.fromEntries(Object.entries(JUEGOS).map(([id, j]) => [id, { nombre: j.nombre, gen: j.gen, ...j.partida, zonas: j.rutas, salvajes: j.salvajes && new Set(j.salvajes), vencidos: j.vencidos, rivales: j.rivales, clases: j.clases, ampliado: j.ampliado, ...j.ampliado && { nCajas: 24 + j.ampliado.cajas[1] } }]));
var POR_CODIGO = Object.fromEntries(Object.entries(JUEGOS).flatMap(([id, j]) => j.codigos.map((c) => [c, id])));
var u162 = (b, o) => b[o] | b[o + 1] << 8;
var u322 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
var bits = (n) => {
  let c = 0;
  for (; n; n &= n - 1) c++;
  return c;
};
var tamEquipo = (gen) => gen === 3 ? TAM_EQUIPO3 : gen === 5 ? TAM_EQUIPO5 : TAM_EQUIPO4;
var bit = (b, o) => b[o >> 3] >> (o & 7) & 1;
var ULTIMO = { 3: 1376, 4: 536, 5: 638 };
function leerMochila(b, base, P, ext = null) {
  const r = {}, A2 = P.ampliado, ultimo = A2 ? A2.objetos.ultimo : ULTIMO[P.gen];
  for (let i = 0, o = base + P.mochila[0]; i < P.mochila[1]; i++, o += 4) {
    let objeto = u162(b, o);
    const n = u162(b, o + 2);
    if (!objeto) continue;
    if (objeto > ultimo || n < 1 || n > 999) return null;
    if (A2) objeto = objetoAmpliado(objeto, A2);
    r[objeto] = (r[objeto] || 0) + n;
  }
  if (ext?.mt >= 0) {
    for (let n = 0; n <= ultimo - A2.mt; n++) if (bit(b, ext.mt * 8 + n)) r[objetoAmpliado(A2.mt + n, A2)] = 1;
  }
  return r;
}
function ampliacionEn(ram, { memoria: M }) {
  const r = Object.fromEntries(Object.entries(M).map(([k, [hay, o]]) => [k, hay < ram.length && u322(ram, hay) === 1 ? o : -1]));
  return r.marcas < 0 && r.mt < 0 ? null : r;
}
function leerVencidos(b, base, P, ext) {
  if (P.ampliado) {
    const { vencidos: [desde, donde], propios: [primero, cuantos] } = P.ampliado, r2 = new Uint8Array(Math.ceil(P.vencidos[1] / 8)), suma = P.vencidos[0];
    for (let n = 0; n < P.vencidos[1]; n++) if (n < cuantos ? bit(b, base * 8 + suma + n) : n >= desde && ext?.variables >= 0 && bit(b, (ext.variables + donde) * 8 + n - desde)) r2[n >> 3] |= 1 << (n & 7);
    return r2;
  }
  const r = new Uint8Array(Math.ceil(P.vencidos[1] / 8)), o = base + (P.vencidos[0] >> 3), d = P.vencidos[0] & 7;
  for (let i = 0; i < r.length; i++) r[i] = u162(b, o + i) >> d;
  return r;
}
function leerGeneral(b, base, id, enMemoria = false, ext = null) {
  const P = PERFILES[id];
  const t = base + P.ent;
  const g = { perfil: id, gen: P.gen, medallasMax: P.medallasMax };
  if (P.gen === 3) {
    g.tid = u162(b, t + 10);
    g.sid = u162(b, t + 12);
    g.horas = u162(b, t + 14);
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
    g.dinero = u322(b, base + P.dinero);
    g.mochila = leerMochila(b, base, P);
    g.pos = `${g.mapa}:${u162(b, base + P.x)}:${u162(b, base + P.y)}`;
  } else if (P.gen === 4) {
    g.tid = u162(b, t + 16);
    g.sid = u162(b, t + 18);
    g.medallas = bits(b[t + 26]) + (id === "hgss" ? bits(b[t + 31]) : 0);
    if (JUEGOS[id].medallas) g.insignias = (b[t + 26] | (id === "hgss" ? b[t + 31] << 8 : 0)) << JUEGOS[id].medallas.primera;
    g.horas = u162(b, t + 34);
    g.min = b[t + 36];
    g.seg = b[t + 37];
    g.mapa = u162(b, base + P.mapa);
    g.lugar = P.zonas[g.mapa] || 0;
    g.hayPokemon = !!P.salvajes?.has(g.mapa);
    g.dinero = u322(b, t + 20);
    g.liga = !!(b[t + 29] & 1);
    g.mochila = leerMochila(b, base, P);
    g.pos = `${g.mapa}:${u162(b, base + P.x)}:${u162(b, base + P.y)}`;
  } else {
    g.tid = u162(b, t + 20);
    g.sid = u162(b, t + 22);
    g.medallas = bits(b[base + P.medallas]);
    g.liga = !!(b[base + (P.liga >> 3)] >> (P.liga & 7) & 1);
    g.horas = u162(b, t + 36);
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
    g.mapa = u162(b, base + P.mapa);
    g.lugar = P.zonas[g.mapa] || 0;
    g.hayPokemon = P.salvajes.has(g.mapa);
    g.dinero = u322(b, base + P.dinero);
    g.mochila = leerMochila(b, base, P, ext);
    g.pos = `${g.mapa}:${u322(b, base + P.pasos)}`;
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

// docs/js/nucleo/escaner.js
var POS_A = [0, 0, 0, 0, 0, 0, 1, 1, 2, 3, 2, 3, 1, 1, 2, 3, 2, 3, 1, 1, 2, 3, 2, 3];
var MUL = 1103515245;
var INC = 24691;
var SALTO = [0, 1, 2, 3].map((p) => {
  let m = 1, a = 0;
  for (let i = 0; i <= p * 16; i++) {
    a = Math.imul(a, MUL) + INC >>> 0;
    m = Math.imul(m, MUL) >>> 0;
  }
  return [m, a];
});
function escanear(ram, idPerfil, antes2 = null, conBloque = false) {
  if (PERFILES[idPerfil].gen === 3) return escanear3(ram, idPerfil, antes2);
  const P = PERFILES[idPerfil], gen = P.gen, A2 = P.ampliado, max = A2 ? A2.especies[1] : ULTIMA[gen], tam = tamEquipo(gen);
  const w = new Uint16Array(ram.buffer, ram.byteOffset, ram.byteLength >> 1);
  const fin = ram.length - tam >> 1;
  const mons = [], claros = [];
  for (let i = 0; i < fin; i += 2) {
    if (w[i + 2] !== 0) continue;
    const suma = w[i + 3];
    if (suma === 0) continue;
    const pid = (w[i] | w[i + 1] << 16) >>> 0;
    if (pid === 0) continue;
    const p = POS_A[barajado(pid)], s = SALTO[p], claro = w[i + 4 + p * 16];
    if (claro > 0 && claro <= max && w[i - 2] >= 1 && w[i - 2] <= 6) claros.push(i * 2);
    const x = claro ^ Math.imul(suma, s[0]) + s[1] >>> 16;
    if (x < 1 || x > max) continue;
    const m = leerPokemon(ram, i * 2, gen, false, false, A2);
    if (!m) continue;
    m.dir = i * 2;
    const e = leerPokemon(ram, i * 2, gen, true, false, A2);
    if (e) {
      m.nivel = e.nivel;
      m.ps = e.ps;
      m.psMax = e.psMax;
    }
    mons.push(m);
    i += (TAM_CAJA >> 1) - 2;
  }
  let general = null;
  const copias = [], ext = A2 ? ampliacionEn(ram, A2) : null;
  for (const dir of [...mons.filter((m) => m.ps !== null).map((m) => m.dir), ...claros]) {
    const base = dir - P.equipo;
    if (base < 0) continue;
    const lim = gen === 5 ? P.sumas : P.general;
    if (base + lim > ram.length) continue;
    const n = ram[dir - 4];
    if (n < 1 || n > 6) continue;
    const g2 = leerGeneral(ram, base, idPerfil, true, ext);
    if (!g2.coherente || !g2.equipo.some((q) => q.tid === g2.tid && q.sid === g2.sid)) continue;
    g2.base = base;
    copias.push(g2);
    if (!general || g2.tiempo > general.tiempo) general = g2;
  }
  const otra = general && antes2 && general.base !== antes2.base && (general.tiempo < antes2.tiempo || general.tiempo === antes2.tiempo && general.base > antes2.base);
  const g = antes2 && (!general || otra) ? leerGeneral(ram, antes2.base, idPerfil, true, ext) : null;
  const espera = !!general && conBloque && !ext;
  const ocupada = espera || !!g && g.tid === antes2.tid && g.sid === antes2.sid && g.numEquipo >= 1 && g.numEquipo <= 6 && Math.abs(g.tiempo - antes2.tiempo) < 60;
  const vaciada = !!otra && !ocupada;
  if (ocupada) general = null;
  const deOtra = (m) => copias.some((c) => c !== general && m.dir >= c.base + P.equipo && m.dir < c.base + P.equipo + 6 * tam);
  return { general, ocupada, vaciada, mons: general ? mons.filter((m) => !deOtra(m)) : mons, rivales: P.rivales && general ? RIVALES[P.rivales](ram, P) : [] };
}
var SIN_NUMERO = 205457666;
var CON_COMPANERO = 64;
var ID_COMPANERO = 61226;
function escanear3(ram, idPerfil, antes2) {
  const nada = (ocupada) => ({ general: null, ocupada, vaciada: false, mons: [], rivales: [] }), P = PERFILES[idPerfil], m = mirarRam3(ram, P);
  if (!m || m.resumen) return nada(!!m);
  const { b, combate } = m, { prestado, rival } = P.memoria, tipo = combate?.tipo || 0;
  if (tipo & prestado) return nada(true);
  const fantasma = (tipo & 40968) === 32768;
  const g = leerGeneral(b, 0, idPerfil, true);
  if (!g.tid && !g.sid && !g.tiempo) return nada(false);
  if (!g.coherente) return nada(!!antes2 && g.tid === antes2.tid && g.sid === antes2.sid);
  g.base = 0;
  g.equipo = g.equipo.filter((x, i) => x.id !== ID_COMPANERO && !(tipo & CON_COMPANERO && i > 2));
  g.numEquipo = g.equipo.length;
  const mons = g.equipo.map((x, i) => ({ ...x, dir: i }));
  if (combate && !fantasma) for (let i = 0; i < 6; i++) {
    const x = leerPokemon(ram, rival + i * 100, 3, true);
    if (!x) continue;
    if (tipo & 8 && x.tid === g.tid) x.tid ^= 1;
    mons.push({ ...x, lugar: 0, dir: 100 + i });
  }
  for (let i = 0; i < P.nCajas * 30; i++) {
    const x = leerPokemon(b, P.cajas + i * TAM_CAJA3, 3, false);
    if (x) mons.push({ ...x, dir: 1e3 + i });
  }
  return { general: g, ocupada: false, vaciada: false, mons, rivales: tipo & SIN_NUMERO ? [] : (combate?.quienes || []).filter((n) => n < P.vencidos[1]) };
}
function rivalesGen5(ram, P) {
  const w = new Uint32Array(ram.buffer, ram.byteOffset, ram.byteLength >> 2), r = /* @__PURE__ */ new Set();
  for (let i = 5; i < w.length - 13; i++) {
    if (w[i] !== 1600943202 || w[i + 1] !== 1970562419 || w[i + 2] !== 6499952) continue;
    if ((w[i - 5] & 65535) !== 21828 || w[i - 4] !== 68 || w[i + 11] >>> 24 !== 2) continue;
    if (w[i + 6] > 0 && w[i + 6] < P.vencidos[1] && w[i + 7] < P.clases) r.add(w[i + 6]);
  }
  return [...r].slice(0, 2);
}
var rivalesGen4 = (salto) => (ram, P) => {
  const w = new Uint32Array(ram.buffer, ram.byteOffset, ram.byteLength >> 2), DATOS = 13;
  for (let i = 0; i < w.length - 10 - 4 * DATOS; i++) {
    const a = w[i + 1];
    if (a >>> 24 !== 2 || w[i + 2] - a !== salto || w[i + 3] - a !== 2 * salto || w[i + 4] - a !== 3 * salto) continue;
    const [uno, dos] = [w[i + 7], w[i + 9]], suyos = ram[(i + 10 + DATOS) * 4 + 3];
    if (!(w[i] & 1) || w[i] > 65535 || w[i + 6] || !uno || uno >= P.vencidos[1] || dos >= P.vencidos[1] || suyos < 1 || suyos > 6) continue;
    return [.../* @__PURE__ */ new Set([uno, dos])].filter((n) => n);
  }
  return [];
};
var RIVALES = { gen5: rivalesGen5, hgss: rivalesGen4(2588), pt: rivalesGen4(1456) };

// docs/js/nucleo/trabajador.js
var antes = null;
onmessage = ({ data }) => {
  const ram = new Uint8Array(data.ram);
  let r = null, error = null;
  try {
    r = escanear(ram, data.perfil, antes, data.conBloque);
    antes = r.general || antes;
  } catch (e) {
    error = String(e);
  }
  postMessage({ r, error, ram: data.ram }, [data.ram]);
};
