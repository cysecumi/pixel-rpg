import { useCallback, useEffect, useRef, useState } from 'react';
import { Clock, RotateCcw, ShieldAlert, Sparkles, X } from 'lucide-react';
import { sound } from '../game/audio';
import { INGREDIENTS } from '../game/data';
import { DUNGEON_TEXT } from '../game/dungeonData';
import { INGREDIENT_TEXT, RECIPE_TEXT, UI_TEXT } from '../game/i18n';
import {
  applyClearAndGravity,
  BOARD_SIZE,
  cloneGrid,
  computeStars,
  createInitialBoard,
  expandSpecialsAndJars,
  findMatches,
  findValidMove,
  pickBestStirRow,
  resolveMatchWave,
  shuffleBoard,
  type Coord,
} from '../game/match3';
import type {
  BossModeConfig,
  IngredientId,
  Language,
  Match3Cell,
  Match3Result,
  RecipeDef,
  RelicId,
} from '../game/types';
import { IngredientIcon, RelicIcon, StarIcon } from './PixelIcons';

interface Match3OverlayProps {
  recipe: RecipeDef;
  bossMode?: BossModeConfig;
  relics: RelicId[];
  bonusBrewSeconds?: number;
  scoreBonusPct?: number;
  language: Language;
  paused: boolean;
  onComplete: (result: Match3Result) => void;
  onClose: () => void;
}

interface FloatingCallout {
  id: number;
  text: string;
  color: string;
}

