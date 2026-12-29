import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  Compass,
  Lock,
  MapPin,
  Navigation,
  Ship,
  Store,
  UserRound,
  X,
} from 'lucide-react';
import { sound } from '../game/audio';
import { getNpcScheduleTarget } from '../game/data';
import { NPC_ROLES, RECIPE_TEXT, REGION_NAMES, SECTOR_TEXT, V3_UI } from '../game/i18n';
import type { Language, RegionId, SaveState, SectorId } from '../game/types';
import {
  CONTINENT_FERRY_DOCKS,
  CONTINENT_H,
  CONTINENT_W,
  SECTORS,
  SECTORS_LIST,
  getSectorByRegion,
  type FerryDockDef,
} from '../game/worldChunks';
import { WORLD_MAP } from '../game/worldMap';
import { BIOME_MINIMAP_COLORS } from '../game/worldTexturesBiome';

const SECTOR_LABEL_ANCHORS: Record<SectorId, { x: number; y: number }> = {
  sector_amethyst: { x: 112, y: 42 },
  sector_archipelago: { x: 204, y: 26 },
  sector_frostbloom: { x: 28, y: 102 },
  sector_highlands: { x: 132, y: 118 },
  sector_amberwood: { x: 40, y: 190 },
  sector_heartland: { x: 140, y: 214 },
};

const MAP_COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    tabWaystones: string;
    tabSectors: string;
    tabFerries: string;
    playerHere: string;
    sectorLabel: (code: string) => string;
    travelBtn: string;
    hereBtn: string;
    lockedBtn: string;
    ferryHint: string;
    npcSection: string;
    ferrySection: string;
    biomeLegendTitle: string;
    secretGateHint: (recipeName: string) => string;
    ferryModalTitle: string;
    ferryModalSub: (dockName: string) => string;
    sailNow: string;
    dockCurrent: string;
    dockLocked: string;
    routeOpen: string;
    legendItems: Array<{ label: string; color: string }>;
  }
