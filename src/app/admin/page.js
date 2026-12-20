"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import OrderCard from "@/components/OrderCard";
import ProductImage from "@/components/ProductImage";
import { useAuth } from "@/context/AuthContext";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { formatPrice, ORDER_STATUS } from "@/lib/format";
import {
  deleteProduct,
  getAllOrders,
  notifySale,
  saveProduct,
  seedProducts,
  syncSampleProducts,
  updateOrderStatus,
} from "@/lib/store";
import { useProducts } from "@/lib/useProducts";
import { sampleProducts } from "@/lib/sampleProducts";
import { LOW_STOCK } from "@/lib/shop";
import { describeSale, salePrice, saleStatus, VIP_MIN_ORDERS, VIP_MIN_SPENT } from "@/lib/sale";
import CustomersAdmin from "./CustomersAdmin";
import ReportsAdmin from "./ReportsAdmin";
import SupportAdmin from "./SupportAdmin";
import RepairsAdmin from "./RepairsAdmin";
import StaffAdmin from "./StaffAdmin";
import VerifyEmailNotice from "@/components/VerifyEmailNotice";
import { ROLE_LABEL, staffStatusError, tabsFor } from "@/lib/roles";

export default function AdminPage() {
  const { user, isAdmin, isTeam, isTeamEmail, role, roleLoading, teamName, loading } = useAuth();
  // Mở sẵn tab theo địa chỉ (/admin?tab=support – link trong email báo khách cần hỗ trợ)
  const [tab, setTab] = useState(() =>
    typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("tab")
  );

  if (loading || roleLoading) return <p className="p-10 text-center">Đang tải...</p>;
  if (isTeamEmail && !isTeam) {
    return (
      <div className="px-4 py-16">
        <VerifyEmailNotice reason="vào trang quản lý cửa hàng" />
      </div>
    );
  }
  if (!user || !isTeam) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="card p-8">
          <p className="text-5xl">🔒</p>
          <h1 className="mt-3 text-xl font-bold">Chỉ quản trị viên và nhân viên cửa hàng mới vào được trang này</h1>
          {user ? (
            <p className="muted mt-3 text-sm">
              Tài khoản {user.email} chưa được cấp quyền. Nếu bạn là nhân viên, hãy nhờ quản trị viên thêm email này vào tab “Nhân viên”.
            </p>
          ) : (
            <Link href="/login?next=/admin" className="btn-primary mt-5">
              Đăng nhập tài khoản cửa hàng
            </Link>
          )}
        </div>
      </div>
    );
  }

  // Chỉ hiện các tab vai trò này được dùng (máy chủ và Firestore rules cũng chặn nếu cố mở tab khác)
  const { tabs, defaultTab } = tabsFor(role);
  const current = tabs.some((t) => t.key === tab) ? tab : defaultTab;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">{isAdmin ? "Trang quản trị" : "Trang nhân viên"}</h1>
        <p className="rounded-full bg-gray-100 px-3 py-1 text-sm">
          {isAdmin ? "👑" : "🧑‍💼"} <b>{ROLE_LABEL[role]}</b>
          {!isAdmin && <> · tên hiển thị: <b>{teamName}</b></>}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)} className={current === key ? "btn-primary" : "btn-outline"}>
            {label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {current === "products" && <ProductsAdmin />}
        {current === "orders" && <OrdersAdmin />}
        {current === "reports" && <ReportsAdmin />}
        {current === "customers" && <CustomersAdmin />}
        {current === "support" && <SupportAdmin />}
        {current === "repairs" && <RepairsAdmin />}
        {current === "staff" && <StaffAdmin />}
      </div>
    </div>
  );
}

/* ===================== QUẢN LÝ SẢN PHẨM ===================== */

const EMPTY = {
  name: "",
  category: "pc-gaming",
  brand: "",
  price: "",
  oldPrice: "",
  stock: "",
  image: "",
  description: "",
  featured: false,
  specsText: "",
  saleOn: false,
  saleType: "percent",
  saleValue: "",
  saleStart: "",
  saleEnd: "",
  saleQuota: "",
  giftsText: "",
  bundlesText: "",
  imagesText: "",
  video: "",
  partText: "",
};

