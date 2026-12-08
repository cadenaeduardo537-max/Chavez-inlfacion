import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCw, Volume2, VolumeX } from 'lucide-react';
import { GameOverModal } from './components/GameOverModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SetupModal } from './components/SetupModal';
import { ShopModal } from './components/ShopModal';
import { soundEngine } from './game/audio';
import {
  drawCharacter,
  drawCollectible,
  drawMapBackground,
  drawObstacle,
} from './game/sprites';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CURRENCY_BOOSTER_COSTS,
  DEFAULT_INVENTORY,
  ECONOMIC_SHIELD_COST,
  ECONOMIC_SHIELD_MAX,
  GROUND_Y,
  INFLATION_BUFFER_COST,
  INFLATION_BUFFER_DURATION,
  INFLATION_BUFFER_MAX,
  PLAYER_X,
  getBoosterMultiplier,
  type CharacterId,
  type Cloud,
  type Collectible,
  type FloatingLabel,
  type GameStatus,
  type MapId,
  type MusicId,
  type Obstacle,
  type ObstacleKind,
  type Particle,
  type PlayerState,
  type ShopInventory,
  type UpgradeId,
} from './game/types';

const STORAGE_BEST = 'chavez_inflacion_best_v1';
const STORAGE_PREFS = 'chavez_inflacion_prefs_v1';
const STORAGE_WALLET = 'chavez_inflacion_wallet_v1';
const STORAGE_INVENTORY = 'chavez_inflacion_inventory_v1';

const STAND_H = 56;
const STAND_W = 38;
const DUCK_H = 30;
const DUCK_W = 46;
const BASE_SPEED = 385;
const GRAVITY = 2150;
const JUMP_VELOCITY = -760;

const MILESTONES = [5, 10, 25, 50, 100, 250, 500, 1000];

interface SavedPrefs {
  character?: CharacterId;
  map?: MapId;
  music?: MusicId;
  muted?: boolean;
}

function loadPrefs(): SavedPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_PREFS);
    return raw ? (JSON.parse(raw) as SavedPrefs) : {};
  } catch {
    return {};
  }
}

function loadBestScore(): number {
  try {
    const raw = localStorage.getItem(STORAGE_BEST);
    const parsed = raw ? Number.parseFloat(raw) : 1.0;
    return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1.0;
  } catch {
    return 1.0;
  }
}

