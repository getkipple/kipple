/** Sections of the Settings dialog, in sidebar order. */
export type SettingsSection = "appearance" | "telegram" | "topics" | "data" | "privacy" | "support";

/** The sections that have something to show on this platform; an empty one is left out. */
export function settingsSections(o: { telegram: boolean; ai: boolean; links: boolean; stats: boolean }): SettingsSection[] {
  const all: [SettingsSection, boolean][] = [
    ["appearance", true],
    ["telegram", o.telegram],
    ["topics", true],
    ["data", true],
    ["privacy", o.ai || o.links || o.stats],
    ["support", true],
  ];
  return all.filter(([, shown]) => shown).map(([id]) => id);
}
