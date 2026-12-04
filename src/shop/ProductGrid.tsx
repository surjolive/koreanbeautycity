import { ShoppingBag } from "lucide-react";
import type { Product, Review, StoreSettings } from "../types";
import ProductCard from "./ProductCard";

type ProductGridProps = {
  products: Product[];
  settings: StoreSettings;
  reviews?: Review[];
  wishlist: string[];
  loading?: boolean;
  onOpen: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onWish: (id: string) => void;
  onAdd: (product: Product) => void;
};

export default function ProductGrid({
  products,
  settings,
  reviews = [],
  wishlist,
  loading = false,
  onOpen,
  onQuickView,
  onWish,
  onAdd,
}: ProductGridProps) {
  if (loading)
    return (
      <div className="product-grid">
        {Array.from({ length: 8 }, (_, index) => (
          <div className="product-skeleton" key={index}>
            <div />
            <span />
            <span />
          </div>
        ))}
      </div>
    );
  if (!products.length)
    return (
      <div className="shop-empty">
        <span>
          <ShoppingBag size={22} />
        </span>
        <h3>No products found</h3>
        <p>Try changing a filter, or browse all of our catalog preview.</p>
      </div>
    );
  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          settings={settings}
          reviews={reviews}
          wished={wishlist.includes(product.id)}
          onOpen={onOpen}
          onQuickView={onQuickView}
          onWish={onWish}
          onAdd={onAdd}
        />
      ))}
    </div>
  );
}
