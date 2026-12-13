import { getTodayStr } from './storage';

export function getDailyTotals(entries) {
  const map = new Map();
  for (const e of entries) {
    const prev = map.get(e.date) || 0;
    map.set(e.date, prev + Number(e.amount || 0));
  }
  return map;
}

export function getDateRange(days) {
  const dates = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    dates.push(`${year}-${month}-${day}`);
  }
  return dates;
}

export function getPersonalRecord(entries, excludeDate = null) {
  const totals = getDailyTotals(entries);
  let max = 0;
  let date = null;
  for (const [d, total] of totals.entries()) {
    if (excludeDate && d === excludeDate) continue;
    if (total > max) {
      max = total;
      date = d;
    }
  }
  return { max, date };
}

export function getHabitStats(entries) {
  const totals = getDailyTotals(entries);
  const todayStr = getTodayStr();
  const todayTotal = totals.get(todayStr) || 0;

  const last7Dates = getDateRange(7);
  const last30Dates = getDateRange(30);

  const sum7 = last7Dates.reduce((acc, d) => acc + (totals.get(d) || 0), 0);
  const sum30 = last30Dates.reduce((acc, d) => acc + (totals.get(d) || 0), 0);

  const weeklyAvg = sum7 / 7;
  const monthlyAvg = sum30 / 30;

  // All-time active day average & total
  let allTimeTotal = 0;
  let activeDays = 0;
  for (const val of totals.values()) {
    if (val > 0) {
      allTimeTotal += val;
      activeDays += 1;
    }
  }
  const activeDayAvg = activeDays > 0 ? allTimeTotal / activeDays : 0;

  // Current streak (consecutive days ending today or yesterday)
  let streak = 0;
  const today = new Date();
  let startOffset = (totals.get(todayStr) || 0) > 0 ? 0 : 1;
  for (let i = startOffset; i < 3650; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    if ((totals.get(key) || 0) > 0) {
      streak += 1;
    } else {
      break;
    }
  }

  const pr = getPersonalRecord(entries);

  return {
    todayTotal,
    prMax: pr.max,
    prDate: pr.date,
    weeklyAvg,
    monthlyAvg,
    activeDayAvg,
    allTimeTotal,
    activeDays,
    streak,
  };
}

export function formatNum(n) {
  if (Number.isInteger(n)) return String(n);
  return Number(n.toFixed(1)).toString();
}
