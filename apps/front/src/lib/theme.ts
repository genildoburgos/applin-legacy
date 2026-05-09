export const THEME_STORAGE_KEY = "applin-theme";

export const THEME_PRESET = {
  OBSIDIAN: "obsidian",
  LIGHT: "light",
  SYSTEM: "system",
} as const;

export type ThemePreference =
  (typeof THEME_PRESET)[keyof typeof THEME_PRESET];

export type ResolvedTheme =
  | typeof THEME_PRESET.OBSIDIAN
  | typeof THEME_PRESET.LIGHT;

export const DEFAULT_THEME: ThemePreference = THEME_PRESET.OBSIDIAN;

export function isThemePreference(value: unknown): value is ThemePreference {
  return (
    value === THEME_PRESET.OBSIDIAN ||
    value === THEME_PRESET.LIGHT ||
    value === THEME_PRESET.SYSTEM
  );
}

export function resolveTheme(
  preference: ThemePreference,
  prefersDark: boolean
): ResolvedTheme {
  if (preference === THEME_PRESET.SYSTEM) {
    return prefersDark ? THEME_PRESET.OBSIDIAN : THEME_PRESET.LIGHT;
  }

  return preference;
}
