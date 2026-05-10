export const THEME_STORAGE_KEY = "applin-theme";
export const THEME_EXPLICIT_STORAGE_KEY = "applin-theme-explicit";

export const THEME_PRESET = {
  OBSIDIAN: "obsidian",
  LIGHT: "light",
} as const;

export type ThemePreference =
  (typeof THEME_PRESET)[keyof typeof THEME_PRESET];

export type ResolvedTheme =
  | typeof THEME_PRESET.OBSIDIAN
  | typeof THEME_PRESET.LIGHT;

export const DEFAULT_THEME: ThemePreference = THEME_PRESET.LIGHT;

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === THEME_PRESET.OBSIDIAN || value === THEME_PRESET.LIGHT;
}

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference;
}
