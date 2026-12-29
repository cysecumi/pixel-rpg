import type {
  FurnitureId,
  IngredientId,
  Language,
  MaterialId,
  NpcDef,
  RecipeId,
  RegionId,
  RelicId,
  SaveState,
  SectorId,
  ToolId,
} from './types';

export const LANGUAGE_ORDER: Language[] = ['id', 'en', 'ja-ro'];

export const LANGUAGE_META: Record<
  Language,
  { code: string; label: string; switchedToast: string }
> = {
  id: {
    code: 'ID',
    label: 'Indonesia',
    switchedToast: 'Bahasa: Indonesia',
  },
  en: {
    code: 'EN',
    label: 'English',
    switchedToast: 'Language: English',
  },
  'ja-ro': {
    code: 'JA',
    label: 'Romaji',
    switchedToast: 'Gengo: Nihongo Romaji',
  },
};

export interface UiStrings {
  titleKicker: string;
  titleDesc: string;
  btnContinue: string;
  btnStartGame: string;
  btnNewGame: string;
  ctrlMove: string;
  ctrlAct: string;
  ctrlRecipes: string;
  langLabel: string;
  switchLangAria: string;
  btnRecipes: string;
  openJournalAria: string;
  resetCratesAria: string;
  resetCratesTitle: string;
  muteAria: string;
  unmuteAria: string;
  pauseAria: string;
  touchAct: string;
  touchAction: string;
  moveUpAria: string;
  moveDownAria: string;
  moveLeftAria: string;
  moveRightAria: string;
  dialogSkip: string;
  dialogNext: string;
  dialogClose: string;
  speakerSignpost: string;
  speakerLockedGate: string;
  speakerCauldron: string;
  journalTitle: string;
  closeJournalAria: string;
  tabRecipes: string;
  tabSatchel: string;
  secIngredients: string;
  secRelics: string;
  btnReplayBrew: string;
  btnBrewNow: string;
  btnGatherHerbs: string;
  labelBest: string;
  relicUndiscovered: string;
  relicHidden: string;
  relicHintHourglass: string;
  relicHintWhisk: string;
  pauseTitle: string;
  pauseNote: string;
  btnResume: string;
  btnMute: string;
  btnUnmute: string;
  btnResetRoomCrates: string;
  btnErasePrompt: string;
  eraseConfirmText: string;
  btnCancel: string;
  btnEraseRestart: string;
  victoryKicker: string;
  victoryTitle: string;
  victoryDesc: string;
  statStars: string;
  statRelics: string;
  statCoins: string;
  btnPlayBonus: string;
  btnKeepExploring: string;
  // Match-3
  m3CloseAria: string;
  m3Score: string;
  m3StirRow: string;
  m3StirPct: (pct: number) => string;
  m3JarLabel: string;
  m3WhiskTag: string;
  m3SecUnit: string;
  m3Helper: string;
  m3ComboLine: (combo: number) => string;
  m3Shuffled: string;
  m3ComboCallout: (combo: number, pts: number) => string;
  m3BurstCallout: (pts: number) => string;
  m3JarCracked: string;
  m3WonKicker: string;
  m3LostKicker: string;
  m3LostTitle: string;
  m3LostDesc: string;
  m3Coins: string;
  m3BrewAgain: string;
  m3ReturnVillage: string;
  m3BackVillage: string;
  m3SealedJarAria: string;
  m3SpecialAria: string;
  // Prompts & Toasts
  promptTalk: (firstName: string) => string;
  promptInspectGate: string;
  promptReadSign: string;
  promptBrewPotion: string;
  promptBrewTonic: string;
  promptBrewKey: string;
  promptBrewElixir: string;
  promptBonusRush: string;
  toastCratesReset: string;
  toastPlateUnlocked: (label: string) => string;
  toastGathered: (name: string) => string;
  toastFoundRelic: (name: string, effect: string) => string;
  toastFoundCoins: (amount: number) => string;
  toastBrewed: (name: string, coins: number) => string;
  cauldronNeed: (names: string) => string;
  cauldronHintSq: string;
  recipeNeed: (names: string) => string;
  moreIngredients: string;
  timeBonusSec: (sec: number) => string;
}

