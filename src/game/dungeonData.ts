import * as THREE from 'three';
import { buildCrate3D, buildLantern3D, buildPlate3D, sharedGeos, sharedMats } from './models3d';
import type { BossModeConfig, Language, RecipeDef, SaveState } from './types';
import { shiftCoord } from './worldChunks';

export type DungeonRoomId = 'ruin_entry' | 'ruin_torch' | 'ruin_mirror' | 'ruin_boss';

export interface DungeonDoorDef {
  id: string;
  x: number;
  y: number;
  toRoom: DungeonRoomId | 'overworld';
  spawnX: number;
  spawnY: number;
  spawnDir: 'down' | 'up' | 'left' | 'right';
  sealStyle?: 'iron' | 'blue' | 'gold';
  openWhenFlag?: string;
  label: Record<Language, string>;
  lockedHint?: Record<Language, string>;
}

export interface DungeonCrateDef {
  id: string;
  x: number;
  y: number;
}

export interface DungeonPlateDef {
  id: string;
  x: number;
  y: number;
}

export interface DungeonTorchDef {
  id: string;
  order: 1 | 2 | 3 | 4;
  x: number;
  y: number;
  flag: string;
}

export interface DungeonMirrorDef {
  id: string;
  x: number;
  y: number;
  defaultState: number;
  solvedState: number;
}

export interface DungeonChestDef {
  id: string;
  x: number;
  y: number;
  flag: string;
}

export interface DungeonRoomDef {
  id: DungeonRoomId;
  grid: string[];
  bgColor: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  doors: DungeonDoorDef[];
  torchesDecor: Array<{ x: number; y: number }>;
  crates?: DungeonCrateDef[];
  plates?: DungeonPlateDef[];
  lever?: { id: string; x: number; y: number };
  sequenceTorches?: DungeonTorchDef[];
  mirrors?: DungeonMirrorDef[];
  mirrorEmitter?: { x: number; y: number };
  mirrorReceptor?: { x: number; y: number };
  chests?: DungeonChestDef[];
  hasGolem?: boolean;
  hasRuneCircle?: boolean;
  runeCircleColor?: 'purple' | 'stone';
}

// Overworld entrance located on open flat quartz floor in crystal_mine (no overlap with spawns/pickups)
const portalPos = shiftCoord('crystal_mine', 147, 15);
const portalReturn = shiftCoord('crystal_mine', 147, 16.6);

export const DUNGEON_ENTRANCE = {
  id: 'sunken_alchemy_ruin_portal',
  regionId: 'crystal_mine' as const,
  x: portalPos.x,
  y: portalPos.y,
  returnX: portalReturn.x,
  returnY: portalReturn.y,
};

export const DUNGEON_FLAGS = {
  entryCleared: 'ruin_entry_cleared',
  torchCleared: 'ruin_torch_cleared',
  mirrorCleared: 'ruin_mirror_cleared',
  chestLeft: 'ruin_chest_left',
  chestRight: 'ruin_chest_right',
  bossDefeated: 'boss_ruin_guardian_defeated',
  blueprintManorT3: 'blueprint_manor_t3',
} as const;

export const BOSS_GUARDIAN_CONFIG: BossModeConfig = {
  name: 'Stone Guardian Golem',
  maxHp: 900,
  shieldElement: 'river_crystal',
  turnAttackInterval: 3,
};

export const BOSS_GUARDIAN_RECIPE: RecipeDef = {
  id: 'master_rush',
  name: 'Stone Guardian Golem',
  shortTag: 'Altar Boss',
  description: 'Break the ancient stone golem with Match-3 alchemy.',
  rewardLabel: 'Relic Inti Alkimia + Blueprint Manor Tier 3',
  durationSec: 75,
  requiredHerbs: {},
  ingredients: ['sunberry', 'moonleaf', 'river_crystal', 'ember_spice', 'star_blossom'],
  goals: [],
  starThresholds: [1200, 2100, 3200],
  coinReward: 120,
  bossMode: BOSS_GUARDIAN_CONFIG,
};

export const DUNGEON_TEXT: Record<
  Language,
  {
    dungeonName: string;
    enterPrompt: string;
    exitPrompt: string;
    pullLever: string;
    leverNeedPlate: string;
    leverOpened: string;
    platePressed: string;
    lightTorch: (order: number) => string;
    torchAlreadyLit: string;
    torchWrongOrder: string;
    torchSolved: string;
    rotateMirror: string;
    mirrorSolved: string;
    receptorHint: string;
    openChest: string;
    chestEmpty: string;
    chestLeftReward: string;
    chestRightRewardRelic: string;
    chestRightRewardCoins: string;
    golemLabel: string;
    golemLines: string[];
    golemDefeatedLines: string[];
    bossChallengeBtn: string;
    bossKicker: string;
    bossWeakness: string;
    bossLockIn: (moves: number) => string;
    bossStoneLockToast: string;
    bossWeakHit: (dmg: number) => string;
    bossStoneLabel: string;
    bossDefeatedTitle: string;
    bossDefeatedDesc: string;
    bossDefeatedToast: string;
    bossLostTitle: string;
    bossLostDesc: string;
    bossWinBtn: string;
    bossRetryBtn: string;
    bossLockedChestToast: string;
    mapMarkerLabel: string;
  }
