import { handle, json, readJson, requireUser } from "@/lib/server/http";
import { changeOrderStatus } from "@/lib/server/orders";

// POST /api/orders/:id/status – quản trị viên đổi trạng thái, khách tự hủy đơn của mình
export const POST = handle(async (request, { params }) => {
  const user = await requireUser(request);
  const { id } = await params;
  const { status } = await readJson(request);
  await changeOrderStatus(user, id, status);
  return json({ ok: true });
});
