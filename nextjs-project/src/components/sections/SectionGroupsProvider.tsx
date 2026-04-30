"use client";

import { useEffect } from "react";
import {
  useSectionStore,
  type SectionGroupNavItem,
} from "@/stores/sectionStore";

interface SectionGroupsProviderProps {
  slug: string;
  groups: SectionGroupNavItem[];
}

/**
 * Null-rendering client component that writes the current section's groups
 * to the Zustand store so the sidebar can display contextual anchor links.
 */
export function SectionGroupsProvider({
  slug,
  groups,
}: SectionGroupsProviderProps) {
  const { setCurrentSection, clearCurrentSection } = useSectionStore();

  useEffect(() => {
    setCurrentSection(slug, groups);
    return () => clearCurrentSection();
  }, [slug, groups, setCurrentSection, clearCurrentSection]);

  return null;
}
