"use client";

// Chatbox AI nổi ở góc dưới phải.
// Có Firebase: gửi tin nhắn lên /api/chat (máy chủ gọi Claude, có công cụ tra dữ liệu thật; lỗi thì tự dùng
// bộ trả lời dự phòng). Chuyển nhân viên: theo dõi cuộc trò chuyện theo thời gian thực (Firestore) để thấy
// nhân viên trả lời. Chế độ demo: trả lời bằng bộ từ khóa ngay trên trình duyệt.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { doc, onSnapshot } from "firebase/firestore";
import ProductImage from "./ProductImage";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { auth, db, isFirebaseEnabled } from "@/lib/firebase";
import { QUICK_REPLIES, reply as ruleReply } from "@/lib/chatbot";
import { formatPrice } from "@/lib/format";
import { useProducts } from "@/lib/useProducts";
import { PHONE_RE } from "@/lib/shop";

const SS_TEASER = "gz_chat_teaser_seen";
const LS_ID = "gz_chat_id";
const LS_MSGS = "gz_chat_msgs";
const LS_STATUS = "gz_chat_status";

const WELCOME = {
  role: "assistant",
  text: "Xin chào! 👋 Mình là Trợ lý GameZone (AI).\nMình có thể tìm sản phẩm, báo giá, tồn kho, khuyến mãi và tư vấn cấu hình theo ngân sách của bạn.",
  quick: QUICK_REPLIES,
};

/** Giờ làm việc 8:00 – 21:00 (giờ Việt Nam). */
function officeHours() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()));
  return h >= 8 && h < 21;
}

