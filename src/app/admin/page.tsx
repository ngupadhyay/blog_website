import Link from "next/link";
import { PostDate } from "@/components/date";
import { Header } from "@/components/header";
import { listAll } from "@/lib/posts";
import { requireOwner } from "@/lib/session";
import { SignOut } from "./sign-out";

export default async function AdminPage() {
  await requireOwner();
  const posts = await listAll();
  return (
    <>
      <Header>
        <Link href="/admin/settings">Settings</Link>
        <SignOut />
      </Header>
      <main>
        <div className="title-row">
          <h1>Your posts</h1>
          <Link href="/admin/new" prefetch={false} className="button primary">
            New post
          </Link>
        </div>
        {posts.length === 0 && <p className="empty">Nothing here yet. Start with a new post.</p>}
        <ul className="admin-list">
          {posts.map((post) => (
            <li key={post.id}>
              <Link href={`/admin/edit/${post.id}`}>{post.title}</Link>
              <span>
                <span className={post.published_at ? "status live" : "status"}>
                  {post.published_at ? "Published" : "Draft"}
                </span>{" "}
                edited <PostDate date={post.updated_at} />
              </span>
            </li>
          ))}
        </ul>
        {posts.length > 0 && (
          <p>
            <a href="/admin/export" download>
              Download a backup of all posts
            </a>
          </p>
        )}
      </main>
    </>
  );
}
