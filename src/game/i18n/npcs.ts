import type { EmoteType, Language, NpcDef, SaveState } from '../types';
import { INGREDIENT_TEXT } from './items';
import { REGION_NAMES } from './world';

export const NPC_ROLES: Record<Language, Record<string, string>> = {
  id: {
    elder_rowan: 'Sesepuh Desa',
    baker_pip: 'Toko Roti Perapian',
    gardener_tessa: 'Ahli Botani',
    miller_bram: 'Penjaga Kincir & Tukang',
    kael_explorer: 'Penjelajah Pinus',
    guard_aldric: 'Pengawal Kerajaan',
    florist_mira: 'Penjual Bunga Pasar',
    smith_garrick: 'Pandai Besi Guild',
    bard_lyra: 'Musisi Keliling',
    ranger_soren: 'Penjaga Hutan Rimba',
    captain_orin: 'Kapten Pelabuhan',
    miner_doran: 'Penambang Kristal',
    shrine_hana: 'Penjaga Sakura',
    merchant_marco: 'Pedagang Keliling',
    shrine_elder: 'Tuan Rumah Panen',
    smith_torin: 'Pandai Besi Ironcrag',
    merchant_selene: 'Pedagang Kristal',
  },
  en: {
    elder_rowan: 'Village Keeper',
    baker_pip: 'Hearth Bakery',
    gardener_tessa: 'Botanist',
    miller_bram: 'Windmill & Builder',
    kael_explorer: 'Pinewood Explorer',
    guard_aldric: 'Royal Guard',
    florist_mira: 'Market Florist',
    smith_garrick: 'Guild Blacksmith',
    bard_lyra: 'Wandering Bard',
    ranger_soren: 'Forest Ranger',
    captain_orin: 'Harbor Captain',
    miner_doran: 'Crystal Miner',
    shrine_hana: 'Shrine Keeper',
    merchant_marco: 'Traveling Merchant',
    shrine_elder: 'Harvest Host',
    smith_torin: 'Ironcrag Blacksmith',
    merchant_selene: 'Crystal Merchant',
  },
  'ja-ro': {
    elder_rowan: 'Mura no Chōrou',
    baker_pip: 'Danro no Panya',
    gardener_tessa: 'Shokubutsu-gakusha',
    miller_bram: 'Fuusha to Daiku',
    kael_explorer: 'Mori no Tankenka',
    guard_aldric: 'Oushitsu Keibitai',
    florist_mira: 'Ichiba no Hanaya',
    smith_garrick: 'Guild no Kajiya',
    bard_lyra: 'Tabi no Gin’yuu Shijin',
    ranger_soren: 'Fukai Mori no Bannin',
    captain_orin: 'Minato no Senchou',
    miner_doran: 'Suishou no Koufu',
    shrine_hana: 'Sakura no Miko',
    merchant_marco: 'Tabi no Shounin',
    shrine_elder: 'Matsuri no Shisai',
    smith_torin: 'Ironcrag no Kajiya',
    merchant_selene: 'Suishou no Shounin',
  },
};