export const UI_TEXT: Record<Language, UiStrings> = {
  id: {
    titleKicker: 'Puzzle-RPG Alkimia Desa yang Hangat',
    titleDesc:
      'Jelajahi Briarbrook, dorong peti ke sakelar desa, kumpulkan herbal liar, dan berpacu dengan waktu di kuali Match-3.',
    btnContinue: 'Lanjutkan',
    btnStartGame: 'Mulai Game',
    btnNewGame: 'Game Baru',
    ctrlMove: 'Gerak: WASD / Panah',
    ctrlAct: 'Aksi: E / Spasi',
    ctrlRecipes: 'Resep: I',
    langLabel: 'Bahasa',
    switchLangAria: 'Ganti bahasa',
    btnRecipes: 'Resep',
    openJournalAria: 'Buka resep dan tas',
    resetCratesAria: 'Reset peti',
    resetCratesTitle: 'Reset peti di area ini (R)',
    muteAria: 'Bisukan suara',
    unmuteAria: 'Aktifkan suara',
    pauseAria: 'Jeda game',
    touchAct: 'Aksi',
    touchAction: 'Aksi',
    moveUpAria: 'Gerak ke atas',
    moveDownAria: 'Gerak ke bawah',
    moveLeftAria: 'Gerak ke kiri',
    moveRightAria: 'Gerak ke kanan',
    dialogSkip: 'Lewati',
    dialogNext: 'Lanjut',
    dialogClose: 'Tutup',
    speakerSignpost: 'Papan Petunjuk Kayu',
    speakerLockedGate: 'Gerbang Terkunci',
    speakerCauldron: 'Kuali Alkimia',
    journalTitle: 'Jurnal Alkimia',
    closeJournalAria: 'Tutup jurnal',
    tabRecipes: 'Resep',
    tabSatchel: 'Tas & Relik',
    secIngredients: 'Bahan Liar',
    secRelics: 'Jimat Relik',
    btnReplayBrew: 'Racik Ulang',
    btnBrewNow: 'Racik Sekarang',
    btnGatherHerbs: 'Cari Herbal',
    labelBest: 'Terbaik',
    relicUndiscovered: 'Jimat Belum Ditemukan',
    relicHidden: 'Tersembunyi di Briarbrook',
    relicHintHourglass: 'Selesaikan Herb Meadow untuk membuka.',
    relicHintWhisk: 'Selesaikan Old Mill Creek untuk membuka.',
    pauseTitle: 'Dijeda',
    pauseNote: 'Progres tersimpan otomatis di browser ini.',
    btnResume: 'Lanjutkan Game',
    btnMute: 'Bisukan Suara',
    btnUnmute: 'Aktifkan Suara',
    btnResetRoomCrates: 'Reset Peti Ruangan',
    btnErasePrompt: 'Mulai Game Baru (Hapus Simpanan)',
    eraseConfirmText: 'Hapus simpanan desa saat ini dan mulai dari awal?',
    btnCancel: 'Batal',
    btnEraseRestart: 'Hapus & Ulangi',
    victoryKicker: 'Malam Panen Selesai',
    victoryTitle: 'Briarbrook Bercahaya!',
    victoryDesc:
      'Semua lentera dari Herb Meadow hingga Sunbeam Shrine menyala hangat menyambut Festival Panen.',
    statStars: 'Bintang',
    statRelics: 'Relik',
    statCoins: 'Koin',
    btnPlayBonus: 'Main Bonus Rush',
    btnKeepExploring: 'Lanjut Jelajah',
    m3CloseAria: 'Tutup kuali',
    m3Score: 'Skor',
    m3StirRow: 'Aduk Baris',
    m3StirPct: (pct) => `Aduk ${pct}%`,
    m3JarLabel: 'TOPLES',
    m3WhiskTag: 'Kocokan',
    m3SecUnit: 'd',
    m3Helper: 'Tukar ubin bersebelahan · 4 sejajar = Kocokan Garis · 5 = Esensi Bintang',
    m3ComboLine: (c) => `Kombo racik ${c}x!`,
    m3Shuffled: 'Tidak ada langkah — papan diacak!',
    m3ComboCallout: (c, p) => `Kombo ${c}x! +${p}`,
    m3BurstCallout: (p) => `Ledak! +${p}`,
    m3JarCracked: 'Toples retak!',
    m3WonKicker: 'Alkimia Selesai',
    m3LostKicker: 'Waktu Habis',
    m3LostTitle: 'Kuali Keburu Dingin!',
    m3LostDesc: 'Coba cocokkan 4 sejajar untuk Kocokan Garis dan pakai Aduk Baris saat penuh!',
    m3Coins: 'Koin',
    m3BrewAgain: 'Racik Lagi',
    m3ReturnVillage: 'Kembali ke Desa',
    m3BackVillage: 'Kembali ke Desa',
    m3SealedJarAria: 'toples tertutup',
    m3SpecialAria: 'ubin spesial',
    promptTalk: (name) => `Bicara ke ${name}`,
    promptInspectGate: 'Periksa Gerbang',
    promptReadSign: 'Baca Papan',
    promptBrewPotion: 'Racik Ramuan',
    promptBrewTonic: 'Racik Tonik',
    promptBrewKey: 'Racik Kunci',
    promptBrewElixir: 'Racik Eliksir',
    promptBonusRush: 'Bonus Rush',
    toastCratesReset: 'Peti dikembalikan ke posisi awal',
    toastPlateUnlocked: (label) => `${label} terbuka!`,
    toastGathered: (name) => `Memanen ${name}!`,
    toastFoundRelic: (name, effect) => `Menemukan ${name}: ${effect}!`,
    toastFoundCoins: (amount) => `Menemukan ${amount} koin!`,
    toastBrewed: (name, coins) => `Berhasil meracik ${name}! (+${coins}g)`,
    cauldronNeed: (names) => `Untuk meracik Hearthfire Salve, kumpulkan: ${names}.`,
    cauldronHintSq: 'Keduanya tumbuh di Village Square — cari beri dan madu yang berkilau!',
    recipeNeed: (names) => `Kamu masih butuh ${names} untuk memulai racikan ini.`,
    moreIngredients: 'lebih banyak bahan',
    timeBonusSec: (sec) => `+${sec}d`,
  },

  en: {
    titleKicker: 'Cozy Village Alchemy Puzzle-RPG',
    titleDesc:
      'Explore Briarbrook, push crates onto village switches, gather wild herbs, and race the cauldron clock in timed Match-3 alchemy minigames.',
    btnContinue: 'Continue',
    btnStartGame: 'Start Game',
    btnNewGame: 'New Game',
    ctrlMove: 'Move: WASD / Arrows',
    ctrlAct: 'Act: E / Space',
    ctrlRecipes: 'Recipes: I',
    langLabel: 'Language',
    switchLangAria: 'Switch language',
    btnRecipes: 'Recipes',
    openJournalAria: 'Open recipes and satchel',
    resetCratesAria: 'Reset crates',
    resetCratesTitle: 'Reset crates in this area (R)',
    muteAria: 'Mute audio',
    unmuteAria: 'Unmute audio',
    pauseAria: 'Pause game',
    touchAct: 'Act',
    touchAction: 'Action',
    moveUpAria: 'Move up',
    moveDownAria: 'Move down',
    moveLeftAria: 'Move left',
    moveRightAria: 'Move right',
    dialogSkip: 'Skip',
    dialogNext: 'Next',
    dialogClose: 'Close',
    speakerSignpost: 'Wooden Signpost',
    speakerLockedGate: 'Locked Gate',
    speakerCauldron: 'Apothecary Cauldron',
    journalTitle: 'Apothecary Journal',
    closeJournalAria: 'Close journal',
    tabRecipes: 'Recipes',
    tabSatchel: 'Satchel & Relics',
    secIngredients: 'Wild Ingredients',
    secRelics: 'Relic Charms',
    btnReplayBrew: 'Replay Brew',
    btnBrewNow: 'Brew Now',
    btnGatherHerbs: 'Gather Herbs',
    labelBest: 'Best',
    relicUndiscovered: 'Undiscovered Charm',
    relicHidden: 'Hidden in Briarbrook',
    relicHintHourglass: 'Solve Herb Meadow to unlock.',
    relicHintWhisk: 'Solve Old Mill Creek to unlock.',
    pauseTitle: 'Paused',
    pauseNote: 'Progress saves automatically in this browser.',
    btnResume: 'Resume Game',
    btnMute: 'Mute Sound',
    btnUnmute: 'Unmute Sound',
    btnResetRoomCrates: 'Reset Room Crates',
    btnErasePrompt: 'Start New Game (Erase Save)',
    eraseConfirmText: 'Erase your current village save and restart?',
    btnCancel: 'Cancel',
    btnEraseRestart: 'Erase & Restart',
    victoryKicker: 'Harvest Night Complete',
    victoryTitle: 'Briarbrook Shines!',
    victoryDesc:
      'Every lantern from Herb Meadow to Sunbeam Shrine glows warm for the Harvest Festival.',
    statStars: 'Stars',
    statRelics: 'Relics',
    statCoins: 'Coins',
    btnPlayBonus: 'Play Bonus Rush',
    btnKeepExploring: 'Keep Exploring',
    m3CloseAria: 'Close cauldron',
    m3Score: 'Score',
    m3StirRow: 'Stir Row',
    m3StirPct: (pct) => `Stir ${pct}%`,
    m3JarLabel: 'JAR',
    m3WhiskTag: 'Whisk',
    m3SecUnit: 's',
    m3Helper: 'Swap or click adjacent tiles · 4 in a row = Line Whisk · 5 = Star Essence',
    m3ComboLine: (c) => `${c}x brewing combo!`,
    m3Shuffled: 'No moves — board shuffled!',
    m3ComboCallout: (c, p) => `${c}x Combo! +${p}`,
    m3BurstCallout: (p) => `Burst! +${p}`,
    m3JarCracked: 'Jar cracked!',
    m3WonKicker: 'Alchemy Complete',
    m3LostKicker: 'Time Ran Out',
    m3LostTitle: 'Cauldron Cooled!',
    m3LostDesc: 'Try matching 4-in-a-row for Line Whisks and use Stir Row when full!',
    m3Coins: 'Coins',
    m3BrewAgain: 'Brew Again',
    m3ReturnVillage: 'Return to Village',
    m3BackVillage: 'Back to Village',
    m3SealedJarAria: 'sealed jar',
    m3SpecialAria: 'special tile',
    promptTalk: (name) => `Talk to ${name}`,
    promptInspectGate: 'Inspect Gate',
    promptReadSign: 'Read Sign',
    promptBrewPotion: 'Brew Potion',
    promptBrewTonic: 'Brew Tonic',
    promptBrewKey: 'Brew Key',
    promptBrewElixir: 'Brew Elixir',
    promptBonusRush: 'Bonus Rush',
    toastCratesReset: 'Crates reset to starting spots',
    toastPlateUnlocked: (label) => `${label} unlocked!`,
    toastGathered: (name) => `Gathered ${name}!`,
    toastFoundRelic: (name, effect) => `Found ${name}: ${effect}!`,
    toastFoundCoins: (amount) => `Found ${amount} coins!`,
    toastBrewed: (name, coins) => `Brewed ${name}! (+${coins}g)`,
    cauldronNeed: (names) => `To brew Hearthfire Salve, gather: ${names}.`,
    cauldronHintSq: 'Both grow right here in Village Square—look for sparkling berry and honey pickups!',
    recipeNeed: (names) => `You still need ${names} to start this brew.`,
    moreIngredients: 'more ingredients',
    timeBonusSec: (sec) => `+${sec}s`,
  },

  'ja-ro': {
    titleKicker: 'Attakai Mura no Renkinjutsushi Puzzle-RPG',
    titleDesc:
      'Briarbrook wo tanken shite, hako wo switch e oshite, yakusou wo atsumete, jikan-seigen no Match-3 kama de kusuri wo tsukurou.',
    btnContinue: 'Tsuzukeru',
    btnStartGame: 'Hajimeru',
    btnNewGame: 'Atarashiku',
    ctrlMove: 'Idou: WASD / Yajirushi',
    ctrlAct: 'Shiraberu: E / Space',
    ctrlRecipes: 'Recipe: I',
    langLabel: 'Gengo',
    switchLangAria: 'Gengo wo kaeru',
    btnRecipes: 'Recipe',
    openJournalAria: 'Recipe to kaban wo hiraku',
    resetCratesAria: 'Hako reset',
    resetCratesTitle: 'Kono area no hako wo modosu (R)',
    muteAria: 'Oto wo kesu',
    unmuteAria: 'Oto wo dasu',
    pauseAria: 'Ichiji teishi',
    touchAct: 'Akushon',
    touchAction: 'Akushon',
    moveUpAria: 'Ue e idou',
    moveDownAria: 'Shita e idou',
    moveLeftAria: 'Hidari e idou',
    moveRightAria: 'Migi e idou',
    dialogSkip: 'Skip',
    dialogNext: 'Tsugi e',
    dialogClose: 'Tojiru',
    speakerSignpost: 'Ki no Kanban',
    speakerLockedGate: 'Shimatta Mon',
    speakerCauldron: 'Renkin no Kama',
    journalTitle: 'Kusuri-cho',
    closeJournalAria: 'Kusuri-cho wo tojiru',
    tabRecipes: 'Recipe',
    tabSatchel: 'Kaban to Omamori',
    secIngredients: 'Yasei no Zairyou',
    secRelics: 'Omamori Relic',
    btnReplayBrew: 'Mou Ichido',
    btnBrewNow: 'Tsukuru',
    btnGatherHerbs: 'Zairyou Fusoku',
    labelBest: 'Saikou',
    relicUndiscovered: 'Mihakken no Omamori',
    relicHidden: 'Briarbrook ni kakureteiru',
    relicHintHourglass: 'Herb Meadow wo kuria shite kaihou.',
    relicHintWhisk: 'Old Mill Creek wo kuria shite kaihou.',
    pauseTitle: 'Ichiji Teishi',
    pauseNote: 'Shinkou wa kono browser ni jidou hozon saremasu.',
    btnResume: 'Saikai suru',
    btnMute: 'Oto wo kesu',
    btnUnmute: 'Oto wo dasu',
    btnResetRoomCrates: 'Hako wo Moto ni Modosu',
    btnErasePrompt: 'Saisho kara Hajimeru (Save Sakujo)',
    eraseConfirmText: 'Ima no mura no save wo keshite saisho kara hajimemasu ka?',
    btnCancel: 'Yameru',
    btnEraseRestart: 'Keshite Saikai',
    victoryKicker: 'Shukakusai no Yoru',
    victoryTitle: 'Briarbrook ga Kagayaku!',
    victoryDesc:
      'Herb Meadow kara Sunbeam Shrine made subete no lantern ga attakaku tomorimashita.',
    statStars: 'Hoshi',
    statRelics: 'Omamori',
    statCoins: 'Coin',
    btnPlayBonus: 'Bonus Rush e',
    btnKeepExploring: 'Tanken wo Tsuzukeru',
    m3CloseAria: 'Kama wo tojiru',
    m3Score: 'Score',
    m3StirRow: 'Ichiretsu Kaki',
    m3StirPct: (pct) => `Kaki ${pct}%`,
    m3JarLabel: 'BIN',
    m3WhiskTag: 'Awadate',
    m3SecUnit: 's',
    m3Helper: 'Tonari no tile wo irekaeyou · 4tsu = Line Whisk · 5tsu = Star Essence',
    m3ComboLine: (c) => `${c}x combo chuu!`,
    m3Shuffled: 'Te ga nai node shuffle shimashita!',
    m3ComboCallout: (c, p) => `${c}x Combo! +${p}`,
    m3BurstCallout: (p) => `Dai-bakuhatsu! +${p}`,
    m3JarCracked: 'Bin ga wareta!',
    m3WonKicker: 'Renkin Kanryou',
    m3LostKicker: 'Jikan-gire',
    m3LostTitle: 'Kama ga Samete Shimatta!',
    m3LostDesc: '4tsu soroete Line Whisk wo tsukuri, tamattara Ichiretsu Kaki wo tsukaou!',
    m3Coins: 'Coin',
    m3BrewAgain: 'Mou Ichido',
    m3ReturnVillage: 'Mura e Modoru',
    m3BackVillage: 'Mura e Modoru',
    m3SealedJarAria: 'fuuin sareta bin',
    m3SpecialAria: 'tokubetsu tile',
    promptTalk: (name) => `${name} to Hanasu`,
    promptInspectGate: 'Mon wo Shiraberu',
    promptReadSign: 'Kanban wo Yomu',
    promptBrewPotion: 'Kusuri wo Tsukuru',
    promptBrewTonic: 'Tonic wo Tsukuru',
    promptBrewKey: 'Kagi wo Tsukuru',
    promptBrewElixir: 'Elixir wo Tsukuru',
    promptBonusRush: 'Bonus Rush',
    toastCratesReset: 'Hako wo saisho no basho ni modoshita',
    toastPlateUnlocked: (label) => `${label} ga aita!`,
    toastGathered: (name) => `${name} wo hirotta!`,
    toastFoundRelic: (name, effect) => `${name} wo mitsuketa: ${effect}!`,
    toastFoundCoins: (amount) => `${amount} coin wo mitsuketa!`,
    toastBrewed: (name, coins) => `${name} ga dekita! (+${coins}g)`,
    cauldronNeed: (names) => `Hearthfire Salve wo tsukuru ni wa: ${names} ga hitsuyou.`,
    cauldronHintSq: 'Ryohou tomo Village Square ni haete iru yo — hikaru berry to honey wo sagasou!',
    recipeNeed: (names) => `Kono kusuri ni wa mada ${names} ga tarinai yo.`,
    moreIngredients: 'motto zairyou',
    timeBonusSec: (sec) => `+${sec}s`,
  },
};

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

