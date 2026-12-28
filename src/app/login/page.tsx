import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Header } from "@/components/header";
import { isOwner } from "@/lib/session";
import { LoginForm } from "./form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage() {
  if (await isOwner()) redirect("/admin");
  return (
    <>
      <Header />
      <main className="narrow">
        <h1>Sign in to write</h1>
        <LoginForm />
      </main>
    </>
  );
}
