import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import { POSTS, formatPostDate } from "@/lib/posts";

export const metadata = {
  title: "Tin tức, Review & Hướng dẫn – GameZone",
  description: "Tin tức công nghệ, đánh giá máy chơi game, hướng dẫn build PC và mẹo sử dụng thiết bị.",
  alternates: { canonical: "/tin-tuc" },
};

export default function NewsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={[{ label: "Tin tức" }]} />
      <h1 className="mt-3 text-3xl font-extrabold">📰 Tin tức & Review</h1>
      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {POSTS.map((post) => (
          <Link key={post.slug} href={`/tin-tuc/${post.slug}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
            <div className={`${post.tile} flex h-40 items-center justify-center text-7xl`}>
              <span className="transition group-hover:scale-110">{post.cover}</span>
            </div>
            <div className="p-5">
              <p className="text-xs font-bold uppercase text-brand">{post.category} · {formatPostDate(post.date)}</p>
              <h2 className="mt-1 font-bold group-hover:text-brand">{post.title}</h2>
              <p className="muted mt-2 line-clamp-3 text-sm">{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
