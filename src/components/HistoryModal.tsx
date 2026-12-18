import {History, X} from 'lucide-react';
import {RollEntry} from '../types/farkle';

interface HistoryModalProps {
  entries: RollEntry[];
  onClose: () => void;
}

export function HistoryModal({entries, onClose}: HistoryModalProps) {
  const reversed = [...entries].reverse();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl border border-white/15 bg-[#121520] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-blue-400" aria-hidden="true" />
            <h2 id="history-title" className="font-display text-xl font-extrabold text-white">
              Roll History
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {reversed.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No rolls recorded yet. Enter the first player&apos;s roll to begin tracking.
            </div>
          ) : (
            <div className="divide-y divide-white/8">
              {reversed.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{entry.playerName}</span>
                      <span className="text-xs text-slate-500">· Round {entry.round}</span>
                    </div>
                    <div className="font-mono-tabular mt-0.5 text-xs text-slate-400">
                      {entry.previousScore.toLocaleString()} → {entry.newScore.toLocaleString()}
                    </div>
                  </div>
                  <div
                    className={`font-mono-tabular shrink-0 text-base font-extrabold ${
                      entry.points === 0 ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {entry.points === 0 ? 'FARKLE (0)' : `+${entry.points.toLocaleString()}`}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
