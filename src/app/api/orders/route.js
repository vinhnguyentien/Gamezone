import { handle, json, readJson, requireUser } from "@/lib/server/http";
import { createOrder, validateOrderInput } from "@/lib/server/orders";

// POST /api/orders – tạo đơn hàng (giá và tồn kho do máy chủ tính)
export const POST = handle(async (request) => {
  const user = await requireUser(request);
  const input = validateOrderInput(await readJson(request));
  const id = await createOrder(user, input);
  return json({ id }, 201);
});
