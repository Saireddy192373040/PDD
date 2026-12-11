import React from 'react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;

  const iconMap = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  };

  const borderMap = {
    success: 'border-emerald-400/50',
    error: 'border-rose-400/60',
    warning: 'border-amber-400/60',
    info: 'border-indigo-400/60',
  };

  return (
    <div className="fixed right-4 top-4 z-[99999] flex max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`ash-card flex items-center gap-3 px-4 py-3 text-sm font-medium shadow-2xl ${borderMap[t.type]}`}
        >
          <span>{iconMap[t.type]}</span>
          <span className="flex-1 text-[var(--text-primary)]">{t.msg}</span>
          <button
            onClick={() => dismissToast(t.id)}
            className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};
