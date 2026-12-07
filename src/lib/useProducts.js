"use client";

import { useEffect, useState } from "react";
import { getProducts } from "./store";

/** Hook tải danh sách sản phẩm. Gọi reload() để tải lại. */
export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    getProducts()
      .then((p) => alive && setProducts(p))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [version]);

  return { products, loading, error, reload: () => setVersion((v) => v + 1) };
}
