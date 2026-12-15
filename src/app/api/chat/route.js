import { HttpError, handle, json, readJson } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { clientIp, optionalUser } from "@/lib/server/clientInfo";
import { MAX_MESSAGE, handleChat } from "@/lib/server/chat";
import { cleanText } from "@/lib/server/validate";

// POST /api/chat – gửi 1 tin nhắn cho trợ lý (khách không cần đăng nhập)
export const POST = handle(async (request) => {
  const ip = clientIp(request);
  // Chống lạm dụng (mỗi tin nhắn AI tốn phí): 20 tin / 10 phút mỗi IP, tối đa 1.000 tin / ngày cho cả web
  await rateLimit(`chat:${ip}`, 20, 10 * 60 * 1000);
  await rateLimit(`chat-day:${new Date().toISOString().slice(0, 10)}`, 1000, 24 * 3600 * 1000);

  const body = await readJson(request);
  const message = cleanText(body?.message, MAX_MESSAGE);
  if (!message) throw new HttpError(400, "Tin nhắn trống.");
  const conversationId = /^[\w-]{20,40}$/.test(body?.conversationId ?? "") ? body.conversationId : null;
  const user = await optionalUser(request);

  const result = await handleChat({ conversationId, message, user, pageUrl: cleanText(body?.page, 200) });
  return json(result);
});