export const ZONE_SUBTITLES: Record<Language, Record<RegionId, string>> = {
  id: {
    village_square: 'Jantung Desa Briarbrook',
    player_homestead: 'Lahan Rumah & Kebun Apotekermu',
    herb_meadow: 'Kebun Cerah Tessa',
    old_mill_creek: 'Sungai Berkilau Bram',
    sunbeam_shrine: 'Teras Lentera & Secret Glade',
    whispering_pinewood: 'Sumur Gema & Hutan Pinus Kuno',
    royal_city: 'Kastil Emas & Pasar Raya Kerajaan',
    deep_forest: 'Hutan Rimba Pinus & Kamp Penjaga',
    sunlit_harbor: 'Pelabuhan Laut Selatan & Mercusuar',
    crystal_mine: 'Pegunungan Tinggi & Tambang Kristal',
    sakura_springs: 'Hutan Sakura & Pemandian Air Panas',
    amethyst_ridge: 'Dataran Ungu Mistis & Kuil Rune',
    snow_peaks: 'Puncak Salju & Tebing Dataran Tinggi',
    sky_rift_river: 'Sungai Celah Biru & Jembatan Kayu',
    caldera_lake: 'Danau Kawah Selatan & Perlintasan',
    frostbloom_glade: 'Tundra Kristal Cyan & Mata Air Es',
    secret_isles: 'Kepulauan Rahasia Timur Laut',
    homestead_int: 'Interior Pondok Hangat',
  },
  en: {
    village_square: 'Heart of Briarbrook',
    player_homestead: 'Your Cozy Apothecary Plot',
    herb_meadow: 'Tessa’s Sunlit Garden',
    old_mill_creek: 'Bram’s Sparkling Brook',
    sunbeam_shrine: 'Lantern Terrace & Secret Glade',
    whispering_pinewood: 'Echo Well & Ancient Pines',
    royal_city: 'Royal Keep & Grand Market',
    deep_forest: 'Elder Pines & Ranger Camp',
    sunlit_harbor: 'South Pier & Lighthouse Beacon',
    crystal_mine: 'Highland Peaks & Ore Terrace',
    sakura_springs: 'Cherry Blossoms & Hot Springs',
    amethyst_ridge: 'Violet Moors & Rune Terrace',
    snow_peaks: 'Frozen Ridges & Alpine Pass',
    sky_rift_river: 'Azure Gorge & Wooden Crossing',
    caldera_lake: 'Highland Basin & Crater Crossing',
    frostbloom_glade: 'Cyan Tundra & Crystal Springs',
    secret_isles: 'Northeast Isles & Ancient Relics',
    homestead_int: 'Cozy Home Interior',
  },
  'ja-ro': {
    village_square: 'Briarbrook no Mannaka',
    player_homestead: 'Kimi no Niwa to Goya',
    herb_meadow: 'Tessa no Hidamari no Niwa',
    old_mill_creek: 'Bram no Kirameku Ogawa',
    sunbeam_shrine: 'Lantern Terrace to Secret Glade',
    whispering_pinewood: 'Yamabiko no Ido to Matsu no Mori',
    royal_city: 'Oushitsu no Shiro to Oodoori Ichiba',
    deep_forest: 'Fukai Matsu no Mori to Camp',
    sunlit_harbor: 'Minami no Minato to Toudai',
    crystal_mine: 'Takane no Suishou Kouzan',
    sakura_springs: 'Sakura no Mori to Onsen',
    amethyst_ridge: 'Murasaki no Kogen to Iseki',
    snow_peaks: 'Yuki no Mine to Kooru Michi',
    sky_rift_river: 'Aoi Tanigawa to Ki no Hashi',
    caldera_lake: 'Kazan-ko to Minami no Hashi',
    frostbloom_glade: 'Koori no Mori to Suishou Izumi',
    secret_isles: 'Higashi-kita no Himitsu-tou',
    homestead_int: 'Attakai Goya no Naka',
  },
};