> = {
  id: {
    dungeonName: 'Reruntuhan Alkimia Tenggelam',
    enterPrompt: 'Masuk: Reruntuhan Alkimia Tenggelam',
    exitPrompt: 'Keluar ke Tambang Kristal',
    pullLever: 'Tarik Tuas Gerbang',
    leverNeedPlate: 'Dorong peti kayu ke atas lempeng tekan terlebih dahulu!',
    leverOpened: 'Segel besi terbuka! Gerbang utara kini bisa dilalui.',
    platePressed: 'Klik! Lempeng tekan aktif — tarik tuas di kanan!',
    lightTorch: (n) => `Nyalakan Anglo #${n}`,
    torchAlreadyLit: 'Anglo ini sudah menyala.',
    torchWrongOrder: 'Urutan obor salah! Nyalakan dari angka 1 → 2 → 3 → 4.',
    torchSolved: 'Segel Biru hancur! Pintu utara menuju Aula Altar terbuka.',
    rotateMirror: 'Putar Cermin Cahaya',
    mirrorSolved: 'Sinar mengenai Kristal Sian! Segel Emas terbuka.',
    receptorHint: 'Arahkan ketiga cermin agar sinar emas mengenai kristal sian ini.',
    openChest: 'Buka Peti Harta',
    chestEmpty: 'Peti ini sudah kosong.',
    chestLeftReward: 'Menemukan +120 Koin, +4 Pecahan Kaca & +3 Engsel Besi!',
    chestRightRewardRelic: 'Menemukan Relik Kuno, +2 Bunga Bintang & +2 Kristal Sungai!',
    chestRightRewardCoins: 'Menemukan +150 Koin, +2 Bunga Bintang & +2 Kristal Sungai!',
    golemLabel: 'Hadapi Stone Guardian Golem',
    golemLines: [
      'Patung Stone Guardian Golem terbangun di atas altar rune alkimia!',
      'Kelemahannya adalah Kristal Sungai (damage 2×). Waspadai segel batu setiap beberapa langkah!',
      'Kalahkan Golem untuk membuka 2 peti harta, meraih Relik Inti Alkimia & Blueprint Rumah Tier 3.',
    ],
    golemDefeatedLines: [
      'Stone Guardian Golem telah tenang kembali. Inti alkimianya kini menjadi milikmu.',
      'Kedua peti harta terbuka dan Blueprint Manor Tier 3 siap digunakan di lahan rumahmu!',
    ],
    bossChallengeBtn: 'Tantang Stone Guardian Golem!',
    bossKicker: 'Pertarungan Boss Altar',
    bossWeakness: 'Kelemahan 2×',
    bossLockIn: (m) => `Segel ${m}x`,
    bossStoneLockToast: 'Golem mengunci ubin dengan segel batu! Cocokkan di sebelahnya!',
    bossWeakHit: (dmg) => `KRITIS 2×! -${dmg} HP`,
    bossStoneLabel: 'BATU',
    bossDefeatedTitle: 'Stone Guardian Tumbang!',
    bossDefeatedDesc: 'Meraih Relik Inti Alkimia & Blueprint Manor Tier 3! 2 peti harta terbuka.',
    bossDefeatedToast: 'Boss kalah! Relik Inti Alkimia & Blueprint Rumah Tier 3 terbuka — 2 peti siap dibuka!',
    bossLostTitle: 'Altar Kembali Tertutup',
    bossLostDesc: 'Waktu habis sebelum Golem tumbang. Coba fokus cocokkan Kristal Sungai (2×)!',
    bossWinBtn: 'Ambil Hadiah',
    bossRetryBtn: 'Lawan Lagi',
    bossLockedChestToast: 'Peti disegel! Kalahkan Stone Guardian Golem terlebih dahulu.',
    mapMarkerLabel: 'Reruntuhan Alkimia (Dungeon)',
  },
  en: {
    dungeonName: 'Sunken Alchemy Ruin',
    enterPrompt: 'Enter: Sunken Alchemy Ruin',
    exitPrompt: 'Exit to Crystal Mine',
    pullLever: 'Pull Gate Lever',
    leverNeedPlate: 'Push the wooden crate onto the pressure plate first!',
    leverOpened: 'Iron gate unlocked! The northern passage is now open.',
    platePressed: 'Click! Pressure plate held — pull the lever on the right!',
    lightTorch: (n) => `Light Brazier #${n}`,
    torchAlreadyLit: 'This brazier is already lit.',
    torchWrongOrder: 'Wrong order! Light the braziers in sequence 1 → 2 → 3 → 4.',
    torchSolved: 'Blue Seal shattered! The northern door to the Altar opens.',
    rotateMirror: 'Rotate Light Mirror',
    mirrorSolved: 'Beam locked onto the Cyan Crystal! Gold Seal unlocked.',
    receptorHint: 'Align all three mirrors to aim the golden beam into this cyan crystal.',
    openChest: 'Open Treasure Chest',
    chestEmpty: 'This chest is already empty.',
    chestLeftReward: 'Found +120 Coins, +4 Glass Shards & +3 Iron Hinges!',
    chestRightRewardRelic: 'Found an Ancient Relic, +2 Star Blossoms & +2 River Crystals!',
    chestRightRewardCoins: 'Found +150 Coins, +2 Star Blossoms & +2 River Crystals!',
    golemLabel: 'Challenge Stone Guardian Golem',
    golemLines: [
      'The Stone Guardian Golem awakens above the glowing rune altar!',
      'Its weakness is River Crystal (2× damage). Beware stone locks every few moves!',
      'Defeat it to unlock both chests, claim the Alchemy Core Relic & Tier 3 Manor Blueprint.',
    ],
    golemDefeatedLines: [
      'The Stone Guardian Golem rests silently once more.',
      'Both treasure chests are unlocked and your Tier 3 Manor Blueprint is ready back home!',
    ],
    bossChallengeBtn: 'Challenge Stone Guardian Golem!',
    bossKicker: 'Altar Boss Battle',
    bossWeakness: 'Weak 2×',
    bossLockIn: (m) => `Lock ${m}x`,
    bossStoneLockToast: 'Golem sealed tiles in stone! Match next to them to break!',
    bossWeakHit: (dmg) => `CRIT 2×! -${dmg} HP`,
    bossStoneLabel: 'STONE',
    bossDefeatedTitle: 'Stone Guardian Defeated!',
    bossDefeatedDesc: 'Earned Alchemy Core Relic & Tier 3 Manor Blueprint! 2 chests unlocked.',
    bossDefeatedToast: 'Boss defeated! Alchemy Core Relic & Tier 3 Blueprint unlocked — 2 chests open!',
    bossLostTitle: 'The Altar Seals Shut',
    bossLostDesc: 'Time ran out! Match River Crystals for 2× weakness damage!',
    bossWinBtn: 'Claim Rewards',
    bossRetryBtn: 'Fight Again',
    bossLockedChestToast: 'Sealed! Defeat the Stone Guardian Golem first.',
    mapMarkerLabel: 'Sunken Alchemy Ruin',
  },
  'ja-ro': {
    dungeonName: 'Shizunda Renkin Iseki',
    enterPrompt: 'Hairu: Shizunda Renkin Iseki',
    exitPrompt: 'Suishou Kouzan e Deru',
    pullLever: 'Lever wo Hiku',
    leverNeedPlate: 'Saki ni kigako wo suitchi no ue ni oshite kudasai!',
    leverOpened: 'Tetsu no mon ga hiraitta! Kita e susumeru.',
    platePressed: 'Suitchi ON! Migi no lever wo hikou!',
    lightTorch: (n) => `Kagari-bi #${n} wo Tsuke`,
    torchAlreadyLit: 'Kono hi wa mou tsuite iru.',
    torchWrongOrder: 'Junban ga chigau! 1 → 2 → 3 → 4 no junban de hi wo tsukeyou.',
    torchSolved: 'Ao no Fuuin ga toketa! Kita no tobira ga hiraitta.',
    rotateMirror: 'Hikari no Kagami wo Mawasu',
    mirrorSolved: 'Hikari ga aoi suishou ni todoita! Kin no Fuuin kaihou!',
    receptorHint: '3tsu no kagami wo mawashite kin no hikari wo koko ni ateyou.',
    openChest: 'Takarabako wo Akeru',
    chestEmpty: 'Kono hako wa mou kara da.',
    chestLeftReward: '+120 Coin, +4 Glass, +3 Iron Hinge wo getto!',
    chestRightRewardRelic: 'Kodai no Relic, +2 Hoshi-bana & +2 Kawa no Suishou wo getto!',
    chestRightRewardCoins: '+150 Coin, +2 Hoshi-bana & +2 Kawa no Suishou wo getto!',
    golemLabel: 'Stone Guardian Golem ni Idomu',
    golemLines: [
      'Stone Guardian Golem ga saitan no ue de me wo samashita!',
      'Jakuten wa Kawa no Suishou (2× damage). Suu-te goto ni ishi no fuuin ga kuru!',
      'Taosu to takarabako 2ko kaihou, Renkin Relic & Tier 3 Yashiki Sekkeizu wo getto!',
    ],
    golemDefeatedLines: [
      'Stone Guardian Golem wa shizuka ni nemuri ni tsuita.',
      'Takarabako ga hiraki, Tier 3 Yashiki Sekkeizu mo ie de tsukaeru yo!',
    ],
    bossChallengeBtn: 'Golem ni Idomu!',
    bossKicker: 'Saidan Boss Battle',
    bossWeakness: 'Jakuten 2×',
    bossLockIn: (m) => `Fuuin ${m}x`,
    bossStoneLockToast: 'Golem ga ishi de fuuin shita! Tonari wo soroete kowasou!',
    bossWeakHit: (dmg) => `CRIT 2×! -${dmg} HP`,
    bossStoneLabel: 'ISHI',
    bossDefeatedTitle: 'Stone Guardian Gekiha!',
    bossDefeatedDesc: 'Renkin Relic & Tier 3 Sekkeizu getto! Takarabako 2ko kaihou.',
    bossDefeatedToast: 'Boss gekiha! Renkin Relic & Tier 3 Sekkeizu kaihou — hako ga hiraita!',
    bossLostTitle: 'Saidan ga Tojita',
    bossLostDesc: 'Jikan-gire! Kawa no Suishou (2×) wo neratte mou ichido chousen!',
    bossWinBtn: 'Houshuu wo Uketoru',
    bossRetryBtn: 'Mou Ichido',
    bossLockedChestToast: 'Fuuin sarete iru! Saki ni Stone Guardian Golem wo taosou.',
    mapMarkerLabel: 'Shizunda Renkin Iseki',
  },
};

