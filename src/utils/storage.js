const STORAGE_KEY = 'overload_habit_tracker_v1';

export function getTodayStr() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function offsetDateStr(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createSeedData() {
  const studyPattern = [20, 25, 0, 30, 35, 25, 40, 45, 0, 30, 35, 40, 45, 30];
  const pushupPattern = [15, 18, 20, 0, 22, 25, 25, 28, 30, 0, 25, 30, 32, 35];

  const makeEntries = (pattern) =>
    pattern
      .map((amount, idx) => {
        if (amount <= 0) return null;
        const daysAgo = pattern.length - idx;
        return {
          id: crypto.randomUUID(),
          date: offsetDateStr(daysAgo),
          amount,
          timestamp: Date.now() - daysAgo * 86400000,
        };
      })
      .filter(Boolean);

  return {
    version: 1,
    theme: 'dark',
    soundEnabled: true,
    habits: [
      {
        id: crypto.randomUUID(),
        name: 'Deep Study',
        unit: 'min',
        color: '#10b981',
        createdAt: offsetDateStr(14),
        entries: makeEntries(studyPattern),
      },
      {
        id: crypto.randomUUID(),
        name: 'Push-ups',
        unit: 'reps',
        color: '#f59e0b',
        createdAt: offsetDateStr(14),
        entries: makeEntries(pushupPattern),
      },
    ],
  };
}

export function loadAppData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedData();
      saveAppData(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.habits)) {
      return createSeedData();
    }
    return {
      version: parsed.version || 1,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      soundEnabled: parsed.soundEnabled !== false,
      habits: parsed.habits,
    };
  } catch {
    return createSeedData();
  }
}

export function saveAppData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

export function exportAppData(data) {
  const payload = JSON.stringify(
    {
      ...data,
      exportedAt: new Date().toISOString(),
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `habit-overload-backup-${getTodayStr()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function importAppData(file) {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.habits)) {
      return { ok: false, error: 'Invalid backup file: missing habits array.' };
    }
    for (const h of parsed.habits) {
      if (!h.id || !h.name || !h.unit || !Array.isArray(h.entries)) {
        return { ok: false, error: 'Invalid habit structure in backup file.' };
      }
    }
    return {
      ok: true,
      data: {
        version: parsed.version || 1,
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        soundEnabled: parsed.soundEnabled !== false,
        habits: parsed.habits,
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON file.' };
  }
}