> = {
  id: {
    title: 'Peta Benua Briarbrook',
    subtitle: '240×240 Benua Kepulauan · Klik Waystone terbuka untuk pindah cepat (M)',
    tabWaystones: 'Waystone',
    tabSectors: '6 Sektor',
    tabFerries: 'Feri & NPC',
    playerHere: 'Posisimu',
    sectorLabel: (code) => `Sektor ${code}`,
    travelBtn: 'Pindah Cepat',
    hereBtn: 'Di Sini',
    lockedBtn: 'Terkunci',
    ferryHint: 'Berlayar dengan berbicara di Dermaga Feri mana pun.',
    npcSection: 'Warga & Pedagang Aktif',
    ferrySection: 'Jalur Dermaga Feri',
    biomeLegendTitle: 'Bioma',
    secretGateHint: (r) => `Butuh resep ${r} untuk menembus kabut laut`,
    ferryModalTitle: 'Dermaga Feri Kepulauan',
    ferryModalSub: (dockName) => `Bersandar di ${dockName} · Pilih tujuan pelayaran`,
    sailNow: 'Berlayar',
    dockCurrent: 'Dermaga Ini',
    dockLocked: 'Terkunci',
    routeOpen: 'Jalur Terbuka',
    legendItems: [
      { label: 'Laut', color: '#1c5c8c' },
      { label: 'Pantai', color: '#e6cf99' },
      { label: 'Hijau', color: '#689e4f' },
      { label: 'Ungu', color: '#8d5db0' },
      { label: 'Salju', color: '#eef4fa' },
      { label: 'Sian', color: '#69d9d5' },
      { label: 'Gugur', color: '#b8532a' },
    ],
  },
  en: {
    title: 'Briarbrook Continent Map',
    subtitle: '240×240 Archipelago · Click any unlocked Waystone to fast travel (M)',
    tabWaystones: 'Waystones',
    tabSectors: '6 Sectors',
    tabFerries: 'Ferries & NPCs',
    playerHere: 'You',
    sectorLabel: (code) => `Sector ${code}`,
    travelBtn: 'Fast Travel',
    hereBtn: 'Here',
    lockedBtn: 'Locked',
    ferryHint: 'Board at any Harbor Ferry Dock in the world to sail between islands.',
    npcSection: 'Villagers & Caravan',
    ferrySection: 'Harbor Ferry Routes',
    biomeLegendTitle: 'Biomes',
    secretGateHint: (r) => `Brew ${r} to clear the sea mist`,
    ferryModalTitle: 'Archipelago Ferry Dock',
    ferryModalSub: (dockName) => `Docked at ${dockName} · Choose a destination harbor`,
    sailNow: 'Set Sail',
    dockCurrent: 'Docked Here',
    dockLocked: 'Locked',
    routeOpen: 'Open Route',
    legendItems: [
      { label: 'Ocean', color: '#1c5c8c' },
      { label: 'Sand', color: '#e6cf99' },
      { label: 'Plains', color: '#689e4f' },
      { label: 'Amethyst', color: '#8d5db0' },
      { label: 'Snow', color: '#eef4fa' },
      { label: 'Frost', color: '#69d9d5' },
      { label: 'Autumn', color: '#b8532a' },
    ],
  },
  'ja-ro': {
    title: 'Briarbrook Tairiku Chizu',
    subtitle: '240×240 Shima-zoku · Kaihou-zumi Waystone de sokkou idou (M)',
    tabWaystones: 'Waystone',
    tabSectors: '6 Eria',
    tabFerries: 'Ferry & NPC',
    playerHere: 'Genzaichi',
    sectorLabel: (code) => `Eria ${code}`,
    travelBtn: 'Idou',
    hereBtn: 'Koko',
    lockedBtn: 'Mi-kaihou',
    ferryHint: 'Minato no sanbashi kara fune de shima wo idou dekimasu.',
    npcSection: 'Juunin to Shounin',
    ferrySection: 'Ferry Kouro',
    biomeLegendTitle: 'Chikei',
    secretGateHint: (r) => `Kiri wo harasu ni wa ${r} ga hitsuyou`,
    ferryModalTitle: 'Shima no Ferry Sanbashi',
    ferryModalSub: (dockName) => `${dockName} ni teihaku-chuu · Yukisaki wo erabou`,
    sailNow: 'Shukkou',
    dockCurrent: 'Koko',
    dockLocked: 'Fuuin',
    routeOpen: 'Kouro Kaihou',
    legendItems: [
      { label: 'Umi', color: '#1c5c8c' },
      { label: 'Suna', color: '#e6cf99' },
      { label: 'Mori', color: '#689e4f' },
      { label: 'Murasaki', color: '#8d5db0' },
      { label: 'Yuki', color: '#eef4fa' },
      { label: 'Koori', color: '#69d9d5' },
      { label: 'Aki', color: '#b8532a' },
    ],
  },
};

