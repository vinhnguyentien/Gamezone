"use client";

// Tab "Hỗ trợ" của quản trị viên / nhân viên: xem các cuộc trò chuyện với trợ lý AI, tiếp quản khi khách cần gặp người,
// trả lời theo thời gian thực, xem khách để lại số điện thoại (ngoài giờ).
// Nhiều người trực cùng lúc: ai bấm "Tiếp quản" thì cuộc chat gắn tên người đó (assignee), người khác chỉ xem,
// muốn trả lời phải bấm "Nhận lại" -> không bị 2 người cùng trả lời một khách.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { arrayUnion, collection, doc, limit, onSnapshot, orderBy, query, runTransaction, updateDoc } from "firebase/firestore";
import { db, isFirebaseEnabled } from "@/lib/firebase";
import { useProducts } from "@/lib/useProducts";
import { useAuth } from "@/context/AuthContext";
import { normalizeEmail } from "@/lib/roles";

const STATUS = {
  waiting: { label: "Chờ nhân viên", cls: "bg-amber-100 text-amber-800" },
  human: { label: "Nhân viên đang chat", cls: "bg-green-100 text-green-800" },
  bot: { label: "AI đang trả lời", cls: "bg-gray-100 text-gray-600" },
  closed: { label: "Đã đóng", cls: "bg-gray-100 text-gray-500" },
};

const timeOf = (ms) => (ms ? new Date(ms).toLocaleString("vi-VN") : "");

/** Người đang đăng nhập (để gắn tên vào cuộc chat và tin nhắn). */
function useMe() {
  const { user, role, teamName } = useAuth();
  return { email: normalizeEmail(user?.email), name: teamName, role };
}

/** Lời chào khi tiếp quản, theo vai trò. */
const greeting = (me) =>
  me.role === "admin"
    ? "Chào bạn, mình là quản lý cửa hàng GameZone. Mình có thể giúp gì cho bạn?"
    : `Chào bạn, mình là ${me.name}, nhân viên GameZone. Mình có thể giúp gì cho bạn?`;

export default function SupportAdmin() {
  if (!isFirebaseEnabled) return <DemoCallbacks />;
  return <LiveSupport />;
}

