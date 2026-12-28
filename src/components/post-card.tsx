import Link from "next/link";
import { PostDate } from "@/components/date";
import { coverColor, coverImage } from "@/lib/cover";
import type { Post } from "@/lib/posts";
import { excerpt } from "@/lib/text";

export function PostCard({ post, featured }: { post: Post; featured: boolean }) {
  const image = coverImage(post.body);
  const summary = excerpt(post.body, featured ? 260 : 120);
  const title = (
    <h2>
      <Link href={`/posts/${encodeURIComponent(post.slug)}`}>{post.title}</Link>
    </h2>
  );
  return (
    <li className={featured ? "card featured" : "card"}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="cover" src={image} alt="" loading={featured ? "eager" : "lazy"} />
      ) : (
        <div className={`cover book ${coverColor(post.id)}`}>{title}</div>
      )}
      <div className="card-text">
        {image && title}
        {summary && <p>{summary}</p>}
        <PostDate date={post.published_at!} />
      </div>
    </li>
  );
}
