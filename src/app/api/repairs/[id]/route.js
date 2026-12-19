import { handle, json, readJson, requireUser } from "@/lib/server/http";
import { updateRepair } from "@/lib/server/repairs";
import { rateLimit } from "@/lib/server/rateLimit";

// POST /api/repairs/:id – quản trị viên cập nhật trạng thái/báo giá; khách tự hủy yêu cầu của mình
export const POST = handle(async (request, { params }) => {
  const user = await requireUser(request);
  if (!user.isAdmin) await rateLimit(`repair-update:${user.uid}`, 10, 10 * 60 * 1000);
  const { id } = await params;
  await updateRepair(user, id, await readJson(request));
  return json({ ok: true });
});