export function getLocalizedNpcDialog(
  npc: NpcDef,
  state: SaveState,
  lang: Language
): { lines: string[] } {
  if (npc.id === 'elder_rowan') {
    if (state.festivalComplete) {
      return {
        lines:
          lang === 'id'
            ? [
                'Lihat lentera hangat yang bersinar di seluruh Briarbrook! Malam Panen berhasil berkatmu.',
                'Silakan jalan-jalan, kumpulkan relik, atau ulangi kuali bonus Secret Glade demi 3 bintang!',
              ]
            : lang === 'ja-ro'
            ? [
                'Briarbrook no attakai lantern wo mite goran! Kimi no okage de Shukakusai ga sukuwareta yo.',
                'Omamori wo atsumetari, Secret Glade no bonus kama de 3boshi wo mezashitari shite ne!',
              ]
            : [
                'Look at those warm lanterns glowing over Briarbrook! Harvest Night is saved thanks to you.',
                'Feel free to roam, collect relics, or replay the Secret Glade bonus cauldron for 3 stars!',
              ],
      };
    }
    if (!state.craftedRecipes.includes('hearthfire_salve')) {
      return {
        lines:
          lang === 'id'
            ? [
                'Senja mulai tiba, apoteker muda! Perapian desa butuh racikan baru Salep Perapian Hangat.',
                'Kumpulkan Beri Surya dan Madu Hutan di alun-alun ini, lalu racik di kualimu samping pondok!',
              ]
            : lang === 'ja-ro'
            ? [
                'Mou yuugata da yo, wakai renkinjutsushi! Mura no danro ni Danro no Nankou ga hitsuyou na n da.',
                'Kono hiroba de Taiyou Berry to Yasei no Mitsu wo atsumete, goya no yoko no kama de tsukutte ne!',
              ]
            : [
                'Evening approaches, young apothecary! Our village hearths need a fresh batch of Hearthfire Salve.',
                'Gather a Sunberry and Wild Honey right here in the square, then brew at your cauldron beside the cottage!',
              ],
      };
    }
    if (!state.craftedRecipes.includes('sunglow_key')) {
      return {
        lines:
          lang === 'id'
            ? [
                'Harum sekali! Lentera alun-alun sudah menyala hangat.',
                'Berikutnya, kunjungi Herb Meadow (Barat) untuk relik waktu, lalu Old Mill Creek (Timur) untuk Kunci Alkimia Surya.',
              ]
            : lang === 'ja-ro'
            ? [
                'Ii kaori da! Hiroba no lantern ga mou attakaku tomotta yo.',
                'Tsugi wa Herb Meadow (Nishi) de jikan no omamori wo sagashite, Old Mill Creek (Higashi) de Hiyou no Renkin Kagi wo tsukurou.',
              ]
            : [
                'Lovely scent! The square lanterns are already glowing warm.',
                'Next, visit Herb Meadow (West) for a time-slowing relic, and Old Mill Creek (East) to brew the Sun-Glow Alchemy Key.',
              ],
      };
    }
    return {
      lines:
        lang === 'id'
          ? [
              'Kamu berhasil menempa Kunci Alkimia Surya! Gerbang utara menuju Sunbeam Shrine sudah terbuka lebar.',
              'Berangkatlah ke utara dan racik Eliksir Bintang Festival sebelum malam tiba!',
            ]
          : lang === 'ja-ro'
          ? [
              'Hiyou no Renkin Kagi ga dekita n da ne! Kita no Sunbeam Shrine no mon ga hiraita yo.',
              'Yoru ni naru mae ni kita e itte, Matsuri-boshi no Elixir wo tsukutte ne!',
            ]
          : [
              'You forged the Sun-Glow Alchemy Key! The northern gate to Sunbeam Shrine stands wide open.',
              'Head north and brew the Festival Star Elixir before dusk settles!',
            ],
    };
  }

  if (npc.id === 'baker_pip') {
    if (state.flags.sq_oven_solved) {
      return {
        lines:
          lang === 'id'
            ? [
                'Fuh, cerobongnya lancar dan rotiku kembali keemasan! Ambil koin dan Beri Surya segar di samping dindingku.',
              ]
            : lang === 'ja-ro'
            ? [
                'Fuu, entotsu ga tootte pan mo kon’gari yaketa yo! Kabe no soba no coin to Taiyou Berry wo motte itte ne.',
              ]
            : [
                'Whew, the flue is clear and the loaves are golden again! Take the coins and fresh Sunberry by my wall.',
              ],
      };
    }
    return {
      lines:
        lang === 'id'
          ? [
              'Aduh, gawat! Sakelar ventilasi toko rotiku ada di pelat batu sebelah timur sana.',
              'Bisa tolong dorong peti kayu itu ke atas pelat? Ada hadiah koin menantimu!',
            ]
          : lang === 'ja-ro'
          ? [
              'Taihen da! Panya no kanki switch wa higashi no ishi plate ni aru n da.',
              'Ano ki no hako wo plate no ue ni oshite kureru ka na? Orei ni coin wo ageru yo!',
            ]
          : [
              'Oh crumbs! My bakery vent switch is right over there on the east stone plate.',
              'Could you shove that wooden crate onto the plate for me? There’s a shiny reward in it for you!',
            ],
    };
  }

  if (npc.id === 'gardener_tessa') {
    if (state.craftedRecipes.includes('dewdrop_tonic')) {
      return {
        lines:
          lang === 'id'
            ? [
                'Pagar bunga mataharinya langsung terbuka! Sudah ambil Jam Pasir Kuningan kakekku di relung sana?',
                'Relik itu menambah 8 detik waktu racik di setiap papan — sangat membantu!',
              ]
            : lang === 'ja-ro'
            ? [
                'Himawari no kakine ga pittari hiraita ne! Oku no Shinchuu no Sunadokei wa hirotta?',
                'Subete no renkin de 8byou mo jikan ga nobiru kara sugoku benri da yo!',
              ]
            : [
                'The sunflower hedge parted right on cue! Did you grab my grandfather’s Brass Hourglass from the alcove?',
                'It slows the brewing timer by 8 full seconds—handy for tricky recipes!',
              ],
      };
    }
    if (state.flags.meadow_gate_open) {
      return {
        lines:
          lang === 'id'
            ? [
                'Dorongan yang mantap! Gerbang kebun beri sudah terbuka. Ambil Daun Bulan di dalam lalu racik Tonik Tumbuh Embun di kualiku!',
              ]
            : lang === 'ja-ro'
            ? [
                'Ii oshi-ppuri! Berry no mon ga aita yo. Naka de Tsuki no Ha wo hirotte, watashi no kama de Asatsuyu no Seichouyaku wo tsukutte ne!',
              ]
            : [
                'Nice push! The berry gate is open now. Grab a Moonleaf inside and brew Dewdrop Growth Tonic at my cauldron!',
              ],
      };
    }
    return {
      lines:
        lang === 'id'
          ? [
              'Selamat datang di Herb Meadow! Dorong peti kebun ke kanan menuju sakelar batu untuk membuka gerbang beri.',
              'Setelah punya Daun Bulan dan Beri Surya, racik Tonik Tumbuh Embun untuk membuka relik rahasia di balik bunga matahari!',
            ]
          : lang === 'ja-ro'
          ? [
              'Herb Meadow e youkoso! Hako wo migi no ishi switch ni oshite berry no mon wo akeyou.',
              'Tsuki no Ha to Taiyou Berry ga sorottara, Asatsuyu no Seichouyaku de himawari no oku no omamori wo hirakou!',
            ]
          : [
              'Welcome to Herb Meadow! Push the garden crate right onto the stone switch to pop open the berry patch gate.',
              'Once you have Moonleaf and a Sunberry, brew Dewdrop Growth Tonic to reveal a secret relic behind the sunflowers!',
            ],
    };
  }

  if (npc.id === 'miller_bram') {
    if (state.craftedRecipes.includes('sunglow_key')) {
      return {
        lines:
          lang === 'id'
            ? [
                'Kunci Alkimia Surya yang berkilau! Gerbang shrine di utara alun-alun kini terbuka.',
                'Aku juga membuka Jimat Kocokan di sebelah utaraku — memberi 1 Kocokan Garis gratis di awal setiap papan!',
              ]
            : lang === 'ja-ro'
            ? [
                'Pikapika no Hiyou no Renkin Kagi da! Hiroba no kita no shrine no mon ga mou hiraku yo.',
                'Kita no Awadate no Omamori mo akete oita yo — maikai saisho kara Line Whisk ga 1ko deru n da!',
              ]
            : [
                'A gleaming Sun-Glow Key! The shrine gate north of the square will swing open at your touch.',
                'And I unlocked my Whisk Charm just north of me—it puts a free Line Whisk on every alchemy board!',
              ],
      };
    }
    return {
      lines:
        lang === 'id'
          ? [
              'Kerja bagus membuka jembatan sungai! Kumpulkan Kristal Sungai dan Rempah Bara di tepi sini.',
              'Gunakan Alembic milikku untuk meracik Kunci Alkimia Surya dan menyalakan Sunbeam Shrine.',
            ]
          : lang === 'ja-ro'
          ? [
              'Hashi wo akete kurete arigatou! Kishi de Kawa no Suishou to Hokori Spice wo hirotte ne.',
              'Watashi no Joryuuki de Hiyou no Renkin Kagi wo tsukutte Sunbeam Shrine wo tomosou.',
            ]
          : [
              'Fine work clearing the creek bridge! Grab River Crystal and Ember Spice along the bank.',
              'Use my Millside Alembic to brew the Sun-Glow Alchemy Key and light up the Harvest Shrine.',
            ],
    };
  }

  if (npc.id === 'shrine_elder') {
    if (state.festivalComplete) {
      return {
        lines:
          lang === 'id'
            ? [
                'Malam Panen yang indah! Coba Sprint Master Apoteker di celah pinus sebelah timur untuk bintang tambahan.',
              ]
            : lang === 'ja-ro'
            ? [
                'Utsukushii Shukakusai da ne! Higashi no matsu no sukima de Master Kusuri Rush ni mo chousen shite mite ne.',
              ]
            : [
                'What a radiant Harvest Night! Try the Master Apothecary Rush tucked in the pine gap to the east for extra stars.',
              ],
      };
    }
    return {
      lines:
        lang === 'id'
          ? [
              'Ambil Bunga Bintang di dekat sini — bersama Kristal Sungai dan Daun Bulan — lalu racik Eliksir Bintang Festival di baskom.',
              'Cocokkan ubin di sebelah toples tertutup untuk membukanya sebelum waktu habis!',
            ]
          : lang === 'ja-ro'
          ? [
              'Chikaku no Hoshi no Hana to Kawa no Suishou, Tsuki no Ha wo atsumete, suiban de Matsuri-boshi no Elixir wo tsukurou.',
              'Jikan-gire no mae ni bin no tonari de match shite fuuin wo tokou!',
            ]
          : [
              'Gather a Star Blossom nearby—alongside River Crystal and Moonleaf—then brew the Festival Star Elixir in the basin.',
              'Match next to corked jam jars to crack them open before the timer runs out!',
            ],
    };
  }

  if (npc.id === 'kael_explorer') {
    if (state.flags.pinewood_chimes_solved) {
      return {
        lines:
          lang === 'id'
            ? [
                'Gema tiga nada yang indah! Harta kuno di tepi sumur sekarang terbuka untukmu.',
                'Aku juga sering ke alun-alun saat senja — mampir saja kalau butuh rumor baru!',
              ]
            : lang === 'ja-ro'
            ? [
                'Kirei na 3tsu no hibiki datta ne! Ido no soba no takara ga hiraita yo.',
                'Yuugata wa hiroba ni mo iru kara, mata uwasa wo kiki ni kite ne!',
              ]
            : [
                'What a clear three-note echo! The old cache by the well is open for you.',
                'I stroll over to Village Square at dusk — drop by anytime for fresh rumors!',
              ],
      };
    }
    return {
      lines:
        lang === 'id'
          ? [
              'Halo, apoteker! Aku Kael, penjelajah Hutan Pinus Berbisik.',
              'Tiga batu lonceng di sekitar Sumur Gema punya titik terukir: bunyikan sesuai urutan 1 → 2 → 3!',
            ]
          : lang === 'ja-ro'
          ? [
              'Yaa, renkinjutsushi! Boku wa Matsu no Mori no tankenka, Kael da.',
              'Yamabiko no Ido no mawari no 3tsu no ishi wo ten no junban (1 → 2 → 3) ni narashite mite!',
            ]
          : [
              'Hey there, apothecary! I’m Kael, wanderer of Whispering Pinewood.',
              'See those 3 chime stones around Echo Well? Strike them in carved dot order: 1 → 2 → 3!',
            ],
    };
  }

  if (npc.id === 'guard_aldric') {
    return {
      lines:
        lang === 'id'
          ? [
              'Salam hormat, apoteker! Kota Kerajaan Crownport selalu aman dalam pengawalanku.',
              'Kalau pedagang keliling Marco sedang singgah, jangan lupa cek barang langka di karavannya!',
            ]
          : lang === 'ja-ro'
          ? [
              'Keirei, renkinjutsushi! Outo Crownport no anzen wa watashi ni makasero.',
              'Tabi no shounin Marco ga kite iru toki wa, mezurasii shina wo check shite mite kure!',
            ]
          : [
              'Hail, apothecary! Crownport City stands safe and bright under my watch.',
              'Whenever Marco’s traveling caravan stops by, check his cart for rare relics and shards!',
            ],
    };
  }

  if (npc.id === 'florist_mira') {
    return {
      lines:
        lang === 'id'
          ? [
              'Selamat datang di alun-alun pasar Crownport! Bunga dan herbal segar selalu mekar di sekitar air mancur ini.',
              'Kunjungi papan pindah cepat di setiap distrik supaya perjalananmu jauh lebih singkat!',
            ]
          : lang === 'ja-ro'
          ? [
              'Crownport no ichiba e youkoso! Funsui no mawari wa hana no kaori de ippai da yo.',
              'Kaku chiku no annai-ban wo tsukaeba, hiroi sekai mo raku-raku idou dekiru yo!',
            ]
          : [
              'Welcome to Crownport Market! Fresh blooms and sweet petals always brighten the royal fountain.',
              'Use the Fast-Travel Waystones in any district to hop between village, forest, and city!',
            ],
    };
  }

  if (npc.id === 'smith_garrick') {
    return {
      lines:
        lang === 'id'
          ? [
              'Dentang palu terbaik datang dari bijih besi Rimba Timur! Bawakan beliungmu kalau ke sana.',
              'Alat distilasi di samping balai serikat ini bisa dipakai langsung untuk meracik Kunci Alkimia Surya.',
            ]
          : lang === 'ja-ro'
          ? [
              'Saikou no tetsu wa higashi no fukai mori de toreru zo! Tsuruhashi wo wasureru na.',
              'Guild no yoko no joryuuki de Hiyou no Renkin Kagi wo tsukuru koto mo dekiru zo!',
            ]
          : [
              'The finest iron ore lies east in the Deep Forest! Bring a sturdy pickaxe if you head out there.',
              'You can also use our guildhall alembic right here to brew the Sun-Glow Key.',
            ],
    };
  }

  if (npc.id === 'bard_lyra') {
    return {
      lines:
        lang === 'id'
          ? [
              '♪ La la la~ ♪ Aku bernyanyi di alun-alun kota pagi hari, lalu berjalan ke Desa Briarbrook saat siang!',
              'Dunia terasa lebih hidup kalau kita terus bergerak dan menyapa kawan di jalan.',
            ]
          : lang === 'ja-ro'
          ? [
              '♪ Ra ra ra~ ♪ Asa wa outo de, hiru wa Briarbrook no hiroba de utatte iru yo!',
              'Minna ga ugoite kataru machi wa, totemo tanoshii ne!',
            ]
          : [
              '♪ La la la~ ♪ I sing by the royal fountain each morning and stroll to Briarbrook Square at noon!',
              'The realm feels wonderfully alive when everyone wanders and shares stories.',
            ],
    };
  }

  if (npc.id === 'ranger_soren') {
    return {
      lines:
        lang === 'id'
          ? [
              'Selamat datang di Rimba Timur! Di sekitar telaga kuno terdapat kayu langka, kristal, dan Bunga Bintang.',
              'Hangatkan tubuhmu di api unggun perkemahan kapan saja untuk memulihkan stamina!',
            ]
          : lang === 'ja-ro'
          ? [
              'Fukai Mori e youkoso! Izumi no soba ni wa mezurasii suishou to Hoshi no Hana ga aru zo.',
              'Takibi de yasumeba tairyoku ga kaifuku suru kara, enryo naku atatamatte ike!',
            ]
          : [
              'Welcome to the Deep Forest! Rich timber, crystal veins, and Star Blossoms hide near the pond.',
              'Warm up by my campfire anytime to restore your stamina!',
            ],
    };
  }

  if (npc.id === 'miner_doran') {
    return {
      lines:
        lang === 'id'
          ? [
              'Urat kristal di tebing timur laut bersinar paling terang saat senja dan malam!',
              'Di balik gerbang tambang tersimpan pecahan kaca dan bijih besi untuk furnitur tingkat tinggi.',
            ]
          : lang === 'ja-ro'
          ? [
              'Hokutou no suishou kouzan wa yoru ni naru to aoku kagayaku n da!',
              'Kagayaku kabe no chikaku de mezurasii garasu ya tetsu ga toreru zo.',
            ]
          : [
              'The crystal veins up on this northeast ridge glow brightest at dusk and night!',
              'Check the mine mouth and plateau for rare glass shards and iron hinges.',
            ],
    };
  }

  if (npc.id === 'shrine_hana') {
    return {
      lines:
        lang === 'id'
          ? [
              'Selamat datang di Pemandian Sakura. Dengarkan gemericik air hangat di bawah kelopak merah muda.',
              'Masuklah ke tepi kolam air panas untuk memulihkan 100% Stamina seketika!',
            ]
          : lang === 'ja-ro'
          ? [
              'Sakura Onsen e youkoso. Mau hanabira no shita de yukkuri shite itte ne.',
              'Attakai onsen no fuchi ni chikazukeba, tairyoku ga 100% kaifuku suru yo!',
            ]
          : [
              'Welcome to Sakura Springs. Rest peacefully beneath the drifting pink petals.',
              'Step near the steaming mineral pool to restore 100% Stamina right away!',
            ],
    };
  }

  if (npc.id === 'captain_orin') {
    return {
      lines:
        lang === 'id'
          ? [
              'Angin selatan bertiup kencang di Pelabuhan Cahaya! Perahu layar kami bersandar di dermaga kayu.',
              'Saat malam tiba, sinar emas Mercusuar memandu para pelaut kembali dengan selamat.',
            ]
          : lang === 'ja-ro'
          ? [
              'Minami no kaze ga kokochiyoi Minato da! Hanenobori no fune ga pier ni tomatteru zo.',
              'Yoru ni naru to Toudai no hikari ga umi wo terashite kureru n da.',
            ]
          : [
              'Fair south winds across Sunlit Harbor! Our sailboats rock gently along the timber piers.',
              'Once night falls, the Lighthouse beam sweeps out across the bay to guide travelers home.',
            ],
    };
  }

  if (npc.id === 'smith_torin') {
    return {
      lines:
        lang === 'id'
          ? [
              'Selamat datang di Forge Quarter, Ironcrag City! Api tungku kami tak pernah padam menempah engsel besi.',
              'Untuk upgrade rumah ke Tier 2 butuh Kayu, Batu & Tanah Liat. Untuk Tier 3, siapkan juga Pecahan Kaca & Engsel Besi!',
              'Kalau butuh Blueprint Manor Tier 3, seberangi jembatan ke timur menuju Tambang Kristal dan masuki Sunken Alchemy Ruin!',
            ]
          : lang === 'ja-ro'
          ? [
              'Ironcrag City no Forge Quarter e youkoso! Koko no kajiya wa mainichi tetsu no hinji wo kitte iru zo.',
              'Ie no Tier 2 ni wa Ki・Ishi・Nendo, Tier 3 ni wa Glass to Iron Hinge mo hitsuyou da!',
              'Tier 3 no Sekkeizu ga hoshikereba, higashi no Suishou Kouzan ni aru Shizunda Renkin Iseki e ike!',
            ]
          : [
              'Welcome to Ironcrag City’s Forge Quarter! Our foundry never cools while forging iron hinges.',
              'Tier 2 cottage upgrades need Wood, Stone & Clay. Tier 3 Manor also calls for Glass Shards & Iron Hinges!',
              'Seeking the Tier 3 Manor Blueprint? Cross east into Crystal Mine and enter the Sunken Alchemy Ruin!',
            ],
    };
  }

  if (npc.id === 'merchant_selene') {
    return {
      lines:
        lang === 'id'
          ? [
              'Air mancur kristal sian ini menandai pusat Crystal Market Quarter di Ironcrag City.',
              'Gerbang ungu Sunken Alchemy Ruin ada di timur (Tambang Kristal). Siapkan banyak Kristal Sungai sebelum melawan Stone Guardian Golem!',
              'Golem itu lemah 2× terhadap Kristal Sungai — kalahkan dia untuk membuka 2 peti harta & Blueprint Manor Tier 3.',
            ]
          : lang === 'ja-ro'
          ? [
              'Kono aoi suishou no funsui ga Crystal Market Quarter no shirushi da yo.',
              'Higashi no Suishou Kouzan ni Shizunda Renkin Iseki no mon ga aru. Stone Guardian Golem ni wa Kawa no Suishou ga 2× kiku zo!',
              'Taosu to takarabako 2ko to Tier 3 Yashiki no Sekkeizu ga te ni hairu!',
            ]
          : [
              'This cyan crystal fountain marks the heart of Ironcrag City’s Crystal Market Quarter.',
              'The purple portal to Sunken Alchemy Ruin lies east in Crystal Mine. Bring River Crystals for the Stone Guardian Golem!',
              'Its weakness is River Crystal (2× damage) — defeat it to unlock both chests & the Tier 3 Manor Blueprint.',
            ],
    };
  }

  return {
    lines:
      lang === 'id'
        ? ['Cuaca yang nyaman untuk meracik di Briarbrook!']
        : lang === 'ja-ro'
        ? ['Briarbrook de kusuri wo tsukuru ni wa saikou no tenki da ne!']
        : ['Lovely weather for brewing in Briarbrook!'],
  };
}

