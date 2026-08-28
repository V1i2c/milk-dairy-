import type { ExpenseCategory, ThemeId } from "./types";

export const QTY_OPTIONS: { value: number; label: string }[] = [
  { value: 0.25, label: "1/4 L" },
  { value: 0.5, label: "1/2 L" },
  { value: 0.75, label: "3/4 L" },
  { value: 1, label: "1 L" },
  { value: 1.25, label: "1 1/4 L" },
  { value: 1.5, label: "1 1/2 L" },
  { value: 1.75, label: "1 3/4 L" },
  { value: 2, label: "2 L" },
  { value: 2.5, label: "2 1/2 L" },
  { value: 3, label: "3 L" },
  { value: 3.5, label: "3 1/2 L" },
  { value: 4, label: "4 L" },
  { value: 5, label: "5 L" },
];

export function qtyLabel(value: number): string {
  const found = QTY_OPTIONS.find((o) => Math.abs(o.value - value) < 0.001);
  if (found) return found.label;
  return `${value} L`;
}

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const WEEKDAY_LABELS_FULL = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const EXPENSE_CATEGORIES: { value: ExpenseCategory; label: string; icon: string }[] = [
  { value: "feed", label: "Cattle Feed / Fodder", icon: "grain" },
  { value: "medicine", label: "Medicine / Vet", icon: "vial" },
  { value: "accessories", label: "Accessories / Equipment", icon: "bucket" },
  { value: "transport", label: "Transport / Fuel", icon: "truck" },
  { value: "other", label: "Other", icon: "dot" },
];

export interface ThemePreset {
  id: ThemeId;
  name: string;
  description: string;
  vars: Record<string, string>;
  swatch: string[];
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "dairyFresh",
    name: "Dairy Fresh",
    description: "Milky cream with pasture green",
    vars: {
      "--color-bg": "#f6f5ef",
      "--color-surface": "#ffffff",
      "--color-surface-alt": "#eef4e8",
      "--color-primary": "#2f7a3d",
      "--color-primary-dark": "#20592b",
      "--color-accent": "#e8a33d",
      "--color-text": "#20241c",
      "--color-text-muted": "#63705f",
      "--color-border": "#dfe3d6",
      "--color-success": "#2f7a3d",
      "--color-danger": "#c1462f",
    },
    swatch: ["#2f7a3d", "#e8a33d", "#f6f5ef"],
  },
  {
    id: "sunriseAmber",
    name: "Sunrise Amber",
    description: "Warm morning-delivery tones",
    vars: {
      "--color-bg": "#fdf6ec",
      "--color-surface": "#ffffff",
      "--color-surface-alt": "#fbe9cf",
      "--color-primary": "#c2760f",
      "--color-primary-dark": "#96590a",
      "--color-accent": "#3f7d6e",
      "--color-text": "#2b2013",
      "--color-text-muted": "#7a6a4e",
      "--color-border": "#efdcb8",
      "--color-success": "#3f7d6e",
      "--color-danger": "#b8402f",
    },
    swatch: ["#c2760f", "#3f7d6e", "#fdf6ec"],
  },
  {
    id: "indigoNight",
    name: "Indigo Night",
    description: "Dark mode for low-light entries",
    vars: {
      "--color-bg": "#0f1220",
      "--color-surface": "#171b2e",
      "--color-surface-alt": "#1f2440",
      "--color-primary": "#7c8cf8",
      "--color-primary-dark": "#5563d6",
      "--color-accent": "#f7b955",
      "--color-text": "#eef0fb",
      "--color-text-muted": "#9aa1c4",
      "--color-border": "#2a2f4a",
      "--color-success": "#4cc38a",
      "--color-danger": "#f0665e",
    },
    swatch: ["#7c8cf8", "#f7b955", "#0f1220"],
  },
  {
    id: "classicBlue",
    name: "Classic Blue",
    description: "Clean ledger-book blue and white",
    vars: {
      "--color-bg": "#f2f6fb",
      "--color-surface": "#ffffff",
      "--color-surface-alt": "#e4edf9",
      "--color-primary": "#1f5ea8",
      "--color-primary-dark": "#164579",
      "--color-accent": "#e6b800",
      "--color-text": "#122033",
      "--color-text-muted": "#5b6b80",
      "--color-border": "#d7e2ef",
      "--color-success": "#1f8a5f",
      "--color-danger": "#c8382a",
    },
    swatch: ["#1f5ea8", "#e6b800", "#f2f6fb"],
  },
  {
    id: "terracotta",
    name: "Earthy Terracotta",
    description: "Rustic farmhouse clay and cream",
    vars: {
      "--color-bg": "#faf1e8",
      "--color-surface": "#fffaf4",
      "--color-surface-alt": "#f1ddc9",
      "--color-primary": "#b1552f",
      "--color-primary-dark": "#883f22",
      "--color-accent": "#5c7a4f",
      "--color-text": "#2e2117",
      "--color-text-muted": "#7c6a5a",
      "--color-border": "#e6d2ba",
      "--color-success": "#5c7a4f",
      "--color-danger": "#a13b2c",
    },
    swatch: ["#b1552f", "#5c7a4f", "#faf1e8"],
  },
];
