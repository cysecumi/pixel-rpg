import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Droplets,
  Globe,
  Hammer,
  Hand,
  Heart,
  Moon,
  Pause,
  Pickaxe,
  RotateCcw,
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
  computeHouseBuffs,
  formatClock,
  FURNITURE,
  FURNITURE_LIST,
  getAffinityHearts,
  getTimePhase,
  getTotalBrewBonusSeconds,
  INGREDIENT_LIST,
  isRecipeUnlocked,
  MATERIAL_LIST,
  MATERIALS,
  QUESTS,
  RECIPE_ORDER,
  RECIPES,
  TOOL_LIST,
} from '../game/data';
import {
  FURNITURE_TEXT,
  INGREDIENT_TEXT,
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
} from '../game/i18n';
import type { OverworldEngine } from '../game/overworld';
import type {
  DialogPayload,
  FurnitureId,
  IngredientId,
  Language,
  MaterialId,
  RecipeId,
  SaveState,
  ToastItem,
  ToolId,
} from '../game/types';
import { IngredientIcon, RelicIcon, StarIcon } from './PixelIcons';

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
  onToggleBuild,
  onOpenSatchel,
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
  onToggleBuild: () => void;
  onOpenSatchel: () => void;
  onCycleLanguage: () => void;
  onResetCrates: () => void;
  onToggleMute: () => void;
  onPause: () => void;
}) {
  const t = UI_TEXT[save.language];
  const v2 = V2_UI[save.language];
  const regionName = REGION_NAMES[save.language][save.zone] ?? save.zone;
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
          <span className="font-mono text-xs tabular-nums text-[#f5ecd7] whitespace-nowrap">
            {save.coins}g
          </span>
          {totalStars > 0 && (
            <span className="hidden sm:inline font-mono text-xs tabular-nums text-[#ffd866] whitespace-nowrap">
              {totalStars}★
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
}: {
  engineRef: React.RefObject<OverworldEngine | null>;
  language: Language;
  zone: SaveState['zone'];
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (ref.current && engineRef.current) {
        engineRef.current.renderMinimap(ref.current);
      }
    }, 180);
    return () => window.clearInterval(id);
  }, [engineRef]);

  return (
    <div className="pointer-events-none fixed top-16 right-2 sm:right-3 z-10 hidden sm:flex flex-col items-end">
      <div className="pixel-panel-dark p-1">
        <canvas ref={ref} width={112} height={78} className="block pixelated" />
      </div>
      <span className="text-[10px] font-mono text-[#fff5d9] bg-[#1e130d]/80 px-1.5 py-0.5 mt-0.5">
        {REGION_NAMES[language][zone] ?? zone}
      </span>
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
  onSelectFurniture,
  onToggleRemove,
  onDone,
}: {
  save: SaveState;
  selectedId: FurnitureId;
  removeMode: boolean;
  onSelectFurniture: (id: FurnitureId) => void;
  onToggleRemove: () => void;
  onDone: () => void;
}) {
  const lang = save.language;
  const v2 = V2_UI[lang];
  const scope = save.mapScope === 'homestead_int' ? 'homestead_int' : 'homestead_ext';

  const items = FURNITURE_LIST.filter((id) => FURNITURE[id].allowedScopes.includes(scope));

  return (
    <div className="pointer-events-auto fixed bottom-3 inset-x-0 z-30 flex justify-center px-2 sm:px-4">
      <div className="pixel-panel w-full max-w-[780px] p-2.5 sm:p-3">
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
          <div className="flex items-center gap-1.5">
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
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e140e]/65 p-3 sm:p-5 backdrop-blur-[2px]">
      <div className="pixel-panel w-full max-w-[700px] max-h-[90vh] flex flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#d9c69e]">
          <h2
            className="text-2xl sm:text-3xl font-bold text-[#2e2017]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {t.journalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeJournalAria}
            className="pixel-btn bg-[#e6d7b4] text-[#2e2017] p-2 cursor-pointer"
          >
            <X size={18} />
          </button>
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
                        <span className="text-xs font-bold text-[#2e2017]">
                          {MATERIAL_TEXT[lang][mid]}
                        </span>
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
                            <div className="text-sm font-bold text-[#2e2017]">{ingText.name}</div>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e140e]/65 p-4 backdrop-blur-[2px]">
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#181224]/72 p-4 backdrop-blur-[2px]">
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
            <div className="text-xl font-bold text-[#2e2017]">{save.coins}g</div>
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
  onMove,
  onAction,
  actionLabel,
}: {
  language: Language;
  onMove: (x: number, y: number) => void;
  onAction: () => void;
  actionLabel: string | null;
}) {
  const t = UI_TEXT[language];
  const hold = (x: number, y: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      sound.unlock();
      onMove(x, y);
    },
    onPointerUp: () => onMove(0, 0),
    onPointerLeave: () => onMove(0, 0),
    onPointerCancel: () => onMove(0, 0),
  });

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex items-end justify-between px-3 sm:px-5 lg:hidden">
      <div className="pointer-events-auto grid grid-cols-3 grid-rows-3 gap-1 w-[132px] h-[132px]">
        <div />
        <button
          type="button"
          aria-label={t.moveUpAria}
          className="pixel-btn bg-[#f5ecd7]/88 text-[#2e2017] flex items-center justify-center rounded-sm touch-none"
          {...hold(0, -1)}
        >
          <ArrowUp size={20} />
        </button>
        <div />
        <button
          type="button"
          aria-label={t.moveLeftAria}
          className="pixel-btn bg-[#f5ecd7]/88 text-[#2e2017] flex items-center justify-center rounded-sm touch-none"
          {...hold(-1, 0)}
        >
          <ArrowLeft size={20} />
        </button>
        <div />
        <button
          type="button"
          aria-label={t.moveRightAria}
          className="pixel-btn bg-[#f5ecd7]/88 text-[#2e2017] flex items-center justify-center rounded-sm touch-none"
          {...hold(1, 0)}
        >
          <ArrowRight size={20} />
        </button>
        <div />
        <button
          type="button"
          aria-label={t.moveDownAria}
          className="pixel-btn bg-[#f5ecd7]/88 text-[#2e2017] flex items-center justify-center rounded-sm touch-none"
          {...hold(0, 1)}
        >
          <ArrowDown size={20} />
        </button>
        <div />
      </div>

      <button
        type="button"
        onClick={onAction}
        className={`pointer-events-auto pixel-btn h-16 min-w-[84px] px-4 rounded-sm font-bold text-sm cursor-pointer ${
          actionLabel ? 'bg-[#e59a24] text-[#fffdf5]' : 'bg-[#f5ecd7]/75 text-[#5c4838]'
        }`}
      >
        {actionLabel ? t.touchAct : t.touchAction}
      </button>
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
