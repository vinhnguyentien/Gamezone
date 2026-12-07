"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ProductImage from "./ProductImage";
import { useAuth } from "@/context/AuthContext";
import { QUICK_REPLIES, reply } from "@/lib/chatbot";
import { formatPrice } from "@/lib/format";
import { useProducts } from "@/lib/useProducts";

const SS_TEASER = "gz_chat_teaser_seen";

export default function ChatBot() {
  const { user } = useAuth();
  const { products } = useProducts();
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);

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

  function openChat() {
    setOpen(true);
    setTeaser(false);
    sessionStorage.setItem(SS_TEASER, "1");
    if (messages.length === 0) {
      const name = user?.name && !user.name.includes("@") ? ` ${user.name}` : "";
      setMessages([
        {
          from: "bot",
          text: `Xin chào${name}! 👋 Mình là trợ lý ảo của GameZone.\nMình có thể giúp bạn tìm PC, laptop, máy chơi game hoặc giải đáp về giao hàng, bảo hành, trả góp.`,
          quick: QUICK_REPLIES,
        },
      ]);
    }
  }

  function closeTeaser(e) {
    e.stopPropagation();
    setTeaser(false);
    sessionStorage.setItem(SS_TEASER, "1");
  }

  function send(text) {
    const msg = text.trim();
    if (!msg || typing) return;
    setMessages((m) => [...m, { from: "user", text: msg }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMessages((m) => [...m, { from: "bot", ...reply(msg, products, user) }]);
      setTyping(false);
    }, 600);
  }

  const lastBot = [...messages].reverse().find((m) => m.from === "bot");

  return (
    <>
      {/* Lời chào nhỏ */}
      {teaser && !open && (
        <button
          onClick={openChat}
          className="fixed bottom-24 right-6 z-50 max-w-60 rounded-2xl rounded-br-sm border border-gray-100 bg-white px-4 py-3 text-left text-sm shadow-xl"
        >
          <span
            onClick={closeTeaser}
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

      {/* Nút mở chat */}
      <button
        onClick={() => (open ? setOpen(false) : openChat())}
        aria-label={open ? "Đóng chat" : "Mở chat tư vấn"}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-brand text-2xl text-white shadow-xl transition hover:scale-105 hover:bg-brand-dark"
      >
        {open ? "✕" : "💬"}
        {!open && teaser && (
          <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-white bg-green-500" />
        )}
      </button>

      {/* Khung chat */}
      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl">
          <div className="flex items-center gap-3 bg-brand px-4 py-3 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-white text-xl">🎮</div>
            <div className="flex-1">
              <p className="font-bold leading-tight">Trợ lý GameZone</p>
              <p className="text-xs opacity-90">● Đang trực tuyến</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-xl opacity-90 hover:opacity-100" aria-label="Thu nhỏ">
              —
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-bg p-3">
            {messages.map((m, i) => (
              <Message key={i} m={m} />
            ))}
            {typing && (
              <div className="w-fit rounded-2xl rounded-bl-sm bg-white px-4 py-2 text-gray-400 shadow-sm">
                <span className="animate-pulse">Đang trả lời…</span>
              </div>
            )}
          </div>

          {lastBot?.quick && !typing && (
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
            className="flex gap-2 border-t border-gray-100 bg-white p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Nhập câu hỏi…"
              className="input flex-1"
              autoFocus
            />
            <button disabled={!input.trim() || typing} className="btn-primary px-3" aria-label="Gửi">
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  );
}

function Message({ m }) {
  if (m.from === "user") {
    return (
      <div className="ml-auto w-fit max-w-[80%] whitespace-pre-line rounded-2xl rounded-br-sm bg-brand px-4 py-2 text-sm text-white">
        {m.text}
      </div>
    );
  }
  return (
    <div className="max-w-[90%] space-y-2">
      <div className="w-fit whitespace-pre-line rounded-2xl rounded-bl-sm bg-white px-4 py-2 text-sm shadow-sm">
        {m.text}
      </div>
      {m.products?.map((p) => (
        <Link
          key={p.id}
          href={`/products/${p.id}`}
          className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-2 shadow-sm hover:border-brand"
        >
          <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg">
            <ProductImage product={p} className="[&>span:last-child]:hidden [&>span]:text-xl" />
          </div>
          <div className="min-w-0">
            <p className="line-clamp-2 text-xs font-semibold">{p.name}</p>
            <p className="text-sm font-bold text-price">{formatPrice(p.price)}</p>
          </div>
        </Link>
      ))}
      {m.links?.map((l) => (
        <Link key={l.href} href={l.href} className="inline-block text-sm font-semibold text-brand hover:underline">
          {l.label} →
        </Link>
      ))}
    </div>
  );
}
