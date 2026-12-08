"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Avatar from "@/components/Avatar";
import VerifyEmailNotice from "@/components/VerifyEmailNotice";
import { isFirebaseEnabled } from "@/lib/firebase";
import { formatPrice, ORDER_STATUS, PAYMENT_STATUS } from "@/lib/format";
import { maskAddress, maskEmail, maskPhone, resizeAvatar, USERNAME_HINT, USERNAME_RE } from "@/lib/profile";
import { PHONE_RE } from "@/lib/shop";
import {
  deleteNotification,
  getNotifications,
  getOrdersByUser,
  getProfile,
  markNotificationsRead,
  saveProfile,
} from "@/lib/store";

const TABS = [
  { id: "ho-so", icon: "👤", label: "Hồ sơ công khai", desc: "Tên người dùng và ảnh đại diện – thứ duy nhất người khác nhìn thấy" },
  { id: "thong-bao", icon: "🔔", label: "Thông báo", desc: "Tin cảm ơn khi mua hàng và ưu đãi giảm giá dành cho bạn" },
  { id: "don-hang", icon: "🧾", label: "Đơn hàng của tôi", desc: "Danh sách tất cả đơn hàng bạn đã đặt" },
  { id: "thong-tin", icon: "🔒", label: "Thông tin cá nhân", desc: "Email, số điện thoại, địa chỉ – chỉ mình bạn xem được" },
  { id: "bao-mat", icon: "🛡️", label: "Bảo mật", desc: "Mật khẩu và quyền riêng tư" },
];

export default function AccountPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Đang tải...</p>}>
      <Account />
    </Suspense>
  );
}