function loadWalletPoints(): number {
  try {
    const raw = localStorage.getItem(STORAGE_WALLET);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function loadInventory(): ShopInventory {
  try {
    const raw = localStorage.getItem(STORAGE_INVENTORY);
    if (!raw) return { ...DEFAULT_INVENTORY };
    const parsed = JSON.parse(raw) as Partial<ShopInventory>;
    return {
      economicShield: Math.max(
        0,
        Math.min(ECONOMIC_SHIELD_MAX, Number(parsed.economicShield) || 0)
      ),
      inflationBuffer: Math.max(
        0,
        Math.min(INFLATION_BUFFER_MAX, Number(parsed.inflationBuffer) || 0)
      ),
      currencyBoosterLevel: Math.max(
        0,
        Math.min(CURRENCY_BOOSTER_COSTS.length, Number(parsed.currencyBoosterLevel) || 0)
      ),
    };
  } catch {
    return { ...DEFAULT_INVENTORY };
  }
}

function createInitialClouds(): Cloud[] {
  return [
    { x: 110, y: 54, width: 72, speed: 18 },
    { x: 380, y: 88, width: 92, speed: 24 },
    { x: 690, y: 46, width: 64, speed: 15 },
    { x: 890, y: 98, width: 82, speed: 22 },
  ];
}

function pickObstacleForMap(mapId: MapId, dollarRate: number): ObstacleKind {
  const allowAerial = dollarRate >= 2.2;
  const roll = Math.random();

  if (allowAerial && roll < 0.34) {
    if (mapId === 'los_roques' || mapId === 'caracas') {
      return roll < 0.17 ? 'bird' : 'drone';
    }
    return roll < 0.17 ? 'bill_plane' : 'drone';
  }

  if (mapId === 'caracas') {
    const pool: ObstacleKind[] = ['cone', 'pothole', 'clap_box'];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  if (mapId === 'maracaibo') {
    const pool: ObstacleKind[] = ['transformer', 'cone', 'pothole'];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  if (mapId === 'merida') {
    const pool: ObstacleKind[] = ['rock', 'clap_box', 'cone'];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  const pool: ObstacleKind[] = ['cooler', 'rock', 'cone'];
  return pool[Math.floor(Math.random() * pool.length)];
}

function buildObstacle(id: number, kind: ObstacleKind): Obstacle {
  if (kind === 'drone') {
    const highFly = Math.random() < 0.72;
    return {
      id,
      kind,
      x: CANVAS_WIDTH + 40,
      y: highFly ? GROUND_Y - 64 : GROUND_Y - 40,
      width: 44,
      height: 24,
      aerial: true,
      phase: Math.random() * Math.PI * 2,
    };
  }
  if (kind === 'bird') {
    const highFly = Math.random() < 0.7;
    return {
      id,
      kind,
      x: CANVAS_WIDTH + 40,
      y: highFly ? GROUND_Y - 68 : GROUND_Y - 42,
      width: 38,
      height: 28,
      aerial: true,
      phase: Math.random() * Math.PI * 2,
    };
  }
  if (kind === 'bill_plane') {
    return {
      id,
      kind,
      x: CANVAS_WIDTH + 40,
      y: GROUND_Y - 64,
      width: 46,
      height: 22,
      aerial: true,
      phase: Math.random() * Math.PI * 2,
    };
  }
  if (kind === 'pothole') {
    return {
      id,
      kind,
      x: CANVAS_WIDTH + 40,
      y: GROUND_Y - 34,
      width: 48,
      height: 34,
      aerial: false,
      phase: 0,
    };
  }
  if (kind === 'transformer') {
    return {
      id,
      kind,
      x: CANVAS_WIDTH + 40,
      y: GROUND_Y - 46,
      width: 40,
      height: 46,
      aerial: false,
      phase: 0,
    };
  }
  if (kind === 'clap_box') {
    return {
      id,
      kind,
      x: CANVAS_WIDTH + 40,
      y: GROUND_Y - 36,
      width: 38,
      height: 36,
      aerial: false,
      phase: 0,
    };
  }
  if (kind === 'cooler') {
    return {
      id,
      kind,
      x: CANVAS_WIDTH + 40,
      y: GROUND_Y - 34,
      width: 40,
      height: 34,
      aerial: false,
      phase: 0,
    };
  }
  if (kind === 'rock') {
    return {
      id,
      kind,
      x: CANVAS_WIDTH + 40,
      y: GROUND_Y - 36,
      width: 42,
      height: 36,
      aerial: false,
      phase: 0,
    };
  }
  // cone
  return {
    id,
    kind: 'cone',
    x: CANVAS_WIDTH + 40,
    y: GROUND_Y - 40,
    width: 34,
    height: 40,
    aerial: false,
    phase: 0,
  };
}

export default function App() {
  const initialPrefs = useRef<SavedPrefs>(loadPrefs());
  const [character, setCharacter] = useState<CharacterId>(
    initialPrefs.current.character ?? 'comandante'
  );
  const [map, setMap] = useState<MapId>(initialPrefs.current.map ?? 'caracas');
  const [music, setMusic] = useState<MusicId>(initialPrefs.current.music ?? 'joropo');
  const [muted, setMuted] = useState<boolean>(initialPrefs.current.muted ?? false);

  const [status, setStatus] = useState<GameStatus>('MENU');
  const [shopOpen, setShopOpen] = useState<boolean>(false);
  const [displayScore, setDisplayScore] = useState<number>(1.0);
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore());
  const [walletPoints, setWalletPoints] = useState<number>(() => loadWalletPoints());
  const [earnedPoints, setEarnedPoints] = useState<number>(0);
  const [inventory, setInventory] = useState<ShopInventory>(() => loadInventory());
  const [peakMultiplier, setPeakMultiplier] = useState<number>(1.0);
  const [isNewRecord, setIsNewRecord] = useState<boolean>(false);
  const [hasActiveRun, setHasActiveRun] = useState<boolean>(false);
  const [bufferActiveUI, setBufferActiveUI] = useState<boolean>(false);
  const [rotateHintDismissed, setRotateHintDismissed] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Mutable simulation refs for smooth 60/120fps loop without React re-render lag
  const statusRef = useRef<GameStatus>('MENU');
  const shopOpenRef = useRef<boolean>(false);
  const characterRef = useRef<CharacterId>(character);
  const mapRef = useRef<MapId>(map);
  const musicRef = useRef<MusicId>(music);
  const bestScoreRef = useRef<number>(bestScore);
  const inventoryRef = useRef<ShopInventory>(inventory);

  const scoreRef = useRef<number>(1.0);
  const elapsedRef = useRef<number>(0);
  const scrollRef = useRef<number>(0);
  const tickRef = useRef<number>(0);
  const nextIdRef = useRef<number>(1);
  const spawnTimerRef = useRef<number>(1.1);
  const collectibleTimerRef = useRef<number>(2.4);
  const invulnTimerRef = useRef<number>(0);
  const bufferTimerRef = useRef<number>(0);
  const nextMilestoneIdxRef = useRef<number>(0);
  const bannerRef = useRef<{ text: string; timer: number } | null>(null);

  const playerRef = useRef<PlayerState>({
    y: GROUND_Y - STAND_H,
    vy: 0,
    isJumping: false,
    isDucking: false,
    runFrame: 0,
    runTimer: 0,
    shieldTimer: 0,
  });

  const duckHeldRef = useRef<boolean>(false);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const collectiblesRef = useRef<Collectible[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const labelsRef = useRef<FloatingLabel[]>([]);
  const cloudsRef = useRef<Cloud[]>(createInitialClouds());

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    shopOpenRef.current = shopOpen;
  }, [shopOpen]);

  useEffect(() => {
    inventoryRef.current = inventory;
    try {
      localStorage.setItem(STORAGE_INVENTORY, JSON.stringify(inventory));
    } catch {
      // Ignore storage errors
    }
  }, [inventory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WALLET, String(walletPoints));
    } catch {
      // Ignore storage errors
    }
  }, [walletPoints]);

  useEffect(() => {
    characterRef.current = character;
  }, [character]);

  useEffect(() => {
    mapRef.current = map;
  }, [map]);

  useEffect(() => {
    musicRef.current = music;
    soundEngine.setTrack(music);
  }, [music]);

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  // Persist user preferences
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_PREFS,
        JSON.stringify({ character, map, music, muted })
      );
    } catch {
      // Ignore storage errors
    }
  }, [character, map, music, muted]);

  const spawnBurst = useCallback(
    (x: number, y: number, color: string, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 60 + Math.random() * 190;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          size: 3 + Math.floor(Math.random() * 4),
          color,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
        });
      }
    },
    []
  );

  const handleBuyUpgrade = useCallback((upgrade: UpgradeId) => {
    setWalletPoints((prevPts) => {
      const inv = inventoryRef.current;
      if (upgrade === 'economicShield') {
        if (inv.economicShield >= ECONOMIC_SHIELD_MAX || prevPts < ECONOMIC_SHIELD_COST) {
          return prevPts;
        }
        const nextInv: ShopInventory = {
          ...inv,
          economicShield: inv.economicShield + 1,
        };
        inventoryRef.current = nextInv;
        setInventory(nextInv);
        return prevPts - ECONOMIC_SHIELD_COST;
      }

      if (upgrade === 'inflationBuffer') {
        if (inv.inflationBuffer >= INFLATION_BUFFER_MAX || prevPts < INFLATION_BUFFER_COST) {
          return prevPts;
        }
        const nextInv: ShopInventory = {
          ...inv,
          inflationBuffer: inv.inflationBuffer + 1,
        };
        inventoryRef.current = nextInv;
        setInventory(nextInv);
        return prevPts - INFLATION_BUFFER_COST;
      }

      const level = inv.currencyBoosterLevel;
      if (level >= CURRENCY_BOOSTER_COSTS.length) return prevPts;
      const cost = CURRENCY_BOOSTER_COSTS[level];
      if (prevPts < cost) return prevPts;

      const nextInv: ShopInventory = {
        ...inv,
        currencyBoosterLevel: level + 1,
      };
      inventoryRef.current = nextInv;
      setInventory(nextInv);
      return prevPts - cost;
    });
  }, []);

  const startNewRun = useCallback(() => {
    scoreRef.current = 1.0;
    elapsedRef.current = 0;
    spawnTimerRef.current = 0.95;
    collectibleTimerRef.current = 2.0;
    invulnTimerRef.current = 0;
    bufferTimerRef.current = 0;
    nextMilestoneIdxRef.current = 0;
    bannerRef.current = { text: '¡ARRANCA LA INFLACIÓN!', timer: 1.5 };

    playerRef.current = {
      y: GROUND_Y - STAND_H,
      vy: 0,
      isJumping: false,
      isDucking: false,
      runFrame: 0,
      runTimer: 0,
      shieldTimer: 0,
    };
    duckHeldRef.current = false;
    obstaclesRef.current = [];
    collectiblesRef.current = [];
    particlesRef.current = [];
    labelsRef.current = [];

    setShopOpen(false);
    shopOpenRef.current = false;
    setBufferActiveUI(false);
    setDisplayScore(1.0);
    setPeakMultiplier(1.0);
    setIsNewRecord(false);
    setHasActiveRun(true);
    setStatus('PLAYING');
    statusRef.current = 'PLAYING';
    soundEngine.unlock();
    soundEngine.startMusic(musicRef.current);
  }, []);

  const resumeRun = useCallback(() => {
    if (!hasActiveRun) return;
    setShopOpen(false);
    shopOpenRef.current = false;
    setStatus('PLAYING');
    statusRef.current = 'PLAYING';
    soundEngine.unlock();
    soundEngine.startMusic(musicRef.current);
  }, [hasActiveRun]);

  const openMenu = useCallback(() => {
    setShopOpen(false);
    shopOpenRef.current = false;
    setStatus('MENU');
    statusRef.current = 'MENU';
    soundEngine.stopMusic();
  }, []);

  const activateInflationBuffer = useCallback(() => {
    if (statusRef.current !== 'PLAYING') return;
    if (bufferTimerRef.current > 0) return;
    if (inventoryRef.current.inflationBuffer <= 0) return;

    const nextInv: ShopInventory = {
      ...inventoryRef.current,
      inflationBuffer: inventoryRef.current.inflationBuffer - 1,
    };
    inventoryRef.current = nextInv;
    setInventory(nextInv);

    bufferTimerRef.current = INFLATION_BUFFER_DURATION;
    setBufferActiveUI(true);
    soundEngine.unlock();
    soundEngine.playMilestone();
    spawnBurst(PLAYER_X + 20, playerRef.current.y + 24, '#f59e0b', 14);
    labelsRef.current.push({
      x: PLAYER_X + 10,
      y: playerRef.current.y - 12,
      text: '¡INFLATION BUFFER 5s!',
      color: '#fbbf24',
      life: 1.1,
      maxLife: 1.1,
    });
  }, [spawnBurst]);

  const triggerJump = useCallback(() => {
    if (statusRef.current !== 'PLAYING') return;
    const p = playerRef.current;
    if (!p.isJumping) {
      p.isJumping = true;
      p.isDucking = false;
      p.vy = JUMP_VELOCITY;
      p.y = Math.min(p.y, GROUND_Y - STAND_H);
      soundEngine.unlock();
      soundEngine.playJump();
      spawnBurst(PLAYER_X + 18, GROUND_Y - 2, '#cbd5e1', 6);
    }
  }, [spawnBurst]);

  const setDuckState = useCallback((holding: boolean) => {
    duckHeldRef.current = holding;
    if (statusRef.current !== 'PLAYING') return;
    const p = playerRef.current;
    if (holding) {
      if (p.isJumping && p.vy < 420) {
        // Fast-fall slam in mid-air
        p.vy = 540;
        soundEngine.playDuck();
      } else if (!p.isJumping && !p.isDucking) {
        p.isDucking = true;
        p.y = GROUND_Y - DUCK_H;
        soundEngine.playDuck();
      }
    } else if (p.isDucking) {
      p.isDucking = false;
      p.y = GROUND_Y - STAND_H;
    }
  }, []);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shopOpenRef.current) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setShopOpen(false);
        }
        return;
      }

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        if (statusRef.current === 'PLAYING') {
          e.preventDefault();
          triggerJump();
        } else if (statusRef.current === 'GAME_OVER' && !e.repeat) {
          e.preventDefault();
          startNewRun();
        }
      } else if (e.code === 'Enter' && statusRef.current === 'GAME_OVER') {
        e.preventDefault();
        startNewRun();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        if (statusRef.current === 'PLAYING') {
          e.preventDefault();
          setDuckState(true);
        }
      } else if (e.code === 'KeyB' && !e.repeat) {
        if (statusRef.current === 'PLAYING') {
          e.preventDefault();
          activateInflationBuffer();
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (statusRef.current === 'PLAYING') {
          e.preventDefault();
          openMenu();
        } else if (statusRef.current === 'MENU' && hasActiveRun) {
          e.preventDefault();
          resumeRun();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        setDuckState(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    activateInflationBuffer,
    hasActiveRun,
    openMenu,
    resumeRun,
    setDuckState,
    startNewRun,
    triggerJump,
  ]);

  // Stop music on unmount
  useEffect(() => {
    return () => {
      soundEngine.stopMusic();
    };
  }, []);

  // Main Canvas animation & physics loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncTimer = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      tickRef.current += dt * 60;

      const currentStatus = statusRef.current;

      // Move clouds gently even in Menu idle preview
      for (const c of cloudsRef.current) {
        c.x -= c.speed * dt * (currentStatus === 'PLAYING' ? 1.5 : 0.7);
        if (c.x + c.width < -20) {
          c.x = CANVAS_WIDTH + 30 + Math.random() * 140;
          c.y = 32 + Math.random() * 90;
        }
      }

      if (currentStatus === 'MENU') {
        scrollRef.current += 90 * dt;
        playerRef.current.runTimer += dt;
        if (playerRef.current.runTimer >= 0.16) {
          playerRef.current.runTimer = 0;
          playerRef.current.runFrame = (playerRef.current.runFrame + 1) % 2;
        }
      }

      if (currentStatus === 'PLAYING') {
        elapsedRef.current += dt;

        // Currency Booster multiplier increases USD gain
        const boosterMult = getBoosterMultiplier(
          inventoryRef.current.currencyBoosterLevel
        );
        const rateGrowth = 0.24 * (1 + elapsedRef.current * 0.055) * boosterMult;
        scoreRef.current += rateGrowth * dt;

        // Inflation Buffer slows world speed by 42% for 5 seconds
        if (bufferTimerRef.current > 0) {
          bufferTimerRef.current = Math.max(0, bufferTimerRef.current - dt);
          if (bufferTimerRef.current === 0) {
            setBufferActiveUI(false);
          }
        }
        const bufferSlowFactor = bufferTimerRef.current > 0 ? 0.58 : 1.0;

        // Speed scales directly with USD rate
        const dollar = scoreRef.current;
        const speedBoost = Math.min(560, Math.pow(Math.max(0, dollar - 1), 0.72) * 58);
        const worldSpeed = (BASE_SPEED + speedBoost) * bufferSlowFactor;
        const multiplier = (BASE_SPEED + speedBoost) / BASE_SPEED;
        scrollRef.current += worldSpeed * dt;

        // Milestones
        const mIdx = nextMilestoneIdxRef.current;
        if (mIdx < MILESTONES.length && dollar >= MILESTONES[mIdx]) {
          bannerRef.current = {
            text: `¡DÓLAR A ${MILESTONES[mIdx].toFixed(2)}!`,
            timer: 1.8,
          };
          nextMilestoneIdxRef.current = mIdx + 1;
          soundEngine.playMilestone();
        }

        if (bannerRef.current) {
          bannerRef.current.timer -= dt;
          if (bannerRef.current.timer <= 0) {
            bannerRef.current = null;
          }
        }

        if (invulnTimerRef.current > 0) {
          invulnTimerRef.current = Math.max(0, invulnTimerRef.current - dt);
        }

        const p = playerRef.current;
        if (p.shieldTimer > 0) {
          p.shieldTimer = Math.max(0, p.shieldTimer - dt);
        }

        // Player vertical physics
        if (p.isJumping) {
          p.vy += GRAVITY * dt;
          p.y += p.vy * dt;
          const targetH = duckHeldRef.current ? DUCK_H : STAND_H;
          if (p.y >= GROUND_Y - targetH) {
            p.y = GROUND_Y - targetH;
            p.vy = 0;
            p.isJumping = false;
            p.isDucking = duckHeldRef.current;
            spawnBurst(PLAYER_X + 16, GROUND_Y - 2, '#94a3b8', 4);
          }
        } else {
          p.isDucking = duckHeldRef.current;
          p.y = GROUND_Y - (p.isDucking ? DUCK_H : STAND_H);
          p.runTimer += dt;
          const stepRate = Math.max(0.06, 0.14 / multiplier);
          if (p.runTimer >= stepRate) {
            p.runTimer = 0;
            p.runFrame = (p.runFrame + 1) % 2;
          }
        }

        // Spawn obstacles
        spawnTimerRef.current -= dt;
        if (spawnTimerRef.current <= 0) {
          const kind = pickObstacleForMap(mapRef.current, dollar);
          obstaclesRef.current.push(buildObstacle(nextIdRef.current++, kind));
          const minGap = Math.max(0.54, 1.18 - (multiplier - 1) * 0.24);
          const maxGap = Math.max(0.88, 1.78 - (multiplier - 1) * 0.3);
          spawnTimerRef.current = minGap + Math.random() * (maxGap - minGap);
        }

        // Spawn collectibles ($ bills & golden arepas)
        collectibleTimerRef.current -= dt;
        if (collectibleTimerRef.current <= 0) {
          const isArepa = Math.random() < 0.24;
          const highArc = Math.random() < 0.55;
          collectiblesRef.current.push({
            id: nextIdRef.current++,
            kind: isArepa ? 'arepa' : 'dollar',
            x: CANVAS_WIDTH + 60,
            y: highArc ? GROUND_Y - 108 : GROUND_Y - 46,
            width: 28,
            height: 24,
            phase: Math.random() * Math.PI * 2,
            collected: false,
          });
          collectibleTimerRef.current = 2.6 + Math.random() * 2.4;
        }

        // Player forgiving hitbox
        const pW = p.isDucking ? DUCK_W : STAND_W;
        const pH = p.isDucking ? DUCK_H : STAND_H;
        const pHit = {
          x: PLAYER_X + 7,
          y: p.y + 4,
          w: pW - 14,
          h: pH - 8,
        };

        // Update collectibles
        for (const item of collectiblesRef.current) {
          item.x -= worldSpeed * dt;
          if (
            !item.collected &&
            pHit.x < item.x + item.width &&
            pHit.x + pHit.w > item.x &&
            pHit.y < item.y + item.height &&
            pHit.y + pHit.h > item.y
          ) {
            item.collected = true;
            const boosterMult = getBoosterMultiplier(
              inventoryRef.current.currencyBoosterLevel
            );
            if (item.kind === 'arepa') {
              const bonus = 0.5 * boosterMult;
              scoreRef.current += bonus;
              p.shieldTimer = 4.5;
              soundEngine.playCollect(true);
              spawnBurst(item.x + 14, item.y + 12, '#fde047', 12);
              labelsRef.current.push({
                x: item.x,
                y: item.y - 6,
                text: `¡AREPA ESCUDO +${bonus.toFixed(2)}!`,
                color: '#fde047',
                life: 1.0,
                maxLife: 1.0,
              });
            } else {
              const bonus = 0.25 * boosterMult;
              scoreRef.current += bonus;
              soundEngine.playCollect(false);
              spawnBurst(item.x + 14, item.y + 12, '#4ade80', 9);
              labelsRef.current.push({
                x: item.x,
                y: item.y - 6,
                text: `+${bonus.toFixed(2)} USD`,
                color: '#86efac',
                life: 0.8,
                maxLife: 0.8,
              });
            }
          }
        }
        collectiblesRef.current = collectiblesRef.current.filter(
          (item) => !item.collected && item.x + item.width > -40
        );

        // Update obstacles & check collisions
        let crashed = false;
        const remainingObstacles: Obstacle[] = [];
        for (const obs of obstaclesRef.current) {
          obs.x -= worldSpeed * (obs.aerial ? 1.08 : 1.0) * dt;
          if (obs.x + obs.width < -60) continue;

          const oHit = {
            x: obs.x + 5,
            y: obs.y + 5,
            w: obs.width - 10,
            h: obs.height - 8,
          };

          const overlap =
            pHit.x < oHit.x + oHit.w &&
            pHit.x + pHit.w > oHit.x &&
            pHit.y < oHit.y + oHit.h &&
            pHit.y + pHit.h > oHit.y;

          if (overlap && invulnTimerRef.current <= 0) {
            if (p.shieldTimer > 0) {
              p.shieldTimer = 0;
              invulnTimerRef.current = 0.75;
              soundEngine.playJump();
              spawnBurst(obs.x + obs.width / 2, obs.y + obs.height / 2, '#fde047', 16);
              labelsRef.current.push({
                x: PLAYER_X,
                y: p.y - 12,
                text: '¡ESCUDO ROTO!',
                color: '#fb923c',
                life: 0.9,
                maxLife: 0.9,
              });
              continue; // consume obstacle
            } else if (inventoryRef.current.economicShield > 0) {
              const nextInv: ShopInventory = {
                ...inventoryRef.current,
                economicShield: inventoryRef.current.economicShield - 1,
              };
              inventoryRef.current = nextInv;
              setInventory(nextInv);
              invulnTimerRef.current = 0.95;
              soundEngine.playMilestone();
              spawnBurst(obs.x + obs.width / 2, obs.y + obs.height / 2, '#38bdf8', 18);
              labelsRef.current.push({
                x: PLAYER_X + 12,
                y: p.y - 14,
                text: '¡ECONOMIC SHIELD!',
                color: '#38bdf8',
                life: 1.0,
                maxLife: 1.0,
              });
              continue; // survive one hit
            } else {
              crashed = true;
            }
          }
          remainingObstacles.push(obs);
        }
        obstaclesRef.current = remainingObstacles;

        // Update particles & floating labels
        for (const pt of particlesRef.current) {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 480 * dt;
          pt.life -= dt;
        }
        particlesRef.current = particlesRef.current.filter((pt) => pt.life > 0);

        for (const lbl of labelsRef.current) {
          lbl.y -= 42 * dt;
          lbl.life -= dt;
        }
        labelsRef.current = labelsRef.current.filter((lbl) => lbl.life > 0);

        // Sync HUD every ~60ms
        hudSyncTimer += dt;
        if (hudSyncTimer >= 0.06 || crashed) {
          hudSyncTimer = 0;
          setDisplayScore(scoreRef.current);
          setPeakMultiplier(multiplier);
        }

        if (crashed) {
          soundEngine.stopMusic();
          soundEngine.playCrash();
          spawnBurst(PLAYER_X + 20, p.y + 24, '#ef4444', 22);
          spawnBurst(PLAYER_X + 20, p.y + 24, '#fde047', 10);

          const finalVal = scoreRef.current;
          const ptsEarned = Math.max(5, Math.round((finalVal - 1) * 12 + 5));
          setEarnedPoints(ptsEarned);
          setWalletPoints((prev) => prev + ptsEarned);
          setDisplayScore(finalVal);
          setPeakMultiplier(multiplier);
          setHasActiveRun(false);
          bufferTimerRef.current = 0;
          setBufferActiveUI(false);

          if (finalVal > bestScoreRef.current) {
            bestScoreRef.current = finalVal;
            setBestScore(finalVal);
            setIsNewRecord(true);
            try {
              localStorage.setItem(STORAGE_BEST, finalVal.toFixed(2));
            } catch {
              // Ignore storage errors
            }
          } else {
            setIsNewRecord(false);
          }

          setStatus('GAME_OVER');
          statusRef.current = 'GAME_OVER';
        }
      }

      // Render frame
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      drawMapBackground(
        ctx,
        mapRef.current,
        scrollRef.current,
        cloudsRef.current,
        scoreRef.current
      );

      for (const item of collectiblesRef.current) {
        drawCollectible(ctx, item, tickRef.current);
      }

      for (const obs of obstaclesRef.current) {
        drawObstacle(ctx, obs, tickRef.current);
      }

      const p = playerRef.current;
      const blinkHide =
        invulnTimerRef.current > 0 && Math.floor(tickRef.current / 3) % 2 === 0;
      if (!blinkHide) {
        drawCharacter(ctx, characterRef.current, PLAYER_X, p.y, {
          frame: p.runFrame,
          isDucking: p.isDucking,
          isJumping: p.isJumping,
          isCrashed: currentStatus === 'GAME_OVER',
          shieldActive: p.shieldTimer > 0,
          tick: tickRef.current,
        });
      }

      // Particles
      for (const pt of particlesRef.current) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.globalAlpha = 1;

      // Floating pickup text
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      for (const lbl of labelsRef.current) {
        ctx.globalAlpha = Math.max(0, lbl.life / lbl.maxLife);
        ctx.fillStyle = '#090d16';
        ctx.fillText(lbl.text, Math.round(lbl.x) + 15, Math.round(lbl.y) + 2);
        ctx.fillStyle = lbl.color;
        ctx.fillText(lbl.text, Math.round(lbl.x) + 14, Math.round(lbl.y));
      }
      ctx.globalAlpha = 1;

      // On-canvas milestone / speed banner
      if (bannerRef.current && currentStatus === 'PLAYING') {
        const b = bannerRef.current;
        ctx.save();
        ctx.globalAlpha = Math.min(1, b.timer * 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(CANVAS_WIDTH / 2 - 170, 26, 340, 38);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.strokeRect(CANVAS_WIDTH / 2 - 170, 26, 340, 38);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 16px "Silkscreen", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(b.text, CANVAS_WIDTH / 2, 51);
        ctx.restore();
      }

      // Active Upgrade & Shield HUD bars on top-left of canvas
      if (currentStatus === 'PLAYING') {
        let hudY = 16;

        if (p.shieldTimer > 0) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
          ctx.fillRect(16, hudY, 174, 22);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(20, hudY + 4, Math.round((p.shieldTimer / 4.5) * 166), 14);
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText('ESCUDO AREPA', 26, hudY + 15);
          hudY += 28;
        }

        if (bufferTimerRef.current > 0) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(16, hudY, 196, 22);
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(
            20,
            hudY + 4,
            Math.round((bufferTimerRef.current / INFLATION_BUFFER_DURATION) * 188),
            14
          );
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText(
            `BUFFER ${bufferTimerRef.current.toFixed(1)}s`,
            26,
            hudY + 15
          );
          hudY += 28;
        }

        if (inventoryRef.current.economicShield > 0) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
          ctx.fillRect(16, hudY, 174, 22);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(16, hudY, 174, 22);
          ctx.fillStyle = '#7dd3fc';
          ctx.font = 'bold 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText(
            `ECONOMIC SHIELD x${inventoryRef.current.economicShield}`,
            24,
            hudY + 15
          );
          hudY += 28;
        }

        const boostMult = getBoosterMultiplier(
          inventoryRef.current.currencyBoosterLevel
        );
        if (boostMult > 1.0) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
          ctx.fillRect(16, hudY, 146, 22);
          ctx.strokeStyle = '#22c55e';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(16, hudY, 146, 22);
          ctx.fillStyle = '#86efac';
          ctx.font = 'bold 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`BOOSTER ${boostMult.toFixed(2)}x`, 24, hudY + 15);
        }
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [spawnBurst]);

  const toggleMute = () => {
    soundEngine.unlock();
    const next = !muted;
    setMuted(next);
    if (!next) {
      soundEngine.playClick();
    }
  };

  return (
    <div className="relative flex h-dvh w-screen flex-col overflow-hidden bg-[#141923] text-slate-50">
      {/* Top Bar (3-zone contract) */}
      <header className="z-10 flex shrink-0 items-center justify-between gap-3 border-b-2 border-[#2e3b52] bg-[#1c2433] px-3 py-2 sm:px-5 landscape-short:py-1 landscape-short:px-3 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
        <h1 className="font-arcade whitespace-nowrap shrink-0 text-sm sm:text-xl landscape-short:text-sm font-bold tracking-wider text-yellow-300 drop-shadow-[2px_2px_0_#7f1d1d]">
          CHÁVEZ INFLACIÓN
        </h1>

        <div className="flex items-center gap-2 rounded-md border-2 border-emerald-500 bg-slate-950 px-3 py-1 landscape-short:py-0.5 font-extrabold tabular-nums text-emerald-300 text-xs sm:text-base landscape-short:text-xs whitespace-nowrap shrink-0">
          <span>USD</span>
          <span>{displayScore.toFixed(2)}</span>
          <span className="text-red-500" aria-hidden="true">
            ▲
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className={`inline-flex min-h-[38px] landscape-short:min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-md border-2 px-2.5 py-1.5 landscape-short:py-1 text-xs sm:text-sm font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
              muted
                ? 'border-red-400 bg-red-700 text-white'
                : 'border-slate-500 bg-[#243044] text-slate-100 hover:bg-[#2f3e58]'
            }`}
          >
            {muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {muted ? 'SONIDO: OFF' : 'SONIDO: ON'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              openMenu();
            }}
            className="min-h-[38px] landscape-short:min-h-[34px] whitespace-nowrap rounded-md border-2 border-slate-500 bg-[#243044] px-3 py-1.5 landscape-short:py-1 text-xs sm:text-sm font-extrabold text-slate-100 transition-colors hover:bg-[#2f3e58] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
          >
            MENÚ
          </button>
        </div>
      </header>

      {/* Main Game Stage */}
      <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#0b0e14]">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onPointerDown={() => {
            if (statusRef.current === 'PLAYING') {
              triggerJump();
            }
          }}
          className="pixelated touch-none h-full w-full max-h-full max-w-full object-contain"
        />

        {/* Touch & Mouse Controls during active gameplay */}
        {status === 'PLAYING' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 landscape-short:bottom-2 z-10 flex items-center justify-between gap-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6">
            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                setDuckState(true);
              }}
              onPointerUp={() => setDuckState(false)}
              onPointerLeave={() => setDuckState(false)}
              onPointerCancel={() => setDuckState(false)}
              className="pointer-events-auto touch-none min-h-[46px] min-w-[104px] landscape-short:min-w-[116px] rounded-xl border-2 border-slate-400 bg-slate-800/80 px-4 py-2.5 text-sm font-extrabold text-white backdrop-blur-xs active:translate-y-0.5 active:bg-slate-700"
            >
              AGACHAR
            </button>

            <div className="flex items-center gap-2.5">
              {inventory.inflationBuffer > 0 && (
                <button
                  type="button"
                  disabled={bufferActiveUI}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    activateInflationBuffer();
                  }}
                  className={`pointer-events-auto touch-none min-h-[46px] whitespace-nowrap rounded-xl border-2 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white backdrop-blur-xs transition-colors ${
                    bufferActiveUI
                      ? 'border-amber-300 bg-amber-500/80'
                      : 'border-amber-400 bg-amber-700/90 active:translate-y-0.5 active:bg-amber-600'
                  }`}
                >
                  {bufferActiveUI
                    ? 'BUFFER ACTIVO'
                    : `BUFFER (B) x${inventory.inflationBuffer}`}
                </button>
              )}

              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  triggerJump();
                }}
                className="pointer-events-auto touch-none min-h-[46px] min-w-[104px] landscape-short:min-w-[116px] rounded-xl border-2 border-emerald-400 bg-emerald-700/85 px-4 py-2.5 text-sm font-extrabold text-white backdrop-blur-xs active:translate-y-0.5 active:bg-emerald-600"
              >
                SALTAR
              </button>
            </div>
          </div>
        )}

        {status === 'MENU' && !shopOpen && (
          <SetupModal
            character={character}
            map={map}
            music={music}
            bestScore={bestScore}
            points={walletPoints}
            hasActiveRun={hasActiveRun}
            onSelectCharacter={setCharacter}
            onSelectMap={setMap}
            onSelectMusic={setMusic}
            onStart={startNewRun}
            onOpenShop={() => setShopOpen(true)}
            onResume={resumeRun}
          />
        )}

        {status === 'GAME_OVER' && !shopOpen && (
          <GameOverModal
            finalScore={displayScore}
            bestScore={bestScore}
            peakMultiplier={peakMultiplier}
            earnedPoints={earnedPoints}
            totalPoints={walletPoints}
            isNewRecord={isNewRecord}
            onRestart={startNewRun}
            onOpenMenu={openMenu}
            onOpenShop={() => setShopOpen(true)}
          />
        )}

        {shopOpen && status !== 'PLAYING' && (
          <ShopModal
            points={walletPoints}
            inventory={inventory}
            onBuyUpgrade={handleBuyUpgrade}
            onClose={() => setShopOpen(false)}
            onStartRun={startNewRun}
          />
        )}
      </main>

      {/* Portrait Mobile Orientation Prompt */}
      {!rotateHintDismissed && (
        <div
          className="hidden mobile-portrait:flex fixed inset-0 z-40 flex-col items-center justify-center bg-[#0a0e16]/95 p-6 text-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rotate-title"
        >
          <div className="max-w-xs rounded-lg border-2 border-yellow-400 bg-[#182030] p-5 shadow-2xl">
            <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-lg border border-yellow-400/50 bg-yellow-400/10 text-yellow-300">
              <RotateCw className="h-7 w-7" aria-hidden="true" />
            </div>
            <h2
              id="rotate-title"
              className="font-arcade text-base font-bold text-yellow-300"
            >
              PON EL TELÉFONO DE LADO
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Gira tu teléfono en horizontal para ver todo el mapa completo y tener mejor control con los dos pulgares.
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playClick();
                setRotateHintDismissed(true);
              }}
              className="mt-4 min-h-[44px] w-full rounded-md border-2 border-slate-500 bg-[#243044] px-4 py-2 text-xs font-extrabold text-slate-100 transition-colors hover:bg-[#2f3e58]"
            >
              SEGUIR EN VERTICAL
            </button>
          </div>
        </div>
      )}
      <OfflineIndicator />
    </div>
  );
}
