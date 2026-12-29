import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Globe,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { sound } from '../game/audio';
import {
  INGREDIENT_LIST,
  isRecipeUnlocked,
  RECIPE_ORDER,
  RECIPES,
  ZONES,
} from '../game/data';
import {
  INGREDIENT_TEXT,
  LANGUAGE_META,
  LANGUAGE_ORDER,
  RECIPE_TEXT,
  RELIC_TEXT,
  UI_TEXT,
} from '../game/i18n';
import type {
  DialogPayload,
  IngredientId,
  Language,
  RecipeId,
  SaveState,
  ToastItem,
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
              active
                ? 'bg-[#358a5e] text-[#fffdf5]'
                : 'bg-[#e6d7b4] text-[#2e2017]'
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
  hasCratesInZone,
  onOpenSatchel,
  onCycleLanguage,
  onResetCrates,
  onToggleMute,
  onPause,
}: {
  save: SaveState;
  objective: string;
  hasCratesInZone: boolean;
  onOpenSatchel: () => void;
  onCycleLanguage: () => void;
  onResetCrates: () => void;
  onToggleMute: () => void;
  onPause: () => void;
}) {
  const t = UI_TEXT[save.language];
  const zone = ZONES[save.zone];
  const totalStars = Object.values(save.stars).reduce<number>((sum, s) => sum + (s ?? 0), 0);

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-between gap-2 p-2.5 sm:p-3.5">
      <div className="pointer-events-auto pixel-panel-dark text-[#f5ecd7] px-3 py-1.5 sm:px-3.5 sm:py-2 max-w-[54vw] sm:max-w-[380px]">
        <div className="flex items-center gap-2 leading-none">
          <span
            className="text-sm sm:text-base font-bold text-[#ffd866] truncate"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {zone.name}
          </span>
          <span className="text-[#8d745f] text-xs" aria-hidden="true">·</span>
          <span className="font-mono text-xs tabular-nums text-[#f5ecd7] whitespace-nowrap">
            {save.coins}g
          </span>
          {totalStars > 0 && (
            <>
              <span className="hidden sm:inline text-[#8d745f] text-xs" aria-hidden="true">·</span>
              <span className="hidden sm:inline font-mono text-xs tabular-nums text-[#ffd866] whitespace-nowrap">
                {totalStars}★
              </span>
            </>
          )}
        </div>
        <div className="text-[11px] sm:text-xs text-[#e0cfb4] truncate mt-0.5">
          {objective}
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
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
    }, 24);
    return () => window.clearTimeout(timer);
  }, [charCount, doneLine, line.length]);

  const advance = () => {
    if (!doneLine) {
      setCharCount(line.length);
      return;
    }
    if (lineIdx < payload.lines.length - 1) {
      setLineIdx((i) => i + 1);
      setCharCount(0);
      sound.click();
    } else {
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
        className="pointer-events-auto pixel-panel w-full max-w-[680px] p-4 sm:p-5 cursor-pointer"
        onClick={advance}
        role="dialog"
        aria-label={payload.speaker}
      >
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <div className="flex items-baseline gap-2">
            <span
              className="text-lg sm:text-xl font-bold text-[#2e2017]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {payload.speaker}
            </span>
            {payload.role && (
              <span className="text-xs text-[#654f3d]">{payload.role}</span>
            )}
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[#654f3d]">
            {lineIdx + 1}/{payload.lines.length}
          </span>
        </div>
        <p className="text-sm sm:text-base leading-relaxed text-[#2e2017] min-h-[48px]">
          {line.slice(0, charCount)}
        </p>
        <div className="flex justify-end mt-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              advance();
            }}
            className="pixel-btn bg-[#e59a24] text-[#fffdf5] px-4 py-1.5 text-xs font-bold cursor-pointer"
          >
            {!doneLine ? t.dialogSkip : lineIdx < payload.lines.length - 1 ? t.dialogNext : t.dialogClose}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SatchelModal({
  save,
  onBrew,
  onClose,
}: {
  save: SaveState;
  onBrew: (recipeId: RecipeId) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'recipes' | 'satchel'>('recipes');
  const lang = save.language;
  const t = UI_TEXT[lang];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e140e]/65 p-3 sm:p-5 backdrop-blur-[2px]">
      <div className="pixel-panel w-full max-w-[660px] max-h-[90vh] flex flex-col p-4 sm:p-5">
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

        <div className="flex items-center gap-2 my-3">
          <button
            type="button"
            onClick={() => {
              setTab('recipes');
              sound.click();
            }}
            className={`pixel-btn px-4 py-1.5 text-xs sm:text-sm font-bold cursor-pointer ${
              tab === 'recipes' ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#2e2017]'
            }`}
          >
            {t.tabRecipes} ({save.craftedRecipes.length}/{RECIPE_ORDER.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('satchel');
              sound.click();
            }}
            className={`pixel-btn px-4 py-1.5 text-xs sm:text-sm font-bold cursor-pointer ${
              tab === 'satchel' ? 'bg-[#358a5e] text-[#fffdf5]' : 'bg-[#e6d7b4] text-[#2e2017]'
            }`}
          >
            {t.tabSatchel}
          </button>
        </div>

        <div className="overflow-y-auto pr-1 space-y-2.5">
          {tab === 'recipes' ? (
            RECIPE_ORDER.map((rid) => {
              const r = RECIPES[rid];
              const rt = RECIPE_TEXT[lang][rid];
              const unlocked = isRecipeUnlocked(save, rid);
              const brewed = save.craftedRecipes.includes(rid);
              const stars = save.stars[rid] ?? 0;
              const best = save.bestScores[rid];
              const reqEntries = Object.entries(r.requiredHerbs) as Array<[IngredientId, number]>;
              const duration = r.durationSec + (save.relics.includes('brass_hourglass') ? 8 : 0);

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
                          <span className="font-mono tabular-nums">
                            {t.labelBest} {best}
                          </span>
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
                              <span className="font-mono tabular-nums">
                                ({Math.min(have, qty)}/{qty})
                              </span>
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
                      unlocked
                        ? 'bg-[#e59a24] text-[#fffdf5]'
                        : 'bg-[#cbbba0] text-[#594738]'
                    }`}
                  >
                    {brewed ? t.btnReplayBrew : unlocked ? t.btnBrewNow : t.btnGatherHerbs}
                  </button>
                </div>
              );
            })
          ) : (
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
                            <div className="text-[11px] text-[#654f3d] truncate">
                              {ingText.hint}
                            </div>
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
