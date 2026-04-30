import { create } from "zustand";

export interface SectionGroupNavItem {
  name: string;
  anchor: string;
  count: number;
}

interface SectionStore {
  currentSectionSlug: string | null;
  currentSectionGroups: SectionGroupNavItem[];
  setCurrentSection: (slug: string, groups: SectionGroupNavItem[]) => void;
  clearCurrentSection: () => void;
}

export const useSectionStore = create<SectionStore>((set) => ({
  currentSectionSlug: null,
  currentSectionGroups: [],
  setCurrentSection: (slug, groups) =>
    set({ currentSectionSlug: slug, currentSectionGroups: groups }),
  clearCurrentSection: () =>
    set({ currentSectionSlug: null, currentSectionGroups: [] }),
}));
