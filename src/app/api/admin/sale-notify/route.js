import { HttpError, handle, json, readJson, requireUser } from "@/lib/server/http";
import { notifySaleToVips } from "@/lib/server/notify";

// POST /api/admin/sale-notify – quản trị viên lưu đợt giảm giá xong thì báo cho khách thân thiết
export const POST = handle(async (request) => {
  const user = await requireUser(request);
  if (!user.isAdmin) throw new HttpError(403, "Chỉ quản trị viên được gửi thông báo.");
  const { productId } = await readJson(request);
  if (typeof productId !== "string" || !productId) throw new HttpError(400, "Thiếu mã sản phẩm.");
  return json(await notifySaleToVips(productId));
});
