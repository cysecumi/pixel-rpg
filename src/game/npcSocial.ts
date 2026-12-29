import * as THREE from 'three';
import type { FriendlyAnimalPos } from './ambientLife';
import { getNpcPairConversation, type NpcPairLine } from './i18n/npcs';
import type { Direction, EmoteType, SaveState } from './types';
import { WORLD_MAP } from './worldMap';

export interface SocialNpcRuntime {
  x: number;
  y: number;
  dir: Direction;
  wanderPause: number;
  emote: EmoteType | null;
  emoteTimer: number;
  chatterText: string | null;
  chatterTimer: number;
  chatterCooldown: number;
  emoteSprite: THREE.Sprite;
  emoteMat: THREE.SpriteMaterial;
}

interface ActivePairConvo {
  idA: string;
  idB: string;
  elapsed: number;
  duration: number;
  nextTurnIdx: number;
  turnTimes: number[];
  lines: NpcPairLine[];
}

const EVAL_INTERVAL_SEC = 1.5;
const ACTIVE_RADIUS_TILES = 24;
const PAIR_DIST_TILES = 2.2;
const PET_DIST_TILES = 2.0;

function dirToward(fromX: number, fromY: number, toX: number, toY: number): Direction {
  const dx = toX - fromX;
  const dy = toY - fromY;
  if (Math.abs(dx) > Math.abs(dy)) {
    return dx >= 0 ? 'right' : 'left';
  }
  return dy >= 0 ? 'down' : 'up';
}

export class NpcSocialManager {
  private getEmoteTex: (emote: EmoteType) => THREE.Texture;
  private evalTimer = 0.6;
  private socialCooldowns = new Map<string, number>();
  private petCooldowns = new Map<string, number>();
  private activeConvos: ActivePairConvo[] = [];
  private lockedIds = new Set<string>();
  private nearbyIds: string[] = [];

  constructor(getEmoteTexture: (emote: EmoteType) => THREE.Texture) {
    this.getEmoteTex = getEmoteTexture;
  }

  public isNpcPaused(npcId: string): boolean {
    return this.lockedIds.has(npcId);
  }

  public cancelNearPlayer(
    px: number,
    py: number,
    npcStates: Map<string, SocialNpcRuntime>,
    radius = 3.2
  ) {
    for (let i = this.activeConvos.length - 1; i >= 0; i--) {
      const c = this.activeConvos[i];
      const rtA = npcStates.get(c.idA);
      const rtB = npcStates.get(c.idB);
      const dA = rtA ? Math.hypot(rtA.x - px, rtA.y - py) : 999;
      const dB = rtB ? Math.hypot(rtB.x - px, rtB.y - py) : 999;
      if (dA <= radius || dB <= radius) {
        this.stopConvoAt(i, npcStates);
      }
    }
  }

