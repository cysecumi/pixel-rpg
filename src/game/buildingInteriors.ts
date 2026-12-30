import * as THREE from 'three';
import { buildFurniture3D, buildLantern3D, buildStation3D, sharedGeos, sharedMats } from './models3d';
import type { Language, RegionId, StationDef } from './types';
import { shiftCoord } from './worldChunks';

function doorCoords(regionId: RegionId, x: number, y: number, returnX: number, returnY: number) {
  const d = shiftCoord(regionId, x, y);
  const r = shiftCoord(regionId, returnX, returnY);
  return { x: d.x, y: d.y, returnX: r.x, returnY: r.y };
}

export type EnterableBuildingId =
  | 'apothecary'
  | 'bakery'
  | 'greenhouse'
  | 'windmill'
  | 'castle_keep'
  | 'clock_tower'
  | 'guild_hall'
  | 'ranger_cabin'
  | 'lighthouse'
  | 'cathedral_interior';

export interface InteriorPropDef {
  kind:
    | 'throne'
    | 'royal_pillar'
    | 'royal_banner'
    | 'treasure_chest'
    | 'bookshelf'
    | 'tall_bookshelf'
    | 'study_desk'
    | 'quest_board'
    | 'fireplace'
    | 'banquet_table'
    | 'armor_stand'
    | 'bread_rack'
    | 'altar'
    | 'church_pew'
    | 'counter'
    | 'flour_sack'
    | 'mill_gear'
    | 'clock_gear'
    | 'map_table'
    | 'beacon_core'
    | 'lamp'
    | 'cauldron'
    | 'alembic'
    | 'bed'
    | 'alchemy_table'
    | 'herb_rack'
    | 'bakery_oven'
    | 'planter_box'
    | 'cozy_rug';
  x: number;
  y: number;
  solid?: boolean;
  rot?: number;
}

export interface InteriorInteractDef {
  id: string;
  x: number;
  y: number;
  label: Record<Language, string>;
  action: 'dialog' | 'rest' | 'sleep_prompt' | 'bake_bread' | 'brew_salve';
  speaker?: Record<Language, string>;
  lines?: Record<Language, string[]>;
}

export interface InteriorNpcDef {
  id: string;
  x: number;
  y: number;
  dir: 'down' | 'up' | 'left' | 'right';
  sprite: string; // pakai role sprite yang didukung textures3d.ts
  name: Record<Language, string>;
  role: Record<Language, string>;
  lines: Record<Language, string[]>;
  onlyHours?: { start: number; end: number };
}

export interface BuildingInteriorDef {
  id: EnterableBuildingId;
  regionId: RegionId;
  grid: string[];
  spawnX: number;
  spawnY: number;
  exitX: number;
  exitY: number;
  exitW: number;
  overworldDoor: { x: number; y: number; returnX: number; returnY: number };
  bgColor: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  props: InteriorPropDef[];
  interactables: InteriorInteractDef[];
  npcs?: InteriorNpcDef[];
}

