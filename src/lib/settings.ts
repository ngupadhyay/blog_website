import { cache } from "react";
import { defaultSettings, type Settings } from "../site";
import { pool } from "./auth";

export type SavedSettings = Settings & { version: number };

export const getSettings = cache(async (): Promise<SavedSettings> => {
  const { rows } = await pool.query<SavedSettings>(
    "SELECT name, tagline, byline, theme, about, version FROM settings",
  );
  return rows[0] ?? { ...defaultSettings, version: 0 };
});

/** Returns the new version, or null if the settings were changed elsewhere since `version`. */
export async function updateSettings(version: number, input: Settings) {
  const { rows } = await pool.query<{ version: number }>(
    `INSERT INTO settings (name, tagline, byline, theme, about) VALUES ($2, $3, $4, $5, $6)
     ON CONFLICT (id) DO UPDATE
       SET name = $2, tagline = $3, byline = $4, theme = $5, about = $6, version = settings.version + 1
       WHERE settings.version = $1
     RETURNING version`,
    [version, input.name, input.tagline, input.byline, input.theme, input.about],
  );
  return rows[0]?.version ?? null;
}