export const DUNGEON_ROOMS: Record<DungeonRoomId, DungeonRoomDef> = {
  ruin_entry: {
    id: 'ruin_entry',
    grid: [
      'SSSSSppSSSSSS',
      'S...........S',
      'S...........S',
      'S...........S',
      'p...........p',
      'p...........p',
      'S...........S',
      'S...........S',
      'S...........S',
      'SSSSSppSSSSSS',
    ],
    bgColor: '#1a2026',
    title: {
      id: 'Reruntuhan — Gerbang Masuk',
      en: 'Sunken Ruin — Entry Hall',
      'ja-ro': 'Iseki — Iriguchi no Ma',
    },
    subtitle: {
      id: 'Dorong peti ke lempeng tekan & tarik tuas utara',
      en: 'Push the crate onto the plate & pull the lever',
      'ja-ro': 'Hako wo suitchi ni nosete lever wo hikou',
    },
    torchesDecor: [
      { x: 1.4, y: 1.4 },
      { x: 10.6, y: 1.4 },
      { x: 1.4, y: 7.8 },
      { x: 10.6, y: 7.8 },
    ],
    crates: [{ id: 'rd_crate_1', x: 3, y: 4 }],
    plates: [{ id: 'rd_plate_1', x: 3, y: 6 }],
    lever: { id: 'rd_entry_lever', x: 9, y: 5 },
    doors: [
      {
        id: 'entry_south_exit',
        x: 5.5,
        y: 8.4,
        toRoom: 'overworld',
        spawnX: DUNGEON_ENTRANCE.returnX,
        spawnY: DUNGEON_ENTRANCE.returnY,
        spawnDir: 'down',
        label: {
          id: 'Keluar ke Tambang Kristal',
          en: 'Exit to Crystal Mine',
          'ja-ro': 'Suishou Kouzan e Deru',
        },
      },
      {
        id: 'entry_west_torch',
        x: 1.1,
        y: 4.5,
        toRoom: 'ruin_torch',
        spawnX: 8.4,
        spawnY: 4.5,
        spawnDir: 'left',
        label: {
          id: 'Barat: Ruang Obor',
          en: 'West: Torch Chamber',
          'ja-ro': 'Nishi: Kagaribi no Ma',
        },
      },
      {
        id: 'entry_east_mirror',
        x: 10.9,
        y: 4.5,
        toRoom: 'ruin_mirror',
        spawnX: 2.0,
        spawnY: 4.5,
        spawnDir: 'right',
        label: {
          id: 'Timur: Ruang Cermin',
          en: 'East: Mirror Hall',
          'ja-ro': 'Higashi: Kagami no Ma',
        },
      },
      {
        id: 'entry_north_boss',
        x: 5.5,
        y: 1.2,
        toRoom: 'ruin_boss',
        spawnX: 5.5,
        spawnY: 7.4,
        spawnDir: 'up',
        sealStyle: 'iron',
        openWhenFlag: DUNGEON_FLAGS.entryCleared,
        label: {
          id: 'Utara: Aula Altar',
          en: 'North: Altar Sanctum',
          'ja-ro': 'Kita: Saidan no Ma',
        },
        lockedHint: {
          id: 'Gerbang besi terkunci! Dorong peti ke lempeng & tarik tuas.',
          en: 'Iron gate sealed! Place the crate on the plate & pull the lever.',
          'ja-ro': 'Tetsu no mon ga tojite iru! Hako to lever de akeyou.',
        },
      },
    ],
  },

  ruin_torch: {
    id: 'ruin_torch',
    grid: [
      'SSSSppSSSSS',
      'S.........S',
      'S.........S',
      'S.........S',
      'S.........p',
      'S.........p',
      'S.........S',
      'S.........S',
      'S.........S',
      'SSSSSSSSSSS',
    ],
    bgColor: '#1b1d29',
    title: {
      id: 'Reruntuhan — Ruang Obor',
      en: 'Sunken Ruin — Torch Chamber',
      'ja-ro': 'Iseki — Kagaribi no Ma',
    },
    subtitle: {
      id: 'Nyalakan 4 anglo berurutan: 1 → 2 → 3 → 4',
      en: 'Light the 4 braziers in order: 1 → 2 → 3 → 4',
      'ja-ro': '4tsu no hi wo 1→2→3→4 no jun de tsukeyou',
    },
    hasRuneCircle: true,
    runeCircleColor: 'stone',
    torchesDecor: [
      { x: 1.4, y: 1.4 },
      { x: 9.4, y: 1.4 },
    ],
    sequenceTorches: [
      { id: 'rd_torch_1', order: 1, x: 2, y: 3, flag: 'rd_torch_lit_1' },
      { id: 'rd_torch_2', order: 2, x: 8, y: 3, flag: 'rd_torch_lit_2' },
      { id: 'rd_torch_3', order: 3, x: 2, y: 7, flag: 'rd_torch_lit_3' },
      { id: 'rd_torch_4', order: 4, x: 8, y: 7, flag: 'rd_torch_lit_4' },
    ],
    doors: [
      {
        id: 'torch_east_entry',
        x: 9.2,
        y: 4.5,
        toRoom: 'ruin_entry',
        spawnX: 2.3,
        spawnY: 4.5,
        spawnDir: 'right',
        label: {
          id: 'Kembali ke Gerbang Masuk',
          en: 'Back to Entry Hall',
          'ja-ro': 'Iriguchi no Ma e Modoru',
        },
      },
      {
        id: 'torch_north_boss',
        x: 4.5,
        y: 1.2,
        toRoom: 'ruin_boss',
        spawnX: 1.8,
        spawnY: 4.5,
        spawnDir: 'right',
        sealStyle: 'blue',
        openWhenFlag: DUNGEON_FLAGS.torchCleared,
        label: {
          id: 'Utara: Segel Biru (Aula Altar)',
          en: 'North: Blue Seal (Altar)',
          'ja-ro': 'Kita: Ao no Fuuin (Saidan)',
        },
        lockedHint: {
          id: 'Segel Biru terkunci! Nyalakan anglo 1 → 2 → 3 → 4.',
          en: 'Blue Seal locked! Light the braziers in order 1 → 2 → 3 → 4.',
          'ja-ro': 'Ao no fuuin! 1→2→3→4 no junban de hi wo tsukeyou.',
        },
      },
    ],
  },

  ruin_mirror: {
    id: 'ruin_mirror',
    grid: [
      'SSSSppSSSSS',
      'S.........S',
      'S.........S',
      'S.........S',
      'p.........S',
      'p.........S',
      'S.........S',
      'S.........S',
      'S.........S',
      'SSSSSSSSSSS',
    ],
    bgColor: '#172226',
    title: {
      id: 'Reruntuhan — Ruang Cermin',
      en: 'Sunken Ruin — Mirror Hall',
      'ja-ro': 'Iseki — Kagami no Ma',
    },
    subtitle: {
      id: 'Putar cermin agar sinar emas mengenai kristal sian',
      en: 'Rotate mirrors to guide the golden beam to the crystal',
      'ja-ro': 'Kagami wo mawashite hikari wo suishou ni ateyou',
    },
    torchesDecor: [
      { x: 1.4, y: 8.0 },
      { x: 9.4, y: 8.0 },
    ],
    mirrorEmitter: { x: 2, y: 2.5 },
    mirrors: [
      { id: 'rd_mirror_1', x: 2, y: 6, defaultState: 0, solvedState: 1 },
      { id: 'rd_mirror_2', x: 5, y: 6, defaultState: 2, solvedState: 1 },
      { id: 'rd_mirror_3', x: 5, y: 3, defaultState: 0, solvedState: 1 },
    ],
    mirrorReceptor: { x: 8.5, y: 3 },
    doors: [
      {
        id: 'mirror_west_entry',
        x: 1.1,
        y: 4.5,
        toRoom: 'ruin_entry',
        spawnX: 9.8,
        spawnY: 4.5,
        spawnDir: 'left',
        label: {
          id: 'Kembali ke Gerbang Masuk',
          en: 'Back to Entry Hall',
          'ja-ro': 'Iriguchi no Ma e Modoru',
        },
      },
      {
        id: 'mirror_north_boss',
        x: 4.5,
        y: 1.2,
        toRoom: 'ruin_boss',
        spawnX: 10.6,
        spawnY: 4.5,
        spawnDir: 'left',
        sealStyle: 'gold',
        openWhenFlag: DUNGEON_FLAGS.mirrorCleared,
        label: {
          id: 'Utara: Segel Emas (Aula Altar)',
          en: 'North: Gold Seal (Altar)',
          'ja-ro': 'Kita: Kin no Fuuin (Saidan)',
        },
        lockedHint: {
          id: 'Segel Emas terkunci! Arahkan sinar cermin ke kristal sian.',
          en: 'Gold Seal locked! Align the golden mirror beam to the cyan crystal.',
          'ja-ro': 'Kin no fuuin! Hikari wo aoi suishou e ateyou.',
        },
      },
    ],
  },

  ruin_boss: {
    id: 'ruin_boss',
    grid: [
      'SSSSSSSSSSSSS',
      'S...........S',
      'S...........S',
      'S...........S',
      'p...........p',
      'p...........p',
      'S...........S',
      'S...........S',
      'S...........S',
      'SSSSSppSSSSSS',
    ],
    bgColor: '#1d1629',
    title: {
      id: 'Reruntuhan — Aula Altar Agung',
      en: 'Sunken Ruin — Altar Sanctum',
      'ja-ro': 'Iseki — Dai-Saidan no Ma',
    },
    subtitle: {
      id: 'Stone Guardian Golem & Dua Peti Harta Kuno',
      en: 'Stone Guardian Golem & Ancient Treasure Chests',
      'ja-ro': 'Stone Guardian Golem to Kodai no Takara',
    },
    hasGolem: true,
    hasRuneCircle: true,
    runeCircleColor: 'purple',
    torchesDecor: [
      { x: 4.2, y: 2.3 },
      { x: 7.8, y: 2.3 },
      { x: 1.6, y: 7.6 },
      { x: 10.4, y: 7.6 },
    ],
    chests: [
      { id: 'ruin_chest_left', x: 2.6, y: 2.2, flag: DUNGEON_FLAGS.chestLeft },
      { id: 'ruin_chest_right', x: 9.4, y: 2.2, flag: DUNGEON_FLAGS.chestRight },
    ],
    doors: [
      {
        id: 'boss_south_entry',
        x: 5.5,
        y: 8.4,
        toRoom: 'ruin_entry',
        spawnX: 5.5,
        spawnY: 2.3,
        spawnDir: 'down',
        label: {
          id: 'Selatan: Gerbang Masuk',
          en: 'South: Entry Hall',
          'ja-ro': 'Minami: Iriguchi',
        },
      },
      {
        id: 'boss_west_torch',
        x: 1.1,
        y: 4.5,
        toRoom: 'ruin_torch',
        spawnX: 4.5,
        spawnY: 2.2,
        spawnDir: 'down',
        sealStyle: 'blue',
        label: {
          id: 'Barat: Ruang Obor',
          en: 'West: Torch Chamber',
          'ja-ro': 'Nishi: Kagaribi no Ma',
        },
      },
      {
        id: 'boss_east_mirror',
        x: 10.9,
        y: 4.5,
        toRoom: 'ruin_mirror',
        spawnX: 4.5,
        spawnY: 2.2,
        spawnDir: 'down',
        sealStyle: 'gold',
        label: {
          id: 'Timur: Ruang Cermin',
          en: 'East: Mirror Hall',
          'ja-ro': 'Higashi: Kagami no Ma',
        },
      },
    ],
  },
};

