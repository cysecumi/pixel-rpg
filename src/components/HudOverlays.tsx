import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Backpack,
  BookOpen,
  Compass,
  Download,
  Droplets,
  Gamepad2,
  Globe,
  Hammer,
  Hand,
  Heart,
  Map as MapIcon,
  Moon,
  Pause,
  Pickaxe,
  RotateCcw,
  RotateCw,
  Sparkles,
  Store,
  Sun,
  Sunrise,
  Sunset,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { sound } from '../game/audio';
import {
  canAffordFurniture,
  CITY_SHOPS,
  computeHouseBuffs,
  formatClock,
  FURNITURE,
  FURNITURE_LIST,
  getAffinityHearts,
  getTimePhase,
  getTotalBrewBonusSeconds,
  HERB_SELL_PRICES,
  INGREDIENT_LIST,
  isRecipeUnlocked,
  MATERIAL_LIST,
  MATERIAL_SELL_PRICES,
  MATERIALS,
  QUESTS,
  RECIPE_ORDER,
  RECIPES,
  TOOL_LIST,
} from '../game/data';
import {
  CITY_SHOP_UI,
  FURNITURE_TEXT,
  INGREDIENT_TEXT,
  IRONCRAG_UI,
  LANGUAGE_META,
  LANGUAGE_ORDER,
  MATERIAL_TEXT,
  QUEST_TEXT,
  RECIPE_TEXT,
  REGION_NAMES,
  RELIC_TEXT,
  TOOL_TEXT,
  UI_TEXT,
  V2_UI,
  V3_UI,
  V4_UI,
} from '../game/i18n';
import { getBuildingInterior } from '../game/buildingInteriors';
import type { OverworldEngine3D } from '../game/overworld3d';
import type {
  CityShopId,
  CityShopItem,
  DialogPayload,
  FurnitureId,
  IngredientId,
  Language,
  MaterialId,
  MerchantStockItem,
  RecipeId,
  RegionId,
  SaveState,
  ToastItem,
  ToolId,
} from '../game/types';
import { usePwaInstall } from '../pwa';
import { WORLD_MAP } from '../game/worldMap';
import { CoinIcon, IngredientIcon, RelicIcon, StarIcon } from './PixelIcons';

export function PwaInstallButton({
  language,
  className = '',
}: {
  language: Language;
  className?: string;
}) {
  const { canInstall, promptInstall } = usePwaInstall();
  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => {
        sound.click();
        void promptInstall();
      }}
      className={`pixel-btn bg-[#e6d7b4] text-[#2e2017] px-3 py-1.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${className}`}
    >
      <Download size={13} />
      <span>{V4_UI[language].btnInstallApp}</span>
    </button>
  );
}

export function LanguageSwitcher({
  language,
  onSelect,
  compact = false,
}: {
  language: Language;
  onSelect: (lang: Language) => void;
  compact?: boolean;
}) {
  return (
    <div
      className="flex items-center justify-center gap-1.5"
      role="group"
      aria-label={UI_TEXT[language].langLabel}
    >
      {LANGUAGE_ORDER.map((lang) => {
        const active = lang === language;
        const meta = LANGUAGE_META[lang];
        return (
          <button
            key={lang}
            type="button"
            onClick={() => onSelect(lang)}
            aria-pressed={active}
            className={`pixel-btn px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
              active ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#2e2017]'
            }`}
          >
            {compact ? meta.code : meta.label}
          </button>
        );
      })}
    </div>
  );
}