export function getLocalizedObjective(state: SaveState, lang: Language): string {
  const berry = INGREDIENT_TEXT[lang].sunberry.name;
  const honey = INGREDIENT_TEXT[lang].wild_honey.name;
  const star = INGREDIENT_TEXT[lang].star_blossom.name;

  if (state.festivalComplete) {
    return lang === 'id'
      ? 'Malam Panen menyala! Jelajahi atau main Bonus Rush'
      : lang === 'ja-ro'
      ? 'Shukakusai kaishi! Tanken ya Bonus Rush de asobou'
      : 'Harvest Night lit! Explore or replay Bonus Rush';
  }
  if (!state.craftedRecipes.includes('hearthfire_salve')) {
    const hasBerry = state.herbs.sunberry >= 1;
    const hasHoney = state.herbs.wild_honey >= 1;
    if (hasBerry && hasHoney) {
      return lang === 'id'
        ? 'Racik Salep Perapian Hangat di kuali'
        : lang === 'ja-ro'
        ? 'Kama de Danro no Nankou wo tsukurou'
        : 'Brew Hearthfire Salve at the cauldron';
    }
    const need: string[] = [];
    if (!hasBerry) need.push(berry);
    if (!hasHoney) need.push(honey);
    return lang === 'id'
      ? `Cari ${need.join(' & ')} di Village Square`
      : lang === 'ja-ro'
      ? `Village Square de ${need.join(' to ')} wo sagasou`
      : `Gather ${need.join(' & ')} in Village Square`;
  }
  if (!state.craftedRecipes.includes('sunglow_key')) {
    const hasCrystal = state.herbs.river_crystal >= 1;
    const hasSpice = state.herbs.ember_spice >= 1;
    if (hasCrystal && hasSpice) {
      return lang === 'id'
        ? 'Racik Kunci Alkimia Surya di Old Mill Creek'
        : lang === 'ja-ro'
        ? 'Old Mill Creek de Hiyou no Renkin Kagi wo tsukurou'
        : 'Brew Sun-Glow Key at Old Mill Creek';
    }
    if (!state.craftedRecipes.includes('dewdrop_tonic')) {
      return lang === 'id'
        ? 'Kunjungi Herb Meadow (B) atau Old Mill Creek (T)'
        : lang === 'ja-ro'
        ? 'Herb Meadow (Nishi) ka Old Mill Creek (Higashi) e'
        : 'Visit Herb Meadow (W) or Old Mill Creek (E)';
    }
    return lang === 'id'
      ? 'Cari Kristal Sungai & Rempah Bara (Timur)'
      : lang === 'ja-ro'
      ? 'Higashi de Suishou to Hokori Spice wo sagasou'
      : 'Gather River Crystal & Ember Spice (East)';
  }
  if (state.zone !== 'sunbeam_shrine') {
    return lang === 'id'
      ? 'Pergi ke utara menuju Sunbeam Shrine'
      : lang === 'ja-ro'
      ? 'Kita no Sunbeam Shrine e mukau'
      : 'Head north to Sunbeam Shrine';
  }
  const hasStar = state.herbs.star_blossom >= 1;
  if (!hasStar) {
    return lang === 'id'
      ? `Cari ${star} di shrine`
      : lang === 'ja-ro'
      ? `Shrine de ${star} wo sagasou`
      : `Gather ${star} at the shrine`;
  }
  return lang === 'id'
    ? 'Racik Eliksir Bintang Festival di baskom'
    : lang === 'ja-ro'
    ? 'Suiban de Matsuri-boshi no Elixir wo tsukurou'
    : 'Brew Festival Star Elixir in the basin';
}

