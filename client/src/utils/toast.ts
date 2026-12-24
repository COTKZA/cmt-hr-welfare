export interface Toast {
  id: number;
  message: string;
}

let current: Toast | null = null;
let nextId = 1;
const listeners = new Set<() => void>();

const set = (toast: Toast | null) => {
  current = toast;
  listeners.forEach((listener) => listener());
};

/** แจ้งผลสั้นๆ มุมจอ แสดงทีละข้อความ */
export const showToast = (message: string) => set({ id: nextId++, message });
export const dismissToast = () => set(null);

export const getToast = () => current;
export const subscribeToast = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
