import { useState } from 'react';
import { Trophy, Flame, Plus, Pencil, Trash2, X } from 'lucide-react';
import { getHabitStats, formatNum } from '../utils/stats';
import { getTodayStr } from '../utils/storage';
import Heatmap from './Heatmap';
import EffortChart from './EffortChart';

export default function HabitCard({ habit, onLogEffort, onDeleteEntry, onEdit, onDelete }) {
  const [amount, setAmount] = useState('');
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
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900/90">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="h-10 w-1.5 rounded-full"
            style={{ backgroundColor: habit.color }}
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {habit.name}
              </h3>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {habit.unit}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                <Trophy className="h-3.5 w-3.5" />
                PR: {formatNum(stats.prMax)} {habit.unit}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-orange-500">
                <Flame className="h-3.5 w-3.5" />
                {stats.streak}d streak
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(habit)}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            title="Edit habit"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(habit.id)}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-500"
            title="Delete habit"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Quick Log Bar */}
      <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[140px]">
          <input
            type="number"
            step="any"
            min="0.1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`Add ${habit.unit} for today...`}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
          style={{ backgroundColor: habit.color }}
        >
          <Plus className="h-4 w-4" />
          Log
        </button>
      </form>

      {/* Today's logged entries pills */}
      {todayEntries.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-400 dark:text-slate-500">Today:</span>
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
        </div>
      )}

      {/* Stats Grid */}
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
  );
}