export const QUEST_TEXT: Record<Language, Record<string, { title: string; desc: string }>> = {
  id: {
    mq_hearthfire: { title: 'Hangatkan Perapian', desc: 'Kumpulkan Beri Surya & Madu Hutan lalu racik Salep Perapian.' },
    mq_sunglow: { title: 'Kunci Kuil Mentari', desc: 'Ke Sungai Kincir (Timur) untuk meracik Kunci Alkimia Surya.' },
    mq_festival: { title: 'Malam Festival Panen', desc: 'Masuk ke Kuil Mentari (Utara) dan racik Eliksir Bintang Festival.' },
    sq_oven: { title: 'Ventilasi Baker Pip', desc: 'Dorong peti kayu ke pelat batu di timur alun-alun.' },
    sq_meadow_mirror: { title: 'Cermin Mentari Tessa', desc: 'Putar 2 cermin di selatan Padang Herbal agar sinar mengenai kristal.' },
    sq_mill_sluice: { title: 'Katrol Air Bram', desc: 'Tarik tuas air di selatan jembatan Sungai Kincir untuk jalur kristal.' },
    sq_shrine_torches: { title: 'Empat Obor Rune', desc: 'Nyalakan 4 obor Kuil Mentari sesuai urutan titik (1 → 2 → 3 → 4).' },
    sq_pinewood_chimes: { title: 'Melodi Sumur Gema', desc: 'Sentuh 3 batu lonceng di Hutan Pinus sesuai urutan (1 → 2 → 3).' },
    sq_homestead_build: { title: 'Renovasi Pondok', desc: 'Kumpulkan kayu/batu/tanah liat lalu upgrade rumah ke Lv. 2 lewat Bram.' },
  },
  en: {
    mq_hearthfire: { title: 'Warm the Hearths', desc: 'Gather Sunberry & Wild Honey, then brew Hearthfire Salve.' },
    mq_sunglow: { title: 'Sunbeam Shrine Key', desc: 'Visit Old Mill Creek (East) and brew the Sun-Glow Alchemy Key.' },
    mq_festival: { title: 'Harvest Night Elixir', desc: 'Enter Sunbeam Shrine (North) and brew Festival Star Elixir.' },
    sq_oven: { title: 'Baker Pip’s Vent', desc: 'Push the wooden crate onto the east stone plate in Village Square.' },
    sq_meadow_mirror: { title: 'Tessa’s Sun Mirrors', desc: 'Rotate the 2 mirrors in Herb Meadow so the beam hits the crystal.' },
    sq_mill_sluice: { title: 'Bram’s Sluice Lever', desc: 'Flip the sluice winch south of the Mill bridge to reach crystal bank.' },
    sq_shrine_torches: { title: 'Four Rune Torches', desc: 'Light the 4 Shrine braziers in dot order (1 → 2 → 3 → 4).' },
    sq_pinewood_chimes: { title: 'Echo Well Melody', desc: 'Strike the 3 chime stones in Whispering Pinewood (1 → 2 → 3).' },
    sq_homestead_build: { title: 'Cottage Renovation', desc: 'Gather materials and upgrade your house to Lv. 2 with Bram.' },
  },
  'ja-ro': {
    mq_hearthfire: { title: 'Danro wo Atatameyou', desc: 'Taiyou Berry to Mitsu wo atsumete Nankou wo tsukurou.' },
    mq_sunglow: { title: 'Shrine no Kagi', desc: 'Old Mill Creek de Hiyou no Renkin Kagi wo tsukurou.' },
    mq_festival: { title: 'Shukakusai no Elixir', desc: 'Kita no Shrine de Matsuri-boshi no Elixir wo tsukurou.' },
    sq_oven: { title: 'Pip no Kanki Switch', desc: 'Hiroba no higashi de hako wo plate ni osou.' },
    sq_meadow_mirror: { title: 'Tessa no Kagami', desc: 'Herb Meadow no 2tsu no kagami wo suishou e mukeyou.' },
    sq_mill_sluice: { title: 'Bram no Suimon', desc: 'Hashi no minami no lever wo hiite michi wo dasou.' },
    sq_shrine_torches: { title: '4tsu no Taimatsu', desc: 'Shrine no taimatsu wo 1 → 2 → 3 → 4 no jun ni tomosou.' },
    sq_pinewood_chimes: { title: 'Yamabiko no Ishi', desc: 'Matsu no Mori no ishi wo 1 → 2 → 3 no jun ni narasou.' },
    sq_homestead_build: { title: 'Goya no Kaichiku', desc: 'Zairyou wo atsumete Bram ni Lv. 2 e kaichiku tanomou.' },
  },
};

