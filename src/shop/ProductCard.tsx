import { Heart, Plus, Search, Star } from "lucide-react";
import type { Product, Review, StoreSettings } from "../types";

type ProductCardProps = {
  product: Product;
  settings: StoreSettings;
  reviews?: Review[];
  wished: boolean;
  onOpen: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onWish: (id: string) => void;
  onAdd: (product: Product) => void;
};

export function formatPrice(value: number, settings: StoreSettings) {
  return `${settings.currencySymbol}${value.toLocaleString("en-BD")}`;
}

export default function ProductCard({
  product,
  settings,
  reviews = [],
  wished,
  onOpen,
  onQuickView,
  onWish,
  onAdd,
}: ProductCardProps) {
  const discount = product.salePrice
    ? Math.round((1 - product.salePrice / product.price) * 100)
    : 0;
  const stockLabel =
    product.stock === 0
      ? "Out of stock"
      : product.stock === null
        ? "Availability to be confirmed"
        : "In stock";
  const canAddToCart =
    product.stock !== 0 && (product.sample || product.stock !== null);
  const isNew =
    Number.isFinite(Date.parse(product.createdAt)) &&
    Date.now() - Date.parse(product.createdAt) <= 45 * 24 * 60 * 60 * 1000;
  const approvedReviews = reviews.filter(
    (review) =>
      review.productId === product.id && review.approved && !review.sample,
  );
  const rating = approvedReviews.length
    ? approvedReviews.reduce((sum, review) => sum + review.rating, 0) /
      approvedReviews.length
    : null;

  return (
    <article className="product-card">
      <div className="product-card__media">
        <button
          className="product-card__image"
          onClick={() => onOpen(product)}
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.images[0]?.src}
            alt={product.images[0]?.alt ?? product.name}
            loading="lazy"
          />
        </button>
        <div className="product-card__labels">
          {product.sample && (
            <span className="label label--sample">Sample</span>
          )}
          {isNew && (
            <span className="label label--new">
              {product.sample ? "New sample" : "New"}
            </span>
          )}
          {discount > 0 && (
            <span className="label label--sale">
              {product.sample ? `-${discount}% sample` : `-${discount}%`}
            </span>
          )}
          {product.bestSelling && !product.sample && (
            <span className="label label--feature">Best seller</span>
          )}
        </div>
        <button
          className={`product-card__wish${wished ? " is-active" : ""}`}
          onClick={() => onWish(product.id)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          title={wished ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={17} fill={wished ? "currentColor" : "none"} />
        </button>
        <button
          className="product-card__quickview"
          onClick={() => onQuickView(product)}
        >
          <Search size={14} />
          Quick view
        </button>
      </div>
      <div className="product-card__info">
        <span className="product-card__brand">{product.brand}</span>
        <button className="product-card__name" onClick={() => onOpen(product)}>
          {product.name}
        </button>
        {rating !== null && (
          <div
            className="product-card__rating"
            aria-label={`${rating.toFixed(1)} out of 5 from ${approvedReviews.length} approved reviews`}
          >
            <Star size={12} fill="currentColor" />
            <span>{rating.toFixed(1)}</span>
            <small>({approvedReviews.length})</small>
          </div>
        )}
        <div className="product-card__price">
          <strong>
            {formatPrice(product.salePrice ?? product.price, settings)}
          </strong>
          {product.salePrice && (
            <del>{formatPrice(product.price, settings)}</del>
          )}
        </div>
        <div className="product-card__bottom">
          <span className={`stock-note${product.stock === 0 ? " is-out" : ""}`}>
            {stockLabel}
          </span>
          <button
            className="product-card__add"
            onClick={() => onAdd(product)}
            disabled={!canAddToCart}
            aria-label={`Add ${product.name} to cart`}
            title="Add to cart"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
