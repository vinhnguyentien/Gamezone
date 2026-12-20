import { handle, json, readJson, requireUser, withRole } from "@/lib/server/http";
import { changeOrderStatus } from "@/lib/server/orders";
import { rateLimit } from "@/lib/server/rateLimit";

// POST /api/orders/:id/status – quản trị viên / nhân viên đổi trạng thái, khách tự hủy đơn của mình
export const POST = handle(async (request, { params }) => {
  const user = await withRole(await requireUser(request));
  if (!user.isTeam) await rateLimit(`status:${user.uid}`, 10, 10 * 60 * 1000);
  const { id } = await params;
  const { status } = await readJson(request);
  await changeOrderStatus(user, id, status);
  return json({ ok: true });
});
