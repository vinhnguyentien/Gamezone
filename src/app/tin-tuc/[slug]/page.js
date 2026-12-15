import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumb, { jsonLdString } from "@/components/Breadcrumb";
import RelatedProducts from "./RelatedProducts";
import { POSTS, formatPostDate, getPost } from "@/lib/posts";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Tin tức – GameZone" };
  return {
    title: `${post.title} – GameZone`,
    description: post.excerpt,
    alternates: { canonical: `/tin-tuc/${post.slug}` },
    openGraph: { title: post.title, description: post.excerpt, type: "article" },
  };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: `${SITE_URL}/tin-tuc/${post.slug}`,
  };
  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <Breadcrumb items={[{ label: "Tin tức", href: "/tin-tuc" }, { label: post.title }]} />
      <div className={`${post.tile} mt-4 flex h-48 items-center justify-center rounded-2xl text-8xl`}>{post.cover}</div>
      <p className="mt-6 text-xs font-bold uppercase text-brand">{post.category} · {formatPostDate(post.date)}</p>
      <h1 className="mt-1 text-3xl font-extrabold">{post.title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-gray-600">{post.excerpt}</p>
      <div className="mt-6 space-y-5 leading-relaxed">
        {post.body.map((b, i) => (
          <section key={i}>
            {b.h && <h2 className="mb-2 text-xl font-bold">{b.h}</h2>}
            {[b.p].flat().filter(Boolean).map((t) => <p key={t} className="mb-3">{t}</p>)}
            {b.list && <ul className="list-inside list-disc space-y-1">{b.list.map((t) => <li key={t}>{t}</li>)}</ul>}
          </section>
        ))}
      </div>
      <RelatedProducts ids={post.products} />
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/tin-tuc" className="btn-outline">← Tất cả bài viết</Link>
        <Link href="/build-pc" className="btn-primary">🧩 Thử Build PC</Link>
      </div>
    </article>
  );
}
