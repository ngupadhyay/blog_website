import Link from "next/link";
import { PostDate } from "@/components/date";
import { Header } from "@/components/header";
import { listPublished } from "@/lib/posts";
import { excerpt } from "@/lib/text";
import { site } from "@/site";

export const dynamic = "force-static";

export default async function Home() {
  const posts = await listPublished();
  return (
    <>
      <Header />
      <main>
        <p className="intro">{site.description}</p>
        {posts.length === 0 && <p className="empty">No posts yet. The first one is on its way.</p>}
        <ul className="post-list">
          {posts.map((post) => (
            <li key={post.id}>
              <PostDate date={post.published_at!} />
              <div>
                <h2>
                  <Link href={`/posts/${encodeURIComponent(post.slug)}`}>{post.title}</Link>
                </h2>
                <p>{excerpt(post.body)}</p>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
