import type { Language } from '../types';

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
    btnInstallApp: string;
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
    btnInstallApp: 'Pasang App',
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
    btnInstallApp: 'Install App',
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
    btnInstallApp: 'Apuri Hozon',
  },
};

export const HOUSE_TIER_UI: Record<
  Language,
  {
    tierName: Record<1 | 2 | 3, string>;
    tierBuff: Record<1 | 2 | 3, string>;
    boardHint: string;
    upgradeBtn: (tier: 2 | 3, coins: number) => string;
    lockedBtn: (tier: 2 | 3) => string;
    maxTierText: string;
    costLabel: string;
    relicReq: string;
    relicOwned: string;
    relicMissingHint: string;
    missingMaterialsToast: (items: string) => string;
    upgradedToast: (tier: 2 | 3) => string;
    tier2UnlockedLine: string;
    tier3UnlockedLine: string;
    outdoorAlchemyLabel: string;
    talkInteriorNpc: (name: string) => string;
  }
> = {
  id: {
    tierName: {
      1: 'Tier 1: Pondok Kayu Lumut',
      2: 'Tier 2: Cottage Terakota',
      3: 'Tier 3: Manor Alkimia',
    },
    tierBuff: {
      1: 'Dasar (+0d timer · +0% skor)',
      2: '+4d timer Match-3 · Meja Alkimia & 4 petak kebun',
      3: '+10d timer & +10% skor Match-3 · Rumah Kaca & Lentera Kristal',
    },
    boardHint: 'Papan Upgrade Rumah — tekan B untuk menata furnitur di halaman atau dalam rumah.',
    upgradeBtn: (tier, coins) => `Upgrade ke Tier ${tier} (${coins}g)`,
    lockedBtn: (tier) => `Terkunci: Upgrade Tier ${tier}`,
    maxTierText: 'Rumah sudah mencapai Tier 3 (Maksimal)!',
    costLabel: 'Biaya Upgrade',
    relicReq: '1 Relik Inti Alkimia + Blueprint Manor T3 (kalahkan Stone Guardian Golem)',
    relicOwned: 'Relik & Blueprint Manor Tier 3: Terpenuhi!',
    relicMissingHint: 'Kalahkan Stone Guardian Golem di Reruntuhan Alkimia untuk meraih Relik & Blueprint Tier 3!',
    missingMaterialsToast: (items) => `Syarat belum lengkap: ${items}`,
    upgradedToast: (tier) =>
      tier === 2
        ? 'Rumah naik ke Tier 2! Meja alkimia luar ruang & 4 petak kebun terbuka (+4d timer).'
        : 'Rumah naik ke Tier 3! Manor Alkimia & Rumah Kaca selesai (+10d timer, +10% skor).',
    tier2UnlockedLine: 'Buka meja kerja alkimia luar ruang & 4 petak kebun tambahan (+4d timer Match-3).',
    tier3UnlockedLine: 'Buka sayap rumah kaca & lentera kristal sian (+10d timer & +10% skor Match-3).',
    outdoorAlchemyLabel: 'Meja Alkimia Luar Ruang',
    talkInteriorNpc: (name) => `Sapa: ${name}`,
  },
  en: {
    tierName: {
      1: 'Tier 1: Mossy Log Cabin',
      2: 'Tier 2: Terracotta Cottage',
      3: 'Tier 3: Alchemy Manor',
    },
    tierBuff: {
      1: 'Base (+0s timer · +0% score)',
      2: '+4s Match-3 timer · Alchemy Bench & 4 extra plots',
      3: '+10s timer & +10% Match-3 score · Glasshouse & Crystal Lanterns',
    },
    boardHint: 'House Upgrade Board — press B to place furniture in your yard or indoors.',
    upgradeBtn: (tier, coins) => `Upgrade to Tier ${tier} (${coins}g)`,
    lockedBtn: (tier) => `Locked: Tier ${tier} Upgrade`,
    maxTierText: 'Your home has reached Tier 3 (Max)!',
    costLabel: 'Upgrade Cost',
    relicReq: 'Alchemy Core Relic + Tier 3 Manor Blueprint (defeat Stone Guardian Golem)',
    relicOwned: 'Relic & Tier 3 Manor Blueprint: Unlocked!',
    relicMissingHint: 'Defeat the Stone Guardian Golem in Sunken Alchemy Ruin to unlock Tier 3!',
    missingMaterialsToast: (items) => `Missing requirements: ${items}`,
    upgradedToast: (tier) =>
      tier === 2
        ? 'House upgraded to Tier 2! Outdoor alchemy bench & 4 garden plots unlocked (+4s timer).'
        : 'House upgraded to Tier 3! Alchemy Manor & Glasshouse built (+10s timer, +10% score).',
    tier2UnlockedLine: 'Unlocks outdoor alchemy bench & 4 extra garden plots (+4s Match-3 timer).',
    tier3UnlockedLine: 'Unlocks glasshouse wing & cyan crystal lanterns (+10s timer & +10% Match-3 score).',
    outdoorAlchemyLabel: 'Outdoor Alchemy Bench',
    talkInteriorNpc: (name) => `Talk: ${name}`,
  },
  'ja-ro': {
    tierName: {
      1: 'Tier 1: Koke no Maruta Goya',
      2: 'Tier 2: Terakotta no Ie',
      3: 'Tier 3: Renkinjutsushi Yashiki',
    },
    tierBuff: {
      1: 'Kihon (+0byou · +0% score)',
      2: 'Match-3 +4byou · Soto no Renkindai & 4 hatake',
      3: 'Match-3 +10byou & +10% score · Onshitsu & Crystal',
    },
    boardHint: 'Ie no Kaichiku Board — B key de kagu wo okeru yo.',
    upgradeBtn: (tier, coins) => `Tier ${tier} ni Kaichiku (${coins}g)`,
    lockedBtn: (tier) => `Lock: Tier ${tier} Kaichiku`,
    maxTierText: 'Ie wa saikou Tier 3 ni narimashita!',
    costLabel: 'Hitsuyou Zairyou',
    relicReq: 'Renkin Relic + Tier 3 Yashiki Sekkeizu (Golem gekiha)',
    relicOwned: 'Relic & Tier 3 Sekkeizu: OK!',
    relicMissingHint: 'Iseki no Stone Guardian Golem wo taoshite Tier 3 wo kaihou!',
    missingMaterialsToast: (items) => `Zairyou ga tarinai: ${items}`,
    upgradedToast: (tier) =>
      tier === 2
        ? 'Tier 2 ni natta! Soto no renkindai to 4 hatake ga hiraita (+4byou).'
        : 'Tier 3 ni natta! Onshitsu to crystal lantern kansei (+10byou, +10% score).',
    tier2UnlockedLine: 'Soto no renkindai to 4 hatake ga tsuika sareru (Match-3 +4byou).',
    tier3UnlockedLine: 'Onshitsu to aoi crystal lantern ga kansei (Match-3 +10byou & +10% score).',
    outdoorAlchemyLabel: 'Soto no Renkindai',
    talkInteriorNpc: (name) => `Hanasu: ${name}`,
  },
};

