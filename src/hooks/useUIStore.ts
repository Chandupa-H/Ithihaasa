import { create } from "zustand";

export interface ModalItem {
  type: "ruler" | "entity" | "inscription" | "period";
  data: any;
}

interface UIState {
  // Reference point on timeline
  referenceYear: number;
  setReferenceYear: (year: number) => void;

  activePeriodId: number | null;
  setActivePeriodId: (id: number | null) => void;

  // Centered Glass Modal popup
  selectedModalItem: ModalItem | null;
  openModal: (type: ModalItem["type"], data: any) => void;
  closeModal: () => void;

  // Right AI Assistant Panel
  isAIPanelOpen: boolean;
  toggleAIPanel: () => void;
  setAIPanelOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  referenceYear: -542,
  setReferenceYear: (year: number) => set({ referenceYear: year }),

  activePeriodId: 2, // Early Anuradhapura
  setActivePeriodId: (id: number | null) => set({ activePeriodId: id }),

  selectedModalItem: null,
  openModal: (type, data) => set({ selectedModalItem: { type, data } }),
  closeModal: () => set({ selectedModalItem: null }),

  isAIPanelOpen: false,
  toggleAIPanel: () => set((state) => ({ isAIPanelOpen: !state.isAIPanelOpen })),
  setAIPanelOpen: (open: boolean) => set({ isAIPanelOpen: open }),
}));
