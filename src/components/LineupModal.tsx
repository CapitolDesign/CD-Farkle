import {useState} from 'react';
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import {DEFAULT_PLAYER_NAMES, Player} from '../types/farkle';

interface LineupModalProps {
  players: Player[];
  onClose: () => void;
  onApplyOrderKeepScores: (reorderedPlayers: Player[]) => void;
  onStartNewGameWithOrder: (reorderedNames: string[]) => void;
}

export function LineupModal({
  players,
  onClose,
  onApplyOrderKeepScores,
  onStartNewGameWithOrder,
}: LineupModalProps) {
  const [draftList, setDraftList] = useState<Player[]>(() => [...players]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const hasAnyScore = players.some((p) => p.score > 0 || p.rollCount > 0);

  const movePlayer = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= draftList.length) return;
    const next = [...draftList];
    const [item] = next.splice(index, 1);
    next.splice(targetIdx, 0, item);
    setDraftList(next);
  };

  const handleShuffle = () => {
    const next = [...draftList];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setDraftList(next);
  };

  const handleAddPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed) return;
    const newPlayer: Player = {
      id: `player-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      score: 0,
      lastRoll: null,
      farkleCount: 0,
      rollCount: 0,
      bestRoll: 0,
    };
    setDraftList((prev) => [...prev, newPlayer]);
    setNewPlayerName('');
  };

  const handleRemovePlayer = (id: string) => {
    if (draftList.length <= 2) return;
    setDraftList((prev) => prev.filter((p) => p.id !== id));
  };

  const handleRenamePlayer = (id: string, name: string) => {
    setDraftList((prev) => prev.map((p) => (p.id === id ? {...p, name} : p)));
  };

  const handleResetDefaults = () => {
    const reset: Player[] = DEFAULT_PLAYER_NAMES.map((name, idx) => ({
      id: `player-${idx}-${name.toLowerCase()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      score: 0,
      lastRoll: null,
      farkleCount: 0,
      rollCount: 0,
      bestRoll: 0,
    }));
    setDraftList(reset);
  };

  const sanitizedList = draftList.map((p, idx) => ({
    ...p,
    name: p.name.trim() || `Player ${idx + 1}`,
  }));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lineup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-2xl border border-white/15 bg-[#121520] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 id="lineup-title" className="font-display text-xl font-extrabold text-white">
              Arrange Turn Order
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Reorder players for tonight&apos;s game using arrows, drag, or shuffle
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lineup editor"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0C0E16] px-5 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShuffle}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3.5 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400/20 whitespace-nowrap"
            >
              <Shuffle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Shuffle Order</span>
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Default 8</span>
            </button>
          </div>

          <span className="font-mono-tabular text-xs font-medium text-slate-400">
            {draftList.length} players
          </span>
        </div>

        {/* Sortable Player List */}
        <div className="flex-1 space-y-2 overflow-y-auto p-5">
          {draftList.map((player, idx) => (
            <div
              key={player.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragIndex === null || dragIndex === idx) return;
                const next = [...draftList];
                const [dragged] = next.splice(dragIndex, 1);
                next.splice(idx, 0, dragged);
                setDraftList(next);
                setDragIndex(idx);
              }}
              onDragEnd={() => setDragIndex(null)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors ${
                dragIndex === idx
                  ? 'border-blue-500 bg-blue-600/15'
                  : 'border-white/10 bg-[#0A0C12]'
              }`}
            >
              <div
                className="hidden cursor-grab text-slate-500 sm:flex"
                aria-hidden="true"
              >
                <GripVertical className="h-4 w-4" />
              </div>

              <span className="font-mono-tabular w-6 text-center text-xs font-bold text-slate-400">
                #{idx + 1}
              </span>

              <input
                type="text"
                value={player.name}
                onChange={(e) => handleRenamePlayer(player.id, e.target.value)}
                aria-label={`Player ${idx + 1} name`}
                className="min-h-[40px] min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 text-sm font-bold text-white focus:border-blue-500/50 focus:bg-white/5 focus:outline-none"
              />

              {player.score > 0 && (
                <span className="font-mono-tabular text-xs font-semibold text-amber-400">
                  {player.score.toLocaleString()}
                </span>
              )}

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => movePlayer(idx, -1)}
                  disabled={idx === 0}
                  aria-label={`Move ${player.name} up`}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 transition-colors hover:bg-white/15 disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => movePlayer(idx, 1)}
                  disabled={idx === draftList.length - 1}
                  aria-label={`Move ${player.name} down`}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-200 transition-colors hover:bg-white/15 disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemovePlayer(player.id)}
                  disabled={draftList.length <= 2}
                  aria-label={`Remove ${player.name}`}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-25"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}

          {/* Add Player Row */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAddPlayer();
            }}
            className="mt-3 flex items-center gap-2 pt-2"
          >
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              placeholder="Add another player..."
              maxLength={24}
              className="min-h-[44px] flex-1 rounded-xl border border-white/15 bg-[#08090D] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newPlayerName.trim()}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white/10 px-4 text-sm font-bold text-white transition-colors hover:bg-white/15 disabled:opacity-40 whitespace-nowrap"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Add</span>
            </button>
          </form>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col gap-2.5 border-t border-white/10 bg-[#0C0E16] px-5 py-4 sm:flex-row">
          <button
            type="button"
            onClick={() => onApplyOrderKeepScores(sanitizedList)}
            className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
          >
            {hasAnyScore ? 'Update Order (Keep Scores)' : 'Apply Lineup & Play'}
          </button>

          {hasAnyScore && (
            <button
              type="button"
              onClick={() => onStartNewGameWithOrder(sanitizedList.map((p) => p.name))}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/12 px-4 text-sm font-bold text-amber-300 transition-colors hover:bg-amber-400/20 whitespace-nowrap"
            >
              Start Fresh Game (Reset 0)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
