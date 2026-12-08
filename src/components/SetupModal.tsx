import { ShoppingBag } from 'lucide-react';
import { soundEngine } from '../game/audio';
import {
  CHARACTERS,
  MAPS,
  MUSIC_TRACKS,
  type CharacterId,
  type MapId,
  type MusicId,
} from '../game/types';
import { CharacterPreview } from './CharacterPreview';
import { PWAInstallButton } from './PWAInstallButton';

interface SetupModalProps {
  character: CharacterId;
  map: MapId;
  music: MusicId;
  bestScore: number;
  points: number;
  hasActiveRun: boolean;
  onSelectCharacter: (id: CharacterId) => void;
  onSelectMap: (id: MapId) => void;
  onSelectMusic: (id: MusicId) => void;
  onStart: () => void;
  onOpenShop: () => void;
  onResume?: () => void;
}

export function SetupModal({
  character,
  map,
  music,
  bestScore,
  points,
  hasActiveRun,
  onSelectCharacter,
  onSelectMap,
  onSelectMusic,
  onStart,
  onOpenShop,
  onResume,
}: SetupModalProps) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-[#0a0e16]/90 p-2 sm:p-4 landscape-short:p-2"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-title"
    >
      <div className="w-full max-w-4xl max-h-[94dvh] overflow-y-auto rounded-lg border-2 border-sky-400 bg-[#182030] p-3 sm:p-5 landscape-short:p-3 shadow-2xl">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-700/80 pb-2.5 landscape-short:pb-2">
          <div>
            <h2
              id="setup-title"
              className="font-arcade text-sm sm:text-xl landscape-short:text-sm font-bold tracking-wide text-yellow-300"
            >
              CONFIGURACIÓN DE PARTIDA
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm landscape-short:hidden text-slate-300">
              Elige personaje, mapa de Venezuela y pista musical. ¡Mientras más sube el dólar, más rápido va!
            </p>
          </div>
          <div className="flex items-center gap-4 text-right tabular-nums">
            <div>
              <div className="text-[10px] sm:text-[11px] text-slate-400">PUNTOS</div>
              <div className="text-xs sm:text-base font-extrabold text-yellow-300">
                {points} PTS
              </div>
            </div>
            <div>
              <div className="text-[10px] sm:text-[11px] text-slate-400">RÉCORD</div>
              <div className="text-xs sm:text-base font-extrabold text-emerald-300">
                USD {bestScore.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 landscape-short:mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {/* Column 1: Character */}
          <section className="rounded-md border border-slate-700 bg-[#101622] p-2.5 landscape-short:p-2">
            <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-yellow-300">
              1. Personaje
            </h3>
            <div className="flex flex-col gap-1.5">
              {CHARACTERS.map((char) => {
                const selected = character === char.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playClick();
                      onSelectCharacter(char.id);
                    }}
                    className={`flex items-center gap-2 rounded-md border px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
                      selected
                        ? 'border-red-400 bg-red-600/90 text-white'
                        : 'border-slate-700 bg-[#1c2538] text-slate-100 hover:border-slate-500 hover:bg-[#243044]'
                    }`}
                  >
                    <CharacterPreview characterId={char.id} active={selected} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs sm:text-sm font-extrabold">
                        {char.name}
                      </div>
                      <div
                        className={`truncate text-[11px] ${
                          selected ? 'text-red-100' : 'text-slate-400'
                        }`}
                      >
                        {char.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Column 2: Venezuela Map */}
          <section className="rounded-md border border-slate-700 bg-[#101622] p-3">
            <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-yellow-300">
              2. Mapa de Venezuela
            </h3>
            <div className="flex flex-col gap-2">
              {MAPS.map((m) => {
                const selected = map === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playClick();
                      onSelectMap(m.id);
                    }}
                    className={`flex items-center gap-2.5 rounded-md border px-2.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
                      selected
                        ? 'border-sky-300 bg-sky-700 text-white'
                        : 'border-slate-700 bg-[#1c2538] text-slate-100 hover:border-slate-500 hover:bg-[#243044]'
                    }`}
                  >
                    <span
                      className="h-9 w-9 shrink-0 rounded border border-slate-900/60"
                      style={{
                        background: `linear-gradient(180deg, ${m.skyTop} 0%, ${m.skyBottom} 68%, ${m.groundColor} 68%, ${m.groundColor} 100%)`,
                      }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs sm:text-sm font-extrabold">
                        {m.name}
                      </div>
                      <div
                        className={`truncate text-[11px] ${
                          selected ? 'text-sky-100' : 'text-slate-400'
                        }`}
                      >
                        {m.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Column 3: Music Track */}
          <section className="rounded-md border border-slate-700 bg-[#101622] p-3">
            <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-yellow-300">
              3. Pista Musical
            </h3>
            <div className="flex flex-col gap-2">
              {MUSIC_TRACKS.map((track) => {
                const selected = music === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      soundEngine.unlock();
                      soundEngine.playClick();
                      onSelectMusic(track.id);
                    }}
                    className={`flex flex-col justify-center rounded-md border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
                      selected
                        ? 'border-emerald-300 bg-emerald-700 text-white'
                        : 'border-slate-700 bg-[#1c2538] text-slate-100 hover:border-slate-500 hover:bg-[#243044]'
                    }`}
                  >
                    <div className="truncate text-xs sm:text-sm font-extrabold">
                      {track.name}
                    </div>
                    <div
                      className={`truncate text-[11px] ${
                        selected ? 'text-emerald-100' : 'text-slate-400'
                      }`}
                    >
                      {track.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/80 pt-3">
          <div className="text-xs text-slate-300">
            <span>Saltar: Espacio / ↑</span>
            <span aria-hidden="true"> · </span>
            <span>Agachar: ↓</span>
            <span aria-hidden="true"> · </span>
            <span>Buffer: B</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playClick();
                onOpenShop();
              }}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md border-2 border-yellow-400 bg-amber-600 px-4 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-amber-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              TIENDA
            </button>
            {hasActiveRun && onResume && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onResume();
                }}
                className="min-h-[42px] whitespace-nowrap rounded-md border-2 border-slate-400 bg-slate-700 px-4 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
              >
                CONTINUAR
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playClick();
                onStart();
              }}
              className="min-h-[42px] whitespace-nowrap rounded-md border-2 border-emerald-300 bg-emerald-600 px-6 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
            >
              {hasActiveRun ? 'NUEVA PARTIDA' : 'ARRANCAR PARTIDA'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