export const REGION_NAMES: Record<Language, Record<RegionId, string>> = {
  id: {
    village_square: 'Alun-Alun Desa',
    player_homestead: 'Lahan Rumah',
    herb_meadow: 'Padang Herbal',
    old_mill_creek: 'Sungai Kincir',
    sunbeam_shrine: 'Kuil Mentari',
    whispering_pinewood: 'Hutan Pinus',
    royal_city: 'Kota Crownport',
    deep_forest: 'Hutan Rimba',
    sunlit_harbor: 'Pelabuhan Cahaya',
    crystal_mine: 'Tambang Kristal',
    sakura_springs: 'Pemandian Sakura',
    amethyst_ridge: 'Dataran Amethyst',
    snow_peaks: 'Puncak Salju',
    sky_rift_river: 'Sungai Celah Langit',
    caldera_lake: 'Danau Kawah',
    frostbloom_glade: 'Lembah Frostbloom',
    secret_isles: 'Kepulauan Rahasia',
    homestead_int: 'Dalam Pondok',
  },
  en: {
    village_square: 'Village Square',
    player_homestead: 'Player Homestead',
    herb_meadow: 'Herb Meadow',
    old_mill_creek: 'Old Mill Creek',
    sunbeam_shrine: 'Sunbeam Shrine',
    whispering_pinewood: 'Whispering Pinewood',
    royal_city: 'Crownport City',
    deep_forest: 'Deep Forest',
    sunlit_harbor: 'Sunlit Harbor',
    crystal_mine: 'Crystal Mine',
    sakura_springs: 'Sakura Springs',
    amethyst_ridge: 'Amethyst Ridge',
    snow_peaks: 'Snow Peaks',
    sky_rift_river: 'Sky Rift River',
    caldera_lake: 'Caldera Lake',
    frostbloom_glade: 'Frostbloom Glade',
    secret_isles: 'Secret Isles',
    homestead_int: 'Apothecary Cottage',
  },
  'ja-ro': {
    village_square: 'Mura no Hiroba',
    player_homestead: 'Jibun no Niwa',
    herb_meadow: 'Herb Meadow',
    old_mill_creek: 'Old Mill Creek',
    sunbeam_shrine: 'Sunbeam Shrine',
    whispering_pinewood: 'Matsu no Mori',
    royal_city: 'Crownport Outo',
    deep_forest: 'Fukai Mori',
    sunlit_harbor: 'Hinoka no Minato',
    crystal_mine: 'Suishou Kouzan',
    sakura_springs: 'Sakura Onsen',
    amethyst_ridge: 'Murasaki Kogen',
    snow_peaks: 'Yuki no Mine',
    sky_rift_river: 'Tenkawa no Kawa',
    caldera_lake: 'Kazan no Mizuumi',
    frostbloom_glade: 'Frostbloom no Mori',
    secret_isles: 'Himitsu no Shima',
    homestead_int: 'Goya no Naka',
  },
};

export const SECTOR_TEXT: Record<
  Language,
  Record<SectorId, { name: string; biome: string }>
> = {
  id: {
    sector_heartland: { name: 'Briarbrook Heartland', biome: 'Dataran Hijau & Pelabuhan' },
    sector_amethyst: { name: 'Amethyst North', biome: 'Padang Ungu & Kuil Rune' },
    sector_highlands: { name: 'Ironcrag Highlands', biome: 'Batu Tinggi & Puncak Salju' },
    sector_amberwood: { name: 'Amberwood Frontier', biome: 'Hutan Musim Gugur' },
    sector_frostbloom: { name: 'Frostbloom Glade', biome: 'Tundra Kristal Sian' },
    sector_archipelago: { name: 'Eastern Archipelago', biome: 'Kota Kerajaan & Pulau Rahasia' },
  },
  en: {
    sector_heartland: { name: 'Briarbrook Heartland', biome: 'Lush Plains & Harbor' },
    sector_amethyst: { name: 'Amethyst North', biome: 'Violet Moors & Rune Terrace' },
    sector_highlands: { name: 'Ironcrag Highlands', biome: 'Highland Rock & Snow Peaks' },
    sector_amberwood: { name: 'Amberwood Frontier', biome: 'Autumn Crimson Woods' },
    sector_frostbloom: { name: 'Frostbloom Glade', biome: 'Cyan Crystal Tundra' },
    sector_archipelago: { name: 'Eastern Archipelago', biome: 'Royal City & Secret Isles' },
  },
  'ja-ro': {
    sector_heartland: { name: 'Briarbrook Chuuou', biome: 'Midori no Heigen & Minato' },
    sector_amethyst: { name: 'Murasaki no Kita', biome: 'Murasaki no Oka & Shrine' },
    sector_highlands: { name: 'Ironcrag Kouchi', biome: 'Ganseki & Yuki no Mine' },
    sector_amberwood: { name: 'Kouyou no Mori', biome: 'Aki no Akai Mori' },
    sector_frostbloom: { name: 'Koori no Mori', biome: 'Aoi Suishou no Sekkai' },
    sector_archipelago: { name: 'Higashi no Shima', biome: 'Outo & Himitsu no Shima' },
  },
};

export const PLATE_LABELS: Record<Language, Record<string, string>> = {
  id: {
    sq_oven_plate: 'Sakelar Ventilasi Toko Roti',
    meadow_plate: 'Sakelar Gerbang Kebun',
    mill_plate: 'Sakelar Derek Jembatan',
  },
  en: {
    sq_oven_plate: 'Bakery Vent Switch',
    meadow_plate: 'Garden Gate Switch',
    mill_plate: 'Bridge Winch Plate',
  },
  'ja-ro': {
    sq_oven_plate: 'Panya no Kanki Switch',
    meadow_plate: 'Niwa no Mon Switch',
    mill_plate: 'Hashi no Makiage Switch',
  },
};

export const GATE_HINTS: Record<Language, Record<string, string>> = {
  id: {
    shrine_gate:
      'Terkunci oleh jepit kuno. Racik Kunci Alkimia Surya di Old Mill Creek (Timur).',
    meadow_gate:
      'Dorong peti kayu ke kanan di atas sakelar batu untuk membuka kebun beri Tessa.',
    sunflower_hedge:
      'Bunga matahari terlalu rimbun! Racik Tonik Tumbuh Embun untuk membukanya.',
    mill_gate:
      'Gelindingkan tong tepung ke atas sakelar dermaga untuk membuka gerbang jembatan!',
    mill_charm_gate:
      'Bram menyimpan Jimat Kocokan di dalam. Racik Kunci Alkimia Surya terlebih dulu!',
  },
  en: {
    shrine_gate:
      'Locked by an ancient clasp. Brew the Sun-Glow Alchemy Key at Old Mill Creek (East).',
    meadow_gate:
      'Push the wooden crate right onto the stone switch to open Tessa’s berry patch.',
    sunflower_hedge:
      'Overgrown sunflowers! Brew the Dewdrop Growth Tonic to coax them aside.',
    mill_gate:
      'Roll the flour barrel onto the dock switch to lower the bridge gate!',
    mill_charm_gate:
      'Bram keeps a lucky Whisk Charm inside. Brew the Sun-Glow Alchemy Key first!',
  },
  'ja-ro': {
    shrine_gate:
      'Furui jōmae de shimatte iru. Old Mill Creek (Higashi) de Hiyou no Renkin Kagi wo tsukurou.',
    meadow_gate:
      'Ki no hako wo migi no ishi switch ni oshite Tessa no berry batake wo akeyou.',
    sunflower_hedge:
      'Himawari ga nobi-sugite iru! Asatsuyu no Seichouyaku de michi wo akeyou.',
    mill_gate:
      'Komugiko no taru wo sanbashi no switch ni korogashite hashi no mon wo akeyou!',
    mill_charm_gate:
      'Bram no daiji na Awadate no Omamori ga aru. Saki ni Hiyou no Renkin Kagi wo tsukurou!',
  },
};

