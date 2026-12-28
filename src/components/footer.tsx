import { getSettings } from "@/lib/settings";

export async function Footer() {
  const { footer, tagline } = await getSettings();
  return <footer className="site-footer">{footer || tagline}</footer>;
}
