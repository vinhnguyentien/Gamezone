import { HttpError, handle, json, readJson } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { clientIp } from "@/lib/server/clientInfo";
import { saveCallback } from "@/lib/server/chat";
import { cleanText } from "@/lib/server/validate";
import { PHONE_RE } from "@/lib/shop";

// POST /api/chat/callback – khách ngoài giờ để lại số điện thoại để nhân viên gọi lại
export const POST = handle(async (request) => {
  await rateLimit(`callback:${clientIp(request)}`, 5, 60 * 60 * 1000);
  const body = await readJson(request);
  const phone = cleanText(body?.phone, 15);
  const name = cleanText(body?.name, 60);
  if (!PHONE_RE.test(phone)) throw new HttpError(400, "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0.");
  const conversationId = /^[\w-]{20,40}$/.test(body?.conversationId ?? "") ? body.conversationId : null;
  if (!conversationId || !(await saveCallback({ conversationId, phone, name }))) {
    throw new HttpError(404, "Không tìm thấy cuộc trò chuyện.");
  }
  return json({ ok: true });
});
