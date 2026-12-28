import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PostDate } from "@/components/date";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Markdown } from "@/components/markdown";
import { coverColor } from "@/lib/cover";
import { getPublished } from "@/lib/posts";
import { excerpt } from "@/lib/text";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-static";

export function generateStaticParams() {
  return [];
}

const loadPost = cache(async (params: Props["params"]) => {
  const { slug } = await params;
  return getPublished(decodeURIComponent(slug));
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await loadPost(params);
  if (!post) return {};
  const description = excerpt(post.body);
  return { title: post.title, description, openGraph: { type: "article", title: post.title, description } };
}

export default async function PostPage({ params }: Props) {
  const post = await loadPost(params);
  if (!post) notFound();
  return (
    <>
      <Header />
      <main className="post">
        <article>
          <div className={`post-title ${coverColor(post.id)}`}>
            <h1>{post.title}</h1>
            <PostDate date={post.published_at!} />
          </div>
          <Markdown>{post.body}</Markdown>
        </article>
      </main>
      <Footer />
    </>
  );
}
