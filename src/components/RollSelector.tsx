import {useEffect, useState} from 'react';
import {Check, RotateCcw, Undo2, X, XCircle} from 'lucide-react';
import {playTapSound} from '../utils/sound';

export interface SelectedCombo {
  uid: string;
  label: string;
  points: number;
}

interface ComboOption {
  id: string;
  label: string;
  sublabel?: string;
  points: number;
}

interface RollSelectorProps {
  currentPlayerName: string;
  threeOnesValue: 300 | 1000;
  onSubmitScore: (points: number) => void;
  onUndoLast: () => void;
  canUndo: boolean;
  soundEnabled: boolean;
  disabled?: boolean;
}

export function RollSelector({
  currentPlayerName,
  threeOnesValue,
  onSubmitScore,
  onUndoLast,
  canUndo,
  soundEnabled,
  disabled = false,
}: RollSelectorProps) {
  const [selectedCombos, setSelectedCombos] = useState<SelectedCombo[]>([]);

  // Reset pending turn combos whenever the active player changes
  useEffect(() => {
    setSelectedCombos([]);
  }, [currentPlayerName]);

  const turnTotal = selectedCombos.reduce((sum, item) => sum + item.points, 0);

  const singlesCombos: ComboOption[] = [
    {id: 'single-1', label: 'Single 1', points: 100},
    {id: 'single-5', label: 'Single 5', points: 50},
  ];

  const threeOfAKindCombos: ComboOption[] = [
    {id: 'three-1', label: 'Three 1s', points: threeOnesValue},
    {id: 'three-2', label: 'Three 2s', points: 200},
    {id: 'three-3', label: 'Three 3s', points: 300},
    {id: 'three-4', label: 'Three 4s', points: 400},
    {id: 'three-5', label: 'Three 5s', points: 500},
    {id: 'three-6', label: 'Three 6s', points: 600},
  ];

  const multiOfAKindCombos: ComboOption[] = [
    {id: 'four-kind', label: '4 of a Kind', points: 1000},
    {id: 'five-kind', label: '5 of a Kind', points: 2000},
    {id: 'six-kind', label: '6 of a Kind', points: 3000},
  ];

  const specialCombos: ComboOption[] = [
    {id: 'straight', label: '1–6 Straight', points: 1500},
    {id: 'three-pairs', label: 'Three Pairs', points: 1500},
    {id: 'four-plus-pair', label: '4 of a Kind + Pair', points: 1500},
    {id: 'two-triplets', label: 'Two Triplets', points: 2500},
  ];

  const handleAddCombo = (combo: ComboOption) => {
    if (disabled) return;
    playTapSound(soundEnabled);
    setSelectedCombos((prev) => [
      ...prev,
      {
        uid: `${combo.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: combo.label,
        points: combo.points,
      },
    ]);
  };

  const handleRemoveCombo = (uid: string) => {
    if (disabled) return;
    playTapSound(soundEnabled);
    setSelectedCombos((prev) => prev.filter((item) => item.uid !== uid));
  };

  const handleClear = () => {
    if (disabled || selectedCombos.length === 0) return;
    playTapSound(soundEnabled);
    setSelectedCombos([]);
  };

  const handleBankTurn = () => {
    if (disabled || turnTotal <= 0) return;
    const totalToSubmit = turnTotal;
    setSelectedCombos([]);
    onSubmitScore(totalToSubmit);
  };

  const handleFarkle = () => {
    if (disabled) return;
    setSelectedCombos([]);
    onSubmitScore(0);
  };

  // Count how many times each combo label has been tapped in this turn
  const countsByLabel = selectedCombos.reduce<Record<string, number>>((acc, item) => {
    acc[item.label] = (acc[item.label] ?? 0) + 1;
    return acc;
  }, {});

  // Enter submits the accumulated turn score if > 0
  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.key === 'Enter' && turnTotal > 0) {
        e.preventDefault();
        handleBankTurn();
      } else if (e.key === 'Escape' && selectedCombos.length > 0) {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const renderComboButton = (combo: ComboOption, accentClass?: string) => {
    const count = countsByLabel[combo.label] ?? 0;
    const isSelected = count > 0;

    return (
      <button
        key={combo.id}
        type="button"
        onClick={() => handleAddCombo(combo)}
        className={`relative flex min-h-[52px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-transform active:scale-[0.97] ${
          isSelected
            ? 'border-amber-400/60 bg-amber-400/12 text-white'
            : accentClass ??
              'border-white/10 bg-[#1A1E2E] text-slate-100 hover:border-white/20 hover:bg-[#22273B]'
        }`}
      >
        <div className="flex w-full items-center justify-between gap-1.5">
          <span className="truncate text-xs font-bold sm:text-sm">{combo.label}</span>
          {count > 0 && (
            <span className="font-mono-tabular shrink-0 text-xs font-extrabold text-amber-300">
              ×{count}
            </span>
          )}
        </div>
        <span
          className={`font-mono-tabular mt-0.5 text-xs font-extrabold ${
            isSelected ? 'text-amber-400' : 'text-blue-400'
          }`}
        >
          +{combo.points.toLocaleString()}
        </span>
      </button>
    );
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#121520] p-4 sm:p-5">
      {/* Turn Tally Display */}
      <div className="rounded-xl border border-white/10 bg-[#08090D] px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-xs font-medium text-slate-400">
              Tap rolls for{' '}
              <span className="font-semibold text-slate-200">{currentPlayerName}</span>
            </div>
            <div
              aria-live="polite"
              className={`font-mono-tabular mt-0.5 text-3xl font-extrabold tracking-tight sm:text-4xl ${
                turnTotal === 0 ? 'text-slate-600' : 'text-amber-400'
              }`}
            >
              {turnTotal.toLocaleString()}
            </div>
          </div>

          {selectedCombos.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear selected rolls"
              className="flex min-h-[44px] items-center justify-center rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>

        {/* Selected Combos Breakdown */}
        {selectedCombos.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-white/8 pt-2.5">
            {selectedCombos.map((item) => (
              <button
                key={item.uid}
                type="button"
                onClick={() => handleRemoveCombo(item.uid)}
                title="Tap to remove"
                className="flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-xs font-semibold text-amber-200 transition-colors hover:bg-rose-500/20 hover:border-rose-400/40 hover:text-rose-200 whitespace-nowrap"
              >
                <span>{item.label}</span>
                <span className="font-mono-tabular text-amber-400">
                  +{item.points.toLocaleString()}
                </span>
                <X className="h-3 w-3 opacity-70" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Roll Combination Grid */}
      <div className="mt-3.5 space-y-3">
        {/* Singles & Multiples */}
        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
            Singles
          </div>
          <div className="grid grid-cols-2 gap-2">
            {singlesCombos.map((c) => renderComboButton(c))}
          </div>
        </div>

        {/* Three of a Kind */}
        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
            Three of a Kind
          </div>
          <div className="grid grid-cols-3 gap-2">
            {threeOfAKindCombos.map((c) => renderComboButton(c))}
          </div>
        </div>

        {/* 4 / 5 / 6 of a Kind */}
        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
            4, 5 &amp; 6 of a Kind
          </div>
          <div className="grid grid-cols-3 gap-2">
            {multiOfAKindCombos.map((c) => renderComboButton(c))}
          </div>
        </div>

        {/* Special 6-Dice Combos */}
        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
            Special Rolls
          </div>
          <div className="grid grid-cols-2 gap-2">
            {specialCombos.map((c) => renderComboButton(c))}
          </div>
        </div>
      </div>

      {/* Primary Turn Actions */}
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-12">
        <button
          type="button"
          onClick={handleFarkle}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 px-4 text-sm font-bold text-rose-300 transition-transform hover:bg-rose-500/20 active:scale-[0.98] sm:col-span-4 whitespace-nowrap"
        >
          <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Farkle (0)</span>
        </button>

        <button
          type="button"
          onClick={handleBankTurn}
          disabled={turnTotal <= 0}
          className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none sm:col-span-8 whitespace-nowrap"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {turnTotal > 0
              ? `Submit +${turnTotal.toLocaleString()} & Switch`
              : 'Select Roll to Switch'}
          </span>
        </button>
      </div>

      {/* Undo prior player's entry */}
      <div className="mt-2.5 flex items-center justify-between">
        <button
          type="button"
          onClick={onUndoLast}
          disabled={!canUndo}
          className="flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-400 transition-colors hover:text-slate-200 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
        >
          <Undo2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Undo Prior Player Entry</span>
        </button>

        <span className="text-xs text-slate-500">Target: 10,000 pts</span>
      </div>
    </div>
  );
}