export function WorldMapModal({
  save,
  onFastTravel,
  onClose,
}: {
  save: SaveState;
  onFastTravel: (regionId: RegionId) => void;
  onClose: () => void;
}) {
  const lang = save.language;
  const copy = MAP_COPY[lang];
  const v3 = V3_UI[lang];

  const [tab, setTab] = useState<'waystones' | 'sectors' | 'ferries'>('waystones');
  const [selectedRegion, setSelectedRegion] = useState<RegionId>(save.zone);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const playerPos = useMemo(() => {
    if (save.mapScope === 'overworld') {
      return { x: save.playerX, y: save.playerY };
    }
    return { x: save.overworldReturnX, y: save.overworldReturnY };
  }, [save.mapScope, save.overworldReturnX, save.overworldReturnY, save.playerX, save.playerY]);

  const keyNpcs = useMemo(() => {
    return WORLD_MAP.npcs
      .filter((npc) => !npc.isCitizen)
      .map((npc) => {
        const target = getNpcScheduleTarget(npc, save);
        return {
          id: npc.id,
          name: npc.name,
          role: NPC_ROLES[lang][npc.id] ?? npc.role,
          x: target.x,
          y: target.y,
          regionId: target.regionId as RegionId,
        };
      });
  }, [lang, save]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = ctx.createImageData(CONTINENT_W, CONTINENT_H);
    const data = img.data;

    const hexRgb = (hex: string): [number, number, number] => {
      const clean = hex.replace('#', '');
      const num = parseInt(clean, 16);
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    };

    const paletteCache = new Map<string, [number, number, number]>();
    for (let y = 0; y < CONTINENT_H; y++) {
      const row = WORLD_MAP.grid[y] ?? '';
      for (let x = 0; x < CONTINENT_W; x++) {
        const ch = (row[x] ?? '.') as keyof typeof BIOME_MINIMAP_COLORS;
        const hex = BIOME_MINIMAP_COLORS[ch] ?? '#689e4f';
        let rgb = paletteCache.get(hex);
        if (!rgb) {
          rgb = hexRgb(hex);
          paletteCache.set(hex, rgb);
        }
        const idx = (y * CONTINENT_W + x) * 4;
        data[idx] = rgb[0];
        data[idx + 1] = rgb[1];
        data[idx + 2] = rgb[2];
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, []);

  const selectedWaystone = WORLD_MAP.waystones.find((w) => w.regionId === selectedRegion);
  const selectedUnlocked = selectedWaystone
    ? save.unlockedWaystones.includes(selectedWaystone.regionId)
    : false;
  const selectedIsHere = save.mapScope === 'overworld' && save.zone === selectedRegion;
  const selectedSector = getSectorByRegion(selectedRegion);
  const selectedDock = CONTINENT_FERRY_DOCKS.find((d) => d.regionId === selectedRegion);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e140e]/82 p-2.5 sm:p-5"
      role="dialog"
      aria-label={copy.title}
    >
      <div className="pixel-panel w-full max-w-[960px] max-h-[92vh] flex flex-col p-3.5 sm:p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#d9c69e]">
          <div className="min-w-0">
            <h2
              className="text-xl sm:text-2xl font-bold text-[#2e2017] flex items-center gap-2 leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <Compass size={22} className="text-[#358a5e] shrink-0" />
              <span className="truncate">{copy.title}</span>
            </h2>
            <p className="text-xs text-[#654f3d] mt-0.5">{copy.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={v3.closeBtn}
            className="pixel-btn bg-[#e6d7b4] text-[#2e2017] p-2 shrink-0 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Main 2-column Split */}
        <div className="mt-3 flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 overflow-hidden">
          {/* Left: 240x240 Interactive Biome Map */}
          <div className="flex flex-col items-center justify-center min-h-0">
            <div className="relative w-full max-w-[470px] aspect-square border-3 border-[#3d2a1f] bg-[#1c5c8c] shadow-inner overflow-hidden select-none">
              <canvas
                ref={canvasRef}
                width={CONTINENT_W}
                height={CONTINENT_H}
                className="w-full h-full block pixelated"
              />

              {/* Subtle 6 Sector Labels */}
              {SECTORS_LIST.map((sec) => {
                const pt = SECTOR_LABEL_ANCHORS[sec.id];
                return (
                  <div
                    key={sec.id}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 bg-[#1e130d]/72 text-[#ffe599] text-[10px] font-bold tracking-tight whitespace-nowrap border border-[#876347]/60"
                    style={{
                      left: `${(pt.x / CONTINENT_W) * 100}%`,
                      top: `${(pt.y / CONTINENT_H) * 100}%`,
                    }}
                  >
                    {sec.code} · {SECTOR_TEXT[lang][sec.id].name}
                  </div>
                );
              })}

              {/* Waystone Markers (clickable) */}
              {WORLD_MAP.waystones.map((ws) => {
                const unlocked = save.unlockedWaystones.includes(ws.regionId);
                const isSelected = selectedRegion === ws.regionId;
                const isHere = save.mapScope === 'overworld' && save.zone === ws.regionId;
                const regionName = REGION_NAMES[lang][ws.regionId] ?? ws.regionId;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    title={`${regionName} · ${unlocked ? copy.travelBtn : copy.lockedBtn}`}
                    onClick={() => {
                      sound.click();
                      setSelectedRegion(ws.regionId);
                    }}
                    onDoubleClick={() => {
                      if (unlocked && !isHere) onFastTravel(ws.regionId);
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center border cursor-pointer transition-transform ${
                      isHere
                        ? 'bg-[#f5c049] border-[#2e1f16] text-[#2e2017] scale-115 z-20'
                        : isSelected
                        ? 'bg-[#358a5e] border-[#fffdf5] text-[#fffdf5] scale-115 z-20'
                        : unlocked
                        ? 'bg-[#256343] border-[#f5ecd7] text-[#fffdf5] hover:scale-110 z-10'
                        : 'bg-[#4f3b2c]/85 border-[#c9b796] text-[#e6d7b4] z-10'
                    }`}
                    style={{
                      left: `${(ws.x / CONTINENT_W) * 100}%`,
                      top: `${(ws.y / CONTINENT_H) * 100}%`,
                    }}
                  >
                    {unlocked ? <MapPin size={12} /> : <Lock size={10} />}
                  </button>
                );
              })}

              {/* Ferry Dock Markers */}
              {CONTINENT_FERRY_DOCKS.map((fd) => {
                const locked = Boolean(fd.requiresFlag && !save.flags[fd.requiresFlag]);
                const regionName = REGION_NAMES[lang][fd.regionId] ?? fd.regionId;
                return (
                  <button
                    key={fd.id}
                    type="button"
                    title={`${regionName} · ${copy.ferryModalTitle}`}
                    onClick={() => {
                      sound.click();
                      setSelectedRegion(fd.regionId);
                      setTab('ferries');
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center border cursor-pointer z-10 ${
                      locked
                        ? 'bg-[#5c4838] border-[#d9c69e] text-[#f5ecd7]'
                        : 'bg-[#1c5c8c] border-[#ffe599] text-[#fffdf5]'
                    }`}
                    style={{
                      left: `${(fd.x / CONTINENT_W) * 100}%`,
                      top: `${(fd.y / CONTINENT_H) * 100}%`,
                    }}
                  >
                    <Anchor size={11} />
                  </button>
                );
              })}

              {/* Key Villagers (live schedule positions) */}
              {keyNpcs.map((npc) => (
                <div
                  key={npc.id}
                  title={`${npc.name} (${npc.role})`}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#fff9ec] border border-[#2e1f16] text-[#2e2017] flex items-center justify-center z-10"
                  style={{
                    left: `${(npc.x / CONTINENT_W) * 100}%`,
                    top: `${(npc.y / CONTINENT_H) * 100}%`,
                  }}
                >
                  <UserRound size={9} />
                </div>
              ))}

              {/* Active Marco Caravan */}
              {save.merchant?.active && (
                <div
                  title={`Marco (${REGION_NAMES[lang][save.merchant.regionId]})`}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-[#e59a24] border-2 border-[#2e1f16] text-[#fffdf5] flex items-center justify-center z-20"
                  style={{
                    left: `${(save.merchant.x / CONTINENT_W) * 100}%`,
                    top: `${(save.merchant.y / CONTINENT_H) * 100}%`,
                  }}
                >
                  <Store size={11} />
                </div>
              )}

              {/* Live Player Marker */}
              <div
                title={copy.playerHere}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 bg-[#ff4f3d] border-2 border-[#fffdf5] text-[#fffdf5] flex items-center justify-center shadow z-30"
                style={{
                  left: `${(playerPos.x / CONTINENT_W) * 100}%`,
                  top: `${(playerPos.y / CONTINENT_H) * 100}%`,
                }}
              >
                <Navigation size={11} />
              </div>
            </div>

            {/* Clean Biome Color Key Strip */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[#4f3b2c]">
              {copy.legendItems.map((item) => (
                <span key={item.label} className="inline-flex items-center gap-1">
                  <span
                    className="w-2.5 h-2.5 inline-block border border-[#2e1f16]"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Right: Selected Region Inspector + Tabs */}
          <div className="flex flex-col min-h-0 border-t-2 lg:border-t-0 lg:border-l-2 border-[#d9c69e] pt-3 lg:pt-0 lg:pl-4">
            {/* Selected Region Action Header */}
            <div className="border-2 border-[#876347] bg-[#fff9ec] p-3 mb-2.5 shrink-0">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#654f3d]">
                <span>
                  {copy.sectorLabel(selectedSector.code)} · {SECTOR_TEXT[lang][selectedSector.id].name}
                </span>
                {selectedWaystone && (
                  <span className="font-mono tabular-nums">
                    {selectedWaystone.spawnX},{selectedWaystone.spawnY}
                  </span>
                )}
              </div>
              <div
                className="text-lg font-bold text-[#2e2017] mt-0.5 leading-snug"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {REGION_NAMES[lang][selectedRegion] ?? selectedRegion}
              </div>
              {selectedDock && (
                <div className="flex items-center gap-1.5 text-xs text-[#1c5c8c] font-medium mt-1">
                  <Ship size={13} />
                  <span>{copy.ferryModalTitle}</span>
                </div>
              )}
              {selectedWaystone && (
                <div className="mt-2.5">
                  <button
                    type="button"
                    disabled={!selectedUnlocked || selectedIsHere}
                    onClick={() => onFastTravel(selectedRegion)}
                    className={`pixel-btn w-full px-3 py-1.5 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                      selectedIsHere
                        ? 'bg-[#b9d9c8] text-[#1c4d32]'
                        : selectedUnlocked
                        ? 'bg-[#358a5e] text-[#fffdf5]'
                        : 'bg-[#cbbba0] text-[#594738]'
                    }`}
                  >
                    {selectedUnlocked ? <Compass size={13} /> : <Lock size={13} />}
                    <span>
                      {selectedIsHere
                        ? copy.hereBtn
                        : selectedUnlocked
                        ? copy.travelBtn
                        : copy.lockedBtn}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Segmented Filter Tabs */}
            <div className="grid grid-cols-3 gap-1.5 mb-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  sound.click();
                  setTab('waystones');
                }}
                className={`pixel-btn px-2 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
                  tab === 'waystones' ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#2e2017]'
                }`}
              >
                {copy.tabWaystones}
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.click();
                  setTab('sectors');
                }}
                className={`pixel-btn px-2 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
                  tab === 'sectors' ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#2e2017]'
                }`}
              >
                {copy.tabSectors}
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.click();
                  setTab('ferries');
                }}
                className={`pixel-btn px-2 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
                  tab === 'ferries' ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#2e2017]'
                }`}
              >
                {copy.tabFerries}
              </button>
            </div>

            {/* Scrollable Directory List */}
            <div className="overflow-y-auto pr-1 space-y-2 flex-1 min-h-0">
              {tab === 'waystones' &&
                WORLD_MAP.waystones.map((ws) => {
                  const unlocked = save.unlockedWaystones.includes(ws.regionId);
                  const isHere = save.mapScope === 'overworld' && save.zone === ws.regionId;
                  const sec = getSectorByRegion(ws.regionId);
                  const regionName = REGION_NAMES[lang][ws.regionId] ?? ws.regionId;

                  return (
                    <div
                      key={ws.id}
                      onClick={() => setSelectedRegion(ws.regionId)}
                      className={`border-2 p-2.5 flex items-center justify-between gap-2 cursor-pointer ${
                        selectedRegion === ws.regionId
                          ? 'border-[#2e1f16] bg-[#fff3d6]'
                          : unlocked
                          ? 'border-[#876347] bg-[#fff9ec]'
                          : 'border-[#c9b796] bg-[#efe5ce]/70 opacity-80'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] text-[#654f3d]">
                          {copy.sectorLabel(sec.code)}
                        </div>
                        <div className="text-sm font-bold text-[#2e2017] truncate">
                          {regionName}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!unlocked || isHere}
                        onClick={(e) => {
                          e.stopPropagation();
                          onFastTravel(ws.regionId);
                        }}
                        className={`pixel-btn shrink-0 px-2.5 py-1 text-xs font-bold whitespace-nowrap cursor-pointer ${
                          isHere
                            ? 'bg-[#b9d9c8] text-[#1c4d32]'
                            : unlocked
                            ? 'bg-[#358a5e] text-[#fffdf5]'
                            : 'bg-[#cbbba0] text-[#594738]'
                        }`}
                      >
                        {isHere ? copy.hereBtn : unlocked ? copy.travelBtn : copy.lockedBtn}
                      </button>
                    </div>
                  );
                })}

              {tab === 'sectors' &&
                SECTORS_LIST.map((sec) => {
                  const meta = SECTOR_TEXT[lang][sec.id];
                  const unlockedCount = sec.regions.filter((r) =>
                    save.unlockedWaystones.includes(r)
                  ).length;

                  return (
                    <div key={sec.id} className="border-2 border-[#876347] bg-[#fff9ec] p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#654f3d]">
                          {copy.sectorLabel(sec.code)} · {meta.biome}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-[#256343]">
                          {unlockedCount}/{sec.regions.length}
                        </span>
                      </div>
                      <div
                        className="text-base font-bold text-[#2e2017] mt-0.5"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {meta.name}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {sec.regions.map((rid) => {
                          const unlocked = save.unlockedWaystones.includes(rid);
                          return (
                            <button
                              key={rid}
                              type="button"
                              onClick={() => {
                                sound.click();
                                setSelectedRegion(rid);
                              }}
                              className={`border px-2 py-0.5 text-[11px] font-medium cursor-pointer ${
                                selectedRegion === rid
                                  ? 'border-[#2e1f16] bg-[#f5c049] text-[#2e2017]'
                                  : unlocked
                                  ? 'border-[#876347] bg-[#eef8f2] text-[#1c4d32]'
                                  : 'border-[#c9b796] bg-[#efe5ce] text-[#654f3d]'
                              }`}
                            >
                              {REGION_NAMES[lang][rid] ?? rid}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

              {tab === 'ferries' && (
                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-bold text-[#4f3b2c] mb-1.5">{copy.ferrySection}</div>
                    <p className="text-[11px] text-[#654f3d] mb-2">{copy.ferryHint}</p>
                    <div className="space-y-1.5">
                      {CONTINENT_FERRY_DOCKS.map((fd) => {
                        const locked = Boolean(fd.requiresFlag && !save.flags[fd.requiresFlag]);
                        const sec = SECTORS[fd.sectorId];
                        return (
                          <button
                            key={fd.id}
                            type="button"
                            onClick={() => {
                              sound.click();
                              setSelectedRegion(fd.regionId);
                            }}
                            className="w-full text-left border-2 border-[#876347] bg-[#fff9ec] p-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-[#fff3d6]"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#2e2017] flex items-center gap-1.5">
                                <Anchor size={12} className="text-[#1c5c8c] shrink-0" />
                                <span className="truncate">{REGION_NAMES[lang][fd.regionId]}</span>
                              </div>
                              <div className="text-[11px] text-[#654f3d]">
                                {copy.sectorLabel(sec.code)} ·{' '}
                                {locked
                                  ? copy.secretGateHint(RECIPE_TEXT[lang].sunglow_key.name)
                                  : copy.routeOpen}
                              </div>
                            </div>
                            <span className="font-mono text-[11px] tabular-nums text-[#654f3d] shrink-0">
                              {fd.x},{fd.y}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-[#4f3b2c] mb-1.5">{copy.npcSection}</div>
                    <div className="space-y-1.5">
                      {save.merchant?.active && (
                        <button
                          type="button"
                          onClick={() => {
                            sound.click();
                            setSelectedRegion(save.merchant.regionId);
                          }}
                          className="w-full text-left border-2 border-[#b87b12] bg-[#fff6dc] p-2 flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span className="text-xs font-bold text-[#2e2017] flex items-center gap-1.5">
                            <Store size={12} className="text-[#b87b12]" />
                            Marco
                          </span>
                          <span className="text-[11px] text-[#654f3d]">
                            {REGION_NAMES[lang][save.merchant.regionId]}
                          </span>
                        </button>
                      )}
                      {keyNpcs.map((npc) => (
                        <button
                          key={npc.id}
                          type="button"
                          onClick={() => {
                            sound.click();
                            setSelectedRegion(npc.regionId);
                          }}
                          className="w-full text-left border border-[#c9b796] bg-[#fff9ec] px-2.5 py-1.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-[#fff3d6]"
                        >
                          <span className="text-xs font-bold text-[#2e2017]">{npc.name}</span>
                          <span className="text-[11px] text-[#654f3d] truncate">
                            {REGION_NAMES[lang][npc.regionId] ?? npc.regionId}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FerryModal({
  save,
  currentDockId,
  onSail,
  onClose,
}: {
  save: SaveState;
  currentDockId: string | null;
  onSail: (dock: FerryDockDef) => void;
  onClose: () => void;
}) {
  const lang = save.language;
  const copy = MAP_COPY[lang];
  const v3 = V3_UI[lang];

  const currentDock =
    CONTINENT_FERRY_DOCKS.find((d) => d.id === currentDockId) ??
    CONTINENT_FERRY_DOCKS.find((d) => d.regionId === save.zone) ??
    CONTINENT_FERRY_DOCKS[0];

  const currentDockName = REGION_NAMES[lang][currentDock.regionId] ?? currentDock.regionId;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e140e]/78 p-3 sm:p-5"
      role="dialog"
      aria-label={copy.ferryModalTitle}
    >
      <div className="pixel-panel w-full max-w-[540px] flex flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#d9c69e]">
          <div>
            <h2
              className="text-2xl font-bold text-[#2e2017] flex items-center gap-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <Ship size={22} className="text-[#1c5c8c]" />
              <span>{copy.ferryModalTitle}</span>
            </h2>
            <p className="text-xs text-[#654f3d] mt-0.5">{copy.ferryModalSub(currentDockName)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={v3.closeBtn}
            className="pixel-btn bg-[#e6d7b4] text-[#2e2017] p-2 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-3 space-y-2.5">
          {CONTINENT_FERRY_DOCKS.map((dock) => {
            const isHere = dock.id === currentDock.id;
            const locked = Boolean(dock.requiresFlag && !save.flags[dock.requiresFlag]);
            const sec = SECTORS[dock.sectorId];
            const dockName = REGION_NAMES[lang][dock.regionId] ?? dock.regionId;

            return (
              <div
                key={dock.id}
                className={`border-2 p-3 flex items-center justify-between gap-3 ${
                  isHere
                    ? 'border-[#358a5e] bg-[#eef8f2]'
                    : locked
                    ? 'border-[#c9b796] bg-[#efe5ce]/75 opacity-85'
                    : 'border-[#876347] bg-[#fff9ec]'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] text-[#654f3d]">
                    {copy.sectorLabel(sec.code)} · {SECTOR_TEXT[lang][sec.id].name}
                  </div>
                  <div
                    className="text-lg font-bold text-[#2e2017] flex items-center gap-1.5"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    <Anchor size={15} className="text-[#1c5c8c] shrink-0" />
                    <span className="truncate">{dockName}</span>
                  </div>
                  <div className="text-xs text-[#544030] mt-0.5">
                    {locked
                      ? copy.secretGateHint(RECIPE_TEXT[lang].sunglow_key.name)
                      : copy.routeOpen}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isHere || locked}
                  onClick={() => onSail(dock)}
                  className={`pixel-btn shrink-0 px-4 py-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    isHere
                      ? 'bg-[#b9d9c8] text-[#1c4d32]'
                      : locked
                      ? 'bg-[#cbbba0] text-[#594738]'
                      : 'bg-[#1c5c8c] text-[#fffdf5]'
                  }`}
                >
                  {locked ? <Lock size={13} /> : <Ship size={13} />}
                  <span>{isHere ? copy.dockCurrent : locked ? copy.dockLocked : copy.sailNow}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
