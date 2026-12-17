import { create } from "zustand";

export const useWhatIfStore = create((set) => ({
  overrides: {},
  setOverride: (courseId, letter) =>
    set((state) => {
      const overrides = { ...state.overrides };
      if (letter) {
        overrides[courseId] = letter;
      } else {
        delete overrides[courseId];
      }
      return { overrides };
    }),
  reset: () => set({ overrides: {} }),
}));
