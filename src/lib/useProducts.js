"use client";

import { useEffect, useState } from "react";
import { getProducts } from "./store";

/** Hook tải danh sách sản phẩm. Gọi reload() để tải lại. */
export function useProducts({ raw = false } = {}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let alive = true;
    getProducts({ raw })
      .then((p) => alive && setProducts(p))
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [version, raw]);

  return { products, loading, error, reload: () => setVersion((v) => v + 1) };
}
