import { THEME_PRESETS } from "../constants";
import type { ThemeId } from "../types";

export function applyTheme(themeId: ThemeId) {
  const preset = THEME_PRESETS.find((t) => t.id === themeId) ?? THEME_PRESETS[0];
  const root = document.documentElement;
  Object.entries(preset.vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
  root.dataset.theme = preset.id;
}
