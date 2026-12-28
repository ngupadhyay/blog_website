import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/session";

export default async function NewPostPage() {
  await requireOwner();
  redirect(`/admin/edit/${crypto.randomUUID()}`);
}
