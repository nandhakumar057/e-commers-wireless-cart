import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;

  const getPages = () => {
    const arr = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(pages, start + 4);
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  };

  const btn =
    'flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition-all';
  const active = 'bg-brand-600 text-white shadow-md shadow-brand-600/25';
  const idle =
    'text-slate-600 hover:bg-brand-100 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-300';

  return (
    <nav className="flex items-center justify-center gap-1.5">
      <button
        className={`${btn} ${idle}`}
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft size={18} />
      </button>
      {getPages().map((p) => (
        <button key={p} className={`${btn} ${p === page ? active : idle}`} onClick={() => onPage(p)}>
          {p}
        </button>
      ))}
      <button
        className={`${btn} ${idle}`}
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
