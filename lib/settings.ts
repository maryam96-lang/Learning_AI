import fs from "fs";
import path from "path";

const SETTINGS_PATH = path.join(process.cwd(), "data", "settings.json");

export interface ModelOption {
  id: string;
  name: string;
}

export interface Settings {
  apiKey: string;
  githubToken: string;
  youtubeApiKey: string;
  model: string;
  level: "beginner" | "intermediate" | "advanced";
  systemPrompt: string;
  models: ModelOption[];
}

export function getSettings(): Settings {
  const raw = fs.readFileSync(SETTINGS_PATH, "utf-8");
  return JSON.parse(raw) as Settings;
}

export function saveSettings(partial: Partial<Settings>): Settings {
  const current = getSettings();
  const updated = { ...current, ...partial };
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(updated, null, 2));
  return updated;
}