  public update(
    dt: number,
    px: number,
    py: number,
    interactive: boolean,
    save: SaveState,
    npcStates: Map<string, SocialNpcRuntime>,
    friendlyAnimals: ReadonlyArray<FriendlyAnimalPos>
  ) {
    if (save.mapScope !== 'overworld') {
      if (this.activeConvos.length > 0) {
        for (let i = this.activeConvos.length - 1; i >= 0; i--) {
          this.stopConvoAt(i, npcStates);
        }
      }
      return;
    }

    // Cancel any active conversation involving an NPC near the player when DIALOG/menu opens
    if (!interactive) {
      this.cancelNearPlayer(px, py, npcStates, 3.2);
    }

    // Tick cooldowns cleanly
    this.socialCooldowns.forEach((cd, id) => {
      if (cd > 0) this.socialCooldowns.set(id, Math.max(0, cd - dt));
    });
    this.petCooldowns.forEach((cd, id) => {
      if (cd > 0) this.petCooldowns.set(id, Math.max(0, cd - dt));
    });

    // Advance active multi-turn NPC-to-NPC conversations
    for (let i = this.activeConvos.length - 1; i >= 0; i--) {
      const c = this.activeConvos[i];
      c.elapsed += dt;

      while (c.nextTurnIdx < c.lines.length && c.elapsed >= c.turnTimes[c.nextTurnIdx]) {
        const turn = c.lines[c.nextTurnIdx];
        const speakerId = turn.speaker === 'a' ? c.idA : c.idB;
        const rt = npcStates.get(speakerId);
        if (rt) {
          rt.chatterText = turn.text;
          rt.chatterTimer = 2.35;
          rt.chatterCooldown = 8;
          rt.emote = turn.emote;
          rt.emoteTimer = 2.2;
          rt.emoteMat.map = this.getEmoteTex(turn.emote);
          rt.emoteSprite.visible = true;
        }
        c.nextTurnIdx++;
      }

      if (c.elapsed >= c.duration) {
        this.lockedIds.delete(c.idA);
        this.lockedIds.delete(c.idB);
        this.activeConvos.splice(i, 1);
      }
    }

    // Pair & pet proximity check every 1.5 seconds ONLY for NPCs within 24 tiles of player
    this.evalTimer += dt;
    if (this.evalTimer < EVAL_INTERVAL_SEC) return;
    this.evalTimer = 0;

    this.nearbyIds.length = 0;
    for (const npc of WORLD_MAP.npcs) {
      const rt = npcStates.get(npc.id);
      if (!rt) continue;
      if (Math.hypot(rt.x - px, rt.y - py) <= ACTIVE_RADIUS_TILES) {
        this.nearbyIds.push(npc.id);
      }
    }

    // Evaluate NPC <-> NPC pairs
    for (let i = 0; i < this.nearbyIds.length; i++) {
      const idA = this.nearbyIds[i];
      if (this.lockedIds.has(idA)) continue;
      if ((this.socialCooldowns.get(idA) ?? 0) > 0) continue;
      const rtA = npcStates.get(idA)!;
      if (!interactive && Math.hypot(rtA.x - px, rtA.y - py) < 3.2) continue;

      for (let j = i + 1; j < this.nearbyIds.length; j++) {
        const idB = this.nearbyIds[j];
        if (this.lockedIds.has(idB)) continue;
        if ((this.socialCooldowns.get(idB) ?? 0) > 0) continue;
        const rtB = npcStates.get(idB)!;
        if (!interactive && Math.hypot(rtB.x - px, rtB.y - py) < 3.2) continue;

        if (Math.hypot(rtA.x - rtB.x, rtA.y - rtB.y) < PAIR_DIST_TILES) {
          this.startPairConversation(idA, idB, rtA, rtB, save);
          break;
        }
      }
    }

    // Evaluate paused/idle NPC <-> friendly animal (chicken/cat) heart reaction
    if (friendlyAnimals.length > 0) {
      for (let i = 0; i < this.nearbyIds.length; i++) {
        const id = this.nearbyIds[i];
        if (this.lockedIds.has(id)) continue;
        if ((this.petCooldowns.get(id) ?? 0) > 0) continue;
        const rt = npcStates.get(id)!;
        if (rt.wanderPause <= 0 || rt.emoteTimer > 0) continue;

        for (let k = 0; k < friendlyAnimals.length; k++) {
          const pet = friendlyAnimals[k];
          if (Math.hypot(rt.x - pet.x, rt.y - pet.y) < PET_DIST_TILES) {
            rt.emote = 'heart';
            rt.emoteTimer = 2.4;
            rt.emoteMat.map = this.getEmoteTex('heart');
            rt.emoteSprite.visible = true;
            this.petCooldowns.set(id, 45);
            break;
          }
        }
      }
    }
  }

  private startPairConversation(
    idA: string,
    idB: string,
    rtA: SocialNpcRuntime,
    rtB: SocialNpcRuntime,
    save: SaveState
  ) {
    const lines = getNpcPairConversation(idA, idB, save, save.language);
    if (lines.length === 0) return;

    // Face each other and pause movement for 6-7 seconds
    rtA.dir = dirToward(rtA.x, rtA.y, rtB.x, rtB.y);
    rtB.dir = dirToward(rtB.x, rtB.y, rtA.x, rtA.y);
    rtA.wanderPause = Math.max(rtA.wanderPause, 6.5);
    rtB.wanderPause = Math.max(rtB.wanderPause, 6.5);
    rtA.chatterCooldown = 10;
    rtB.chatterCooldown = 10;

    const cooldown = 35 + Math.random() * 25;
    this.socialCooldowns.set(idA, cooldown);
    this.socialCooldowns.set(idB, cooldown);
    this.lockedIds.add(idA);
    this.lockedIds.add(idB);

    const turnTimes = lines.map((_, idx) => idx * 2.5);
    const duration = lines.length >= 3 ? 6.8 : 6.0;

    this.activeConvos.push({
      idA,
      idB,
      elapsed: 0,
      duration,
      nextTurnIdx: 0,
      turnTimes,
      lines,
    });
  }

  private stopConvoAt(index: number, npcStates: Map<string, SocialNpcRuntime>) {
    const c = this.activeConvos[index];
    this.lockedIds.delete(c.idA);
    this.lockedIds.delete(c.idB);
    for (const id of [c.idA, c.idB]) {
      const rt = npcStates.get(id);
      if (rt) {
        rt.chatterText = null;
        rt.chatterTimer = 0;
        rt.emote = null;
        rt.emoteTimer = 0;
        rt.emoteSprite.visible = false;
      }
      this.socialCooldowns.set(id, Math.max(this.socialCooldowns.get(id) ?? 0, 12));
    }
    this.activeConvos.splice(index, 1);
  }

  public dispose() {
    this.activeConvos.length = 0;
    this.lockedIds.clear();
    this.socialCooldowns.clear();
    this.petCooldowns.clear();
  }
}
