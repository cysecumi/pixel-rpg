import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BuildModeBar,
  CityShopModal,
  DialogOverlay,
  FastTravelModal,
  LanguageSwitcher,
  MerchantModal,
  MiniMapWidget,
  PauseModal,
  PwaInstallButton,
  SatchelModal,
  ToolHotbar,
  TopHud,
  ToastStack,
  TouchControls,
  VictoryModal,
} from './components/HudOverlays';
import { Match3Overlay } from './components/Match3Overlay';
import { FerryModal, WorldMapModal } from './components/WorldMapModal';
import { sound } from './game/audio';
import {
  canAffordFurniture,
  canAffordHouseUpgrade,
  checkHouseTierUpgrade,
  CITY_SHOPS,
  computeHouseBuffs,
  createDefaultCityShopStocks,
  createInitialSave,
  deductFurnitureCost,
  FURNITURE,
  generateMerchantEvent,
  getHouseTier,
  hasIngredientsForRecipe,
  HERB_SELL_PRICES,
  HOUSE_TIER_UPGRADES,
  HOUSE_UPGRADES,
  isRecipeUnlocked,
  MATERIAL_SELL_PRICES,
  RECIPES,
  TOOL_LIST,
} from './game/data';
import {
  CITY_SHOP_UI,
  FURNITURE_TEXT,
  GATE_HINTS,
  getLocalizedNpcDialog,
  getLocalizedObjective,
  getNpcRumor,
  HOUSE_TIER_UI,
  INGREDIENT_TEXT,
  IRONCRAG_UI,
  LANGUAGE_META,
  LANGUAGE_ORDER,
  MATERIAL_TEXT,
  NPC_ROLES,
  RECIPE_TEXT,
  REGION_NAMES,
  SIGN_TEXTS,
  UI_TEXT,
  V2_UI,
  V3_UI,
  V4_UI,
  ZONE_SUBTITLES,
} from './game/i18n';
import { getBuildingInterior } from './game/buildingInteriors';
import {
  BOSS_GUARDIAN_CONFIG,
  BOSS_GUARDIAN_RECIPE,
  DUNGEON_FLAGS,
  DUNGEON_ROOMS,
  DUNGEON_TEXT,
  getDungeonRoom,
  isDungeonDoorOpen,
  isRuinMirrorSolved,
} from './game/dungeonData';
import { OverworldEngine3D, type InteractPrompt } from './game/overworld3d';
import { clearSave, hasSavedGame, loadSave, writeSave } from './game/storage';
import type {
  BossModeConfig,
  CityShopId,
  CityShopItem,
  CropPlot,
  DialogChoice,
  DialogPayload,
  FurnitureId,
  GameScreen,
  IngredientId,
  Language,
  Match3Result,
  MaterialId,
  MerchantStockItem,
  PlacedItem,
  RecipeId,
  RegionId,
  SaveState,
  ToastItem,
} from './game/types';
import type { FerryDockDef } from './game/worldChunks';
import { WORLD_MAP } from './game/worldMap';

