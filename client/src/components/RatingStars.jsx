import { Star, StarHalf } from 'lucide-react';

export default function RatingStars({ value = 0, size = 16, onChange = null, className = '' }) {
  const full = Math.floor(value);
  const hasHalf = value - full >= 0.4 && value - full < 0.9;
  const stars = [];

  for (let i = 1; i <= 5; i++) {
    if (onChange) {
      stars.push(
        <button
          key={i}
          type="button"
          onClick={() => onChange(i)}
          className="transition-transform hover:scale-125"
          aria-label={`${i} star${i > 1 ? 's' : ''}`}
        >
          <Star
            size={size}
            className={i <= value ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700'}
          />
        </button>
      );
    } else if (i <= full) {
      stars.push(<Star key={i} size={size} className="fill-amber-400 text-amber-400" />);
    } else if (i === full + 1 && hasHalf) {
      stars.push(
        <span key={i} className="relative inline-flex">
          <Star size={size} className="fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700" />
          <StarHalf size={size} className="absolute inset-0 fill-amber-400 text-amber-400" />
        </span>
      );
    } else {
      stars.push(<Star key={i} size={size} className="fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700" />);
    }
  }

  return <span className={`inline-flex items-center gap-0.5 ${className}`}>{stars}</span>;
}
