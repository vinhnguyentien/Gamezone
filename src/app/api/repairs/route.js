import { handle, json, readJson, requireUser, requireVerifiedEmail } from "@/lib/server/http";
import { createRepair, validateRepairInput } from "@/lib/server/repairs";
import { rateLimit } from "@/lib/server/rateLimit";

// POST /api/repairs – khách gửi yêu cầu sửa chữa / bảo hành (giá dự kiến do máy chủ tính)
export const POST = handle(async (request) => {
  const user = await requireUser(request);
  requireVerifiedEmail(user);
  const input = validateRepairInput(await readJson(request));
  await rateLimit(`repair:${user.uid}`, 5, 60 * 60 * 1000); // tối đa 5 yêu cầu / giờ
  const id = await createRepair(user, input);
  return json({ id }, 201);
});
