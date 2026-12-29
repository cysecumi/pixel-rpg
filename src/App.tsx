import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BuildModeBar,
  DialogOverlay,
  LanguageSwitcher,
  MiniMapWidget,
  PauseModal,
  SatchelModal,
  ToolHotbar,
  TopHud,
  ToastStack,
  TouchControls,
  VictoryModal,
} from './components/HudOverlays';
import { Match3Overlay } from './components/Match3Overlay';
import { sound } from './game/audio';
import {
  canAffordFurniture,
  canAffordHouseUpgrade,
  computeHouseBuffs,
  createInitialSave,
  deductFurnitureCost,
  FURNITURE,
  hasIngredientsForRecipe,
  HOUSE_UPGRADES,
  isRecipeUnlocked,
  RECIPES,
  TOOL_LIST,
} from './game/data';
import {
  FURNITURE_TEXT,
  GATE_HINTS,
  getLocalizedNpcDialog,
  getLocalizedObjective,
  getNpcRumor,
  INGREDIENT_TEXT,
  LANGUAGE_META,
  LANGUAGE_ORDER,
  MATERIAL_TEXT,
  NPC_ROLES,
  RECIPE_TEXT,
  REGION_NAMES,
  SIGN_TEXTS,
  UI_TEXT,
  V2_UI,
  ZONE_SUBTITLES,
} from './game/i18n';
import { OverworldEngine, type InteractPrompt } from './game/overworld';
import { clearSave, hasSavedGame, loadSave, writeSave } from './game/storage';
import type {
  CropPlot,
  DialogChoice,
  DialogPayload,
  FurnitureId,
  GameScreen,
  IngredientId,
  Language,
  Match3Result,
  MaterialId,
  PlacedItem,
  RecipeId,
  SaveState,
  ToastItem,
} from './game/types';

