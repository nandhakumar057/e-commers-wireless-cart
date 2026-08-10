import { Minus, Plus } from 'lucide-react';

export default function QuantitySelector({ value, onChange, max = 99, size = 'md', disabled = false }) {
  const btnBase =
    'flex items-center justify-center rounded-md text-slate-600 transition-all hover:bg-brand-100 hover:text-brand-700 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-300';
  const dims = size === 'sm' ? 'h-7 w-7' : 'h-9 w-9';

  return (
    <div className={`inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900`}>
      <button
        type="button"
        className={`${btnBase} ${dims}`}
        disabled={disabled || value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
        aria-label="Decrease quantity"
      >
        <Minus size={size === 'sm' ? 14 : 16} />
      </button>
      <span className={`w-8 text-center font-semibold tabular-nums ${size === 'sm' ? 'text-sm' : 'text-base'}`}>{value}</span>
      <button
        type="button"
        className={`${btnBase} ${dims}`}
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label="Increase quantity"
      >
        <Plus size={size === 'sm' ? 14 : 16} />
      </button>
    </div>
  );
}