export function getDungeonRoom(id: string | undefined): DungeonRoomDef | null {
  if (!id) return null;
  return (DUNGEON_ROOMS as Record<string, DungeonRoomDef | undefined>)[id] ?? null;
}

export function isDungeonDoorOpen(door: DungeonDoorDef, save: SaveState): boolean {
  if (!door.openWhenFlag) return true;
  return Boolean(save.flags[door.openWhenFlag]);
}

export function isRuinMirrorSolved(save: SaveState): boolean {
  const room = DUNGEON_ROOMS.ruin_mirror;
  return (room.mirrors ?? []).every((m) => (save.puzzleStates[m.id] ?? m.defaultState) === m.solvedState);
}

// ============================================================================
// LIGHTWEIGHT 3D VOXEL BUILDERS (sharedGeos / sharedMats, safe for isSoftwareGl)
// ============================================================================

function box(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material
): THREE.Mesh {
  const m = new THREE.Mesh(sharedGeos.box(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  parent.add(m);
  return m;
}

export function buildDungeonPortal3D(): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#6e7874');
  const darkStone = sharedMats.std('#474f4c');
  const moss = sharedMats.std('#527a3e');
  const runeGlow = sharedMats.glow('ruin_portal', '#d18cff', '#9b42ff', 1.3);
  runeGlow.transparent = true;
  runeGlow.opacity = 0.85;

  // Base stone steps
  box(g, 2.8, 0.22, 1.4, 0, 0, 0.25, darkStone);
  // Ruined stone arch pillars
  box(g, 0.56, 2.55, 0.72, -1.08, 0.22, 0, stone);
  box(g, 0.56, 2.55, 0.72, 1.08, 0.22, 0, stone);
  box(g, 2.88, 0.48, 0.88, 0, 2.65, 0, stone);
  box(g, 2.1, 0.34, 0.78, 0, 3.12, 0, darkStone);
  // Moss tufts
  box(g, 0.65, 0.16, 0.52, -0.82, 3.12, 0.28, moss);
  box(g, 0.55, 0.16, 0.48, 0.92, 2.75, 0.32, moss);
  // Glowing swirling arcane portal plane
  const portal = box(g, 1.56, 2.38, 0.14, 0, 0.22, -0.05, runeGlow);
  portal.userData.glow = { day: 1.0, night: 2.3 };
  // Flanking small cyan crystal shards
  const cry = sharedMats.glow('portal_cry', '#7ff5ff', '#00b8e6', 1.1);
  box(g, 0.28, 0.68, 0.28, -1.52, 0, 0.36, cry).userData.glow = { day: 0.7, night: 1.8 };
  box(g, 0.28, 0.58, 0.28, 1.52, 0, 0.36, cry).userData.glow = { day: 0.7, night: 1.8 };
  return g;
}

export function buildStoneGolem3D(defeated = false): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std(defeated ? '#5e6668' : '#6a706c');
  const darkStone = sharedMats.std('#474c49');
  const moss = sharedMats.std('#4f783b');
  const eyeGlow = defeated
    ? sharedMats.glow('golem_eye_calm', '#7ff5ff', '#2ea8c4', 0.45)
    : sharedMats.glow('golem_eye', '#ffdf70', '#ff8c1a', 1.6);

  // Raised dais pedestal
  box(g, 2.6, 0.34, 1.6, 0, 0, 0, darkStone);
  // Legs
  box(g, 0.52, 0.78, 0.52, -0.45, 0.34, 0, darkStone);
  box(g, 0.52, 0.78, 0.52, 0.45, 0.34, 0, darkStone);
  // Massive torso & chest rune core
  box(g, 1.48, 1.25, 0.88, 0, 1.12, 0, stone);
  const core = box(g, 0.44, 0.44, 0.16, 0, 1.56, 0.44, eyeGlow);
  core.userData.glow = { day: 0.9, night: 2.2 };
  // Shoulders & heavy hanging arms
  box(g, 0.62, 0.58, 0.72, -1.0, 1.86, 0, stone);
  box(g, 0.62, 0.58, 0.72, 1.0, 1.86, 0, stone);
  box(g, 0.48, 1.08, 0.48, -1.02, 0.8, 0.08, darkStone);
  box(g, 0.48, 1.08, 0.48, 1.02, 0.8, 0.08, darkStone);
  // Head & glowing amber eyes
  box(g, 0.78, 0.62, 0.68, 0, 2.34, 0.04, stone);
  box(g, 0.16, 0.12, 0.1, -0.18, 2.6, 0.38, eyeGlow).userData.glow = { day: 1.0, night: 2.4 };
  box(g, 0.16, 0.12, 0.1, 0.18, 2.6, 0.38, eyeGlow).userData.glow = { day: 1.0, night: 2.4 };
  // Moss patches
  box(g, 0.55, 0.12, 0.48, -0.96, 2.44, 0, moss);
  box(g, 0.46, 0.12, 0.4, 0.18, 2.96, -0.05, moss);
  return g;
}

