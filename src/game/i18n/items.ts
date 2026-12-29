import type {
  FurnitureId,
  IngredientId,
  Language,
  MaterialId,
  RecipeId,
  RelicId,
  ToolId,
} from '../types';

export const INGREDIENT_TEXT: Record<
  Language,
  Record<IngredientId, { name: string; hint: string }>
> = {
  id: {
    sunberry: { name: 'Beri Surya', hint: 'Ditemukan di Village Square & Herb Meadow' },
    moonleaf: { name: 'Daun Bulan', hint: 'Tumbuh di balik gerbang Herb Meadow' },
    wild_honey: { name: 'Madu Hutan', hint: 'Ditemukan dekat pepohonan di Village Square' },
    river_crystal: { name: 'Kristal Sungai', hint: 'Berkilau di seberang jembatan Old Mill Creek' },
    ember_spice: { name: 'Rempah Bara', hint: 'Dijemur di dekat kincir Old Mill Creek' },
    star_blossom: { name: 'Bunga Bintang', hint: 'Mekar di utara Sunbeam Shrine' },
  },
  en: {
    sunberry: { name: 'Sunberry', hint: 'Found in Village Square & Herb Meadow' },
    moonleaf: { name: 'Moonleaf', hint: 'Grows behind the Herb Meadow gate' },
    wild_honey: { name: 'Wild Honey', hint: 'Found near trees in Village Square' },
    river_crystal: { name: 'River Crystal', hint: 'Sparkles across Old Mill Creek bridge' },
    ember_spice: { name: 'Ember Spice', hint: 'Dries near the Old Mill Windmill' },
    star_blossom: { name: 'Star Blossom', hint: 'Blooms at the northern Sunbeam Shrine' },
  },
  'ja-ro': {
    sunberry: { name: 'Taiyou Berry', hint: 'Village Square to Herb Meadow ni aru' },
    moonleaf: { name: 'Tsuki no Ha', hint: 'Herb Meadow no mon no oku ni haeru' },
    wild_honey: { name: 'Yasei no Mitsu', hint: 'Village Square no ki no soba ni aru' },
    river_crystal: { name: 'Kawa no Suishou', hint: 'Old Mill Creek no hashi no mukou ni hikaru' },
    ember_spice: { name: 'Hokori Spice', hint: 'Old Mill Creek no fuusha no soba ni aru' },
    star_blossom: { name: 'Hoshi no Hana', hint: 'Kita no Sunbeam Shrine ni saku' },
  },
};

export const RELIC_TEXT: Record<
  Language,
  Record<RelicId, { name: string; effect: string; description: string }>
> = {
  id: {
    brass_hourglass: {
      name: 'Jam Pasir Kuningan',
      effect: '+8d waktu racik',
      description: 'Pasir hangat memperlambat jam kuali sebanyak 8 detik tambahan di setiap racikan.',
    },
    whisk_charm: {
      name: 'Jimat Kocokan',
      effect: 'Mulai dengan 1 Kocokan Garis',
      description: 'Setiap papan alkimia dimulai dengan satu Kocokan Garis siap menyapu satu baris.',
    },
  },
  en: {
    brass_hourglass: {
      name: 'Brass Hourglass',
      effect: '+8s brewing time',
      description: 'Warm sand slows the cauldron clock by 8 extra seconds on every brew.',
    },
    whisk_charm: {
      name: 'Whisk Charm',
      effect: 'Starts with 1 Line Whisk',
      description: 'Every alchemy board begins with one Line Whisk ready to clear a full row.',
    },
  },
  'ja-ro': {
    brass_hourglass: {
      name: 'Shinchuu no Sunadokei',
      effect: 'Jikan +8byou',
      description: 'Attakai suna ga kama no tokei wo 8byou nobashite kureru.',
    },
    whisk_charm: {
      name: 'Awadate no Omamori',
      effect: 'Saisho kara Line Whisk 1ko',
      description: 'Subete no board ga ichiretsu keseru Line Whisk 1ko tsuki de hajimaru.',
    },
  },
};

export const RECIPE_TEXT: Record<
  Language,
  Record<
    RecipeId,
    { name: string; shortTag: string; description: string; rewardLabel: string }
  >
