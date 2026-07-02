import { create } from "zustand";

// ─── Toast Types ─────────────────────────────────────────────────
export type ToastType = "success" | "error" | "info" | "warning";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

// ─── Modal Types ─────────────────────────────────────────────────
export type ModalId = "listPanel" | "confirmDelete" | string;

// ─── Store Interface ─────────────────────────────────────────────
interface UIState {
  // Toast state
  toasts: Toast[];
  addToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;

  // Modal state
  openModals: Record<string, boolean>;
  openModal: (id: ModalId) => void;
  closeModal: (id: ModalId) => void;
  toggleModal: (id: ModalId) => void;
  isModalOpen: (id: ModalId) => boolean;
}

// ─── Store Implementation ────────────────────────────────────────
export const useUIStore = create<UIState>()((set, get) => ({
  // ── Toasts ───────────────────────────────────────────────────
  toasts: [],

  addToast: (message, type = "success") => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));

    // Auto-dismiss after 3 seconds
    setTimeout(() => {
      get().removeToast(id);
    }, 3000);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },

  // ── Modals ───────────────────────────────────────────────────
  openModals: {},

  openModal: (id) => {
    set((state) => ({
      openModals: { ...state.openModals, [id]: true },
    }));
  },

  closeModal: (id) => {
    set((state) => ({
      openModals: { ...state.openModals, [id]: false },
    }));
  },

  toggleModal: (id) => {
    set((state) => ({
      openModals: { ...state.openModals, [id]: !state.openModals[id] },
    }));
  },

  isModalOpen: (id) => {
    return !!get().openModals[id];
  },
}));