export default function App() {
  const [hasSave, setHasSave] = useState<boolean>(() => hasSavedGame());
  const [save, setSave] = useState<SaveState>(() => loadSave() ?? createInitialSave());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [journalTab, setJournalTab] = useState<'recipes' | 'satchel' | 'quests' | 'house'>('recipes');
  const [prompt, setPrompt] = useState<InteractPrompt | null>(null);
  const [dialog, setDialog] = useState<DialogPayload | null>(null);
  const [activeRecipeId, setActiveRecipeId] = useState<RecipeId | null>(null);
  const [activeBossMode, setActiveBossMode] = useState<BossModeConfig | null>(null);
  const [activeShopId, setActiveShopId] = useState<CityShopId | null>(null);
  const [activeFerryId, setActiveFerryId] = useState<string | null>(null);
  const [returnToMatch3OnResume, setReturnToMatch3OnResume] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [zoneBanner, setZoneBanner] = useState<{ name: string; subtitle: string } | null>(null);

  // Build Mode state
  const [buildMode, setBuildMode] = useState(false);
  const [selectedFurniture, setSelectedFurniture] = useState<FurnitureId>('garden_lantern');
  const [removeMode, setRemoveMode] = useState(false);
  const [buildRotation, setBuildRotation] = useState<0 | 1 | 2 | 3>(0);
  const [buildElevation, setBuildElevation] = useState(0);
  const [cameraYawIndex, setCameraYawIndex] = useState<0 | 1 | 2 | 3>(0);
  const [webglLost, setWebglLost] = useState(false);
  const [touchControlsOn, setTouchControlsOn] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const stored = window.localStorage.getItem('hm_touch_controls_v1');
      if (stored === '1') return true;
      if (stored === '0') return false;
    } catch {
      // ignore storage failure
    }
    return window.innerWidth < 1024 || (navigator.maxTouchPoints ?? 0) > 0;
  });

  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<OverworldEngine3D | null>(null);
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
  const v4 = V4_UI[lang];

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
    const prev = saveRef.current;
    const eng = engineRef.current;
    const keepLivePos =
      eng &&
      next.mapScope === prev.mapScope &&
      next.playerX === prev.playerX &&
      next.playerY === prev.playerY;
    const pos = keepLivePos ? eng.getPlayerTransform() : null;
    const withBuffs: SaveState = {
      ...next,
      ...(pos ? { playerX: pos.x, playerY: pos.y, playerDir: pos.dir } : {}),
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

  // Build Mode Place / Remove handlers invoked by OverworldEngine3D raycast clicks
  const handleBuildPlace = useCallback(
    (tx: number, ty: number, rotation: 0 | 1 | 2 | 3 = 0, yLevel = 0) => {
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
        rotation,
        yLevel,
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
      // Remove top-most stacked piece first!
      const matches = list
        .filter((p) => p.x === tx && p.y === ty)
        .sort((a, b) => (b.yLevel ?? 0) - (a.yLevel ?? 0));
      const hit = matches[0];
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

  // Boot the live HD-2D Three.js World Engine in isolated empty div
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const engine = new OverworldEngine3D(mount, saveRef.current, {
      onStateChange: persistSave,
      onPromptChange: setPrompt,
      onToast: addToast,
      onZoneBanner: showZoneBanner,
      onBuildPlaceRequest: handleBuildPlace,
      onBuildRemoveRequest: handleBuildRemove,
      onWebglContextChange: setWebglLost,
      onCameraYawChange: setCameraYawIndex,
    });
    engineRef.current = engine;
    engine.start();
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [addToast, handleBuildPlace, handleBuildRemove, persistSave, showZoneBanner]);

  // Sync interactive flag, worldTime pause, build mode, rotation, elevation, and latest save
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

  useEffect(() => {
    engineRef.current?.setBuildRotation(buildRotation);
  }, [buildRotation]);

  useEffect(() => {
    engineRef.current?.setBuildElevation(buildElevation);
  }, [buildElevation]);

  // Auto-turn off build mode if player leaves Homestead/Interior
  const canBuildHere =
    save.mapScope === 'homestead_int' ||
    (save.mapScope === 'overworld' && save.zone === 'player_homestead');
  useEffect(() => {
    if (!canBuildHere && buildMode) {
      setBuildMode(false);
    }
  }, [buildMode, canBuildHere]);

  const handleToggleTouchControls = useCallback(() => {
    sound.unlock();
    sound.click();
    setTouchControlsOn((prev) => {
      const next = !prev;
      if (!next) {
        engineRef.current?.setVirtualDirection(0, 0);
      }
      try {
        window.localStorage.setItem('hm_touch_controls_v1', next ? '1' : '0');
      } catch {
        // ignore storage failure
      }
      return next;
    });
  }, []);

  const handleToggleBuild = useCallback(() => {
    sound.unlock();
    const cur = saveRef.current;
    const allowed =
      cur.mapScope === 'homestead_int' ||
      (cur.mapScope === 'overworld' && cur.zone === 'player_homestead');
    if (!allowed) {
      sound.invalidSwap();
      addToast(
        cur.language === 'id'
          ? 'Mode Bangun hanya bisa digunakan di Lahan Rumah atau dalam pondokmu!'
          : cur.language === 'ja-ro'
          ? 'Kenchiku mode wa ie no naka ka niwa de tsukaeru yo!'
          : 'Build Mode works inside your Player Homestead or cottage interior!',
        'info'
      );
      return;
    }
    sound.click();
    setBuildMode((b) => !b);
  }, [addToast]);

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
    setActiveBossMode(null);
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
      merchant: generateMerchantEvent(nextDay, 6),
      cityShopStocks: createDefaultCityShopStocks(),
      worldTime: { ...curr.worldTime, day: nextDay, hour: 6, minute: 0 },
      house: { ...curr.house, crops: nextCrops },
    });
    sound.sleep();
    addToast(V2_UI[curr.language].sleepToast(nextDay), 'success');
    setDialog(null);
    setScreen('PLAYING');
  }, [addToast, persistSave]);

  const handleFastTravel = useCallback(
    (regionId: RegionId, waystoneId?: string) => {
      const ws =
        (waystoneId ? WORLD_MAP.waystones.find((w) => w.id === waystoneId) : undefined) ??
        WORLD_MAP.waystones.find((w) => w.regionId === regionId);
      if (!ws) return;
      const curr = saveRef.current;
      sound.warp();
      engineRef.current?.teleportTo(ws.spawnX, ws.spawnY, 'down', 'overworld');
      persistSave({
        ...curr,
        mapScope: 'overworld',
        activeBuildingId: undefined,
        zone: regionId,
        playerX: ws.spawnX,
        playerY: ws.spawnY,
        playerDir: 'down',
      });
      setBuildMode(false);
      setScreen('PLAYING');
      if (ws.id === 'ws_ironcrag_city') {
        showZoneBanner(IRONCRAG_UI[curr.language].cityName, IRONCRAG_UI[curr.language].citySubtitle);
      } else {
        showZoneBanner(REGION_NAMES[curr.language][regionId], ZONE_SUBTITLES[curr.language][regionId]);
      }
    },
    [persistSave, showZoneBanner]
  );

  const handleSailFerry = useCallback(
    (dock: FerryDockDef) => {
      const curr = saveRef.current;
      sound.water();
      sound.warp();
      engineRef.current?.teleportTo(dock.spawnX, dock.spawnY, 'down', 'overworld');
      const unlockedWaystones = curr.unlockedWaystones.includes(dock.regionId)
        ? curr.unlockedWaystones
        : [...curr.unlockedWaystones, dock.regionId];
      persistSave({
        ...curr,
        mapScope: 'overworld',
        activeBuildingId: undefined,
        zone: dock.regionId,
        playerX: dock.spawnX,
        playerY: dock.spawnY,
        playerDir: 'down',
        unlockedWaystones,
      });
      engineRef.current?.spawnCelebrationBurst(dock.spawnX, dock.spawnY, '#8cd8ff', 16);
      setBuildMode(false);
      setActiveFerryId(null);
      setScreen('PLAYING');
      showZoneBanner(REGION_NAMES[curr.language][dock.regionId], ZONE_SUBTITLES[curr.language][dock.regionId]);
    },
    [persistSave, showZoneBanner]
  );

  const handleBuyMerchantItem = useCallback(
    (item: MerchantStockItem) => {
      const curr = saveRef.current;
      if (!curr.merchant?.active) return;
      const slot = curr.merchant.stock.find((s) => s.id === item.id);
      if (!slot || slot.stock <= 0) return;
      if (curr.coins < slot.price) {
        addToast(
          curr.language === 'id' ? 'Koin tidak cukup!' : curr.language === 'ja-ro' ? 'Coin ga tarinai!' : 'Not enough coins!',
          'warn'
        );
        sound.invalidSwap();
        return;
      }

      let herbs = curr.herbs;
      let materials = curr.materials;
      let seeds = curr.seeds;
      let bread = curr.bread;
      let label = '';

      if (slot.kind === 'herb' && slot.itemId) {
        const hid = slot.itemId as IngredientId;
        herbs = { ...herbs, [hid]: (herbs[hid] ?? 0) + slot.amount };
        label = `+${slot.amount} ${INGREDIENT_TEXT[curr.language][hid].name}`;
      } else if (slot.kind === 'material' && slot.itemId) {
        const mid = slot.itemId as MaterialId;
        materials = { ...materials, [mid]: (materials[mid] ?? 0) + slot.amount };
        label = `+${slot.amount} ${MATERIAL_TEXT[curr.language][mid]}`;
      } else if (slot.kind === 'seed' && slot.itemId) {
        const sid = slot.itemId as IngredientId;
        seeds = { ...seeds, [sid]: (seeds[sid] ?? 0) + slot.amount };
        label = `+${slot.amount} ${INGREDIENT_TEXT[curr.language][sid].name} ${V3_UI[curr.language].seedSuffix}`;
      } else if (slot.kind === 'bread') {
        bread += slot.amount;
        label = `+${slot.amount} ${V2_UI[curr.language].breadLabel}`;
      }

      const nextStock = curr.merchant.stock.map((s) =>
        s.id === slot.id ? { ...s, stock: Math.max(0, s.stock - 1) } : s
      );
      persistSave({
        ...curr,
        coins: curr.coins - slot.price,
        herbs,
        materials,
        seeds,
        bread,
        merchant: { ...curr.merchant, stock: nextStock },
      });
      sound.coin();
      engineRef.current?.spawnFloatingText(curr.playerX, curr.playerY, `-${slot.price}`, '#ff9e82');
      addToast(label, 'success');
    },
    [addToast, persistSave]
  );

  const handleBuyCityShopItem = useCallback(
    (shopId: CityShopId, item: CityShopItem) => {
      const curr = saveRef.current;
      const curLang = curr.language;
      const shopStocks = curr.cityShopStocks?.[shopId] ?? {};
      const remaining = shopStocks[item.id] ?? item.dailyStock;
      if (remaining <= 0) return;
      if (curr.coins < item.price) {
        addToast(CITY_SHOP_UI[curLang].notEnoughCoins, 'warn');
        sound.invalidSwap();
        return;
      }

      let herbs = curr.herbs;
      let materials = curr.materials;
      let seeds = curr.seeds;
      let bread = curr.bread;
      let label = '';

      if (item.kind === 'herb' && item.itemId) {
        const hid = item.itemId as IngredientId;
        herbs = { ...herbs, [hid]: (herbs[hid] ?? 0) + item.amount };
        label = `+${item.amount} ${INGREDIENT_TEXT[curLang][hid].name}`;
      } else if (item.kind === 'material' && item.itemId) {
        const mid = item.itemId as MaterialId;
        materials = { ...materials, [mid]: (materials[mid] ?? 0) + item.amount };
        label = `+${item.amount} ${MATERIAL_TEXT[curLang][mid]}`;
      } else if (item.kind === 'seed' && item.itemId) {
        const sid = item.itemId as IngredientId;
        seeds = { ...seeds, [sid]: (seeds[sid] ?? 0) + item.amount };
        label = `+${item.amount} ${INGREDIENT_TEXT[curLang][sid].name} ${V3_UI[curLang].seedSuffix}`;
      } else {
        bread += item.amount;
        label = `+${item.amount} ${V2_UI[curLang].breadLabel}`;
      }

      persistSave({
        ...curr,
        coins: curr.coins - item.price,
        herbs,
        materials,
        seeds,
        bread,
        cityShopStocks: {
          ...curr.cityShopStocks,
          [shopId]: {
            ...shopStocks,
            [item.id]: Math.max(0, remaining - 1),
          },
        },
      });
      sound.coin();
      engineRef.current?.spawnFloatingText(curr.playerX, curr.playerY, `-${item.price}`, '#ff9e82');
      addToast(label, 'success');
    },
    [addToast, persistSave]
  );

  const handleSellCityShopItem = useCallback(
    (kind: 'herb' | 'material', itemId: IngredientId | MaterialId, qty: number) => {
      const curr = saveRef.current;
      const curLang = curr.language;
      if (qty <= 0) return;

      if (kind === 'herb') {
        const hid = itemId as IngredientId;
        const owned = curr.herbs[hid] ?? 0;
        const sellQty = Math.min(owned, qty);
        if (sellQty <= 0) return;
        const total = HERB_SELL_PRICES[hid] * sellQty;
        persistSave({
          ...curr,
          coins: curr.coins + total,
          herbs: { ...curr.herbs, [hid]: owned - sellQty },
        });
        sound.coin();
        engineRef.current?.spawnCelebrationBurst(curr.playerX, curr.playerY, '#ffd859', 10);
        engineRef.current?.spawnFloatingText(curr.playerX, curr.playerY, `+${total}`, '#ffd859');
        addToast(
          `+${total} ${CITY_SHOP_UI[curLang].currencyName} · ${INGREDIENT_TEXT[curLang][hid].name} ×${sellQty}`,
          'success'
        );
      } else {
        const mid = itemId as MaterialId;
        const owned = curr.materials[mid] ?? 0;
        const sellQty = Math.min(owned, qty);
        if (sellQty <= 0) return;
        const total = MATERIAL_SELL_PRICES[mid] * sellQty;
        persistSave({
          ...curr,
          coins: curr.coins + total,
          materials: { ...curr.materials, [mid]: owned - sellQty },
        });
        sound.coin();
        engineRef.current?.spawnCelebrationBurst(curr.playerX, curr.playerY, '#ffd859', 10);
        engineRef.current?.spawnFloatingText(curr.playerX, curr.playerY, `+${total}`, '#ffd859');
        addToast(
          `+${total} ${CITY_SHOP_UI[curLang].currencyName} · ${MATERIAL_TEXT[curLang][mid]} ×${sellQty}`,
          'success'
        );
      }
    },
    [addToast, persistSave]
  );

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
            sound.coin();
            engineRef.current?.spawnFloatingText(s.playerX, s.playerY, '-20', '#ff9e82');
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
            sound.coin();
            engineRef.current?.spawnFloatingText(s.playerX, s.playerY, '-15', '#ff9e82');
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
            sound.coin();
            engineRef.current?.spawnFloatingText(s.playerX, s.playerY, '-30', '#ff9e82');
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
            sound.coin();
            engineRef.current?.spawnFloatingText(s.playerX, s.playerY, '-40', '#ff9e82');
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
                addToast(`${needStr}, ${upgCheck.coinCost} ${CITY_SHOP_UI[curLang].currencyName}`, 'warn');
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
              engineRef.current?.spawnFloatingText(s.playerX, s.playerY, `-${upgCheck.coinCost}`, '#ff9e82');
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

    if (current.kind === 'merchant') {
      sound.merchantBell();
      setScreen('MERCHANT');
      return;
    }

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
          engineRef.current?.spawnCelebrationBurst(puz.x, puz.y, '#ffe582', 24);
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
        engineRef.current?.spawnCelebrationBurst(puz.x, puz.y, '#8cd8ff', 20);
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

    // Enterable Building Doors, Exits & Interior Props (Castle Throne, Bakery Oven, Cauldron, etc.)
    if (current.kind === 'building_door' && current.buildingId) {
      engineRef.current?.enterBuilding(current.buildingId);
      return;
    }
    if (current.kind === 'building_exit') {
      engineRef.current?.exitBuilding();
      return;
    }
    if (current.kind === 'interior_npc' && current.interiorNpc) {
      const npc = current.interiorNpc;
      openDialog({
        speaker: npc.name[curLang],
        role: npc.role[curLang],
        npcId: npc.id,
        lines: npc.lines[curLang],
      });
      return;
    }
    if (current.kind === 'house_alchemy') {
      sound.click();
      setJournalTab('recipes');
      setScreen('SATCHEL');
      return;
    }
    if (current.kind === 'dungeon_door' && current.dungeonDoor) {
      const d = current.dungeonDoor;
      if (!isDungeonDoorOpen(d, curSave)) {
        sound.invalidSwap();
        addToast(d.lockedHint?.[curLang] ?? DUNGEON_TEXT[curLang].leverNeedPlate, 'warn');
        return;
      }
      if (d.toRoom === 'overworld') {
        engineRef.current?.exitDungeon();
      } else {
        engineRef.current?.enterDungeon(d.toRoom, d.spawnX, d.spawnY, d.spawnDir);
      }
      return;
    }
    if (current.kind === 'dungeon_lever') {
      const dt = DUNGEON_TEXT[curLang];
      if (curSave.flags[DUNGEON_FLAGS.entryCleared]) {
        addToast(dt.leverOpened, 'info');
        return;
      }
      const cratePos = curSave.cratePositions.rd_crate_1 ?? { x: 3, y: 4 };
      const plate = DUNGEON_ROOMS.ruin_entry.plates?.[0];
      const onPlate = plate && Math.round(cratePos.x) === plate.x && Math.round(cratePos.y) === plate.y;
      if (!onPlate) {
        sound.invalidSwap();
        addToast(dt.leverNeedPlate, 'warn');
        return;
      }
      persistSave({ ...curSave, flags: { ...curSave.flags, [DUNGEON_FLAGS.entryCleared]: true } });
      sound.gateOpen();
      engineRef.current?.triggerSealFlash('#ffe57a');
      addToast(dt.leverOpened, 'success');
      return;
    }
    if (current.kind === 'dungeon_torch' && current.dungeonTorch) {
      const dt = DUNGEON_TEXT[curLang];
      const t = current.dungeonTorch;
      if (curSave.flags[DUNGEON_FLAGS.torchCleared] || curSave.flags[t.flag]) {
        addToast(dt.torchAlreadyLit, 'info');
        return;
      }
      const torches = DUNGEON_ROOMS.ruin_torch.sequenceTorches ?? [];
      const expectedOrder = torches.filter((item) => curSave.flags[item.flag]).length + 1;
      if (t.order === expectedOrder) {
        const nextFlags: Record<string, boolean> = { ...curSave.flags, [t.flag]: true };
        if (t.order === 4) {
          nextFlags[DUNGEON_FLAGS.torchCleared] = true;
          sound.gateOpen();
          sound.victory();
          engineRef.current?.triggerSealFlash('#4da6ff');
          addToast(dt.torchSolved, 'success');
        } else {
          sound.plateClick();
          engineRef.current?.triggerSealFlash('#80e5ff');
        }
        persistSave({ ...curSave, flags: nextFlags });
      } else {
        const resetFlags: Record<string, boolean> = { ...curSave.flags };
        torches.forEach((item) => {
          resetFlags[item.flag] = false;
        });
        sound.invalidSwap();
        persistSave({ ...curSave, flags: resetFlags });
        addToast(dt.torchWrongOrder, 'warn');
      }
      return;
    }
    if (current.kind === 'dungeon_mirror' && current.dungeonMirror) {
      const dt = DUNGEON_TEXT[curLang];
      const m = current.dungeonMirror;
      const curState = curSave.puzzleStates[m.id] ?? m.defaultState;
      const nextState = (curState + 1) % 4;
      const nextPuzzleStates = { ...curSave.puzzleStates, [m.id]: nextState };
      let nextFlags = curSave.flags;
      const candidate: SaveState = { ...curSave, puzzleStates: nextPuzzleStates };
      if (!curSave.flags[DUNGEON_FLAGS.mirrorCleared] && isRuinMirrorSolved(candidate)) {
        nextFlags = { ...curSave.flags, [DUNGEON_FLAGS.mirrorCleared]: true };
        sound.gateOpen();
        sound.victory();
        engineRef.current?.triggerSealFlash('#ffe566');
        addToast(dt.mirrorSolved, 'success');
      } else {
        sound.click();
      }
      persistSave({ ...curSave, puzzleStates: nextPuzzleStates, flags: nextFlags });
      return;
    }
    if (current.kind === 'dungeon_receptor') {
      const dt = DUNGEON_TEXT[curLang];
      addToast(curSave.flags[DUNGEON_FLAGS.mirrorCleared] ? dt.mirrorSolved : dt.receptorHint, 'info');
      return;
    }
    if (current.kind === 'dungeon_chest' && current.dungeonChest) {
      const dt = DUNGEON_TEXT[curLang];
      const ch = current.dungeonChest;
      if (!curSave.flags[DUNGEON_FLAGS.bossDefeated]) {
        sound.invalidSwap();
        addToast(dt.bossLockedChestToast, 'warn');
        return;
      }
      if (curSave.flags[ch.flag]) {
        addToast(dt.chestEmpty, 'info');
        return;
      }
      const nextFlags = { ...curSave.flags, [ch.flag]: true };
      sound.victory();
      engineRef.current?.triggerSealFlash('#ffe885');
      if (ch.id === 'ruin_chest_left') {
        persistSave({
          ...curSave,
          flags: nextFlags,
          coins: curSave.coins + 120,
          materials: {
            ...curSave.materials,
            glass_shard: (curSave.materials.glass_shard ?? 0) + 4,
            iron_hinge: (curSave.materials.iron_hinge ?? 0) + 3,
          },
        });
        addToast(dt.chestLeftReward, 'success');
      } else {
        const missingRelic = !curSave.relics.includes('brass_hourglass')
          ? 'brass_hourglass'
          : !curSave.relics.includes('whisk_charm')
          ? 'whisk_charm'
          : null;
        persistSave({
          ...curSave,
          flags: nextFlags,
          coins: missingRelic ? curSave.coins : curSave.coins + 150,
          relics: missingRelic ? [...curSave.relics, missingRelic] : curSave.relics,
          herbs: {
            ...curSave.herbs,
            star_blossom: (curSave.herbs.star_blossom ?? 0) + 2,
            river_crystal: (curSave.herbs.river_crystal ?? 0) + 2,
          },
        });
        addToast(missingRelic ? dt.chestRightRewardRelic : dt.chestRightRewardCoins, 'success');
      }
      return;
    }
    if (current.kind === 'dungeon_golem') {
      const dt = DUNGEON_TEXT[curLang];
      const defeated = Boolean(curSave.flags[DUNGEON_FLAGS.bossDefeated]);
      openDialog({
        speaker: 'Stone Guardian Golem',
        role: dt.dungeonName,
        lines: defeated ? dt.golemDefeatedLines : dt.golemLines,
        choices: defeated
          ? [
              {
                label: curV2.choiceClose,
                onSelect: () => {
                  setDialog(null);
                  setScreen('PLAYING');
                },
              },
            ]
          : [
              {
                label: dt.bossChallengeBtn,
                tone: 'amber',
                onSelect: () => {
                  sound.click();
                  setDialog(null);
                  setActiveRecipeId(null);
                  setActiveBossMode(BOSS_GUARDIAN_CONFIG);
                  setScreen('MATCH3');
                },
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
    if (current.kind === 'building_prop' && current.buildingInteract) {
      const it = current.buildingInteract;
      if (it.action === 'dialog') {
        openDialog({
          speaker: it.speaker?.[curLang] ?? 'Briarbrook',
          lines: it.lines?.[curLang] ?? [],
        });
        return;
      }
      if (it.action === 'rest') {
        persistSave({ ...curSave, stamina: Math.min(curSave.maxStamina, curSave.stamina + 35) });
        sound.gift();
        addToast('+35 Stamina', 'success');
        if (it.lines?.[curLang]?.length) {
          openDialog({
            speaker: it.speaker?.[curLang] ?? it.label[curLang],
            lines: it.lines[curLang],
          });
        }
        return;
      }
      if (it.action === 'sleep_prompt') {
        openDialog({
          speaker: it.label[curLang],
          lines: [
            curLang === 'id'
              ? 'Istirahat sampai pukul 06:00 besok? Stamina pulih 100%, tanaman tumbuh, dan kayu/batu tumbuh kembali.'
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
      if (it.action === 'bake_bread') {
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
      if (it.action === 'brew_salve') {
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
    }

    // Stations
    if (current.kind === 'station' && current.station) {
      const st = current.station;
      if (st.kind === 'dungeon_portal') {
        engineRef.current?.enterDungeon('ruin_entry', 5.5, 7.5, 'up');
        return;
      }
      if (st.kind === 'city_shop' && st.shopId && CITY_SHOPS[st.shopId]) {
        sound.merchantBell();
        setActiveShopId(st.shopId);
        setScreen('CITY_SHOP');
        return;
      }
      if (st.kind === 'waystone') {
        sound.click();
        setScreen('FAST_TRAVEL');
        return;
      }
      if (st.kind === 'ferry_dock') {
        sound.water();
        setActiveFerryId(st.id);
        setScreen('FERRY');
        return;
      }
      if (st.kind === 'royal_banner') {
        openDialog({
          speaker: curLang === 'id' ? 'Panji Kerajaan Crownport' : curLang === 'ja-ro' ? 'Crownport no Hata' : 'Crownport Royal Banner',
          lines: [
            curLang === 'id'
              ? 'Bendera emas berkibar menyambut apoteker, pengelana, dan karavan Marco dari seluruh penjuru negeri.'
              : curLang === 'ja-ro'
              ? 'Ougon no hata ga outo no minato to mori wo musunde iru.'
              : 'Gold-trimmed banners welcome apothecaries, rangers, and Marco’s caravan from across the realm.',
          ],
        });
        return;
      }
      if (st.kind === 'house_door') {
        engineRef.current?.enterHouse();
        return;
      }
      if (st.kind === 'house_exit') {
        engineRef.current?.exitHouse();
        return;
      }
      if (st.kind === 'house_sign') {
        const tierUi = HOUSE_TIER_UI[curLang];
        const tier = getHouseTier(curSave);
        const buffs = computeHouseBuffs(curSave);
        const lines: string[] = [
          tierUi.boardHint,
          `${curV2.houseBuffs}: +${buffs.bonusBrewSeconds}${curT.m3SecUnit} timer · +${buffs.scoreBonusPct}% score.`,
        ];
        const choices: Array<{ label: string; tone?: 'default' | 'primary' | 'amber' | 'green'; onSelect: () => void }> = [];

        if (tier < 3) {
          const nextTier = (tier + 1) as 2 | 3;
          const cfg = HOUSE_TIER_UPGRADES[nextTier];
          const check = checkHouseTierUpgrade(curSave, nextTier);
          const costStr = Object.entries(cfg.cost)
            .map(([m, q]) => `${q} ${MATERIAL_TEXT[curLang][m as MaterialId]}`)
            .join(', ');
          lines.push(nextTier === 2 ? tierUi.tier2UnlockedLine : tierUi.tier3UnlockedLine);
          lines.push(`${tierUi.costLabel}: ${costStr}, ${cfg.coins} ${CITY_SHOP_UI[curLang].currencyName}.`);
          if (cfg.requiresRelic) {
            lines.push(check.missingRelic ? tierUi.relicReq : tierUi.relicOwned);
          }

          choices.push({
            label: check.ok ? tierUi.upgradeBtn(nextTier, cfg.coins) : tierUi.lockedBtn(nextTier),
            tone: check.ok ? 'green' : 'default',
            onSelect: () => {
              const s = saveRef.current;
              const liveCheck = checkHouseTierUpgrade(s, nextTier);
              if (!liveCheck.ok) {
                const missingParts: string[] = [];
                liveCheck.missingMaterials.forEach(({ id, need, have }) => {
                  missingParts.push(`${MATERIAL_TEXT[curLang][id]} (${have}/${need})`);
                });
                if (s.coins < liveCheck.coinCost) {
                  missingParts.push(`${CITY_SHOP_UI[curLang].currencyName} (${s.coins}/${liveCheck.coinCost})`);
                }
                if (liveCheck.missingRelic) {
                  missingParts.push(tierUi.relicMissingHint);
                }
                addToast(tierUi.missingMaterialsToast(missingParts.join(', ')), 'warn');
                sound.invalidSwap();
                return;
              }
              const materials = { ...s.materials };
              Object.entries(cfg.cost).forEach(([m, q]) => {
                materials[m as MaterialId] = Math.max(0, materials[m as MaterialId] - (q ?? 0));
              });
              persistSave({
                ...s,
                coins: s.coins - liveCheck.coinCost,
                materials,
                houseTier: nextTier,
              });
              sound.victory();
              engineRef.current?.spawnFloatingText(s.playerX, s.playerY, `-${liveCheck.coinCost}`, '#ff9e82');
              addToast(tierUi.upgradedToast(nextTier), 'success');
              setDialog(null);
              setScreen('PLAYING');
            },
          });
        } else {
          lines.push(tierUi.maxTierText);
        }

        choices.push({
          label: curV2.choiceClose,
          onSelect: () => {
            setDialog(null);
            setScreen('PLAYING');
          },
        });

        openDialog({
          speaker: tierUi.tierName[tier],
          role: tierUi.tierBuff[tier],
          lines,
          choices,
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
      if (st.kind === 'hot_spring') {
        persistSave({ ...curSave, stamina: curSave.maxStamina });
        sound.water();
        sound.gift();
        engineRef.current?.spawnCelebrationBurst(st.x, st.y, '#88f2ee', 18);
        addToast(V4_UI[curLang].hotSpringToast, 'success');
        return;
      }
      if (st.kind === 'lighthouse') {
        openDialog({
          speaker: curLang === 'id' ? 'Mercusuar Pelabuhan Cahaya' : curLang === 'ja-ro' ? 'Minato no Toudai' : 'Sunlit Harbor Lighthouse',
          lines: V4_UI[curLang].lighthouseLines,
        });
        return;
      }
      if (st.kind === 'mine_arch') {
        openDialog({
          speaker: curLang === 'id' ? 'Gerbang Tambang Kristal' : curLang === 'ja-ro' ? 'Suishou Kouzan' : 'Crystal Mine Entrance',
          lines: V4_UI[curLang].mineLines,
        });
        return;
      }
      if (st.kind === 'torii_gate') {
        openDialog({
          speaker: curLang === 'id' ? 'Gerbang Torii Sakura' : curLang === 'ja-ro' ? 'Sakura no Torii' : 'Sakura Torii Gate',
          lines: V4_UI[curLang].toriiLines,
        });
        return;
      }
      if (st.kind === 'sailboat') {
        openDialog({
          speaker: curLang === 'id' ? 'Perahu Layar Dermaga' : curLang === 'ja-ro' ? 'Minato no Hansen' : 'Harbor Sailboat',
          lines: V4_UI[curLang].sailboatLines,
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
        if (screenRef.current === 'PLAYING') {
          setBuildMode(false);
          setScreen('WORLD_MAP');
          sound.click();
        } else if (screenRef.current === 'WORLD_MAP') {
          setScreen('PLAYING');
          sound.click();
        }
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
        } else if (
          screenRef.current === 'SATCHEL' ||
          screenRef.current === 'FAST_TRAVEL' ||
          screenRef.current === 'WORLD_MAP' ||
          screenRef.current === 'FERRY' ||
          screenRef.current === 'MERCHANT' ||
          screenRef.current === 'CITY_SHOP'
        ) {
          setActiveShopId(null);
          setActiveFerryId(null);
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
            (saveRef.current.mapScope === 'overworld' && saveRef.current.zone === 'player_homestead');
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
        if (e.code === 'KeyQ') {
          engineRef.current?.rotateCamera(-1);
          return;
        }
        if (e.code === 'KeyE') {
          engineRef.current?.rotateCamera(1);
          return;
        }
        if (e.code === 'KeyF' || e.code === 'Space' || e.code === 'Enter') {
          handleInteract();
          return;
        }
        if (buildModeRef.current) {
          if (e.code === 'KeyR') {
            setBuildRotation((r) => ((r + 1) % 4) as 0 | 1 | 2 | 3);
            sound.click();
            return;
          }
          if (e.code === 'BracketRight') {
            setBuildElevation((lv) => Math.min(3, lv + 1));
            sound.click();
            return;
          }
          if (e.code === 'BracketLeft') {
            setBuildElevation((lv) => Math.max(0, lv - 1));
            sound.click();
            return;
          }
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

      if (result.isBoss && result.bossDefeated) {
        const missingRelic = !curr.relics.includes('brass_hourglass')
          ? 'brass_hourglass'
          : !curr.relics.includes('whisk_charm')
          ? 'whisk_charm'
          : null;
        const next: SaveState = {
          ...curr,
          coins: curr.coins + BOSS_GUARDIAN_RECIPE.coinReward,
          relics: missingRelic ? [...curr.relics, missingRelic] : curr.relics,
          flags: {
            ...curr.flags,
            [DUNGEON_FLAGS.bossDefeated]: true,
            [DUNGEON_FLAGS.blueprintManorT3]: true,
          },
        };
        persistSave(next);
        engineRef.current?.triggerSealFlash('#ffe885');
        engineRef.current?.spawnCelebrationBurst(curr.playerX, curr.playerY, '#d18cff', 28);
        engineRef.current?.spawnFloatingText(
          curr.playerX,
          curr.playerY,
          `+${BOSS_GUARDIAN_RECIPE.coinReward}`,
          '#ffd859'
        );
        addToast(DUNGEON_TEXT[curr.language].bossDefeatedToast, 'success');
        return;
      }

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
      engineRef.current?.spawnFloatingText(curr.playerX, curr.playerY, `+${recipe.coinReward}`, '#ffd859');
      const recipeName = RECIPE_TEXT[curr.language][result.recipeId].name;
      addToast(UI_TEXT[curr.language].toastBrewed(recipeName, recipe.coinReward), 'success');
    },
    [addToast, persistSave]
  );

  const handleCloseMatch3 = useCallback(() => {
    const justBeatClimax =
      !activeBossMode &&
      activeRecipeId === 'festival_elixir' &&
      saveRef.current.festivalComplete &&
      !saveRef.current.flags.victory_seen;

    setActiveBossMode(null);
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
  }, [activeBossMode, activeRecipeId, persistSave]);

  const handleStartNewGame = () => {
    sound.unlock();
    sound.click();
    const keepLang = saveRef.current.language;
    clearSave();
    const fresh = { ...createInitialSave(), language: keepLang };
    engineRef.current?.teleportTo(fresh.playerX, fresh.playerY, fresh.playerDir, fresh.mapScope);
    persistSave(fresh);
    setHasSave(true);
    setBuildMode(false);
    setActiveBossMode(null);
    setActiveRecipeId(null);
    setDialog(null);
    setScreen('PLAYING');
    showZoneBanner(REGION_NAMES[keepLang][fresh.zone], ZONE_SUBTITLES[keepLang][fresh.zone]);
  };

  const handleContinueGame = () => {
    sound.unlock();
    sound.click();
    const loaded = loadSave() ?? createInitialSave();
    engineRef.current?.teleportTo(loaded.playerX, loaded.playerY, loaded.playerDir, loaded.mapScope);
    setSave(loaded);
    saveRef.current = loaded;
    setBuildMode(false);
    setScreen('PLAYING');
    const bDef =
      loaded.mapScope === 'building_int' ? getBuildingInterior(loaded.activeBuildingId) : null;
    const dDef =
      loaded.mapScope === 'dungeon' ? getDungeonRoom(loaded.activeDungeonRoomId) : null;
    showZoneBanner(
      dDef
        ? dDef.title[loaded.language]
        : bDef
        ? bDef.title[loaded.language]
        : REGION_NAMES[loaded.language][loaded.zone],
      dDef
        ? dDef.subtitle[loaded.language]
        : bDef
        ? bDef.subtitle[loaded.language]
        : ZONE_SUBTITLES[loaded.language][loaded.zone]
    );
  };

  const objective = getLocalizedObjective(save, lang);
  const activeRecipe = activeRecipeId ? RECIPES[activeRecipeId] : null;
  const houseBuffs = computeHouseBuffs(save);
  const hasPuzzles = engineRef.current?.hasPuzzlesInCurrentRegion() ?? false;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#1b2b20]">
      {/* Live Seamless HD-2D 3D World Mount (isolated from React re-renders) */}
      <div
        ref={mountRef}
        onPointerMove={(e) => engineRef.current?.handleCanvasPointerMove(e.clientX, e.clientY)}
        onPointerDown={(e) => engineRef.current?.handleCanvasPointerDown(e.clientX, e.clientY)}
        className={`relative w-full h-full ${buildMode ? 'cursor-crosshair' : ''}`}
        aria-label="Hearth and Mortar: Briarbrook 3D world"
      />

      {webglLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e140e]/92 p-4">
          <div className="pixel-panel max-w-[380px] p-5 text-center">
            <h2 className="text-xl font-bold text-[#2e2017] mb-2">{v4.webglLostTitle}</h2>
            <p className="text-sm text-[#4f3b2c]">{v4.webglLostDesc}</p>
          </div>
        </div>
      )}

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
              Briarbrook &amp; Crownport · HD-2D 3D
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

            <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
              <LanguageSwitcher
                language={lang}
                onSelect={(nextLang) => handleSelectLanguage(nextLang, false)}
                compact
              />
              <PwaInstallButton language={lang} />
            </div>

            <div className="pt-3 border-t-2 border-[#d9c69e] text-xs text-[#654f3d] flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span>{t.ctrlMove}</span>
              <span aria-hidden="true">·</span>
              <span>{v4.ctrlRotate}</span>
              <span aria-hidden="true">·</span>
              <span>{v4.ctrlAct3d}</span>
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
          touchControlsOn={touchControlsOn}
          onToggleTouchControls={handleToggleTouchControls}
          onToggleBuild={handleToggleBuild}
          onOpenSatchel={() => {
            sound.click();
            setJournalTab('recipes');
            setScreen('SATCHEL');
          }}
          onOpenWorldMap={() => {
            sound.click();
            setBuildMode(false);
            setScreen('WORLD_MAP');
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

      {/* Live Pixel Minimap + Q/E 3D Camera Compass */}
      {screen === 'PLAYING' && !buildMode && (
        <MiniMapWidget
          engineRef={engineRef}
          language={lang}
          zone={save.zone}
          cameraYawIndex={cameraYawIndex}
          onRotateCamera={(step) => engineRef.current?.rotateCamera(step)}
          onOpenWorldMap={() => {
            sound.click();
            setScreen('WORLD_MAP');
          }}
        />
      )}

      {/* Tool Hotbar (desktop, hidden when touch controls occupy bottom-left) */}
      {screen === 'PLAYING' && !buildMode && !touchControlsOn && (
        <ToolHotbar
          save={save}
          onSelectTool={(tool) => {
            persistSave({ ...saveRef.current, activeTool: tool });
            sound.click();
          }}
          onEatBread={handleEatBread}
        />
      )}

      {/* Homestead 3D Stackable Build Mode Bar */}
      {screen === 'PLAYING' && buildMode && (
        <BuildModeBar
          save={save}
          selectedId={selectedFurniture}
          removeMode={removeMode}
          rotation={buildRotation}
          elevation={buildElevation}
          onSelectFurniture={(id) => {
            setSelectedFurniture(id);
            setRemoveMode(false);
            sound.click();
          }}
          onRotate={() => {
            setBuildRotation((r) => ((r + 1) % 4) as 0 | 1 | 2 | 3);
            sound.click();
          }}
          onElevationChange={(lv) => {
            setBuildElevation(lv);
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

      {/* Context-sensitive Interact Prompt (desktop, hidden when touch controls show big F button) */}
      {screen === 'PLAYING' && !buildMode && !touchControlsOn && prompt && (
        <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 hidden lg:block">
          <button
            type="button"
            onClick={handleInteract}
            className="pixel-btn bg-[#e59a24] text-[#fffdf5] px-4 py-2 text-sm font-bold flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <span className="font-mono text-xs bg-[#2e1f16]/80 px-1.5 py-0.5 text-[#ffe285]">
              F
            </span>
            <span>{prompt.label}</span>
          </button>
        </div>
      )}

      {/* Phone & Tablet Touch Controls (toggleable from TopHud) */}
      {screen === 'PLAYING' && !buildMode && touchControlsOn && (
        <TouchControls
          language={lang}
          canBuildHere={canBuildHere}
          onMove={(x, y) => engineRef.current?.setVirtualDirection(x, y)}
          onAction={handleInteract}
          onRotateCamera={(step) => engineRef.current?.rotateCamera(step)}
          onOpenSatchel={() => {
            sound.click();
            setJournalTab('recipes');
            setScreen('SATCHEL');
          }}
          onToggleBuild={handleToggleBuild}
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

      {/* Timed Match-3 Alchemy Cauldron & Boss Altar with live Homestead Buffs! */}
      {(activeBossMode || activeRecipe) && (screen === 'MATCH3' || (screen === 'PAUSED' && returnToMatch3OnResume)) && (
        <Match3Overlay
          recipe={activeBossMode ? BOSS_GUARDIAN_RECIPE : activeRecipe!}
          bossMode={activeBossMode ?? undefined}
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

      {/* Fast-Travel Waystones Modal */}
      {screen === 'FAST_TRAVEL' && (
        <FastTravelModal
          save={save}
          onTravel={handleFastTravel}
          onClose={() => {
            sound.click();
            setScreen('PLAYING');
          }}
        />
      )}

      {/* Interactive 240x240 Continent World Map Modal (M) */}
      {screen === 'WORLD_MAP' && (
        <WorldMapModal
          save={save}
          onFastTravel={handleFastTravel}
          onUpdateSave={persistSave}
          onClose={() => {
            sound.click();
            setScreen('PLAYING');
          }}
        />
      )}

      {/* Harbor Ferry Dock Sailing Modal */}
      {screen === 'FERRY' && (
        <FerryModal
          save={save}
          currentDockId={activeFerryId}
          onSail={handleSailFerry}
          onClose={() => {
            sound.click();
            setActiveFerryId(null);
            setScreen('PLAYING');
          }}
        />
      )}

      {/* Traveling Merchant Marco Caravan Shop */}
      {screen === 'MERCHANT' && save.merchant && (
        <MerchantModal
          save={save}
          onBuy={handleBuyMerchantItem}
          onClose={() => {
            sound.click();
            setScreen('PLAYING');
          }}
        />
      )}

      {/* Crownport City Corner Market Stalls */}
      {screen === 'CITY_SHOP' && activeShopId && (
        <CityShopModal
          save={save}
          shopId={activeShopId}
          onBuy={handleBuyCityShopItem}
          onSell={handleSellCityShopItem}
          onClose={() => {
            sound.click();
            setActiveShopId(null);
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