export const SIGN_TEXTS: Record<Language, Record<string, string[]>> = {
  id: {
    sq_signpost: [
      'Barat: Herb Meadow & Player Homestead · Timur: Old Mill Creek.',
      'Utara: Danau Kawah menuju Ironcrag Highlands & Amethyst North.',
      'Selatan: Sunlit Harbor & Dermaga Feri ke Kota Crownport!',
    ],
    hm_signpost: [
      'Tips Kebun: Dorong peti ke Timur di atas sakelar batu untuk membuka gerbang beri.',
      'Racik Tonik Tumbuh Embun untuk membuka pagar bunga matahari dan ambil Jam Pasir Kuningan!',
    ],
    om_signpost: [
      'Derek Dermaga: Dorong tong tepung ke Timur di atas sakelar batu untuk membuka jembatan.',
      'Kumpulkan Kristal Sungai & Rempah Bara di seberang untuk meracik Kunci Alkimia Surya.',
    ],
    sh_signpost: [
      'Sunbeam Shrine: Racik Eliksir Bintang Festival di baskom tengah untuk menyalakan lentera.',
      'Teka-Teki 4 Obor: Nyalakan sesuai jumlah titik rune (1 → 2 → 3 → 4 searah jarum jam)!',
      'Celah Pinus Timur: Secret Glade menyimpan Sprint Master Apoteker untuk bintang ekstra!',
    ],
    pw_signpost: [
      'Amberwood Frontier: Hutan musim gugur kaya kayu & bijih besi.',
      'Teka-Teki Lonceng Gema: Sentuh batu rune di sekitar sumur sesuai urutan titik (1 → 2 → 3)!',
    ],
    df_signpost: [
      'Pos Penjaga Amberwood: Api unggun selalu menyala untuk memulihkan stamina penjelajah.',
      'Utara melintasi lereng membawa ke Tundra Kristal Sian (Frostbloom Glade).',
    ],
    am_signpost: [
      'Amethyst North: Punggung bukit ungu mistis menghubungkan Kuil Mentari (Timur) & Puncak Salju (Selatan).',
    ],
    fg_signpost: [
      'Frostbloom Glade: Tundra kristal sian yang menghubungkan Amberwood (Selatan) dan Amethyst North (Utara).',
    ],
    sr_signpost: [
      'Sungai Celah Langit: Jembatan kayu melintasi jurang biru antara Puncak Salju & Tambang Kristal.',
    ],
  },
  en: {
    sq_signpost: [
      'West: Herb Meadow & Player Homestead · East: Old Mill Creek.',
      'North: Caldera Lake crossing toward Ironcrag Highlands & Amethyst North.',
      'South: Sunlit Harbor & Ferry Dock bound for Crownport City!',
    ],
    hm_signpost: [
      'Garden Tip: Push the crate East onto the stone switch to open the berry gate.',
      'Sun Mirror: Rotate the 2 mirrors to aim the golden sunbeam East into the crystal receptor!',
    ],
    om_signpost: [
      'Dock Winch: Roll the flour barrel East onto the stone switch to open the bridge gate.',
      'Sluice Lever: Pull the winch south of the bridge to raise a stepping path to the crystal bank!',
    ],
    sh_signpost: [
      'Harvest Night Shrine: Brew Festival Star Elixir in the center basin to ignite the lanterns.',
      '4-Torch Rune: Light braziers in dot order (1 → 2 → 3 → 4 clockwise)!',
      'East Pine Gap: A Secret Glade holds Master Apothecary Rush for extra stars!',
    ],
    pw_signpost: [
      'Amberwood Frontier: Autumn timber, stone & iron hinge nodes respawn each morning.',
      'Echo Chimes: Strike the 3 rune stones around the well in dot order (1 → 2 → 3)!',
    ],
    df_signpost: [
      'Amberwood Ranger Post: Warm campfires restore your stamina along the western trail.',
      'Follow the northern pass into the cyan tundra of Frostbloom Glade.',
    ],
    am_signpost: [
      'Amethyst North: Mystic violet ridge leading east to Sunbeam Shrine & south to Ironcrag Peaks.',
    ],
    fg_signpost: [
      'Frostbloom Glade: Cyan ice springs & alpine route connecting Amberwood (S) and Amethyst North (N).',
    ],
    sr_signpost: [
      'Sky Rift River: Azure gorge bridge linking Ironcrag West & Crystal Mine East.',
    ],
  },
  'ja-ro': {
    sq_signpost: [
      'Nishi: Herb Meadow to Jibun no Niwa · Higashi: Old Mill Creek.',
      'Kita: Kazan-ko no hashi kara Ironcrag Kouchi to Murasaki Kogen e.',
      'Minami: Hinoka no Minato · Ferry de Outo Crownport e shukkou dekiru yo!',
    ],
    hm_signpost: [
      'Niwa no Hint: Hako wo higashi no ishi switch ni oshite berry no mon wo akeyou.',
      'Taiyou no Kagami: 2tsu no kagami wo mawashite hikari wo higashi no suishou e!',
    ],
    om_signpost: [
      'Hashi no Makiage: Taru wo higashi no ishi switch ni korogashite mon wo akeyou.',
      'Suimon Lever: Minami no lever wo hiite suishou kishi e watarou!',
    ],
    sh_signpost: [
      'Sunbeam Shrine: Mannaka no suiban de Matsuri-boshi no Elixir wo tsukuri lantern wo tomosou.',
      '4tsu no Taimatsu: Ten no kazu no junban (1 → 2 → 3 → 4) ni hi wo tsukeyou!',
      'Higashi no matsu no sukima: Secret Glade de Master Kusuri Rush ni chousen!',
    ],
    pw_signpost: [
      'Kouyou no Mori: Ki to kouseki ga maiasa fukkatsu suru yo.',
      'Yamabiko no Ishi: Ido no mawari no ishi wo 1 → 2 → 3 no jun de narasou!',
    ],
    df_signpost: [
      'Kouyou no Camp: Takibi de yasumeba tairyoku ga kaifuku suru yo.',
      'Kita no michi wo susumu to aoi suishou no Frostbloom no Mori da.',
    ],
    am_signpost: [
      'Murasaki no Kita: Higashi wa Sunbeam Shrine, minami wa Ironcrag no yuki no mine e tsuzuku.',
    ],
    fg_signpost: [
      'Frostbloom no Mori: Minami no Kouyou no Mori to kita no Murasaki Kogen wo musubu koori no michi.',
    ],
    sr_signpost: [
      'Tenkawa no Kawa: Nishi no yuki-yama to higashi no Suishou Kouzan wo musubu ki no hashi.',
    ],
  },
};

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
  },
};

