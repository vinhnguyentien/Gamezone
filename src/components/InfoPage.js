import Link from "next/link";
import Breadcrumb from "./Breadcrumb";
import { CONTACT } from "@/lib/contact";

/** Khung trang thông tin/dịch vụ: tiêu đề, giới thiệu, các mục (h, p, list, table), nút liên hệ. */
export default function InfoPage({ icon, title, intro, sections = [], children, cta = true }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumb items={[{ label: title }]} />
      <h1 className="mt-3 text-3xl font-extrabold">
        {icon} {title}
      </h1>
      {intro && <p className="muted mt-2 leading-relaxed">{intro}</p>}
      {children}
      {sections.map((s) => (
        <section key={s.h} className="card mt-6 p-6">
          <h2 className="text-xl font-bold">{s.h}</h2>
          {s.p?.map((t) => (
            <p key={t} className="mt-3 leading-relaxed">{t}</p>
          ))}
          {s.list && (
            <ul className="mt-3 list-inside list-disc space-y-1.5 leading-relaxed">
              {s.list.map((t) => <li key={t}>{t}</li>)}
            </ul>
          )}
          {s.table && (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b-2 border-gray-100 text-left">
                  <tr>{s.table.head.map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {s.table.rows.map((r) => (
                    <tr key={r[0]} className="border-b border-gray-100">{r.map((c, i) => <td key={i} className="py-2 pr-3">{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
      {cta && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-soft p-5">
          <p className="font-semibold">Cần tư vấn thêm? Gọi hotline <a href={`tel:${CONTACT.phone}`} className="text-brand">{CONTACT.phoneDisplay}</a> ({CONTACT.hours})</p>
          <Link href="/showroom" className="btn-primary">Tìm showroom gần bạn</Link>
        </div>
      )}
    </div>
  );
}