export const BUILDING_INTERIORS: Record<EnterableBuildingId, BuildingInteriorDef> = {
  apothecary: {
    id: 'apothecary',
    regionId: 'village_square',
    grid: [
      'WWWWWWWWWWW',
      'WIIIIIIIIIW',
      'WIIIIIIIIIW',
      'WIIIRRRIIIW',
      'WIIIRRRIIIW',
      'WIIIIIIIIIW',
      'WIIIIIIIIIW',
      'WIIIIppIIIW',
      'WWWWWppWWWW',
    ],
    spawnX: 5.5,
    spawnY: 6.4,
    exitX: 5,
    exitY: 8,
    exitW: 2,
    overworldDoor: doorCoords('village_square', 36.5, 29.7, 36.5, 30.7),
    bgColor: '#261e24',
    title: {
      id: 'Apotek Desa Briarbrook',
      en: 'Briarbrook Apothecary',
      'ja-ro': 'Briarbrook Yakkyoku',
    },
    subtitle: {
      id: 'Laboratorium Ramuan & Rak Herbal',
      en: 'Potion Counter & Herb Shelves',
      'ja-ro': 'Kusuri no Chouzaishitsu',
    },
    props: [
      { kind: 'bookshelf', x: 2, y: 1.4, solid: true },
      { kind: 'herb_rack', x: 4, y: 1.4, solid: true },
      { kind: 'herb_rack', x: 6, y: 1.4, solid: true },
      { kind: 'bookshelf', x: 8.5, y: 1.4, solid: true },
      { kind: 'counter', x: 2.5, y: 3.4, solid: true },
      { kind: 'alchemy_table', x: 5.5, y: 2.6, solid: true },
      { kind: 'cauldron', x: 8, y: 4.5, solid: true },
      { kind: 'lamp', x: 1.4, y: 1.5, solid: true },
      { kind: 'lamp', x: 9.4, y: 6.2, solid: true },
    ],
    interactables: [
      {
        id: 'apothecary_cauldron',
        x: 8,
        y: 4.5,
        label: { id: 'Racik Salep Hangat', en: 'Brew Hearthfire Salve', 'ja-ro': 'Nankou wo Chougou' },
        action: 'brew_salve',
      },
      {
        id: 'apothecary_ledger',
        x: 5.5,
        y: 2.6,
        label: { id: 'Baca Catatan Ramuan', en: 'Read Remedy Ledger', 'ja-ro': 'Chougou Memo wo Yomu' },
        action: 'dialog',
        speaker: { id: 'Catatan Tetua Rowan', en: 'Elder Rowan’s Notes', 'ja-ro': 'Rowan no Memo' },
        lines: {
          id: [
            'Campuran Beri Surya dan Daun Bulan selalu menjadi dasar ramuan penyembuh terbaik di Briarbrook.',
            'Kumpulkan kristal sungai dan bunga bintang untuk meracik ramuan tingkat tinggi di kuil dan kota!',
          ],
          en: [
            'Sunberry and Moonleaf remain the heart of Briarbrook’s classic warming remedies.',
            'Gather River Crystals and Star Blossoms to brew royal elixirs across the realm!',
          ],
          'ja-ro': [
            'Taiyou-ichigo to Tsukiha ga kono mura no kihon no chougou zairyou da.',
            'Kawa no suishou ya hoshi-bana mo atsumete joukyuu kusuri wo tsukurou!',
          ],
        },
      },
    ],
    npcs: [
      {
        id: 'inpc_apothecary_assistant',
        x: 2.5,
        y: 4.8,
        dir: 'right',
        sprite: 'florist',
        name: { id: 'Elise', en: 'Elise', 'ja-ro': 'Elise' },
        role: { id: 'Asisten Apoteker', en: 'Apothecary Assistant', 'ja-ro': 'Yakkyoku Joshu' },
        lines: {
          id: [
            'Selamat datang di Apotek Briarbrook! Kami meracik salep dan tonik terbaik dari herbal segar lembah.',
            'Tetua Rowan sering datang ke sini saat malam untuk memeriksa kuali ramuan.',
          ],
          en: [
            'Welcome to Briarbrook Apothecary! We brew the finest warming salves and tonics from valley herbs.',
            'Elder Rowan often visits in the quiet evenings to inspect the simmering cauldron.',
          ],
          'ja-ro': [
            'Briarbrook Yakkyoku e youkoso! Tani no yakusou de tsukutta nankou ya tonikku ga arimasu yo.',
            'Rowan chourou wa yoru ni naru to yoku kama no様子 wo mi ni kimasu.',
          ],
        },
      },
    ],
  },

  bakery: {
    id: 'bakery',
    regionId: 'village_square',
    grid: [
      'WWWWWWWWWWW',
      'WIIIIIIIIIW',
      'WIIIIIIIIIW',
      'WIIIRRRIIIW',
      'WIIIRRRIIIW',
      'WIIIIIIIIIW',
      'WIIIIIIIIIW',
      'WIIIIppIIIW',
      'WWWWWppWWWW',
    ],
    spawnX: 5.5,
    spawnY: 6.4,
    exitX: 5,
    exitY: 8,
    exitW: 2,
    overworldDoor: doorCoords('village_square', 50.5, 29.7, 50.5, 30.7),
    bgColor: '#2f1f17',
    title: {
      id: 'Toko Roti Hangat Pip',
      en: 'Pip’s Warm Bakery',
      'ja-ro': 'Pip no Panya',
    },
    subtitle: {
      id: 'Aroma Roti Panggang & Oven Bata',
      en: 'Brick Oven & Fresh Loaves',
      'ja-ro': 'Renga Kamado to Yakitatesan',
    },
    props: [
      { kind: 'bakery_oven', x: 2.5, y: 1.5, solid: true },
      { kind: 'bakery_oven', x: 4.5, y: 1.5, solid: true },
      { kind: 'flour_sack', x: 7.5, y: 1.6, solid: true },
      { kind: 'flour_sack', x: 8.6, y: 1.8, solid: true },
      { kind: 'counter', x: 5.5, y: 3.4, solid: true },
      { kind: 'counter', x: 7.2, y: 3.4, solid: true },
      { kind: 'lamp', x: 9.4, y: 1.5, solid: true },
      { kind: 'lamp', x: 1.5, y: 6.2, solid: true },
    ],
    interactables: [
      {
        id: 'bakery_hearth_oven',
        x: 2.5,
        y: 1.5,
        label: { id: 'Panggang Roti (1 Beri + 1 Madu)', en: 'Bake Bread (1 Berry + 1 Honey)', 'ja-ro': 'Pan wo Yaku' },
        action: 'bake_bread',
      },
      {
        id: 'bakery_counter',
        x: 6.3,
        y: 3.4,
        label: { id: 'Cicipi Roti Hangat', en: 'Sample Warm Bread', 'ja-ro': 'Pan wo Ajimi' },
        action: 'rest',
        speaker: { id: 'Dapur Pip', en: 'Pip’s Pastry Counter', 'ja-ro': 'Pip no Panya' },
        lines: {
          id: ['Roti madu hangat baru keluar dari oven! Stamina terasa pulih kembali.'],
          en: ['Fresh honey bread straight from the brick oven! Your stamina feels restored.'],
          'ja-ro': ['Yakitatesan no hachimitsu pan! Tairyoku ga kaifuku shita!'],
        },
      },
    ],
    npcs: [
      {
        id: 'inpc_bakery_apprentice',
        x: 4.5,
        y: 4.8,
        dir: 'up',
        sprite: 'baker',
        name: { id: 'Milo', en: 'Milo', 'ja-ro': 'Milo' },
        role: { id: 'Murid Toko Roti', en: 'Bakery Apprentice', 'ja-ro': 'Pan-ya no Deshi' },
        lines: {
          id: [
            'Aroma roti manis segar selalu mengisi ruangan ini sejak fajar menyingsing!',
            'Kamu bisa menggunakan oven perapian di samping untuk memanggang roti hangat sendiri.',
          ],
          en: [
            'The warm aroma of fresh sweetbread fills the shop from dawn till dusk!',
            'You can use the stone hearth oven beside me to bake warm crusty loaves yourself.',
          ],
          'ja-ro': [
            'Asa kara yakitate pan no ii kaori ga misejuu ni hirogatte imasu!',
            'Tonari no ishikama wo tsukatte, jibun de atatakai pan wo yaku koto mo dekimasu yo.',
          ],
        },
      },
    ],
  },

  greenhouse: {
    id: 'greenhouse',
    regionId: 'herb_meadow',
    grid: [
      'WWWWWWWWWWW',
      'WccfffffccW',
      'WccfffffccW',
      'WcccccccccW',
      'WccfffffccW',
      'WccfffffccW',
      'WcccccccccW',
      'WccccppcccW',
      'WWWWWppWWWW',
    ],
    spawnX: 5.5,
    spawnY: 6.4,
    exitX: 5,
    exitY: 8,
    exitW: 2,
    overworldDoor: doorCoords('herb_meadow', 21, 29.7, 21, 30.4),
    bgColor: '#1a2c22',
    title: {
      id: 'Rumah Kaca Botani',
      en: 'Botanical Greenhouse',
      'ja-ro': 'Shokubutsu Onshitsu',
    },
    subtitle: {
      id: 'Koleksi Herbal Langka Tessa',
      en: 'Tessa’s Lush Herb Beds',
      'ja-ro': 'Tessa no Yakusou Onshitsu',
    },
    props: [
      { kind: 'planter_box', x: 3.5, y: 1.8, solid: true },
      { kind: 'planter_box', x: 5.5, y: 1.8, solid: true },
      { kind: 'planter_box', x: 7.5, y: 1.8, solid: true },
      { kind: 'herb_rack', x: 1.8, y: 1.4, solid: true },
      { kind: 'planter_box', x: 3.5, y: 4.8, solid: true },
      { kind: 'planter_box', x: 7.5, y: 4.8, solid: true },
      { kind: 'lamp', x: 9.4, y: 1.6, solid: true },
      { kind: 'lamp', x: 1.5, y: 6.2, solid: true },
    ],
    interactables: [
      {
        id: 'greenhouse_flora',
        x: 5.5,
        y: 1.8,
        label: { id: 'Periksa Tanaman Kaca', en: 'Inspect Rare Flora', 'ja-ro': 'Yakusou wo Miru' },
        action: 'dialog',
        speaker: { id: 'Buku Catatan Tessa', en: 'Tessa’s Botanical Journal', 'ja-ro': 'Tessa no Kiroku' },
        lines: {
          id: [
            'Atap kaca ini menjaga kelembapan embun sepanjang hari agar Daun Bulan dan Bunga Bintang tumbuh subur.',
            'Jangan lupa menyiram tanaman di ladang pondokmu agar bisa dipanen esok pagi!',
          ],
          en: [
            'These glass panes hold morning dew all day so Moonleaf and Star Blossoms thrive indoors.',
            'Remember to water your homestead crops before sleeping so they bloom by dawn!',
          ],
          'ja-ro': [
            'Kono garasu onshitsu de Tsukiha ya Hoshi-bana ga genki ni sodatsu yo.',
            'Jibun no hatake ni mo mizu wo yaru no wo wasurenaide ne!',
          ],
        },
      },
    ],
  },

  windmill: {
    id: 'windmill',
    regionId: 'old_mill_creek',
    grid: [
      'WWWWWWWWWWW',
      'WIIIIIIIIIW',
      'WIIIIIIIIIW',
      'WIIIRRRIIIW',
      'WIIIRRRIIIW',
      'WIIIIIIIIIW',
      'WIIIIIIIIIW',
      'WIIIIppIIIW',
      'WWWWWppWWWW',
    ],
    spawnX: 5.5,
    spawnY: 6.4,
    exitX: 5,
    exitY: 8,
    exitW: 2,
    overworldDoor: doorCoords('old_mill_creek', 74, 29.7, 74, 30.6),
    bgColor: '#292118',
    title: {
      id: 'Dalam Kincir Angin Tua',
      en: 'Old Creek Windmill',
      'ja-ro': 'Fuusha no Naka',
    },
    subtitle: {
      id: 'Roda Gigi Kayu & Batu Giling',
      en: 'Wooden Gears & Millstone',
      'ja-ro': 'Haguruma to Ishiusu',
    },
    props: [
      { kind: 'mill_gear', x: 5.5, y: 2.3, solid: true },
      { kind: 'flour_sack', x: 2.2, y: 1.8, solid: true },
      { kind: 'flour_sack', x: 2.4, y: 3.1, solid: true },
      { kind: 'flour_sack', x: 8.6, y: 2.0, solid: true },
      { kind: 'alembic', x: 8.5, y: 4.2, solid: true },
      { kind: 'lamp', x: 1.5, y: 6.2, solid: true },
      { kind: 'lamp', x: 9.4, y: 6.2, solid: true },
    ],
    interactables: [
      {
        id: 'windmill_gears',
        x: 5.5,
        y: 2.3,
        label: { id: 'Periksa Poros Kincir', en: 'Inspect Mill Shaft', 'ja-ro': 'Fuusha no Jiku wo Miru' },
        action: 'dialog',
        speaker: { id: 'Kincir Miller Bram', en: 'Miller Bram’s Millhouse', 'ja-ro': 'Bram no Fuusha' },
        lines: {
          id: [
            'Poros kayu ek ini digerakkan angin lembah untuk menggiling gandum dan menyalurkan air ke bendungan timur.',
            'Kumpulkan kayu, batu, dan engsel besi lalu temui Bram di luar untuk memperluas pondokmu!',
          ],
          en: [
            'This oak shaft harnesses the creek breeze to mill grain and power the eastern sluice.',
            'Bring wood, stone, and iron hinges to Bram outside whenever you wish to upgrade your cottage!',
          ],
          'ja-ro': [
            'Kono kashi no jiku ga kaze wo ukete mugi wo hiki, suimon wo ugokashite iru n da.',
            'Koya wo ookiku shitai toki wa soto no Bram ni zairyou wo motte ikou!',
          ],
        },
      },
    ],
  },

  castle_keep: {
    id: 'castle_keep',
    regionId: 'royal_city',
    grid: [
      'WWWWWWWWWWWWWWWWW',
      'WuuuuuuuuuuuuuuuW',
      'WuuuuuRRRRRuuuuuW',
      'WuuuuuRRRRRuuuuuW',
      'WuuuuuuRRRuuuuuuW',
      'WuuuuuuRRRuuuuuuW',
      'WuuuuuuRRRuuuuuuW',
      'WuuuuuuRRRuuuuuuW',
      'WuuuuuuRRRuuuuuuW',
      'WuuuuuuRRRuuuuuuW',
      'WuuuuuuRRRuuuuuuW',
      'WuuuuuuupppuuuuuW',
      'WWWWWWWWpppWWWWWW',
    ],
    spawnX: 8,
    spawnY: 10.2,
    exitX: 8,
    exitY: 12,
    exitW: 3,
    overworldDoor: doorCoords('royal_city', 96.5, 9.9, 96.5, 11.1),
    bgColor: '#1e1930',
    title: {
      id: 'Aula Singgasana Kastil Crownport',
      en: 'Crownport Royal Castle Hall',
      'ja-ro': 'Crownport Oujou no Ma',
    },
    subtitle: {
      id: 'Balairung Agung Kerajaan',
      en: 'Grand Marble Throne Room',
      'ja-ro': 'Ougon no Gyokuza no Ma',
    },
    props: [
      { kind: 'throne', x: 8, y: 2.2, solid: true },
      { kind: 'royal_banner', x: 6, y: 1.5, solid: true },
      { kind: 'royal_banner', x: 10, y: 1.5, solid: true },
      { kind: 'treasure_chest', x: 3.5, y: 2.2, solid: true },
      { kind: 'treasure_chest', x: 12.5, y: 2.2, solid: true },
      { kind: 'royal_pillar', x: 4.5, y: 4.5, solid: true },
      { kind: 'royal_pillar', x: 11.5, y: 4.5, solid: true },
      { kind: 'royal_pillar', x: 4.5, y: 8.0, solid: true },
      { kind: 'royal_pillar', x: 11.5, y: 8.0, solid: true },
      { kind: 'bookshelf', x: 2, y: 5.5, solid: true },
      { kind: 'bookshelf', x: 14, y: 5.5, solid: true },
      { kind: 'lamp', x: 5.8, y: 4.5, solid: true },
      { kind: 'lamp', x: 10.2, y: 4.5, solid: true },
      { kind: 'lamp', x: 5.8, y: 9.5, solid: true },
      { kind: 'lamp', x: 10.2, y: 9.5, solid: true },
    ],
    interactables: [
      {
        id: 'castle_throne',
        x: 8,
        y: 2.2,
        label: { id: 'Singgasana Agung Crownport', en: 'Royal Throne of Crownport', 'ja-ro': 'Oujou no Gyokuza' },
        action: 'rest',
        speaker: { id: 'Berkat Kerajaan Crownport', en: 'Crownport Royal Blessing', 'ja-ro': 'Oukoku no Shukufuku' },
        lines: {
          id: [
            'Balairung Kastil Crownport memancarkan ketenangan agung. Berkat kerajaan memulihkan semangat dan staminamu!',
          ],
          en: [
            'The grand hall of Crownport Castle radiates serene majesty. A royal blessing restores your stamina!',
          ],
          'ja-ro': [
            'Crownport oujou no ogosokana hikari ga anata no tairyoku wo iyashita!',
          ],
        },
      },
      {
        id: 'castle_chronicle',
        x: 3.5,
        y: 2.2,
        label: { id: 'Peti Arsip Kerajaan', en: 'Royal Treasury Archive', 'ja-ro': 'Oushitsu no Hako' },
        action: 'dialog',
        speaker: { id: 'Tambo Kastil Crownport', en: 'Chronicle of Crownport', 'ja-ro': 'Crownport Oukokushi' },
        lines: {
          id: [
            'Sejak berdirinya Mercer dan Alchemist Guild, para apoteker Briarbrook selalu dianugerahi kehormatan melintasi gerbang kastil.',
            'Hanya Eliksir Festival Cahaya Mentari yang mampu menyalakan mercusuar perayaan kerajaan di malam festival!',
          ],
          en: [
            'Since the founding of the Guild, apothecaries of Briarbrook have held free passage through these castle gates.',
            'Only the Sunbeam Festival Elixir can crown the royal celebration across Harbor, Mine, and Springs!',
          ],
          'ja-ro': [
            'Briarbrook no chougoushi wa itsu demo kono oujou ni hairu koto ga yurusarete iru.',
            'Taiyou-sai no Elixir wo kansei sasete oukoku no matsuri wo shukufuku shiyou!',
          ],
        },
      },
    ],
  },

  clock_tower: {
    id: 'clock_tower',
    regionId: 'royal_city',
    grid: [
      'WWWWWWWWWWW',
      'WcccccccccW',
      'WccRRRRRccW',
      'WccRRRRRccW',
      'WccRRRRRccW',
      'WcccccccccW',
      'WcccccccccW',
      'WccccppcccW',
      'WWWWWppWWWW',
    ],
    spawnX: 5.5,
    spawnY: 6.4,
    exitX: 5,
    exitY: 8,
    exitW: 2,
    overworldDoor: doorCoords('royal_city', 85.5, 20.8, 85.5, 21.8),
    bgColor: '#1b2030',
    title: {
      id: 'Menara Jam Crownport',
      en: 'Crownport Clock Tower',
      'ja-ro': 'Crownport Tokeidai',
    },
    subtitle: {
      id: 'Ruang Roda Gigi Emas',
      en: 'Golden Clockwork Chamber',
      'ja-ro': 'Ougon no Haguruma Shitsu',
    },
    props: [
      { kind: 'clock_gear', x: 5.5, y: 2.8, solid: true },
      { kind: 'bookshelf', x: 2, y: 1.5, solid: true },
      { kind: 'bookshelf', x: 9, y: 1.5, solid: true },
      { kind: 'lamp', x: 1.6, y: 5.8, solid: true },
      { kind: 'lamp', x: 9.4, y: 5.8, solid: true },
    ],
    interactables: [
      {
        id: 'clock_mechanism',
        x: 5.5,
        y: 2.8,
        label: { id: 'Periksa Mesin Jam Emas', en: 'Inspect Golden Clockwork', 'ja-ro': 'Tokei no Haguruma' },
        action: 'dialog',
        speaker: { id: 'Mekanisme Menara Jam', en: 'Grand Timepiece', 'ja-ro': 'Dai-Tokei no Shikumi' },
        lines: {
          id: [
            'Detak jarum raksasa menara ini menjaga jadwal Karavan Marco, pergantian fajar, dan lonceng malam di seluruh Crownport.',
          ],
          en: [
            'These golden gears keep time for Marco’s traveling caravan, dawn chimes, and dusk lanterns across Crownport.',
          ],
          'ja-ro': [
            'Kono ougon no haguruma ga machi no asa to yoru, soshite Marco no tabishou wo kizande iru.',
          ],
        },
      },
    ],
  },

  guild_hall: {
    id: 'guild_hall',
    regionId: 'royal_city',
    grid: [
      'WWWWWWWWWWWWW',
      'WIIIIIIIIIIIW',
      'WIIIRRRRRIIIW',
      'WIIIRRRRRIIIW',
      'WIIIRRRRRIIIW',
      'WIIIIIIIIIIIW',
      'WIIIIIIIIIIIW',
      'WIIIIIIIIIIIW',
      'WIIIIIppIIIIW',
      'WWWWWWppWWWWW',
    ],
    spawnX: 6.5,
    spawnY: 7.2,
    exitX: 6,
    exitY: 9,
    exitW: 2,
    overworldDoor: doorCoords('royal_city', 107, 19.8, 107, 20.8),
    bgColor: '#291a1c',
    title: {
      id: 'Balai Serikat Alkimia',
      en: 'Alchemist Guild Hall',
      'ja-ro': 'Renkinjutsushi Guild',
    },
    subtitle: {
      id: 'Aula Riset & Perpustakaan Resep',
      en: 'Grand Research & Recipe Hall',
      'ja-ro': 'Kenkyuu to Chougou no Ma',
    },
    props: [
      { kind: 'bookshelf', x: 2.2, y: 1.5, solid: true },
      { kind: 'bookshelf', x: 4.5, y: 1.5, solid: true },
      { kind: 'bookshelf', x: 8.5, y: 1.5, solid: true },
      { kind: 'bookshelf', x: 10.8, y: 1.5, solid: true },
      { kind: 'royal_banner', x: 6.5, y: 1.4, solid: true },
      { kind: 'alchemy_table', x: 4.5, y: 4.2, solid: true },
      { kind: 'alchemy_table', x: 8.5, y: 4.2, solid: true },
      { kind: 'alembic', x: 6.5, y: 3.4, solid: true },
      { kind: 'lamp', x: 1.6, y: 6.5, solid: true },
      { kind: 'lamp', x: 11.4, y: 6.5, solid: true },
    ],
    interactables: [
      {
        id: 'guild_ledger',
        x: 6.5,
        y: 3.4,
        label: { id: 'Baca Piagam Serikat Alkimia', en: 'Read Guild Charter', 'ja-ro': 'Guild Kenshou wo Yomu' },
        action: 'dialog',
        speaker: { id: 'Piagam Serikat Crownport', en: 'Crownport Guild Charter', 'ja-ro': 'Guild Kenshou' },
        lines: {
          id: [
            'Selamat datang di Balai Serikat! Di sinilah para ahli alkimia mencatat penemuan kristal tambang, mata air sakura, dan resep rahasia.',
            'Selesaikan pesanan penduduk dan lengkapi empat relik kuno untuk meraih gelar Master Apoteker!',
          ],
          en: [
            'Welcome to the Guild Hall! Scholars here chart Crystal Mine veins, Sakura Springs, and master elixirs.',
            'Aid villagers and gather the four ancient relics to earn the title of Grand Apothecary!',
          ],
          'ja-ro': [
            'Guild e youkoso! Koko de wa kouzan ya sakura onsen no chougou ga kiroku sarete iru.',
            'Yottsu no ihin wo atsumete saikou no chougoushi wo mezasou!',
          ],
        },
      },
    ],
  },

  ranger_cabin: {
    id: 'ranger_cabin',
    regionId: 'deep_forest',
    grid: [
      'WWWWWWWWWWW',
      'WIIIIIIIIIW',
      'WIIIIIIIIIW',
      'WIIIRRRIIIW',
      'WIIIRRRIIIW',
      'WIIIIIIIIIW',
      'WIIIIIIIIIW',
      'WIIIIppIIIW',
      'WWWWWppWWWW',
    ],
    spawnX: 5.5,
    spawnY: 6.4,
    exitX: 5,
    exitY: 8,
    exitW: 2,
    overworldDoor: doorCoords('deep_forest', 92.5, 61.7, 92.5, 62.7),
    bgColor: '#221c16',
    title: {
      id: 'Kabin Penjaga Hutan',
      en: 'Forest Ranger Cabin',
      'ja-ro': 'Mori no Bansha Goya',
    },
    subtitle: {
      id: 'Pos Peristirahatan & Peta Rimba',
      en: 'Cozy Rest Post & Trail Map',
      'ja-ro': 'Kyuusoku to Mori no Chizu',
    },
    props: [
      { kind: 'bed', x: 2.2, y: 2.0, solid: true },
      { kind: 'map_table', x: 5.5, y: 2.8, solid: true },
      { kind: 'bookshelf', x: 8.6, y: 1.5, solid: true },
      { kind: 'herb_rack', x: 8.6, y: 3.4, solid: true },
      { kind: 'lamp', x: 1.5, y: 6.0, solid: true },
      { kind: 'lamp', x: 9.4, y: 6.0, solid: true },
    ],
    interactables: [
      {
        id: 'ranger_bed',
        x: 2.2,
        y: 2.0,
        label: { id: 'Istirahat di Kabin Penjaga', en: 'Rest at Ranger Bunk', 'ja-ro': 'Goya de Yasumu' },
        action: 'sleep_prompt',
      },
      {
        id: 'ranger_map',
        x: 5.5,
        y: 2.8,
        label: { id: 'Lihat Peta Hutan Timur', en: 'Inspect Forest Trail Map', 'ja-ro': 'Mori no Chizu wo Miru' },
        action: 'dialog',
        speaker: { id: 'Peta Penjaga Soren', en: 'Ranger Soren’s Map', 'ja-ro': 'Soren no Chizu' },
        lines: {
          id: [
            'Jalur timur dari Hutan Dalam menembus langsung ke Pemandian Sakura, sementara jalur selatan menuju Dermaga Pelabuhan Cahaya!',
          ],
          en: [
            'The eastern trail from Deep Forest leads straight to Sakura Springs, and the southern road opens onto Sunlit Harbor!',
          ],
          'ja-ro': [
            'Higashi no michi wa Sakura Onsen e, minami no michi wa Minato e tsuzuite iru yo!',
          ],
        },
      },
    ],
  },

  lighthouse: {
    id: 'lighthouse',
    regionId: 'sunlit_harbor',
    grid: [
      'WWWWWWWWW',
      'WqqqqqqqW',
      'WqqRRRqqW',
      'WqqRRRqqW',
      'WqqqqqqqW',
      'WqqqqqqqW',
      'WqqqppqqW',
      'WWWWppWWW',
    ],
    spawnX: 4.5,
    spawnY: 5.4,
    exitX: 4,
    exitY: 7,
    exitW: 2,
    overworldDoor: doorCoords('sunlit_harbor', 133, 89.3, 133, 90.2),
    bgColor: '#162230',
    title: {
      id: 'Menara Mercusuar Pelabuhan',
      en: 'Harbor Lighthouse Tower',
      'ja-ro': 'Minato no Toudai Naibu',
    },
    subtitle: {
      id: 'Inti Suar Emas & Buku Pelaut',
      en: 'Golden Beacon Core & Sea Log',
      'ja-ro': 'Ougon no Hikari to Koukaishi',
    },
    props: [
      { kind: 'beacon_core', x: 4.5, y: 2.3, solid: true },
      { kind: 'map_table', x: 2.2, y: 3.4, solid: true },
      { kind: 'bookshelf', x: 6.8, y: 1.8, solid: true },
      { kind: 'lamp', x: 1.5, y: 5.2, solid: true },
      { kind: 'lamp', x: 7.4, y: 5.2, solid: true },
    ],
    interactables: [
      {
        id: 'lighthouse_core',
        x: 4.5,
        y: 2.3,
        label: { id: 'Baca Catatan Mercusuar', en: 'Read Lighthouse Log', 'ja-ro': 'Toudai Nisshi wo Yomu' },
        action: 'dialog',
        speaker: { id: 'Inti Mercusuar Cahaya', en: 'Sunlit Harbor Beacon', 'ja-ro': 'Minato no Toudai' },
        lines: {
          id: [
            'Lensa kristal emas ini berputar sepanjang malam menuntun kapal dagang dan perahu layar pulang ke Dermaga Pelabuhan Cahaya.',
          ],
          en: [
            'This golden crystal lens sweeps across the bay every night, guiding merchant ships safely home to Sunlit Harbor.',
          ],
          'ja-ro': [
            'Kono ougon no renzu ga yoru no umi wo terashi, fune wo anzen ni minato e michibiite iru.',
          ],
        },
      },
    ],
  },

  cathedral_interior: {
    id: 'cathedral_interior',
    regionId: 'royal_city',
    grid: [
      'WWWWWWWWWWWWW',
      'WIIIIIIIIIIIW',
      'WIIIRRRRRIIIW',
      'WIIIRRRRRIIIW',
      'WIIIIIIIIIIIW',
      'WIIIIIIIIIIIW',
      'WIIIIIppIIIIW',
      'WWWWWWppWWWWW',
    ],
    spawnX: 6.5,
    spawnY: 6.4,
    exitX: 6,
    exitY: 7,
    exitW: 2,
    overworldDoor: doorCoords('royal_city', 98.5, 16.9, 98.5, 18.0),
    bgColor: '#1c1b2e',
    title: {
      id: 'Kapel Gotik & Menara Lonceng',
      en: 'Gothic Chapel & Belfry',
      'ja-ro': 'Gotik no Shisandou',
    },
    subtitle: {
      id: 'Aula Pendoa & Jendela Kaca Berwarna',
      en: 'Stained Glass Sanctuary',
      'ja-ro': 'Sutendo Glass no Seidan',
    },
    props: [
      { kind: 'royal_banner', x: 6.5, y: 1.4, solid: true },
      { kind: 'bookshelf', x: 3, y: 1.8, solid: true },
      { kind: 'bookshelf', x: 10, y: 1.8, solid: true },
      { kind: 'cozy_rug', x: 6.5, y: 3.5, solid: false },
      { kind: 'lamp', x: 1.6, y: 5.5, solid: true },
      { kind: 'lamp', x: 11.4, y: 5.5, solid: true },
    ],
    interactables: [
      {
        id: 'cathedral_altar',
        x: 6.5,
        y: 2.2,
        label: { id: 'Doa di Altar Suci', en: 'Pray at Sacred Altar', 'ja-ro': 'Seinaru Altar de Inoru' },
        action: 'rest',
        speaker: { id: 'Paduan Suara Kapel', en: 'Chapel Sanctuary', 'ja-ro': 'Seidou no Hibiki' },
        lines: {
          id: ['Cahaya damai menembus jendela kaca patri kapel. Stamina dan ketenangan jiwamu pulih sepenuhnya!'],
          en: ['Peaceful light filters through the stained glass sanctuary. Your stamina and spirit are fully restored!'],
          'ja-ro': ['Seidou no hikari ga kokoro wo iyashi, tairyoku ga zenkai shita!'],
        },
      },
    ],
  },
};

