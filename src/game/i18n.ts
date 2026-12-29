import type {
  IngredientId,
  Language,
  NpcDef,
  RecipeId,
  RelicId,
  SaveState,
  ZoneId,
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

export const ZONE_SUBTITLES: Record<Language, Record<ZoneId, string>> = {
  id: {
    village_square: 'Jantung Desa Briarbrook',
    herb_meadow: 'Kebun Cerah Tessa',
    old_mill_creek: 'Sungai Berkilau Bram',
    sunbeam_shrine: 'Teras Lentera & Secret Glade',
  },
  en: {
    village_square: 'Heart of Briarbrook',
    herb_meadow: 'Tessa’s Sunlit Garden',
    old_mill_creek: 'Bram’s Sparkling Brook',
    sunbeam_shrine: 'Lantern Terrace & Secret Glade',
  },
  'ja-ro': {
    village_square: 'Briarbrook no Mannaka',
    herb_meadow: 'Tessa no Hidamari no Niwa',
    old_mill_creek: 'Bram no Kirameku Ogawa',
    sunbeam_shrine: 'Lantern Terrace to Secret Glade',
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
      'Barat: Herb Meadow — Beri Surya, Daun Bulan & Rumah Kaca Tessa.',
      'Timur: Old Mill Creek — Jembatan tepung, Kristal Sungai & Alembic.',
      'Utara: Sunbeam Shrine — Lentera Festival (butuh Kunci Alkimia Surya).',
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
      'Celah Pinus Timur: Secret Glade menyimpan Sprint Master Apoteker untuk bintang ekstra!',
    ],
  },
  en: {
    sq_signpost: [
      'West: Herb Meadow — Sunberries, Moonleaf & Tessa’s Greenhouse.',
      'East: Old Mill Creek — Flour bridge, River Crystals & Alembic.',
      'North: Sunbeam Shrine — Festival Lantern (needs Sun-Glow Key).',
    ],
    hm_signpost: [
      'Garden Tip: Push the crate East onto the stone switch to open the berry gate.',
      'Brew Dewdrop Growth Tonic to part the sunflower hedge and claim the Brass Hourglass!',
    ],
    om_signpost: [
      'Dock Winch: Roll the flour barrel East onto the stone switch to open the bridge gate.',
      'Gather River Crystal & Ember Spice on the far bank to brew the Sun-Glow Alchemy Key.',
    ],
    sh_signpost: [
      'Harvest Night Shrine: Brew Festival Star Elixir in the center basin to ignite the lanterns.',
      'East Pine Gap: A Secret Glade holds the Master Apothecary Rush for extra stars!',
    ],
  },
  'ja-ro': {
    sq_signpost: [
      'Nishi: Herb Meadow — Taiyou Berry, Tsuki no Ha to Tessa no Onshitsu.',
      'Higashi: Old Mill Creek — Komugiko no hashi, Kawa no Suishou to Joryuuki.',
      'Kita: Sunbeam Shrine — Matsuri no Lantern (Hiyou no Renkin Kagi ga hitsuyou).',
    ],
    hm_signpost: [
      'Niwa no Hint: Hako wo higashi no ishi switch ni oshite berry no mon wo akeyou.',
      'Asatsuyu no Seichouyaku wo tsukutte himawari no kakine wo hiraki, Shinchuu no Sunadokei wo te ni ireyou!',
    ],
    om_signpost: [
      'Hashi no Makiage: Taru wo higashi no ishi switch ni korogashite mon wo akeyou.',
      'Mukougishi de Kawa no Suishou to Hokori Spice wo atsumete Hiyou no Renkin Kagi wo tsukurou.',
    ],
    sh_signpost: [
      'Sunbeam Shrine: Mannaka no suiban de Matsuri-boshi no Elixir wo tsukuri lantern wo tomosou.',
      'Higashi no matsu no sukima: Secret Glade de Master Kusuri Rush ni chousen dekiru yo!',
    ],
  },
};

export const NPC_ROLES: Record<Language, Record<string, string>> = {
  id: {
    elder_rowan: 'Sesepuh Desa',
    baker_pip: 'Toko Roti Perapian',
    gardener_tessa: 'Ahli Botani',
    miller_bram: 'Penjaga Kincir',
    shrine_elder: 'Tuan Rumah Panen',
  },
  en: {
    elder_rowan: 'Village Keeper',
    baker_pip: 'Hearth Bakery',
    gardener_tessa: 'Botanist',
    miller_bram: 'Windmill Keeper',
    shrine_elder: 'Harvest Host',
  },
  'ja-ro': {
    elder_rowan: 'Mura no Chōrou',
    baker_pip: 'Danro no Panya',
    gardener_tessa: 'Shokubutsu-gakusha',
    miller_bram: 'Fuusha no Ban’nin',
    shrine_elder: 'Matsuri no Shisai',
  },
};

export function getStationPromptLabel(
  kind: 'cauldron' | 'alembic' | 'shrine_basin' | 'master_cauldron' | 'signpost',
  lang: Language
): string {
  const t = UI_TEXT[lang];
  switch (kind) {
    case 'signpost':
      return t.promptReadSign;
    case 'alembic':
      return t.promptBrewKey;
    case 'shrine_basin':
      return t.promptBrewElixir;
    case 'master_cauldron':
      return t.promptBonusRush;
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
