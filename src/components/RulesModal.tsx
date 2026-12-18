import {BookOpen, X} from 'lucide-react';

interface RulesModalProps {
  threeOnesValue: 300 | 1000;
  onChangeThreeOnesValue: (val: 300 | 1000) => void;
  onClose: () => void;
}

export function RulesModal({
  threeOnesValue,
  onChangeThreeOnesValue,
  onClose,
}: RulesModalProps) {
  const scoringRows = [
    {combo: 'Single 1', pts: '100'},
    {combo: 'Single 5', pts: '50'},
    {combo: 'Three 1s', pts: threeOnesValue.toLocaleString()},
    {combo: 'Three 2s / 3s / 4s / 5s / 6s', pts: '200 / 300 / 400 / 500 / 600'},
    {combo: 'Four of a Kind', pts: '1,000'},
    {combo: 'Five of a Kind', pts: '2,000'},
    {combo: 'Six of a Kind', pts: '3,000'},
    {combo: '1–6 Straight', pts: '1,500'},
    {combo: 'Three Pairs', pts: '1,500'},
    {combo: 'Four of a Kind + Pair', pts: '1,500'},
    {combo: 'Two Triplets', pts: '2,500'},
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-2xl border border-white/15 bg-[#121520] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <h2 id="rules-title" className="font-display text-xl font-extrabold text-white">
              Farkle Scoring Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scoring guide"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <p className="mb-4 text-xs leading-relaxed text-slate-400">
            First player to reach <strong className="text-amber-400">10,000 points</strong> wins
            the game. Tap each scoring roll combination during a player&apos;s turn to build their
            turn total, then tap <strong className="text-slate-200">Submit &amp; Switch</strong> —
            or tap <strong className="text-rose-400">Farkle (0)</strong> if they bust.
          </p>

          {/* House Rule Toggle for Three 1s */}
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0A0C12] px-4 py-3">
            <div>
              <div className="text-xs font-bold text-white">Three 1s Value</div>
              <div className="text-[11px] text-slate-400">House rule preference</div>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-white/5 p-1">
              <button
                type="button"
                onClick={() => onChangeThreeOnesValue(1000)}
                className={`font-mono-tabular min-h-[36px] rounded-md px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                  threeOnesValue === 1000
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                1,000
              </button>
              <button
                type="button"
                onClick={() => onChangeThreeOnesValue(300)}
                className={`font-mono-tabular min-h-[36px] rounded-md px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                  threeOnesValue === 300
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                300
              </button>
            </div>
          </div>

          <div className="divide-y divide-white/8 rounded-xl border border-white/10 bg-[#0A0C12] px-4">
            {scoringRows.map((row) => (
              <div
                key={row.combo}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <span className="font-medium text-slate-200">{row.combo}</span>
                <span className="font-mono-tabular font-bold text-amber-400 whitespace-nowrap">
                  {row.pts}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
