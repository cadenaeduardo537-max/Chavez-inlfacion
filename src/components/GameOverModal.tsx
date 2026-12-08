import { RotateCcw, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { soundEngine } from '../game/audio';

interface GameOverModalProps {
  finalScore: number;
  bestScore: number;
  peakMultiplier: number;
  earnedPoints: number;
  totalPoints: number;
  isNewRecord: boolean;
  onRestart: () => void;
  onOpenMenu: () => void;
  onOpenShop: () => void;
}

export function GameOverModal({
  finalScore,
  bestScore,
  peakMultiplier,
  earnedPoints,
  totalPoints,
  isNewRecord,
  onRestart,
  onOpenMenu,
  onOpenShop,
}: GameOverModalProps) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-[#0a0e16]/85 p-3 landscape-short:p-2"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
    >
      <div className="w-full max-w-lg max-h-[94dvh] overflow-y-auto rounded-lg border-2 border-red-500 bg-[#182030] p-4 sm:p-5 landscape-short:p-3 text-center shadow-2xl">
        <h2
          id="gameover-title"
          className="font-arcade text-base sm:text-2xl landscape-short:text-base font-bold text-red-400"
        >
          ¡TE ALCANZÓ LA INFLACIÓN!
        </h2>

        {isNewRecord ? (
          <p className="mt-1 text-xs sm:text-sm font-extrabold text-yellow-300">
            ¡NUEVO RÉCORD HISTÓRICO!
          </p>
        ) : (
          <p className="mt-1 text-xs sm:text-sm landscape-short:hidden text-slate-300">
            El dólar siguió subiendo sin frenos.
          </p>
        )}

        <div className="mt-3 landscape-short:mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4 rounded-md border border-slate-700 bg-[#101622] p-2.5 landscape-short:p-2 tabular-nums">
          <div>
            <div className="text-[11px] text-slate-400">DÓLAR FINAL</div>
            <div className="mt-0.5 text-base font-extrabold text-emerald-300">
              {finalScore.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">VELOCIDAD</div>
            <div className="mt-0.5 text-base font-extrabold text-yellow-300">
              {peakMultiplier.toFixed(1)}x
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">GANADOS</div>
            <div className="mt-0.5 text-base font-extrabold text-amber-300">
              +{earnedPoints} PTS
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">RÉCORD</div>
            <div className="mt-0.5 text-base font-extrabold text-sky-300">
              {bestScore.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="mt-2.5 text-xs font-bold tabular-nums text-slate-300">
          Saldo actual en tienda: <span className="text-yellow-300">{totalPoints} PTS</span>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onOpenMenu();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border-2 border-slate-500 bg-slate-700 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            MENÚ
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onOpenShop();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border-2 border-yellow-400 bg-amber-600 px-4 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-amber-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            TIENDA
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.unlock();
              soundEngine.playClick();
              onRestart();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border-2 border-emerald-300 bg-emerald-600 px-5 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            JUGAR DE NUEVO
          </button>
        </div>
        <p className="mt-3 text-[11px] text-slate-400">
          Presiona Espacio o Enter para reintentar al instante
        </p>
      </div>
    </div>
  );
}
