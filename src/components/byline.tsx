import { getSettings } from "@/lib/settings";

export async function Byline() {
  const { byline } = await getSettings();
  return byline && <footer className="byline">{byline}</footer>;
}