export default function ChatBot() {
  const { user } = useAuth();
  const { products } = useProducts();
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [messages, setMessages] = useState([]);
  const [convId, setConvId] = useState(null);
  const [status, setStatus] = useState("bot"); // bot | waiting | human
  const [offline, setOffline] = useState(false);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const buttonRef = useRef(null);

  // Khôi phục cuộc trò chuyện cũ (để tải lại trang vẫn còn)
  useEffect(() => {
    try {
      /* eslint-disable react-hooks/set-state-in-effect */
      setConvId(localStorage.getItem(LS_ID));
      setMessages(JSON.parse(localStorage.getItem(LS_MSGS)) ?? []);
      setStatus(localStorage.getItem(LS_STATUS) ?? "bot");
      /* eslint-enable react-hooks/set-state-in-effect */
    } catch {
      /* bỏ qua */
    }
  }, []);
  useEffect(() => {
    if (messages.length) localStorage.setItem(LS_MSGS, JSON.stringify(messages.slice(-60)));
    if (convId) localStorage.setItem(LS_ID, convId);
    localStorage.setItem(LS_STATUS, status);
  }, [messages, convId, status]);

  // Lời chào nhỏ hiện sau vài giây (mỗi phiên truy cập một lần)
  useEffect(() => {
    if (sessionStorage.getItem(SS_TEASER)) return;
    const timer = setTimeout(() => setTeaser(true), 3500);
    return () => clearTimeout(timer);
  }, []);

  // Tự cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing, open]);

  // Đang chờ/đang chat với nhân viên: nghe cuộc trò chuyện theo thời gian thực để thấy tin nhân viên gửi
  useEffect(() => {
    if (!isFirebaseEnabled || !convId || status === "bot") return;
    return onSnapshot(
      doc(db, "conversations", convId),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        setStatus(data.status === "closed" ? "bot" : data.status);
        setMessages(data.messages.filter((m) => m.role !== "system"));
      },
      () => {}
    );
  }, [convId, status]);

  // Mở khung chat: đưa con trỏ vào ô nhập; Esc để đóng; giữ phím Tab trong khung chat
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
      if (e.key === "Tab" && panelRef.current) {
        const items = panelRef.current.querySelectorAll("a[href], button:not([disabled]), input, textarea");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function openChat() {
    setOpen(true);
    setTeaser(false);
    sessionStorage.setItem(SS_TEASER, "1");
    if (messages.length === 0) setMessages([WELCOME]);
  }

  /** Trả lời ngay trên trình duyệt (chế độ demo hoặc máy chủ không trả lời được). */
  const localAnswer = useCallback(
    (text) => {
      const r = ruleReply(text, products, user);
      return { role: "assistant", ...r, products: (r.products ?? []).map((p) => p.id), source: "rule" };
    },
    [products, user]
  );

  async function send(text) {
    const msg = text.trim().slice(0, 500);
    if (!msg || typing) return;
    setMessages((m) => [...m, { role: "user", text: msg, at: Date.now() }]);
    setInput("");
    setTyping(status === "bot");

    if (!isFirebaseEnabled) {
      setTimeout(() => {
        const ans = localAnswer(msg);
        if (ans.handoff) {
          setStatus("waiting");
          setOffline(true); // demo: không có nhân viên trực tuyến -> để lại số điện thoại
        }
        setMessages((m) => [...m, ans]);
        setTyping(false);
      }, 500);
      return;
    }

    try {
      const token = await auth.currentUser?.getIdToken().catch(() => null);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ conversationId: convId, message: msg, page: window.location.pathname }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Lỗi máy chủ");
      setConvId(data.conversationId);
      setStatus(data.status);
      setOffline(Boolean(data.offline));
      if (data.reply) setMessages((m) => [...m, data.reply]);
    } catch (err) {
      // Máy chủ lỗi / quá giới hạn: vẫn trả lời được bằng bộ từ khóa
      const ans = localAnswer(msg);
      if (/quá nhanh/.test(err.message)) ans.text = `${err.message}\n\n${ans.text}`;
      setMessages((m) => [...m, ans]);
    } finally {
      setTyping(false);
    }
  }

  const lastBot = [...messages].reverse().find((m) => m.role === "assistant");
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));

  return (
    <>
      {/* Lời chào nhỏ */}
      {teaser && !open && (
        <button
          onClick={openChat}
          className="fixed bottom-24 right-6 z-50 max-w-60 rounded-2xl rounded-br-sm border border-gray-100 bg-white px-4 py-3 text-left text-sm shadow-xl"
        >
          <span
            onClick={(e) => {
              e.stopPropagation();
              setTeaser(false);
              sessionStorage.setItem(SS_TEASER, "1");
            }}
            className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-xs text-gray-600 hover:bg-gray-300"
            aria-label="Đóng"
          >
            ✕
          </span>
          <b>Chào bạn 👋</b>
          <br />
          Bạn cần tư vấn chọn PC hay máy chơi game không?
        </button>
      )}

      {/* Nút mở chat: có nhãn AI + hiệu ứng nhịp nhẹ */}
      <button
        ref={buttonRef}
        onClick={() => (open ? setOpen(false) : openChat())}
        aria-label={open ? "Đóng chat" : "Mở chat với trợ lý AI"}
        aria-expanded={open}
        className={`fixed bottom-6 right-6 z-50 h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-brand text-2xl text-white shadow-xl transition hover:scale-105 hover:bg-brand-dark ${open ? "hidden sm:flex" : "flex"}`}
      >
        {!open && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-brand/40 [animation-duration:2.5s]" />}
        {open ? "✕" : "💬"}
        {!open && (
          <span className="absolute -left-2 -top-2 rounded-full border-2 border-white bg-ink px-1.5 text-[10px] font-black leading-4 text-white">AI</span>
        )}
      </button>

      {/* Khung chat: điện thoại toàn màn hình, máy tính dạng hộp nổi */}
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-label="Trợ lý GameZone"
          className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-white sm:inset-auto sm:bottom-24 sm:right-4 sm:h-[min(600px,calc(100vh-8rem))] sm:w-[min(400px,calc(100vw-2rem))] sm:rounded-2xl sm:border sm:border-gray-100 sm:shadow-2xl"
        >
          <div className="flex items-center gap-3 bg-brand px-4 py-3 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-white text-xl">🎮</div>
            <div className="flex-1">
              <p className="font-bold leading-tight">Trợ lý GameZone</p>
              <p className="text-xs opacity-90">
                {status === "human" ? "● Nhân viên đang hỗ trợ" : status === "waiting" ? "● Đang kết nối nhân viên..." : "● Trợ lý AI – trả lời ngay"}
              </p>
            </div>
            <button
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              className="text-xl opacity-90 hover:opacity-100"
              aria-label="Đóng khung chat"
            >
              ✕
            </button>
          </div>

          {status !== "bot" && <HandoffBanner status={status} offline={offline} convId={convId} />}

          <div ref={listRef} aria-live="polite" aria-relevant="additions" className="flex-1 space-y-3 overflow-y-auto bg-bg p-3">
            {messages.map((m, i) => (
              <Message key={i} m={m} byId={byId} />
            ))}
            {typing && (
              <div className="w-fit rounded-2xl rounded-bl-sm bg-white px-4 py-2 text-gray-400 shadow-sm">
                <span className="animate-pulse">Đang trả lời…</span>
              </div>
            )}
          </div>

          {lastBot?.quick && !typing && status === "bot" && (
            <div className="flex gap-2 overflow-x-auto border-t border-gray-100 bg-white px-3 py-2">
              {lastBot.quick.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="shrink-0 rounded-full border-2 border-brand px-3 py-1 text-xs font-semibold text-brand hover:bg-brand-soft"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="space-y-2 border-t border-gray-100 bg-white p-3"
          >
            <div className="flex gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder={status === "bot" ? "Hỏi về sản phẩm, giá, tư vấn…" : "Nhắn cho nhân viên…"}
                aria-label="Nội dung tin nhắn"
                className="input flex-1"
              />
              <button disabled={!input.trim() || typing} className="btn-primary px-3" aria-label="Gửi">
                ➤
              </button>
            </div>
            {status === "bot" && (
              <button
                type="button"
                onClick={() => send("Tôi muốn gặp nhân viên tư vấn")}
                className="w-full text-center text-xs font-semibold text-gray-500 hover:text-brand"
              >
                👤 Chuyển sang nhân viên tư vấn
              </button>
            )}
          </form>
        </div>
      )}
    </>
  );
}

/** Banner trạng thái chuyển nhân viên; ngoài giờ hiện form để lại số điện thoại. */
function HandoffBanner({ status, offline, convId }) {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const needForm = (offline || !officeHours()) && status === "waiting";

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!PHONE_RE.test(phone.trim())) {
      setError("Số điện thoại gồm 10 số, bắt đầu bằng 0.");
      return;
    }
    try {
      if (isFirebaseEnabled) {
        const res = await fetch("/api/chat/callback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conversationId: convId, phone: phone.trim(), name: name.trim() }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Không gửi được.");
      } else {
        const list = JSON.parse(localStorage.getItem("gz_callbacks") ?? "[]");
        localStorage.setItem("gz_callbacks", JSON.stringify([{ phone: phone.trim(), name: name.trim(), at: Date.now() }, ...list]));
      }
      setSent(true);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900" role="status">
      {status === "human" ? (
        <p>👤 Nhân viên đã tham gia cuộc trò chuyện.</p>
      ) : needForm ? (
        sent ? (
          <p>✅ Đã nhận số điện thoại, nhân viên sẽ gọi lại cho bạn trong giờ làm việc (8:00 – 21:00).</p>
        ) : (
          <form onSubmit={submit} className="space-y-1.5">
            <p className="font-semibold">Ngoài giờ làm việc – để lại số điện thoại, chúng tôi sẽ gọi lại:</p>
            <div className="flex gap-1.5">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tên (không bắt buộc)" maxLength={60} className="input w-1/3 py-1 text-xs" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Số điện thoại" inputMode="tel" maxLength={10} className="input flex-1 py-1 text-xs" aria-label="Số điện thoại" />
              <button className="btn-primary px-2 py-1 text-xs">Gửi</button>
            </div>
            {error && <p className="font-semibold text-brand-dark">{error}</p>}
          </form>
        )
      ) : (
        <p className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" /> Đang kết nối nhân viên... Bạn cứ nhắn, nhân viên sẽ đọc toàn bộ cuộc trò chuyện.
        </p>
      )}
    </div>
  );
}