> = {
  id: {
    hearthfire_salve: {
      name: 'Salep Perapian Hangat',
      shortTag: 'Titipan Toko Roti',
      description: 'Salep hangat untuk membersihkan tungku Baker Pip dan menyalakan perapian desa.',
      rewardLabel: 'Menyalakan lentera alun-alun & membuka jalur bonus',
    },
    dewdrop_tonic: {
      name: 'Tonik Tumbuh Embun',
      shortTag: 'Herb Meadow',
      description: 'Embun segar dan daun bulan membantu pagar bunga matahari mekar terbuka.',
      rewardLabel: 'Membuka Jam Pasir Kuningan (+8d waktu)',
    },
    sunglow_key: {
      name: 'Kunci Alkimia Surya',
      shortTag: 'Old Mill Creek',
      description: 'Memadukan kristal sungai dan rempah bara menjadi kunci gerbang Sunbeam Shrine.',
      rewardLabel: 'Membuka gerbang Shrine & Jimat Kocokan',
    },
    festival_elixir: {
      name: 'Eliksir Bintang Festival',
      shortTag: 'Klimaks Shrine',
      description: 'Racikan agung Malam Panen. Cocokkan di sebelah toples tertutup untuk membukanya!',
      rewardLabel: 'Menyalakan seluruh lentera Festival Panen',
    },
    master_rush: {
      name: 'Sprint Master Apoteker',
      shortTag: 'Bonus Secret Glade',
      description: 'Tantangan skor tinggi opsional dengan toples tersegel untuk para peracik handal.',
      rewardLabel: 'Raih Bintang & Koin Bonus',
    },
  },
  en: {
    hearthfire_salve: {
      name: 'Hearthfire Salve',
      shortTag: 'Bakery Errand',
      description: 'A warming ointment to soothe Baker Pip’s soot-clogged oven and wake the village hearths.',
      rewardLabel: 'Lights Square lanterns & opens bonus path',
    },
    dewdrop_tonic: {
      name: 'Dewdrop Growth Tonic',
      shortTag: 'Herb Meadow',
      description: 'Fresh dew and moonleaf coax the sleeping sunflower hedge into bloom.',
      rewardLabel: 'Unlocks Brass Hourglass (+8s timer)',
    },
    sunglow_key: {
      name: 'Sun-Glow Alchemy Key',
      shortTag: 'Old Mill Creek',
      description: 'Fuses river crystal and ember spice into the warm key that opens Sunbeam Shrine.',
      rewardLabel: 'Opens Shrine gate & reveals Whisk Charm',
    },
    festival_elixir: {
      name: 'Festival Star Elixir',
      shortTag: 'Shrine Climax',
      description: 'The grand Harvest Night brew. Match next to corked jam jars to clear them!',
      rewardLabel: 'Ignites the Harvest Festival Shrine',
    },
    master_rush: {
      name: 'Master Apothecary Rush',
      shortTag: 'Secret Glade Bonus',
      description: 'An optional high-score sprint with double-sealed jars for brave brewers.',
      rewardLabel: 'Earns Stars & Bonus Coins',
    },
  },
  'ja-ro': {
    hearthfire_salve: {
      name: 'Danro no Nankou',
      shortTag: 'Panya no Otsukai',
      description: 'Baker Pip no kamado wo naoshi, mura no akari wo yobisamasu attakai nankou.',
      rewardLabel: 'Square no lantern wo tomoshite bonus michi wo hiraku',
    },
    dewdrop_tonic: {
      name: 'Asatsuyu no Seichouyaku',
      shortTag: 'Herb Meadow',
      description: 'Shinsen na tsuyu to tsuki no ha de nemuru himawari no kakine wo hiraku.',
      rewardLabel: 'Shinchuu no Sunadokei (+8byou) wo kaihou',
    },
    sunglow_key: {
      name: 'Hiyou no Renkin Kagi',
      shortTag: 'Old Mill Creek',
      description: 'Kawa no suishou to hokori spice wo awaseta Sunbeam Shrine no kagi.',
      rewardLabel: 'Shrine no mon to Awadate no Omamori wo kaihou',
    },
    festival_elixir: {
      name: 'Matsuri-boshi no Elixir',
      shortTag: 'Shrine Climax',
      description: 'Shukakusai no tokubetsu na kusuri. Bin no tonari de matcha shite warou!',
      rewardLabel: 'Shukakusai no Shrine lantern wo tomosu',
    },
    master_rush: {
      name: 'Master Kusuri Rush',
      shortTag: 'Secret Glade Bonus',
      description: 'Fuuin bin iri no hai-score challenge! Ude ni jishin no aru hito muke.',
      rewardLabel: 'Hoshi to Bonus Coin wo getto',
    },
  },
};

