import {ArrowRight, Flame, Trophy} from 'lucide-react';
import {LastTransition, Player, WINNING_SCORE} from '../types/farkle';

interface PlayerTransitionBannerProps {
  currentPlayer: Player;
  nextPlayer: Player;
  isLeader: boolean;
  roundNumber: number;
  lastTransition: LastTransition | null;
  turnIndex: number;
  totalPlayers: number;
}

const RAY_COLORS = [
  '#FACC15',
  '#06B6D4',
  '#10B981',
  '#F97316',
  '#EC4899',
  '#3B82F6',
];

export function PlayerTransitionBanner({
  currentPlayer,
  nextPlayer,
  isLeader,
  roundNumber,
  lastTransition,
  turnIndex,
  totalPlayers,
}: PlayerTransitionBannerProps) {
  const remaining = Math.max(0, WINNING_SCORE - currentPlayer.score);
  const progressPct = Math.min(100, Math.round((currentPlayer.score / WINNING_SCORE) * 100));

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#121520] p-5 sm:p-6">
      {/* Radial starburst burst triggered on each player change */}
      {lastTransition && (
        <div
          key={`burst-${lastTransition.id}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <svg
            viewBox="0 0 200 200"
            className="animate-blast-burst h-80 w-80 opacity-0"
          >
            {Array.from({length: 24}).map((_, idx) => {
              const angle = (idx * 360) / 24;
              const color = RAY_COLORS[idx % RAY_COLORS.length];
              return (
                <line
                  key={idx}
                  x1="100"
                  y1="100"
                  x2="100"
                  y2={idx % 2 === 0 ? '8' : '24'}
                  stroke={color}
                  strokeWidth={idx % 2 === 0 ? '3' : '2'}
                  strokeLinecap="round"
                  transform={`rotate(${angle} 100 100)`}
                />
              );
            })}
          </svg>
        </div>
      )}

      {/* Subtle static ambient glow behind active stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-0 h-44 w-44 rounded-full bg-blue-600/15 blur-3xl"
      />

      {/* Top metadata line (unboxed, clean typographic separators) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-blue-400">Now Rolling</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">
            Turn {turnIndex + 1} of {totalPlayers}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">Round {roundNumber}</span>
        </div>

        <div className="flex items-center gap-1.5 text-slate-300">
          <span className="text-slate-500">On Deck:</span>
          <ArrowRight className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
          <span className="font-semibold text-slate-100">{nextPlayer.name}</span>
        </div>
      </div>

      {/* Animated Active Player Identity */}
      <div
        key={`player-${currentPlayer.id}-${lastTransition?.id ?? 'init'}`}
        className="animate-player-sweep relative z-10 mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            {isLeader && currentPlayer.score > 0 && (
              <Trophy
                className="h-6 w-6 shrink-0 text-amber-400 sm:h-7 sm:w-7"
                aria-label="Current Leader"
              />
            )}
            <h2
              className={`font-display truncate text-4xl font-black tracking-tight sm:text-5xl ${
                isLeader && currentPlayer.score > 0
                  ? 'leader-gold-glow text-amber-400'
                  : 'text-white'
              }`}
            >
              {currentPlayer.name}
            </h2>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-400">
            <span>
              <strong className="font-mono-tabular font-bold text-slate-200">
                {remaining.toLocaleString()}
              </strong>{' '}
              pts to win
            </span>
            {currentPlayer.lastRoll !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Last roll:{' '}
                  <strong
                    className={`font-mono-tabular font-semibold ${
                      currentPlayer.lastRoll === 0
                        ? 'text-rose-400'
                        : 'text-emerald-400'
                    }`}
                  >
                    {currentPlayer.lastRoll === 0
                      ? 'Farkle (0)'
                      : `+${currentPlayer.lastRoll.toLocaleString()}`}
                  </strong>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="shrink-0 text-left sm:text-right">
          <div className="text-xs font-medium text-slate-400">Current Score</div>
          <div
            className={`font-mono-tabular text-3xl font-extrabold tracking-tight sm:text-4xl ${
              isLeader && currentPlayer.score > 0 ? 'text-amber-400' : 'text-white'
            }`}
          >
            {currentPlayer.score.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Progress to 10,000 bar */}
      <div className="relative z-10 mt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/8">
          <div
            className={`h-full rounded-full transition-all duration-300 ease-out ${
              isLeader && currentPlayer.score > 0
                ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                : 'bg-gradient-to-r from-blue-600 to-cyan-400'
            }`}
            style={{width: `${progressPct}%`}}
          />
        </div>
      </div>

      {/* Prior player transition confirmation */}
      {lastTransition && (
        <div
          key={`delta-${lastTransition.id}`}
          className="animate-score-pop relative z-10 mt-3.5 flex items-center justify-between gap-2 border-t border-white/8 pt-3 text-xs sm:text-sm"
        >
          <div className="flex items-center gap-2 text-slate-300">
            <Flame
              className={`h-4 w-4 shrink-0 ${
                lastTransition.points === 0 ? 'text-rose-400' : 'text-amber-400'
              }`}
              aria-hidden="true"
            />
            <span>
              <strong className="font-semibold text-white">
                {lastTransition.fromPlayerName}
              </strong>{' '}
              {lastTransition.points === 0 ? (
                <span className="font-semibold text-rose-400">
                  Farkled (0 pts)
                </span>
              ) : (
                <>
                  scored{' '}
                  <span className="font-mono-tabular font-bold text-emerald-400">
                    +{lastTransition.points.toLocaleString()}
                  </span>
                </>
              )}
            </span>
          </div>
          <span className="font-medium text-blue-400 whitespace-nowrap">
            Switched to {lastTransition.toPlayerName}
          </span>
        </div>
      )}
    </div>
  );
}
