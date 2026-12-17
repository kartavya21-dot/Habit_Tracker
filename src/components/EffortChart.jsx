import { useMemo, useState } from 'react';
import { getDailyTotals, getDateRange, formatNum } from '../utils/stats';

export default function EffortChart({
  entries,
  unit,
  color = '#10b981',
  weeklyAvg,
  prMax,
  selectedDate,
  onSelectDate,
}) {
  const [range, setRange] = useState(14);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const data = useMemo(() => {
    const totals = getDailyTotals(entries);
    const dates = getDateRange(range);
    return dates.map((d) => ({
      date: d,
      label: d.slice(5), // MM-DD
      value: totals.get(d) || 0,
    }));
  }, [entries, range]);

  const maxVal = Math.max(
    1,
    prMax || 0,
    weeklyAvg || 0,
    ...data.map((d) => d.value)
  );

  const chartHeight = 140;
  const chartWidth = 520;
  const barGap = range === 14 ? 8 : 4;
  const barWidth = (chartWidth - barGap * (data.length - 1)) / data.length;

  const avgY = chartHeight - (weeklyAvg / maxVal) * (chartHeight - 16);
  const prY = chartHeight - (prMax / maxVal) * (chartHeight - 16);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Effort Trend
          </span>
          {hoveredIdx !== null && data[hoveredIdx] && (
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {data[hoveredIdx].date}:{' '}
              <span style={{ color }}>
                {formatNum(data[hoveredIdx].value)} {unit}
              </span>
            </span>
          )}
        </div>

        <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
          {[14, 30].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-md px-2 py-0.5 text-xs font-medium transition ${
                range === r
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              {r}D
            </button>
          ))}
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight + 20}`}
          className="h-40 w-full overflow-visible"
          preserveAspectRatio="none"
        >
          {/* PR Reference Line */}
          {prMax > 0 && (
            <g>
              <line
                x1={0}
                y1={prY}
                x2={chartWidth}
                y2={prY}
                stroke="#f59e0b"
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.6"
              />
              <text
                x={chartWidth - 2}
                y={Math.max(10, prY - 4)}
                textAnchor="end"
                className="fill-amber-500 text-[10px] font-semibold"
              >
                PR: {formatNum(prMax)}
              </text>
            </g>
          )}

          {/* 7D Avg Reference Line */}
          {weeklyAvg > 0 && (
            <g>
              <line
                x1={0}
                y1={avgY}
                x2={chartWidth}
                y2={avgY}
                stroke="#94a3b8"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.7"
              />
              <text
                x={2}
                y={Math.max(10, avgY - 4)}
                textAnchor="start"
                className="fill-slate-400 text-[10px] font-medium"
              >
                7D Avg: {formatNum(weeklyAvg)}
              </text>
            </g>
          )}

          {/* Bars */}
          {data.map((d, i) => {
            const barH = d.value > 0 ? Math.max(4, (d.value / maxVal) * (chartHeight - 16)) : 2;
            const x = i * (barWidth + barGap);
            const y = chartHeight - barH;
            const isPRDay = prMax > 0 && d.value >= prMax;
            const isSelected = selectedDate === d.date;

            return (
              <g
                key={d.date}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelectDate?.(d.date)}
                className="cursor-pointer"
              >
                <rect
                  x={x}
                  y={0}
                  width={barWidth}
                  height={chartHeight}
                  fill="transparent"
                />
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barH}
                  rx={Math.min(4, barWidth / 2)}
                  fill={d.value > 0 ? (isPRDay ? '#f59e0b' : color) : '#334155'}
                  opacity={d.value > 0 ? (hoveredIdx === i || isSelected ? 1 : 0.85) : 0.25}
                  stroke={isSelected ? '#ffffff' : 'none'}
                  strokeWidth={isSelected ? 1.5 : 0}
                />
                {(range === 14 ? i % 2 === 0 : i % 5 === 0) && (
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 14}
                    textAnchor="middle"
                    className="fill-slate-400 text-[9px]"
                  >
                    {d.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