export function TopHud({
  save,
  objective,
  canBuildHere,
  buildMode,
  hasCratesInZone,
  touchControlsOn,
  onToggleTouchControls,
  onToggleBuild,
  onOpenSatchel,
  onOpenWorldMap,
  onCycleLanguage,
  onResetCrates,
  onToggleMute,
  onPause,
}: {
  save: SaveState;
  objective: string;
  canBuildHere: boolean;
  buildMode: boolean;
  hasCratesInZone: boolean;
  touchControlsOn: boolean;
  onToggleTouchControls: () => void;
  onToggleBuild: () => void;
  onOpenSatchel: () => void;
  onOpenWorldMap: () => void;
  onCycleLanguage: () => void;
  onResetCrates: () => void;
  onToggleMute: () => void;
  onPause: () => void;
}) {
  const t = UI_TEXT[save.language];
  const v2 = V2_UI[save.language];
  const v4 = V4_UI[save.language];
  const buildingDef =
    save.mapScope === 'building_int' ? getBuildingInterior(save.activeBuildingId) : null;
  const regionName = buildingDef
    ? buildingDef.title[save.language]
    : REGION_NAMES[save.language][save.zone] ?? save.zone;
  const totalStars = Object.values(save.stars).reduce<number>((sum, s) => sum + (s ?? 0), 0);
  const phase = getTimePhase(save.worldTime.hour);
  const clockStr = formatClock(save.worldTime.hour, save.worldTime.minute);
  const staminaPct = Math.max(0, Math.min(100, (save.stamina / save.maxStamina) * 100));

  const PhaseIcon =
    phase === 'morning' ? Sunrise : phase === 'day' ? Sun : phase === 'dusk' ? Sunset : Moon;

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-between gap-2 p-2 sm:p-3">
      <div className="pointer-events-auto pixel-panel-dark text-[#f5ecd7] px-3 py-1.5 sm:px-3.5 sm:py-2 max-w-[58vw] sm:max-w-[400px]">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 leading-none">
          <span
            className="text-sm sm:text-base font-bold text-[#ffd866] truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {regionName}
          </span>
          <span className="text-[#8d745f] text-xs" aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] sm:text-xs tabular-nums text-[#ffe699] whitespace-nowrap">
            <PhaseIcon size={12} />
            <span>{v2.dayPrefix} {save.worldTime.day}</span>
            <span>{clockStr}</span>
          </span>
          <span className="text-[#8d745f] text-xs" aria-hidden="true">·</span>
          <span
            className="inline-flex items-center gap-1 font-mono text-xs tabular-nums font-bold text-[#ffd866] whitespace-nowrap"
            title={CITY_SHOP_UI[save.language].currencyName}
          >
            <CoinIcon size={13} />
            {save.coins}
          </span>
          {totalStars > 0 && (
            <span className="hidden sm:inline font-mono text-xs tabular-nums text-[#ffd866] whitespace-nowrap">
              {totalStars}★
            </span>
          )}
          {save.merchant?.active && (
            <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium text-[#ffda73] whitespace-nowrap">
              <span className="text-[#8d745f]" aria-hidden="true">·</span>
              <Store size={11} />
              <span>{V3_UI[save.language].merchantActiveChip(REGION_NAMES[save.language][save.merchant.regionId])}</span>
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1">
          <div className="text-[11px] text-[#e0cfb4] truncate flex-1">{objective}</div>
          <div
            className="hidden sm:flex items-center gap-1 shrink-0"
            title={`${v2.staminaLabel}: ${Math.round(save.stamina)}/${save.maxStamina}`}
          >
            <div className="w-14 h-2 bg-[#1c120c] border border-[#5e4230]">
              <div
                className="h-full transition-[width] duration-150"
                style={{
                  width: `${staminaPct}%`,
                  backgroundColor: staminaPct > 35 ? '#4dc481' : '#e06743',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5">
        {canBuildHere && (
          <button
            type="button"
            onClick={onToggleBuild}
            className={`pixel-btn px-2.5 py-2 text-xs font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer ${
              buildMode ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e59a24] text-[#fffdf5]'
            }`}
            title={`${v2.buildBtn} (B)`}
          >
            <Hammer size={14} />
            <span className="hidden sm:inline">{v2.buildBtn}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onCycleLanguage}
          className="pixel-btn bg-[#e6d7b4] text-[#2e2017] px-2 py-2 text-xs font-mono font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer"
          title={`${t.switchLangAria}: ${LANGUAGE_META[save.language].label}`}
          aria-label={t.switchLangAria}
        >
          <Globe size={14} />
          <span>{LANGUAGE_META[save.language].code}</span>
        </button>

        <button
          type="button"
          onClick={onOpenWorldMap}
          className="pixel-btn bg-[#e6d7b4] text-[#2e2017] px-2.5 py-2 text-xs font-bold flex items-center gap-1 whitespace-nowrap cursor-pointer"
          title={v4.worldMapBtnTitle}
          aria-label={v4.worldMapBtnTitle}
        >
          <MapIcon size={15} />
          <span className="hidden md:inline font-mono">M</span>
        </button>

        <button
          type="button"
          onClick={onOpenSatchel}
          className="pixel-btn bg-[#f5ecd7] text-[#2e2017] px-2.5 py-2 sm:px-3 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          aria-label={t.openJournalAria}
        >
          <BookOpen size={15} />
          <span className="hidden sm:inline">{t.btnRecipes}</span>
        </button>

        {hasCratesInZone && (
          <button
            type="button"
            onClick={onResetCrates}
            className="pixel-btn bg-[#e6d7b4] text-[#2e2017] p-2 cursor-pointer"
            title={t.resetCratesTitle}
            aria-label={t.resetCratesAria}
          >
            <RotateCcw size={15} />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleTouchControls}
          aria-pressed={touchControlsOn}
          title={touchControlsOn ? v4.touchToggleOn : v4.touchToggleOff}
          aria-label={touchControlsOn ? v4.touchToggleOn : v4.touchToggleOff}
          className={`pixel-btn p-2 cursor-pointer ${
            touchControlsOn ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#2e2017]'
          }`}
        >
          <Gamepad2 size={15} />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          className="pixel-btn bg-[#e6d7b4] text-[#2e2017] p-2 cursor-pointer"
          aria-label={save.muted ? t.unmuteAria : t.muteAria}
        >
          {save.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        <button
          type="button"
          onClick={onPause}
          className="pixel-btn bg-[#e6d7b4] text-[#2e2017] p-2 cursor-pointer"
          aria-label={t.pauseAria}
        >
          <Pause size={15} />
        </button>
      </div>
    </header>
  );
}

export function MiniMapWidget({
  engineRef,
  language,
  zone,
  cameraYawIndex = 0,
  onRotateCamera,
  onOpenWorldMap,
}: {
  engineRef: React.RefObject<OverworldEngine3D | null>;
  language: Language;
  zone: SaveState['zone'];
  cameraYawIndex?: 0 | 1 | 2 | 3;
  onRotateCamera?: (deltaStep: number) => void;
  onOpenWorldMap?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const v4 = V4_UI[language];
  const compassLabels = ['N', 'E', 'S', 'W'];

  useEffect(() => {
    const id = window.setInterval(() => {
      if (ref.current && engineRef.current) {
        engineRef.current.renderMinimap(ref.current);
      }
    }, 180);
    return () => window.clearInterval(id);
  }, [engineRef]);

  return (
    <div className="pointer-events-auto fixed top-16 right-2 sm:right-3 z-10 hidden sm:flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onOpenWorldMap}
        title={v4.worldMapBtnTitle}
        aria-label={v4.worldMapBtnTitle}
        className="pixel-panel-dark p-1 cursor-pointer hover:brightness-110 transition"
      >
        <canvas ref={ref} width={144} height={90} className="block pixelated" />
      </button>
      <div className="flex items-center gap-1">
        {onRotateCamera && (
          <>
            <button
              type="button"
              onClick={() => onRotateCamera(-1)}
              title={v4.camLeftTitle}
              className="pixel-btn bg-[#4d3526] text-[#ffe599] px-1.5 py-0.5 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
            >
              <RotateCcw size={11} />
              <span className="font-mono">Q</span>
            </button>
            <span className="text-[10px] font-mono font-bold text-[#ffd859] bg-[#1e130d]/92 px-1.5 py-0.5 border border-[#5e4230]">
              {compassLabels[cameraYawIndex]}
            </span>
            <button
              type="button"
              onClick={() => onRotateCamera(1)}
              title={v4.camRightTitle}
              className="pixel-btn bg-[#4d3526] text-[#ffe599] px-1.5 py-0.5 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
            >
              <span className="font-mono">E</span>
              <RotateCw size={11} />
            </button>
          </>
        )}
        <span className="text-[10px] font-mono text-[#fff5d9] bg-[#1e130d]/92 px-1.5 py-0.5">
          {REGION_NAMES[language][zone] ?? zone}
        </span>
      </div>
    </div>
  );
}

export function ToolHotbar({
  save,
  onSelectTool,
  onEatBread,
}: {
  save: SaveState;
  onSelectTool: (t: ToolId) => void;
  onEatBread: () => void;
}) {
  const v2 = V2_UI[save.language];
  const toolIcon = (t: ToolId) => {
    if (t === 'axe') return <Hammer size={14} />;
    if (t === 'pickaxe') return <Pickaxe size={14} />;
    if (t === 'watering_can') return <Droplets size={14} />;
    return <Hand size={14} />;
  };

  return (
    <div className="pointer-events-auto fixed bottom-3 left-3 z-20 hidden lg:flex items-center gap-1.5 pixel-panel-dark p-1.5">
      {TOOL_LIST.map((tool, i) => {
        const active = save.activeTool === tool;
        return (
          <button
            key={tool}
            type="button"
            onClick={() => onSelectTool(tool)}
            title={`${TOOL_TEXT[save.language][tool]} (${i + 1})`}
            className={`px-2 py-1.5 border text-xs font-bold flex items-center gap-1 cursor-pointer transition ${
              active
                ? 'bg-[#e59a24] border-[#ffe599] text-[#fffdf5]'
                : 'bg-[#4d3526] border-[#26180f] text-[#e8d9be] hover:bg-[#5e4230]'
            }`}
          >
            {toolIcon(tool)}
            <span className="font-mono text-[10px] opacity-75">{i + 1}</span>
          </button>
        );
      })}
      {save.bread > 0 && (
        <button
          type="button"
          onClick={onEatBread}
          className="ml-1 px-2 py-1.5 border border-[#e5b34c] bg-[#6e4621] text-[#fff2cc] text-xs font-bold cursor-pointer hover:brightness-110"
          title={`${v2.breadLabel} · ${v2.eatBread}`}
        >
          🍞 {save.bread}
        </button>
      )}
    </div>
  );
}

export function BuildModeBar({
  save,
  selectedId,
  removeMode,
  rotation = 0,
  elevation = 0,
  onSelectFurniture,
  onRotate,
  onElevationChange,
  onToggleRemove,
  onDone,
}: {
  save: SaveState;
  selectedId: FurnitureId;
  removeMode: boolean;
  rotation?: 0 | 1 | 2 | 3;
  elevation?: number;
  onSelectFurniture: (id: FurnitureId) => void;
  onRotate?: () => void;
  onElevationChange?: (next: number) => void;
  onToggleRemove: () => void;
  onDone: () => void;
}) {
  const lang = save.language;
  const v2 = V2_UI[lang];
  const v4 = V4_UI[lang];
  const scope = save.mapScope === 'homestead_int' ? 'homestead_int' : 'homestead_ext';

  const items = FURNITURE_LIST.filter((id) => FURNITURE[id].allowedScopes.includes(scope));

  return (
    <div className="pointer-events-auto fixed bottom-3 inset-x-0 z-30 flex justify-center px-2 sm:px-4">
      <div className="pixel-panel w-full max-w-[840px] p-2.5 sm:p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div>
            <span
              className="text-base font-bold text-[#2e2017] mr-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {v2.buildModeTitle}
            </span>
            <span className="text-[11px] text-[#654f3d]">{v2.buildPlaceHint}</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {onRotate && (
              <button
                type="button"
                onClick={onRotate}
                className="pixel-btn bg-[#f0dec0] text-[#2e2017] px-2 py-1 text-xs font-bold flex items-center gap-1 cursor-pointer"
                title={v4.buildRotate}
              >
                <RotateCw size={12} />
                <span>{rotation * 90}° (R)</span>
              </button>
            )}
            {onElevationChange && (
              <div className="flex items-center border-2 border-[#5e4230] bg-[#e6d7b4] text-[#2e2017] text-xs font-bold">
                <button
                  type="button"
                  onClick={() => onElevationChange(Math.max(0, elevation - 1))}
                  title={v4.buildLevelDown}
                  className="px-1.5 py-0.5 hover:bg-[#d6c298] cursor-pointer"
                >
                  −
                </button>
                <span className="px-1.5 text-[11px] font-mono">{v4.buildLevel(elevation)}</span>
                <button
                  type="button"
                  onClick={() => onElevationChange(Math.min(3, elevation + 1))}
                  title={v4.buildLevelUp}
                  className="px-1.5 py-0.5 hover:bg-[#d6c298] cursor-pointer"
                >
                  +
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onToggleRemove}
              className={`pixel-btn px-2.5 py-1 text-xs font-bold flex items-center gap-1 cursor-pointer ${
                removeMode ? 'bg-[#c8422d] text-[#fff8f0]' : 'bg-[#e6d7b4] text-[#2e2017]'
              }`}
            >
              <Trash2 size={13} />
              <span>{v2.buildRemove}</span>
            </button>
            <button
              type="button"
              onClick={onDone}
              className="pixel-btn bg-[#358a5e] text-[#fffdf5] px-3 py-1 text-xs font-bold cursor-pointer"
            >
              {v2.buildDone}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {items.map((id) => {
            const def = FURNITURE[id];
            const txt = FURNITURE_TEXT[lang][id];
            const affordable = canAffordFurniture(save, id);
            const selected = !removeMode && selectedId === id;
            const costStr = Object.entries(def.cost)
              .map(([k, qty]) => {
                const label =
                  k in MATERIAL_TEXT[lang]
                    ? MATERIAL_TEXT[lang][k as MaterialId]
                    : INGREDIENT_TEXT[lang][k as IngredientId]?.name ?? k;
                return `${qty} ${label}`;
              })
              .join(' · ');

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectFurniture(id)}
                className={`shrink-0 border-2 px-2.5 py-1.5 text-left cursor-pointer transition ${
                  selected
                    ? 'border-[#2e1f16] bg-[#f5c049] text-[#2e2017]'
                    : affordable
                    ? 'border-[#876347] bg-[#fff9ec] text-[#2e2017]'
                    : 'border-[#c4b49a] bg-[#e8dfd0] text-[#7a6856] opacity-80'
                }`}
              >
                <div className="text-xs font-bold whitespace-nowrap">{txt.name}</div>
                <div className="text-[10px] opacity-80 whitespace-nowrap">{costStr}</div>
                <div className="text-[10px] font-medium text-[#256343] whitespace-nowrap">
                  {txt.effect}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DialogOverlay({
  payload,
  language,
  onClose,
}: {
  payload: DialogPayload;
  language: Language;
  onClose: () => void;
}) {
  const t = UI_TEXT[language];
  const [lineIdx, setLineIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const line = payload.lines[lineIdx] ?? '';
  const doneLine = charCount >= line.length;
  const isLastLine = lineIdx >= payload.lines.length - 1;
  const hearts = payload.affinity !== undefined ? getAffinityHearts(payload.affinity) : null;

  useEffect(() => {
    setLineIdx(0);
    setCharCount(0);
  }, [payload]);

  useEffect(() => {
    if (doneLine) return;
    const timer = window.setTimeout(() => {
      setCharCount((c) => {
        if (c % 3 === 0) sound.dialogBlip();
        return Math.min(line.length, c + 2);
      });
    }, 22);
    return () => window.clearTimeout(timer);
  }, [charCount, doneLine, line.length]);

  const advance = () => {
    if (!doneLine) {
      setCharCount(line.length);
      return;
    }
    if (!isLastLine) {
      setLineIdx((i) => i + 1);
      setCharCount(0);
      sound.click();
    } else if (!payload.choices || payload.choices.length === 0) {
      sound.click();
      onClose();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyF') {
        e.preventDefault();
        advance();
      } else if (e.code === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex justify-center p-3 sm:p-5 pointer-events-none">
      <div
        className="pointer-events-auto pixel-panel w-full max-w-[700px] p-4 sm:p-5 cursor-pointer"
        onClick={advance}
        role="dialog"
        aria-label={payload.speaker}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <span
              className="text-lg sm:text-xl font-bold text-[#2e2017]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {payload.speaker}
            </span>
            {payload.role && <span className="text-xs text-[#654f3d]">{payload.role}</span>}
            {hearts !== null && (
              <span className="inline-flex items-center gap-0.5 ml-1" title={`${payload.affinity}/100`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Heart
                    key={n}
                    size={12}
                    className={n <= hearts ? 'fill-[#d9483b] text-[#7d2018]' : 'text-[#b8a58c]'}
                  />
                ))}
              </span>
            )}
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[#654f3d]">
            {lineIdx + 1}/{payload.lines.length}
          </span>
        </div>

        <p className="text-sm sm:text-base leading-relaxed text-[#2e2017] min-h-[48px]">
          {line.slice(0, charCount)}
        </p>

        {doneLine && isLastLine && payload.choices && payload.choices.length > 0 ? (
          <div
            className="flex flex-wrap items-center justify-end gap-2 mt-3 pt-2 border-t border-[#d9c69e]"
            onClick={(e) => e.stopPropagation()}
          >
            {payload.choices.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  sound.click();
                  ch.onSelect();
                }}
                className={`pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  ch.tone === 'green'
                    ? 'bg-[#358a5e] text-[#fffdf5]'
                    : ch.tone === 'amber'
                    ? 'bg-[#e59a24] text-[#fffdf5]'
                    : 'bg-[#e6d7b4] text-[#2e2017]'
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex justify-end mt-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                advance();
              }}
              className="pixel-btn bg-[#e59a24] text-[#fffdf5] px-4 py-1.5 text-xs font-bold cursor-pointer"
            >
              {!doneLine ? t.dialogSkip : !isLastLine ? t.dialogNext : t.dialogClose}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function SatchelModal({
  save,
  initialTab = 'recipes',
  onBrew,
  onEatBread,
  onClose,
}: {
  save: SaveState;
  initialTab?: 'recipes' | 'satchel' | 'quests' | 'house';
  onBrew: (recipeId: RecipeId) => void;
  onEatBread: () => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'recipes' | 'satchel' | 'quests' | 'house'>(initialTab);
  const lang = save.language;
  const t = UI_TEXT[lang];
  const v2 = V2_UI[lang];
  const buffs = computeHouseBuffs(save);
  const totalBonusSec = getTotalBrewBonusSeconds(save);

  const tabClass = (active: boolean) =>
    `pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
      active ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#2e2017]'
    }`;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e140e]/78 p-3 sm:p-5">
      <div className="pixel-panel w-full max-w-[700px] max-h-[90vh] flex flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#d9c69e]">
          <h2
            className="text-2xl sm:text-3xl font-bold text-[#2e2017]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t.journalTitle}
          </h2>
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 font-mono font-bold text-sm tabular-nums text-[#2e2017]"
              title={CITY_SHOP_UI[lang].currencyName}
            >
              <CoinIcon size={16} />
              {save.coins}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeJournalAria}
              className="pixel-btn bg-[#e6d7b4] text-[#2e2017] p-2 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 my-3">
          <button type="button" onClick={() => { setTab('recipes'); sound.click(); }} className={tabClass(tab === 'recipes')}>
            {t.tabRecipes} ({save.craftedRecipes.length}/{RECIPE_ORDER.length})
          </button>
          <button type="button" onClick={() => { setTab('quests'); sound.click(); }} className={tabClass(tab === 'quests')}>
            {v2.questsTab} ({QUESTS.filter((q) => q.isComplete(save)).length}/{QUESTS.length})
          </button>
          <button type="button" onClick={() => { setTab('house'); sound.click(); }} className={tabClass(tab === 'house')}>
            {v2.houseTab}
          </button>
          <button type="button" onClick={() => { setTab('satchel'); sound.click(); }} className={tabClass(tab === 'satchel')}>
            {t.tabSatchel}
          </button>
        </div>

        <div className="overflow-y-auto pr-1 space-y-2.5">
          {tab === 'recipes' &&
            RECIPE_ORDER.map((rid) => {
              const r = RECIPES[rid];
              const rt = RECIPE_TEXT[lang][rid];
              const unlocked = isRecipeUnlocked(save, rid);
              const brewed = save.craftedRecipes.includes(rid);
              const stars = save.stars[rid] ?? 0;
              const best = save.bestScores[rid];
              const reqEntries = Object.entries(r.requiredHerbs) as Array<[IngredientId, number]>;
              const duration = r.durationSec + totalBonusSec;

              return (
                <div
                  key={rid}
                  className={`border-2 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    brewed
                      ? 'border-[#358a5e] bg-[#eef8f2]'
                      : unlocked
                      ? 'border-[#876347] bg-[#fff9ec]'
                      : 'border-[#c9b796] bg-[#efe5ce]/75'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#654f3d]">
                      <span>{rt.shortTag}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{duration}{t.m3SecUnit}</span>
                      {best !== undefined && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{t.labelBest} {best}</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className="text-lg font-bold text-[#2e2017]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {rt.name}
                      </span>
                      {brewed && (
                        <span className="inline-flex items-center gap-0.5">
                          {[1, 2, 3].map((s) => (
                            <StarIcon key={s} filled={s <= stars} size={14} />
                          ))}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#544030] mt-0.5">{rt.description}</p>
                    {reqEntries.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2.5 mt-2">
                        {reqEntries.map(([ingId, qty]) => {
                          const have = save.herbs[ingId] ?? 0;
                          const ok = have >= qty || brewed;
                          return (
                            <span
                              key={ingId}
                              className={`inline-flex items-center gap-1 text-xs font-medium ${
                                ok ? 'text-[#256343]' : 'text-[#a33a29]'
                              }`}
                            >
                              <IngredientIcon id={ingId} size={18} />
                              <span>{INGREDIENT_TEXT[lang][ingId].name}</span>
                              <span className="font-mono tabular-nums">({Math.min(have, qty)}/{qty})</span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onBrew(rid)}
                    className={`pixel-btn shrink-0 px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer ${
                      unlocked ? 'bg-[#e59a24] text-[#fffdf5]' : 'bg-[#cbbba0] text-[#594738]'
                    }`}
                  >
                    {brewed ? t.btnReplayBrew : unlocked ? t.btnBrewNow : t.btnGatherHerbs}
                  </button>
                </div>
              );
            })}

          {tab === 'quests' &&
            QUESTS.map((q) => {
              const done = q.isComplete(save);
              const qt = QUEST_TEXT[lang][q.id];
              return (
                <div
                  key={q.id}
                  className={`border-2 p-3 flex items-start justify-between gap-3 ${
                    done ? 'border-[#358a5e] bg-[#eef8f2]' : 'border-[#876347] bg-[#fff9ec]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 uppercase ${
                          q.category === 'main'
                            ? 'bg-[#e59a24] text-[#fffdf5]'
                            : 'bg-[#d9c69e] text-[#2e2017]'
                        }`}
                      >
                        {q.category}
                      </span>
                      <span
                        className="text-base font-bold text-[#2e2017]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {qt?.title ?? q.id}
                      </span>
                    </div>
                    <p className="text-xs text-[#544030] mt-1">{qt?.desc}</p>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-bold px-2 py-1 ${
                      done ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#654f3d]'
                    }`}
                  >
                    {done ? v2.completedTag : q.progressText ? q.progressText(save, lang) : v2.activeTag}
                  </span>
                </div>
              );
            })}

          {tab === 'house' && (
            <div className="space-y-4">
              <div className="border-2 border-[#876347] bg-[#fff9ec] p-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-lg font-bold text-[#2e2017]" style={{ fontFamily: 'var(--font-display)' }}>
                    {v2.houseLv(save.house.level)}
                  </div>
                  <div className="text-xs text-[#2b6d4a] font-medium">
                    {v2.houseBuffs}: +{buffs.bonusBrewSeconds}{t.m3SecUnit} timer · +{buffs.scoreBonusPct}% score · {Math.round(buffs.doubleHarvestChance * 100)}% 2× harvest
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-xs text-[#4f3b2c]">
                    {v2.breadLabel}: <strong className="font-mono">{save.bread}</strong>
                  </div>
                  {save.bread > 0 && (
                    <button
                      type="button"
                      onClick={onEatBread}
                      className="pixel-btn bg-[#e59a24] text-[#fffdf5] px-3 py-1 text-xs font-bold cursor-pointer"
                    >
                      {v2.eatBread}
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {MATERIAL_LIST.map((mid) => {
                  const mat = MATERIALS[mid];
                  return (
                    <div
                      key={mid}
                      className="border-2 border-[#c9b796] bg-[#fff9ec] px-3 py-2 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 inline-block border border-[#2e1f16]"
                          style={{ backgroundColor: mat.color }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#2e2017] truncate">
                            {MATERIAL_TEXT[lang][mid]}
                          </div>
                          <div className="inline-flex items-center gap-0.5 text-[10px] font-mono tabular-nums text-[#7a6042]">
                            <CoinIcon size={10} />
                            <span>{MATERIAL_SELL_PRICES[mid]}</span>
                          </div>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-sm text-[#2e2017]">
                        {save.materials[mid] ?? 0}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(['sunberry', 'moonleaf', 'star_blossom'] as IngredientId[]).map((sid) => (
                  <div
                    key={sid}
                    className="border-2 border-[#c9b796] bg-[#eef8f2] px-3 py-1.5 flex items-center justify-between text-xs"
                  >
                    <span className="flex items-center gap-1.5 font-medium text-[#1c4d32]">
                      <IngredientIcon id={sid} size={18} />
                      {INGREDIENT_TEXT[lang][sid].name} Seed
                    </span>
                    <span className="font-mono font-bold text-[#1c4d32]">{save.seeds[sid] ?? 0}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'satchel' && (
            <div className="space-y-4">
              <div>
                <h3
                  className="text-base font-bold text-[#2e2017] mb-2"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {t.secIngredients}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {INGREDIENT_LIST.map((ingId) => {
                    const ingText = INGREDIENT_TEXT[lang][ingId];
                    const count = save.herbs[ingId] ?? 0;
                    return (
                      <div
                        key={ingId}
                        className="flex items-center justify-between gap-2 border-2 border-[#c9b796] bg-[#fff9ec] px-3 py-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <IngredientIcon id={ingId} size={26} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-bold text-[#2e2017] truncate">{ingText.name}</span>
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-mono tabular-nums text-[#7a6042] shrink-0">
                                <CoinIcon size={10} />
                                {HERB_SELL_PRICES[ingId]}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#654f3d] truncate">{ingText.hint}</div>
                          </div>
                        </div>
                        <span className="font-mono font-bold tabular-nums text-base text-[#2e2017] shrink-0">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3
                  className="text-base font-bold text-[#2e2017] mb-2"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {t.secRelics}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(['brass_hourglass', 'whisk_charm'] as const).map((rid) => {
                    const relic = RELIC_TEXT[lang][rid];
                    const owned = save.relics.includes(rid);
                    return (
                      <div
                        key={rid}
                        className={`flex items-start gap-2.5 border-2 px-3 py-2.5 ${
                          owned
                            ? 'border-[#358a5e] bg-[#eef8f2]'
                            : 'border-[#c9b796] bg-[#efe5ce]/70 opacity-75'
                        }`}
                      >
                        <RelicIcon id={rid} size={26} />
                        <div>
                          <div className="text-sm font-bold text-[#2e2017]">
                            {owned ? relic.name : t.relicUndiscovered}
                          </div>
                          <div className="text-xs font-medium text-[#2b6d4a]">
                            {owned ? relic.effect : t.relicHidden}
                          </div>
                          <div className="text-[11px] text-[#654f3d] mt-0.5">
                            {owned
                              ? relic.description
                              : rid === 'brass_hourglass'
                              ? t.relicHintHourglass
                              : t.relicHintWhisk}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PauseModal({
  language,
  muted,
  hasCrates,
  onSelectLanguage,
  onResume,
  onResetCrates,
  onToggleMute,
  onNewGame,
}: {
  language: Language;
  muted: boolean;
  hasCrates: boolean;
  onSelectLanguage: (lang: Language) => void;
  onResume: () => void;
  onResetCrates: () => void;
  onToggleMute: () => void;
  onNewGame: () => void;
}) {
  const t = UI_TEXT[language];
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e140e]/78 p-4">
      <div className="pixel-panel w-full max-w-[380px] p-5 text-center">
        <h2
          className="text-3xl font-bold text-[#2e2017] mb-1"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {t.pauseTitle}
        </h2>
        <p className="text-xs text-[#654f3d] mb-4">{t.pauseNote}</p>

        <div className="mb-4 pb-3 border-b-2 border-[#d9c69e]">
          <div className="text-xs font-medium text-[#654f3d] mb-2">{t.langLabel}</div>
          <LanguageSwitcher language={language} onSelect={onSelectLanguage} />
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="pixel-btn bg-[#358a5e] text-[#fffdf5] py-2.5 text-sm font-bold cursor-pointer"
          >
            {t.btnResume}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="pixel-btn bg-[#e6d7b4] text-[#2e2017] py-2 text-sm font-bold cursor-pointer"
          >
            {muted ? t.btnUnmute : t.btnMute}
          </button>
          {hasCrates && (
            <button
              type="button"
              onClick={() => {
                onResetCrates();
                onResume();
              }}
              className="pixel-btn bg-[#e6d7b4] text-[#2e2017] py-2 text-sm font-bold cursor-pointer"
            >
              {t.btnResetRoomCrates}
            </button>
          )}
          <PwaInstallButton language={language} className="py-2 text-sm" />

          <div className="pt-2 border-t-2 border-[#d9c69e] mt-1">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="text-xs font-bold text-[#a33a29] hover:underline py-1 cursor-pointer"
              >
                {t.btnErasePrompt}
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#7d2018]">{t.eraseConfirmText}</p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="pixel-btn bg-[#e6d7b4] text-[#2e2017] px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    {t.btnCancel}
                  </button>
                  <button
                    type="button"
                    onClick={onNewGame}
                    className="pixel-btn bg-[#c8422d] text-[#fff8f0] px-3 py-1.5 text-xs font-bold cursor-pointer"
                  >
                    {t.btnEraseRestart}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function VictoryModal({
  save,
  onKeepExploring,
  onPlayBonus,
}: {
  save: SaveState;
  onKeepExploring: () => void;
  onPlayBonus: () => void;
}) {
  const t = UI_TEXT[save.language];
  const totalStars = Object.values(save.stars).reduce<number>((sum, s) => sum + (s ?? 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#181224]/82 p-4">
      <div className="pixel-panel w-full max-w-[440px] p-6 text-center">
        <div className="text-xs font-medium text-[#654f3d] mb-1">{t.victoryKicker}</div>
        <h2
          className="text-3xl sm:text-4xl font-bold text-[#2e2017] mb-2"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {t.victoryTitle}
        </h2>
        <p className="text-sm text-[#4f3b2c] mb-4">{t.victoryDesc}</p>

        <div className="grid grid-cols-3 gap-2 py-3 mb-5 border-y-2 border-[#d9c69e] font-mono tabular-nums">
          <div>
            <div className="text-[11px] font-sans text-[#654f3d]">{t.statStars}</div>
            <div className="text-xl font-bold text-[#b87b12]">{totalStars}/15</div>
          </div>
          <div>
            <div className="text-[11px] font-sans text-[#654f3d]">{t.statRelics}</div>
            <div className="text-xl font-bold text-[#2e2017]">{save.relics.length}/2</div>
          </div>
          <div>
            <div className="text-[11px] font-sans text-[#654f3d]">{t.statCoins}</div>
            <div className="text-xl font-bold text-[#2e2017] inline-flex items-center justify-center gap-1">
              <CoinIcon size={17} />
              <span>{save.coins}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onPlayBonus}
            className="pixel-btn bg-[#e59a24] text-[#fffdf5] px-4 py-2 text-sm font-bold cursor-pointer"
          >
            {t.btnPlayBonus}
          </button>
          <button
            type="button"
            onClick={onKeepExploring}
            className="pixel-btn bg-[#358a5e] text-[#fffdf5] px-4 py-2 text-sm font-bold cursor-pointer"
          >
            {t.btnKeepExploring}
          </button>
        </div>
      </div>
    </div>
  );
}

export function TouchControls({
  language,
  canBuildHere,
  onMove,
  onAction,
  onRotateCamera,
  onOpenSatchel,
  onToggleBuild,
  actionLabel,
}: {
  language: Language;
  canBuildHere: boolean;
  onMove: (x: number, y: number) => void;
  onAction: () => void;
  onRotateCamera: (deltaStep: number) => void;
  onOpenSatchel: () => void;
  onToggleBuild: () => void;
  actionLabel: string | null;
}) {
  const t = UI_TEXT[language];
  const v4 = V4_UI[language];
  const [isDragging, setIsDragging] = useState(false);
  const padRef = useRef<HTMLDivElement | null>(null);
  const baseRef = useRef<HTMLDivElement | null>(null);
  const knobRef = useRef<HTMLDivElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;

  const DEADZONE = 10;
  const MAX_RADIUS = 58;
  const MAX_ORIGIN_SHIFT = 34;

  const resetStick = () => {
    activePointerRef.current = null;
    if (baseRef.current) {
      baseRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
    }
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
    }
    setIsDragging(false);
    onMoveRef.current(0, 0);
  };

  useEffect(() => {
    const handleBlur = () => {
      resetStick();
    };
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('blur', handleBlur);
      activePointerRef.current = null;
      onMoveRef.current(0, 0);
    };
  }, []);

  const preventContext = (e: React.SyntheticEvent) => {
    e.preventDefault();
  };

  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== null && activePointerRef.current !== e.pointerId) return;
    e.preventDefault();
    sound.unlock();
    const padEl = padRef.current;
    if (!padEl) return;

    const rect = padEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const ox = Math.max(-MAX_ORIGIN_SHIFT, Math.min(MAX_ORIGIN_SHIFT, e.clientX - centerX));
    const oy = Math.max(-MAX_ORIGIN_SHIFT, Math.min(MAX_ORIGIN_SHIFT, e.clientY - centerY));

    activePointerRef.current = e.pointerId;
    originRef.current = { x: centerX + ox, y: centerY + oy };
    e.currentTarget.setPointerCapture?.(e.pointerId);

    if (baseRef.current) {
      baseRef.current.style.transform = `translate3d(${ox}px, ${oy}px, 0px)`;
    }
    if (knobRef.current) {
      knobRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
    }
    setIsDragging(true);
    onMoveRef.current(0, 0);
  };

  const handlePadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    e.preventDefault();

    const dx = e.clientX - originRef.current.x;
    const dy = e.clientY - originRef.current.y;
    const dist = Math.hypot(dx, dy);

    const clampedDist = Math.min(dist, MAX_RADIUS);
    const knobX = dist > 0.001 ? (dx / dist) * clampedDist : 0;
    const knobY = dist > 0.001 ? (dy / dist) * clampedDist : 0;
    if (knobRef.current) {
      knobRef.current.style.transform = `translate3d(${knobX}px, ${knobY}px, 0px)`;
    }

    if (dist <= DEADZONE) {
      onMoveRef.current(0, 0);
      return;
    }

    const mag = Math.min(1, (dist - DEADZONE) / (MAX_RADIUS - DEADZONE));
    onMoveRef.current((dx / dist) * mag, (dy / dist) * mag);
  };

  const handlePadPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerRef.current === e.pointerId || activePointerRef.current === null) {
      resetStick();
    }
  };

  return (
    <div
      onContextMenu={preventContext}
      className="pointer-events-none fixed inset-x-0 bottom-3 sm:bottom-4 z-20 flex items-end justify-between px-3 sm:px-6 select-none touch-control-lock"
    >
      {/* Unified floating circular virtual joystick (Guardian Tales–style smooth 360° drag) */}
      <div
        ref={padRef}
        role="application"
        aria-label={`${t.moveUpAria} / ${t.moveDownAria} / ${t.moveLeftAria} / ${t.moveRightAria}`}
        onContextMenu={preventContext}
        onPointerDown={handlePadPointerDown}
        onPointerMove={handlePadPointerMove}
        onPointerUp={handlePadPointerUp}
        onPointerCancel={resetStick}
        onLostPointerCapture={resetStick}
        className="pointer-events-auto relative w-[184px] h-[184px] sm:w-[204px] sm:h-[204px] flex items-center justify-center touch-control-lock cursor-grab active:cursor-grabbing"
      >
        <div
          ref={baseRef}
          style={{ transform: 'translate3d(0px, 0px, 0px)' }}
          className={`relative w-[138px] h-[138px] sm:w-[148px] sm:h-[148px] rounded-full border-[4px] border-[#3d2a1f] flex items-center justify-center pointer-events-none will-change-transform ${
            isDragging
              ? 'bg-[#f5ecd7]/82 shadow-[inset_0_3px_0_#fff9ec,inset_0_-4px_0_#d9c69e,0_6px_0_rgba(30,19,13,0.42)]'
              : 'bg-[#f5ecd7]/68 shadow-[inset_0_2px_0_#fff9ec,inset_0_-3px_0_#d9c69e,0_4px_0_rgba(30,19,13,0.34)]'
          }`}
        >
          {/* Inner subtle compass ring */}
          <div className="absolute inset-2.5 rounded-full border-2 border-dashed border-[#654f3d]/35 pointer-events-none" />

          {/* Subtle retro cardinal direction chevrons */}
          <ArrowUp
            size={15}
            className="absolute top-1.5 left-1/2 -translate-x-1/2 text-[#2e2017]/55 pointer-events-none"
          />
          <ArrowDown
            size={15}
            className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[#2e2017]/55 pointer-events-none"
          />
          <ArrowLeft
            size={15}
            className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[#2e2017]/55 pointer-events-none"
          />
          <ArrowRight
            size={15}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#2e2017]/55 pointer-events-none"
          />

          {/* Thumbstick knob (moved directly via translate3d ref — zero re-renders during drag) */}
          <div
            ref={knobRef}
            style={{ transform: 'translate3d(0px, 0px, 0px)' }}
            className={`w-[54px] h-[54px] sm:w-[58px] sm:h-[58px] rounded-full border-[3px] border-[#2e1f16] flex items-center justify-center pointer-events-none will-change-transform ${
              isDragging
                ? 'bg-[#e59a24] shadow-[inset_0_3px_0_#f5c049,inset_0_-4px_0_rgba(61,42,31,0.32),0_4px_0_#2e1f16]'
                : 'bg-[#5e4230] shadow-[inset_0_3px_0_#876347,inset_0_-4px_0_#342319,0_4px_0_#2e1f16]'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full border-2 border-[#2e1f16]/70 ${
                isDragging ? 'bg-[#f5ecd7]' : 'bg-[#e6d7b4]/85'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Right-side ergonomic thumb cluster: Q/E Camera + Tas/Bangun + Big F Action */}
      <div
        onContextMenu={preventContext}
        className="pointer-events-auto flex flex-col items-end gap-2 touch-control-lock"
      >
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onContextMenu={preventContext}
            onClick={() => onRotateCamera(-1)}
            title={v4.camLeftTitle}
            aria-label={v4.camLeftTitle}
            className="pixel-btn min-w-[46px] min-h-[44px] px-2.5 bg-[#4d3526]/95 text-[#ffe599] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer touch-control-lock"
          >
            <RotateCcw size={15} />
            <span className="font-mono">Q</span>
          </button>
          <button
            type="button"
            onContextMenu={preventContext}
            onClick={() => onRotateCamera(1)}
            title={v4.camRightTitle}
            aria-label={v4.camRightTitle}
            className="pixel-btn min-w-[46px] min-h-[44px] px-2.5 bg-[#4d3526]/95 text-[#ffe599] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer touch-control-lock"
          >
            <span className="font-mono">E</span>
            <RotateCw size={15} />
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onContextMenu={preventContext}
            onClick={onOpenSatchel}
            aria-label={v4.touchSatchel}
            className="pixel-btn min-h-[44px] px-3 bg-[#f5ecd7]/94 text-[#2e2017] font-bold text-xs flex items-center gap-1.5 cursor-pointer touch-control-lock"
          >
            <Backpack size={15} />
            <span>{v4.touchSatchel}</span>
          </button>
          <button
            type="button"
            onContextMenu={preventContext}
            onClick={onToggleBuild}
            aria-label={v4.touchBuild}
            className={`pixel-btn min-h-[44px] px-3 font-bold text-xs flex items-center gap-1.5 cursor-pointer touch-control-lock ${
              canBuildHere
                ? 'bg-[#358a5e] text-[#fffdf5]'
                : 'bg-[#e6d7b4]/80 text-[#6e5a47]'
            }`}
          >
            <Hammer size={15} />
            <span>{v4.touchBuild}</span>
          </button>
        </div>

        <button
          type="button"
          onContextMenu={preventContext}
          onClick={() => {
            sound.unlock();
            onAction();
          }}
          className={`pixel-btn min-h-[64px] sm:min-h-[72px] min-w-[132px] sm:min-w-[164px] max-w-[220px] px-4 rounded-sm font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer touch-control-lock ${
            actionLabel ? 'bg-[#e59a24] text-[#fffdf5]' : 'bg-[#f5ecd7]/88 text-[#5c4838]'
          }`}
        >
          <span className="font-mono text-xs bg-[#2e1f16]/85 px-1.5 py-0.5 text-[#ffe285] shrink-0">
            F
          </span>
          <span className="truncate">{actionLabel ?? t.touchAction}</span>
        </button>
      </div>
    </div>
  );
}

export function FastTravelModal({
  save,
  onTravel,
  onClose,
}: {
  save: SaveState;
  onTravel: (regionId: RegionId, waystoneId?: string) => void;
  onClose: () => void;
}) {
  const lang = save.language;
  const v3 = V3_UI[lang];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e140e]/78 p-3 sm:p-5">
      <div className="pixel-panel w-full max-w-[600px] max-h-[88vh] flex flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#d9c69e]">
          <div>
            <h2
              className="text-2xl font-bold text-[#2e2017] flex items-center gap-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <Compass size={22} className="text-[#358a5e]" />
              <span>{v3.fastTravelTitle}</span>
            </h2>
            <p className="text-xs text-[#654f3d] mt-0.5">{v3.fastTravelSub}</p>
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

        <div className="overflow-y-auto pr-1 mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {WORLD_MAP.waystones.map((ws) => {
            const unlocked = save.unlockedWaystones.includes(ws.regionId);
            const isHere =
              save.mapScope === 'overworld' &&
              save.zone === ws.regionId &&
              (ws.id !== 'ws_ironcrag_city' ||
                Math.hypot(save.playerX - ws.spawnX, save.playerY - ws.spawnY) < 6);
            const hasMerchant = save.merchant?.active && save.merchant.regionId === ws.regionId;
            const regionName =
              ws.id === 'ws_ironcrag_city'
                ? IRONCRAG_UI[lang].waystoneLabel
                : REGION_NAMES[lang][ws.regionId] ?? ws.regionId;

            return (
              <div
                key={ws.id}
                className={`border-2 p-3 flex flex-col justify-between gap-2 ${
                  isHere
                    ? 'border-[#358a5e] bg-[#eef8f2]'
                    : unlocked
                    ? 'border-[#876347] bg-[#fff9ec]'
                    : 'border-[#c9b796] bg-[#efe5ce]/70 opacity-75'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="text-base font-bold text-[#2e2017]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {regionName}
                    </span>
                    {hasMerchant && (
                      <span
                        className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 bg-[#f5c049] text-[#2e2017] border border-[#2e1f16]"
                        title={v3.merchantTitle}
                      >
                        <Store size={10} />
                        Marco
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#654f3d] mt-0.5 font-mono">
                    {isHere ? v3.waystoneCurrent : unlocked ? `${ws.spawnX},${ws.spawnY}` : v3.waystoneLocked}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!unlocked || isHere}
                  onClick={() => onTravel(ws.regionId, ws.id)}
                  className={`pixel-btn px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    isHere
                      ? 'bg-[#b9d9c8] text-[#1c4d32]'
                      : unlocked
                      ? 'bg-[#358a5e] text-[#fffdf5]'
                      : 'bg-[#cbbba0] text-[#594738]'
                  }`}
                >
                  {isHere ? v3.waystoneCurrent : unlocked ? v3.waystoneGo : v3.waystoneLocked}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function MerchantModal({
  save,
  onBuy,
  onClose,
}: {
  save: SaveState;
  onBuy: (item: MerchantStockItem) => void;
  onClose: () => void;
}) {
  const lang = save.language;
  const v3 = V3_UI[lang];
  const v2 = V2_UI[lang];
  const mRegion = REGION_NAMES[lang][save.merchant.regionId] ?? save.merchant.regionId;

  const getItemLabel = (item: MerchantStockItem): string => {
    if (item.kind === 'herb' && item.itemId) {
      return `${INGREDIENT_TEXT[lang][item.itemId as IngredientId]?.name ?? item.itemId} ×${item.amount}`;
    }
    if (item.kind === 'material' && item.itemId) {
      return `${MATERIAL_TEXT[lang][item.itemId as MaterialId] ?? item.itemId} ×${item.amount}`;
    }
    if (item.kind === 'seed' && item.itemId) {
      return `${INGREDIENT_TEXT[lang][item.itemId as IngredientId]?.name ?? item.itemId} ${v3.seedSuffix} ×${item.amount}`;
    }
    if (item.kind === 'bread') {
      return `${v2.breadLabel} ×${item.amount}`;
    }
    return `${item.amount}g`;
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e140e]/78 p-3 sm:p-5">
      <div className="pixel-panel w-full max-w-[620px] max-h-[88vh] flex flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#d9c69e]">
          <div>
            <h2
              className="text-2xl font-bold text-[#2e2017] flex items-center gap-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <Store size={22} className="text-[#b06e1e]" />
              <span>{v3.merchantTitle}</span>
            </h2>
            <p className="text-xs text-[#654f3d] mt-0.5">{v3.merchantSub(mRegion)}</p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 font-mono font-bold text-sm tabular-nums px-2.5 py-1 bg-[#2e1f16] text-[#ffd866]"
              title={CITY_SHOP_UI[lang].currencyName}
            >
              <CoinIcon size={15} />
              <span>{save.coins}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={v3.merchantClose}
              className="pixel-btn bg-[#e6d7b4] text-[#2e2017] p-2 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto pr-1 mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {save.merchant.stock.map((item) => {
            const soldOut = item.stock <= 0;
            const canAfford = save.coins >= item.price;
            const label = getItemLabel(item);

            return (
              <div
                key={item.id}
                className={`border-2 p-3 flex flex-col justify-between gap-2.5 ${
                  soldOut
                    ? 'border-[#c9b796] bg-[#efe5ce]/65 opacity-70'
                    : item.rare
                    ? 'border-[#b87b12] bg-[#fff6dc]'
                    : 'border-[#876347] bg-[#fff9ec]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {(item.kind === 'herb' || item.kind === 'seed') && item.itemId ? (
                      <IngredientIcon id={item.itemId as IngredientId} size={26} />
                    ) : item.kind === 'material' && item.itemId ? (
                      <span
                        className="w-6 h-6 shrink-0 border-2 border-[#2e1f16] inline-block"
                        style={{ backgroundColor: MATERIALS[item.itemId as MaterialId]?.color ?? '#999' }}
                      />
                    ) : (
                      <span className="text-xl leading-none">🍞</span>
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#2e2017] leading-tight">{label}</div>
                      <div className="text-[11px] text-[#654f3d] font-mono">
                        {soldOut ? v3.merchantSoldOut : v3.merchantStockLeft(item.stock)}
                      </div>
                    </div>
                  </div>
                  {item.rare && (
                    <span className="inline-flex items-center gap-0.5 shrink-0 text-[10px] font-bold px-1.5 py-0.5 bg-[#e59a24] text-[#fffdf5]">
                      <Sparkles size={10} />
                      {v3.merchantRareTag}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={soldOut || !canAfford}
                  onClick={() => onBuy(item)}
                  className={`pixel-btn px-3 py-1.5 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer ${
                    soldOut || !canAfford
                      ? 'bg-[#cbbba0] text-[#594738]'
                      : 'bg-[#358a5e] text-[#fffdf5]'
                  }`}
                >
                  {soldOut ? (
                    v3.merchantSoldOut
                  ) : (
                    <>
                      <span>{CITY_SHOP_UI[lang].btnBuy}</span>
                      <CoinIcon size={12} />
                      <span className="font-mono tabular-nums">{item.price}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function CityShopModal({
  save,
  shopId,
  onBuy,
  onSell,
  onClose,
}: {
  save: SaveState;
  shopId: CityShopId;
  onBuy: (shopId: CityShopId, item: CityShopItem) => void;
  onSell: (kind: 'herb' | 'material', itemId: IngredientId | MaterialId, qty: number) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'buy' | 'sell'>('buy');
  const lang = save.language;
  const shop = CITY_SHOPS[shopId];
  const shopText = CITY_SHOP_UI[lang];
  const meta = shopText.shops[shopId];
  const v2 = V2_UI[lang];
  const v3 = V3_UI[lang];
  const stockMap = save.cityShopStocks?.[shopId] ?? {};

  useEffect(() => {
    setTab('buy');
  }, [shopId]);

  const getItemLabel = (item: CityShopItem): string => {
    if (item.kind === 'herb' && item.itemId) {
      return `${INGREDIENT_TEXT[lang][item.itemId as IngredientId]?.name ?? item.itemId} ×${item.amount}`;
    }
    if (item.kind === 'material' && item.itemId) {
      return `${MATERIAL_TEXT[lang][item.itemId as MaterialId] ?? item.itemId} ×${item.amount}`;
    }
    if (item.kind === 'seed' && item.itemId) {
      return `${INGREDIENT_TEXT[lang][item.itemId as IngredientId]?.name ?? item.itemId} ${v3.seedSuffix} ×${item.amount}`;
    }
    return `${v2.breadLabel} ×${item.amount}`;
  };

  const sellEntries: Array<{
    key: string;
    kind: 'herb' | 'material';
    itemId: IngredientId | MaterialId;
    name: string;
    owned: number;
    unitPrice: number;
  }> = [];

  for (const hid of shop.acceptsHerbs) {
    const owned = save.herbs[hid] ?? 0;
    if (owned > 0) {
      sellEntries.push({
        key: `herb_${hid}`,
        kind: 'herb',
        itemId: hid,
        name: INGREDIENT_TEXT[lang][hid].name,
        owned,
        unitPrice: HERB_SELL_PRICES[hid],
      });
    }
  }
  for (const mid of shop.acceptsMaterials) {
    const owned = save.materials[mid] ?? 0;
    if (owned > 0) {
      sellEntries.push({
        key: `mat_${mid}`,
        kind: 'material',
        itemId: mid,
        name: MATERIAL_TEXT[lang][mid],
        owned,
        unitPrice: MATERIAL_SELL_PRICES[mid],
      });
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e140e]/78 p-3 sm:p-5">
      <div className="pixel-panel w-full max-w-[640px] max-h-[88vh] flex flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#d9c69e]">
          <div className="min-w-0">
            <h2
              className="text-2xl font-bold text-[#2e2017] flex items-center gap-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <Store size={22} style={{ color: shop.accentColor }} />
              <span className="truncate">{meta.name}</span>
            </h2>
            <p className="text-xs text-[#654f3d] mt-0.5">
              {meta.keeper} · {meta.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className="inline-flex items-center gap-1.5 font-mono font-bold text-sm tabular-nums px-2.5 py-1 bg-[#2e1f16] text-[#ffd866]"
              title={shopText.currencyName}
            >
              <CoinIcon size={15} />
              <span>{save.coins}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={v3.closeBtn}
              className="pixel-btn bg-[#e6d7b4] text-[#2e2017] p-2 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 my-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setTab('buy');
                sound.click();
              }}
              className={`pixel-btn px-4 py-1.5 text-xs font-bold cursor-pointer ${
                tab === 'buy' ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#2e2017]'
              }`}
            >
              {shopText.tabBuy}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('sell');
                sound.click();
              }}
              className={`pixel-btn px-4 py-1.5 text-xs font-bold cursor-pointer ${
                tab === 'sell' ? 'bg-[#b87b12] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#2e2017]'
              }`}
            >
              {shopText.tabSell} {sellEntries.length > 0 ? `(${sellEntries.length})` : ''}
            </button>
          </div>
          {tab === 'buy' && (
            <span className="text-[11px] text-[#654f3d] hidden sm:inline">
              {shopText.dailyResetHint}
            </span>
          )}
        </div>

        <div className="overflow-y-auto pr-1 flex-1">
          {tab === 'buy' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {shop.buyItems.map((item) => {
                const remaining = stockMap[item.id] ?? item.dailyStock;
                const soldOut = remaining <= 0;
                const canAfford = save.coins >= item.price;

                return (
                  <div
                    key={item.id}
                    className={`border-2 p-3 flex flex-col justify-between gap-2.5 ${
                      soldOut
                        ? 'border-[#c9b796] bg-[#efe5ce]/65 opacity-70'
                        : 'border-[#876347] bg-[#fff9ec]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {(item.kind === 'herb' || item.kind === 'seed') && item.itemId ? (
                        <IngredientIcon id={item.itemId as IngredientId} size={26} />
                      ) : item.kind === 'material' && item.itemId ? (
                        <span
                          className="w-6 h-6 shrink-0 border-2 border-[#2e1f16] inline-block"
                          style={{
                            backgroundColor: MATERIALS[item.itemId as MaterialId]?.color ?? '#999',
                          }}
                        />
                      ) : (
                        <span className="text-xl leading-none" aria-hidden="true">🍞</span>
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#2e2017] leading-tight">
                          {getItemLabel(item)}
                        </div>
                        <div className="text-[11px] text-[#654f3d] font-mono tabular-nums">
                          {soldOut ? shopText.soldOut : shopText.stockLabel(remaining)}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={soldOut || !canAfford}
                      onClick={() => onBuy(shopId, item)}
                      className={`pixel-btn px-3 py-1.5 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer ${
                        soldOut || !canAfford
                          ? 'bg-[#cbbba0] text-[#594738]'
                          : 'bg-[#358a5e] text-[#fffdf5]'
                      }`}
                    >
                      {soldOut ? (
                        shopText.soldOut
                      ) : (
                        <>
                          <span>{shopText.btnBuy}</span>
                          <CoinIcon size={12} />
                          <span className="font-mono tabular-nums">{item.price}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : sellEntries.length === 0 ? (
            <div className="border-2 border-dashed border-[#c9b796] bg-[#fff9ec]/70 p-6 text-center text-sm text-[#654f3d]">
              {shopText.emptySell}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {sellEntries.map((entry) => (
                <div
                  key={entry.key}
                  className="border-2 border-[#876347] bg-[#fff9ec] p-3 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {entry.kind === 'herb' ? (
                        <IngredientIcon id={entry.itemId as IngredientId} size={26} />
                      ) : (
                        <span
                          className="w-6 h-6 shrink-0 border-2 border-[#2e1f16] inline-block"
                          style={{
                            backgroundColor: MATERIALS[entry.itemId as MaterialId]?.color ?? '#999',
                          }}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#2e2017] truncate">
                          {entry.name}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-[#654f3d] font-mono tabular-nums">
                          <span>{shopText.ownedLabel(entry.owned)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-[#8a5d10] font-bold">
                            <CoinIcon size={11} />
                            {entry.unitPrice}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSell(entry.kind, entry.itemId, 1)}
                      className="pixel-btn bg-[#e59a24] text-[#fffdf5] px-2 py-1.5 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <span>{shopText.btnSellOne}</span>
                      <CoinIcon size={11} />
                      <span className="font-mono tabular-nums">{entry.unitPrice}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSell(entry.kind, entry.itemId, entry.owned)}
                      disabled={entry.owned <= 1}
                      className={`pixel-btn px-2 py-1.5 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer ${
                        entry.owned <= 1
                          ? 'bg-[#cbbba0] text-[#594738]'
                          : 'bg-[#358a5e] text-[#fffdf5]'
                      }`}
                    >
                      <span>{shopText.btnSellAll}</span>
                      <CoinIcon size={11} />
                      <span className="font-mono tabular-nums">{entry.unitPrice * entry.owned}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ToastStack({ toasts }: { toasts: ToastItem[] }) {
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-1.5 w-full max-w-[92vw]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-3.5 py-1.5 border-2 border-[#2e1f16] text-xs sm:text-sm font-bold shadow-md ${
            t.tone === 'success'
              ? 'bg-[#dff5e8] text-[#1c4d32]'
              : t.tone === 'warn'
              ? 'bg-[#fde9d4] text-[#7a3118]'
              : 'bg-[#f5ecd7] text-[#2e2017]'
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}
