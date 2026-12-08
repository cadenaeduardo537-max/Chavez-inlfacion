import { Gauge, Play, Shield, TrendingUp, X } from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  CURRENCY_BOOSTER_COSTS,
  ECONOMIC_SHIELD_COST,
  ECONOMIC_SHIELD_MAX,
  INFLATION_BUFFER_COST,
  INFLATION_BUFFER_MAX,
  getBoosterMultiplier,
  type ShopInventory,
  type UpgradeId,
} from '../game/types';

interface ShopModalProps {
  points: number;
  inventory: ShopInventory;
  onBuyUpgrade: (upgrade: UpgradeId) => void;
  onClose: () => void;
  onStartRun: () => void;
}

export function ShopModal({
  points,
  inventory,
  onBuyUpgrade,
  onClose,
  onStartRun,
}: ShopModalProps) {
  const boosterMaxed =
    inventory.currencyBoosterLevel >= CURRENCY_BOOSTER_COSTS.length;
  const boosterCost = boosterMaxed
    ? 0
    : CURRENCY_BOOSTER_COSTS[inventory.currencyBoosterLevel];
  const currentMult = getBoosterMultiplier(inventory.currencyBoosterLevel);
  const nextMult = boosterMaxed
    ? currentMult
    : getBoosterMultiplier(inventory.currencyBoosterLevel + 1);

  const shieldMaxed = inventory.economicShield >= ECONOMIC_SHIELD_MAX;
  const bufferMaxed = inventory.inflationBuffer >= INFLATION_BUFFER_MAX;

  const canBuyShield = !shieldMaxed && points >= ECONOMIC_SHIELD_COST;
  const canBuyBuffer = !bufferMaxed && points >= INFLATION_BUFFER_COST;
  const canBuyBooster = !boosterMaxed && points >= boosterCost;

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center bg-[#0a0e16]/92 p-2 sm:p-4 landscape-short:p-2"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-title"
    >
      <div className="w-full max-w-4xl max-h-[94dvh] overflow-y-auto rounded-lg border-2 border-yellow-400 bg-[#182030] p-3 sm:p-5 landscape-short:p-3 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 pb-2.5 landscape-short:pb-2">
          <div>
            <h2
              id="shop-title"
              className="font-arcade text-sm sm:text-xl landscape-short:text-sm font-bold tracking-wide text-yellow-300"
            >
              TIENDA DE MEJORAS
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm landscape-short:hidden text-slate-300">
              Gasta los puntos ganados en tus partidas para resistir la hiperinflación.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="rounded-md border-2 border-emerald-500/70 bg-[#101622] px-2.5 py-1 text-right tabular-nums">
              <div className="text-[10px] font-bold uppercase text-slate-400">
                SALDO DISPONIBLE
              </div>
              <div className="text-xs sm:text-base font-extrabold text-emerald-300">
                {points} PTS
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Cerrar tienda"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-600 bg-[#243044] text-slate-200 transition-colors hover:bg-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-3 landscape-short:mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {/* Upgrade 1: Economic Shield */}
          <article className="flex flex-col justify-between rounded-md border border-slate-700 bg-[#101622] p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-sky-400/50 bg-sky-950/60 text-sky-300">
                  <Shield className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-bold tabular-nums text-sky-300">
                  En reserva: {inventory.economicShield}/{ECONOMIC_SHIELD_MAX}
                </span>
              </div>
              <h3 className="mt-3 text-sm sm:text-base font-extrabold text-white">
                Economic Shield
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Te permite sobrevivir a un choque contra cualquier obstáculo sin perder la partida. Se activa automáticamente al recibir un impacto.
              </p>
            </div>

            <button
              type="button"
              disabled={!canBuyShield}
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playCollect(true);
                onBuyUpgrade('economicShield');
              }}
              className={`mt-4 min-h-[42px] w-full whitespace-nowrap rounded-md border-2 px-3 py-2 text-xs sm:text-sm font-extrabold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
                shieldMaxed
                  ? 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-400'
                  : canBuyShield
                    ? 'border-sky-300 bg-sky-600 text-white hover:bg-sky-500'
                    : 'cursor-not-allowed border-slate-700 bg-slate-800/70 text-slate-500'
              }`}
            >
              {shieldMaxed
                ? 'STOCK MÁXIMO'
                : `COMPRAR · ${ECONOMIC_SHIELD_COST} PTS`}
            </button>
          </article>

          {/* Upgrade 2: Inflation Buffer */}
          <article className="flex flex-col justify-between rounded-md border border-slate-700 bg-[#101622] p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-amber-400/50 bg-amber-950/60 text-amber-300">
                  <Gauge className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-bold tabular-nums text-amber-300">
                  En reserva: {inventory.inflationBuffer}/{INFLATION_BUFFER_MAX}
                </span>
              </div>
              <h3 className="mt-3 text-sm sm:text-base font-extrabold text-white">
                Inflation Buffer
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Reduce la velocidad del juego durante 5 segundos cuando el dólar se dispara. Actívalo en carrera con la tecla B o el botón BUFFER.
              </p>
            </div>

            <button
              type="button"
              disabled={!canBuyBuffer}
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playCollect(true);
                onBuyUpgrade('inflationBuffer');
              }}
              className={`mt-4 min-h-[42px] w-full whitespace-nowrap rounded-md border-2 px-3 py-2 text-xs sm:text-sm font-extrabold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
                bufferMaxed
                  ? 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-400'
                  : canBuyBuffer
                    ? 'border-amber-300 bg-amber-600 text-white hover:bg-amber-500'
                    : 'cursor-not-allowed border-slate-700 bg-slate-800/70 text-slate-500'
              }`}
            >
              {bufferMaxed
                ? 'STOCK MÁXIMO'
                : `COMPRAR · ${INFLATION_BUFFER_COST} PTS`}
            </button>
          </article>

          {/* Upgrade 3: Currency Booster */}
          <article className="flex flex-col justify-between rounded-md border border-slate-700 bg-[#101622] p-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-emerald-400/50 bg-emerald-950/60 text-emerald-300">
                  <TrendingUp className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-bold tabular-nums text-emerald-300">
                  Nivel {inventory.currencyBoosterLevel}/5 · {currentMult.toFixed(2)}x
                </span>
              </div>
              <h3 className="mt-3 text-sm sm:text-base font-extrabold text-white">
                Currency Booster
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                Aumenta permanentemente tu multiplicador de puntuación USD y las recompensas recogidas.
                {!boosterMaxed && (
                  <span className="mt-1 block font-bold text-emerald-300">
                    Siguiente nivel: {currentMult.toFixed(2)}x → {nextMult.toFixed(2)}x
                  </span>
                )}
              </p>
            </div>

            <button
              type="button"
              disabled={!canBuyBooster}
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playMilestone();
                onBuyUpgrade('currencyBooster');
              }}
              className={`mt-4 min-h-[42px] w-full whitespace-nowrap rounded-md border-2 px-3 py-2 text-xs sm:text-sm font-extrabold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
                boosterMaxed
                  ? 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-400'
                  : canBuyBooster
                    ? 'border-emerald-300 bg-emerald-600 text-white hover:bg-emerald-500'
                    : 'cursor-not-allowed border-slate-700 bg-slate-800/70 text-slate-500'
              }`}
            >
              {boosterMaxed
                ? 'NIVEL MÁXIMO'
                : `MEJORAR · ${boosterCost} PTS`}
            </button>
          </article>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/80 pt-3">
          <div className="text-xs text-slate-400">
            Ganas puntos al terminar cada ronda según el valor alcanzado del dólar.
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="min-h-[42px] whitespace-nowrap rounded-md border-2 border-slate-500 bg-slate-700 px-4 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
            >
              VOLVER
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playClick();
                onStartRun();
              }}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md border-2 border-emerald-300 bg-emerald-600 px-5 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              JUGAR AHORA
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