export default function App() {
  const [hasSave, setHasSave] = useState<boolean>(() => hasSavedGame());
  const [save, setSave] = useState<SaveState>(() => loadSave() ?? createInitialSave());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [journalTab, setJournalTab] = useState<'recipes' | 'satchel' | 'quests' | 'house'>('recipes');
  const [prompt, setPrompt] = useState<InteractPrompt | null>(null);
  const [dialog, setDialog] = useState<DialogPayload | null>(null);
  const [activeRecipeId, setActiveRecipeId] = useState<RecipeId | null>(null);
  const [returnToMatch3OnResume, setReturnToMatch3OnResume] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [zoneBanner, setZoneBanner] = useState<{ name: string; subtitle: string } | null>(null);

  // Build Mode state
  const [buildMode, setBuildMode] = useState(false);
  const [selectedFurniture, setSelectedFurniture] = useState<FurnitureId>('garden_lantern');
  const [removeMode, setRemoveMode] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<OverworldEngine | null>(null);
  const saveRef = useRef(save);
  const screenRef = useRef(screen);
  const promptRef = useRef(prompt);
  const buildModeRef = useRef(buildMode);
  const selectedFurnitureRef = useRef(selectedFurniture);
  const removeModeRef = useRef(removeMode);
  const toastSeqRef = useRef(1);
  const bannerTimerRef = useRef<number | null>(null);

  saveRef.current = save;
  screenRef.current = screen;
  promptRef.current = prompt;
  buildModeRef.current = buildMode;
  selectedFurnitureRef.current = selectedFurniture;
  removeModeRef.current = removeMode;

  const lang = save.language;
  const t = UI_TEXT[lang];
  const v2 = V2_UI[lang];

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
    bannerTimerRef.current = window.setTimeout(() => setZoneBanner(null), 2200);
  }, []);

  const persistSave = useCallback((next: SaveState) => {
    const withBuffs: SaveState = {
      ...next,
      house: {
        ...next.house,
        activeBuffs: computeHouseBuffs(next),
      },
    };
    setSave(withBuffs);
    saveRef.current = withBuffs;
    writeSave(withBuffs);
    setHasSave(true);
  }, []);

  // Build Mode Place / Remove handlers invoked by OverworldEngine canvas clicks
  const handleBuildPlace = useCallback(
    (tx: number, ty: number) => {
      const curr = saveRef.current;
      const fid = selectedFurnitureRef.current;
      const curLang = curr.language;
      if (!canAffordFurniture(curr, fid)) {
        addToast(
          curLang === 'id'
            ? 'Material belum cukup!'
            : curLang === 'ja-ro'
            ? 'Zairyou ga tarinai!'
            : 'Not enough materials!',
          'warn'
        );
        sound.invalidSwap();
        return;
      }

      const scope = curr.mapScope === 'homestead_int' ? 'homestead_int' : 'homestead_ext';
      const paid = deductFurnitureCost(curr, fid);
      const newItem: PlacedItem = {
        instanceId: `item_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        furnitureId: fid,
        x: tx,
        y: ty,
        rotation: 0,
        mapScope: scope,
      };
      const nextHouse =
        scope === 'homestead_int'
          ? { ...paid.house, interiorPlaced: [...paid.house.interiorPlaced, newItem] }
          : { ...paid.house, exteriorPlaced: [...paid.house.exteriorPlaced, newItem] };
      const next = { ...paid, house: nextHouse };
      persistSave(next);
      sound.buildPlace();
      engineRef.current?.spawnCelebrationBurst(tx, ty, '#ffe285', 14);
      addToast(`${FURNITURE_TEXT[curLang][fid].name} ✓`, 'success');
    },
    [addToast, persistSave]
  );

  const handleBuildRemove = useCallback(
    (tx: number, ty: number) => {
      const curr = saveRef.current;
      const scope = curr.mapScope === 'homestead_int' ? 'homestead_int' : 'homestead_ext';
      const list = scope === 'homestead_int' ? curr.house.interiorPlaced : curr.house.exteriorPlaced;
      const hit = list.find((p) => p.x === tx && p.y === ty);
      if (!hit) return;

      // Refund 100% of crafting cost so building is cozy and stress-free!
      const def = FURNITURE[hit.furnitureId];
      const materials = { ...curr.materials };
      const herbs = { ...curr.herbs };
      Object.entries(def.cost).forEach(([k, qty]) => {
        const amt = qty ?? 0;
        if (k in materials) materials[k as MaterialId] += amt;
        else if (k in herbs) herbs[k as IngredientId] += amt;
      });
      const nextList = list.filter((p) => p.instanceId !== hit.instanceId);
      const nextHouse =
        scope === 'homestead_int'
          ? { ...curr.house, interiorPlaced: nextList }
          : { ...curr.house, exteriorPlaced: nextList };
      persistSave({ ...curr, materials, herbs, house: nextHouse });
      sound.shuffle();
      addToast(
        `${FURNITURE_TEXT[curr.language][hit.furnitureId].name} ↩`,
        'info'
      );
    },
    [addToast, persistSave]
  );

  // Boot the live Overworld Canvas engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new OverworldEngine(canvas, saveRef.current, {
      onStateChange: persistSave,
      onPromptChange: setPrompt,
      onToast: addToast,
      onZoneBanner: showZoneBanner,
      onBuildPlaceRequest: handleBuildPlace,
      onBuildRemoveRequest: handleBuildRemove,
    });
    engineRef.current = engine;
    engine.start();
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [addToast, handleBuildPlace, handleBuildRemove, persistSave, showZoneBanner]);

  // Sync interactive flag, worldTime pause, build mode, and latest save into engine
  useEffect(() => {
    const playing = screen === 'PLAYING';
    engineRef.current?.setInteractive(playing);
    saveRef.current = {
      ...saveRef.current,
      worldTime: { ...saveRef.current.worldTime, paused: !playing },
    };
  }, [screen]);

  useEffect(() => {
    engineRef.current?.setSave(save);
  }, [save]);

  useEffect(() => {
    engineRef.current?.setBuildMode(buildMode, selectedFurniture, removeMode);
  }, [buildMode, selectedFurniture, removeMode]);

  // Auto-turn off build mode if player leaves Homestead/Interior
  const canBuildHere =
    save.mapScope === 'homestead_int' || save.zone === 'player_homestead';
  useEffect(() => {
    if (!canBuildHere && buildMode) {
      setBuildMode(false);
    }
  }, [buildMode, canBuildHere]);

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

  const handleEatBread = useCallback(() => {
    const curr = saveRef.current;
    if (curr.bread <= 0) return;
    sound.pickupHerb();
    const nextStamina = Math.min(curr.maxStamina, curr.stamina + 40);
    persistSave({ ...curr, bread: curr.bread - 1, stamina: nextStamina });
    addToast(
      curr.language === 'id'
        ? '+40 Stamina dari Roti Hangat!'
        : curr.language === 'ja-ro'
        ? 'Tairyoku +40 kaifuku!'
        : '+40 Stamina from Warm Bread!',
      'success'
    );
  }, [addToast, persistSave]);

  const handleSleepNextDay = useCallback(() => {
    const curr = saveRef.current;
    const nextDay = curr.worldTime.day + 1;
    const nextCrops: CropPlot[] = curr.house.crops.map((c) => {
      if (!c.seedId) return c;
      const grow = c.watered ? 2 : 1;
      const nextStage = Math.min(3, c.growthStage + grow) as 0 | 1 | 2 | 3;
      return { ...c, growthStage: nextStage, watered: false };
    });
    const nextRels = { ...curr.npcRelations };
    Object.keys(nextRels).forEach((id) => {
      nextRels[id] = { ...nextRels[id], talkedToday: false, giftedToday: false };
    });
    persistSave({
      ...curr,
      stamina: curr.maxStamina,
      harvestedNodes: {},
      npcRelations: nextRels,
      worldTime: { ...curr.worldTime, day: nextDay, hour: 6, minute: 0 },
      house: { ...curr.house, crops: nextCrops },
    });
    sound.sleep();
    addToast(V2_UI[curr.language].sleepToast(nextDay), 'success');
    setDialog(null);
    setScreen('PLAYING');
  }, [addToast, persistSave]);

  const handleNpcInteraction = useCallback(
    (npc: NonNullable<InteractPrompt['npc']>) => {
      const curr = saveRef.current;
      const curLang = curr.language;
      const curV2 = V2_UI[curLang];
      const rel = curr.npcRelations[npc.id] ?? {
        npcId: npc.id,
        affinity: 10,
        talkedToday: false,
        giftedToday: false,
      };

      // Award +8 affinity for first chat each day
      let updatedSave = curr;
      let nextAffinity = rel.affinity;
      if (!rel.talkedToday) {
        nextAffinity = Math.min(100, rel.affinity + 8);
        updatedSave = {
          ...curr,
          npcRelations: {
            ...curr.npcRelations,
            [npc.id]: { ...rel, affinity: nextAffinity, talkedToday: true },
          },
        };
        persistSave(updatedSave);
      }

      const content = getLocalizedNpcDialog(npc, updatedSave, curLang);
      const choices: DialogChoice[] = [];

      // Give Gift option (if player holds any herb and hasn't gifted today)
      const giftableHerb = (Object.keys(updatedSave.herbs) as IngredientId[]).find(
        (id) => updatedSave.herbs[id] > 0
      );
      if (giftableHerb && !rel.giftedToday) {
        choices.push({
          label: `${curV2.btnGift} (${INGREDIENT_TEXT[curLang][giftableHerb].name})`,
          tone: 'amber',
          onSelect: () => {
            const s = saveRef.current;
            const fav = npc.favoriteGifts.includes(giftableHerb);
            const bonus = fav ? 22 : 12;
            const curRel = s.npcRelations[npc.id] ?? rel;
            const newAff = Math.min(100, curRel.affinity + bonus);
            persistSave({
              ...s,
              herbs: { ...s.herbs, [giftableHerb]: Math.max(0, s.herbs[giftableHerb] - 1) },
              npcRelations: {
                ...s.npcRelations,
                [npc.id]: { ...curRel, affinity: newAff, giftedToday: true },
              },
            });
            sound.gift();
            addToast(`${npc.name} +${bonus}♥`, 'success');
            setDialog(null);
            setScreen('PLAYING');
          },
        });
      }

      // Ask Rumor (rich lore/puzzle hint)
      choices.push({
        label: curV2.btnRumor,
        onSelect: () => {
          openDialog({
            speaker: npc.name,
            role: NPC_ROLES[curLang][npc.id] ?? npc.role,
            affinity: nextAffinity,
            lines: [getNpcRumor(npc.id, saveRef.current, curLang)],
          });
        },
      });

      // Baker Pip shop: Buy Warm Bread (20g)
      if (npc.id === 'baker_pip') {
        choices.push({
          label: curV2.btnBuyBread,
          tone: 'green',
          onSelect: () => {
            const s = saveRef.current;
            if (s.coins < 20) {
              addToast(curLang === 'id' ? 'Koin tidak cukup!' : 'Not enough coins!', 'warn');
              return;
            }
            persistSave({ ...s, coins: s.coins - 20, bread: s.bread + 1 });
            sound.pickupHerb();
            addToast(`+1 ${curV2.breadLabel}`, 'success');
            setDialog(null);
            setScreen('PLAYING');
          },
        });
      }

      // Gardener Tessa shop: Buy Sunberry Seed (15g)
      if (npc.id === 'gardener_tessa') {
        choices.push({
          label: curV2.btnBuySeed,
          tone: 'green',
          onSelect: () => {
            const s = saveRef.current;
            if (s.coins < 15) {
              addToast(curLang === 'id' ? 'Koin tidak cukup!' : 'Not enough coins!', 'warn');
              return;
            }
            persistSave({
              ...s,
              coins: s.coins - 15,
              seeds: { ...s.seeds, sunberry: (s.seeds.sunberry ?? 0) + 1 },
            });
            sound.pickupHerb();
            addToast('+1 Sunberry Seed', 'success');
            setDialog(null);
            setScreen('PLAYING');
          },
        });
      }

      // Miller Bram shop & House Upgrade Lv.1 -> Lv.2 -> Lv.3!
      if (npc.id === 'miller_bram') {
        choices.push({
          label: curV2.btnBuyWood,
          onSelect: () => {
            const s = saveRef.current;
            if (s.coins < 30) {
              addToast(curLang === 'id' ? 'Koin tidak cukup!' : 'Not enough coins!', 'warn');
              return;
            }
            persistSave({
              ...s,
              coins: s.coins - 30,
              materials: { ...s.materials, wood: s.materials.wood + 5 },
            });
            sound.pickupHerb();
            addToast(`+5 ${MATERIAL_TEXT[curLang].wood}`, 'success');
          },
        });
        choices.push({
          label: curV2.btnBuyStone,
          onSelect: () => {
            const s = saveRef.current;
            if (s.coins < 40) {
              addToast(curLang === 'id' ? 'Koin tidak cukup!' : 'Not enough coins!', 'warn');
              return;
            }
            persistSave({
              ...s,
              coins: s.coins - 40,
              materials: { ...s.materials, stone: s.materials.stone + 5 },
            });
            sound.pickupHerb();
            addToast(`+5 ${MATERIAL_TEXT[curLang].stone}`, 'success');
          },
        });

        if (updatedSave.house.level < 3) {
          const nextLv = (updatedSave.house.level + 1) as 2 | 3;
          const check = canAffordHouseUpgrade(updatedSave, nextLv);
          choices.push({
            label: curV2.btnUpgradeHouse(nextLv, check.coinCost),
            tone: check.ok ? 'green' : 'default',
            onSelect: () => {
              const s = saveRef.current;
              const upgCheck = canAffordHouseUpgrade(s, nextLv);
              if (!upgCheck.ok) {
                const needStr = Object.entries(HOUSE_UPGRADES[nextLv].cost)
                  .map(([m, q]) => `${q} ${MATERIAL_TEXT[curLang][m as MaterialId]}`)
                  .join(', ');
                addToast(`${needStr}, ${upgCheck.coinCost}g`, 'warn');
                sound.invalidSwap();
                return;
              }
              const materials = { ...s.materials };
              Object.entries(HOUSE_UPGRADES[nextLv].cost).forEach(([m, q]) => {
                materials[m as MaterialId] = Math.max(0, materials[m as MaterialId] - (q ?? 0));
              });
              persistSave({
                ...s,
                coins: s.coins - upgCheck.coinCost,
                materials,
                house: { ...s.house, level: nextLv },
              });
              sound.victory();
              addToast(`${curV2.houseLv(nextLv)}!`, 'success');
              setDialog(null);
              setScreen('PLAYING');
            },
          });
        }
      }

      choices.push({
        label: curV2.choiceClose,
        onSelect: () => {
          setDialog(null);
          setScreen('PLAYING');
        },
      });

      openDialog({
        speaker: npc.name,
        role: NPC_ROLES[curLang][npc.id] ?? npc.role,
        npcId: npc.id,
        affinity: nextAffinity,
        lines: content.lines,
        choices,
      });
    },
    [addToast, openDialog, persistSave]
  );

  const handleInteract = useCallback(() => {
    sound.unlock();
    if (screenRef.current !== 'PLAYING' || buildModeRef.current) return;
    const current = promptRef.current;
    if (!current) return;
    const curSave = saveRef.current;
    const curLang = curSave.language;
    const curT = UI_TEXT[curLang];
    const curV2 = V2_UI[curLang];

    if (current.kind === 'npc' && current.npc) {
      handleNpcInteraction(current.npc);
      return;
    }

    if (current.kind === 'gate') {
      const hint =
        (current.gateId ? GATE_HINTS[curLang][current.gateId] : undefined) ?? current.lockedHint;
      if (hint) {
        openDialog({ speaker: curT.speakerLockedGate, lines: [hint] });
      }
      return;
    }

    // Resource harvesting (Wood, Stone, Clay, Crystal, Iron)
    if (current.kind === 'resource' && current.resource) {
      const node = current.resource;
      if (curSave.stamina < 6) {
        addToast(curV2.lowStaminaToast, 'warn');
        sound.invalidSwap();
        return;
      }
      const curHp = curSave.harvestedNodes[node.id] ?? node.maxHp;
      const nextHp = Math.max(0, curHp - 1);
      if (node.requiredTool === 'axe') sound.chop();
      else sound.mine();
      engineRef.current?.spawnCelebrationBurst(
        node.x,
        node.y,
        node.requiredTool === 'axe' ? '#d19a66' : '#c9cfd4',
        10
      );

      let nextMaterials = { ...curSave.materials };
      if (nextHp === 0) {
        const gained: string[] = [];
        for (const drop of node.drops) {
          if (drop.chance !== undefined && Math.random() > drop.chance) continue;
          nextMaterials[drop.material] = (nextMaterials[drop.material] ?? 0) + drop.amount;
          gained.push(`+${drop.amount} ${MATERIAL_TEXT[curLang][drop.material]}`);
        }
        addToast(gained.join(' · '), 'success');
      }

      persistSave({
        ...curSave,
        stamina: Math.max(0, curSave.stamina - 6),
        materials: nextMaterials,
        harvestedNodes: { ...curSave.harvestedNodes, [node.id]: nextHp },
      });
      return;
    }

    // Environmental Puzzles (Torch sequence, Sun Mirror, Sluice Gate, Chime Stones)
    if (current.kind === 'puzzle' && current.puzzle) {
      const puz = current.puzzle;
      if (puz.type === 'sun_mirror') {
        const curRot = curSave.puzzleStates[puz.id] ?? puz.state;
        const nextRot = (curRot + 1) % 4;
        const nextStates = { ...curSave.puzzleStates, [puz.id]: nextRot };
        const solved = nextStates.hm_mirror_1 === 2 && nextStates.hm_mirror_2 === 1;
        sound.plateClick();
        const nextFlags = { ...curSave.flags };
        if (solved && !nextFlags.meadow_mirror_solved) {
          nextFlags.meadow_mirror_solved = true;
          sound.gateOpen();
          engineRef.current?.spawnCelebrationBurst(18, 25, '#ffe582', 24);
          addToast(
            curLang === 'id'
              ? 'Cahaya mentari mengenai kristal! Pecahan kaca & koin muncul.'
              : curLang === 'ja-ro'
              ? 'Hikari ga suishou ni todoita! Garasu to coin ga shutsugen!'
              : 'Sunbeam aligned! Glass shards & coins revealed.',
            'success'
          );
        }
        persistSave({ ...curSave, puzzleStates: nextStates, flags: nextFlags });
        return;
      }

      if (puz.type === 'sluice_gate') {
        const isOpen = Boolean(curSave.flags.mill_sluice_open);
        const nextOpen = !isOpen;
        sound.gateOpen();
        engineRef.current?.spawnCelebrationBurst(55, 25, '#8cd8ff', 20);
        addToast(
          nextOpen
            ? curLang === 'id'
              ? 'Katrol dibuka! Jembatan batu menuju tebing kristal muncul.'
              : curLang === 'ja-ro'
              ? 'Suimon ga aita! Suishou no kishi e watareru!'
              : 'Sluice opened! Stepping bridge to the crystal bank raised.'
            : curLang === 'id'
            ? 'Katrol ditutup kembali.'
            : 'Sluice closed.',
          nextOpen ? 'success' : 'info'
        );
        persistSave({
          ...curSave,
          flags: { ...curSave.flags, mill_sluice_open: nextOpen },
          puzzleStates: { ...curSave.puzzleStates, [puz.id]: nextOpen ? 1 : 0 },
        });
        return;
      }

      if (puz.type === 'torch_sequence' && puz.order) {
        const expected = curSave.torchOrderBuffer.length + 1;
        if (puz.order === expected) {
          const buf = [...curSave.torchOrderBuffer, puz.order];
          const nextStates = { ...curSave.puzzleStates, [puz.id]: 1 };
          sound.chime(puz.order);
          engineRef.current?.spawnCelebrationBurst(puz.x, puz.y, '#ffb36b', 14);
          if (buf.length === 4) {
            sound.victory();
            addToast(
              curLang === 'id'
                ? 'Keempat obor menyala! Hadiah muncul di tengah kuil.'
                : curLang === 'ja-ro'
                ? '4tsu no taimatsu ga tomotta! Takara ga arawareta!'
                : 'All 4 braziers lit! Shrine treasure revealed.',
              'success'
            );
            persistSave({
              ...curSave,
              torchOrderBuffer: buf,
              puzzleStates: nextStates,
              flags: { ...curSave.flags, shrine_torches_solved: true },
            });
          } else {
            persistSave({ ...curSave, torchOrderBuffer: buf, puzzleStates: nextStates });
          }
        } else {
          sound.invalidSwap();
          const resetStates = { ...curSave.puzzleStates };
          ['sh_torch_1', 'sh_torch_2', 'sh_torch_3', 'sh_torch_4'].forEach((id) => {
            resetStates[id] = 0;
          });
          addToast(
            curLang === 'id' ? 'Urutan salah — nyalakan 1 → 2 → 3 → 4!' : 'Wrong order — light 1 → 2 → 3 → 4!',
            'warn'
          );
          persistSave({ ...curSave, torchOrderBuffer: [], puzzleStates: resetStates });
        }
        return;
      }

      if (puz.type === 'chime_stone' && puz.order) {
        const expected = curSave.chimeOrderBuffer.length + 1;
        if (puz.order === expected) {
          const buf = [...curSave.chimeOrderBuffer, puz.order];
          const nextStates = { ...curSave.puzzleStates, [puz.id]: 1 };
          sound.chime(puz.order);
          engineRef.current?.spawnCelebrationBurst(puz.x, puz.y, '#c89eff', 14);
          if (buf.length === 3) {
            sound.victory();
            addToast(
              curLang === 'id'
                ? 'Melodi Sumur Gema berhasil! Hadiah terbuka di dekat sumur.'
                : curLang === 'ja-ro'
                ? 'Yamabiko no melody kanryou! Takara ga shutsugen!'
                : 'Echo Well melody complete! Cache unlocked nearby.',
              'success'
            );
            persistSave({
              ...curSave,
              chimeOrderBuffer: buf,
              puzzleStates: nextStates,
              flags: { ...curSave.flags, pinewood_chimes_solved: true },
            });
          } else {
            persistSave({ ...curSave, chimeOrderBuffer: buf, puzzleStates: nextStates });
          }
        } else {
          sound.invalidSwap();
          const resetStates = { ...curSave.puzzleStates };
          ['pw_chime_1', 'pw_chime_2', 'pw_chime_3'].forEach((id) => {
            resetStates[id] = 0;
          });
          addToast(
            curLang === 'id' ? 'Urutan nada salah — coba 1 → 2 → 3!' : 'Wrong chime order — try 1 → 2 → 3!',
            'warn'
          );
          persistSave({ ...curSave, chimeOrderBuffer: [], puzzleStates: resetStates });
        }
        return;
      }
    }

    // Crops (Plant / Water / Harvest)
    if (current.kind === 'crop' && current.cropPos) {
      const { x, y } = current.cropPos;
      const crops = [...curSave.house.crops];
      const idx = crops.findIndex((c) => c.x === x && c.y === y);
      const existing = idx >= 0 ? crops[idx] : null;

      if (existing?.seedId && existing.growthStage >= 3) {
        const buffs = computeHouseBuffs(curSave);
        const qty = Math.random() < buffs.doubleHarvestChance ? 2 : 1;
        const ing = existing.seedId;
        crops[idx] = { x, y, seedId: null, growthStage: 0, watered: false };
        sound.pickupHerb();
        engineRef.current?.spawnCelebrationBurst(x, y, '#7ce3ab', 12);
        addToast(`+${qty} ${INGREDIENT_TEXT[curLang][ing].name}`, 'success');
        persistSave({
          ...curSave,
          herbs: { ...curSave.herbs, [ing]: (curSave.herbs[ing] ?? 0) + qty },
          house: { ...curSave.house, crops },
        });
        return;
      }

      if (existing?.seedId && !existing.watered) {
        crops[idx] = { ...existing, watered: true };
        sound.water();
        engineRef.current?.spawnCelebrationBurst(x, y, '#8cd8ff', 10);
        persistSave({ ...curSave, house: { ...curSave.house, crops } });
        return;
      }

      // Plant first available seed
      const seedId = (Object.keys(curSave.seeds) as IngredientId[]).find(
        (id) => (curSave.seeds[id] ?? 0) > 0
      );
      if (!seedId) {
        addToast(
          curLang === 'id'
            ? 'Bibit habis! Beli bibit dari Tessa di Padang Herbal.'
            : 'No seeds! Buy seeds from Tessa in Herb Meadow.',
          'warn'
        );
        return;
      }
      if (idx >= 0) crops[idx] = { x, y, seedId, growthStage: 0, watered: false };
      else crops.push({ x, y, seedId, growthStage: 0, watered: false });
      sound.buildPlace();
      persistSave({
        ...curSave,
        seeds: { ...curSave.seeds, [seedId]: Math.max(0, curSave.seeds[seedId] - 1) },
        house: { ...curSave.house, crops },
      });
      return;
    }

    // Placed Furniture interactions (Bed, Alchemy Table, Brick Oven)
    if (current.kind === 'furniture' && current.furnitureItem) {
      const fid = current.furnitureItem.furnitureId;
      if (fid === 'wooden_bed') {
        openDialog({
          speaker: FURNITURE_TEXT[curLang].wooden_bed.name,
          lines: [
            curLang === 'id'
              ? 'Istirahat di ranjang hangat sampai pukul 06:00 besok? Stamina pulih 100%, tanaman tumbuh, dan kayu/batu tumbuh kembali.'
              : curLang === 'ja-ro'
              ? 'Ashita no asa 06:00 made nemurimasu ka? Tairyoku zenkai & sakumotsu ga sodachimasu.'
              : 'Rest until 06:00 tomorrow? Stamina fully restores, crops grow, and resource nodes respawn.',
          ],
          choices: [
            {
              label: curLang === 'id' ? 'Tidur Sekarang' : curLang === 'ja-ro' ? 'Neru' : 'Sleep Now',
              tone: 'green',
              onSelect: handleSleepNextDay,
            },
            {
              label: curV2.choiceClose,
              onSelect: () => {
                setDialog(null);
                setScreen('PLAYING');
              },
            },
          ],
        });
        return;
      }
      if (fid === 'alchemy_table') {
        setJournalTab('recipes');
        setScreen('SATCHEL');
        return;
      }
      if (fid === 'bakery_oven') {
        if (curSave.herbs.sunberry >= 1 && curSave.herbs.wild_honey >= 1) {
          persistSave({
            ...curSave,
            herbs: {
              ...curSave.herbs,
              sunberry: curSave.herbs.sunberry - 1,
              wild_honey: curSave.herbs.wild_honey - 1,
            },
            bread: curSave.bread + 1,
          });
          sound.pickupHerb();
          addToast(`+1 ${curV2.breadLabel}`, 'success');
        } else {
          addToast(
            curLang === 'id'
              ? 'Butuh 1 Beri Surya & 1 Madu Hutan untuk memanggang roti.'
              : 'Need 1 Sunberry & 1 Wild Honey to bake Warm Bread.',
            'warn'
          );
        }
        return;
      }
    }

    // Stations
    if (current.kind === 'station' && current.station) {
      const st = current.station;
      if (st.kind === 'house_door') {
        engineRef.current?.enterHouse();
        return;
      }
      if (st.kind === 'house_exit') {
        engineRef.current?.exitHouse();
        return;
      }
      if (st.kind === 'house_sign') {
        const buffs = computeHouseBuffs(curSave);
        openDialog({
          speaker: curV2.houseLv(curSave.house.level),
          lines: [
            curLang === 'id'
              ? `Tekan B (atau tombol Bangun) untuk menata furnitur di halaman atau di dalam rumah!`
              : 'Press B (or the Build button) to place furniture in your yard or inside your cottage!',
            `${curV2.houseBuffs}: +${buffs.bonusBrewSeconds}${curT.m3SecUnit} timer · +${buffs.scoreBonusPct}% score.`,
          ],
        });
        return;
      }
      if (st.kind === 'notice_board') {
        openDialog({
          speaker: curLang === 'id' ? 'Papan Pengumuman Briarbrook' : 'Briarbrook Notice Board',
          lines: [
            curLang === 'id'
              ? 'Rumor Hari Ini: Hutan Pinus di tenggara menyimpan batu lonceng kuno dan banyak bijih besi!'
              : 'Daily Rumor: Whispering Pinewood (SE) holds ancient chime stones and rich iron hinges!',
            curLang === 'id'
              ? 'Temui Miller Bram di Sungai Kincir (Timur) untuk meng-upgrade rumahmu ke Lv.2 & Lv.3.'
              : 'Visit Miller Bram at Old Mill Creek (East) to upgrade your cottage to Lv.2 & Lv.3.',
          ],
        });
        return;
      }
      if (st.kind === 'campfire') {
        persistSave({ ...curSave, stamina: Math.min(curSave.maxStamina, curSave.stamina + 25) });
        sound.gift();
        addToast('+25 Stamina', 'success');
        return;
      }
      if (st.kind === 'mirror_receptor') {
        openDialog({
          speaker: curLang === 'id' ? 'Kristal Cahaya' : 'Light Crystal',
          lines: [
            curLang === 'id'
              ? 'Putar kedua cermin di sebelah barat agar berkas sinar mentari mengarah lurus ke timur mengenai kristal ini!'
              : 'Rotate both mirrors to the west so the golden sunbeam shoots east into this crystal!',
          ],
        });
        return;
      }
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
        setJournalTab('recipes');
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
  }, [addToast, handleNpcInteraction, handleSleepNextDay, launchRecipe, openDialog, persistSave]);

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
        if (buildModeRef.current) {
          setBuildMode(false);
          sound.click();
          return;
        }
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
        if (e.code === 'KeyB') {
          const canBuild =
            saveRef.current.mapScope === 'homestead_int' ||
            saveRef.current.zone === 'player_homestead';
          if (canBuild) {
            setBuildMode((b) => !b);
            sound.click();
          } else {
            addToast(
              saveRef.current.language === 'id'
                ? 'Mode Bangun hanya bisa digunakan di Lahan Rumah atau dalam pondokmu!'
                : 'Build Mode works inside your Player Homestead or cottage interior!',
              'info'
            );
          }
          return;
        }
        if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3' || e.code === 'Digit4') {
          const idx = Number(e.code.replace('Digit', '')) - 1;
          const tool = TOOL_LIST[idx];
          if (tool) {
            persistSave({ ...saveRef.current, activeTool: tool });
            sound.click();
          }
          return;
        }
        if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
          handleInteract();
          return;
        }
        if (e.code === 'KeyI') {
          setJournalTab('recipes');
          setScreen('SATCHEL');
          sound.click();
          return;
        }
        if (e.code === 'KeyJ') {
          setJournalTab('quests');
          setScreen('SATCHEL');
          sound.click();
          return;
        }
        if (e.code === 'KeyR' && !buildModeRef.current) {
          engineRef.current?.resetCratesInRegion();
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
  }, [addToast, handleInteract, persistSave, returnToMatch3OnResume]);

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
      const festivalComplete = curr.festivalComplete || result.recipeId === 'festival_elixir';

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
    setBuildMode(false);
    setActiveRecipeId(null);
    setDialog(null);
    setScreen('PLAYING');
    showZoneBanner(REGION_NAMES[keepLang][fresh.zone], ZONE_SUBTITLES[keepLang][fresh.zone]);
  };

  const handleContinueGame = () => {
    sound.unlock();
    sound.click();
    const loaded = loadSave() ?? createInitialSave();
    setSave(loaded);
    saveRef.current = loaded;
    setBuildMode(false);
    setScreen('PLAYING');
    showZoneBanner(REGION_NAMES[loaded.language][loaded.zone], ZONE_SUBTITLES[loaded.language][loaded.zone]);
  };

  const objective = getLocalizedObjective(save, lang);
  const activeRecipe = activeRecipeId ? RECIPES[activeRecipeId] : null;
  const houseBuffs = computeHouseBuffs(save);
  const hasPuzzles = engineRef.current?.hasPuzzlesInCurrentRegion() ?? false;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#2c3e26]">
      {/* Live Seamless Pixel-Art Open-World Canvas */}
      <canvas
        ref={canvasRef}
        onPointerMove={(e) => engineRef.current?.handleCanvasPointerMove(e.clientX, e.clientY)}
        onPointerDown={(e) => engineRef.current?.handleCanvasPointerDown(e.clientX, e.clientY)}
        className={`block w-full h-full pixelated ${buildMode ? 'cursor-crosshair' : ''}`}
        aria-label="Hearth and Mortar: Briarbrook open world"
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

      {/* Title Screen over live village */}
      {screen === 'TITLE_MENU' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#1e140e]/42 p-4">
          <div className="pixel-panel w-full max-w-[470px] p-6 sm:p-7 text-center">
            <div className="text-xs font-medium text-[#654f3d] mb-1">{t.titleKicker}</div>
            <h1
              className="text-4xl sm:text-5xl font-bold text-[#2e2017] leading-none mb-1"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Hearth &amp; Mortar
            </h1>
            <div className="text-sm font-bold text-[#b06e1e] mb-3 tracking-wide">
              Briarbrook Open-World v2.0
            </div>
            <p className="text-sm text-[#4f3b2c] mb-5 leading-relaxed">{t.titleDesc}</p>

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
              <span aria-hidden="true">·</span>
              <span>{v2.buildBtn}: B</span>
            </div>
          </div>
        </div>
      )}

      {/* Top HUD */}
      {screen !== 'TITLE_MENU' && (
        <TopHud
          save={save}
          objective={objective}
          canBuildHere={canBuildHere}
          buildMode={buildMode}
          hasCratesInZone={hasPuzzles}
          onToggleBuild={() => {
            sound.click();
            setBuildMode((b) => !b);
          }}
          onOpenSatchel={() => {
            sound.click();
            setJournalTab('recipes');
            setScreen('SATCHEL');
          }}
          onCycleLanguage={handleCycleLanguage}
          onResetCrates={() => engineRef.current?.resetCratesInRegion()}
          onToggleMute={() => persistSave({ ...saveRef.current, muted: !saveRef.current.muted })}
          onPause={() => {
            sound.click();
            setReturnToMatch3OnResume(screen === 'MATCH3');
            setScreen('PAUSED');
          }}
        />
      )}

      {/* Live Pixel Minimap */}
      {screen === 'PLAYING' && !buildMode && (
        <MiniMapWidget engineRef={engineRef} language={lang} zone={save.zone} />
      )}

      {/* Tool Hotbar (desktop) */}
      {screen === 'PLAYING' && !buildMode && (
        <ToolHotbar
          save={save}
          onSelectTool={(tool) => {
            persistSave({ ...saveRef.current, activeTool: tool });
            sound.click();
          }}
          onEatBread={handleEatBread}
        />
      )}

      {/* Homestead Build Mode Bar */}
      {screen === 'PLAYING' && buildMode && (
        <BuildModeBar
          save={save}
          selectedId={selectedFurniture}
          removeMode={removeMode}
          onSelectFurniture={(id) => {
            setSelectedFurniture(id);
            setRemoveMode(false);
            sound.click();
          }}
          onToggleRemove={() => {
            setRemoveMode((r) => !r);
            sound.click();
          }}
          onDone={() => {
            setBuildMode(false);
            sound.click();
          }}
        />
      )}

      {/* Context-sensitive Interact Prompt (desktop) */}
      {screen === 'PLAYING' && !buildMode && prompt && (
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
      {screen === 'PLAYING' && !buildMode && (
        <TouchControls
          language={lang}
          onMove={(x, y) => engineRef.current?.setVirtualDirection(x, y)}
          onAction={handleInteract}
          actionLabel={prompt?.label ?? null}
        />
      )}

      {/* Villager / Signpost / Interactive Choice Dialog */}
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

      {/* Timed Match-3 Alchemy Cauldron with live Homestead Buffs! */}
      {activeRecipe && (screen === 'MATCH3' || (screen === 'PAUSED' && returnToMatch3OnResume)) && (
        <Match3Overlay
          recipe={activeRecipe}
          relics={save.relics}
          bonusBrewSeconds={houseBuffs.bonusBrewSeconds}
          scoreBonusPct={houseBuffs.scoreBonusPct}
          language={lang}
          paused={screen === 'PAUSED'}
          onComplete={handleMatch3Complete}
          onClose={handleCloseMatch3}
        />
      )}

      {/* Satchel / Recipes / Quests / House Journal */}
      {screen === 'SATCHEL' && (
        <SatchelModal
          save={save}
          initialTab={journalTab}
          onBrew={(rid) => launchRecipe(rid)}
          onEatBread={handleEatBread}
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
          hasCrates={hasPuzzles}
          onSelectLanguage={(nextLang) => handleSelectLanguage(nextLang, false)}
          onResume={() => {
            sound.click();
            setScreen(returnToMatch3OnResume ? 'MATCH3' : 'PLAYING');
          }}
          onResetCrates={() => engineRef.current?.resetCratesInRegion()}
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