export const MATERIAL_TEXT: Record<Language, Record<MaterialId, string>> = {
  id: {
    wood: 'Kayu',
    stone: 'Batu',
    clay: 'Tanah Liat',
    glass_shard: 'Pecahan Kaca',
    iron_hinge: 'Engsel Besi',
  },
  en: {
    wood: 'Wood',
    stone: 'Stone',
    clay: 'Clay',
    glass_shard: 'Glass Shard',
    iron_hinge: 'Iron Hinge',
  },
  'ja-ro': {
    wood: 'Mokuzai',
    stone: 'Ishi',
    clay: 'Nendo',
    glass_shard: 'Garasu',
    iron_hinge: 'Tetsu Kanagu',
  },
};

export const TOOL_TEXT: Record<Language, Record<ToolId, string>> = {
  id: {
    hand: 'Tangan',
    axe: 'Kapak',
    pickaxe: 'Beliung',
    watering_can: 'Penyiram',
  },
  en: {
    hand: 'Hand',
    axe: 'Axe',
    pickaxe: 'Pickaxe',
    watering_can: 'Watering Can',
  },
  'ja-ro': {
    hand: 'Te',
    axe: 'Ono',
    pickaxe: 'Tsuruhashi',
    watering_can: 'Jouro',
  },
};

export const FURNITURE_TEXT: Record<
  Language,
  Record<FurnitureId, { name: string; effect: string }>
> = {
  id: {
    wooden_bed: { name: 'Ranjang Kayu', effect: 'Tidur → Hari baru & Stamina 100%' },
    alchemy_table: { name: 'Meja Alkimia', effect: 'Racik Match-3 di dalam rumah' },
    herb_rack: { name: 'Rak Ramuan', effect: '+4d waktu di semua Match-3' },
    bakery_oven: { name: 'Oven Batu Bata', effect: 'Panggang Roti (+40 Stamina)' },
    planter_box: { name: 'Kotak Tanam', effect: 'Tanam bibit herbal di halaman' },
    garden_lantern: { name: 'Lentera Taman', effect: 'Cahaya hangat saat senja & malam' },
    crystal_prism: { name: 'Prisma Kristal', effect: '+10% bonus skor Match-3' },
    stone_path: { name: 'Jalan Batu', effect: 'Dekorasi setapak rapi' },
    wood_fence: { name: 'Pagar Kayu', effect: 'Pagar batas kebun' },
    cozy_rug: { name: 'Karpet Hangat', effect: 'Dekorasi dalam ruangan' },
  },
  en: {
    wooden_bed: { name: 'Wooden Bed', effect: 'Sleep → Next day & 100% Stamina' },
    alchemy_table: { name: 'Alchemy Table', effect: 'Brew Match-3 inside your house' },
    herb_rack: { name: 'Herb Rack', effect: '+4s timer on all Match-3 boards' },
    bakery_oven: { name: 'Brick Oven', effect: 'Bake Warm Bread (+40 Stamina)' },
    planter_box: { name: 'Planter Box', effect: 'Grow herbal seeds in your yard' },
    garden_lantern: { name: 'Garden Lantern', effect: 'Warm glow pool at dusk & night' },
    crystal_prism: { name: 'Crystal Prism', effect: '+10% score bonus in Match-3' },
    stone_path: { name: 'Stone Path', effect: 'Cozy cobble garden path' },
    wood_fence: { name: 'Wood Fence', effect: 'Rustic timber fence' },
    cozy_rug: { name: 'Cozy Rug', effect: 'Warm woven floor rug' },
  },
  'ja-ro': {
    wooden_bed: { name: 'Ki no Bed', effect: 'Neru → Tsugi no asa & Tairyoku 100%' },
    alchemy_table: { name: 'Renkin Table', effect: 'Ie no naka de Match-3 renkin' },
    herb_rack: { name: 'Yakusou Tana', effect: 'Subete no Match-3 jikan +4s' },
    bakery_oven: { name: 'Renga no Kamado', effect: 'Pan wo yaku (+40 Tairyoku)' },
    planter_box: { name: 'Planter', effect: 'Niwa de tane wo sodateru' },
    garden_lantern: { name: 'Niwa Lantern', effect: 'Yoru ni attakaku hikaru' },
    crystal_prism: { name: 'Suishou Prism', effect: 'Match-3 score +10%' },
    stone_path: { name: 'Ishidatami', effect: 'Oshare na niwa no michi' },
    wood_fence: { name: 'Ki no Saku', effect: 'Hatake no kakoi' },
    cozy_rug: { name: 'Attaka Rug', effect: 'Heya no kazari' },
  },
};
