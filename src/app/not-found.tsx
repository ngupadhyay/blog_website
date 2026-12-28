import Link from "next/link";
import { Header } from "@/components/header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main>
        <h1>Page not found</h1>
        <p>
          This link may be old, or the post was unpublished. <Link href="/">See all posts</Link>
        </p>
      </main>
    </>
  );
}
