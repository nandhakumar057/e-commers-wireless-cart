import { Link } from 'react-router-dom';

export default function EmptyState({ icon: Icon, title, message, actionLabel, actionTo, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900/40">
      {Icon && (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-accent-400/30 text-brand-600 dark:from-brand-500/10 dark:to-accent-500/10 dark:text-brand-300">
          <Icon size={36} strokeWidth={1.5} />
        </div>
      )}
      <div>
        <h3 className="font-display text-lg font-bold text-slate-800 dark:text-slate-100">{title}</h3>
        {message && <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{message}</p>}
      </div>
      {actionTo && (
        <Link
          to={actionTo}
          onClick={onAction}
          className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition-all hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-xl"
        >
          {actionLabel}
        </Link>
      )}
      {onAction && !actionTo && (
        <button
          onClick={onAction}
          className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition-all hover:-translate-y-0.5 hover:bg-brand-700"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
