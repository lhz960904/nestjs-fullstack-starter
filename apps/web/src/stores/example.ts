import { create } from 'zustand';

interface ExampleStore {
  count: number;
  increment: () => void;
  reset: () => void;
}

export const useExampleStore = create<ExampleStore>((set) => ({
  count: 0,
  increment: () => set((s) => ({ count: s.count + 1 })),
  reset: () => set({ count: 0 }),
}));