function Account() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading, profile, logout } = useAuth();
  const tab = TABS.find((t) => t.id === params.get("tab")) ?? TABS[0];

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/tai-khoan");
  }, [loading, user, router]);

  if (loading || !user) return <p className="p-10 text-center">Đang tải...</p>;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[260px_1fr]">
      <aside className="card h-fit p-4">
        <div className="flex items-center gap-3 border-b-2 border-gray-100 pb-4">
          <Avatar profile={profile} size={48} />
          <div className="min-w-0">
            <p className="truncate font-bold">{profile?.username ?? "…"}</p>
            <p className="muted text-xs">Tài khoản của tôi</p>
          </div>
        </div>
        <nav className="mt-3 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
          {TABS.map((t) => (
            <Link
              key={t.id}
              href={`/tai-khoan?tab=${t.id}`}
              scroll={false}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                t.id === tab.id ? "bg-brand text-white" : "text-gray-700 hover:bg-brand-soft hover:text-brand"
              }`}
            >
              <span>{t.icon}</span>
              {t.label}
            </Link>
          ))}
          <button
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-gray-700 hover:bg-brand-soft hover:text-brand"
          >
            <span>↪</span>Đăng xuất
          </button>
        </nav>
      </aside>

      <section className="min-w-0 space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-brand to-rose-400 p-6 text-white shadow-sm">
          <h1 className="text-2xl font-extrabold">
            {tab.icon} {tab.label}
          </h1>
          <p className="mt-1 text-sm text-white/90">{tab.desc}</p>
        </div>
        {tab.id === "ho-so" && <PublicProfileTab />}
        {tab.id === "thong-bao" && <NotificationsTab />}
        {tab.id === "don-hang" && <OrdersTab />}
        {tab.id === "thong-tin" && <PrivateInfoTab />}
        {tab.id === "bao-mat" && <SecurityTab />}
      </section>
    </div>
  );
}

function Message({ msg }) {
  if (!msg?.text) return null;
  return (
    <p className={`rounded-lg p-3 text-sm ${msg.type === "ok" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
      {msg.text}
    </p>
  );
}

/* ===================== HỒ SƠ CÔNG KHAI ===================== */

function PublicProfileTab() {
  const { profile, updatePublicProfile } = useAuth();
  const [username, setUsername] = useState(null); // null = chưa sửa
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const fileRef = useRef(null);

  if (!profile) {
    return (
      <div className="card p-6">
        <p className="muted">Đang tải hồ sơ...</p>
      </div>
    );
  }

  const value = username ?? profile.username;

  async function run(changes, okText) {
    setBusy(true);
    setMsg(null);
    try {
      await updatePublicProfile(changes);
      setMsg({ type: "ok", text: okText });
      setUsername(null);
    } catch (err) {
      setMsg({ type: "error", text: err.message || "Không lưu được, vui lòng thử lại." });
    } finally {
      setBusy(false);
    }
  }

  async function onPickFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      await run({ avatar: await resizeAvatar(file) }, "Đã đổi ảnh đại diện.");
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  }

  function onSaveName(e) {
    e.preventDefault();
    if (!USERNAME_RE.test(value.trim())) {
      setMsg({ type: "error", text: "Tên người dùng không hợp lệ: " + USERNAME_HINT });
      return;
    }
    run({ username: value.trim() }, "Đã đổi tên người dùng.");
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_260px]">
      <div className="card space-y-6 p-6">
        <div className="flex flex-wrap items-center gap-5">
          <Avatar profile={{ ...profile, username: value || profile.username }} size={96} />
          <div className="space-y-2">
            <p className="font-bold">Ảnh đại diện</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="btn-primary text-sm">
                Đổi ảnh
              </button>
              {profile.avatar && (
                <button type="button" disabled={busy} onClick={() => run({ avatar: "" }, "Đã xóa ảnh đại diện.")} className="btn-outline text-sm">
                  Xóa ảnh
                </button>
              )}
            </div>
            <p className="muted text-xs">JPG, PNG hoặc WEBP, tối đa 5 MB. Ảnh được cắt vuông và thu nhỏ trước khi lưu.</p>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onPickFile} className="hidden" />
          </div>
        </div>

        <form onSubmit={onSaveName} className="space-y-2 border-t-2 border-gray-100 pt-5">
          <label className="label" htmlFor="username">
            Tên người dùng (username)
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="username"
              value={value}
              maxLength={20}
              onChange={(e) => setUsername(e.target.value)}
              className="input max-w-xs"
              autoComplete="off"
            />
            <button disabled={busy || value === profile.username} className="btn-primary">
              {busy ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
          <p className="muted text-xs">{USERNAME_HINT} Mỗi tên chỉ một người được dùng.</p>
        </form>
        <Message msg={msg} />
      </div>

      <div className="card h-fit p-5 text-sm">
        <p className="font-bold">👀 Người khác thấy bạn như thế này</p>
        <div className="mt-3 rounded-xl border-2 border-gray-100 p-3">
          <div className="flex items-center gap-2">
            <Avatar profile={profile} size={32} />
            <b>{profile.username}</b>
            <span className="text-amber-400">★★★★★</span>
          </div>
          <p className="mt-2 text-gray-600">“Sản phẩm rất tốt, giao hàng nhanh!”</p>
        </div>
        <p className="muted mt-3 text-xs">
          Email, số điện thoại, địa chỉ và họ tên thật của bạn <b>không bao giờ</b> hiện ra cho người khác.
        </p>
      </div>
    </div>
  );
}

/* ===================== THÔNG BÁO ===================== */

