export type SectionStatus = "active" | "inactive";
export type SubItemType = "document" | "external_link";

export interface SearchResult {
  _id: string;
  type: "section" | "sub_item";
  title: string;
  snippet: string | null;
  sectionId: string | null;
  sectionName: string;
  sectionSlug: string;
  sectionColor: string;
  subItemType: SubItemType | null;
  score: number;
}

export interface SearchFilter {
  value: "all" | "document" | "external_link";
  label: string;
}

export interface Section {
  id: string;
  slug: string;
  name: string;
  description: string;
  color: string; // hex color, e.g. "#5E6AD2"
  status: SectionStatus;
  displayOrder: number;
  subItemCount: number;
  /** Split counts for docs and links — used by SectionCard v2 stats line */
  subItemsCount?: { documents: number; links: number };
}

export interface SubItem {
  id: string;
  sectionId: string;
  title: string;
  type: SubItemType;
  /** Semantic group name. undefined/null → displayed in "Geral" group */
  group?: string;
  content?: string;
  url?: string;
  displayOrder: number;
  status: SectionStatus;
}
