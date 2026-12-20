import { handle, json, readJson, requireUser, withRole } from "@/lib/server/http";
import { updateRepair } from "@/lib/server/repairs";
import { rateLimit } from "@/lib/server/rateLimit";

// POST /api/repairs/:id – quản trị viên / nhân viên cập nhật trạng thái/báo giá; khách tự hủy yêu cầu của mình
export const POST = handle(async (request, { params }) => {
  const user = await withRole(await requireUser(request));
  if (!user.isTeam) await rateLimit(`repair-update:${user.uid}`, 10, 10 * 60 * 1000);
  const { id } = await params;
  await updateRepair(user, id, await readJson(request));
  return json({ ok: true });
});
