"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import ProductImage from "@/components/ProductImage";
import { useCart } from "@/context/CartContext";
import { PART_TYPES } from "@/lib/categories";
import { checkBuild, conflictsOf } from "@/lib/buildpc";
import { formatPrice } from "@/lib/format";
import { useProducts } from "@/lib/useProducts";

const LS_SAVED = "gz_builds";

/** Thêm 1 cấu hình vào danh sách đã lưu (tối đa 10). */
function addSaved(list, name, query, total) {
  return [{ name: name.slice(0, 60), query, total, at: Date.now() }, ...list].slice(0, 10);
}

export default function BuildPcPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Đang tải...</p>}>
      <BuildPc />
    </Suspense>
  );
}

/**
 * Build PC: chọn lần lượt CPU → Mainboard → RAM → VGA → SSD → Nguồn → Case → Tản nhiệt.
 * Cấu hình nằm trên địa chỉ trang (?cpu=...&ram=...) nên bấm "Chia sẻ" là gửi được cho bạn bè.
 */
function BuildPc() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { products, loading } = useProducts();
  const { addItem, openDrawer } = useCart();
  const [picking, setPicking] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [saved, setSaved] = useState([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSaved(JSON.parse(localStorage.getItem(LS_SAVED)) ?? []);
    } catch {
      setSaved([]);
    }
  }, []);

  const parts = useMemo(() => products.filter((p) => p.part?.type), [products]);
  const build = useMemo(() => {
    const out = {};
    for (const t of PART_TYPES) {
      const p = parts.find((x) => x.id === params.get(t.type) && x.part.type === t.type);
      if (p) out[t.type] = p;
    }
    return out;
  }, [parts, params]);

  const result = checkBuild(build);
  const total = Object.values(build).reduce((s, p) => s + p.price, 0);
  const chosenCount = Object.keys(build).length;

  function setPart(type, id) {
    const next = new URLSearchParams(params);
    if (id) next.set(type, id);
    else next.delete(type);
    router.replace(`${pathname}?${next}`, { scroll: false });
    setPicking(null);
  }

  function flash(text) {
    setNotice(text);
    setTimeout(() => setNotice(""), 3000);
  }

  function saveBuild() {
    if (!chosenCount) return;
    const name = prompt("Đặt tên cho cấu hình:", `Cấu hình ${formatPrice(total)}`);
    if (!name) return;
    const list = addSaved(saved, name, params.toString(), total);
    setSaved(list);
    localStorage.setItem(LS_SAVED, JSON.stringify(list));
    flash("Đã lưu cấu hình trên trình duyệt này.");
  }

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: "Cấu hình PC của tôi – GameZone", url });
      else {
        await navigator.clipboard.writeText(url);
        flash("Đã sao chép link cấu hình, gửi cho bạn bè thôi!");
      }
    } catch {
      /* người dùng hủy chia sẻ */
    }
  }

  function addAll() {
    Object.values(build).forEach((p) => p.stock > 0 && addItem(p, 1));
    openDrawer();
  }

  const options = picking
    ? parts
        .filter((p) => p.part.type === picking)
        .map((p) => ({ p, errors: conflictsOf(picking, p, build) }))
        .filter((o) => showAll || o.errors.length === 0)
        .sort((a, b) => a.errors.length - b.errors.length || a.p.price - b.p.price)
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={[{ label: "Build PC" }]} />
      <h1 className="mt-3 text-3xl font-extrabold">🧩 Tự build PC</h1>
      <p className="muted mt-1">Chọn linh kiện theo thứ tự, hệ thống tự kiểm tra tương thích và tính giá theo thời gian thực.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          {PART_TYPES.map((t, i) => {
            const p = build[t.type];
            const errs = p ? conflictsOf(t.type, p, build) : [];
            return (
              <div key={t.type} className={`card flex flex-wrap items-center gap-4 p-4 ${errs.length ? "border-brand" : ""}`}>
                <div className="flex w-40 items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-lg">{t.icon}</span>
                  <div>
                    <p className="text-sm font-bold">
                      {i + 1}. {t.name}
                    </p>
                    {!t.required && <p className="text-[11px] text-gray-400">Không bắt buộc</p>}
                  </div>
                </div>
                {p ? (
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-white">
                      <ProductImage product={p} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/products/${p.id}`} className="line-clamp-1 text-sm font-semibold hover:text-brand">{p.name}</Link>
                      <p className="text-sm font-bold text-price">{formatPrice(p.price)}</p>
                      {errs.map((e) => (
                        <p key={e} className="text-xs font-semibold text-brand-dark">⛔ {e}</p>
                      ))}
                    </div>
                    <button onClick={() => setPicking(t.type)} className="btn-outline px-3 py-1 text-xs">Đổi</button>
                    <button onClick={() => setPart(t.type, null)} aria-label={`Bỏ ${t.name}`} className="text-gray-400 hover:text-brand">✕</button>
                  </div>
                ) : (
                  <button onClick={() => setPicking(t.type)} className="btn-primary ml-auto text-sm" disabled={loading}>
                    + Chọn {t.name}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <aside className="card h-fit space-y-4 p-5 lg:sticky lg:top-40">
          <h2 className="text-lg font-extrabold">Tổng cấu hình</h2>
          <p className="text-3xl font-extrabold text-price">{formatPrice(total)}</p>
          <p className="muted text-sm">
            {chosenCount}/{PART_TYPES.length} linh kiện · Công suất ước tính ~{result.watt}W
          </p>
          {result.errors.length > 0 && (
            <div className="rounded-xl bg-brand-soft p-3 text-sm text-brand-dark">
              <p className="font-bold">⛔ Xung đột ({result.errors.length})</p>
              <ul className="mt-1 list-inside list-disc">{result.errors.map((e) => <li key={e}>{e}</li>)}</ul>
            </div>
          )}
          {result.warnings.length > 0 && (
            <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              <p className="font-bold">⚠️ Lưu ý</p>
              <ul className="mt-1 list-inside list-disc">{result.warnings.map((e) => <li key={e}>{e}</li>)}</ul>
            </div>
          )}
          {chosenCount > 0 && result.errors.length === 0 && result.missing.length === 0 && (
            <p className="rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-800">✅ Cấu hình tương thích, sẵn sàng lắp ráp!</p>
          )}
          {result.missing.length > 0 && <p className="muted text-xs">Còn thiếu: {result.missing.join(", ")}.</p>}
          <button onClick={addAll} disabled={!chosenCount || result.errors.length > 0} className="btn-primary w-full">
            🛒 Thêm cả bộ vào giỏ
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={saveBuild} disabled={!chosenCount} className="btn-outline text-sm">💾 Lưu</button>
            <button onClick={share} disabled={!chosenCount} className="btn-outline text-sm">🔗 Chia sẻ</button>
          </div>
          {notice && <p className="text-sm font-semibold text-green-700">{notice}</p>}
          {saved.length > 0 && (
            <div>
              <p className="label">Cấu hình đã lưu</p>
              <ul className="space-y-1 text-sm">
                {saved.map((s) => (
                  <li key={s.at} className="flex items-center justify-between gap-2">
                    <Link href={`/build-pc?${s.query}`} className="line-clamp-1 hover:text-brand">{s.name}</Link>
                    <button
                      onClick={() => {
                        const list = saved.filter((x) => x.at !== s.at);
                        setSaved(list);
                        localStorage.setItem(LS_SAVED, JSON.stringify(list));
                      }}
                      className="text-xs text-gray-400 hover:text-brand"
                      aria-label={`Xóa ${s.name}`}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Hộp chọn linh kiện */}
      {picking && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={() => setPicking(null)}>
          <div role="dialog" aria-modal="true" className="card max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-b-none sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <h2 className="text-lg font-bold">Chọn {PART_TYPES.find((t) => t.type === picking).name}</h2>
              <button onClick={() => setPicking(null)} aria-label="Đóng" className="text-xl text-gray-400 hover:text-brand">✕</button>
            </div>
            <label className="flex items-center gap-2 border-b border-gray-100 px-4 py-2 text-sm">
              <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} className="accent-brand" />
              Hiện cả linh kiện không tương thích với cấu hình hiện tại
            </label>
            <ul className="max-h-[60vh] divide-y divide-gray-100 overflow-y-auto">
              {options.length === 0 && <li className="muted p-4 text-sm">Không có linh kiện tương thích. Thử đổi linh kiện khác hoặc bật “Hiện cả linh kiện không tương thích”.</li>}
              {options.map(({ p, errors }) => (
                <li key={p.id} className="flex items-center gap-3 p-3">
                  <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-white">
                    <ProductImage product={p} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold">{p.name}</p>
                    <p className="muted line-clamp-1 text-xs">{(p.specs ?? []).slice(0, 3).map((s) => s.value).join(" · ")}</p>
                    {errors.map((e) => <p key={e} className="text-xs font-semibold text-brand-dark">⛔ {e}</p>)}
                    {p.stock <= 0 && <p className="text-xs font-semibold text-gray-500">Tạm hết hàng</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-price">{formatPrice(p.price)}</p>
                    <button onClick={() => setPart(picking, p.id)} className="btn-primary mt-1 px-3 py-1 text-xs">Chọn</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