function NotificationsTab() {
  const { user } = useAuth();
  const [list, setList] = useState(null);

  useEffect(() => {
    getNotifications(user.uid)
      .catch(() => [])
      .then((items) => {
        setList(items);
        // Mở mục Thông báo = đã đọc hết
        const unread = items.filter((n) => !n.read).map((n) => n.id);
        markNotificationsRead(unread)
          .then(() => window.dispatchEvent(new Event("gz-notifications")))
          .catch(() => {});
      });
  }, [user.uid]);

  async function remove(id) {
    await deleteNotification(id).catch(() => {});
    setList((l) => l.filter((n) => n.id !== id));
  }

  if (!list) return <div className="card muted p-6">Đang tải thông báo...</div>;
  if (list.length === 0) {
    return (
      <div className="card p-10 text-center">
        <p className="text-4xl">🔔</p>
        <p className="mt-2">Bạn chưa có thông báo nào.</p>
      </div>
    );
  }
  return (
    <div className="card divide-y divide-gray-100">
      {list.map((n) => (
        <div key={n.id} className={`flex gap-3 p-4 ${n.read ? "" : "bg-brand-soft/50"}`}>
          <span className="text-2xl">{n.title.startsWith("🔥") ? "🏷️" : "📦"}</span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">
              {n.title}
              {!n.read && <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-[10px] text-white">MỚI</span>}
            </p>
            <p className="mt-1 text-sm text-gray-700">{n.body}</p>
            <div className="mt-2 flex items-center gap-4 text-xs">
              <span className="muted">{new Date(n.createdAt).toLocaleString("vi-VN")}</span>
              {n.link && (
                <Link href={n.link} className="font-semibold text-brand hover:underline">
                  Xem chi tiết →
                </Link>
              )}
              <button onClick={() => remove(n.id)} className="text-gray-400 hover:text-brand">
                Xóa
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ===================== ĐƠN HÀNG ===================== */

function OrdersTab() {
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getOrdersByUser(user.uid)
      .then(setOrders)
      .catch(() => {
        setOrders([]);
        setError("Không tải được đơn hàng.");
      });
  }, [user.uid]);

  if (!orders) return <div className="card p-6 muted">Đang tải đơn hàng...</div>;
  if (orders.length === 0) {
    return (
      <div className="card p-10 text-center">
        <p>{error || "Bạn chưa có đơn hàng nào."}</p>
        <Link href="/products" className="btn-primary mt-4">
          Mua sắm ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-4 py-3">Mã đơn</th>
            <th className="px-4 py-3">Ngày đặt</th>
            <th className="px-4 py-3">Trạng thái</th>
            <th className="px-4 py-3 text-center">Số SP</th>
            <th className="px-4 py-3 text-right">Tổng tiền</th>
            <th className="px-4 py-3 text-right" />
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const status = ORDER_STATUS[o.status] ?? ORDER_STATUS.pending;
            const paid = o.paymentStatus === "paid";
            return (
              <tr key={o.id} className="border-t border-gray-100">
                <td className="whitespace-nowrap px-4 py-3 font-semibold">#{o.id}</td>
                <td className="whitespace-nowrap px-4 py-3">{o.createdAt ? new Date(o.createdAt).toLocaleDateString("vi-VN") : ""}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${status.color}`}>{status.label}</span>
                    {paid && (
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${PAYMENT_STATUS.paid.color}`}>✓ Đã thanh toán</span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-center">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                <td className="px-4 py-3 text-right font-bold text-price">{formatPrice(o.total)}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/orders#don-${o.id}`} className="btn-primary px-4 py-1.5 text-xs">
                    Xem
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ===================== THÔNG TIN CÁ NHÂN (RIÊNG TƯ) ===================== */

function PrivateInfoTab() {
  const { user, updateName } = useAuth();
  const [info, setInfo] = useState(null);
  const [form, setForm] = useState(null); // khác null = đang sửa
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    getProfile(user.uid)
      .catch(() => ({}))
      .then((p) => setInfo({ phone: p.phone ?? "", address: p.address ?? "" }));
  }, [user.uid]);

  if (!info) return <div className="card p-6 muted">Đang tải...</div>;

  const realName = user.name.includes("@") ? "" : user.name;

  async function onSave(e) {
    e.preventDefault();
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) {
      setMsg({ type: "error", text: "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0." });
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      if (form.name.trim() && form.name.trim() !== user.name) await updateName(form.name);
      await saveProfile(user.uid, form);
      setInfo({ phone: form.phone.trim(), address: form.address.trim() });
      setForm(null);
      setMsg({ type: "ok", text: "Đã lưu thông tin." });
    } catch (err) {
      setMsg({ type: "error", text: err.message || "Không lưu được, vui lòng thử lại." });
    } finally {
      setBusy(false);
    }
  }

  const rows = [
    ["Email", show ? user.email : maskEmail(user.email)],
    ["Họ và tên", realName || "Chưa cập nhật"],
    ["Số điện thoại", info.phone ? (show ? info.phone : maskPhone(info.phone)) : "Chưa cập nhật"],
    ["Địa chỉ nhận hàng", info.address ? (show ? info.address : maskAddress(info.address)) : "Chưa cập nhật"],
  ];
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="card space-y-5 p-6">
      <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
        🔒 Các thông tin dưới đây <b>chỉ bạn</b> xem được (cửa hàng chỉ dùng để giao đơn bạn đã đặt). Không bắt buộc điền
        ở đây, nhưng <b>số điện thoại và địa chỉ bắt buộc khi thanh toán</b>.
      </p>

      {form ? (
        <form onSubmit={onSave} className="space-y-4">
          <div>
            <label className="label">Họ và tên</label>
            <input maxLength={60} value={form.name} onChange={set("name")} className="input" autoComplete="name" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Số điện thoại</label>
              <input inputMode="numeric" maxLength={10} value={form.phone} onChange={set("phone")} placeholder="09xxxxxxxx" className="input" autoComplete="tel" />
            </div>
            <div>
              <label className="label">Địa chỉ nhận hàng mặc định</label>
              <input maxLength={250} value={form.address} onChange={set("address")} placeholder="Số nhà, đường, phường, quận, tỉnh/thành" className="input" autoComplete="street-address" />
            </div>
          </div>
          <div className="flex gap-3">
            <button disabled={busy} className="btn-primary">
              {busy ? "Đang lưu..." : "Lưu thông tin"}
            </button>
            <button type="button" onClick={() => setForm(null)} className="btn-outline">
              Hủy
            </button>
          </div>
        </form>
      ) : (
        <>
          <dl className="divide-y divide-gray-100">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]">
                <dt className="muted text-sm">{k}</dt>
                <dd className="break-words font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setShow((s) => !s)} className="btn-outline">
              {show ? "🙈 Ẩn thông tin" : "👁 Hiện đầy đủ"}
            </button>
            <button onClick={() => setForm({ name: realName, ...info })} className="btn-primary">
              ✏️ Sửa thông tin
            </button>
          </div>
        </>
      )}
      <Message msg={msg} />
    </div>
  );
}

/* ===================== BẢO MẬT ===================== */

function SecurityTab() {
  const { user, resetPassword } = useAuth();
  const [msg, setMsg] = useState(null);

  async function onReset() {
    try {
      await resetPassword(user.email);
      setMsg({ type: "ok", text: `Đã gửi email đặt lại mật khẩu tới ${maskEmail(user.email)}.` });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  }

  const visibility = [
    ["Tên người dùng, ảnh đại diện", "Mọi người", "text-green-700"],
    ["Đánh giá sản phẩm của bạn", "Mọi người (kèm username)", "text-green-700"],
    ["Email, họ tên, SĐT, địa chỉ", "Chỉ bạn + cửa hàng khi giao hàng", "text-brand"],
    ["Đơn hàng", "Chỉ bạn + cửa hàng", "text-brand"],
    ["Mật khẩu", "Không ai – web không lưu mật khẩu", "text-brand"],
  ];

  return (
    <div className="space-y-6">
      {!user.emailVerified && <VerifyEmailNotice reason="đặt hàng" />}
      <div className="card space-y-3 p-6">
        <h2 className="text-lg font-bold">Mật khẩu</h2>
        <p className="text-sm text-gray-700">
          Mật khẩu được Firebase Authentication mã hóa và quản lý; website không lưu và không nhìn thấy mật khẩu của bạn.
          Để đổi mật khẩu, hệ thống gửi một liên kết an toàn tới email của bạn.
        </p>
        {isFirebaseEnabled ? (
          <button onClick={onReset} className="btn-primary">
            Gửi email đổi mật khẩu
          </button>
        ) : (
          <p className="muted text-sm">(Chế độ demo không có mật khẩu.)</p>
        )}
        <Message msg={msg} />
      </div>

      <div className="card overflow-x-auto p-6">
        <h2 className="text-lg font-bold">Ai nhìn thấy thông tin của bạn?</h2>
        <table className="mt-3 w-full text-sm">
          <tbody>
            {visibility.map(([what, who, cls]) => (
              <tr key={what} className="border-t border-gray-100">
                <td className="py-2.5 pr-4">{what}</td>
                <td className={`py-2.5 font-semibold ${cls}`}>{who}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
