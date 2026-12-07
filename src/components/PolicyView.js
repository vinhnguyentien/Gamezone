import Link from "next/link";
import { POLICIES } from "@/lib/policies";
import { CONTACT } from "@/lib/contact";

/** Khung trang chính sách: menu bên trái, nội dung bên phải. */
export default function PolicyView({ policy }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="muted text-sm">
        <Link href="/" className="hover:text-brand">Trang chủ</Link> /{" "}
        <Link href="/chinh-sach" className="hover:text-brand">Chính sách</Link>
        {policy && <> / <span className="text-ink">{policy.title}</span></>}
      </nav>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="card h-fit p-3">
          <p className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-400">Chính sách</p>
          {POLICIES.map((p) => (
            <Link
              key={p.slug}
              href={`/chinh-sach/${p.slug}`}
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${
                policy?.slug === p.slug ? "bg-brand-soft font-semibold text-brand" : "text-gray-700 hover:bg-gray-50 hover:text-brand"
              }`}
            >
              <span>{p.icon}</span>
              {p.title}
            </Link>
          ))}
          <div className="mt-3 rounded-xl bg-gray-50 p-3 text-xs leading-relaxed text-gray-600">
            Cần hỗ trợ? Gọi <a href={`tel:${CONTACT.phone}`} className="font-semibold text-brand">{CONTACT.phoneDisplay}</a>
            <br />hoặc email <a href={`mailto:${CONTACT.email}`} className="font-semibold text-brand">{CONTACT.email}</a>
          </div>
        </aside>

        {policy ? (
          <article className="card p-6 sm:p-8">
            <h1 className="text-2xl font-black uppercase tracking-tight sm:text-3xl">
              {policy.icon} {policy.title}
            </h1>
            <span className="mt-3 block h-1 w-14 rounded-full bg-brand" />
            <div className="mt-6 space-y-7">
              {policy.sections.map((s) => (
                <section key={s.h}>
                  <h2 className="text-lg font-bold">{s.h}</h2>
                  {s.p?.map((t) => (
                    <p key={t} className="mt-2 leading-relaxed text-gray-700">{t}</p>
                  ))}
                  {s.list && (
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-relaxed text-gray-700 marker:text-brand">
                      {s.list.map((t) => <li key={t}>{t}</li>)}
                    </ul>
                  )}
                  {s.table && (
                    <div className="mt-3 overflow-x-auto rounded-xl border border-gray-100">
                      <table className="w-full min-w-[480px] text-sm">
                        <thead className="bg-gray-50 text-left">
                          <tr>{s.table.head.map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr>
                        </thead>
                        <tbody>
                          {s.table.rows.map((r) => (
                            <tr key={r.join()} className="border-t border-gray-100">
                              {r.map((c, i) => <td key={i} className="px-4 py-2.5 text-gray-700">{c}</td>)}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              ))}
            </div>
            <p className="mt-8 rounded-xl bg-brand-soft p-4 text-sm text-gray-700">
              ⚠️ Website là đồ án thực tập, chính sách trên được xây dựng để minh họa quy trình của một cửa hàng thật.
            </p>
          </article>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {POLICIES.map((p) => (
              <Link key={p.slug} href={`/chinh-sach/${p.slug}`} className="card p-6 transition hover:-translate-y-1 hover:shadow-lg">
                <p className="text-3xl">{p.icon}</p>
                <h2 className="mt-3 text-lg font-bold">{p.title}</h2>
                <p className="muted mt-1 text-sm">{p.summary}</p>
                <p className="mt-3 text-sm font-semibold text-brand">Xem chi tiết →</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