export function buildAlchemyRuneCircle3D(color: 'purple' | 'stone'): THREE.Group {
  const g = new THREE.Group();
  const baseMat =
    color === 'purple'
      ? sharedMats.glow('rune_purple', '#d988ff', '#a833ff', 1.4)
      : sharedMats.std('#6a707a');
  const innerMat =
    color === 'purple'
      ? sharedMats.glow('rune_inner', '#ffbf70', '#ff66cc', 1.1)
      : sharedMats.std('#8c96a4');
  // Outer carved ring
  box(g, 3.3, 0.04, 0.24, 0, 0.02, -1.55, baseMat);
  box(g, 3.3, 0.04, 0.24, 0, 0.02, 1.55, baseMat);
  box(g, 0.24, 0.04, 3.3, -1.55, 0.02, 0, baseMat);
  box(g, 0.24, 0.04, 3.3, 1.55, 0.02, 0, baseMat);
  // Diagonal diamond
  const d1 = box(g, 2.4, 0.05, 0.18, 0, 0.02, 0, innerMat);
  d1.rotation.y = Math.PI / 4;
  const d2 = box(g, 2.4, 0.05, 0.18, 0, 0.02, 0, innerMat);
  d2.rotation.y = -Math.PI / 4;
  if (color === 'purple') {
    box(g, 0.72, 0.06, 0.72, 0, 0.03, 0, baseMat).userData.glow = { day: 1.0, night: 2.2 };
  }
  return g;
}