export function getNpcRumor(npcId: string, state: SaveState, lang: Language): string {
  const phase =
    state.worldTime.hour >= 20 || state.worldTime.hour < 6
      ? 'night'
      : state.worldTime.hour >= 17
      ? 'dusk'
      : 'day';
  if (npcId === 'kael_explorer') {
    return lang === 'id'
      ? 'Batu lonceng di sekitar Sumur Gema berbunyi sesuai jumlah titik di permukaannya: satu, dua, lalu tiga!'
      : lang === 'ja-ro'
      ? 'Yamabiko no Ido no mawari no ishi wa ten no kazu no jun (1, 2, 3) ni narasu to himitsu ga hiraku yo!'
      : 'The chime stones around Echo Well sing in order of their carved dots: one, two, then three!';
  }
  if (npcId === 'gardener_tessa') {
    return lang === 'id'
      ? 'Kalau kau memasang Rak Ramuan di rumahmu, waktu kuali alkimia bertambah 4 detik secara permanen!'
      : lang === 'ja-ro'
      ? 'Ie ni Yakusou Tana wo oku to, Match-3 no jikan ga zutto 4byou mo nobiru yo!'
      : 'Placing a Herb Rack at your cottage grants +4 extra seconds on every Match-3 alchemy brew!';
  }
  if (npcId === 'miller_bram') {
    return lang === 'id'
      ? 'Hutan Pinus di tenggara kaya akan kayu dan batu besi. Kumpulkan untuk meng-upgrade pondokmu!'
      : lang === 'ja-ro'
      ? 'Nantou no Matsu no Mori wa mokuzai to tetsu kanagu ga houfu da. Ie no kaichiku ni yakudatsu yo!'
      : 'Whispering Pinewood in the southeast is packed with timber and iron hinges for upgrading your cottage!';
  }
  if (npcId === 'baker_pip') {
    return phase === 'night' || phase === 'dusk'
      ? lang === 'id'
        ? 'Malam di Briarbrook selalu hangat kalau lentera halamanmu menyala!'
        : lang === 'ja-ro'
        ? 'Niwa no lantern ga tomoru to Briarbrook no yoru wa honto ni attakai ne!'
        : 'Briarbrook nights feel so cozy once your homestead garden lanterns glow!'
      : lang === 'id'
      ? 'Roti Hangat buatan oven batu bata mengembalikan 40 stamina sekaligus!'
      : lang === 'ja-ro'
      ? 'Renga no kamado no attaka pan wa tairyoku wo 40 mo kaifuku suru yo!'
      : 'Fresh Warm Bread baked in a brick oven restores a whopping 40 stamina!';
  }
  if (npcId === 'guard_aldric' || npcId === 'florist_mira' || npcId === 'bard_lyra') {
    const mRegion = state.merchant ? REGION_NAMES[lang][state.merchant.regionId] : '';
    return state.merchant?.active
      ? lang === 'id'
        ? `Kudengar pedagang keliling Marco sedang berjualan barang langka di ${mRegion}!`
        : lang === 'ja-ro'
        ? `Tabi no shounin Marco ga ${mRegion} de mezurasii shina wo utte iru rashii yo!`
        : `Word has it Traveling Merchant Marco is parked in ${mRegion} with rare wares!`
      : lang === 'id'
      ? 'Marco biasanya tiba setiap pagi pukul 08:00 dan berpindah antara desa, kota, dan rimba.'
      : lang === 'ja-ro'
      ? 'Marco wa asa 08:00 ni arawarete, mura to outo to mori wo meguru n da yo.'
      : 'Marco arrives each morning at 08:00, rotating between village, city, and forest!';
  }
  if (npcId === 'smith_garrick' || npcId === 'ranger_soren') {
    return lang === 'id'
      ? 'Di sebelah timur jauh di Rimba Timur ada tebing kristal, bijih besi, dan api unggun penjelajah.'
      : lang === 'ja-ro'
      ? 'Motto higashi no Fukai Mori ni suishou to tetsu no kishi, soshite takibi ga aru zo.'
      : 'Deep east in the Deep Forest you’ll find rich iron ore, crystal rocks, and a cozy campfire.';
  }
  if (npcId === 'miner_doran') {
    return lang === 'id'
      ? 'Naiki tangga batu ke timur laut Kota Crownport untuk mencapai dataran tinggi Tambang Kristal!'
      : lang === 'ja-ro'
      ? 'Outo no hokutou no kaidan wo noboreba Suishou Kouzan ni tadoritsuku zo.'
      : 'Climb the stone stairs northeast of Crownport to reach the elevated Crystal Mine plateau!';
  }
  if (npcId === 'shrine_hana') {
    return lang === 'id'
      ? 'Di selatan Tambang Kristal terdapat Gerbang Torii dan kolam air panas sakura yang menyegarkan.'
      : lang === 'ja-ro'
      ? 'Kouzan no minami ni akai Torii to Sakura Onsen ga hirogatte iru yo.'
      : 'South of the Crystal Mine lies a vermilion Torii gate leading to the restorative Sakura Springs.';
  }
  if (npcId === 'captain_orin') {
    return lang === 'id'
      ? 'Turunlah ke pesisir paling selatan untuk melihat Mercusuar Pelabuhan Cahaya dan perahu layar kayu!'
      : lang === 'ja-ro'
      ? 'Ichiban minami no kaigan ni Toudai to hansen no pier ga aru zo!'
      : 'Follow the road all the way south to see the rotating Lighthouse beam and harbor sailboats!';
  }
  return lang === 'id'
    ? 'Empat obor di Kuil Mentari menyala mengikuti arah jarum jam: barat laut, timur laut, tenggara, lalu barat daya.'
    : lang === 'ja-ro'
    ? 'Sunbeam Shrine no 4tsu no taimatsu wa tokei-mawari (1 → 2 → 3 → 4) ni hi wo tsukeyou.'
    : 'The four braziers at Sunbeam Shrine awaken clockwise in dot order: one through four.';
}

