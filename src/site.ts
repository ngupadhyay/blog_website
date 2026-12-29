export const site = {
  locale: "en-IN",
  timeZone: "Asia/Kolkata",
};

/** Used until the owner saves their own on the Settings page. */
export const defaultSettings = {
  name: "NU Stories",
  tagline: "",
  byline: "Stories brought to you by Neha Upadhyay",
  theme: "indigo" as Theme,
  about: "",
};

/** Each theme's colours are in globals.css. `band` is also used for the phone's browser bar. */
export const themes = {
  indigo: { label: "Indigo and marigold", band: "#26307f" },
  forest: { label: "Forest and gold", band: "#0d4a3a" },
  rose: { label: "Rose and cream", band: "#8a1c42" },
  midnight: { label: "Midnight and sky", band: "#1b1d2a" },
};

export type Theme = keyof typeof themes;
export type Settings = typeof defaultSettings;
