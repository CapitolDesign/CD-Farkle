import {Crown, Play} from 'lucide-react';
import {Player, WINNING_SCORE} from '../types/farkle';

interface LeaderboardProps {
  playersInTurnOrder: Player[];
  currentTurnPlayerId: string;
  nextTurnPlayerId: string;
  onSelectTurnPlayer?: (playerId: string) => void;
}

export function Leaderboard({
  playersInTurnOrder,
  currentTurnPlayerId,
  nextTurnPlayerId,
  onSelectTurnPlayer,
}: LeaderboardProps) {
  // Sort by cumulative score descending; break ties by arranged turn order
  const turnOrderMap = new Map<string, number>();
  playersInTurnOrder.forEach((p, idx) => turnOrderMap.set(p.id, idx));

  const rankedPlayers = [...playersInTurnOrder].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (turnOrderMap.get(a.id) ?? 0) - (turnOrderMap.get(b.id) ?? 0);
  });

  const highestScore = rankedPlayers[0]?.score ?? 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Main Leaderboard Card */}
      <div className="rounded-2xl border border-white/10 bg-[#121520] p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-3.5">
          <div>
            <h2 className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              Live Scoreboard
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Ranked by score · Leader highlighted in gold · First to 10,000 wins
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="font-mono-tabular text-xs font-semibold text-slate-400">
              {rankedPlayers.length} Players
            </span>
          </div>
        </div>

        {/* Ranked List */}
        <div className="mt-3 divide-y divide-white/8">
          {rankedPlayers.map((player, rankIdx) => {
            const isTopLeader = rankIdx === 0 || (highestScore > 0 && player.score === highestScore);
            const isRollingNow = player.id === currentTurnPlayerId;
            const isNextUp = player.id === nextTurnPlayerId;
            const turnNum = (turnOrderMap.get(player.id) ?? 0) + 1;
            const pct = Math.min(100, Math.round((player.score / WINNING_SCORE) * 100));

            return (
              <div
                key={player.id}
                className={`group relative flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors sm:px-4 sm:py-3.5 ${
                  isRollingNow
                    ? 'bg-blue-600/12 ring-1 ring-inset ring-blue-500/40'
                    : isTopLeader && highestScore > 0
                    ? 'bg-amber-400/[0.04]'
                    : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                  {/* Rank Number / Crown */}
                  <div className="flex w-8 shrink-0 items-center justify-center">
                    {isTopLeader && highestScore > 0 ? (
                      <Crown
                        className="leader-gold-glow h-5 w-5 text-amber-400 sm:h-6 sm:w-6"
                        aria-label="Leader"
                      />
                    ) : (
                      <span
                        className={`font-mono-tabular text-sm font-bold sm:text-base ${
                          rankIdx === 0 ? 'text-amber-400' : 'text-slate-500'
                        }`}
                      >
                        #{rankIdx + 1}
                      </span>
                    )}
                  </div>

                  {/* Player Name & Metadata */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-display truncate text-lg font-extrabold tracking-tight sm:text-2xl ${
                          isTopLeader
                            ? 'leader-gold-glow text-amber-400'
                            : isRollingNow
                            ? 'text-white'
                            : 'text-slate-100'
                        }`}
                      >
                        {player.name}
                      </span>

                      {isRollingNow && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-400 whitespace-nowrap">
                          <Play className="h-3 w-3 fill-blue-400" aria-hidden="true" />
                          Rolling
                        </span>
                      )}
                      {!isRollingNow && isNextUp && (
                        <span className="text-xs font-semibold text-cyan-400 whitespace-nowrap">
                          Up Next
                        </span>
                      )}
                    </div>

                    {/* Clean unboxed stats line + thin 10k progress bar */}
                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-400">
                      <span className="font-mono-tabular">Order #{turnNum}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Last:{' '}
                        {player.lastRoll === null ? (
                          <span className="text-slate-500">—</span>
                        ) : player.lastRoll === 0 ? (
                          <span className="font-semibold text-rose-400">Farkle</span>
                        ) : (
                          <span className="font-mono-tabular font-semibold text-emerald-400">
                            +{player.lastRoll.toLocaleString()}
                          </span>
                        )}
                      </span>
                      {player.farkleCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular text-slate-500">
                            {player.farkleCount} farkle{player.farkleCount === 1 ? '' : 's'}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Thin progress bar */}
                    <div className="mt-2 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-white/8">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ease-out ${
                          isTopLeader && highestScore > 0
                            ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                            : isRollingNow
                            ? 'bg-blue-500'
                            : 'bg-slate-500'
                        }`}
                        style={{width: `${pct}%`}}
                      />
                    </div>
                  </div>
                </div>

                {/* Cumulative Score */}
                <div className="shrink-0 text-right">
                  <div
                    className={`font-mono-tabular text-2xl font-extrabold tracking-tight sm:text-3xl ${
                      isTopLeader
                        ? 'text-amber-400'
                        : player.score > 0
                        ? 'text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    {player.score.toLocaleString()}
                  </div>
                  <div className="font-mono-tabular text-[11px] text-slate-500">
                    {pct}% of 10k
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Arranged Turn Rotation Strip */}
      <div className="rounded-2xl border border-white/10 bg-[#121520] px-4 py-3.5 sm:px-5">
        <div className="mb-2.5 flex items-center justify-between text-xs text-slate-400">
          <span className="font-semibold text-slate-300">Table Turn Order</span>
          <span>Tap a player to jump turn if needed</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {playersInTurnOrder.map((player, idx) => {
            const isCurrent = player.id === currentTurnPlayerId;
            return (
              <button
                key={player.id}
                type="button"
                onClick={() => onSelectTurnPlayer?.(player.id)}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isCurrent
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                    : 'border border-white/10 bg-[#0A0C12] text-slate-300 hover:border-white/20 hover:text-white'
                }`}
              >
                <span className="font-mono-tabular opacity-70">{idx + 1}.</span>
                <span>{player.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
