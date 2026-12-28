import { Footer } from "@/components/footer";
import { PostCard } from "@/components/post-card";
import { listPublished } from "@/lib/posts";
import { site } from "@/site";

export const dynamic = "force-static";

export default async function Home() {
  const posts = await listPublished();
  return (
    <>
      <header className="masthead">
        <div>
          <h1>{site.name}</h1>
          <p>{site.description}</p>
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
      <Footer />
    </>
  );
}
