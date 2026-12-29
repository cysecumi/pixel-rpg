import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DialogOverlay,
  LanguageSwitcher,
  PauseModal,
  SatchelModal,
  TopHud,
  ToastStack,
  TouchControls,
  VictoryModal,
} from './components/HudOverlays';
import { Match3Overlay } from './components/Match3Overlay';
import { sound } from './game/audio';
import {
  createInitialSave,
  hasIngredientsForRecipe,
  isRecipeUnlocked,
  RECIPES,
  ZONES,
} from './game/data';
import {
  GATE_HINTS,
  getLocalizedNpcDialog,
  getLocalizedObjective,
  INGREDIENT_TEXT,
  LANGUAGE_META,
  LANGUAGE_ORDER,
  NPC_ROLES,
  RECIPE_TEXT,
  SIGN_TEXTS,
  UI_TEXT,
  ZONE_SUBTITLES,
} from './game/i18n';
import { OverworldEngine, type InteractPrompt } from './game/overworld';
import { clearSave, hasSavedGame, loadSave, writeSave } from './game/storage';
import type {
  DialogPayload,
  GameScreen,
  IngredientId,
  Language,
  Match3Result,
  RecipeId,
  SaveState,
  ToastItem,
} from './game/types';

export default function App() {
  const [hasSave, setHasSave] = useState<boolean>(() => hasSavedGame());
  const [save, setSave] = useState<SaveState>(() => loadSave() ?? createInitialSave());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [prompt, setPrompt] = useState<InteractPrompt | null>(null);
  const [dialog, setDialog] = useState<DialogPayload | null>(null);
  const [activeRecipeId, setActiveRecipeId] = useState<RecipeId | null>(null);
  const [returnToMatch3OnResume, setReturnToMatch3OnResume] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [zoneBanner, setZoneBanner] = useState<{ name: string; subtitle: string } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<OverworldEngine | null>(null);
  const saveRef = useRef(save);
  const screenRef = useRef(screen);
  const promptRef = useRef(prompt);
  const toastSeqRef = useRef(1);
  const bannerTimerRef = useRef<number | null>(null);

  saveRef.current = save;
  screenRef.current = screen;
  promptRef.current = prompt;

  const lang = save.language;
  const t = UI_TEXT[lang];

  useEffect(() => {
    sound.setMuted(save.muted);
  }, [save.muted]);

  const addToast = useCallback((text: string, tone: 'info' | 'success' | 'warn' = 'info') => {
    const id = toastSeqRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2600);
  }, []);

  const showZoneBanner = useCallback((name: string, subtitle: string) => {
    setZoneBanner({ name, subtitle });
    if (bannerTimerRef.current !== null) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => setZoneBanner(null), 2100);
  }, []);

  const persistSave = useCallback((next: SaveState) => {
    setSave(next);
    saveRef.current = next;
    writeSave(next);
    setHasSave(true);
  }, []);

  const handleSelectLanguage = useCallback(
    (nextLang: Language, notify = false) => {
      sound.unlock();
      sound.click();
      if (nextLang === saveRef.current.language) return;
      persistSave({ ...saveRef.current, language: nextLang });
      if (notify) {
        addToast(LANGUAGE_META[nextLang].switchedToast, 'info');
      }
    },
    [addToast, persistSave]
  );

  const handleCycleLanguage = useCallback(() => {
    const idx = LANGUAGE_ORDER.indexOf(saveRef.current.language);
    const nextLang = LANGUAGE_ORDER[(idx + 1) % LANGUAGE_ORDER.length];
    handleSelectLanguage(nextLang, true);
  }, [handleSelectLanguage]);

  // Boot the live Overworld Canvas engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new OverworldEngine(canvas, saveRef.current, {
      onStateChange: (next) => {
        persistSave(next);
      },
      onPromptChange: (nextPrompt) => {
        setPrompt(nextPrompt);
      },
      onToast: addToast,
      onZoneBanner: showZoneBanner,
    });
    engineRef.current = engine;
    engine.start();
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [addToast, persistSave, showZoneBanner]);

  // Sync interactive flag and latest save into engine
  useEffect(() => {
    engineRef.current?.setInteractive(screen === 'PLAYING');
  }, [screen]);

  useEffect(() => {
    engineRef.current?.setSave(save);
  }, [save]);

  const launchRecipe = useCallback((recipeId: RecipeId) => {
    sound.click();
    setActiveRecipeId(recipeId);
    setScreen('MATCH3');
  }, []);

  const openDialog = useCallback((payload: DialogPayload) => {
    sound.click();
    setDialog(payload);
    setScreen('DIALOG');
  }, []);

  const handleInteract = useCallback(() => {
    sound.unlock();
    if (screenRef.current !== 'PLAYING') return;
    const current = promptRef.current;
    if (!current) return;
    const curSave = saveRef.current;
    const curLang = curSave.language;
    const curT = UI_TEXT[curLang];

    if (current.kind === 'npc' && current.npc) {
      const content = getLocalizedNpcDialog(current.npc, curSave, curLang);
      openDialog({
        speaker: current.npc.name,
        role: NPC_ROLES[curLang][current.npc.id] ?? current.npc.role,
        ...content,
      });
      return;
    }

    if (current.kind === 'gate') {
      const hint =
        (current.gateId ? GATE_HINTS[curLang][current.gateId] : undefined) ??
        current.lockedHint;
      if (hint) {
        openDialog({
          speaker: curT.speakerLockedGate,
          lines: [hint],
        });
      }
      return;
    }

    if (current.kind === 'station' && current.station) {
      const st = current.station;
      if (st.kind === 'signpost') {
        const lines = SIGN_TEXTS[curLang][st.id] ?? st.signText ?? [];
        openDialog({ speaker: curT.speakerSignpost, lines });
        return;
      }

      if (st.kind === 'cauldron' && st.recipeId === 'hearthfire_salve') {
        if (!curSave.craftedRecipes.includes('hearthfire_salve')) {
          if (hasIngredientsForRecipe(curSave, 'hearthfire_salve')) {
            launchRecipe('hearthfire_salve');
          } else {
            const need = getMissingNames(curSave, 'hearthfire_salve', curLang);
            openDialog({
              speaker: curT.speakerCauldron,
              lines: [curT.cauldronNeed(need), curT.cauldronHintSq],
            });
          }
          return;
        }
        sound.click();
        setScreen('SATCHEL');
        return;
      }

      if (st.recipeId) {
        const unlocked = isRecipeUnlocked(curSave, st.recipeId);
        if (unlocked) {
          launchRecipe(st.recipeId);
        } else {
          const need = getMissingNames(curSave, st.recipeId, curLang);
          const rt = RECIPE_TEXT[curLang][st.recipeId];
          openDialog({
            speaker: rt.name,
            lines: [curT.recipeNeed(need), rt.description],
          });
        }
      }
    }
  }, [launchRecipe, openDialog]);

  // Global keyboard handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      sound.unlock();

      if (e.code === 'KeyM') {
        persistSave({ ...saveRef.current, muted: !saveRef.current.muted });
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (screenRef.current === 'PLAYING') {
          setReturnToMatch3OnResume(false);
          setScreen('PAUSED');
          sound.click();
        } else if (screenRef.current === 'MATCH3') {
          setReturnToMatch3OnResume(true);
          setScreen('PAUSED');
          sound.click();
        } else if (screenRef.current === 'SATCHEL') {
          setScreen('PLAYING');
          sound.click();
        } else if (screenRef.current === 'PAUSED') {
          setScreen(returnToMatch3OnResume ? 'MATCH3' : 'PLAYING');
          sound.click();
        }
        return;
      }

      if (screenRef.current === 'PLAYING') {
        if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
          handleInteract();
          return;
        }
        if (e.code === 'KeyI' || e.code === 'KeyB') {
          setScreen('SATCHEL');
          sound.click();
          return;
        }
        if (e.code === 'KeyR') {
          engineRef.current?.resetCratesInZone();
          return;
        }
        engineRef.current?.setKey(e.code, true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engineRef.current?.setKey(e.code, false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleInteract, persistSave, returnToMatch3OnResume]);

  const handleMatch3Complete = useCallback(
    (result: Match3Result) => {
      if (!result.won) return;
      const curr = saveRef.current;
      const recipe = RECIPES[result.recipeId];
      const alreadyCrafted = curr.craftedRecipes.includes(result.recipeId);
      const craftedRecipes = alreadyCrafted
        ? curr.craftedRecipes
        : [...curr.craftedRecipes, result.recipeId];
      const bestScores = {
        ...curr.bestScores,
        [result.recipeId]: Math.max(curr.bestScores[result.recipeId] ?? 0, result.score),
      };
      const stars = {
        ...curr.stars,
        [result.recipeId]: Math.max(curr.stars[result.recipeId] ?? 0, result.stars),
      };
      const festivalComplete =
        curr.festivalComplete || result.recipeId === 'festival_elixir';

      const next: SaveState = {
        ...curr,
        craftedRecipes,
        bestScores,
        stars,
        coins: curr.coins + recipe.coinReward,
        festivalComplete,
        flags: {
          ...curr.flags,
          [`recipe_${result.recipeId}`]: true,
        },
      };
      persistSave(next);
      engineRef.current?.spawnCelebrationBurst(curr.playerX, curr.playerY, '#ffd859', 24);
      const recipeName = RECIPE_TEXT[curr.language][result.recipeId].name;
      addToast(UI_TEXT[curr.language].toastBrewed(recipeName, recipe.coinReward), 'success');
    },
    [addToast, persistSave]
  );

  const handleCloseMatch3 = useCallback(() => {
    const justBeatClimax =
      activeRecipeId === 'festival_elixir' &&
      saveRef.current.festivalComplete &&
      !saveRef.current.flags.victory_seen;

    setActiveRecipeId(null);
    if (justBeatClimax) {
      persistSave({
        ...saveRef.current,
        flags: { ...saveRef.current.flags, victory_seen: true },
      });
      setScreen('VICTORY');
    } else {
      setScreen('PLAYING');
    }
  }, [activeRecipeId, persistSave]);

  const handleStartNewGame = () => {
    sound.unlock();
    sound.click();
    const keepLang = saveRef.current.language;
    clearSave();
    const fresh = { ...createInitialSave(), language: keepLang };
    persistSave(fresh);
    setHasSave(true);
    setActiveRecipeId(null);
    setDialog(null);
    setScreen('PLAYING');
    showZoneBanner(ZONES[fresh.zone].name, ZONE_SUBTITLES[keepLang][fresh.zone]);
  };

  const handleContinueGame = () => {
    sound.unlock();
    sound.click();
    const loaded = loadSave() ?? createInitialSave();
    setSave(loaded);
    saveRef.current = loaded;
    setScreen('PLAYING');
    showZoneBanner(ZONES[loaded.zone].name, ZONE_SUBTITLES[loaded.language][loaded.zone]);
  };

  const currentZone = ZONES[save.zone];
  const objective = getLocalizedObjective(save, lang);
  const activeRecipe = activeRecipeId ? RECIPES[activeRecipeId] : null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#2c3e26]">
      {/* Live Pixel-Art Overworld Canvas */}
      <canvas
        ref={canvasRef}
        className="block w-full h-full pixelated"
        aria-label="Hearth and Mortar village world"
      />

      {/* Zone Transition Banner */}
      {zoneBanner && screen === 'PLAYING' && (
        <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-20 pixel-panel-dark px-5 py-2 text-center">
          <div
            className="text-xl font-bold text-[#ffd866] leading-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {zoneBanner.name}
          </div>
          <div className="text-[11px] text-[#e0cfb4]">{zoneBanner.subtitle}</div>
        </div>
      )}

      {/* Title Screen over live sunlit village */}
      {screen === 'TITLE_MENU' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#1e140e]/42 p-4">
          <div className="pixel-panel w-full max-w-[460px] p-6 sm:p-7 text-center">
            <div className="text-xs font-medium text-[#654f3d] mb-1">
              {t.titleKicker}
            </div>
            <h1
              className="text-4xl sm:text-5xl font-bold text-[#2e2017] leading-none mb-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Hearth &amp; Mortar
            </h1>
            <p className="text-sm text-[#4f3b2c] mb-5 leading-relaxed">
              {t.titleDesc}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5 mb-4">
              {hasSave && (
                <button
                  type="button"
                  onClick={handleContinueGame}
                  className="pixel-btn bg-[#358a5e] text-[#fffdf5] px-6 py-2.5 text-base font-bold cursor-pointer"
                >
                  {t.btnContinue}
                </button>
              )}
              <button
                type="button"
                onClick={handleStartNewGame}
                className={`pixel-btn px-6 py-2.5 text-base font-bold cursor-pointer ${
                  hasSave ? 'bg-[#e59a24] text-[#fffdf5]' : 'bg-[#358a5e] text-[#fffdf5]'
                }`}
              >
                {hasSave ? t.btnNewGame : t.btnStartGame}
              </button>
            </div>

            <div className="mb-4">
              <LanguageSwitcher
                language={lang}
                onSelect={(nextLang) => handleSelectLanguage(nextLang, false)}
                compact
              />
            </div>

            <div className="pt-3 border-t-2 border-[#d9c69e] text-xs text-[#654f3d] flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span>{t.ctrlMove}</span>
              <span aria-hidden="true">·</span>
              <span>{t.ctrlAct}</span>
              <span aria-hidden="true">·</span>
              <span>{t.ctrlRecipes}</span>
            </div>
          </div>
        </div>
      )}

      {/* Unobtrusive Top HUD */}
      {screen !== 'TITLE_MENU' && (
        <TopHud
          save={save}
          objective={objective}
          hasCratesInZone={currentZone.crates.length > 0}
          onOpenSatchel={() => {
            sound.click();
            setScreen('SATCHEL');
          }}
          onCycleLanguage={handleCycleLanguage}
          onResetCrates={() => engineRef.current?.resetCratesInZone()}
          onToggleMute={() => persistSave({ ...saveRef.current, muted: !saveRef.current.muted })}
          onPause={() => {
            sound.click();
            setReturnToMatch3OnResume(screen === 'MATCH3');
            setScreen('PAUSED');
          }}
        />
      )}

      {/* Context-sensitive Interact Prompt (clickable on desktop & mobile!) */}
      {screen === 'PLAYING' && prompt && (
        <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 hidden lg:block">
          <button
            type="button"
            onClick={handleInteract}
            className="pixel-btn bg-[#e59a24] text-[#fffdf5] px-4 py-2 text-sm font-bold flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <span className="font-mono text-xs bg-[#2e1f16]/80 px-1.5 py-0.5 text-[#ffe285]">
              E
            </span>
            <span>{prompt.label}</span>
          </button>
        </div>
      )}

      {/* Mobile Touch D-Pad + Action Button */}
      {screen === 'PLAYING' && (
        <TouchControls
          language={lang}
          onMove={(x, y) => engineRef.current?.setVirtualDirection(x, y)}
          onAction={handleInteract}
          actionLabel={prompt?.label ?? null}
        />
      )}

      {/* Villager / Signpost Dialog */}
      {screen === 'DIALOG' && dialog && (
        <DialogOverlay
          payload={dialog}
          language={lang}
          onClose={() => {
            const action = dialog.onCompleteAction;
            const rid = dialog.recipeId;
            setDialog(null);
            if (action === 'open_recipe_book') {
              setScreen('SATCHEL');
            } else if (action === 'launch_recipe' && rid) {
              launchRecipe(rid);
            } else {
              setScreen('PLAYING');
            }
          }}
        />
      )}

      {/* Timed Match-3 Alchemy Cauldron */}
      {activeRecipe && (screen === 'MATCH3' || (screen === 'PAUSED' && returnToMatch3OnResume)) && (
        <Match3Overlay
          recipe={activeRecipe}
          relics={save.relics}
          language={lang}
          paused={screen === 'PAUSED'}
          onComplete={handleMatch3Complete}
          onClose={handleCloseMatch3}
        />
      )}

      {/* Satchel & Recipe Book */}
      {screen === 'SATCHEL' && (
        <SatchelModal
          save={save}
          onBrew={(rid) => launchRecipe(rid)}
          onClose={() => {
            sound.click();
            setScreen('PLAYING');
          }}
        />
      )}

      {/* Pause Menu */}
      {screen === 'PAUSED' && (
        <PauseModal
          language={lang}
          muted={save.muted}
          hasCrates={currentZone.crates.length > 0}
          onSelectLanguage={(nextLang) => handleSelectLanguage(nextLang, false)}
          onResume={() => {
            sound.click();
            setScreen(returnToMatch3OnResume ? 'MATCH3' : 'PLAYING');
          }}
          onResetCrates={() => engineRef.current?.resetCratesInZone()}
          onToggleMute={() => persistSave({ ...saveRef.current, muted: !saveRef.current.muted })}
          onNewGame={handleStartNewGame}
        />
      )}

      {/* Harvest Night Victory Celebration */}
      {screen === 'VICTORY' && (
        <VictoryModal
          save={save}
          onKeepExploring={() => {
            sound.click();
            setScreen('PLAYING');
          }}
          onPlayBonus={() => launchRecipe('master_rush')}
        />
      )}

      <ToastStack toasts={toasts} />
    </div>
  );
}

function getMissingNames(state: SaveState, recipeId: RecipeId, lang: Language): string {
  const recipe = RECIPES[recipeId];
  const missing: string[] = [];
  (Object.entries(recipe.requiredHerbs) as Array<[IngredientId, number]>).forEach(([id, qty]) => {
    if ((state.herbs[id] ?? 0) < qty) {
      missing.push(INGREDIENT_TEXT[lang][id].name);
    }
  });
  return missing.length > 0
    ? missing.join(lang === 'ja-ro' ? ' to ' : ' & ')
    : UI_TEXT[lang].moreIngredients;
}
