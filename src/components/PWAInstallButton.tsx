import { Download, Share } from 'lucide-react';
import { useState } from 'react';
import { soundEngine } from '../game/audio';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          soundEngine.unlock();
          soundEngine.playClick();
          void install();
        }}
        className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md border-2 border-sky-300 bg-sky-600 px-4 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        INSTALAR APP
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            soundEngine.unlock();
            soundEngine.playClick();
            setShowIOSGuide(true);
          }}
          className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md border-2 border-sky-300 bg-sky-600 px-4 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          INSTALAR APP
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0e16]/85 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-lg border-2 border-sky-400 bg-[#182030] p-5 text-left shadow-2xl">
              <h3
                id="ios-install-title"
                className="font-arcade text-base font-bold text-yellow-300"
              >
                INSTALAR EN iPHONE / iPAD
              </h3>
              <ol className="mt-3 space-y-2 text-xs sm:text-sm text-slate-200">
                <li className="flex items-center gap-2">
                  <span>1. Toca el botón Compartir</span>
                  <Share className="h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
                  <span>en Safari.</span>
                </li>
                <li>
                  2. Desliza y selecciona <strong>Agregar a inicio</strong>.
                </li>
                <li>3. Ábrela desde tu pantalla de inicio para jugar sin barra del navegador.</li>
              </ol>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowIOSGuide(false);
                }}
                className="mt-4 min-h-[42px] w-full rounded-md border-2 border-slate-500 bg-slate-700 px-4 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors hover:bg-slate-600"
              >
                ENTENDIDO
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
