import Link from "next/link";
import { Byline } from "@/components/byline";
import { PostCard } from "@/components/post-card";
import { listPublished } from "@/lib/posts";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-static";

export default async function Home() {
  const [posts, { name, tagline, about }] = await Promise.all([listPublished(), getSettings()]);
  return (
    <>
      <header className="masthead">
        <div>
          <h1>{name}</h1>
          {tagline && <p>{tagline}</p>}
          {about && <Link href="/about">About</Link>}
        </div>
      </header>
      <main className="wide">
        {posts.length === 0 && <p className="cover book marigold empty-book">The first post is being written.</p>}
        <ul className="shelf">
          {posts.map((post, index) => (
            <PostCard key={post.id} post={post} featured={index === 0} />
          ))}
        </ul>
      </main>
      <Byline />
    </>
  );
}
