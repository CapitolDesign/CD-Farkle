import {useEffect, useMemo, useState} from 'react';
import {
  BookOpen,
  History,
  ListOrdered,
  RotateCcw,
  Shuffle,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {HistoryModal} from './components/HistoryModal';
import {Leaderboard} from './components/Leaderboard';
import {LineupModal} from './components/LineupModal';
import {PlayerTransitionBanner} from './components/PlayerTransitionBanner';
import {RollSelector} from './components/RollSelector';
import {RulesModal} from './components/RulesModal';
import {VictoryCelebration} from './components/VictoryCelebration';
import {
  createInitialPlayers,
  DEFAULT_PLAYER_NAMES,
  LastTransition,
  Player,
  RollEntry,
  WINNING_SCORE,
} from './types/farkle';
import {
  playFarkleSound,
  playScoreSubmitSound,
  playVictoryFanfare,
} from './utils/sound';

const STORAGE_KEY = 'sandblasted_farkle_state_v1';

interface UndoSnapshot {
  players: Player[];
  turnIndex: number;
  roundNumber: number;
  history: RollEntry[];
}

interface PersistedState {
  players: Player[];
  turnIndex: number;
  roundNumber: number;
  history: RollEntry[];
  undoStack: UndoSnapshot[];
  soundEnabled: boolean;
  threeOnesValue: 300 | 1000;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.players) &&
        parsed.players.length >= 2 &&
        typeof parsed.turnIndex === 'number'
      ) {
        return {
          players: parsed.players,
          turnIndex: Math.min(parsed.turnIndex, parsed.players.length - 1),
          roundNumber: typeof parsed.roundNumber === 'number' ? parsed.roundNumber : 1,
          history: Array.isArray(parsed.history) ? parsed.history : [],
          undoStack: Array.isArray(parsed.undoStack) ? parsed.undoStack : [],
          soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
          threeOnesValue: parsed.threeOnesValue === 300 ? 300 : 1000,
        };
      }
    }
  } catch {
    // Fallback to clean state
  }

  return {
    players: createInitialPlayers(DEFAULT_PLAYER_NAMES),
    turnIndex: 0,
    roundNumber: 1,
    history: [],
    undoStack: [],
    soundEnabled: true,
    threeOnesValue: 1000,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [players, setPlayers] = useState<Player[]>(initial.players);
  const [turnIndex, setTurnIndex] = useState<number>(initial.turnIndex);
  const [roundNumber, setRoundNumber] = useState<number>(initial.roundNumber);
  const [history, setHistory] = useState<RollEntry[]>(initial.history);
  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>(initial.undoStack);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initial.soundEnabled);
  const [threeOnesValue, setThreeOnesValue] = useState<300 | 1000>(initial.threeOnesValue);

  const [lastTransition, setLastTransition] = useState<LastTransition | null>(null);
  const [logoFailed, setLogoFailed] = useState<boolean>(false);

  const [showLineupModal, setShowLineupModal] = useState<boolean>(false);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);
  const [showNewGamePrompt, setShowNewGamePrompt] = useState<boolean>(false);

  // Persist game state to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        players,
        turnIndex,
        roundNumber,
        history,
        undoStack: undoStack.slice(-20),
        soundEnabled,
        threeOnesValue,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [players, turnIndex, roundNumber, history, undoStack, soundEnabled, threeOnesValue]);

  const safeTurnIndex = players.length > 0 ? turnIndex % players.length : 0;
  const currentPlayer = players[safeTurnIndex];
  const nextTurnIndex = players.length > 0 ? (safeTurnIndex + 1) % players.length : 0;
  const nextPlayer = players[nextTurnIndex];

  const rankedPlayers = useMemo(() => {
    const orderMap = new Map<string, number>();
    players.forEach((p, idx) => orderMap.set(p.id, idx));
    return [...players].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0);
    });
  }, [players]);

  const topScore = rankedPlayers[0]?.score ?? 0;
  const winner = useMemo(
    () => rankedPlayers.find((p) => p.score >= WINNING_SCORE) ?? null,
    [rankedPlayers],
  );

  const anyModalOpen =
    showLineupModal || showHistoryModal || showRulesModal || showNewGamePrompt || Boolean(winner);

  const handleSubmitScore = (points: number) => {
    if (!currentPlayer || winner) return;

    const snapshot: UndoSnapshot = {
      players: players.map((p) => ({...p})),
      turnIndex: safeTurnIndex,
      roundNumber,
      history: [...history],
    };

    const previousScore = currentPlayer.score;
    const newScore = previousScore + points;

    const updatedPlayers = players.map((p, idx) => {
      if (idx !== safeTurnIndex) return p;
      return {
        ...p,
        score: newScore,
        lastRoll: points,
        rollCount: p.rollCount + 1,
        farkleCount: points === 0 ? p.farkleCount + 1 : p.farkleCount,
        bestRoll: Math.max(p.bestRoll, points),
      };
    });

    const newEntry: RollEntry = {
      id: `roll-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      playerId: currentPlayer.id,
      playerName: currentPlayer.name,
      points,
      previousScore,
      newScore,
      round: roundNumber,
      timestamp: Date.now(),
    };

    setUndoStack((prev) => [...prev.slice(-19), snapshot]);
    setPlayers(updatedPlayers);
    setHistory((prev) => [...prev, newEntry]);

    if (newScore >= WINNING_SCORE) {
      playVictoryFanfare(soundEnabled);
      setLastTransition(null);
      return;
    }

    const upcomingIndex = (safeTurnIndex + 1) % updatedPlayers.length;
    const upcomingPlayer = updatedPlayers[upcomingIndex];
    if (upcomingIndex === 0) {
      setRoundNumber((r) => r + 1);
    }
    setTurnIndex(upcomingIndex);

    setLastTransition({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fromPlayerName: currentPlayer.name,
      toPlayerName: upcomingPlayer.name,
      points,
    });

    if (points === 0) {
      playFarkleSound(soundEnabled);
    } else {
      playScoreSubmitSound(soundEnabled, points >= 1000);
    }
  };

  const handleUndoLast = () => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setPlayers(last.players);
    setTurnIndex(last.turnIndex);
    setRoundNumber(last.roundNumber);
    setHistory(last.history);
    setUndoStack((prev) => prev.slice(0, -1));
    setLastTransition(null);
  };

  const handleSelectTurnPlayer = (playerId: string) => {
    const idx = players.findIndex((p) => p.id === playerId);
    if (idx === -1 || idx === safeTurnIndex) return;
    const target = players[idx];
    setTurnIndex(idx);
    setLastTransition({
      id: `jump-${Date.now()}`,
      fromPlayerName: currentPlayer.name,
      toPlayerName: target.name,
      points: currentPlayer.lastRoll ?? 0,
    });
  };

  const resetGameWithNames = (names: string[]) => {
    setPlayers(createInitialPlayers(names));
    setTurnIndex(0);
    setRoundNumber(1);
    setHistory([]);
    setUndoStack([]);
    setLastTransition(null);
    setShowNewGamePrompt(false);
    setShowLineupModal(false);
  };

  const handleApplyOrderKeepScores = (reorderedPlayers: Player[]) => {
    const activeId = currentPlayer?.id;
    setPlayers(reorderedPlayers);
    const nextIdx = reorderedPlayers.findIndex((p) => p.id === activeId);
    setTurnIndex(nextIdx >= 0 ? nextIdx : 0);
    setShowLineupModal(false);
  };

  const hasGameProgress = history.length > 0 || players.some((p) => p.score > 0);

  return (
    <div className="min-h-screen bg-[#08090D] text-slate-100 flex flex-col">
      {/* Compact 3-Zone Top Bar */}
      <header className="border-b border-white/10 bg-[#0B0D14]">
        <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
          {/* Zone 1: Brand Title + Sandblasted Signs Logo */}
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            {!logoFailed ? (
              <img
                src="/assets/aistudio/image_1b736044.png"
                alt="Sandblasted Signs Logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="h-10 w-10 shrink-0 rounded-full object-contain ring-1 ring-white/15 sm:h-11 sm:w-11"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 font-display text-sm font-black text-amber-300">
                SB
              </div>
            )}
            <span className="font-display text-lg font-black tracking-tight text-white whitespace-nowrap shrink-0 sm:text-xl">
              Sandblasted Farkle
            </span>
          </div>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Scoreboard Tools"
            className="hidden items-center gap-6 text-sm font-semibold text-slate-300 md:flex"
          >
            <button
              type="button"
              onClick={() => setShowLineupModal(true)}
              className="min-h-[44px] hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Arrange Order
            </button>
            <button
              type="button"
              onClick={() => setShowHistoryModal(true)}
              className="min-h-[44px] hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Roll Log
            </button>
            <button
              type="button"
              onClick={() => setShowRulesModal(true)}
              className="min-h-[44px] hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
            >
              Scoring Guide
            </button>
          </nav>

          {/* Zone 3: Sound & Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-500" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (hasGameProgress) {
                  setShowNewGamePrompt(true);
                } else {
                  setShowLineupModal(true);
                }
              }}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-bold text-white transition-colors hover:bg-blue-500 sm:text-sm whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>New Game</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick Tool Strip (only on < md viewports) */}
        <div className="flex items-center justify-around border-t border-white/8 px-2 py-1 md:hidden">
          <button
            type="button"
            onClick={() => setShowLineupModal(true)}
            className="flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-semibold text-slate-300 hover:text-amber-400 whitespace-nowrap"
          >
            <ListOrdered className="h-4 w-4 text-blue-400" aria-hidden="true" />
            <span>Arrange Order</span>
          </button>
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-semibold text-slate-300 hover:text-amber-400 whitespace-nowrap"
          >
            <History className="h-4 w-4 text-blue-400" aria-hidden="true" />
            <span>Roll Log</span>
          </button>
          <button
            type="button"
            onClick={() => setShowRulesModal(true)}
            className="flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-semibold text-slate-300 hover:text-amber-400 whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>Scoring</span>
          </button>
        </div>
      </header>

      {/* Main Arena Workspace (Optimized for Android Tablet + HDMI TV Casting) */}
      <main className="mx-auto w-full max-w-[1520px] flex-1 px-4 py-4 sm:px-6 sm:py-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          {/* Left Column: Active Player Stage + Touch Keypad */}
          <section
            aria-label="Active Player Turn and Score Entry"
            className="flex flex-col gap-4 lg:col-span-5"
          >
            {currentPlayer && nextPlayer && (
              <>
                <PlayerTransitionBanner
                  currentPlayer={currentPlayer}
                  nextPlayer={nextPlayer}
                  isLeader={
                    currentPlayer.id === rankedPlayers[0]?.id ||
                    (topScore > 0 && currentPlayer.score === topScore)
                  }
                  roundNumber={roundNumber}
                  lastTransition={lastTransition}
                  turnIndex={safeTurnIndex}
                  totalPlayers={players.length}
                />

                <RollSelector
                  currentPlayerName={currentPlayer.name}
                  threeOnesValue={threeOnesValue}
                  onSubmitScore={handleSubmitScore}
                  onUndoLast={handleUndoLast}
                  canUndo={undoStack.length > 0}
                  soundEnabled={soundEnabled}
                  disabled={anyModalOpen}
                />
              </>
            )}
          </section>

          {/* Right Column: Live Ranked Scoreboard (Leader Always at Top in Gold) */}
          <section
            aria-label="Live Farkle Scoreboard"
            className="lg:col-span-7"
          >
            {currentPlayer && nextPlayer && (
              <Leaderboard
                playersInTurnOrder={players}
                currentTurnPlayerId={currentPlayer.id}
                nextTurnPlayerId={nextPlayer.id}
                onSelectTurnPlayer={handleSelectTurnPlayer}
              />
            )}
          </section>
        </div>
      </main>

      {/* Subtle Brand Footer */}
      <footer className="border-t border-white/8 bg-[#090A0F] px-4 py-3 text-center text-xs text-slate-500">
        <span>SandblastedSigns.com · Everyday is a BLAST · Farkle to 10,000</span>
      </footer>

      {/* Victory Celebration Overlay */}
      {winner && (
        <VictoryCelebration
          winner={winner}
          rankedPlayers={rankedPlayers}
          onPlayAgainSameOrder={() => resetGameWithNames(players.map((p) => p.name))}
          onNewGameArrange={() => {
            resetGameWithNames(players.map((p) => p.name));
            setShowLineupModal(true);
          }}
          onUndoLastRoll={handleUndoLast}
        />
      )}

      {/* Lineup & Order Arrangement Modal */}
      {showLineupModal && (
        <LineupModal
          players={players}
          onClose={() => setShowLineupModal(false)}
          onApplyOrderKeepScores={handleApplyOrderKeepScores}
          onStartNewGameWithOrder={(names) => resetGameWithNames(names)}
        />
      )}

      {/* Roll History Modal */}
      {showHistoryModal && (
        <HistoryModal
          entries={history}
          onClose={() => setShowHistoryModal(false)}
        />
      )}

      {/* Farkle Scoring Rules Modal */}
      {showRulesModal && (
        <RulesModal
          threeOnesValue={threeOnesValue}
          onChangeThreeOnesValue={setThreeOnesValue}
          onClose={() => setShowRulesModal(false)}
        />
      )}

      {/* New Game Confirmation Modal */}
      {showNewGamePrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-game-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#121520] p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="new-game-title" className="font-display text-xl font-extrabold text-white">
                  Start a New Game?
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Reset all scores to 0 and optionally rearrange player turn order for the next round.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewGamePrompt(false)}
                aria-label="Cancel new game"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowNewGamePrompt(false);
                  setShowLineupModal(true);
                }}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
              >
                <Shuffle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Arrange Order &amp; Start New Game</span>
              </button>

              <button
                type="button"
                onClick={() => resetGameWithNames(players.map((p) => p.name))}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 text-sm font-bold text-amber-300 transition-colors hover:bg-amber-400/20 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Reset Scores (Keep Current Order)</span>
              </button>

              <button
                type="button"
                onClick={() => setShowNewGamePrompt(false)}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                Keep Playing Current Game
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
