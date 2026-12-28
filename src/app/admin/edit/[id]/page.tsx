import { notFound } from "next/navigation";
import { Editor } from "@/components/editor";
import { getPost } from "@/lib/posts";
import { requireOwner } from "@/lib/session";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireOwner();
  const { id } = await params;
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) notFound();
  const post = await getPost(id);
  return (
    <Editor
      key={id}
      id={id}
      post={
        post && {
          version: post.version,
          slug: post.slug,
          title: post.title,
          body: post.body,
          published: post.published_at !== null,
        }
      }
    />
  );
}
