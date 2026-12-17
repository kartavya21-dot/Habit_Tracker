import { useMemo, useState } from 'react';
import { getDailyTotals, formatNum } from '../utils/stats';

export default function Heatmap({
  entries,
  unit,
  color = '#10b981',
  prMax,
  selectedDate,
  onSelectDate,
}) {
  const [hovered, setHovered] = useState(null);

  const { weeks } = useMemo(() => {
    const totals = getDailyTotals(entries);
    const totalWeeks = 18; // 126 days
    const today = new Date();
    // Align end to Saturday of current week so columns are clean Mon-Sun or Sun-Sat
    const dayOfWeek = today.getDay(); // 0 = Sun
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + (6 - dayOfWeek));

    const startDate = new Date(endDate);
    startDate.setDate(endDate.getDate() - (totalWeeks * 7 - 1));

    const cols = [];
    const cursor = new Date(startDate);

    for (let w = 0; w < totalWeeks; w++) {
      const week = [];
      for (let d = 0; d < 7; d++) {
        const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(
          2,
          '0'
        )}-${String(cursor.getDate()).padStart(2, '0')}`;
        const isFuture = cursor > today;
        const val = isFuture ? 0 : totals.get(key) || 0;
        week.push({
          date: key,
          value: val,
          isFuture,
        });
        cursor.setDate(cursor.getDate() + 1);
      }
      cols.push(week);
    }

    return { weeks: cols };
  }, [entries]);

  const getOpacity = (val) => {
    if (val <= 0) return 0;
    const maxRef = prMax > 0 ? prMax : val;
    const ratio = val / maxRef;
    if (ratio >= 0.85) return 1;
    if (ratio >= 0.55) return 0.75;
    if (ratio >= 0.3) return 0.5;
    return 0.28;
  };

  return (
    <div className="relative">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Activity Heatmap (18 Weeks)
        </span>
        {hovered ? (
          <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
            {hovered.date}:{' '}
            <span className="font-bold" style={{ color }}>
              {formatNum(hovered.value)} {unit}
            </span>
          </span>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Click a square to edit that day
          </span>
        )}
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {week.map((cell) => {
                const opacity = getOpacity(cell.value);
                const isSelected = !cell.isFuture && selectedDate === cell.date;
                return (
                  <div
                    key={cell.date}
                    onMouseEnter={() => !cell.isFuture && setHovered(cell)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => !cell.isFuture && onSelectDate?.(cell.date)}
                    className={`h-3.5 w-3.5 rounded-[3px] transition-transform hover:scale-125 ${
                      cell.isFuture
                        ? 'opacity-0 pointer-events-none'
                        : 'cursor-pointer'
                    } ${
                      !cell.isFuture && cell.value === 0
                        ? 'bg-slate-200 dark:bg-slate-800'
                        : ''
                    } ${
                      isSelected
                        ? 'ring-2 ring-slate-900 ring-offset-1 dark:ring-white dark:ring-offset-slate-950'
                        : ''
                    }`}
                    style={
                      !cell.isFuture && cell.value > 0
                        ? { backgroundColor: color, opacity }
                        : undefined
                    }
                    title={!cell.isFuture ? `${cell.date}: ${formatNum(cell.value)} ${unit}` : ''}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