export function getNpcAmbientChatter(npcId: string, save: SaveState): string {
  const lang = save.language;
  const h = save.worldTime.hour;
  const merchantActive = save.merchant?.active;
  const mRegion = save.merchant ? REGION_NAMES[lang][save.merchant.regionId] : '';

  const morning = h >= 6 && h < 12;
  const night = h >= 20 || h < 6;

  if (merchantActive && Math.random() < 0.36) {
    return lang === 'id'
      ? `Marco ada di ${mRegion}!`
      : lang === 'ja-ro'
      ? `Marco wa ${mRegion} da yo!`
      : `Marco is in ${mRegion}!`;
  }

  const pools: Record<Language, Record<string, string[]>> = {
    id: {
      elder_rowan: morning ? ['Pagi yang cerah!', 'Semoga panen lancar.'] : night ? ['Lentera mulai menyala.', 'Malam yang tenang.'] : ['Udara desa segar.', 'Sapa warga sekitar!'],
      baker_pip: ['Roti hangat baru matang!', 'Harum madu & kayu!', 'Butuh stamina?'],
      gardener_tessa: ['Tanaman suka disiram!', 'Beri hari ini manis.', 'Ayo berkebun!'],
      miller_bram: ['Kincir berputar kencang!', 'Batu & kayu siap!', 'Mau upgrade rumah?'],
      kael_explorer: ['Hutan Pinus sangat luas.', 'Dengar lonceng gema?', 'Bawa beliungmu!'],
      guard_aldric: ['Kota Crownport aman!', 'Salam dari kastil!', 'Pasar sedang ramai.'],
      florist_mira: ['Bunga segar hari ini!', 'Indah sekali warna itu!', 'Mampir ke kiosku!'],
      smith_garrick: ['Besi kuat dari hutan!', 'Lentera butuh engsel.', 'Dentang palu!'],
      bard_lyra: ['♪ La la la~ ♪', 'Lagu baru untuk desa!', 'Ikut bernyanyi yuk!'],
      ranger_soren: ['Api unggun masih hangat.', 'Rimba menyimpan harta!', 'Hati-hati di hutan!'],
      miner_doran: ['Kristal bersinar terang!', 'Bijih besi melimpah!', 'Pukulan beliung mantap!'],
      shrine_hana: ['Kelopak sakura menari~', 'Air panas menenangkan.', 'Semoga damai selalu.'],
      captain_orin: ['Angin laut segar!', 'Mercusuar siap malam ini.', 'Ahoy, petualang!'],
    },
    en: {
      elder_rowan: morning ? ['Fine morning!', 'Bless the harvest.'] : night ? ['Warm lantern glow.', 'Peaceful night.'] : ['Lovely breeze today.', 'Explore the city!'],
      baker_pip: ['Fresh warm loaves!', 'Smells like honey!', 'Need stamina?'],
      gardener_tessa: ['Water your sprouts!', 'Sunny berry weather!', 'Check the meadow!'],
      miller_bram: ['Sails turning briskly!', 'Timber & stone ready!', 'Need a house upgrade?'],
      kael_explorer: ['Deep forest awaits!', 'Hear the echo chimes?', 'Check the camp!'],
      guard_aldric: ['Crownport is safe!', 'Hail from the Keep!', 'Market is busy!'],
      florist_mira: ['Fresh blooms today!', 'Such lovely petals!', 'Visit my stall!'],
      smith_garrick: ['Fine forest iron!', 'Lanterns need hinges.', 'Clang, clang!'],
      bard_lyra: ['♪ La la la~ ♪', 'A tune for travelers!', 'Dance along!'],
      ranger_soren: ['Campfire is warm.', 'Rare ore deep east!', 'Happy trails!'],
      miner_doran: ['Crystals glowing bright!', 'Rich ore up north!', 'Mind your pickaxe!'],
      shrine_hana: ['Sakura petals drift~', 'Warm mineral waters.', 'Peace be with you.'],
      captain_orin: ['Crisp sea breeze!', 'Lighthouse shines tonight.', 'Ahoy, traveler!'],
    },
    'ja-ro': {
      elder_rowan: morning ? ['Ohayou!', 'Ii asa da ne.'] : night ? ['Yoru no akari ga kirei.', 'Oyasumi.'] : ['Ii kaze da ne.', 'Outo mo ikou!'],
      baker_pip: ['Yakitate pan!', 'Hachimitsu no kaori!', 'Tairyoku kaifuku!'],
      gardener_tessa: ['Mizu wo ageyou!', 'Hana ga kirei da ne.', 'Hatake-biyori!'],
      miller_bram: ['Fuusha ga genki da!', 'Ie wo kaichiku!', 'Ishi to ki aru yo!'],
      kael_explorer: ['Fukai mori e ikou!', 'Oto ishi kiita?', 'Camp ga attakai!'],
      guard_aldric: ['Outo wa anzen da!', 'Shiro e youkoso!', 'Ichiba ga nigiyaka!'],
      florist_mira: ['Shinsen na hana!', 'Kirei na iro da ne!', 'Kite ne!'],
      smith_garrick: ['Mori no tetsu wa saikou!', 'Kanagu tsukuru zo!', 'Kankan!'],
      bard_lyra: ['♪ Ra ra ra~ ♪', 'Tabi no uta da yo!', 'Utaou!'],
      ranger_soren: ['Takibi ga attakai.', 'Takara ga aru yo!', 'Ki wo tsukete!'],
      miner_doran: ['Suishou ga kagayaku!', 'Tetsu ga takusan!', 'Gangan horu zo!'],
      shrine_hana: ['Sakura ga kirei ne~', 'Onsen de yasumou.', 'Kokoro ga ochitsuku.'],
      captain_orin: ['Shiokaze ga saikou!', 'Toudai ga hikaru zo.', 'Ahoy, tabibito!'],
    },
  };

  const list = pools[lang][npcId] ?? ['...'];
  return list[Math.floor(Math.random() * list.length)];
}

