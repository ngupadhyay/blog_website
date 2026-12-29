import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { requireOwner } from "@/lib/session";
import { SettingsForm } from "./form";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };

export default async function SettingsPage() {
  await requireOwner();
  return <SettingsForm settings={await getSettings()} />;
}