export function getStationPromptLabel(
  kind:
    | 'cauldron'
    | 'alembic'
    | 'shrine_basin'
    | 'master_cauldron'
    | 'signpost'
    | 'notice_board'
    | 'house_door'
    | 'house_exit'
    | 'house_sign'
    | 'campfire'
    | 'mirror_receptor'
    | 'waystone'
    | 'royal_banner'
    | 'city_shop'
    | 'hot_spring'
    | 'lighthouse'
    | 'mine_arch'
    | 'torii_gate'
    | 'sailboat'
    | 'ferry_dock',
  lang: Language
): string {
  const t = UI_TEXT[lang];
  switch (kind) {
    case 'ferry_dock':
      return lang === 'id' ? 'Dermaga Feri' : lang === 'ja-ro' ? 'Ferry Noriba' : 'Ferry Dock';
    case 'hot_spring':
      return lang === 'id' ? 'Berendam Air Panas' : lang === 'ja-ro' ? 'Onsen ni Hairu' : 'Soak in Hot Spring';
    case 'lighthouse':
      return lang === 'id' ? 'Mercusuar Cahaya' : lang === 'ja-ro' ? 'Toudai wo Miru' : 'Lighthouse Beacon';
    case 'mine_arch':
      return lang === 'id' ? 'Pintu Tambang Kristal' : lang === 'ja-ro' ? 'Kouzan no Iriguchi' : 'Crystal Mine Arch';
    case 'torii_gate':
      return lang === 'id' ? 'Gerbang Torii Sakura' : lang === 'ja-ro' ? 'Sakura no Torii' : 'Sakura Torii Gate';
    case 'sailboat':
      return lang === 'id' ? 'Perahu Layar' : lang === 'ja-ro' ? 'Hobune' : 'Moored Sailboat';
    case 'city_shop':
      return lang === 'id' ? 'Buka Kios' : lang === 'ja-ro' ? 'Mise wo Miru' : 'Open Stall';
    case 'waystone':
      return lang === 'id' ? 'Pindah Cepat' : lang === 'ja-ro' ? 'Hayai Idou' : 'Fast Travel';
    case 'royal_banner':
      return lang === 'id' ? 'Panji Kota' : lang === 'ja-ro' ? 'Outo no Hata' : 'City Banner';
    case 'signpost':
      return t.promptReadSign;
    case 'alembic':
      return t.promptBrewKey;
    case 'shrine_basin':
      return t.promptBrewElixir;
    case 'master_cauldron':
      return t.promptBonusRush;
    case 'notice_board':
      return lang === 'id' ? 'Papan Rumor' : lang === 'ja-ro' ? 'Keijiban' : 'Notice Board';
    case 'house_door':
      return lang === 'id' ? 'Masuk Pondok' : lang === 'ja-ro' ? 'Ie ni Hairu' : 'Enter Cottage';
    case 'house_exit':
      return lang === 'id' ? 'Keluar Rumah' : lang === 'ja-ro' ? 'Soto e Deru' : 'Exit Cottage';
    case 'house_sign':
      return lang === 'id' ? 'Info Rumah' : lang === 'ja-ro' ? 'Ie no Annai' : 'House Info';
    case 'campfire':
      return lang === 'id' ? 'Hangatkan Diri' : lang === 'ja-ro' ? 'Atatamaru' : 'Warm Up';
    case 'mirror_receptor':
      return lang === 'id' ? 'Kristal Cahaya' : lang === 'ja-ro' ? 'Hikari Suishou' : 'Light Crystal';
    case 'cauldron':
    default:
      return t.promptBrewPotion;
  }
}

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

// =========================================================================
// V2.0 TRILINGUAL DICTIONARIES (Materials, Tools, Furniture, Quests, Build)
// =========================================================================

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

export const V2_UI: Record<
  Language,
  {
    dayPrefix: string;
    buildBtn: string;
    questsTab: string;
    houseTab: string;
    buildModeTitle: string;
    buildPlaceHint: string;
    buildDone: string;
    buildRemove: string;
    buildOutsideOnly: string;
    buildInsideOnly: string;
    houseLv: (lv: number) => string;
    houseBuffs: string;
    staminaLabel: string;
    breadLabel: string;
    eatBread: string;
    btnGift: string;
    btnRumor: string;
    btnBuyBread: string;
    btnBuySeed: string;
    btnBuyWood: string;
    btnBuyStone: string;
    btnUpgradeHouse: (lv: number, coins: number) => string;
    houseMaxLv: string;
    choiceClose: string;
    completedTag: string;
    activeTag: string;
    categoryFurniture: string;
    categoryGarden: string;
    categoryDecor: string;
    sleepToast: (day: number) => string;
    lowStaminaToast: string;
    phaseMorning: string;
    phaseDay: string;
    phaseDusk: string;
    phaseNight: string;
  }
