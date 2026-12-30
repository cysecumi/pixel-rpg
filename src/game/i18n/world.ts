import type { Language, RegionId, SectorId } from '../types';
import { UI_TEXT } from './core';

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
    sky_rift_river: 'Ironcrag City · Jembatan Batu & Pasar Kristal',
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
    sky_rift_river: 'Ironcrag City · Riftbridge Citadel',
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
    sky_rift_river: 'Ironcrag City · Ishi no Hashi to Ichiba',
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
      'Sungai Celah Langit — Ironcrag City (Riftbridge Citadel):',
      'Barat: Forge Quarter · Timur: Crystal Market Quarter & jalan ke Tambang Kristal / Reruntuhan Alkimia.',
    ],
    ic_sign_forge: [
      'Forge Quarter (Distrik Tempa Ironcrag)',
      'Bengkel tempa batu & menara jaga barat. Tanya Pandai Besi Torin soal material upgrade rumah Tier 2/3!',
    ],
    ic_sign_market: [
      'Crystal Market Quarter (Alun-Alun Kristal)',
      'Air mancur kristal sian & pasar dataran tinggi. Lanjut ke timur menuju Tambang Kristal & Sunken Alchemy Ruin!',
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
      'Sky Rift River — Ironcrag City (Riftbridge Citadel):',
      'West: Forge Quarter · East: Crystal Market Quarter & road to Crystal Mine / Sunken Alchemy Ruin.',
    ],
    ic_sign_forge: [
      'Forge Quarter (Ironcrag West)',
      'Stone forge foundry & watchtowers. Ask Blacksmith Torin about Tier 2/3 house upgrade materials!',
    ],
    ic_sign_market: [
      'Crystal Market Quarter (Ironcrag East)',
      'Cyan crystal fountain plaza & alpine market. Head east toward Crystal Mine & Sunken Alchemy Ruin!',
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
      'Tenkawa no Kawa — Ironcrag City (Riftbridge Citadel):',
      'Nishi: Forge Quarter · Higashi: Crystal Market Quarter & Suishou Kouzan / Iseki e.',
    ],
    ic_sign_forge: [
      'Forge Quarter (Kajiya-gai)',
      'Ishi no kajiya to mihari-tou. Kajiya Torin ni ie no kaichiku zairyou wo kikou!',
    ],
    ic_sign_market: [
      'Crystal Market Quarter (Suishou Ichiba)',
      'Aoi suishou no funsui hiroba. Higashi ni susumu to Suishou Kouzan to Shizunda Renkin Iseki da!',
    ],
  },
};

export const IRONCRAG_UI: Record<
  Language,
  {
    cityName: string;
    citySubtitle: string;
    forgeQuarter: string;
    marketQuarter: string;
    waystoneLabel: string;
  }
> = {
  id: {
    cityName: 'Ironcrag City',
    citySubtitle: 'Riftbridge Citadel — Forge & Crystal Market',
    forgeQuarter: 'Forge Quarter',
    marketQuarter: 'Crystal Market Quarter',
    waystoneLabel: 'Ironcrag City (Pasar Kristal)',
  },
  en: {
    cityName: 'Ironcrag City',
    citySubtitle: 'Riftbridge Citadel — Forge & Crystal Market',
    forgeQuarter: 'Forge Quarter',
    marketQuarter: 'Crystal Market Quarter',
    waystoneLabel: 'Ironcrag City (Crystal Plaza)',
  },
  'ja-ro': {
    cityName: 'Ironcrag City',
    citySubtitle: 'Riftbridge Citadel — Kajiya & Suishou Ichiba',
    forgeQuarter: 'Forge Quarter',
    marketQuarter: 'Crystal Market Quarter',
    waystoneLabel: 'Ironcrag City (Suishou Hiroba)',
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
    | 'ferry_dock'
    | 'dungeon_portal',
  lang: Language
): string {
  const t = UI_TEXT[lang];
  switch (kind) {
    case 'dungeon_portal':
      return lang === 'id'
        ? 'Masuk: Reruntuhan Alkimia'
        : lang === 'ja-ro'
        ? 'Iseki ni Hairu'
        : 'Enter: Sunken Ruin';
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
