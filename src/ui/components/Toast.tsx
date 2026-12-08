import { AnimatePresence, motion } from 'motion/react';
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';

interface ToastAction {
  label: string;
  onClick: () => void;
}
interface ToastItem {
  id: number;
  message: string;
  action?: ToastAction;
}

const Ctx = createContext<(message: string, action?: ToastAction, ms?: number) => void>(() => {});

/** Retour visuel en bas d'écran, avec un bouton (souvent « Annuler »). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const timer = useRef<number>(0);
  const show = useCallback((message: string, action?: ToastAction, ms = 5000) => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), message, action });
    timer.current = window.setTimeout(() => setToast(null), ms);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+156px)] z-[60] flex justify-center px-4" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ y: 24, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 16, opacity: 0 }}
              transition={{ type: 'spring', damping: 26, stiffness: 380 }}
              className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-accent px-4 py-3 text-on-accent shadow-lift"
            >
              <Check size={18} className="shrink-0 opacity-80" />
              <span className="flex-1 text-[15px] font-medium">{toast.message}</span>
              {toast.action && (
                <button
                  className="-my-1 rounded-xl px-3 py-2 text-[15px] font-bold underline-offset-4 hover:underline"
                  onClick={() => {
                    toast.action!.onClick();
                    setToast(null);
                  }}
                >
                  {toast.action.label}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