// "type=cpu; socket=AM5; tdp=120" <-> { type: "cpu", socket: "AM5", tdp: 120 } (thông số cho trang Build PC)
function partToText(part) {
  if (!part) return "";
  return Object.entries(part)
    .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join(",") : v}`)
    .join("; ");
}
function textToPart(text) {
  const part = {};
  for (const pair of text.split(";")) {
    const [k, ...rest] = pair.split("=");
    const key = k?.trim();
    const value = rest.join("=").trim();
    if (!key || !value) continue;
    if (["forms", "sockets"].includes(key)) part[key] = value.split(",").map((x) => x.trim()).filter(Boolean);
    else part[key] = /^\d+$/.test(value) ? Number(value) : value;
  }
  return part.type ? part : null;
}
const lines = (text) => text.split("\n").map((x) => x.trim()).filter(Boolean);

// Chuyển mốc thời gian (ms) <-> giá trị ô datetime-local theo giờ máy
const toLocalInput = (ms) => (ms ? new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
const fromLocalInput = (str) => (str ? new Date(str).getTime() : 0);

function saleFromForm(f) {
  if (!f.saleOn) return null;
  return {
    type: f.saleType,
    value: Number(f.saleValue) || 0,
    start: fromLocalInput(f.saleStart),
    end: fromLocalInput(f.saleEnd),
    ...(Number(f.saleQuota) > 0 ? { quota: Math.floor(Number(f.saleQuota)) } : {}),
  };
}

function toForm(p) {
  return {
    ...EMPTY,
    ...p,
    originalImage: p.image ?? "",
    specsText: (p.specs ?? []).map((s) => `${s.label}: ${s.value}`).join("\n"),
    saleOn: saleStatus(p.sale) === "active" || saleStatus(p.sale) === "upcoming",
    saleType: p.sale?.type ?? "percent",
    saleValue: p.sale?.value ?? "",
    saleStart: toLocalInput(p.sale?.start),
    saleEnd: toLocalInput(p.sale?.end),
    saleQuota: p.sale?.quota ?? "",
    giftsText: (p.gifts ?? []).join("\n"),
    bundlesText: (p.bundles ?? []).map((b) => `${b.id}: ${b.discount}`).join("\n"),
    imagesText: (p.images ?? []).join("\n"),
    video: p.video ?? "",
    partText: partToText(p.part),
  };
}

function fromForm(f) {
  const specs = f.specsText
    .split("\n")
    .map((line) => line.split(":"))
    .filter((parts) => parts.length >= 2 && parts[0].trim())
    .map(([label, ...rest]) => ({ label: label.trim(), value: rest.join(":").trim() }));
  return {
    ...(f.id ? { id: f.id } : {}),
    name: f.name.trim(),
    category: f.category,
    brand: f.brand.trim(),
    price: Number(f.price) || 0,
    oldPrice: Number(f.oldPrice) || 0,
    stock: Number(f.stock) || 0,
    image: f.image.trim(),
    description: f.description.trim(),
    featured: Boolean(f.featured),
    // Đổi ảnh thì bỏ thông tin nguồn của ảnh cũ
    imageCredit: f.image.trim() === (f.originalImage ?? "") ? f.imageCredit ?? null : null,
    specs,
    sale: saleFromForm(f),
    gifts: lines(f.giftsText).slice(0, 6),
    bundles: lines(f.bundlesText)
      .map((l) => l.split(":"))
      .map(([id, discount]) => ({ id: id.trim(), discount: Number(String(discount ?? "").replace(/\D/g, "")) || 0 }))
      .filter((b) => b.id && b.discount > 0)
      .slice(0, 4),
    images: lines(f.imagesText).filter((u) => /^(https:\/\/|\/)/.test(u)).slice(0, 8),
    video: /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//.test(f.video.trim()) ? f.video.trim() : "",
    part: textToPart(f.partText),
  };
}

function ProductsAdmin() {
  // raw: hiện giá bán gốc (chưa trừ khuyến mãi) để quản trị viên sửa
  const { products, loading, error, reload } = useProducts({ raw: true });
  const [form, setForm] = useState(null); // null = đóng form
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [sort, setSort] = useState("default");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");

  // Lọc + sắp xếp danh sách sản phẩm trong bảng quản trị
  const shown = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (catFilter === "all" || p.category === catFilter) &&
        (!term || `${p.name} ${p.brand} ${p.id}`.toLowerCase().includes(term))
    );
    const byName = (a, b) => a.name.localeCompare(b.name, "vi");
    const sorters = {
      "name-asc": byName,
      "name-desc": (a, b) => byName(b, a),
      "stock-asc": (a, b) => (a.stock ?? 0) - (b.stock ?? 0) || byName(a, b),
      "stock-desc": (a, b) => (b.stock ?? 0) - (a.stock ?? 0) || byName(a, b),
    };
    return sorters[sort] ? [...list].sort(sorters[sort]) : list;
  }, [products, sort, search, catFilter]);

  // Bấm tiêu đề cột: lần 1 tăng dần, lần 2 giảm dần
  const toggleSort = (field) => setSort((s) => (s === `${field}-asc` ? `${field}-desc` : `${field}-asc`));
  const arrow = (field) => (sort === `${field}-asc` ? " ▲" : sort === `${field}-desc` ? " ▼" : "");

  // Mở sẵn form sửa khi đến từ trang sản phẩm (/admin?edit=<mã>)
  useEffect(() => {
    const editId = new URLSearchParams(window.location.search).get("edit");
    const p = editId && products.find((x) => x.id === editId);
    if (!p) return;
    window.history.replaceState(null, "", "/admin");
    setForm(toForm(p)); // eslint-disable-line react-hooks/set-state-in-effect
  }, [products]);

  async function onSave(e) {
    e.preventDefault();
    const data = fromForm(form);
    if (data.sale) {
      const { value, start, end, type } = data.sale;
      const err =
        value <= 0
          ? "Mức giảm phải lớn hơn 0."
          : type === "percent" && value > 90
            ? "Giảm tối đa 90%."
            : type === "amount" && value >= data.price
              ? "Số tiền giảm phải nhỏ hơn giá bán."
              : !start || !end
                ? "Vui lòng chọn thời gian bắt đầu và kết thúc."
                : end <= start
                  ? "Thời gian kết thúc phải sau thời gian bắt đầu."
                  : end <= Date.now()
                    ? "Đợt giảm giá đã kết thúc trước hiện tại."
                    : "";
      if (err) {
        setMessage("Lỗi: " + err);
        return;
      }
    }
    setBusy(true);
    try {
      const id = await saveProduct(data);
      let text = form.id ? "Đã cập nhật sản phẩm." : "Đã thêm sản phẩm mới.";
      const st = saleStatus(data.sale);
      if (st === "active" || st === "upcoming") {
        try {
          const r = await notifySale(id);
          if (r.sent > 0) text += ` Đã gửi thông báo giảm giá cho ${r.sent} khách hàng thân thiết.`;
          else if (!r.reason) text += " Chưa có khách hàng thân thiết nào để thông báo.";
        } catch (err) {
          text += " (Không gửi được thông báo giảm giá: " + err.message + ")";
        }
      }
      setMessage(text);
      setForm(null);
      reload();
    } catch (err) {
      setMessage("Lỗi: " + err.message);
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(p) {
    if (!confirm(`Xóa sản phẩm "${p.name}"?`)) return;
    try {
      await deleteProduct(p.id);
      setMessage("Đã xóa sản phẩm.");
      reload();
    } catch (err) {
      setMessage("Lỗi: " + err.message);
    }
  }

  async function onSync() {
    try {
      const r = await syncSampleProducts();
      setMessage(`Đã thêm ${r.added} sản phẩm mới, bổ sung thông tin cho ${r.updated} sản phẩm (giá, tồn kho giữ nguyên).`);
      reload();
    } catch (err) {
      setMessage("Lỗi: " + err.message);
    }
  }

  async function onSeed() {
    if (!confirm(`Nạp ${sampleProducts.length} sản phẩm mẫu? Sản phẩm mẫu đã có sẽ bị ghi đè (giá, tồn kho, ảnh trở về mặc định).`)) return;
    try {
      await seedProducts();
      setMessage("Đã nạp dữ liệu mẫu.");
      reload();
    } catch (err) {
      setMessage("Lỗi: " + err.message);
    }
  }

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setForm({ ...EMPTY })} className="btn-primary">
          + Thêm sản phẩm
        </button>
        <button onClick={onSync} className="btn-outline" title="Thêm sản phẩm mẫu còn thiếu, không ghi đè giá/tồn kho">
          ➕ Nạp sản phẩm mới
        </button>
        <button onClick={onSeed} className="btn-outline">
          Nạp lại toàn bộ dữ liệu mẫu
        </button>
        {message && <p className="text-sm font-semibold">{message}</p>}
      </div>

      {!loading && products.some((p) => p.stock <= LOW_STOCK) && (
        <p className="rounded-xl bg-yellow-100 p-3 text-sm font-semibold text-yellow-800">
          ⚠️ {products.filter((p) => p.stock <= LOW_STOCK).length} sản phẩm sắp hết hàng (còn {LOW_STOCK} cái trở xuống):{" "}
          {products
            .filter((p) => p.stock <= LOW_STOCK)
            .map((p) => `${p.name} (${p.stock})`)
            .join(", ")}
        </p>
      )}

      {error && <p className="card p-4 text-brand-dark">Lỗi: {error}</p>}

      {form && (
        <form onSubmit={onSave} className="card grid gap-4 p-6 md:grid-cols-2">
          <h2 className="text-xl font-bold md:col-span-2">
            {form.id ? "Sửa sản phẩm" : "Thêm sản phẩm"}
          </h2>
          <Field label="Tên sản phẩm" className="md:col-span-2">
            <input required value={form.name} onChange={set("name")} className="input" />
          </Field>
          <Field label="Danh mục">
            <select value={form.category} onChange={set("category")} className="input">
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Thương hiệu">
            <input required value={form.brand} onChange={set("brand")} className="input" />
          </Field>
          <Field label="Giá bán (VNĐ)">
            <input required type="number" min="0" value={form.price} onChange={set("price")} className="input" />
          </Field>
          <Field label="Giá gốc (để trống nếu không giảm)">
            <input type="number" min="0" value={form.oldPrice} onChange={set("oldPrice")} className="input" />
          </Field>
          <SaleFields form={form} set={set} />
          <Field label="Số lượng tồn kho">
            <input required type="number" min="0" value={form.stock} onChange={set("stock")} className="input" />
          </Field>
          <Field label="Link ảnh (không bắt buộc)">
            <input value={form.image} onChange={set("image")} placeholder="https://..." className="input" />
          </Field>
          <Field label="Mô tả" className="md:col-span-2">
            <textarea rows={3} value={form.description} onChange={set("description")} className="input" />
          </Field>
          <Field label="Thông số (mỗi dòng: Tên: Giá trị)" className="md:col-span-2">
            <textarea
              rows={4}
              value={form.specsText}
              onChange={set("specsText")}
              placeholder={"CPU: Intel Core i5\nRAM: 16GB"}
              className="input font-mono"
            />
          </Field>
          <Field label="Quà tặng kèm (mỗi dòng 1 món)">
            <textarea rows={3} value={form.giftsText} onChange={set("giftsText")} placeholder={"Balo gaming\nChuột không dây"} className="input" />
          </Field>
          <Field label="Mua kèm giá ưu đãi (mỗi dòng: mã sản phẩm: số tiền giảm)">
            <textarea rows={3} value={form.bundlesText} onChange={set("bundlesText")} placeholder={"dualsense: 250000"} className="input font-mono" />
          </Field>
          <Field label="Ảnh phụ cho thư viện ảnh (mỗi dòng 1 link)">
            <textarea rows={2} value={form.imagesText} onChange={set("imagesText")} placeholder="https://..." className="input" />
          </Field>
          <Field label="Video YouTube (không bắt buộc)">
            <input value={form.video} onChange={set("video")} placeholder="https://www.youtube.com/watch?v=..." className="input" />
          </Field>
          <Field label="Thông số cho Build PC (chỉ với linh kiện)" className="md:col-span-2">
            <input value={form.partText} onChange={set("partText")} placeholder="type=cpu; socket=AM5; tdp=120" className="input font-mono" />
          </Field>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={form.featured} onChange={set("featured")} className="accent-brand" />
            Hiển thị ở mục “Sản phẩm nổi bật”
          </label>
          <div className="flex gap-3 md:col-span-2">
            <button disabled={busy} className="btn-primary">
              {busy ? "Đang lưu..." : "Lưu"}
            </button>
            <button type="button" onClick={() => setForm(null)} className="btn-outline">
              Hủy
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên, hãng, mã sản phẩm..."
          className="input max-w-xs"
        />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="input w-auto">
          <option value="all">Tất cả danh mục</option>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input w-auto" aria-label="Sắp xếp">
          <option value="default">Sắp xếp: mặc định</option>
          <option value="name-asc">Tên A → Z</option>
          <option value="name-desc">Tên Z → A</option>
          <option value="stock-asc">Tồn kho: ít → nhiều</option>
          <option value="stock-desc">Tồn kho: nhiều → ít</option>
        </select>
        <span className="muted text-sm">{shown.length} / {products.length} sản phẩm</span>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b-2 border-gray-100 text-left">
            <tr>
              <th className="p-3">
                <button onClick={() => toggleSort("name")} className="font-bold hover:text-brand">Sản phẩm{arrow("name")}</button>
              </th>
              <th className="p-3">Danh mục</th>
              <th className="p-3 text-right">Giá</th>
              <th className="p-3 text-right">
                <button onClick={() => toggleSort("stock")} className="font-bold hover:text-brand">Tồn kho{arrow("stock")}</button>
              </th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="p-6 text-center">Đang tải...</td>
              </tr>
            ) : shown.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center">
                  {products.length === 0 ? "Chưa có sản phẩm. Bấm “Nạp dữ liệu mẫu” để thêm nhanh." : "Không có sản phẩm phù hợp bộ lọc."}
                </td>
              </tr>
            ) : (
              shown.map((p) => (
                <tr key={p.id} className="border-b-2 border-gray-100 last:border-0">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-14 shrink-0 overflow-hidden rounded-md border border-gray-100 bg-white">
                        <ProductImage product={p} className="[&>span]:text-xl [&>span:last-child]:hidden" />
                      </div>
                      <button onClick={() => setForm(toForm(p))} className="text-left font-semibold hover:text-brand" title="Sửa giá, khuyến mãi, tồn kho...">
                        {p.name}
                      </button>
                      <Link href={`/products/${p.id}`} className="text-xs text-gray-400 hover:text-brand" title="Xem trang sản phẩm">
                        ↗
                      </Link>
                    </div>
                  </td>
                  <td className="p-3">{getCategory(p.category).name}</td>
                  <td className="p-3 text-right font-semibold">
                    {saleStatus(p.sale) === "active" ? (
                      <>
                        <span className="text-price">{formatPrice(salePrice(p.price, p.sale))}</span>
                        <span className="block text-xs font-normal text-gray-400 line-through">{formatPrice(p.price)}</span>
                        <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[11px] text-brand">🔥 {describeSale(p.sale)}</span>
                      </>
                    ) : (
                      <>
                        {formatPrice(p.price)}
                        {saleStatus(p.sale) === "upcoming" && (
                          <span className="block text-[11px] font-normal text-amber-600">⏰ sắp {describeSale(p.sale)}</span>
                        )}
                      </>
                    )}
                  </td>
                  <td className={`p-3 text-right ${p.stock <= LOW_STOCK ? "font-bold text-brand-dark" : ""}`}>
                    {p.stock}
                    {p.stock <= LOW_STOCK && (
                      <span className="ml-1 rounded bg-yellow-100 px-1.5 py-0.5 text-xs text-yellow-800">
                        {p.stock <= 0 ? "Hết" : "Sắp hết"}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap p-3 text-right">
                    <button onClick={() => setForm(toForm(p))} className="mr-3 font-semibold text-brand hover:underline">
                      Sửa
                    </button>
                    <button onClick={() => onDelete(p)} className="font-semibold text-ink hover:underline">
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Ô chỉnh giảm giá theo thời gian trong form sản phẩm */
function SaleFields({ form, set }) {
  const preview = form.saleOn
    ? salePrice(Number(form.price) || 0, { type: form.saleType, value: Number(form.saleValue) || 0, start: 0, end: 1 })
    : null;
  return (
    <div className="space-y-3 rounded-xl border-2 border-dashed border-brand/40 bg-brand-soft/40 p-4 md:col-span-2">
      <label className="flex items-center gap-2 font-semibold">
        <input type="checkbox" checked={form.saleOn} onChange={set("saleOn")} className="accent-brand" />
        🔥 Giảm giá trong một khoảng thời gian
      </label>
      {form.saleOn && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            <Field label="Kiểu giảm">
              <select value={form.saleType} onChange={set("saleType")} className="input">
                <option value="percent">Theo %</option>
                <option value="amount">Số tiền (VNĐ)</option>
              </select>
            </Field>
            <Field label={form.saleType === "percent" ? "Giảm bao nhiêu %" : "Giảm bao nhiêu đồng"}>
              <input
                type="number"
                min="1"
                max={form.saleType === "percent" ? 90 : undefined}
                value={form.saleValue}
                onChange={set("saleValue")}
                className="input"
              />
            </Field>
            <Field label="Bắt đầu">
              <input type="datetime-local" value={form.saleStart} onChange={set("saleStart")} className="input" />
            </Field>
            <Field label="Kết thúc">
              <input type="datetime-local" value={form.saleEnd} onChange={set("saleEnd")} className="input" />
            </Field>
          </div>
          <Field label="Flash sale: giới hạn số suất (để trống = không giới hạn)">
            <input type="number" min="1" value={form.saleQuota} onChange={set("saleQuota")} className="input max-w-48" />
          </Field>
          <p className="text-sm">
            Giá trong thời gian giảm: <b className="text-price">{formatPrice(preview)}</b>{" "}
            <span className="text-gray-400 line-through">{formatPrice(form.price)}</span>
          </p>
          <p className="muted text-xs">
            Khi lưu, khách hàng thân thiết (từ {VIP_MIN_ORDERS} đơn trở lên hoặc tổng chi tiêu trên{" "}
            {formatPrice(VIP_MIN_SPENT)}) sẽ tự động nhận thông báo trên web và qua email. Hết thời gian, giá tự trở lại bình thường.
          </p>
        </>
      )}
    </div>
  );
}

function Field({ label, className = "", children }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

/* ===================== QUẢN LÝ ĐƠN HÀNG ===================== */

function OrdersAdmin() {
  const { isAdmin, role, teamName } = useAuth();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    getAllOrders().then(setOrders).catch((e) => setError(e.message));
  }, []);

  // Nhân viên không chọn được trạng thái ngoài quyền (máy chủ cũng kiểm tra lại)
  const blocked = (o, status) => (isAdmin || status === o.status ? "" : staffStatusError(o, status));

  async function changeStatus(id, status) {
    if (status === "cancelled" && !confirm("Hủy đơn này? Tồn kho sẽ được hoàn lại và không thể mở lại đơn.")) return;
    setError("");
    try {
      const actor = { by: teamName, role };
      await updateOrderStatus(id, status, actor);
      const entry = { status, ...actor, at: timestamp() };
      setOrders((list) => list.map((o) => (o.id === id ? { ...o, status, statusLog: [...(o.statusLog ?? []), entry] } : o)));
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !orders) return <p className="card p-4 text-brand-dark">Lỗi: {error}</p>;
  if (!orders) return <p>Đang tải...</p>;

  const shown = filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const revenue = orders
    .filter((o) => o.status === "done")
    .reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Tổng số đơn" value={orders.length} />
        <Stat label="Đơn chờ xác nhận" value={orders.filter((o) => o.status === "pending").length} />
        <Stat label="Doanh thu (đơn hoàn thành)" value={formatPrice(revenue)} />
      </div>

      {error && <p className="rounded-xl bg-red-100 p-3 text-sm font-semibold text-red-800">Lỗi: {error}</p>}

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilter("all")} className={filter === "all" ? "btn-primary" : "btn-outline"}>
          Tất cả
        </button>
        {Object.entries(ORDER_STATUS).map(([key, s]) => (
          <button key={key} onClick={() => setFilter(key)} className={filter === key ? "btn-primary" : "btn-outline"}>
            {s.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="card p-6 text-center">Không có đơn hàng.</p>
      ) : (
        shown.map((o) => {
          const last = o.statusLog?.at(-1);
          return (
            <OrderCard key={o.id} order={o}>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t-2 border-gray-100 pt-3 text-sm">
                <span className="font-semibold">Khách: {o.email}</span>
                {last && (
                  <span className="muted text-xs">
                    · {ORDER_STATUS[last.status]?.label ?? last.status} bởi <b>{last.by}</b>
                    {last.role && last.role !== "customer" && last.role !== "system" && ` (${ROLE_LABEL[last.role] ?? last.role})`} lúc{" "}
                    {new Date(last.at).toLocaleString("vi-VN")}
                  </span>
                )}
                <select
                  value={o.status}
                  disabled={o.status === "cancelled"}
                  onChange={(e) => changeStatus(o.id, e.target.value)}
                  className="input ml-auto w-auto"
                >
                  {Object.entries(ORDER_STATUS).map(([key, s]) => (
                    <option key={key} value={key} disabled={Boolean(blocked(o, key))} title={blocked(o, key)}>
                      {s.label}
                      {blocked(o, key) ? " (chỉ quản trị viên)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </OrderCard>
          );
        })
      )}
    </div>
  );
}

// Thời điểm hiện tại (dùng trong xử lý sự kiện, không gọi khi vẽ giao diện)
const timestamp = () => Date.now();

function Stat({ label, value }) {
  return (
    <div className="card p-5">
      <p className="muted text-sm">{label}</p>
      <p className="mt-1 text-2xl font-extrabold">{value}</p>
    </div>
  );
}
