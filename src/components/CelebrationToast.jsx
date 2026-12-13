import { Trophy, Flame, X } from 'lucide-react';

export default function CelebrationToast({ toast, onClose }) {
  if (!toast) return null;

  const isPR = toast.type === 'pr';

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-bounce-in">
      <div
        className={`flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-md ${
          isPR
            ? 'border-amber-500/40 bg-amber-950/90 text-amber-50 dark:bg-amber-950/90'
            : 'border-emerald-500/40 bg-emerald-950/90 text-emerald-50 dark:bg-emerald-950/90'
        }`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            isPR ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
          }`}
        >
          {isPR ? <Trophy className="h-5 w-5" /> : <Flame className="h-5 w-5" />}
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold tracking-tight">{toast.title}</p>
          <p className="mt-0.5 text-xs opacity-90">{toast.message}</p>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 opacity-70 transition hover:bg-white/10 hover:opacity-100"
          aria-label="Close notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
