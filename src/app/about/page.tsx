import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Byline } from "@/components/byline";
import { Header } from "@/components/header";
import { Markdown } from "@/components/markdown";
import { getSettings } from "@/lib/settings";
import { excerpt } from "@/lib/text";

export const dynamic = "force-static";

export async function generateMetadata(): Promise<Metadata> {
  const { about } = await getSettings();
  return { title: "About", description: excerpt(about) || undefined };
}

export default async function AboutPage() {
  const { about } = await getSettings();
  if (!about) notFound();
  return (
    <>
      <Header />
      <main className="post">
        <div className="post-title band">
          <h1>About</h1>
        </div>
        <Markdown>{about}</Markdown>
      </main>
      <Byline />
    </>
  );
}