export interface NpcPairLine {
  speaker: 'a' | 'b';
  text: string;
  emote: EmoteType;
}

export function getNpcPairConversation(
  npcA: string,
  npcB: string,
  save: SaveState,
  lang: Language
): NpcPairLine[] {
  const [first, second] = npcA < npcB ? [npcA, npcB] : [npcB, npcA];
  const swapped = first !== npcA;
  const mapTurn = (
    who: 'first' | 'second',
    text: string,
    emote: EmoteType
  ): NpcPairLine => ({
    speaker:
      who === 'first' ? (swapped ? 'b' : 'a') : swapped ? 'a' : 'b',
    text,
    emote,
  });

  const pairKey = `${first}__${second}`;

  // 1. Baker Pip <-> Elder Rowan
  if (pairKey === 'baker_pip__elder_rowan') {
    if (lang === 'id') {
      return [
        mapTurn('first', 'Roti madu baru matang, Rowan!', 'heart'),
        mapTurn('second', 'Harumnya sampai alun-alun!', 'spark'),
        mapTurn('first', 'Siap menyambut Malam Panen!', 'coin'),
      ];
    }
    if (lang === 'ja-ro') {
      return [
        mapTurn('first', 'Hachimitsu pan ga yaketa yo!', 'heart'),
        mapTurn('second', 'Hiroba made ii kaori da ne!', 'spark'),
        mapTurn('first', 'Shukakusai ga tanoshimi da!', 'coin'),
      ];
    }
    return [
      mapTurn('first', 'Fresh honey loaves, Rowan!', 'heart'),
      mapTurn('second', 'The whole square smells cozy!', 'spark'),
      mapTurn('first', 'Ready for Harvest Night!', 'coin'),
    ];
  }

  // 2. Gardener Tessa <-> Miller Bram
  if (pairKey === 'gardener_tessa__miller_bram') {
    if (lang === 'id') {
      return [
        mapTurn('first', 'Air kincir mengalir deras hari ini.', 'leaf'),
        mapTurn('second', 'Bagus untuk kebun berimu, Tessa!', 'spark'),
        mapTurn('first', 'Mari jaga panen tetap subur!', 'heart'),
      ];
    }
    if (lang === 'ja-ro') {
      return [
        mapTurn('first', 'Kyou wa mizu no nagare ga ii ne.', 'leaf'),
        mapTurn('second', 'Hatake ni mo saikou da na, Tessa!', 'spark'),
        mapTurn('first', 'Mina de shukaku wo mamorou!', 'heart'),
      ];
    }
    return [
      mapTurn('first', 'Creek flow looks strong today!', 'leaf'),
      mapTurn('second', 'Great news for your berry rows!', 'spark'),
      mapTurn('first', 'Here is to a rich harvest!', 'heart'),
    ];
  }

  // 3. Bard Lyra <-> Elder Rowan
  if (pairKey === 'bard_lyra__elder_rowan') {
    if (lang === 'id') {
      return [
        mapTurn('first', '♪ Nada baru untuk festival! ♪', 'music'),
        mapTurn('second', 'Warga pasti senang mendengarnya.', 'heart'),
        mapTurn('first', 'Akan kunyanyikan tiap senja!', 'music'),
      ];
    }
    if (lang === 'ja-ro') {
      return [
        mapTurn('first', '♪ Matsuri no shinkyoku da yo! ♪', 'music'),
        mapTurn('second', 'Minna kitto yorokobu yo.', 'heart'),
        mapTurn('first', 'Yuugata ni mata utau ne!', 'music'),
      ];
    }
    return [
      mapTurn('first', '♪ A new ballad for the square! ♪', 'music'),
      mapTurn('second', 'Briarbrook loves your melodies.', 'heart'),
      mapTurn('first', 'More verses at twilight!', 'music'),
    ];
  }

  // 4. Florist Mira <-> Guard Aldric
  if (pairKey === 'florist_mira__guard_aldric') {
    if (lang === 'id') {
      return [
        mapTurn('first', 'Pasar Crownport ramai sekali!', 'leaf'),
        mapTurn('second', 'Gerbang kota aman terkendali.', 'spark'),
        mapTurn('first', 'Terima kasih pengawalannya!', 'heart'),
      ];
    }
    if (lang === 'ja-ro') {
      return [
        mapTurn('first', 'Crownport no ichiba ga nigiyaka!', 'leaf'),
        mapTurn('second', 'Mon no keibi wa makasete kure.', 'spark'),
        mapTurn('first', 'Itsumo arigatou, Aldric!', 'heart'),
      ];
    }
    return [
      mapTurn('first', 'Crownport market is bustling!', 'leaf'),
      mapTurn('second', 'All gates are safe and clear.', 'spark'),
      mapTurn('first', 'Thanks for watching over us!', 'heart'),
    ];
  }

  // 5. Florist Mira <-> Smith Garrick
  if (pairKey === 'florist_mira__smith_garrick') {
    if (lang === 'id') {
      return [
        mapTurn('first', 'Butuh bunga hias untuk bengkel?', 'leaf'),
        mapTurn('second', 'Haha, besi dan mawar cocok juga!', 'spark'),
        mapTurn('first', 'Kukirim seikat sore nanti!', 'heart'),
      ];
    }
    if (lang === 'ja-ro') {
      return [
        mapTurn('first', 'Kajiba ni hana wa ikaga?', 'leaf'),
        mapTurn('second', 'Tetsu to bara mo warukunai na!', 'spark'),
        mapTurn('first', 'Yuugata ni todokeru ne!', 'heart'),
      ];
    }
    return [
      mapTurn('first', 'Fresh blooms for the forge?', 'leaf'),
      mapTurn('second', 'Iron and roses go well together!', 'spark'),
      mapTurn('first', 'I will save a bouquet for you!', 'heart'),
    ];
  }

  // 6. Kael Explorer <-> Ranger Soren
  if (pairKey === 'kael_explorer__ranger_soren') {
    if (lang === 'id') {
      return [
        mapTurn('first', 'Jalur pinus makin ramai penjelajah.', 'spark'),
        mapTurn('second', 'Api unggun selalu hangat untukmu.', 'leaf'),
        mapTurn('first', 'Kita jaga rimba tetap lestari!', 'heart'),
      ];
    }
    if (lang === 'ja-ro') {
      return [
        mapTurn('first', 'Mori no michi mo nigiyaka da ne.', 'spark'),
        mapTurn('second', 'Takibi wa itsudemo atatakai zo.', 'leaf'),
        mapTurn('first', 'Mori no himitsu wo mamorou!', 'heart'),
      ];
    }
    return [
      mapTurn('first', 'More travelers on the pine trail!', 'spark'),
      mapTurn('second', 'The campfire is always warm.', 'leaf'),
      mapTurn('first', 'Safe paths through Amberwood!', 'heart'),
    ];
  }

  // Context-aware generic fallbacks (4 variants: festivalComplete, house >= 2, night/morning, default day)
  const h = save.worldTime.hour;
  const isNight = h >= 19 || h < 6;
  const isMorning = h >= 6 && h < 11;

  if (save.festivalComplete) {
    if (lang === 'id') {
      return [
        mapTurn('first', 'Lentera festival masih berkilau!', 'spark'),
        mapTurn('second', 'Berkat apoteker muda kita!', 'heart'),
        mapTurn('first', 'Semoga damai selalu menyertai!', 'music'),
      ];
    }
    if (lang === 'ja-ro') {
      return [
        mapTurn('first', 'Matsuri no akari ga kirei da ne!', 'spark'),
        mapTurn('second', 'Wakai renkinjutsushi no okage da!', 'heart'),
        mapTurn('first', 'Mura ni egao ga afureteru!', 'music'),
      ];
    }
    return [
      mapTurn('first', 'The festival lanterns still shine!', 'spark'),
      mapTurn('second', 'Our young apothecary did wonders!', 'heart'),
      mapTurn('first', 'Cheers to Briarbrook!', 'music'),
    ];
  }

  if (save.house.level >= 2) {
    if (lang === 'id') {
      return [
        mapTurn('first', 'Lihat pondok apoteker sekarang?', 'spark'),
        mapTurn('second', 'Makin megah dan nyaman sekali!', 'heart'),
      ];
    }
    if (lang === 'ja-ro') {
      return [
        mapTurn('first', 'Renkinjutsushi no ie wo mita?', 'spark'),
        mapTurn('second', 'Totemo rippana goya ni natta ne!', 'heart'),
      ];
    }
    return [
      mapTurn('first', 'Seen the apothecary cottage lately?', 'spark'),
      mapTurn('second', 'The renovation looks marvelous!', 'heart'),
    ];
  }

  if (isNight) {
    if (lang === 'id') {
      return [
        mapTurn('first', 'Kunang-kunang keluar malam ini.', 'spark'),
        mapTurn('second', 'Hati-hati di jalan pulang ya.', 'heart'),
      ];
    }
    if (lang === 'ja-ro') {
      return [
        mapTurn('first', 'Konya wa hotaru ga kirei da ne.', 'spark'),
        mapTurn('second', 'Ki wo tsukete kaeru n da yo.', 'heart'),
      ];
    }
    return [
      mapTurn('first', 'Fireflies are glowing tonight.', 'spark'),
      mapTurn('second', 'Peaceful evening, friend!', 'heart'),
    ];
  }

  if (isMorning) {
    if (lang === 'id') {
      return [
        mapTurn('first', 'Selamat pagi! Udara segar sekali.', 'leaf'),
        mapTurn('second', 'Semoga harimu penuh berkah!', 'heart'),
      ];
    }
    if (lang === 'ja-ro') {
      return [
        mapTurn('first', 'Ohayou! Asa no kaze ga saikou da.', 'leaf'),
        mapTurn('second', 'Kyou mo ii ichinichi ni shiyou!', 'heart'),
      ];
    }
    return [
      mapTurn('first', 'Good morning! Crisp fresh air!', 'leaf'),
      mapTurn('second', 'Wishing you a lovely day!', 'heart'),
    ];
  }

  // Daytime fallback
  if (lang === 'id') {
    return [
      mapTurn('first', 'Cuaca hari ini bersahabat.', 'leaf'),
      mapTurn('second', 'Betul! Senang bertemu di jalan.', 'heart'),
    ];
  }
  if (lang === 'ja-ro') {
    return [
      mapTurn('first', 'Kyou wa ii tenki da ne.', 'leaf'),
      mapTurn('second', 'Sou da ne! Mata hanasou.', 'heart'),
    ];
  }
  return [
    mapTurn('first', 'Lovely weather we are having!', 'leaf'),
    mapTurn('second', 'Always good to catch up!', 'heart'),
  ];
}

