export type ItemCategory = "SHIRT" | "BOTTLE";

export interface ItemVariant {
  id: number;
  sizeId: number;
  sizeCode: string;
  currentPrice: number | null;
  isActive: boolean;
}

export interface WelfareItem {
  id: number;
  code: string;
  nameTh: string;
  category: ItemCategory;
  sortOrder: number;
  isActive: boolean;
  usedInSurvey: boolean;
  usedInNewHire: boolean;
  variants: ItemVariant[];
}

export interface WelfareItemInput {
  code: string;
  nameTh: string;
  category: ItemCategory;
  sortOrder: number;
  isActive: boolean;
}

export interface Size {
  id: number;
  code: string;
}
