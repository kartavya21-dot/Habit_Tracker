import { useEffect, useRef, useState } from 'react';
import {
  Dumbbell,
  Plus,
  Download,
  Upload,
  Sun,
  Moon,
  WifiOff,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  loadAppData,
  saveAppData,
  exportAppData,
  importAppData,
  getTodayStr,
} from './utils/storage';
import { getDailyTotals, getHabitStats, getPersonalRecord, formatNum } from './utils/stats';
import { firePRConfetti, fireWinConfetti, playSuccessSound } from './utils/celebrate';
import HabitCard from './components/HabitCard';
import HabitModal from './components/HabitModal';
import CelebrationToast from './components/CelebrationToast';

export default function App() {
  const [data, setData] = useState(() => loadAppData());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [toast, setToast] = useState(null);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);
  const fileInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  useEffect(() => {
    const root = document.documentElement;
    if (data.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.theme]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const handleOfflineReady = () => {
      showToast({
        type: 'win',
        title: 'Ready for Offline Use',
        message: 'App cached! You can view habits and log entries even without internet.',
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('pwa-offline-ready', handleOfflineReady);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('pwa-offline-ready', handleOfflineReady);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const showToast = (newToast) => {
    setToast(newToast);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
  };

  const handleSaveHabit = ({ name, unit, color }) => {
    if (editingHabit) {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === editingHabit.id ? { ...h, name, unit, color } : h
        ),
      }));
      setEditingHabit(null);
    } else {
      const newHabit = {
        id: crypto.randomUUID(),
        name,
        unit,
        color,
        createdAt: getTodayStr(),
        entries: [],
      };
      setData((prev) => ({
        ...prev,
        habits: [newHabit, ...prev.habits],
      }));
    }
  };

  const handleDeleteHabit = (habitId) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  };

  const handleLogEffort = (habitId, amount, targetDate = getTodayStr()) => {
    const todayStr = getTodayStr();
    const habit = data.habits.find((h) => h.id === habitId);
    if (!habit) return;

    const prevTotals = getDailyTotals(habit.entries);
    const prevDateTotal = prevTotals.get(targetDate) || 0;
    const prevPR = getPersonalRecord(habit.entries).max;
    const prevWeeklyAvg = getHabitStats(habit.entries).weeklyAvg;

    const newEntry = {
      id: crypto.randomUUID(),
      date: targetDate,
      amount,
      timestamp: Date.now(),
    };

    const newDateTotal = prevDateTotal + amount;

    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId ? { ...h, entries: [...h.entries, newEntry] } : h
      ),
    }));

    // Progressive overload celebration logic (when logging for today)
    if (targetDate === todayStr) {
      const soundOn = data.soundEnabled !== false;
      if (newDateTotal > prevPR && prevDateTotal <= prevPR) {
        firePRConfetti();
        if (soundOn) playSuccessSound();
        showToast({
          type: 'pr',
          title: `NEW PERSONAL RECORD! 🏆`,
          message: `${habit.name}: ${formatNum(newDateTotal)} ${habit.unit} today (prev PR: ${formatNum(prevPR)} ${habit.unit})!`,
        });
      } else if (
        prevWeeklyAvg > 0 &&
        newDateTotal > prevWeeklyAvg &&
        prevDateTotal <= prevWeeklyAvg
      ) {
        fireWinConfetti();
        if (soundOn) playSuccessSound();
        showToast({
          type: 'win',
          title: `Above 7-Day Average! 🔥`,
          message: `${habit.name}: ${formatNum(newDateTotal)} ${habit.unit} beats your ${formatNum(prevWeeklyAvg)} ${habit.unit} weekly avg!`,
        });
      }
    }
  };

  const handleUpdateEntry = (habitId, entryId, newAmount) => {
    if (!newAmount || newAmount <= 0) return;
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId
          ? {
              ...h,
              entries: h.entries.map((e) =>
                e.id === entryId ? { ...e, amount: newAmount } : e
              ),
            }
          : h
      ),
    }));
  };

  const handleDeleteEntry = (habitId, entryId) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId
          ? { ...h, entries: h.entries.filter((e) => e.id !== entryId) }
          : h
      ),
    }));
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await importAppData(file);
    if (result.ok) {
      setData(result.data);
      showToast({
        type: 'win',
        title: 'Backup Restored',
        message: `Loaded ${result.data.habits.length} habits from backup.`,
      });
    } else {
      alert(result.error);
    }
    e.target.value = '';
  };

  const toggleTheme = () => {
    setData((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const toggleSound = () => {
    setData((prev) => ({
      ...prev,
      soundEnabled: prev.soundEnabled === false,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/25">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight sm:text-lg">
                  Overload
                </h1>
                {!isOnline && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-500"
                    title="You are offline. Entries are saved locally in your browser."
                  >
                    <WifiOff className="h-3 w-3" />
                    Offline
                  </span>
                )}
              </div>
              <p className="hidden text-[11px] font-medium text-slate-500 dark:text-slate-400 sm:block">
                Progressive Habit Tracker
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {installPrompt && (
              <button
                onClick={handleInstallApp}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-400"
                title="Install app for offline use"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install</span>
              </button>
            )}

            <button
              onClick={() => exportAppData(data)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Download JSON backup"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              title="Import JSON backup"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Import</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              className="hidden"
            />

            <button
              onClick={toggleSound}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label={data.soundEnabled !== false ? 'Mute celebration sound' : 'Unmute celebration sound'}
              title={data.soundEnabled !== false ? 'Celebration sound: On' : 'Celebration sound: Muted'}
            >
              {data.soundEnabled !== false ? (
                <Volume2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
            </button>

            <button
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {data.theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              onClick={() => {
                setEditingHabit(null);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-600 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              New Habit
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {data.habits.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800">
            <Dumbbell className="h-10 w-10 text-slate-400" />
            <h2 className="mt-3 text-lg font-bold">No habits yet</h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Create your first habit to start tracking daily effort, beating PRs, and building momentum.
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-600"
            >
              <Plus className="h-4 w-4" />
              Create Habit
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {data.habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onLogEffort={handleLogEffort}
                onUpdateEntry={handleUpdateEntry}
                onDeleteEntry={handleDeleteEntry}
                onEdit={(h) => {
                  setEditingHabit(h);
                  setModalOpen(true);
                }}
                onDelete={handleDeleteHabit}
              />
            ))}
          </div>
        )}
      </main>

      <HabitModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSaveHabit}
        initialHabit={editingHabit}
      />

      <CelebrationToast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
