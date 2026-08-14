import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, Sparkles, X, RotateCcw } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { soundEffects } from '../../utils/audio';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useFinance();

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-lime" />;
      case 'celebration':
        return <Sparkles className="w-5 h-5 text-lime animate-bounce" />;
      case 'error':
        return <AlertTriangle className="w-5 h-5 text-rose-500" />;
      default:
        return <Info className="w-5 h-5 text-sky-400" />;
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: 12, transition: { duration: 0.2 } }}
            layout
            className="pointer-events-auto flex items-start gap-3.5 p-4 rounded-xl glass-dropdown shadow-glass-lg border border-surface-border hover:border-lime/30 transition-colors"
          >
            <div className="mt-0.5 shrink-0">{getIcon(toast.type)}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white tracking-tight">{toast.title}</p>
              <p className="text-xs text-neutral-300 mt-0.5 line-clamp-2 leading-relaxed">{toast.message}</p>
              {toast.undoAction && (
                <button
                  onClick={() => {
                    soundEffects.pop();
                    toast.undoAction?.();
                    removeToast(toast.id);
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-mono font-medium text-lime hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Undo action
                </button>
              )}
            </div>
            <button
              onClick={() => {
                soundEffects.pop();
                removeToast(toast.id);
              }}
              className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors shrink-0"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
