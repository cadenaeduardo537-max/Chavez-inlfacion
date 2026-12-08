import { useEffect, useRef } from 'react';
import { drawCharacter } from '../game/sprites';
import type { CharacterId } from '../game/types';

interface CharacterPreviewProps {
  characterId: CharacterId;
  active: boolean;
}

export function CharacterPreview({ characterId, active }: CharacterPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawCharacter(ctx, characterId, 11, 6, {
        frame: active ? frame : 0,
        isDucking: false,
        isJumping: false,
        isCrashed: false,
      });
    };

    render();
    if (!active) return;

    const timer = window.setInterval(() => {
      frame = (frame + 1) % 2;
      render();
    }, 220);

    return () => window.clearInterval(timer);
  }, [characterId, active]);

  return (
    <canvas
      ref={canvasRef}
      width={60}
      height={66}
      className="pixelated h-11 w-10 shrink-0 rounded bg-slate-950/80 border border-slate-700"
      aria-hidden="true"
    />
  );
}
