import type { CartLine, Product, StoreSettings } from "../types";
import { readLocal, writeLocal } from "../utils/storage";
import { formatPrice } from "./ProductCard";

export function productPrice(product: Product): number {
  return product.salePrice ?? product.price;
}

export function cartTotals(lines: CartLine[], products: Product[]) {
  const validLines = lines
    .map((line) => {
      const product = products.find((item) => item.id === line.productId);
      if (
        !product ||
        product.stock === 0 ||
        (!product.sample && product.stock === null)
      )
        return null;
      const quantity = Math.max(
        1,
        product.stock === null
          ? line.quantity
          : Math.min(line.quantity, product.stock),
      );
      return { line: { ...line, quantity }, product };
    })
    .filter((item): item is { line: CartLine; product: Product } =>
      Boolean(item),
    );
  const subtotal = validLines.reduce(
    (sum, item) => sum + productPrice(item.product) * item.line.quantity,
    0,
  );
  return { validLines, subtotal };
}

export function readCart(): CartLine[] {
  return readLocal<CartLine[]>("shop:cart", []);
}

export function saveCart(lines: CartLine[]): void {
  writeLocal("shop:cart", lines);
}

export function priceLabel(product: Product, settings: StoreSettings): string {
  return formatPrice(productPrice(product), settings);
}