function LiveSupport() {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState(() =>
    typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("c")
  );
  const [filter, setFilter] = useState("need");
  const me = useMe();

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "conversations"), orderBy("updatedAt", "desc"), limit(50)),
        (snap) => setList(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        (err) => setError(err.message.includes("permission") ? "Chưa có quyền đọc – hãy dán firestore.rules mới vào Firebase Console." : err.message)
      ),
    []
  );

  const shown = (list ?? []).filter((c) =>
    filter === "all"
      ? true
      : filter === "mine"
        ? c.status === "human" && c.assignee?.email === me.email
        : c.status === "waiting" || c.status === "human"
  );
  const active = list?.find((c) => c.id === activeId);

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
      <div className="card h-fit overflow-hidden">
        <div className="flex gap-2 border-b border-gray-100 p-3">
          {[
            ["need", "Cần hỗ trợ"],
            ["mine", "Của tôi"],
            ["all", "Tất cả"],
          ].map(([k, label]) => (
            <button key={k} onClick={() => setFilter(k)} className={filter === k ? "btn-primary px-3 py-1 text-xs" : "btn-outline px-3 py-1 text-xs"}>
              {label}
            </button>
          ))}
        </div>
        {error && <p className="p-3 text-sm text-brand-dark">{error}</p>}
        {list === null && !error && <p className="p-3 text-sm">Đang tải...</p>}
        {list && shown.length === 0 && <p className="muted p-3 text-sm">Không có cuộc trò chuyện nào cần hỗ trợ.</p>}
        <ul className="max-h-[70vh] divide-y divide-gray-100 overflow-y-auto">
          {shown.map((c) => (
            <li key={c.id}>
              <button onClick={() => setActiveId(c.id)} className={`w-full p-3 text-left ${activeId === c.id ? "bg-brand-soft" : "hover:bg-gray-50"}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${STATUS[c.status]?.cls ?? ""}`}>{STATUS[c.status]?.label ?? c.status}</span>
                  {c.staffUnread > 0 && <span className="rounded-full bg-brand px-1.5 text-[11px] font-bold text-white">{c.staffUnread}</span>}
                </div>
                <p className="mt-1 text-sm font-semibold">{c.email || "Khách vãng lai"}{c.callback && ` · 📞 ${c.callback.phone}`}</p>
                {c.assignee && (c.status === "human" || c.status === "closed") && (
                  <p className="text-[11px] font-semibold text-green-700">
                    {c.status === "human" ? "👤 " : "✓ "}
                    {c.assignee.email === me.email ? "Bạn" : c.assignee.name}
                    {c.status === "human" ? " đang hỗ trợ" : " đã hỗ trợ"}
                  </p>
                )}
                <p className="muted line-clamp-1 text-xs">{c.lastText}</p>
                <p className="text-[11px] text-gray-400">{timeOf(c.updatedAt)}</p>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {active ? <Conversation conv={active} me={me} /> : <div className="card muted p-10 text-center">Chọn một cuộc trò chuyện để xem.</div>}
    </div>
  );
}

function Conversation({ conv, me }) {
  const { products } = useProducts();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);
  const ref = doc(db, "conversations", conv.id);
  const nameOf = (id) => products.find((p) => p.id === id)?.name ?? id;
  const mine = conv.assignee?.email === me.email;
  // Người khác đang chat với khách này -> mình chỉ xem, muốn trả lời phải nhận lại
  const heldByOther = conv.status === "human" && Boolean(conv.assignee) && !mine;
  const assignee = { email: me.email, name: me.name };
  const staffMsg = (text) => ({ role: "staff", name: me.name, by: me.role, text, at: Date.now() });

  // Mở cuộc trò chuyện thì đánh dấu đã đọc
  useEffect(() => {
    if (conv.staffUnread > 0) updateDoc(doc(db, "conversations", conv.id), { staffUnread: 0 }).catch(() => {});
  }, [conv.id, conv.staffUnread]);
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [conv.messages?.length]);

  /**
   * Ghi thay đổi. claim = nhận cuộc chat về mình: kiểm tra trong transaction để 2 người bấm cùng lúc
   * thì người sau được báo, không cùng chào khách. force = cố ý nhận lại từ người khác (đã xác nhận).
   */
  async function run(changes, { claim = false, force = false } = {}) {
    setBusy(true);
    setError("");
    try {
      if (!claim) {
        await updateDoc(ref, { ...changes, updatedAt: Date.now() });
      } else {
        await runTransaction(db, async (tx) => {
          const cur = (await tx.get(ref)).data() ?? {};
          if (!force && cur.status === "human" && cur.assignee && cur.assignee.email !== me.email) {
            throw new Error(`${cur.assignee.name} vừa nhận cuộc trò chuyện này. Bấm “Nhận lại cuộc chat” nếu bạn vẫn cần trả lời.`);
          }
          tx.update(ref, { ...changes, assignee, updatedAt: Date.now() });
        });
      }
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  function reply(e) {
    e.preventDefault();
    const clean = text.trim().slice(0, 1000);
    if (!clean) return;
    run(
      { messages: arrayUnion(staffMsg(clean)), status: "human", staffUnread: 0, lastText: clean.slice(0, 160) },
      { claim: !mine } // trả lời cuộc chưa ai nhận -> tự nhận về mình
    ).then((ok) => ok && setText(""));
  }

  function takeOver() {
    if (heldByOther && !confirm(`${conv.assignee.name} đang hỗ trợ khách này. Bạn muốn nhận lại cuộc trò chuyện?`)) return;
    const text = heldByOther ? `${me.role === "admin" ? "Quản lý cửa hàng" : `Nhân viên ${me.name}`} sẽ tiếp tục hỗ trợ bạn ạ.` : greeting(me);
    run({ status: "human", staffUnread: 0, lastText: text, messages: arrayUnion(staffMsg(text)) }, { claim: true, force: heldByOther });
  }

  return (
    <div className="card flex h-[75vh] flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 p-4">
        <div>
          <p className="font-bold">{conv.email || "Khách vãng lai"}</p>
          <p className="muted text-xs">
            Mã: {conv.id} · Bắt đầu {timeOf(conv.createdAt)}
            {conv.pageUrl && <> · Trang: <Link href={conv.pageUrl} className="underline">{conv.pageUrl}</Link></>}
          </p>
          {conv.assignee && conv.status === "human" && (
            <p className="mt-1 text-sm font-semibold text-green-700">
              👤 {mine ? "Bạn đang hỗ trợ khách này" : `${conv.assignee.name} đang hỗ trợ khách này – bạn chỉ xem`}
            </p>
          )}
          {conv.callback && (
            <p className="mt-1 text-sm font-semibold text-amber-700">
              📞 Cần gọi lại: <a href={`tel:${conv.callback.phone}`} className="underline">{conv.callback.phone}</a> {conv.callback.name && `(${conv.callback.name})`}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {(conv.status !== "human" || heldByOther) && (
            <button disabled={busy} onClick={takeOver} className={heldByOther ? "btn-outline text-sm" : "btn-primary text-sm"}>
              {heldByOther ? "Nhận lại cuộc chat" : "Tiếp quản"}
            </button>
          )}
          {conv.status !== "closed" && conv.status !== "bot" && (!heldByOther || me.role === "admin") && (
            <button disabled={busy} onClick={() => run({ status: "closed", staffUnread: 0 })} className="btn-outline text-sm">
              Kết thúc (trả lại AI)
            </button>
          )}
        </div>
      </div>
      <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto bg-bg p-4">
        {(conv.messages ?? []).map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-auto max-w-[75%]" : "max-w-[75%]"}>
            <p className="text-[10px] text-gray-400">
              {m.role === "user"
                ? "Khách"
                : m.role === "staff"
                  ? `${m.by === "admin" ? "Quản lý" : "Nhân viên"}${m.name && m.by !== "admin" ? ` ${m.name}` : ""}`
                  : m.role === "system"
                    ? "Hệ thống"
                    : m.source === "ai"
                      ? "Trợ lý AI"
                      : "Trợ lý (tự động)"}{" "}
              · {timeOf(m.at)}
            </p>
            <div
              className={`whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${
                m.role === "user" ? "bg-brand text-white" : m.role === "staff" ? "bg-green-50" : m.role === "system" ? "bg-amber-50 italic" : "bg-white shadow-sm"
              }`}
            >
              {m.text}
            </div>
            {m.products?.length > 0 && <p className="mt-0.5 text-[11px] text-gray-500">🛍 {m.products.map(nameOf).join(", ")}</p>}
          </div>
        ))}
      </div>
      {heldByOther ? (
        <p className="muted border-t border-gray-100 p-3 text-center text-sm">
          {conv.assignee.name} đang trả lời khách này. Bấm “Nhận lại cuộc chat” nếu bạn cần trả lời thay.
        </p>
      ) : (
        <form onSubmit={reply} className="flex gap-2 border-t border-gray-100 p-3">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={`Trả lời khách (ký tên: ${me.role === "admin" ? "Quản lý" : me.name})...`} className="input flex-1" maxLength={1000} />
          <button disabled={busy || !text.trim()} className="btn-primary">Gửi</button>
        </form>
      )}
      {error && <p className="px-3 pb-3 text-sm text-brand-dark">{error}</p>}
    </div>
  );
}

/** Chế độ demo: chỉ có danh sách khách để lại số điện thoại (lưu trong trình duyệt). */
function DemoCallbacks() {
  const [list] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("gz_callbacks") ?? "[]");
    } catch {
      return [];
    }
  });
  return (
    <div className="card p-6">
      <p className="muted text-sm">Chế độ demo: chat trực tiếp với khách cần Firebase. Dưới đây là các yêu cầu gọi lại lưu trong trình duyệt.</p>
      {list.length === 0 ? (
        <p className="mt-3">Chưa có yêu cầu gọi lại.</p>
      ) : (
        <ul className="mt-3 divide-y divide-gray-100">
          {list.map((c, i) => (
            <li key={i} className="py-2 text-sm">📞 <b>{c.phone}</b> {c.name && `– ${c.name}`} <span className="muted">· {timeOf(c.at)}</span></li>
          ))}
        </ul>
      )}
    </div>
  );
}
