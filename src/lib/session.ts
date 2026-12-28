import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function isOwner() {
  return Boolean(await auth.api.getSession({ headers: await headers() }));
}

export async function requireOwner() {
  if (!(await isOwner())) redirect("/login");
}