> = {
  id: {
    dayPrefix: 'Hari',
    buildBtn: 'Bangun',
    questsTab: 'Misi',
    houseTab: 'Material & Rumah',
    buildModeTitle: 'Mode Bangun',
    buildPlaceHint: 'Klik/Ketuk petak hijau untuk pasang · R = Putar · Esc = Selesai',
    buildDone: 'Selesai',
    buildRemove: 'Hapus',
    buildOutsideOnly: 'Khusus Halaman Luar',
    buildInsideOnly: 'Khusus Dalam Rumah',
    houseLv: (lv) => `Pondok Lv.${lv}`,
    houseBuffs: 'Bonus Rumah Aktif',
    staminaLabel: 'Stamina',
    breadLabel: 'Roti Hangat',
    eatBread: 'Makan (+40)',
    btnGift: 'Beri Hadiah',
    btnRumor: 'Tanya Rumor',
    btnBuyBread: 'Beli Roti (20g)',
    btnBuySeed: 'Beli Bibit Beri (15g)',
    btnBuyWood: 'Beli 5 Kayu (30g)',
    btnBuyStone: 'Beli 5 Batu (40g)',
    btnUpgradeHouse: (lv, coins) => `Upgrade Lv.${lv} (${coins}g)`,
    houseMaxLv: 'Rumah sudah Lv.3 (Maks!)',
    choiceClose: 'Sampai nanti',
    completedTag: 'Selesai',
    activeTag: 'Aktif',
    categoryFurniture: 'Furnitur',
    categoryGarden: 'Kebun',
    categoryDecor: 'Dekorasi',
    sleepToast: (day) => `Selamat pagi! Hari ke-${day}. Stamina penuh & tanaman tumbuh.`,
    lowStaminaToast: 'Stamina habis! Makan Roti atau tidur di pondokmu.',
    phaseMorning: 'Pagi',
    phaseDay: 'Siang',
    phaseDusk: 'Senja',
    phaseNight: 'Malam',
  },
  en: {
    dayPrefix: 'Day',
    buildBtn: 'Build',
    questsTab: 'Quests',
    houseTab: 'Materials & House',
    buildModeTitle: 'Build Mode',
    buildPlaceHint: 'Click/Tap green tile to place · R = Rotate · Esc = Done',
    buildDone: 'Done',
    buildRemove: 'Remove',
    buildOutsideOnly: 'Yard Only',
    buildInsideOnly: 'Interior Only',
    houseLv: (lv) => `Cottage Lv.${lv}`,
    houseBuffs: 'Active House Buffs',
    staminaLabel: 'Stamina',
    breadLabel: 'Warm Bread',
    eatBread: 'Eat (+40)',
    btnGift: 'Give Gift',
    btnRumor: 'Ask Rumor',
    btnBuyBread: 'Buy Bread (20g)',
    btnBuySeed: 'Buy Berry Seed (15g)',
    btnBuyWood: 'Buy 5 Wood (30g)',
    btnBuyStone: 'Buy 5 Stone (40g)',
    btnUpgradeHouse: (lv, coins) => `Upgrade Lv.${lv} (${coins}g)`,
    houseMaxLv: 'House is Lv.3 (Max!)',
    choiceClose: 'See you later',
    completedTag: 'Done',
    activeTag: 'Active',
    categoryFurniture: 'Furniture',
    categoryGarden: 'Garden',
    categoryDecor: 'Decor',
    sleepToast: (day) => `Good morning! Day ${day}. Stamina restored & crops grew.`,
    lowStaminaToast: 'Too tired! Eat Warm Bread or sleep in your cottage bed.',
    phaseMorning: 'Morning',
    phaseDay: 'Day',
    phaseDusk: 'Dusk',
    phaseNight: 'Night',
  },
  'ja-ro': {
    dayPrefix: 'Nichime',
    buildBtn: 'Kenchiku',
    questsTab: 'Quest',
    houseTab: 'Zairyou to Ie',
    buildModeTitle: 'Build Mode',
    buildPlaceHint: 'Midori no tile ni oku · R = Kaiten · Esc = Owari',
    buildDone: 'Owari',
    buildRemove: 'Kesu',
    buildOutsideOnly: 'Niwa dake',
    buildInsideOnly: 'Ie no naka dake',
    houseLv: (lv) => `Goya Lv.${lv}`,
    houseBuffs: 'Ie no Buff',
    staminaLabel: 'Tairyoku',
    breadLabel: 'Attaka Pan',
    eatBread: 'Taberu (+40)',
    btnGift: 'Present',
    btnRumor: 'Uwasa wo Kiku',
    btnBuyBread: 'Pan wo Kau (20g)',
    btnBuySeed: 'Tane wo Kau (15g)',
    btnBuyWood: 'Mokuzai 5ko (30g)',
    btnBuyStone: 'Ishi 5ko (40g)',
    btnUpgradeHouse: (lv, coins) => `Lv.${lv} ni Kaichiku (${coins}g)`,
    houseMaxLv: 'Saikou Lv.3!',
    choiceClose: 'Mata ne',
    completedTag: 'Kanryou',
    activeTag: 'Shinkouchuu',
    categoryFurniture: 'Kagu',
    categoryGarden: 'Niwa',
    categoryDecor: 'Kazari',
    sleepToast: (day) => `Ohayou! ${day} nichime. Tairyoku zenkai & sakumotsu ga sodatta!`,
    lowStaminaToast: 'Tsukareta! Pan wo taberu ka bed de neyou.',
    phaseMorning: 'Asa',
    phaseDay: 'Hiru',
    phaseDusk: 'Yuugata',
    phaseNight: 'Yoru',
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

// =========================================================================
// V3.0 GRAND REALM STRINGS: FAST TRAVEL, TRAVELING MERCHANT & AMBIENT CHATTER
// =========================================================================

export const V3_UI: Record<
  Language,
  {
    fastTravelTitle: string;
    fastTravelSub: string;
    waystoneLocked: string;
    waystoneCurrent: string;
    waystoneGo: string;
    waystoneUnlockedToast: (name: string) => string;
    merchantTitle: string;
    merchantSub: (regionName: string) => string;
    merchantPrompt: string;
    merchantBanner: (regionName: string) => string;
    merchantGoneBanner: string;
    merchantRareTag: string;
    merchantSoldOut: string;
    merchantBuy: (price: number) => string;
    merchantClose: string;
    merchantStockLeft: (n: number) => string;
    merchantActiveChip: (regionName: string) => string;
    seedSuffix: string;
    coinsLabel: string;
    closeBtn: string;
  }
> = {
  id: {
    fastTravelTitle: 'Papan Pindah Cepat',
    fastTravelSub: 'Pilih wilayah yang sudah terbuka untuk langsung melompat ke sana.',
    waystoneLocked: 'Kunjungi dulu',
    waystoneCurrent: 'Lokasimu',
    waystoneGo: 'Berangkat',
    waystoneUnlockedToast: (n) => `Papan pindah cepat terbuka: ${n}!`,
    merchantTitle: 'Karavan Pedagang Marco',
    merchantSub: (r) => `Sedang singgah di ${r} · Stok langka berganti tiap hari!`,
    merchantPrompt: 'Buka Karavan Marco',
    merchantBanner: (r) => `Pedagang Keliling Marco tiba di ${r}!`,
    merchantGoneBanner: 'Pedagang Keliling Marco melanjutkan perjalanan malam.',
    merchantRareTag: 'Langka',
    merchantSoldOut: 'Habis',
    merchantBuy: (p) => `Beli (${p}g)`,
    merchantClose: 'Tutup',
    merchantStockLeft: (n) => `Sisa ${n}`,
    merchantActiveChip: (r) => `Marco di ${r}`,
    seedSuffix: 'Bibit',
    coinsLabel: 'Koin',
    closeBtn: 'Tutup',
  },
  en: {
    fastTravelTitle: 'Fast-Travel Waystones',
    fastTravelSub: 'Pick any discovered district to warp there immediately.',
    waystoneLocked: 'Visit first',
    waystoneCurrent: 'You are here',
    waystoneGo: 'Travel',
    waystoneUnlockedToast: (n) => `Waystone unlocked: ${n}!`,
    merchantTitle: 'Marco’s Traveling Caravan',
    merchantSub: (r) => `Parked in ${r} · Rare stock rotates every morning!`,
    merchantPrompt: 'Browse Marco’s Cart',
    merchantBanner: (r) => `Traveling Merchant Marco arrived in ${r}!`,
    merchantGoneBanner: 'Marco packed his wagon for the night.',
    merchantRareTag: 'Rare',
    merchantSoldOut: 'Sold Out',
    merchantBuy: (p) => `Buy (${p}g)`,
    merchantClose: 'Close',
    merchantStockLeft: (n) => `${n} left`,
    merchantActiveChip: (r) => `Marco: ${r}`,
    seedSuffix: 'Seed',
    coinsLabel: 'Coins',
    closeBtn: 'Close',
  },
  'ja-ro': {
    fastTravelTitle: 'Hayai Idou no Annai-ban',
    fastTravelSub: 'Otozureta machi e sugu ni idou dekimasu.',
    waystoneLocked: 'Mada mi-hakken',
    waystoneCurrent: 'Ima koko',
    waystoneGo: 'Idou',
    waystoneUnlockedToast: (n) => `Annai-ban kaihou: ${n}!`,
    merchantTitle: 'Marco no Tabi Basha',
    merchantSub: (r) => `${r} ni teisha-chuu · Mezurasii shina ga mainichi kawaru yo!`,
    merchantPrompt: 'Marco no Mise',
    merchantBanner: (r) => `Tabi no Shounin Marco ga ${r} ni touchaku!`,
    merchantGoneBanner: 'Marco wa yoru no tabi e dekaketa.',
    merchantRareTag: 'Rare',
    merchantSoldOut: 'Urikire',
    merchantBuy: (p) => `Kau (${p}g)`,
    merchantClose: 'Tojiru',
    merchantStockLeft: (n) => `Nokori ${n}`,
    merchantActiveChip: (r) => `Marco: ${r}`,
    seedSuffix: 'Tane',
    coinsLabel: 'Coin',
    closeBtn: 'Tojiru',
  },
};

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

export const CITY_SHOP_UI: Record<
  Language,
  {
    currencyName: string;
    tabBuy: string;
    tabSell: string;
    btnBuy: string;
    btnSellOne: string;
    btnSellAll: string;
    stockLabel: (n: number) => string;
    ownedLabel: (n: number) => string;
    sellPriceLabel: (n: number) => string;
    soldOut: string;
    emptySell: string;
    notEnoughCoins: string;
    dailyResetHint: string;
    shops: Record<
      'city_herbs' | 'city_materials' | 'city_seeds' | 'city_bakery',
      { name: string; subtitle: string; keeper: string; shortLabel: string }
    >;
  }
> = {
  id: {
    currencyName: 'Koin Emas',
    tabBuy: 'Beli',
    tabSell: 'Jual',
    btnBuy: 'Beli',
    btnSellOne: 'Jual 1',
    btnSellAll: 'Jual Semua',
    stockLabel: (n) => `Stok ${n}`,
    ownedLabel: (n) => `Dimiliki ${n}`,
    sellPriceLabel: (n) => `Jual ${n}`,
    soldOut: 'Habis',
    emptySell: 'Belum ada barang di tas yang diterima kios ini.',
    notEnoughCoins: 'Koin Emas belum cukup!',
    dailyResetHint: 'Stok harian terisi ulang tiap pagi',
    shops: {
      city_herbs: {
        name: 'Kios Herbal & Bunga',
        subtitle: 'Sudut Barat Laut · Beli & jual herbal segar',
        keeper: 'Penjaga Mira',
        shortLabel: 'Herbal',
      },
      city_materials: {
        name: 'Kios Material & Tukang',
        subtitle: 'Sudut Timur Laut · Beli & jual kayu, batu, dan besi',
        keeper: 'Pandai Garrick',
        shortLabel: 'Material',
      },
      city_seeds: {
        name: 'Kios Bibit & Kebun',
        subtitle: 'Sudut Barat Daya · Bibit tanaman kebun & terima herbal',
        keeper: 'Pedagang Clara',
        shortLabel: 'Bibit',
      },
      city_bakery: {
        name: 'Kios Roti & Bekal',
        subtitle: 'Sudut Tenggara · Roti pemulih stamina & beli bahan kue',
        keeper: 'Pemanggang Tomas',
        shortLabel: 'Roti',
      },
    },
  },
  en: {
    currencyName: 'Gold Coins',
    tabBuy: 'Buy',
    tabSell: 'Sell',
    btnBuy: 'Buy',
    btnSellOne: 'Sell 1',
    btnSellAll: 'Sell All',
    stockLabel: (n) => `${n} left`,
    ownedLabel: (n) => `Owned ${n}`,
    sellPriceLabel: (n) => `Sell ${n}`,
    soldOut: 'Sold Out',
    emptySell: 'No items in your satchel accepted at this stall.',
    notEnoughCoins: 'Not enough Gold Coins!',
    dailyResetHint: 'Daily stock refreshes every morning',
    shops: {
      city_herbs: {
        name: 'Herbs & Blooms Stall',
        subtitle: 'NW Corner · Buy & sell fresh herbs',
        keeper: 'Keeper Mira',
        shortLabel: 'Herbs',
      },
      city_materials: {
        name: 'Materials & Forge Stall',
        subtitle: 'NE Corner · Buy & sell timber, stone, and iron',
        keeper: 'Smith Garrick',
        shortLabel: 'Craft',
      },
      city_seeds: {
        name: 'Seeds & Garden Stall',
        subtitle: 'SW Corner · Garden seeds & herb buyback',
        keeper: 'Merchant Clara',
        shortLabel: 'Seeds',
      },
      city_bakery: {
        name: 'Bakery & Provisions',
        subtitle: 'SE Corner · Stamina bread & baking goods',
        keeper: 'Baker Tomas',
        shortLabel: 'Bread',
      },
    },
  },
  'ja-ro': {
    currencyName: 'Kin no Coin',
    tabBuy: 'Kau',
    tabSell: 'Uru',
    btnBuy: 'Kau',
    btnSellOne: '1ko Uru',
    btnSellAll: 'Zenbu Uru',
    stockLabel: (n) => `Nokori ${n}`,
    ownedLabel: (n) => `Shoji ${n}`,
    sellPriceLabel: (n) => `Urine ${n}`,
    soldOut: 'Urikire',
    emptySell: 'Kono mise de ureru shina ga arimasen.',
    notEnoughCoins: 'Kin no Coin ga tarinai!',
    dailyResetHint: 'Mainichi asa ni zaiko ga modorimasu',
    shops: {
      city_herbs: {
        name: 'Yakusou no Mise',
        subtitle: 'Hokusei · Shinsen na yakusou no baibai',
        keeper: 'Mira',
        shortLabel: 'Herbs',
      },
      city_materials: {
        name: 'Zairyou no Mise',
        subtitle: 'Hokutou · Ki, ishi, tetsu no baibai',
        keeper: 'Garrick',
        shortLabel: 'Sozai',
      },
      city_seeds: {
        name: 'Tane no Mise',
        subtitle: 'Nansei · Hatake no tane to yakusou kaitori',
        keeper: 'Clara',
        shortLabel: 'Tane',
      },
      city_bakery: {
        name: 'Pan no Mise',
        subtitle: 'Nantou · Tairyoku kaifuku pan & zairyou',
        keeper: 'Tomas',
        shortLabel: 'Pan',
      },
    },
  },
};

export const V4_UI: Record<
  Language,
  {
    camLeftTitle: string;
    camRightTitle: string;
    ctrlRotate: string;
    ctrlAct3d: string;
    buildRotate: string;
    buildLevel: (lv: number) => string;
    buildLevelUp: string;
    buildLevelDown: string;
    hotSpringToast: string;
    lighthouseLines: string[];
    mineLines: string[];
    toriiLines: string[];
    sailboatLines: string[];
    webglLostTitle: string;
    webglLostDesc: string;
    touchToggleOn: string;
    touchToggleOff: string;
    touchSatchel: string;
    touchBuild: string;
    worldMapBtnTitle: string;
  }
> = {
  id: {
    camLeftTitle: 'Putar Kamera Kiri (Q)',
    camRightTitle: 'Putar Kamera Kanan (E)',
    ctrlRotate: 'Putar Kamera: Q / E',
    ctrlAct3d: 'Aksi: F / Spasi',
    buildRotate: 'Putar (R)',
    buildLevel: (lv) => `Tingkat ${lv}`,
    buildLevelUp: 'Naik Tingkat (])',
    buildLevelDown: 'Turun Tingkat ([)',
    hotSpringToast: 'Air panas sakura memulihkan 100% Stamina!',
    lighthouseLines: [
      'Menara Mercusuar Pelabuhan Cahaya memancarkan sinar keemasan jauh ke samudra.',
      'Di malam hari, sorotannya memandu perahu dagang kembali ke dermaga kayu.',
    ],
    mineLines: [
      'Mulut Tambang Kristal memancarkan cahaya biru lembut dari urat batu di bukit tinggi.',
      'Pecahkan batu kristal & bijih besi di sekitar teras untuk bahan kerajinan langka!',
    ],
    toriiLines: [
      'Gerbang Torii merah berdiri di antara deretan pohon sakura yang bermekaran.',
      'Di baliknya terhampar kolam air panas alami yang memulihkan tenagamu seketika.',
    ],
    sailboatLines: [
      'Perahu layar kayu bergoyang lembut di atas ombak Pelabuhan Cahaya.',
      'Suatu hari kapal ini siap mengarungi kepulauan di balik kabut horizon.',
    ],
    webglLostTitle: 'Koneksi Grafis 3D Terputus',
    webglLostDesc: 'Muat ulang halaman jika tampilan 3D tidak pulih otomatis.',
    touchToggleOn: 'Matikan Kontrol Sentuh',
    touchToggleOff: 'Nyalakan Kontrol Sentuh (HP/Tablet)',
    touchSatchel: 'Tas',
    touchBuild: 'Bangun',
    worldMapBtnTitle: 'Peta Benua (M)',
  },
  en: {
    camLeftTitle: 'Rotate Camera Left (Q)',
    camRightTitle: 'Rotate Camera Right (E)',
    ctrlRotate: 'Rotate View: Q / E',
    ctrlAct3d: 'Interact: F / Space',
    buildRotate: 'Rotate (R)',
    buildLevel: (lv) => `Layer ${lv}`,
    buildLevelUp: 'Raise Layer (])',
    buildLevelDown: 'Lower Layer ([)',
    hotSpringToast: 'Steaming sakura spring restored 100% Stamina!',
    lighthouseLines: [
      'The Sunlit Harbor Lighthouse sweeps a warm golden beam across the open bay.',
      'At night it guides fishing boats safely back to the timber piers.',
    ],
    mineLines: [
      'The Highland Crystal Mine hums with pale cyan quartz deep in the cliffside.',
      'Crack the crystal rocks and iron veins along this terrace for rare crafting materials!',
    ],
    toriiLines: [
      'A vermilion Torii gate frames the blooming cherry blossoms ahead.',
      'Rest beside the steaming mineral pools beyond to restore all your stamina.',
    ],
    sailboatLines: [
      'A sturdy timber sailboat bobs gently beside the sunlit pier.',
      'Its sails smell of sea salt and adventure beyond the misty horizon.',
    ],
    webglLostTitle: '3D Graphics Context Lost',
    webglLostDesc: 'Reload the page if the 3D scene does not resume automatically.',
    touchToggleOn: 'Hide Touch Controls',
    touchToggleOff: 'Show Touch Controls (Phone/Tablet)',
    touchSatchel: 'Bag',
    touchBuild: 'Build',
    worldMapBtnTitle: 'World Map (M)',
  },
  'ja-ro': {
    camLeftTitle: 'Camera Hidari Kaiten (Q)',
    camRightTitle: 'Camera Migi Kaiten (E)',
    ctrlRotate: 'Shiten Kaiten: Q / E',
    ctrlAct3d: 'Shiraberu: F / Space',
    buildRotate: 'Kaiten (R)',
    buildLevel: (lv) => `Takasa ${lv}`,
    buildLevelUp: 'Ageru (])',
    buildLevelDown: 'Sageru ([)',
    hotSpringToast: 'Sakura onsen de Tairyoku 100% kaifuku!',
    lighthouseLines: [
      'Hinoka no Minato no toudai ga umi wo terashite iru.',
      'Yoru wa fune wo anzen ni sanbashi e michibiku.',
    ],
    mineLines: [
      'Suishou kouzan no iriguchi kara aoi hikari ga morete iru.',
      'Mawari no suishou iwa ya kouseki wo hotte sozai wo atsumeyou!',
    ],
    toriiLines: [
      'Akai torii ga sakura namiki no mukou ni tatte iru.',
      'Onsen ni haireba tairyoku ga zenkai suru yo.',
    ],
    sailboatLines: [
      'Mokuzou no hobune ga nami ni yurarete iru.',
      'Kaze no kaori ga tabidachi wo sasotte iru.',
    ],
    webglLostTitle: '3D Byouga ga Teishi Shimashita',
    webglLostDesc: 'Jidou de fukki shinai baai wa reload shite kudasai.',
    touchToggleOn: 'Touch Sousa wo Kakusu',
    touchToggleOff: 'Touch Sousa wo Dasu (Sumaho/Tablet)',
    touchSatchel: 'Kaban',
    touchBuild: 'Kenchiku',
    worldMapBtnTitle: 'Tairiku Chizu (M)',
  },
};



