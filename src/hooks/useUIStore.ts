import { create } from "zustand";

export interface ModalItem {
  type: "ruler" | "entity" | "inscription" | "period";
  data: any;
}

interface UIState {
  // Collapsible left sidebar
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // Live search query shared between sidebar and timeline
  timelineSearch: string;
  setTimelineSearch: (q: string) => void;

  // Current hovered/focused year on the timeline
  referenceYear: number;
  setReferenceYear: (year: number) => void;

  // Centered Glass Modal popup
  selectedModalItem: ModalItem | null;
  openModal: (type: ModalItem["type"], data: any) => void;
  closeModal: () => void;

  // Right AI Assistant Panel
  isAIPanelOpen: boolean;
  toggleAIPanel: () => void;
  setAIPanelOpen: (open: boolean) => void;
  aiPanelWidth: number;
  setAIPanelWidth: (width: number) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarCollapsed: false,
  toggleSidebar: () =>
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),

  timelineSearch: "",
  setTimelineSearch: (q: string) => set({ timelineSearch: q }),

  referenceYear: -542,
  setReferenceYear: (year: number) => set({ referenceYear: year }),

  selectedModalItem: null,
  openModal: (type, data) => set({ selectedModalItem: { type, data } }),
  closeModal: () => set({ selectedModalItem: null }),

  isAIPanelOpen: false,
  toggleAIPanel: () => set((state) => ({ isAIPanelOpen: !state.isAIPanelOpen })),
  setAIPanelOpen: (open: boolean) => set({ isAIPanelOpen: open }),
  aiPanelWidth: 400,
  setAIPanelWidth: (width: number) => set({ aiPanelWidth: width }),
}));
