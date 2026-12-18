import {useEffect, useRef} from 'react';
import {RotateCcw, Shuffle, Trophy, Undo2} from 'lucide-react';
import {Player} from '../types/farkle';

interface VictoryCelebrationProps {
  winner: Player;
  rankedPlayers: Player[];
  onPlayAgainSameOrder: () => void;
  onNewGameArrange: () => void;
  onUndoLastRoll: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  decay: number;
}

const FIREWORK_COLORS = [
  '#FACC15', // Logo Gold
  '#2563EB', // Logo Cobalt Blue
  '#06B6D4', // Logo Cyan
  '#10B981', // Logo Emerald
  '#F97316', // Logo Orange
  '#EC4899', // Logo Magenta
  '#FFFFFF',
];

export function VictoryCelebration({
  winner,
  rankedPlayers,
  onPlayAgainSameOrder,
  onNewGameArrange,
  onUndoLastRoll,
}: VictoryCelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animFrame = 0;
    let particles: Particle[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnBurst = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 2.5 + Math.random() * 6.5;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
          size: 2.2 + Math.random() * 3.4,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
        });
      }
    };

    // Initial celebratory blasts
    spawnBurst(canvas.width * 0.25, canvas.height * 0.3, 55);
    spawnBurst(canvas.width * 0.75, canvas.height * 0.28, 55);
    spawnBurst(canvas.width * 0.5, canvas.height * 0.22, 70);

    let tick = 0;
    const render = () => {
      tick++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (tick % 42 === 0) {
        const rx = canvas.width * (0.15 + Math.random() * 0.7);
        const ry = canvas.height * (0.15 + Math.random() * 0.4);
        spawnBurst(rx, ry, 46);
      }

      particles = particles.filter((p) => p.alpha > 0.02);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.07; // gravity
        p.vx *= 0.985;
        p.alpha -= p.decay;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animFrame = requestAnimationFrame(render);
    };

    animFrame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animFrame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-heading"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#06070B]/92 p-4 backdrop-blur-md"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />

      <div className="animate-victory-enter relative z-10 my-auto w-full max-w-2xl rounded-3xl border border-amber-400/35 bg-[#10131C]/95 p-6 shadow-2xl shadow-amber-500/15 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4 flex items-center justify-center">
            <img
              src="/assets/aistudio/image_1b736044.png"
              alt="Sandblasted Signs Logo"
              referrerPolicy="no-referrer"
              className="h-20 w-20 rounded-full object-contain shadow-lg ring-2 ring-amber-400/50 sm:h-24 sm:w-24"
            />
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold tracking-wide text-amber-300">
            <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>10,000+ Point Winner</span>
          </div>

          <h1
            id="victory-heading"
            className="font-display leader-gold-glow mt-2 text-4xl font-black tracking-tight text-amber-400 sm:text-6xl"
          >
            {winner.name} Wins!
          </h1>

          <p className="mt-2 font-mono-tabular text-2xl font-extrabold text-white sm:text-3xl">
            {winner.score.toLocaleString()} <span className="text-base font-semibold text-slate-400">PTS</span>
          </p>
        </div>

        {/* Final Standings */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-[#0A0C12] p-4">
          <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Final Standings</span>
            <span>{rankedPlayers.length} Players</span>
          </div>
          <div className="max-h-56 divide-y divide-white/8 overflow-y-auto pr-1">
            {rankedPlayers.map((player, index) => {
              const isFirst = index === 0;
              return (
                <div
                  key={player.id}
                  className="flex items-center justify-between py-2.5 text-sm sm:text-base"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-mono-tabular w-6 text-right font-bold ${
                        isFirst ? 'text-amber-400' : 'text-slate-500'
                      }`}
                    >
                      #{index + 1}
                    </span>
                    <span
                      className={`truncate font-bold ${
                        isFirst ? 'text-amber-400' : 'text-slate-100'
                      }`}
                    >
                      {player.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden text-xs text-slate-500 sm:inline">
                      {player.rollCount} turns
                    </span>
                    <span
                      className={`font-mono-tabular font-extrabold ${
                        isFirst ? 'text-amber-400' : 'text-slate-200'
                      }`}
                    >
                      {player.score.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onPlayAgainSameOrder}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition-transform hover:bg-blue-500 active:scale-[0.98] whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onNewGameArrange}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-5 py-3 text-sm font-bold text-amber-300 transition-transform hover:bg-amber-400/20 active:scale-[0.98] whitespace-nowrap"
          >
            <Shuffle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>New Game &amp; Arrange Order</span>
          </button>

          <button
            type="button"
            onClick={onUndoLastRoll}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap"
          >
            <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Undo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