export const ENTERABLE_BUILDINGS_LIST = Object.values(BUILDING_INTERIORS);

export function getBuildingInterior(id: string | undefined): BuildingInteriorDef | null {
  if (!id) return null;
  return (BUILDING_INTERIORS as Record<string, BuildingInteriorDef | undefined>)[id] ?? null;
}

export function buildBuildingInteriorProps3D(def: BuildingInteriorDef): THREE.Group {
  const g = new THREE.Group();
  const wood = sharedMats.std('#8c5b34');
  const darkWood = sharedMats.std('#4a2d18');
  const marble = sharedMats.std('#f2ece0');
  const gold = sharedMats.std('#e5b34c');
  const crimson = sharedMats.std('#b83030');

  for (const prop of def.props) {
    let node: THREE.Group | null = null;
    switch (prop.kind) {
      case 'bed':
        node = buildFurniture3D('wooden_bed');
        break;
      case 'alchemy_table':
        node = buildFurniture3D('alchemy_table');
        break;
      case 'herb_rack':
        node = buildFurniture3D('herb_rack');
        break;
      case 'bakery_oven':
        node = buildFurniture3D('bakery_oven');
        break;
      case 'planter_box':
        node = buildFurniture3D('planter_box');
        break;
      case 'lamp':
        node = buildLantern3D();
        break;
      case 'cauldron':
        node = buildStation3D({ id: 'int_c', regionId: def.regionId, x: prop.x, y: prop.y, kind: 'cauldron', label: '' });
        break;
      case 'alembic':
        node = buildStation3D({ id: 'int_a', regionId: def.regionId, x: prop.x, y: prop.y, kind: 'alembic', label: '' });
        break;
      case 'throne': {
        const th = new THREE.Group();
        const dais = new THREE.Mesh(sharedGeos.box(2.4, 0.3, 1.8), marble);
        dais.position.set(0, 0.15, 0);
        const seat = new THREE.Mesh(sharedGeos.box(1.1, 0.6, 0.9), gold);
        seat.position.set(0, 0.6, 0);
        const cushion = new THREE.Mesh(sharedGeos.box(0.86, 0.18, 0.72), crimson);
        cushion.position.set(0, 0.95, 0.05);
        const back = new THREE.Mesh(sharedGeos.box(1.15, 1.65, 0.24), gold);
        back.position.set(0, 1.4, -0.35);
        const crest = new THREE.Mesh(
          sharedGeos.box(0.46, 0.46, 0.26),
          sharedMats.glow('throne_gem', '#ffe57a', '#ffaa28', 0.8)
        );
        crest.position.set(0, 2.0, -0.32);
        crest.userData.glow = { day: 0.7, night: 1.5 };
        th.add(dais, seat, cushion, back, crest);
        node = th;
        break;
      }
      case 'royal_pillar': {
        const p = new THREE.Group();
        const base = new THREE.Mesh(sharedGeos.box(0.95, 0.35, 0.95), gold);
        base.position.set(0, 0.175, 0);
        const shaft = new THREE.Mesh(sharedGeos.box(0.72, 2.6, 0.72), marble);
        shaft.position.set(0, 1.65, 0);
        const cap = new THREE.Mesh(sharedGeos.box(0.95, 0.28, 0.95), gold);
        cap.position.set(0, 2.95, 0);
        p.add(base, shaft, cap);
        node = p;
        break;
      }
      case 'royal_banner': {
        const st: StationDef = { id: 'int_b', regionId: def.regionId, x: prop.x, y: prop.y, kind: 'royal_banner', label: '' };
        node = buildStation3D(st);
        break;
      }
      case 'treasure_chest': {
        const ch = new THREE.Group();
        const body = new THREE.Mesh(sharedGeos.box(0.92, 0.56, 0.64), darkWood);
        body.position.set(0, 0.28, 0);
        const trim = new THREE.Mesh(sharedGeos.box(0.96, 0.14, 0.68), gold);
        trim.position.set(0, 0.48, 0);
        const lock = new THREE.Mesh(sharedGeos.box(0.18, 0.22, 0.1), gold);
        lock.position.set(0, 0.38, 0.34);
        ch.add(body, trim, lock);
        node = ch;
        break;
      }
      case 'bookshelf': {
        const bs = new THREE.Group();
        const frame = new THREE.Mesh(sharedGeos.box(1.15, 1.65, 0.42), darkWood);
        frame.position.set(0, 0.825, 0);
        const row1 = new THREE.Mesh(sharedGeos.box(0.96, 0.28, 0.45), sharedMats.std('#c94a3c'));
        row1.position.set(0, 0.55, 0.02);
        const row2 = new THREE.Mesh(sharedGeos.box(0.96, 0.28, 0.45), sharedMats.std('#4982b8'));
        row2.position.set(0, 1.05, 0.02);
        const row3 = new THREE.Mesh(sharedGeos.box(0.96, 0.24, 0.45), sharedMats.std('#d9a840'));
        row3.position.set(0, 1.42, 0.02);
        bs.add(frame, row1, row2, row3);
        node = bs;
        break;
      }
      case 'tall_bookshelf': {
        const tbs = new THREE.Group();
        const frame = new THREE.Mesh(sharedGeos.box(1.3, 2.5, 0.44), darkWood);
        frame.position.set(0, 1.25, 0);
        const crown = new THREE.Mesh(sharedGeos.box(1.4, 0.16, 0.48), gold);
        crown.position.set(0, 2.45, 0);
        const r1 = new THREE.Mesh(sharedGeos.box(1.12, 0.38, 0.46), sharedMats.std('#c94a3c'));
        r1.position.set(0, 0.45, 0.02);
        const r2 = new THREE.Mesh(sharedGeos.box(1.12, 0.38, 0.46), sharedMats.std('#3a6ba8'));
        r2.position.set(0, 0.98, 0.02);
        const r3 = new THREE.Mesh(sharedGeos.box(1.12, 0.38, 0.46), sharedMats.std('#2d8858'));
        r3.position.set(0, 1.51, 0.02);
        const r4 = new THREE.Mesh(sharedGeos.box(1.12, 0.36, 0.46), sharedMats.std('#d9a840'));
        r4.position.set(0, 2.03, 0.02);
        tbs.add(frame, crown, r1, r2, r3, r4);
        node = tbs;
        break;
      }
      case 'study_desk': {
        const desk = new THREE.Group();
        const body = new THREE.Mesh(sharedGeos.box(1.35, 0.72, 0.82), darkWood);
        body.position.set(0, 0.36, 0);
        const top = new THREE.Mesh(sharedGeos.box(1.48, 0.12, 0.95), wood);
        top.position.set(0, 0.78, 0);
        const book = new THREE.Mesh(sharedGeos.box(0.55, 0.06, 0.42), sharedMats.std('#f5eedc'));
        book.position.set(-0.24, 0.87, 0.04);
        const lampBase = new THREE.Mesh(sharedGeos.box(0.18, 0.28, 0.18), gold);
        lampBase.position.set(0.42, 0.94, -0.18);
        const lampGlow = new THREE.Mesh(
          sharedGeos.box(0.22, 0.22, 0.22),
          sharedMats.glow('study_lamp', '#ffe88a', '#ffa824', 0.85)
        );
        lampGlow.position.set(0.42, 1.15, -0.18);
        lampGlow.userData.glow = { day: 0.5, night: 1.2 };
        desk.add(body, top, book, lampBase, lampGlow);
        node = desk;
        break;
      }
      case 'quest_board': {
        const qb = new THREE.Group();
        const leg1 = new THREE.Mesh(sharedGeos.box(0.14, 1.85, 0.14), darkWood);
        leg1.position.set(-0.62, 0.925, 0);
        const leg2 = new THREE.Mesh(sharedGeos.box(0.14, 1.85, 0.14), darkWood);
        leg2.position.set(0.62, 0.925, 0);
        const board = new THREE.Mesh(sharedGeos.box(1.42, 1.1, 0.12), wood);
        board.position.set(0, 1.3, 0);
        const trim = new THREE.Mesh(sharedGeos.box(1.5, 0.12, 0.16), darkWood);
        trim.position.set(0, 1.9, 0);
        const p1 = new THREE.Mesh(sharedGeos.box(0.32, 0.38, 0.04), sharedMats.std('#f2e8cf'));
        p1.position.set(-0.35, 1.42, 0.08);
        const p2 = new THREE.Mesh(sharedGeos.box(0.36, 0.42, 0.04), sharedMats.std('#e8d8b4'));
        p2.position.set(0.28, 1.4, 0.08);
        const p3 = new THREE.Mesh(sharedGeos.box(0.28, 0.32, 0.04), sharedMats.std('#ebdcb9'));
        p3.position.set(-0.05, 1.05, 0.08);
        qb.add(leg1, leg2, board, trim, p1, p2, p3);
        node = qb;
        break;
      }
      case 'fireplace': {
        const fp = new THREE.Group();
        const hearth = new THREE.Mesh(sharedGeos.box(1.5, 1.9, 0.65), sharedMats.std('#6e6862'));
        hearth.position.set(0, 0.95, 0);
        const mantel = new THREE.Mesh(sharedGeos.box(1.68, 0.16, 0.78), wood);
        mantel.position.set(0, 1.96, 0);
        const cavity = new THREE.Mesh(sharedGeos.box(0.92, 0.95, 0.42), sharedMats.std('#261e1b'));
        cavity.position.set(0, 0.52, 0.15);
        const log = new THREE.Mesh(sharedGeos.box(0.72, 0.16, 0.22), darkWood);
        log.position.set(0, 0.16, 0.18);
        const fire = new THREE.Mesh(
          sharedGeos.box(0.48, 0.46, 0.24),
          sharedMats.glow('fireplace_flame', '#ffdd55', '#ff5511', 1.4)
        );
        fire.position.set(0, 0.42, 0.2);
        fire.userData.glow = { day: 1.0, night: 2.2 };
        fp.add(hearth, mantel, cavity, log, fire);
        node = fp;
        break;
      }
      case 'banquet_table': {
        const bt = new THREE.Group();
        const legL = new THREE.Mesh(sharedGeos.box(0.22, 0.72, 0.95), darkWood);
        legL.position.set(-1.0, 0.36, 0);
        const legR = new THREE.Mesh(sharedGeos.box(0.22, 0.72, 0.95), darkWood);
        legR.position.set(1.0, 0.36, 0);
        const top = new THREE.Mesh(sharedGeos.box(2.4, 0.12, 1.15), wood);
        top.position.set(0, 0.78, 0);
        const runner = new THREE.Mesh(sharedGeos.box(2.44, 0.03, 0.48), crimson);
        runner.position.set(0, 0.85, 0);
        const platter1 = new THREE.Mesh(sharedGeos.box(0.42, 0.08, 0.32), gold);
        platter1.position.set(-0.45, 0.9, 0);
        const platter2 = new THREE.Mesh(sharedGeos.box(0.42, 0.08, 0.32), gold);
        platter2.position.set(0.45, 0.9, 0);
        bt.add(legL, legR, top, runner, platter1, platter2);
        node = bt;
        break;
      }
      case 'armor_stand': {
        const as = new THREE.Group();
        const stand = new THREE.Mesh(sharedGeos.box(0.46, 1.65, 0.46), darkWood);
        stand.position.set(0, 0.825, 0);
        const breastplate = new THREE.Mesh(sharedGeos.box(0.68, 0.75, 0.42), sharedMats.std('#9ea5b0'));
        breastplate.position.set(0, 0.95, 0);
        const pauldrons = new THREE.Mesh(sharedGeos.box(0.96, 0.22, 0.36), sharedMats.std('#b8c0cc'));
        pauldrons.position.set(0, 1.3, 0);
        const helmet = new THREE.Mesh(sharedGeos.box(0.42, 0.45, 0.42), sharedMats.std('#b8c0cc'));
        helmet.position.set(0, 1.62, 0);
        const plume = new THREE.Mesh(sharedGeos.box(0.12, 0.26, 0.32), crimson);
        plume.position.set(0, 1.95, -0.05);
        const shield = new THREE.Mesh(sharedGeos.box(0.12, 0.68, 0.46), sharedMats.std('#2a4e85'));
        shield.position.set(0.45, 0.85, 0.12);
        as.add(stand, breastplate, pauldrons, helmet, plume, shield);
        node = as;
        break;
      }
      case 'bread_rack': {
        const br = new THREE.Group();
        const frame = new THREE.Mesh(sharedGeos.box(1.2, 1.65, 0.48), wood);
        frame.position.set(0, 0.825, 0);
        const loafMat = sharedMats.std('#d99543');
        const goldenMat = sharedMats.std('#f0b858');
        const tier1 = new THREE.Mesh(sharedGeos.box(1.0, 0.22, 0.44), loafMat);
        tier1.position.set(0, 0.45, 0.04);
        const tier2 = new THREE.Mesh(sharedGeos.box(1.0, 0.22, 0.44), goldenMat);
        tier2.position.set(0, 0.92, 0.04);
        const tier3 = new THREE.Mesh(sharedGeos.box(1.0, 0.2, 0.44), loafMat);
        tier3.position.set(0, 1.36, 0.04);
        br.add(frame, tier1, tier2, tier3);
        node = br;
        break;
      }
      case 'altar': {
        const alt = new THREE.Group();
        const stonePed = new THREE.Mesh(sharedGeos.box(1.8, 0.82, 0.92), marble);
        stonePed.position.set(0, 0.41, 0);
        const cloth = new THREE.Mesh(sharedGeos.box(1.88, 0.14, 0.98), sharedMats.std('#2a3865'));
        cloth.position.set(0, 0.86, 0);
        const chalice = new THREE.Mesh(sharedGeos.box(0.24, 0.34, 0.24), gold);
        chalice.position.set(0, 1.05, 0);
        const relicGlow = new THREE.Mesh(
          sharedGeos.box(0.28, 0.28, 0.28),
          sharedMats.glow('altar_radiance', '#e0f4ff', '#70c8ff', 1.2)
        );
        relicGlow.position.set(0, 1.35, 0);
        relicGlow.userData.glow = { day: 0.8, night: 1.8 };
        alt.add(stonePed, cloth, chalice, relicGlow);
        node = alt;
        break;
      }
      case 'church_pew': {
        const pew = new THREE.Group();
        const seat = new THREE.Mesh(sharedGeos.box(2.2, 0.12, 0.52), wood);
        seat.position.set(0, 0.42, 0);
        const back = new THREE.Mesh(sharedGeos.box(2.2, 0.58, 0.1), darkWood);
        back.position.set(0, 0.72, -0.22);
        const endL = new THREE.Mesh(sharedGeos.box(0.12, 0.82, 0.62), darkWood);
        endL.position.set(-1.05, 0.41, 0);
        const endR = new THREE.Mesh(sharedGeos.box(0.12, 0.82, 0.62), darkWood);
        endR.position.set(1.05, 0.41, 0);
        pew.add(seat, back, endL, endR);
        node = pew;
        break;
      }
      case 'counter':
      case 'map_table': {
        const tbl = new THREE.Group();
        const legs = new THREE.Mesh(sharedGeos.box(1.2, 0.68, 0.72), darkWood);
        legs.position.set(0, 0.34, 0);
        const top = new THREE.Mesh(sharedGeos.box(1.36, 0.14, 0.88), wood);
        top.position.set(0, 0.75, 0);
        tbl.add(legs, top);
        if (prop.kind === 'map_table') {
          const map = new THREE.Mesh(sharedGeos.box(0.94, 0.04, 0.62), sharedMats.std('#f2e3bd'));
          map.position.set(0, 0.84, 0);
          tbl.add(map);
        } else {
          const loaf = new THREE.Mesh(sharedGeos.box(0.4, 0.2, 0.3), sharedMats.std('#e5a54b'));
          loaf.position.set(-0.25, 0.92, 0);
          tbl.add(loaf);
        }
        node = tbl;
        break;
      }
      case 'flour_sack': {
        const fk = new THREE.Group();
        const sack = new THREE.Mesh(sharedGeos.box(0.56, 0.62, 0.56), sharedMats.std('#ead9b8'));
        sack.position.set(0, 0.31, 0);
        const tie = new THREE.Mesh(sharedGeos.box(0.32, 0.14, 0.32), sharedMats.std('#c99d66'));
        tie.position.set(0, 0.66, 0);
        fk.add(sack, tie);
        node = fk;
        break;
      }
      case 'mill_gear':
      case 'clock_gear': {
        const isClock = prop.kind === 'clock_gear';
        const gearGrp = new THREE.Group();
        const post = new THREE.Mesh(sharedGeos.box(0.46, 2.2, 0.46), isClock ? gold : darkWood);
        post.position.set(0, 1.1, 0);
        const wheel = new THREE.Group();
        wheel.position.set(0, 1.35, 0);
        const mat = isClock ? gold : wood;
        const bar1 = new THREE.Mesh(sharedGeos.box(2.0, 0.28, 0.28), mat);
        const bar2 = new THREE.Mesh(sharedGeos.box(0.28, 2.0, 0.28), mat);
        const hub = new THREE.Mesh(sharedGeos.box(0.75, 0.75, 0.36), isClock ? marble : darkWood);
        wheel.add(bar1, bar2, hub);
        gearGrp.add(post, wheel);
        gearGrp.userData.windmillSails = wheel;
        node = gearGrp;
        break;
      }
      case 'beacon_core': {
        const bc = new THREE.Group();
        const ped = new THREE.Mesh(sharedGeos.box(1.1, 0.9, 1.1), marble);
        ped.position.set(0, 0.45, 0);
        const core = new THREE.Mesh(
          sharedGeos.box(0.62, 0.62, 0.62),
          sharedMats.glow('beacon_core', '#fff4a8', '#ffbe33', 1.4)
        );
        core.position.set(0, 1.45, 0);
        core.rotation.set(Math.PI / 4, Math.PI / 4, 0);
        core.userData.glow = { day: 1.0, night: 2.0 };
        core.userData.floatCrystal = core;
        bc.add(ped, core);
        node = bc;
        break;
      }
    }

    if (node) {
      node.position.set(prop.x, 0, prop.y);
      if (prop.rot) node.rotation.y = prop.rot;
      g.add(node);
    }
  }

  return g;
}