export function Match3Overlay({
  recipe,
  bossMode,
  relics,
  bonusBrewSeconds = 0,
  scoreBonusPct = 0,
  language,
  paused,
  onComplete,
  onClose,
}: Match3OverlayProps) {
  const activeBoss = bossMode ?? recipe.bossMode;
  const isBoss = Boolean(activeBoss);
  const t = UI_TEXT[language];
  const dt = DUNGEON_TEXT[language];
  const recipeText = RECIPE_TEXT[language][recipe.id];
  const tRef = useRef(t);
  tRef.current = t;
  const dtRef = useRef(dt);
  dtRef.current = dt;
  const hasHourglass = relics.includes('brass_hourglass');
  const hasWhiskCharm = relics.includes('whisk_charm');
  const totalTime = recipe.durationSec + (hasHourglass ? 8 : 0) + bonusBrewSeconds;

  const [grid, setGrid] = useState<Match3Cell[][]>(() =>
    createInitialBoard(recipe, hasWhiskCharm)
  );
  const [selected, setSelected] = useState<Coord | null>(null);
  const [busy, setBusy] = useState(false);
  const [timeLeft, setTimeLeft] = useState(totalTime);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [stirCharge, setStirCharge] = useState(0);
  const [goalsProgress, setGoalsProgress] = useState<Record<IngredientId, number>>(() => {
    const init = {} as Record<IngredientId, number>;
    recipe.goals.forEach((g) => {
      init[g.ingredient] = 0;
    });
    return init;
  });
  const [phase, setPhase] = useState<'playing' | 'won' | 'lost'>('playing');
  const [shaking, setShaking] = useState(false);
  const [hintCoords, setHintCoords] = useState<Coord[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [callouts, setCallouts] = useState<FloatingCallout[]>([]);
  const [finalStars, setFinalStars] = useState(0);
  const [bossHp, setBossHp] = useState(activeBoss?.maxHp ?? 0);
  const [movesUntilAttack, setMovesUntilAttack] = useState(activeBoss?.turnAttackInterval ?? 0);
  const [bossHitFlash, setBossHitFlash] = useState(false);

  const dragStartRef = useRef<Coord | null>(null);
  const lastMoveAtRef = useRef<number>(Date.now());
  const lastWholeSecRef = useRef<number>(Math.ceil(totalTime));
  const phaseRef = useRef(phase);
  const busyRef = useRef(busy);
  const pausedRef = useRef(paused);
  const gridRef = useRef(grid);
  const goalsRef = useRef(goalsProgress);
  const scoreRef = useRef(score);
  const timeRef = useRef(timeLeft);
  const bossHpRef = useRef(bossHp);
  const movesUntilAttackRef = useRef(movesUntilAttack);
  const playerMovePendingRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const calloutSeqRef = useRef(1);

  phaseRef.current = phase;
  busyRef.current = busy;
  pausedRef.current = paused;
  gridRef.current = grid;
  goalsRef.current = goalsProgress;
  scoreRef.current = score;
  timeRef.current = timeLeft;
  bossHpRef.current = bossHp;
  movesUntilAttackRef.current = movesUntilAttack;

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const pushCallout = useCallback((text: string, color = '#ffe285') => {
    const id = calloutSeqRef.current++;
    setCallouts((prev) => [...prev.slice(-3), { id, text, color }]);
    schedule(() => {
      setCallouts((prev) => prev.filter((c) => c.id !== id));
    }, 800);
  }, [schedule]);

  const showTempNotice = useCallback((text: string) => {
    setNotice(text);
    schedule(() => setNotice((curr) => (curr === text ? null : curr)), 1600);
  }, [schedule]);

  const finishBoard = useCallback((won: boolean, finalScore: number, remaining: number) => {
    if (phaseRef.current !== 'playing') return;
    setPhase(won ? 'won' : 'lost');
    setBusy(false);
    setSelected(null);
    setHintCoords(null);
    if (won) {
      const timeBonus = Math.round(remaining * 12);
      const total = finalScore + timeBonus;
      const stars = computeStars(total, recipe.starThresholds);
      setScore(total);
      setFinalStars(stars);
      sound.victory();
      onComplete({
        recipeId: recipe.id,
        won: true,
        score: total,
        stars,
        timeRemaining: remaining,
        goalsProgress: goalsRef.current,
        isBoss,
        bossDefeated: isBoss ? true : undefined,
      });
    } else {
      sound.fail();
      onComplete({
        recipeId: recipe.id,
        won: false,
        score: finalScore,
        stars: 0,
        timeRemaining: 0,
        goalsProgress: goalsRef.current,
        isBoss,
        bossDefeated: isBoss ? false : undefined,
      });
    }
  }, [isBoss, onComplete, recipe.id, recipe.starThresholds]);

  // Real-time countdown timer
  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = window.setInterval(() => {
      if (pausedRef.current || phaseRef.current !== 'playing') return;
      setTimeLeft((prev) => {
        const next = Math.max(0, prev - 0.1);
        const whole = Math.ceil(next);
        if (whole <= 10 && whole > 0 && whole < lastWholeSecRef.current) {
          sound.tickWarn();
        }
        lastWholeSecRef.current = whole;
        if (next <= 0) {
          finishBoard(false, scoreRef.current, 0);
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [phase, finishBoard]);

  // Gentle hint pulse if player is idle for > 4.5s
  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = window.setInterval(() => {
      if (pausedRef.current || busyRef.current || phaseRef.current !== 'playing') return;
      if (Date.now() - lastMoveAtRef.current > 4500) {
        const move = findValidMove(gridRef.current);
        if (move) setHintCoords(move);
      }
    }, 600);
    return () => window.clearInterval(interval);
  }, [phase]);

  const checkWin = useCallback((progress: Record<IngredientId, number>, currScore: number) => {
    const allMet = recipe.goals.every((g) => (progress[g.ingredient] ?? 0) >= g.target);
    if (allMet) {
      finishBoard(true, currScore, timeRef.current);
      return true;
    }
    return false;
  }, [finishBoard, recipe.goals]);

  const applyResolutionAndCascade = useCallback(
    (
      initialGrid: Match3Cell[][],
      initialRes: ReturnType<typeof resolveMatchWave>,
      waveCombo: number
    ) => {
      // Show popping highlight first
      const popping = cloneGrid(initialGrid);
      initialRes.clearedCoords.forEach((key) => {
        const [r, c] = key.split(',').map(Number);
        if (popping[r]?.[c]) popping[r][c].clearing = true;
      });
      setGrid(popping);

      if (initialRes.triggeredSpecial) {
        sound.specialBurst();
        setShaking(true);
        schedule(() => setShaking(false), 230);
      } else {
        sound.match(waveCombo);
      }

      const clearedCount = initialRes.clearedCoords.size + initialRes.damagedJars.length;
      const baseGained = clearedCount * 20 * waveCombo;
      const gained = Math.round(baseGained * (1 + scoreBonusPct / 100));
      const nextScore = scoreRef.current + gained;
      setScore(nextScore);
      setCombo(waveCombo);
      setStirCharge((prev) => Math.min(100, prev + 16 + waveCombo * 4));

      if (activeBoss) {
        const weaknessCount = initialRes.collected[activeBoss.shieldElement] ?? 0;
        const isWeak = weaknessCount > 0;
        const rawDmg = clearedCount * 16 * waveCombo;
        const buffedDmg = Math.round(rawDmg * (1 + scoreBonusPct / 100));
        const dmg = isWeak ? buffedDmg * 2 : buffedDmg;
        const nextHp = Math.max(0, bossHpRef.current - dmg);
        bossHpRef.current = nextHp;
        setBossHp(nextHp);
        setBossHitFlash(true);
        schedule(() => setBossHitFlash(false), 220);
        if (isWeak) {
          setShaking(true);
          schedule(() => setShaking(false), 210);
          pushCallout(dtRef.current.bossWeakHit(dmg), '#7ff5ff');
        } else if (waveCombo >= 2) {
          pushCallout(`-${dmg} HP · ${waveCombo}×`, '#ffd866');
        } else {
          pushCallout(`-${dmg} HP`, '#ff9e82');
        }
      } else if (waveCombo >= 2) {
        pushCallout(tRef.current.m3ComboCallout(waveCombo, gained), '#ffd866');
      } else if (initialRes.triggeredSpecial) {
        pushCallout(tRef.current.m3BurstCallout(gained), '#8cd8ff');
      } else if (initialRes.damagedJars.length > 0) {
        pushCallout(tRef.current.m3JarCracked, '#f5c049');
      } else {
        pushCallout(`+${gained}`, '#fff2cc');
      }

      const nextGoals = { ...goalsRef.current };
      Object.entries(initialRes.collected).forEach(([ing, count]) => {
        const id = ing as IngredientId;
        if (id in nextGoals) {
          nextGoals[id] = nextGoals[id] + (count ?? 0);
        }
      });
      setGoalsProgress(nextGoals);
      goalsRef.current = nextGoals;

      schedule(() => {
        if (phaseRef.current !== 'playing') return;
        const dropped = applyClearAndGravity(initialGrid, initialRes, recipe.ingredients);
        setGrid(dropped);

        if (activeBoss) {
          if (bossHpRef.current <= 0) {
            finishBoard(true, nextScore, timeRef.current);
            return;
          }
        } else if (checkWin(nextGoals, nextScore)) {
          return;
        }

        schedule(() => {
          if (phaseRef.current !== 'playing') return;
          const nextMatches = findMatches(dropped);
          if (nextMatches.length > 0) {
            const nextRes = resolveMatchWave(dropped, nextMatches);
            applyResolutionAndCascade(dropped, nextRes, waveCombo + 1);
          } else {
            let finalBoard = dropped;
            // Boss periodic stone-lock attack after each player swap settles
            if (activeBoss && playerMovePendingRef.current && bossHpRef.current > 0) {
              playerMovePendingRef.current = false;
              const nextCountdown = movesUntilAttackRef.current - 1;
              if (nextCountdown <= 0) {
                movesUntilAttackRef.current = activeBoss.turnAttackInterval;
                setMovesUntilAttack(activeBoss.turnAttackInterval);
                const candidates: Coord[] = [];
                for (let r = 0; r < BOARD_SIZE; r++) {
                  for (let c = 0; c < BOARD_SIZE; c++) {
                    const cell = finalBoard[r][c];
                    if (cell.jarHp === 0 && cell.special === 'none') {
                      candidates.push({ r, c });
                    }
                  }
                }
                if (candidates.length > 0) {
                  const lockedBoard = cloneGrid(finalBoard);
                  const lockCount = Math.min(candidates.length, 1 + Math.floor(Math.random() * 2));
                  for (let i = 0; i < lockCount; i++) {
                    const pickIdx = Math.floor(Math.random() * candidates.length);
                    const [picked] = candidates.splice(pickIdx, 1);
                    lockedBoard[picked.r][picked.c] = {
                      ...lockedBoard[picked.r][picked.c],
                      jarHp: 1,
                    };
                  }
                  finalBoard = lockedBoard;
                  setGrid(lockedBoard);
                  sound.invalidSwap();
                  setShaking(true);
                  schedule(() => setShaking(false), 260);
                  showTempNotice(dtRef.current.bossStoneLockToast);
                }
              } else {
                movesUntilAttackRef.current = nextCountdown;
                setMovesUntilAttack(nextCountdown);
              }
            } else {
              playerMovePendingRef.current = false;
            }
            // Deadlock check -> auto-shuffle
            if (!findValidMove(finalBoard)) {
              const shuffled = shuffleBoard(finalBoard, recipe.ingredients);
              setGrid(shuffled);
              sound.shuffle();
              showTempNotice(tRef.current.m3Shuffled);
            }
            setCombo(0);
            setBusy(false);
          }
        }, 210);
      }, 175);
    },
    [activeBoss, checkWin, finishBoard, pushCallout, recipe.ingredients, schedule, scoreBonusPct, showTempNotice]
  );

  const attemptSwap = useCallback(
    (a: Coord, b: Coord) => {
      if (busyRef.current || phaseRef.current !== 'playing' || pausedRef.current) return;
      const dist = Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
      if (dist !== 1) return;

      const current = gridRef.current;
      const cellA = current[a.r]?.[a.c];
      const cellB = current[b.r]?.[b.c];
      if (!cellA || !cellB || cellA.jarHp > 0 || cellB.jarHp > 0) {
        sound.invalidSwap();
        return;
      }

      lastMoveAtRef.current = Date.now();
      setHintCoords(null);
      setSelected(null);

      // Special combo: Star Essence swapped with any tile!
      if (cellA.special === 'star_essence' || cellB.special === 'star_essence') {
        setBusy(true);
        const target = new Set<string>([`${a.r},${a.c}`, `${b.r},${b.c}`]);
        if (cellA.special === 'star_essence' && cellB.special === 'star_essence') {
          for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) target.add(`${r},${c}`);
          }
        } else {
          const targetIng =
            cellA.special === 'star_essence' ? cellB.ingredient : cellA.ingredient;
          for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
              if (current[r][c].ingredient === targetIng) target.add(`${r},${c}`);
            }
          }
        }
        const res = expandSpecialsAndJars(current, target, [], true);
        playerMovePendingRef.current = true;
        applyResolutionAndCascade(current, res, 1);
        return;
      }

      // Special combo: Two Line Whisks swapped together -> cross clear!
      if (cellA.special !== 'none' && cellB.special !== 'none') {
        setBusy(true);
        const target = new Set<string>();
        for (let k = 0; k < BOARD_SIZE; k++) {
          target.add(`${b.r},${k}`);
          target.add(`${k},${b.c}`);
        }
        const res = expandSpecialsAndJars(current, target, [], true);
        playerMovePendingRef.current = true;
        applyResolutionAndCascade(current, res, 1);
        return;
      }

      const swapped = cloneGrid(current);
      swapped[a.r][a.c] = { ...cellB, isNew: false };
      swapped[b.r][b.c] = { ...cellA, isNew: false };

      const groups = findMatches(swapped);
      if (groups.length === 0) {
        sound.invalidSwap();
        setShaking(true);
        schedule(() => setShaking(false), 180);
        return;
      }

      sound.swap();
      setBusy(true);
      setGrid(swapped);
      const res = resolveMatchWave(swapped, groups, [a, b]);
      playerMovePendingRef.current = true;
      applyResolutionAndCascade(swapped, res, 1);
    },
    [applyResolutionAndCascade, schedule]
  );

  const handleCellPointerDown = (r: number, c: number) => {
    if (busy || phase !== 'playing' || paused) return;
    const cell = grid[r]?.[c];
    if (!cell || cell.jarHp > 0) {
      sound.invalidSwap();
      return;
    }
    dragStartRef.current = { r, c };
    if (selected) {
      if (selected.r === r && selected.c === c) {
        setSelected(null);
      } else if (Math.abs(selected.r - r) + Math.abs(selected.c - c) === 1) {
        attemptSwap(selected, { r, c });
        dragStartRef.current = null;
      } else {
        setSelected({ r, c });
        sound.click();
      }
    } else {
      setSelected({ r, c });
      sound.click();
    }
  };

  const handleCellPointerEnter = (r: number, c: number, buttons: number) => {
    if (buttons !== 1 || !dragStartRef.current || busy || phase !== 'playing' || paused) return;
    const start = dragStartRef.current;
    if (Math.abs(start.r - r) + Math.abs(start.c - c) === 1) {
      dragStartRef.current = null;
      attemptSwap(start, { r, c });
    }
  };

  const handleStirRow = () => {
    if (busy || phase !== 'playing' || paused || stirCharge < 100) return;
    const needed = activeBoss
      ? [activeBoss.shieldElement]
      : recipe.goals
          .filter((g) => (goalsProgress[g.ingredient] ?? 0) < g.target)
          .map((g) => g.ingredient);
    const row = pickBestStirRow(gridRef.current, needed);
    const target = new Set<string>();
    for (let c = 0; c < BOARD_SIZE; c++) {
      target.add(`${row},${c}`);
    }
    setStirCharge(0);
    setBusy(true);
    setSelected(null);
    setHintCoords(null);
    lastMoveAtRef.current = Date.now();
    const res = expandSpecialsAndJars(gridRef.current, target, [], true);
    playerMovePendingRef.current = false;
    applyResolutionAndCascade(gridRef.current, res, 1);
  };

  const handleRestart = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    const nextGrid = createInitialBoard(recipe, hasWhiskCharm);
    setGrid(nextGrid);
    setSelected(null);
    setBusy(false);
    setTimeLeft(totalTime);
    lastWholeSecRef.current = Math.ceil(totalTime);
    setScore(0);
    setCombo(0);
    setStirCharge(0);
    const init = {} as Record<IngredientId, number>;
    recipe.goals.forEach((g) => {
      init[g.ingredient] = 0;
    });
    setGoalsProgress(init);
    setBossHp(activeBoss?.maxHp ?? 0);
    bossHpRef.current = activeBoss?.maxHp ?? 0;
    setMovesUntilAttack(activeBoss?.turnAttackInterval ?? 0);
    movesUntilAttackRef.current = activeBoss?.turnAttackInterval ?? 0;
    setBossHitFlash(false);
    playerMovePendingRef.current = false;
    setPhase('playing');
    setHintCoords(null);
    setNotice(null);
    setCallouts([]);
    lastMoveAtRef.current = Date.now();
    sound.click();
  };

  const pct = Math.max(0, Math.min(100, (timeLeft / totalTime) * 100));
  const lowTime = timeLeft <= 10 && phase === 'playing';
  const timerColor =
    timeLeft > totalTime * 0.45 ? '#358a5e' : timeLeft > 10 ? '#d98a1c' : '#c8422d';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1e140e]/78 p-3 sm:p-5"
      onPointerUp={() => {
        dragStartRef.current = null;
      }}
    >
      <div className="pixel-panel relative w-full max-w-[680px] p-4 sm:p-5 max-h-[96vh] overflow-y-auto">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[#654f3d] flex items-center gap-2">
              <span className={activeBoss ? 'text-[#8c2d25] font-bold' : ''}>
                {activeBoss ? dt.bossKicker : recipeText.shortTag}
              </span>
              {hasHourglass && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#2b6d4a]">
                    <RelicIcon id="brass_hourglass" size={14} /> {t.timeBonusSec(8)}
                  </span>
                </>
              )}
              {hasWhiskCharm && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#2b6d4a]">
                    <RelicIcon id="whisk_charm" size={14} /> {t.m3WhiskTag}
                  </span>
                </>
              )}
              {bonusBrewSeconds > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#2b6d4a] font-mono">
                    +{bonusBrewSeconds}{t.m3SecUnit}
                  </span>
                </>
              )}
              {scoreBonusPct > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#7b46b8] font-mono">
                    +{scoreBonusPct}%
                  </span>
                </>
              )}
            </div>
            <h2
              className="text-2xl sm:text-3xl font-bold leading-tight text-[#2e2017]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {activeBoss ? activeBoss.name : recipeText.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.m3CloseAria}
            className="pixel-btn shrink-0 bg-[#e6d7b4] hover:bg-[#decba1] text-[#2e2017] p-2 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Countdown Timer Bar & Score */}
        <div className="flex items-center gap-3 mb-3">
          <div
            className={`flex items-center gap-1.5 font-mono font-bold tabular-nums text-sm sm:text-base px-2.5 py-1 border-2 border-[#3d2a1f] shrink-0 ${
              lowTime ? 'bg-[#c8422d] text-[#fff8f0] animate-timer-pulse' : 'bg-[#fff8e8] text-[#2e2017]'
            }`}
          >
            <Clock size={16} />
            <span>{Math.ceil(timeLeft)}{t.m3SecUnit}</span>
          </div>

          <div className="flex-1 h-4 bg-[#3d2a1f] p-[2px]">
            <div
              className="h-full transition-[width] duration-100 ease-linear"
              style={{ width: `${pct}%`, backgroundColor: timerColor }}
            />
          </div>

          <div className="text-right shrink-0">
            <div className="text-[11px] leading-none text-[#654f3d]">{t.m3Score}</div>
            <div className="font-mono font-bold tabular-nums text-base text-[#2e2017] leading-tight">
              {score}
            </div>
          </div>
        </div>

        {/* Boss HP Bar or Recipe Goals & Stir Skill strip */}
        {activeBoss ? (
          <div className="mb-3 pb-3 border-b-2 border-[#d9c69e] space-y-2">
            <div
              className={`p-2.5 border-2 border-[#3d2a1f] transition-colors duration-100 ${
                bossHitFlash
                  ? 'bg-[#ffe8b5] animate-board-shake'
                  : 'bg-[#2e201c] text-[#fff6e5]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs mb-1">
                <span className={`font-bold flex items-center gap-1.5 ${bossHitFlash ? 'text-[#2e2017]' : 'text-[#ffd875]'}`}>
                  <ShieldAlert size={14} />
                  {activeBoss.name}
                </span>
                <span className={`font-mono font-bold tabular-nums ${bossHitFlash ? 'text-[#7d2018]' : 'text-[#fff6e5]'}`}>
                  {bossHp}/{activeBoss.maxHp} HP
                </span>
              </div>
              <div className="w-full h-3.5 bg-[#19100e] p-[2px]">
                <div
                  className="h-full transition-[width] duration-150 ease-out"
                  style={{
                    width: `${Math.max(0, Math.min(100, (bossHp / activeBoss.maxHp) * 100))}%`,
                    backgroundColor: bossHitFlash ? '#fff2b0' : '#c93e32',
                  }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 border-2 border-[#2a6b8c] bg-[#e2f5ff] text-[#14435c] text-xs font-bold">
                  <IngredientIcon id={activeBoss.shieldElement} size={18} />
                  <span>{dt.bossWeakness}</span>
                </div>
                <div className="px-2.5 py-1 border-2 border-[#6e4c36] bg-[#fff5e2] text-[#5c3018] font-mono text-xs font-bold tabular-nums">
                  {dt.bossLockIn(movesUntilAttack)}
                </div>
              </div>

              <button
                type="button"
                onClick={handleStirRow}
                disabled={stirCharge < 100 || busy || phase !== 'playing'}
                className={`pixel-btn px-3 py-1.5 text-xs sm:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  stirCharge >= 100 && phase === 'playing'
                    ? 'bg-[#e59a24] text-[#fffdf5]'
                    : 'bg-[#cbbba0] text-[#4d3c2e]'
                }`}
              >
                <Sparkles size={15} />
                <span>{stirCharge >= 100 ? t.m3StirRow : t.m3StirPct(stirCharge)}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b-2 border-[#d9c69e]">
            <div className="flex flex-wrap items-center gap-3">
              {recipe.goals.map((g) => {
                const cur = Math.min(g.target, goalsProgress[g.ingredient] ?? 0);
                const done = cur >= g.target;
                return (
                  <div
                    key={g.ingredient}
                    className={`flex items-center gap-1.5 px-2.5 py-1 border-2 ${
                      done
                        ? 'border-[#2d6e4a] bg-[#dff5e8] text-[#1c4d32]'
                        : 'border-[#876347] bg-[#fff9ec] text-[#2e2017]'
                    }`}
                  >
                    <IngredientIcon id={g.ingredient} size={22} />
                    <span className="font-mono font-bold tabular-nums text-sm">
                      {cur}/{g.target}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleStirRow}
              disabled={stirCharge < 100 || busy || phase !== 'playing'}
              className={`pixel-btn px-3 py-1.5 text-xs sm:text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                stirCharge >= 100 && phase === 'playing'
                  ? 'bg-[#e59a24] text-[#fffdf5]'
                  : 'bg-[#cbbba0] text-[#4d3c2e]'
              }`}
            >
              <Sparkles size={15} />
              <span>{stirCharge >= 100 ? t.m3StirRow : t.m3StirPct(stirCharge)}</span>
            </button>
          </div>
        )}

        {/* Board Area */}
        <div className="relative flex flex-col items-center">
          <div
            className={`relative grid grid-cols-6 gap-1.5 sm:gap-2 p-2.5 sm:p-3 bg-[#342319] border-4 border-[#1f140d] shadow-inner w-full max-w-[420px] aspect-square ${
              shaking ? 'animate-board-shake' : ''
            }`}
          >
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const isSelected = selected?.r === r && selected?.c === c;
                const isHint = hintCoords?.some((pt) => pt.r === r && pt.c === c) ?? false;
                const ing = INGREDIENTS[cell.ingredient];
                const ingName = INGREDIENT_TEXT[language][cell.ingredient].name;
                const isStar = cell.special === 'star_essence';
                return (
                  <button
                    key={cell.id}
                    type="button"
                    aria-label={`${ingName}${cell.jarHp > 0 ? ` ${t.m3SealedJarAria}` : ''}${
                      cell.special !== 'none' ? ` ${t.m3SpecialAria}` : ''
                    }`}
                    onPointerDown={() => handleCellPointerDown(r, c)}
                    onPointerEnter={(e) => handleCellPointerEnter(r, c, e.buttons)}
                    className={`relative flex items-center justify-center rounded-md border-2 transition-transform duration-100 select-none touch-none cursor-pointer ${
                      cell.clearing ? 'animate-tile-pop' : cell.isNew ? 'animate-tile-drop' : ''
                    } ${
                      isSelected
                        ? 'scale-105 border-[#ffe285] bg-[#69492f] shadow-[0_0_0_2px_#f5c049] z-10'
                        : isHint
                        ? 'border-[#f5c049] bg-[#543a25] scale-[1.03]'
                        : 'border-[#573c29] bg-[#452e1f] hover:bg-[#523826]'
                    }`}
                  >
                    {isStar ? (
                      <div className="flex items-center justify-center w-[78%] h-[78%] rounded-full bg-[#8958c9] border-2 border-[#ffe285]">
                        <StarIcon filled size={28} />
                      </div>
                    ) : (
                      <div
                        className="flex items-center justify-center w-[82%] h-[82%] rounded-sm"
                        style={{
                          backgroundColor: `${ing.color}24`,
                          boxShadow: `inset 0 -2px 0 ${ing.dark}55`,
                        }}
                      >
                        <IngredientIcon id={cell.ingredient} size={34} />
                      </div>
                    )}

                    {/* Line Whisk indicator */}
                    {(cell.special === 'row_whisk' || cell.special === 'col_whisk') && (
                      <span
                        className="pointer-events-none absolute inset-0 border-2 border-[#ffe285] rounded-md flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <span
                          className={`bg-[#f5c049] text-[#2e2017] font-mono text-[10px] font-bold leading-none px-1 py-0.5 ${
                            cell.special === 'col_whisk' ? 'rotate-90' : ''
                          }`}
                        >
                          ↔
                        </span>
                      </span>
                    )}

                    {/* Corked Jam Jar or Boss Stone Lock blocker */}
                    {cell.jarHp > 0 && (
                      <div
                        className={`pointer-events-none absolute inset-0 rounded-md border-2 flex flex-col items-center justify-center ${
                          activeBoss
                            ? 'border-[#8fa3b0] bg-[#36414a]/78'
                            : 'border-[#e6d7b4] bg-[#f5ecd7]/55'
                        }`}
                        aria-hidden="true"
                      >
                        <div
                          className={`w-6 h-1.5 border mb-1 ${
                            activeBoss
                              ? 'bg-[#6b7b87] border-[#1f272e]'
                              : 'bg-[#8f5b2d] border-[#3d2a1f]'
                          }`}
                        />
                        <span
                          className={`font-mono text-[10px] font-bold px-1 ${
                            activeBoss
                              ? 'text-[#e8f4ff] bg-[#1e272e]/90'
                              : 'text-[#2e2017] bg-[#fff9ec]/85'
                          }`}
                        >
                          {activeBoss ? dt.bossStoneLabel : t.m3JarLabel}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })
            )}

            {/* Floating combo callouts */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {callouts.map((c, idx) => (
                <div
                  key={c.id}
                  className="animate-float-up absolute left-1/2 font-bold text-base sm:text-lg whitespace-nowrap drop-shadow-[0_2px_0_rgba(25,15,10,0.9)]"
                  style={{
                    top: `${46 + (idx % 2) * 8}%`,
                    color: c.color,
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  {c.text}
                </div>
              ))}
            </div>
          </div>

          {/* Subtle helper / notice line */}
          <div className="mt-2.5 min-h-[20px] text-xs text-[#654f3d] text-center">
            {notice ? (
              <span className="font-bold text-[#b8542a]">{notice}</span>
            ) : combo >= 2 ? (
              <span className="font-bold text-[#2b6d4a]">{t.m3ComboLine(combo)}</span>
            ) : (
              <span>{t.m3Helper}</span>
            )}
          </div>
        </div>

        {/* Win / Timeout overlay inside cauldron modal */}
        {phase !== 'playing' && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#241811]/78 p-4">
            <div className="pixel-panel w-full max-w-[360px] p-5 text-center">
              <div className="text-xs font-medium text-[#654f3d] mb-1">
                {activeBoss
                  ? dt.bossKicker
                  : phase === 'won'
                  ? t.m3WonKicker
                  : t.m3LostKicker}
              </div>
              <h3
                className="text-3xl font-bold text-[#2e2017] mb-2"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {activeBoss
                  ? phase === 'won'
                    ? dt.bossDefeatedTitle
                    : dt.bossLostTitle
                  : phase === 'won'
                  ? recipeText.name
                  : t.m3LostTitle}
              </h3>

              {phase === 'won' && (
                <div className="flex items-center justify-center gap-2 my-3">
                  {[1, 2, 3].map((s) => (
                    <StarIcon key={s} filled={s <= finalStars} size={28} />
                  ))}
                </div>
              )}

              <p className="text-sm text-[#4f3b2c] mb-3">
                {activeBoss
                  ? phase === 'won'
                    ? dt.bossDefeatedDesc
                    : dt.bossLostDesc
                  : phase === 'won'
                  ? recipeText.rewardLabel
                  : t.m3LostDesc}
              </p>

              <div className="flex items-center justify-center gap-5 text-sm font-mono tabular-nums text-[#2e2017] mb-5 py-2 border-y-2 border-[#d9c69e]">
                <div>
                  <span className="block text-[11px] font-sans text-[#654f3d]">{t.m3Score}</span>
                  <span className="font-bold">{score}</span>
                </div>
                {phase === 'won' && (
                  <div>
                    <span className="block text-[11px] font-sans text-[#654f3d]">{t.m3Coins}</span>
                    <span className="font-bold">+{recipe.coinReward}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="pixel-btn bg-[#e6d7b4] text-[#2e2017] px-4 py-2 text-sm font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw size={15} />
                  <span>{activeBoss ? dt.bossRetryBtn : t.m3BrewAgain}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="pixel-btn bg-[#358a5e] text-[#fffdf5] px-5 py-2 text-sm font-bold cursor-pointer"
                >
                  {activeBoss
                    ? phase === 'won'
                      ? dt.bossWinBtn
                      : t.m3BackVillage
                    : phase === 'won'
                    ? t.m3ReturnVillage
                    : t.m3BackVillage}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