export function buildSealGate3D(style: 'iron' | 'blue' | 'gold', open: boolean): THREE.Group {
  const g = new THREE.Group();
  if (open) {
    // Low open threshold frame
    box(g, 1.9, 0.06, 0.4, 0, 0.02, 0, sharedMats.std('#474f4c'));
    return g;
  }
  if (style === 'iron') {
    const iron = sharedMats.std('#3f4652');
    for (let i = -2; i <= 2; i++) {
      box(g, 0.14, 1.95, 0.14, i * 0.36, 0, 0, iron);
    }
    box(g, 1.92, 0.16, 0.22, 0, 1.78, 0, iron);
    box(g, 1.92, 0.16, 0.22, 0, 0.85, 0, iron);
    return g;
  }
  const mat =
    style === 'blue'
      ? sharedMats.glow('seal_blue', '#80e5ff', '#1e90ff', 1.4)
      : sharedMats.glow('seal_gold', '#ffe885', '#ffaa11', 1.4);
  mat.transparent = true;
  mat.opacity = 0.78;
  const barrier = box(g, 1.85, 2.0, 0.24, 0, 0, 0, mat);
  barrier.userData.glow = { day: 1.0, night: 2.2 };
  return g;
}

export function buildTreasureChest3D(opened: boolean): THREE.Group {
  const g = new THREE.Group();
  const darkWood = sharedMats.std('#52331b');
  const gold = sharedMats.std('#e5b34c');
  box(g, 0.96, 0.56, 0.68, 0, 0, 0, darkWood);
  box(g, 1.0, 0.12, 0.72, 0, 0.42, 0, gold);
  if (opened) {
    // Open tilted lid + dark hollow inside
    const lid = box(g, 0.96, 0.16, 0.68, 0, 0.68, -0.26, darkWood);
    lid.rotation.x = -0.85;
  } else {
    box(g, 0.96, 0.22, 0.68, 0, 0.56, 0, darkWood);
    box(g, 0.2, 0.26, 0.12, 0, 0.42, 0.34, gold);
  }
  return g;
}

