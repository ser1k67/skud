import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

import styles from "./Toaster.module.css";

type ToastType = "success" | "error" | "info";

type Toast = {
  id: number;
  message: string;
  type: ToastType;
};

type ToastContextType = {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

const TOAST_DURATION = 3000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType) => {
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message, type, }]);
      setTimeout(() => {removeToast(id)}, TOAST_DURATION);
    },
    [removeToast],
  );

  const success = useCallback((message: string) => showToast(message, "success"),[showToast],);

  const error = useCallback((message: string) => showToast(message, "error"),[showToast],);

  const info = useCallback((message: string) => showToast(message, "info"),[showToast],);

  return (
    <ToastContext.Provider value={{ success, error, info }}>
      {children}

      <div className={styles.container}>
        {toasts.map((toast) => (
          <div key={toast.id} className={`${styles.toast} ${styles[toast.type]}`} >
            <div className={styles.content}>
              <div className={styles.indicator} />
              <span>{toast.message}</span>
            </div>
            <div className={styles.progress} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
}
