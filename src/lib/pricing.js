// Tính tiền từng dòng đơn hàng – dùng chung cho máy chủ (đơn thật) và chế độ demo.
// Giá luôn lấy từ dữ liệu sản phẩm, không tin giá trình duyệt gửi lên.
import { applySale, flashInfo, saleKey, saleStatus, warrantyFor } from "./sale";

export class PricingError extends Error {}

/** Giảm giá khi mua <childId> kèm <parent> (0 nếu không có ưu đãi). */
export function bundleDiscount(parent, childId) {
  const b = (parent?.bundles ?? []).find((x) => x.id === childId);
  return b ? Math.max(0, Number(b.discount) || 0) : 0;
}

/**
 * @param items [{ id, qty, with? }] – with: mã sản phẩm chính nếu đây là món "mua kèm giá ưu đãi"
 * @param byId  { [id]: product thô trong cơ sở dữ liệu }
 * @returns {{ lines, stockUse: Map<id, qty>, flashUse: Map<id, qty> }}
 */
export function priceLines(items, byId) {
  const stockUse = new Map();
  const flashUse = new Map();
  // Số lượng sản phẩm chính (không phải món mua kèm) để giới hạn số món được ưu đãi
  const mainQty = new Map();
  for (const i of items) if (!i.with) mainQty.set(i.id, (mainQty.get(i.id) ?? 0) + i.qty);
  const bundleUsed = new Map();

  const lines = items.map((i) => {
    const raw = byId[i.id];
    if (!raw) throw new PricingError("Có sản phẩm không còn bán, vui lòng cập nhật giỏ hàng.");
    const p = applySale({ id: i.id, ...raw });
    let price = Number(p.price) || 0;
    let bundleOf = null;

    if (i.with) {
      const discount = bundleDiscount(byId[i.with], i.id);
      const parentQty = mainQty.get(i.with) ?? 0;
      const used = bundleUsed.get(i.with) ?? 0;
      if (!discount || parentQty === 0) {
        throw new PricingError(`Ưu đãi mua kèm "${p.name}" không còn áp dụng, vui lòng cập nhật giỏ hàng.`);
      }
      if (used + i.qty > parentQty) {
        throw new PricingError(`Mỗi sản phẩm chính chỉ được mua kèm 1 "${p.name}" giá ưu đãi.`);
      }
      bundleUsed.set(i.with, used + i.qty);
      price = Math.max(0, price - discount);
      bundleOf = i.with;
    }

    stockUse.set(i.id, (stockUse.get(i.id) ?? 0) + i.qty);
    const flash = flashInfo(raw);
    if (flash && saleStatus(raw.sale) === "active" && flash.left > 0) {
      flashUse.set(i.id, (flashUse.get(i.id) ?? 0) + i.qty);
    }
    return { id: i.id, name: p.name, price, qty: i.qty, warranty: warrantyFor(p), ...(bundleOf ? { bundleOf } : {}) };
  });

  for (const [id, qty] of stockUse) {
    const stock = Number(byId[id].stock) || 0;
    if (stock < qty) throw new PricingError(`"${byId[id].name}" chỉ còn ${stock} sản phẩm.`);
  }
  for (const [id, qty] of flashUse) {
    const { left } = flashInfo(byId[id]);
    if (qty > left) throw new PricingError(`"${byId[id].name}" chỉ còn ${left} suất flash sale.`);
  }
  return { lines, stockUse, flashUse };
}

/** Cập nhật số suất flash sale đã bán của đợt hiện tại ({} nếu không mua suất flash sale nào). */
export function flashUpdate(raw, flashQty) {
  if (!(flashQty > 0)) return {};
  const key = saleKey(raw.sale);
  const prev = raw.saleSoldKey === key ? Number(raw.saleSold) || 0 : 0;
  return { saleSold: prev + flashQty, saleSoldKey: key };
}
