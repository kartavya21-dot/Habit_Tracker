import { useState } from 'react';
import {
  Trophy,
  Flame,
  Plus,
  Pencil,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { getHabitStats, formatNum } from '../utils/stats';
import { getTodayStr } from '../utils/storage';
import Heatmap from './Heatmap';
import EffortChart from './EffortChart';

export default function HabitCard({ habit, onLogEffort, onDeleteEntry, onEdit, onDelete }) {
  const [amount, setAmount] = useState('');
  const [expanded, setExpanded] = useState(false);

  const stats = getHabitStats(habit.entries);
  const todayStr = getTodayStr();
  const todayEntries = habit.entries.filter((e) => e.date === todayStr);

  const handleSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (!val || val <= 0) return;
    onLogEffort(habit.id, val);
    setAmount('');
  };

  return (
    <div
      className={`rounded-2xl border bg-white shadow-sm transition dark:bg-slate-900/90 ${
        expanded
          ? 'border-slate-300 shadow-md dark:border-slate-700'
          : 'border-slate-200 hover:border-slate-300 hover:shadow-md dark:border-slate-800 dark:hover:border-slate-700'
      }`}
    >
      {/* Compact Header Row (click anywhere except quick-log to expand/collapse) */}
      <div
        onClick={() => setExpanded((prev) => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExpanded((prev) => !prev);
          }
        }}
        aria-expanded={expanded}
        className="flex cursor-pointer flex-wrap items-center justify-between gap-3 p-4 select-none"
      >
        {/* Left: Color accent + Name + Compact Stats */}
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div
            className="h-10 w-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: habit.color }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                {habit.name}
              </h3>
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {habit.unit}
              </span>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Today:{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {formatNum(stats.todayTotal)}
                </strong>{' '}
                {habit.unit}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                <Trophy className="h-3.5 w-3.5" />
                PR {formatNum(stats.prMax)}
              </span>
              <span className="hidden sm:inline">
                7D Avg {formatNum(stats.weeklyAvg)}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-orange-500">
                <Flame className="h-3.5 w-3.5" />
                {stats.streak}d
              </span>
            </div>
          </div>
        </div>

        {/* Right: Quick Log + Expand Chevron */}
        <div
          className="flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
            <input
              type="number"
              step="any"
              min="0.1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`+${habit.unit}`}
              aria-label={`Log ${habit.unit} for ${habit.name}`}
              className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:w-24 sm:text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95 sm:text-sm"
              style={{ backgroundColor: habit.color }}
            >
              <Plus className="h-3.5 w-3.5" />
              Log
            </button>
          </form>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label={expanded ? 'Collapse details' : 'Expand details'}
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="border-t border-slate-100 px-4 pb-5 pt-4 dark:border-slate-800">
          {/* Today's logged entries + Edit/Delete actions */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {todayEntries.length > 0 ? (
                <>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    Today&apos;s logs:
                  </span>
                  {todayEntries.map((entry) => (
                    <span
                      key={entry.id}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      +{formatNum(entry.amount)} {habit.unit}
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(habit.id, entry.id)}
                        className="ml-0.5 rounded text-slate-400 hover:text-red-500"
                        title="Remove entry"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </>
              ) : (
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  No entries logged today yet.
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(habit)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(habit.id)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-red-500/10 hover:text-red-500 dark:text-slate-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>

          {/* Full Stats Grid */}
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {[
              { label: 'Today', value: formatNum(stats.todayTotal) },
              { label: 'PR (Max)', value: formatNum(stats.prMax), highlight: true },
              { label: '7D Avg', value: formatNum(stats.weeklyAvg) },
              { label: '30D Avg', value: formatNum(stats.monthlyAvg) },
              { label: 'Active Avg', value: formatNum(stats.activeDayAvg) },
              { label: 'All-Time', value: formatNum(stats.allTimeTotal) },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 bg-slate-50/70 px-2.5 py-2 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {item.label}
                </div>
                <div
                  className={`mt-0.5 text-sm font-bold ${
                    item.highlight
                      ? 'text-amber-500'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {item.value}{' '}
                  <span className="text-[10px] font-normal text-slate-400">{habit.unit}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Heatmap & Graph */}
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 dark:border-slate-800/80 dark:bg-slate-950/40">
              <Heatmap
                entries={habit.entries}
                unit={habit.unit}
                color={habit.color}
                prMax={stats.prMax}
              />
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 dark:border-slate-800/80 dark:bg-slate-950/40">
              <EffortChart
                entries={habit.entries}
                unit={habit.unit}
                color={habit.color}
                weeklyAvg={stats.weeklyAvg}
                prMax={stats.prMax}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