function Message({ m, byId }) {
  if (m.role === "user") {
    return (
      <div className="ml-auto w-fit max-w-[80%] whitespace-pre-line rounded-2xl rounded-br-sm bg-brand px-4 py-2 text-sm text-white">
        {m.text}
      </div>
    );
  }
  const items = (m.products ?? []).map((id) => byId[id]).filter(Boolean);
  return (
    <div className="max-w-[92%] space-y-2">
      {m.role === "staff" && (
        <p className="text-[11px] font-bold text-green-700">👤 {m.by === "admin" ? "Quản lý cửa hàng" : `Nhân viên ${m.name ?? "GameZone"}`}</p>
      )}
      <div className={`w-fit whitespace-pre-line rounded-2xl rounded-bl-sm px-4 py-2 text-sm shadow-sm ${m.role === "staff" ? "bg-green-50" : "bg-white"}`}>
        {m.text}
      </div>
      {items.length > 0 &&
        (m.package ? <RecommendationPackage items={items} reasons={m.reasons ?? {}} /> : items.map((p) => <ProductCardInChat key={p.id} product={p} reason={m.reasons?.[p.id]} />))}
      {m.links?.map((l) => (
        <Link key={l.href} href={l.href} className="mr-3 inline-block text-sm font-semibold text-brand hover:underline">
          {l.label} →
        </Link>
      ))}
    </div>
  );
}

/** Thẻ sản phẩm nhỏ trong chat: ảnh + tên + giá + Xem + Thêm giỏ. */
export function ProductCardInChat({ product: p, reason }) {
  const { addItem } = useCart();
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-2 shadow-sm">
      <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-white">
        <ProductImage product={p} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-xs font-semibold">{p.name}</p>
        <p className="text-sm font-bold text-price">
          {formatPrice(p.price)}
          {p.oldPrice > p.price && <span className="ml-1 text-[10px] font-normal text-gray-400 line-through">{formatPrice(p.oldPrice)}</span>}
        </p>
        {reason && <p className="text-[11px] text-gray-600">💡 {reason}</p>}
        <div className="mt-1 flex gap-1.5">
          <Link href={`/products/${p.id}`} className="rounded-lg border border-gray-200 px-2 py-0.5 text-[11px] font-semibold hover:border-brand hover:text-brand">
            Xem
          </Link>
          <button
            disabled={p.stock <= 0}
            onClick={() => addItem(p)}
            className="rounded-lg bg-brand px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-brand-dark disabled:bg-gray-300"
          >
            {p.stock > 0 ? "Thêm giỏ" : "Hết hàng"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Gói gợi ý 2-3 sản phẩm kèm lý do. */
export function RecommendationPackage({ items, reasons }) {
  return (
    <div className="rounded-2xl border-2 border-brand/30 bg-brand-soft/50 p-2">
      <p className="px-1 pb-1.5 text-xs font-extrabold uppercase tracking-wide text-brand">✨ Gợi ý cho bạn</p>
      <div className="space-y-2">
        {items.map((p) => (
          <ProductCardInChat key={p.id} product={p} reason={reasons[p.id]} />
        ))}
      </div>
    </div>
  );
}