export function buildNumberedBrazier3D(order: number, lit: boolean): THREE.Group {
  const g = new THREE.Group();
  const stone = sharedMats.std('#5c6361');
  box(g, 0.72, 0.52, 0.72, 0, 0, 0, stone);
  box(g, 0.88, 0.2, 0.88, 0, 0.52, 0, sharedMats.std('#3f4543'));
  if (lit) {
    const flame = box(
      g,
      0.42,
      0.56,
      0.42,
      0,
      0.72,
      0,
      sharedMats.glow('brazier_flame', '#ffdd55', '#ff5a14', 1.7)
    );
    flame.userData.glow = { day: 1.2, night: 2.6 };
    flame.userData.flame = flame;
  }
  // Crisp floating number sprite (1..4) drawn procedurally via CanvasTexture
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = lit ? '#ffaa22' : '#1b2029';
    ctx.beginPath();
    ctx.arc(32, 32, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = lit ? '#fff5b0' : '#7ea8cc';
    ctx.stroke();
    ctx.fillStyle = lit ? '#1f1200' : '#e6f4ff';
    ctx.font = 'bold 34px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(order), 32, 34);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(0.56, 0.56, 1);
  sp.position.set(0, 1.55, 0);
  g.add(sp);
  return g;
}

export function buildRuinLever3D(pulled: boolean): THREE.Group {
  const g = new THREE.Group();
  box(g, 0.72, 0.24, 0.72, 0, 0, 0, sharedMats.std('#5c6361'));
  const handle = new THREE.Group();
  handle.position.set(0, 0.22, 0);
  handle.rotation.z = pulled ? -0.55 : 0.55;
  box(handle, 0.14, 0.9, 0.14, 0, 0, 0, sharedMats.std('#4a311f'));
  box(
    handle,
    0.26,
    0.26,
    0.26,
    0,
    0.85,
    0,
    pulled
      ? sharedMats.glow('lever_on', '#80ff9b', '#22cc44', 1.2)
      : sharedMats.std('#c94a3c')
  );
  g.add(handle);
  return g;
}

export function buildMirrorCrystal3D(state: number): THREE.Group {
  const g = new THREE.Group();
  box(g, 0.88, 0.42, 0.88, 0, 0, 0, sharedMats.std('#687075'));
  const disc = new THREE.Group();
  disc.position.set(0, 0.95, 0);
  disc.rotation.y = (state % 4) * (Math.PI / 4);
  box(disc, 0.92, 0.88, 0.14, 0, -0.44, 0, sharedMats.std('#e5b34c'));
  box(
    disc,
    0.72,
    0.68,
    0.18,
    0,
    -0.34,
    0,
    sharedMats.glow('mirror_pane', '#d8f6ff', '#6cd9ff', 0.9)
  );
  g.add(disc);
  return g;
}

export function buildLightBeamSegment3D(x1: number, z1: number, x2: number, z2: number): THREE.Mesh {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const mat = sharedMats.glow('mirror_beam', '#fff0a0', '#ffbe22', 1.6);
  const m = new THREE.Mesh(sharedGeos.box(len, 0.14, 0.14), mat);
  m.position.set((x1 + x2) / 2, 0.95, (z1 + z2) / 2);
  m.rotation.y = -Math.atan2(dz, dx);
  m.userData.glow = { day: 1.4, night: 2.8 };
  return m;
}

export function buildDungeonRoomContent3D(
  room: DungeonRoomDef,
  save: SaveState
): {
  group: THREE.Group;
  flames: THREE.Object3D[];
} {
  const g = new THREE.Group();
  const flames: THREE.Object3D[] = [];

  // Warm wall lanterns / braziers
  for (const t of room.torchesDecor) {
    const l = buildLantern3D();
    l.position.set(t.x, 0, t.y);
    g.add(l);
  }

  // Carved stone or glowing purple alchemy rune circle
  if (room.hasRuneCircle) {
    const circle = buildAlchemyRuneCircle3D(room.runeCircleColor ?? 'stone');
    circle.position.set(room.id === 'ruin_boss' ? 6 : 5, 0, room.id === 'ruin_boss' ? 5.2 : 5);
    g.add(circle);
  }

  // Boss Stone Guardian Golem statue
  if (room.hasGolem) {
    const golem = buildStoneGolem3D(Boolean(save.flags[DUNGEON_FLAGS.bossDefeated]));
    golem.position.set(6, 0, 1.6);
    g.add(golem);
  }

  // Treasure chests
  for (const ch of room.chests ?? []) {
    const mesh = buildTreasureChest3D(Boolean(save.flags[ch.flag]));
    mesh.position.set(ch.x, 0, ch.y);
    g.add(mesh);
  }

  // Doors / seal barriers
  for (const d of room.doors) {
    if (!d.sealStyle) continue;
    const open = isDungeonDoorOpen(d, save);
    const gate = buildSealGate3D(d.sealStyle, open);
    // Rotate vertical seals when on West/East walls
    const isHorizontalWall = d.y <= 2 || d.y >= room.grid.length - 2;
    gate.position.set(d.x, 0, d.y);
    if (!isHorizontalWall) gate.rotation.y = Math.PI / 2;
    g.add(gate);
  }

  // Pressure plates & pushable crates (Entry hall)
  for (const p of room.plates ?? []) {
    const crateAt = (room.crates ?? []).some((c) => {
      const pos = save.cratePositions[c.id] ?? { x: c.x, y: c.y };
      return Math.round(pos.x) === p.x && Math.round(pos.y) === p.y;
    });
    const pm = buildPlate3D(crateAt);
    pm.position.set(p.x, 0, p.y);
    g.add(pm);
  }
  for (const c of room.crates ?? []) {
    const pos = save.cratePositions[c.id] ?? { x: c.x, y: c.y };
    const cm = buildCrate3D('crate');
    cm.position.set(pos.x, 0, pos.y);
    g.add(cm);
  }
  if (room.lever) {
    const lv = buildRuinLever3D(Boolean(save.flags[DUNGEON_FLAGS.entryCleared]));
    lv.position.set(room.lever.x, 0, room.lever.y);
    g.add(lv);
  }

  // Numbered 1-4 sequence braziers (Torch Chamber)
  for (const t of room.sequenceTorches ?? []) {
    const lit = Boolean(save.flags[DUNGEON_FLAGS.torchCleared]) || Boolean(save.flags[t.flag]);
    const bm = buildNumberedBrazier3D(t.order, lit);
    bm.position.set(t.x, 0, t.y);
    bm.traverse((obj) => {
      if (obj.userData?.flame) flames.push(obj.userData.flame);
    });
    g.add(bm);
  }

  // Mirror puzzle + live golden beam segments (Mirror Hall)
  if (room.mirrorEmitter && room.mirrors && room.mirrorReceptor) {
    // Subtle dark recessed crack tiles underneath the mirror puzzle for atmosphere
    const pitMat = sharedMats.std('#0f141a');
    box(g, 5.2, 0.03, 0.9, 5.2, 0.01, 4.5, pitMat);
    const emitter = new THREE.Group();
    emitter.position.set(room.mirrorEmitter.x, 0, room.mirrorEmitter.y);
    box(emitter, 0.92, 0.65, 0.92, 0, 0, 0, sharedMats.std('#5c6361'));
    const orb = box(
      emitter,
      0.52,
      0.52,
      0.52,
      0,
      0.72,
      0,
      sharedMats.glow('emitter_sun', '#fff5b0', '#ffaa00', 1.6)
    );
    orb.userData.glow = { day: 1.2, night: 2.6 };
    g.add(emitter);

    const m1 = room.mirrors[0];
    const m2 = room.mirrors[1];
    const m3 = room.mirrors[2];
    const s1 = save.puzzleStates[m1.id] ?? m1.defaultState;
    const s2 = save.puzzleStates[m2.id] ?? m2.defaultState;
    const s3 = save.puzzleStates[m3.id] ?? m3.defaultState;

    for (const m of room.mirrors) {
      const mm = buildMirrorCrystal3D(save.puzzleStates[m.id] ?? m.defaultState);
      mm.position.set(m.x, 0, m.y);
      g.add(mm);
    }

    // Cyan receptor crystal
    const solved = Boolean(save.flags[DUNGEON_FLAGS.mirrorCleared]) || isRuinMirrorSolved(save);
    const rec = new THREE.Group();
    rec.position.set(room.mirrorReceptor.x, 0, room.mirrorReceptor.y);
    box(rec, 0.96, 0.52, 0.96, 0, 0, 0, sharedMats.std('#525a63'));
    const recCrystal = box(
      rec,
      0.52,
      0.95,
      0.52,
      0,
      0.52,
      0,
      sharedMats.glow('receptor_cyan', solved ? '#a0ffff' : '#6cf0ff', '#00c4ff', solved ? 2.2 : 0.85)
    );
    recCrystal.userData.glow = { day: solved ? 1.8 : 0.7, night: solved ? 2.8 : 1.5 };
    g.add(rec);

    // Live golden beam rays matching exact mirror chain!
    g.add(buildLightBeamSegment3D(room.mirrorEmitter.x, room.mirrorEmitter.y, m1.x, m1.y));
    if (s1 === m1.solvedState) {
      g.add(buildLightBeamSegment3D(m1.x, m1.y, m2.x, m2.y));
      if (s2 === m2.solvedState) {
        g.add(buildLightBeamSegment3D(m2.x, m2.y, m3.x, m3.y));
        if (s3 === m3.solvedState) {
          g.add(buildLightBeamSegment3D(m3.x, m3.y, room.mirrorReceptor.x, room.mirrorReceptor.y));
        }
      }
    }
  }

  return { group: g, flames };
}
