import { handle, json, readJson, requireUser } from "@/lib/server/http";
import { createOrder, validateOrderInput } from "@/lib/server/orders";
import { notifyOrderThanks } from "@/lib/server/notify";

// POST /api/orders – tạo đơn hàng (giá và tồn kho do máy chủ tính)
export const POST = handle(async (request) => {
  const user = await requireUser(request);
  const input = validateOrderInput(await readJson(request));
  const id = await createOrder(user, input);
  // VNPay: chờ thanh toán xong mới gửi tin cảm ơn
  if (input.paymentMethod !== "vnpay") await notifyOrderThanks(id, "placed");
  return json({ id }, 201);
});
