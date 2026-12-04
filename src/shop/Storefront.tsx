import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ArrowDownWideNarrow,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import StoreHeader, { type ShopSuggestion } from "./StoreHeader";
import ProductGrid from "./ProductGrid";
import { formatPrice } from "./ProductCard";
import ProductReviews from "./ProductReviews";
import { CartDrawer, CheckoutPage } from "./StorePanels";
import ShopAdmin from "./ShopAdmin";
import { cartTotals, productPrice, readCart, saveCart } from "./utils";
import { readLocal, writeLocal } from "../utils/storage";
import type {
  Brand,
  CartLine,
  Category,
  Collection,
  Product,
  Review,
  StoreBanner,
  StoreSettings,
} from "../types";

type StoreData = {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  banners: StoreBanner[];
  collections: Collection[];
  reviews: Review[];
};
type AccountProfile = {
  name: string;
  email: string;
  phone: string;
  addresses: string[];
  preferences: string[];
};
const emptyData: StoreData = {
  products: [],
  categories: [],
  brands: [],
  banners: [],
  collections: [],
  reviews: [],
};
const defaultSettings: StoreSettings = {
  storeName: "Korean Beauty City",
  shortName: "KBC",
  tagline: "Your Destination for Korean Beauty & Skincare.",
  description: "",
  canonicalUrl: "https://koreanbeautycity.com",
  githubRepository: "",
  currency: "BDT",
  currencySymbol: "৳",
  shippingEstimate:
    "Shipping is calculated by the store team after order review.",
  shippingPolicy: "",
  returnPolicy: "",
  refundPolicy: "",
  contactEmail: "",
  logo: "/logo.svg",
  favicon: "/favicon.svg",
  sampleCatalog: true,
  newsletterEnabled: false,
  defaultTheme: "light",
};

function PageTitle({
  eyebrow,
  title,
  headingLevel = "h2",
  note,
  action,
  onAction,
}: {
  eyebrow?: string;
  title: string;
  headingLevel?: "h1" | "h2";
  note?: string;
  action?: string;
  onAction?: () => void;
}) {
  const Heading = headingLevel;
  return (
    <div className="store-page-title">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <Heading>{title}</Heading>
        {note && <p>{note}</p>}
      </div>
      {action && (
        <button className="text-link" onClick={onAction}>
          {action}
          <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

function ProductSection({
  title,
  note,
  products,
  reviews,
  loading,
  settings,
  wishlist,
  onOpen,
  onQuickView,
  onWish,
  onAdd,
  action,
  onAction,
}: {
  title: string;
  note?: string;
  products: Product[];
  reviews: Review[];
  loading?: boolean;
  settings: StoreSettings;
  wishlist: string[];
  onOpen: (product: Product) => void;
  onQuickView: (product: Product) => void;
  onWish: (id: string) => void;
  onAdd: (product: Product) => void;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <section className="store-section">
      <PageTitle
        title={title}
        note={note}
        action={action}
        onAction={onAction}
      />
      <ProductGrid
        products={products}
        reviews={reviews}
        loading={loading}
        settings={settings}
        wishlist={wishlist}
        onOpen={onOpen}
        onQuickView={onQuickView}
        onWish={onWish}
        onAdd={onAdd}
      />
    </section>
  );
}

function NoticePage({
  title,
  children,
  onBack,
}: {
  title: string;
  children: ReactNode;
  onBack: () => void;
}) {
  return (
    <section className="notice-page">
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={15} />
        Back to shopping
      </button>
      <span className="eyebrow">Korean Beauty City</span>
      <h1>{title}</h1>
      <div>{children}</div>
    </section>
  );
}

function ProductQuickView({
  product,
  settings,
  reviews,
  wished,
  onClose,
  onOpen,
  onAdd,
  onWish,
}: {
  product: Product;
  settings: StoreSettings;
  reviews: Review[];
  wished: boolean;
  onClose: () => void;
  onOpen: () => void;
  onAdd: (product: Product) => void;
  onWish: (id: string) => void;
}) {
  const [variation, setVariation] = useState(
    product.variations[0]?.options[0] ?? "",
  );
  const approvedReviews = reviews.filter(
    (review) =>
      review.productId === product.id && review.approved && !review.sample,
  );
  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="quick-view"
        role="dialog"
        aria-modal="true"
        aria-label={`Quick view: ${product.name}`}
      >
        <button
          className="quick-view__close"
          onClick={onClose}
          aria-label="Close quick view"
        >
          <X size={19} />
        </button>
        <div className="quick-view__image">
          <img
            src={product.images[0]?.src}
            alt={product.images[0]?.alt ?? product.name}
          />
        </div>
        <div className="quick-view__details">
          <span className="eyebrow">
            {product.brand} · {product.category}
          </span>
          <h2>{product.name}</h2>
          <div className="quick-view__price">
            <strong>{formatPrice(productPrice(product), settings)}</strong>
            {product.salePrice && (
              <del>{formatPrice(product.price, settings)}</del>
            )}
          </div>
          {approvedReviews.length > 0 && (
            <span className="verified-rating">
              <Star size={14} fill="currentColor" />
              {(
                approvedReviews.reduce(
                  (sum, review) => sum + review.rating,
                  0,
                ) / approvedReviews.length
              ).toFixed(1)}{" "}
              ({approvedReviews.length})
            </span>
          )}
          <p>{product.description}</p>
          {product.sample && (
            <div className="sample-warning">
              Sample catalog item. Product details, price, and availability are
              illustrative, not an offer for sale.
            </div>
          )}
          {product.variations.map((item) => (
            <label className="product-option" key={item.type}>
              {item.type}
              <select
                value={variation}
                onChange={(event) => setVariation(event.target.value)}
              >
                {item.options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          ))}
          <p className="availability-note">
            {product.stock === null
              ? "Availability to be confirmed"
              : product.stock === 0
                ? "Currently out of stock"
                : `${product.stock} in stock`}
          </p>
          <div className="quick-view__actions">
            <button
              className="button button--primary"
              onClick={() =>
                onAdd({
                  ...product,
                  variations: variation
                    ? [{ type: "Option", options: [variation] }]
                    : [],
                })
              }
              disabled={
                product.stock === 0 ||
                (!product.sample && product.stock === null)
              }
            >
              <ShoppingBag size={15} />
              Add to bag
            </button>
            <button
              className={`icon-button wishlist-action${wished ? " is-active" : ""}`}
              onClick={() => onWish(product.id)}
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Heart size={18} fill={wished ? "currentColor" : "none"} />
            </button>
          </div>
          <button className="text-link" onClick={onOpen}>
            View full product details <ArrowRight size={14} />
          </button>
        </div>
      </section>
    </div>
  );
}

function CatalogFilters({
  categories,
  brands,
  selectedCategory,
  selectedBrand,
  maxPrice,
  minPrice,
  discountOnly,
  availability,
  skinType,
  minRating,
  hasRatings,
  mobileOpen,
  onCategory,
  onBrand,
  onMaxPrice,
  onMinPrice,
  onDiscount,
  onAvailability,
  onSkinType,
  onMinRating,
  onClear,
}: {
  categories: Category[];
  brands: Brand[];
  selectedCategory: string;
  selectedBrand: string;
  maxPrice: string;
  minPrice: string;
  discountOnly: boolean;
  availability: string;
  skinType: string;
  minRating: string;
  hasRatings: boolean;
  mobileOpen: boolean;
  onCategory: (value: string) => void;
  onBrand: (value: string) => void;
  onMaxPrice: (value: string) => void;
  onMinPrice: (value: string) => void;
  onDiscount: (value: boolean) => void;
  onAvailability: (value: string) => void;
  onSkinType: (value: string) => void;
  onMinRating: (value: string) => void;
  onClear: () => void;
}) {
  return (
    <aside className={`catalog-filters${mobileOpen ? " is-open" : ""}`}>
      <div className="catalog-filters__heading">
        <strong>Filter</strong>
        <button className="text-link" onClick={onClear}>
          Clear all
        </button>
      </div>
      <label>
        Category
        <select
          value={selectedCategory}
          onChange={(event) => onCategory(event.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Brand
        <select
          value={selectedBrand}
          onChange={(event) => onBrand(event.target.value)}
        >
          <option value="">All brands</option>
          {brands.map((brand) => (
            <option key={brand.id}>{brand.name}</option>
          ))}
        </select>
      </label>
      <label>
        Minimum price
        <input
          type="number"
          min="0"
          value={minPrice}
          onChange={(event) => onMinPrice(event.target.value)}
          placeholder="No minimum"
        />
      </label>
      <label>
        Maximum price
        <input
          type="number"
          min="0"
          value={maxPrice}
          onChange={(event) => onMaxPrice(event.target.value)}
          placeholder="No limit"
        />
      </label>
      <label className="filter-check">
        <input
          type="checkbox"
          checked={discountOnly}
          onChange={(event) => onDiscount(event.target.checked)}
        />
        On offer
      </label>
      <label>
        Availability
        <select
          value={availability}
          onChange={(event) => onAvailability(event.target.value)}
        >
          <option value="all">Any status</option>
          <option value="in-stock">In stock (verified)</option>
          <option value="out-of-stock">Out of stock</option>
          <option value="unverified">Not confirmed</option>
        </select>
      </label>
      <label>
        Skin type
        <select
          value={skinType}
          onChange={(event) => onSkinType(event.target.value)}
        >
          <option value="">Any skin type</option>
          {["Normal", "Dry", "Oily", "Combination", "Sensitive"].map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </label>
      {hasRatings ? (
        <label>
          Minimum rating
          <select
            value={minRating}
            onChange={(event) => onMinRating(event.target.value)}
          >
            <option value="">Any rating</option>
            <option value="3">3 stars and up</option>
            <option value="4">4 stars and up</option>
            <option value="5">5 stars</option>
          </select>
        </label>
      ) : (
        <p className="filter-note">
          Rating filters appear after approved reviews are published.
        </p>
      )}
    </aside>
  );
}

export default function Storefront() {
  const [data, setData] = useState<StoreData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<StoreSettings>(defaultSettings);
  const [path, setPath] = useState(() => {
    const redirect = new URLSearchParams(window.location.search).get(
      "redirect",
    );
    if (redirect?.startsWith("/") && !redirect.startsWith("//")) {
      const restored = new URL(redirect, window.location.origin);
      window.history.replaceState(
        {},
        "",
        `${restored.pathname}${restored.search}${restored.hash}`,
      );
      return restored.pathname.replace(/\/$/, "") || "/";
    }
    return window.location.pathname.replace(/\/$/, "") || "/";
  });
  const [query, setQuery] = useState(
    () => new URLSearchParams(window.location.search).get("q") ?? "",
  );
  const [cart, setCart] = useState<CartLine[]>(readCart);
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readLocal<string[]>("shop:wishlist", []),
  );
  const [recent, setRecent] = useState<string[]>(() =>
    readLocal<string[]>("shop:recent", []),
  );
  const [profile, setProfile] = useState<AccountProfile>(() =>
    readLocal<AccountProfile>("shop:profile", {
      name: "",
      email: "",
      phone: "",
      addresses: [],
      preferences: [],
    }),
  );
  const [accountMode, setAccountMode] = useState<"signin" | "signup" | "profile">(
    () => (readLocal<boolean>("shop:account-active", false) ? "profile" : "signin"),
  );
  const [accountName, setAccountName] = useState("");
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPhone, setAccountPhone] = useState("");
  const [accountMessage, setAccountMessage] = useState("");
  const [dark, setDark] = useState(
    () => readLocal<string>("shop:theme", "light") === "dark",
  );
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [detailVariation, setDetailVariation] = useState("");
  const [detailImageIndex, setDetailImageIndex] = useState(0);
  const [toast, setToast] = useState("");
  const [sort, setSort] = useState("featured");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterBrand, setFilterBrand] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [discountOnly, setDiscountOnly] = useState(false);
  const [availability, setAvailability] = useState("all");
  const [skinType, setSkinType] = useState("");
  const [minRating, setMinRating] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [newsletter, setNewsletter] = useState("");
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const files = [
          "products",
          "categories",
          "brands",
          "banners",
          "collections",
          "reviews",
        ] as const;
        const values = await Promise.all(
          files.map(async (file) => {
            const response = await fetch(`/data/${file}.json`);
            if (!response.ok) throw new Error(`Could not load ${file}.json`);
            return response.json();
          }),
        );
        setData({
          products:
            readLocal<Product[] | null>("draft:products", null) ?? values[0],
          categories:
            readLocal<Category[] | null>("draft:categories", null) ?? values[1],
          brands: readLocal<Brand[] | null>("draft:brands", null) ?? values[2],
          banners:
            readLocal<StoreBanner[] | null>("draft:banners", null) ?? values[3],
          collections:
            readLocal<Collection[] | null>("draft:collections", null) ??
            values[4],
          reviews: values[5],
        });
        const settingsResponse = await fetch("/data/store-settings.json");
        if (settingsResponse.ok) {
          const publishedSettings =
            (await settingsResponse.json()) as StoreSettings;
          setSettings(
            readLocal<StoreSettings | null>("draft:settings", null) ??
              publishedSettings,
          );
        }
      } catch (error) {
        console.error("Store catalog could not be loaded.", error);
        setToast(
          "The catalog could not be loaded. Check the repository data files.",
        );
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPath(window.location.pathname.replace(/\/$/, "") || "/");
      setQuery(new URLSearchParams(window.location.search).get("q") ?? "");
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    writeLocal("shop:theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape") {
        setQuickProduct(null);
        setShowCart(false);
        setShowAdmin(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const product = data.products.find(
      (item) => path === `/product/${item.slug}`,
    );
    const category = data.categories.find(
      (item) => path === `/category/${item.slug}`,
    );
    const title = product
      ? `${product.name} | ${settings.storeName}`
      : category
        ? `${category.name} | ${settings.storeName}`
        : "Korean Beauty City | Korean Skincare, Makeup & Beauty Products";
    const description = product
      ? product.sample
        ? `${product.name}: catalog preview listing. Product information, price, and availability are illustrative and not an offer for sale.`
        : product.description
      : (category?.description ??
        "Shop Korean Beauty City for Korean skincare, cosmetics, ladies makeup, haircare, beauty essentials, and premium beauty products.");
    const canonicalUrl = `${settings.canonicalUrl}${path === "/" ? "/" : path}`;
    const socialImage = `${settings.canonicalUrl}${product?.images[0]?.src ?? "/assets/banners/beauty-shopping.svg"}`;
    document.title = title;
    const descriptionMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    if (descriptionMeta) descriptionMeta.content = description;
    const openGraphTitle = document.querySelector<HTMLMetaElement>(
      'meta[property="og:title"]',
    );
    if (openGraphTitle) openGraphTitle.content = title;
    const openGraphDescription = document.querySelector<HTMLMetaElement>(
      'meta[property="og:description"]',
    );
    if (openGraphDescription) openGraphDescription.content = description;
    const twitterTitle = document.querySelector<HTMLMetaElement>(
      'meta[name="twitter:title"]',
    );
    if (twitterTitle) twitterTitle.content = title;
    const twitterDescription = document.querySelector<HTMLMetaElement>(
      'meta[name="twitter:description"]',
    );
    if (twitterDescription) twitterDescription.content = description;
    const openGraphUrl = document.querySelector<HTMLMetaElement>(
      'meta[property="og:url"]',
    );
    if (openGraphUrl) openGraphUrl.content = canonicalUrl;
    const openGraphImage = document.querySelector<HTMLMetaElement>(
      'meta[property="og:image"]',
    );
    if (openGraphImage) openGraphImage.content = socialImage;
    const twitterImage = document.querySelector<HTMLMetaElement>(
      'meta[name="twitter:image"]',
    );
    if (twitterImage) twitterImage.content = socialImage;
    const robots = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    if (robots)
      robots.content =
        product?.sample ||
        ["/search", "/cart", "/checkout", "/account", "/wishlist"].includes(
          path,
        )
          ? "noindex,nofollow"
          : "index,follow";
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (canonical) canonical.href = canonicalUrl;
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (favicon) favicon.href = settings.favicon;
    const schema = document.querySelector<HTMLScriptElement>("#store-schema");
    if (schema)
      schema.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            name: settings.storeName,
            url: settings.canonicalUrl,
            logo: `${settings.canonicalUrl}/logo.svg`,
            description: settings.description,
          },
          {
            "@type": "WebSite",
            name: settings.storeName,
            url: settings.canonicalUrl,
            potentialAction: {
              "@type": "SearchAction",
              target: `${settings.canonicalUrl}/search?q={search_term_string}`,
              "query-input": "required name=search_term_string",
            },
          },
        ],
      });
    const productSchema =
      document.querySelector<HTMLScriptElement>("#product-schema");
    if (productSchema) {
      const verifiedProduct =
        product &&
        product.published &&
        !product.sample &&
        product.stock !== null;
      productSchema.textContent = verifiedProduct
        ? JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            image: product.images.map(
              (image) => `${settings.canonicalUrl}${image.src}`,
            ),
            description: product.description,
            brand: { "@type": "Brand", name: product.brand },
            offers: {
              "@type": "Offer",
              priceCurrency: product.currency,
              price: productPrice(product),
              availability:
                product.stock && product.stock > 0
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
              url: `${settings.canonicalUrl}/product/${product.slug}`,
            },
          })
        : "";
    }
    const breadcrumbSchema =
      document.querySelector<HTMLScriptElement>("#breadcrumb-schema");
    if (breadcrumbSchema) {
      breadcrumbSchema.textContent = product
        ? JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: settings.canonicalUrl,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: product.category,
                item: `${settings.canonicalUrl}/category/${data.categories.find((item) => item.name === product.category)?.slug ?? "skincare"}`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: product.name,
                item: `${settings.canonicalUrl}/product/${product.slug}`,
              },
            ],
          })
        : "";
    }
  }, [path, data.products, data.categories, settings]);

  const publishedProducts = useMemo(
    () => data.products.filter((product) => product.published),
    [data.products],
  );
  const categories = data.categories;
  const brands = data.brands;
  const banner = data.banners[0];
  const cartCount = cartTotals(cart, publishedProducts).validLines.reduce(
    (sum, { line }) => sum + line.quantity,
    0,
  );
  const hasRatings = data.reviews.some(
    (review) => review.approved && !review.sample,
  );
  const hasBestSellingData = publishedProducts.some(
    (product) => product.bestSelling && !product.sample,
  );

  function navigate(nextPath: string) {
    window.history.pushState({}, "", nextPath);
    const url = new URL(nextPath, window.location.origin);
    setPath(url.pathname.replace(/\/$/, "") || "/");
    setQuery(url.searchParams.get("q") ?? "");
    setMobileFiltersOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const searchSuggestions = useMemo<ShopSuggestion[]>(() => {
    const term = query.trim().toLowerCase();
    if (term.length < 2) return [];
    const productMatches = publishedProducts
      .filter((product) =>
        [
          product.name,
          product.brand,
          product.category,
          product.subcategory,
          product.description,
          ...product.tags,
        ]
          .join(" ")
          .toLowerCase()
          .includes(term),
      )
      .slice(0, 4)
      .map((product) => ({
        id: product.id,
        label: product.name,
        detail: `${product.brand} · ${product.category}`,
        image: product.images[0]?.src ?? "",
        path: `/product/${product.slug}`,
      }));
    const categoryMatches = categories
      .filter((category) => category.name.toLowerCase().includes(term))
      .slice(0, 2)
      .map((category) => ({
        id: category.id,
        label: category.name,
        detail: "Shop category",
        image: category.banner,
        path: `/category/${category.slug}`,
      }));
    const brandMatches = brands
      .filter((brand) => brand.name.toLowerCase().includes(term))
      .slice(0, 1)
      .map((brand) => ({
        id: brand.id,
        label: brand.name,
        detail: "Brand",
        image: brand.logo,
        path: `/brands?brand=${encodeURIComponent(brand.name)}`,
      }));
    return [...productMatches, ...categoryMatches, ...brandMatches].slice(0, 6);
  }, [query, publishedProducts, categories, brands]);

  const currentCategory = path.startsWith("/category/")
    ? categories.find((category) => category.slug === path.split("/").pop())
    : undefined;
  const searchTerm = path === "/search" ? query.trim().toLowerCase() : "";
  const filteredProducts = useMemo(() => {
    let result = [...publishedProducts];
    const categorySlug = currentCategory?.slug ?? filterCategory;
    const subcategoryParam = new URLSearchParams(window.location.search).get(
      "subcategory",
    );
    if (categorySlug) {
      const category = categories.find((item) => item.slug === categorySlug);
      result = result.filter(
        (product) =>
          category &&
          product.category.toLowerCase() === category.name.toLowerCase(),
      );
    }
    if (subcategoryParam)
      result = result.filter(
        (product) =>
          product.subcategory.toLowerCase() === subcategoryParam.toLowerCase(),
      );
    if (filterBrand)
      result = result.filter((product) => product.brand === filterBrand);
    if (minPrice)
      result = result.filter(
        (product) => productPrice(product) >= Number(minPrice),
      );
    if (maxPrice)
      result = result.filter(
        (product) => productPrice(product) <= Number(maxPrice),
      );
    if (discountOnly)
      result = result.filter((product) => product.salePrice !== null);
    if (availability === "in-stock")
      result = result.filter(
        (product) => product.stock !== null && product.stock > 0,
      );
    if (availability === "out-of-stock")
      result = result.filter((product) => product.stock === 0);
    if (availability === "unverified")
      result = result.filter((product) => product.stock === null);
    if (skinType)
      result = result.filter((product) => product.skinTypes.includes(skinType));
    if (minRating)
      result = result.filter((product) => {
        const approved = data.reviews.filter(
          (review) =>
            review.productId === product.id &&
            review.approved &&
            !review.sample,
        );
        return (
          approved.length > 0 &&
          approved.reduce((sum, review) => sum + review.rating, 0) /
            approved.length >=
            Number(minRating)
        );
      });
    if (searchTerm)
      result = result.filter((product) =>
        [
          product.name,
          product.brand,
          product.category,
          product.subcategory,
          product.description,
          ...product.tags,
        ]
          .join(" ")
          .toLowerCase()
          .includes(searchTerm),
      );
    if (path === "/wishlist")
      result = result.filter((product) => wishlist.includes(product.id));
    if (path === "/brands") {
      const brandParam = new URLSearchParams(window.location.search).get(
        "brand",
      );
      if (brandParam)
        result = result.filter((product) => product.brand === brandParam);
    }
    if (sort === "price-low")
      result.sort((a, b) => productPrice(a) - productPrice(b));
    else if (sort === "price-high")
      result.sort((a, b) => productPrice(b) - productPrice(a));
    else if (sort === "latest")
      result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (sort === "featured")
      result.sort((a, b) => Number(b.featured) - Number(a.featured));
    else if (sort === "highest-rated")
      result.sort((a, b) => {
        const average = (productId: string) => {
          const approved = data.reviews.filter(
            (review) =>
              review.productId === productId &&
              review.approved &&
              !review.sample,
          );
          return approved.length
            ? approved.reduce((sum, review) => sum + review.rating, 0) /
                approved.length
            : 0;
        };
        return average(b.id) - average(a.id);
      });
    return result;
  }, [
    publishedProducts,
    currentCategory,
    filterCategory,
    categories,
    filterBrand,
    minPrice,
    maxPrice,
    discountOnly,
    availability,
    skinType,
    minRating,
    data.reviews,
    searchTerm,
    path,
    wishlist,
    sort,
  ]);

  function addToCart(
    product: Product,
    quantity = path.startsWith("/product/") ? detailQuantity : 1,
    selectedVariation = path.startsWith("/product/") ? detailVariation : "",
  ) {
    if (product.stock === 0 || (!product.sample && product.stock === null)) {
      setToast("Verified stock is required before this item can be ordered.");
      window.setTimeout(() => setToast(""), 3500);
      return;
    }
    const variation =
      selectedVariation ||
      (product.variations.length === 1 &&
      product.variations[0].options.length === 1
        ? product.variations[0].options[0]
        : "");
    setCart((current) => {
      const found = current.find(
        (line) => line.productId === product.id && line.variation === variation,
      );
      const safeQuantity =
        product.stock === null ? quantity : Math.min(quantity, product.stock);
      const next = found
        ? current.map((line) =>
            line.productId === product.id && line.variation === variation
              ? {
                  ...line,
                  quantity: Math.min(
                    line.quantity + safeQuantity,
                    product.stock ?? Number.MAX_SAFE_INTEGER,
                  ),
                }
              : line,
          )
        : [
            ...current,
            {
              productId: product.id,
              quantity: safeQuantity,
              variation: variation || undefined,
            },
          ];
      saveCart(next);
      return next;
    });
    setToast(
      product.sample
        ? "Added to your local bag. Sample item only; not available for purchase."
        : "Added to your bag.",
    );
    window.setTimeout(() => setToast(""), 3500);
  }

  function updateQuantity(productId: string, quantity: number) {
    if (quantity < 1) {
      removeCartItem(productId);
      return;
    }
    const product = publishedProducts.find((item) => item.id === productId);
    const capped = product?.stock
      ? Math.min(quantity, product.stock)
      : quantity;
    setCart((current) => {
      const next = current.map((line) =>
        line.productId === productId ? { ...line, quantity: capped } : line,
      );
      saveCart(next);
      return next;
    });
  }

  function removeCartItem(productId: string) {
    setCart((current) => {
      const next = current.filter((line) => line.productId !== productId);
      saveCart(next);
      return next;
    });
  }

  function toggleWishlist(productId: string) {
    setWishlist((current) => {
      const next = current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [productId, ...current];
      writeLocal("shop:wishlist", next);
      return next;
    });
  }

  function updateProducts(value: Product[]) {
    setData((current) => ({ ...current, products: value }));
    writeLocal("draft:products", value);
  }
  function updateCategories(value: Category[]) {
    setData((current) => ({ ...current, categories: value }));
    writeLocal("draft:categories", value);
  }
  function updateBrands(value: Brand[]) {
    setData((current) => ({ ...current, brands: value }));
    writeLocal("draft:brands", value);
  }
  function updateCollections(value: Collection[]) {
    setData((current) => ({ ...current, collections: value }));
    writeLocal("draft:collections", value);
  }
  function updateBanners(value: StoreBanner[]) {
    setData((current) => ({ ...current, banners: value }));
    writeLocal("draft:banners", value);
  }
  function updateSettings(value: StoreSettings) {
    setSettings(value);
    writeLocal("draft:settings", value);
  }

  function openProduct(product: Product) {
    setDetailQuantity(1);
    setDetailVariation(product.variations[0]?.options[0] ?? "");
    setDetailImageIndex(0);
    const next = [
      product.id,
      ...recent.filter((id) => id !== product.id),
    ].slice(0, 8);
    setRecent(next);
    writeLocal("shop:recent", next);
    navigate(`/product/${product.slug}`);
  }

  const gridProps = {
    settings,
    reviews: data.reviews,
    wishlist,
    loading,
    onOpen: openProduct,
    onQuickView: setQuickProduct,
    onWish: toggleWishlist,
    onAdd: addToCart,
  };
  const runSearch = () =>
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  const clearFilters = () => {
    setFilterCategory("");
    setFilterBrand("");
    setMinPrice("");
    setMaxPrice("");
    setDiscountOnly(false);
    setAvailability("all");
    setSkinType("");
    setMinRating("");
  };

  function saveNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = readLocal<string[]>("shop:newsletter-drafts", []);
    writeLocal("shop:newsletter-drafts", [
      ...new Set([...values, newsletter.trim()]),
    ]);
    setNewsletterMessage(
      "Saved in this browser only. No email was sent or subscribed.",
    );
    setNewsletter("");
  }

  function saveProfile<K extends keyof AccountProfile>(
    key: K,
    value: AccountProfile[K],
  ) {
    const next = { ...profile, [key]: value };
    setProfile(next);
    writeLocal("shop:profile", next);
  }

  function submitAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = accountEmail.trim().toLowerCase();

    if (accountMode === "signup") {
      if (profile.email.trim().toLowerCase() === email) {
        setAccountMode("signin");
        setAccountMessage("A local profile already uses this email. Sign in to open it.");
        return;
      }
      const nextProfile: AccountProfile = {
        name: accountName.trim(),
        email,
        phone: accountPhone.trim(),
        addresses: [],
        preferences: [],
      };
      setProfile(nextProfile);
      writeLocal("shop:profile", nextProfile);
      writeLocal("shop:account-active", true);
      setAccountMode("profile");
      setAccountMessage("Local profile created on this device.");
      return;
    }

    if (!profile.email || profile.email.trim().toLowerCase() !== email) {
      setAccountMessage("No saved local profile matches that email. Create a local profile first.");
      return;
    }
    writeLocal("shop:account-active", true);
    setAccountMode("profile");
    setAccountMessage("Local profile opened on this device.");
  }

  function signOutLocalProfile() {
    writeLocal("shop:account-active", false);
    setAccountMode("signin");
    setAccountEmail("");
    setAccountMessage("You are signed out of this browser preview.");
  }

  function renderHome() {
    const arrivals = [...publishedProducts]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 4);
    const saleProducts = publishedProducts
      .filter((product) => product.salePrice !== null)
      .slice(0, 4);
    const skincare = publishedProducts
      .filter((product) => product.category === "Skincare")
      .slice(0, 4);
    const makeup = publishedProducts
      .filter((product) => product.category === "Makeup")
      .slice(0, 4);
    const bestSellers = publishedProducts.filter(
      (product) => product.bestSelling === true && !product.sample,
    );
    const trendingProducts = publishedProducts.filter(
      (product) => product.trending === true && !product.sample,
    );
    const beautyEssentials = publishedProducts
      .filter((product) =>
        [
          "Haircare",
          "Body Care",
          "Beauty Tools",
          "Fragrance",
          "Ladies Accessories",
        ].includes(product.category),
      )
      .slice(0, 4);
    const featuredCollection = data.collections[0];
    return (
      <>
        <section className="shopping-hero">
          <div className="shopping-hero__copy">
            <span className="hero-eyebrow">
              <i />
              {banner?.eyebrow ?? "Korean beauty, thoughtfully chosen"}
            </span>
            <h1>{banner?.title ?? "Discover Your Beauty"}</h1>
            <p>
              {banner?.subtitle ??
                "Explore Korean skincare, beautiful makeup, and everyday beauty essentials."}
            </p>
            <div className="shopping-hero__actions">
              <button
                className="button button--primary"
                onClick={() => navigate("/shop")}
              >
                {banner?.primaryLabel ?? "Shop now"}
                <ArrowRight size={15} />
              </button>
              <button
                className="button button--outline"
                onClick={() => navigate("/collections")}
              >
                {banner?.secondaryLabel ?? "Explore collections"}
              </button>
            </div>
            <div className="hero-footnote">
              <span>YOUR DESTINATION</span>
              <i /> Korean beauty & skincare
            </div>
          </div>
          <div className="shopping-hero__visual">
            <img
              src={banner?.image ?? "/assets/images/skincare-still-life.jpg"}
              alt="Skincare cream jar and serum bottle arranged on marble"
            />
            <div className="hero-seal">
              <span>Daily</span>
              <strong>
                beauty
                <br />
                ritual
              </strong>
              <small>vol. one · Seoul</small>
            </div>
            <div className="hero-image-note">
              A considered edit
              <br />
              <span>for your everyday</span>
            </div>
          </div>
        </section>
        <section className="category-section">
          <PageTitle
            eyebrow="The beauty shelves"
            title="Shop by category"
            note="Start with the ritual, finish with your own point of view."
            action="View all"
            onAction={() => navigate("/collections")}
          />
          <div className="category-cards">
            {categories.map((category, index) => (
              <button
                key={category.id}
                className={`category-card category-card--${index % 4}`}
                onClick={() => navigate(`/category/${category.slug}`)}
              >
                <img src={category.banner} alt="" />
                <span className="category-card__number">0{index + 1}</span>
                <strong>{category.name}</strong>
                <small>{category.children?.length ?? 0} ways to explore</small>
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
        </section>
        <ProductSection
          title="Best sellers"
          note="Sales rankings will appear when verified sales data is available."
          products={bestSellers}
          {...gridProps}
        />
        <section className="store-section">
          <PageTitle
            title="Trending beauty"
            note="Trend rankings appear when verified sales or engagement data is published."
          />
          {trendingProducts.length ? (
            <ProductGrid products={trendingProducts} {...gridProps} />
          ) : (
            <p className="data-caveat">
              No verified trend data is available yet.
            </p>
          )}
        </section>
        <ProductSection
          title="New arrivals"
          note="Recently added items from the sample catalog."
          products={arrivals}
          {...gridProps}
          action="Shop new arrivals"
          onAction={() => navigate("/shop?sort=latest")}
        />
        <section className="editorial-split">
          <div className="editorial-split__visual">
            <img
              src="/assets/images/skin-routine.jpg"
              alt="Hands applying skincare lotion as part of a daily routine"
            />
            <span>THE DAILY RITUAL / 01</span>
          </div>
          <div className="editorial-split__copy">
            <span className="eyebrow">A slower kind of shelf</span>
            <h2>
              Small steps.
              <br />
              <em>Good skin days.</em>
            </h2>
            <p>
              Thoughtful skincare begins with getting to know your routine.
              Browse cleansers, serums, and moisturizers in this sample catalog.
            </p>
            <button
              className="button button--outline"
              onClick={() => navigate("/category/skincare")}
            >
              Explore skincare
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
        <ProductSection
          title="Korean skincare"
          note="Skincare examples · product details and availability are not verified."
          products={skincare}
          {...gridProps}
          action="Shop skincare"
          onAction={() => navigate("/category/skincare")}
        />
        <ProductSection
          title="Makeup essentials"
          note="Sample colors and product names; no brand shade claims are represented."
          products={makeup}
          {...gridProps}
          action="Explore makeup"
          onAction={() => navigate("/category/makeup")}
        />
        <ProductSection
          title="Beauty essentials"
          note="Haircare, body care, fragrance, and accessories from the sample catalog."
          products={beautyEssentials}
          {...gridProps}
          action="Explore essentials"
          onAction={() => navigate("/collections")}
        />
        <ProductSection
          title="Special offers"
          note="Example price reductions only. These are not live sale offers."
          products={saleProducts}
          {...gridProps}
        />
        <section className="brand-section">
          <PageTitle
            eyebrow="The names behind the shelf"
            title="Featured brands"
            note="Brand listings appear after product and distributor details are verified."
            action="Browse brands"
            onAction={() => navigate("/brands")}
          />
          <div className="brand-strip">
            {brands.map((brand) => (
              <button
                key={brand.id}
                onClick={() =>
                  navigate(`/brands?brand=${encodeURIComponent(brand.name)}`)
                }
              >
                <img src={brand.logo} alt="" />
                <span>{brand.name}</span>
                {!brand.verified && <small>unverified sample</small>}
              </button>
            ))}
          </div>
        </section>
        {featuredCollection && (
          <section className="collection-feature">
            <div className="collection-feature__image">
              <img src={featuredCollection.image} alt="" />
              <span className="eyebrow">CURATED COLLECTION</span>
            </div>
            <div className="collection-feature__copy">
              <span className="eyebrow">A thoughtful edit</span>
              <h2>{featuredCollection.title}</h2>
              <p>{featuredCollection.description}</p>
              <button
                className="button button--primary"
                onClick={() =>
                  navigate(`/collections/${featuredCollection.id}`)
                }
              >
                Explore collection
                <ArrowRight size={15} />
              </button>
            </div>
          </section>
        )}
        <section className="seasonal-band">
          <img
            src="/assets/images/soft-color.svg"
            alt="Soft color palette and makeup illustration"
          />
          <div>
            <span className="eyebrow">A season of softness</span>
            <h2>Color, at your pace.</h2>
            <p>
              Discover sample makeup shades and build a look that feels like
              yours.
            </p>
            <button
              className="text-link"
              onClick={() => navigate("/category/makeup")}
            >
              Explore the color edit
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
        <section className="reviews-preview">
          <div>
            <span className="eyebrow">Customer notes</span>
            <h2>Real words, when they arrive.</h2>
            <p>
              We only show reviews approved by a maintainer. There are no
              verified customer reviews in this catalog yet.
            </p>
          </div>
          <div className="reviews-empty">
            <div className="empty-stars">☆ ☆ ☆ ☆ ☆</div>
            <strong>No published reviews</strong>
            <small>Verified review data will appear here.</small>
          </div>
        </section>
        <section className="newsletter-band">
          <div>
            <span className="eyebrow">A little note from KBC</span>
            <h2>Keep good things close.</h2>
            <p>
              Join our local preview list. Nothing leaves this browser and no
              email is sent.
            </p>
          </div>
          <form onSubmit={saveNewsletter}>
            <label htmlFor="newsletter-email">Email address</label>
            <div>
              <input
                id="newsletter-email"
                type="email"
                required
                value={newsletter}
                onChange={(event) => setNewsletter(event.target.value)}
                placeholder="you@example.com"
              />
              <button className="button button--primary">
                Save locally
                <ArrowRight size={14} />
              </button>
            </div>
            {newsletterMessage && <small>{newsletterMessage}</small>}
          </form>
        </section>
        <section className="brand-gallery">
          <PageTitle
            eyebrow="Inside the KBC moodboard"
            title="Beauty in the details"
            note="A visual notebook for color, texture, and the everyday."
          />
          <div>
            {[
              "/assets/images/skincare-still-life.jpg",
              "/assets/images/soft-color.svg",
              "/assets/images/skin-routine.jpg",
              "/assets/images/travel-pouch.svg",
            ].map((image, index) => (
              <button key={image} onClick={() => navigate("/about")}>
                <img
                  src={image}
                  alt={
                    index === 0
                      ? "Skincare cream and serum arranged on marble"
                      : index === 2
                        ? "Hands applying skincare lotion"
                        : `Korean Beauty City visual moodboard ${index + 1}`
                  }
                />
              </button>
            ))}
          </div>
        </section>
      </>
    );
  }

  function renderCatalog() {
    const title =
      currentCategory?.name ??
      (path === "/wishlist"
        ? "Saved products"
        : path === "/search"
          ? "Search results"
          : path === "/brands"
            ? "Shop by brand"
            : "Shop all beauty");
    const note =
      path === "/wishlist"
        ? "Saved to this browser only. No account or cross-device sync."
        : path === "/search"
          ? `Results for “${query}”.`
          : (currentCategory?.description ??
            "Browse the full sample catalog. Product data is read from the repository JSON.");
    const selectedCategory = currentCategory?.slug ?? filterCategory;
    const total = filteredProducts.length;
    return (
      <section className="catalog-page">
        <div
          className="catalog-banner"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(247,241,232,.94) 0%, rgba(247,241,232,.68) 52%, rgba(247,241,232,.05) 100%), url(${currentCategory?.banner ?? "/assets/categories/skincare.svg"})`,
          }}
        >
          <span className="eyebrow">
            KBC / {currentCategory?.name ?? "SHOP"}
          </span>
          <h1>{title}</h1>
          <p>{note}</p>
        </div>
        <div className="catalog-toolbar">
          <span>
            {total} product{total === 1 ? "" : "s"}{" "}
            <small>· sample catalog</small>
          </span>
          <div>
            <button
              className="filter-toggle"
              onClick={() => setMobileFiltersOpen((open) => !open)}
            >
              <Menu size={15} />
              Filters
            </button>
            <label className="sort-products">
              <ArrowDownWideNarrow size={15} />
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort products"
              >
                <option value="featured">Featured</option>
                <option value="latest">Latest</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="best-selling" disabled={!hasBestSellingData}>
                  {hasBestSellingData
                    ? "Best selling"
                    : "Best selling · unavailable"}
                </option>
                <option value="highest-rated" disabled={!hasRatings}>
                  {hasRatings ? "Highest rated" : "Highest rated · unavailable"}
                </option>
              </select>
              <ChevronDown size={13} />
            </label>
          </div>
        </div>
        <div className="catalog-layout">
          <CatalogFilters
            categories={categories}
            brands={brands}
            selectedCategory={selectedCategory}
            selectedBrand={filterBrand}
            minPrice={minPrice}
            maxPrice={maxPrice}
            discountOnly={discountOnly}
            availability={availability}
            skinType={skinType}
            minRating={minRating}
            hasRatings={hasRatings}
            mobileOpen={mobileFiltersOpen}
            onCategory={(value) => {
              setFilterCategory(value);
              if (path.startsWith("/category/"))
                navigate(value ? `/category/${value}` : "/shop");
            }}
            onBrand={setFilterBrand}
            onMinPrice={setMinPrice}
            onMaxPrice={setMaxPrice}
            onDiscount={setDiscountOnly}
            onAvailability={setAvailability}
            onSkinType={setSkinType}
            onMinRating={setMinRating}
            onClear={clearFilters}
          />
          <div className="catalog-results">
            {searchTerm && (
              <p className="search-result-note">
                <Search size={15} />
                Searching product name, brand, category, description, and tags.
              </p>
            )}
            {path === "/brands" && (
              <div className="brand-directory">
                {brands.map((brand) => (
                  <button
                    key={brand.id}
                    className={filterBrand === brand.name ? "is-active" : ""}
                    onClick={() =>
                      setFilterBrand(
                        filterBrand === brand.name ? "" : brand.name,
                      )
                    }
                  >
                    <img src={brand.logo} alt="" />
                    <span>{brand.name}</span>
                    {!brand.verified && <small>unverified</small>}
                  </button>
                ))}
              </div>
            )}
            <ProductGrid products={filteredProducts} {...gridProps} />
            {sort === "best-selling" && (
              <p className="data-caveat">
                Sales data has not been published; best-selling order is
                unavailable.
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  function renderProduct(product: Product) {
    const selectedImage = product.images[detailImageIndex] ?? product.images[0];
    const approvedReviews = data.reviews.filter(
      (review) =>
        review.productId === product.id && review.approved && !review.sample,
    );
    const related = publishedProducts
      .filter(
        (item) => item.id !== product.id && item.category === product.category,
      )
      .slice(0, 4);
    const viewed = recent
      .map((id) => publishedProducts.find((item) => item.id === id))
      .filter((item): item is Product =>
        Boolean(item && item.id !== product.id),
      )
      .slice(0, 4);
    return (
      <section className="product-detail-page">
        <div className="breadcrumbs">
          <button onClick={() => navigate("/")}>Home</button>
          <ChevronRight size={13} />
          <button
            onClick={() =>
              navigate(
                `/category/${categories.find((category) => category.name === product.category)?.slug ?? "skincare"}`,
              )
            }
          >
            {product.category}
          </button>
          <ChevronRight size={13} />
          <span>{product.name}</span>
        </div>
        <div className="product-detail">
          <div className="product-gallery">
            <div className="product-gallery__main">
              <img
                src={selectedImage?.src}
                alt={selectedImage?.alt ?? product.name}
              />
            </div>
            <div className="product-gallery__thumbs">
              {product.images.map((image, index) => (
                <button
                  key={image.src}
                  className={index === detailImageIndex ? "is-active" : ""}
                  onClick={() => setDetailImageIndex(index)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img src={image.src} alt={image.alt} />
                </button>
              ))}
            </div>
          </div>
          <div className="product-detail__info">
            <span className="eyebrow">
              {product.brand} · {product.category} / {product.subcategory}
            </span>
            <h1>{product.name}</h1>
            {approvedReviews.length > 0 && (
              <span className="verified-rating">
                <Star size={15} fill="currentColor" />
                {(
                  approvedReviews.reduce(
                    (sum, review) => sum + review.rating,
                    0,
                  ) / approvedReviews.length
                ).toFixed(1)}{" "}
                · {approvedReviews.length} approved reviews
              </span>
            )}
            <div className="detail-price">
              <strong>{formatPrice(productPrice(product), settings)}</strong>
              {product.salePrice && (
                <del>{formatPrice(product.price, settings)}</del>
              )}
              {product.salePrice && (
                <span>
                  {Math.round((1 - product.salePrice / product.price) * 100)}%
                  off · sample price
                </span>
              )}
            </div>
            <p>{product.description}</p>
            {product.sample && (
              <div className="sample-warning">
                <strong>Development catalog sample</strong>
                <span>
                  Illustrative product, price, and media. Not a real retail
                  offer. Ingredients, size, brand relationship, and stock are
                  unverified.
                </span>
              </div>
            )}
            <div className="detail-facts">
              <div>
                <span>Availability</span>
                <strong>
                  {product.stock === null
                    ? "Not confirmed"
                    : product.stock > 0
                      ? "In stock"
                      : "Out of stock"}
                </strong>
              </div>
              <div>
                <span>Size</span>
                <strong>{product.size}</strong>
              </div>
              <div>
                <span>Skin type</span>
                <strong>
                  {product.skinTypes.length
                    ? product.skinTypes.join(", ")
                    : "Not specified"}
                </strong>
              </div>
            </div>
            {product.variations.map((variation) => (
              <label className="product-option" key={variation.type}>
                {variation.type}
                <select
                  value={detailVariation || variation.options[0] || ""}
                  onChange={(event) => setDetailVariation(event.target.value)}
                >
                  <option value="">
                    Choose {variation.type.toLowerCase()}
                  </option>
                  {variation.options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>
            ))}
            <label className="detail-quantity">
              Quantity
              <input
                type="number"
                min="1"
                max={product.stock ?? undefined}
                value={detailQuantity}
                onChange={(event) =>
                  setDetailQuantity(
                    Math.max(1, Number(event.target.value) || 1),
                  )
                }
              />
            </label>
            <div className="detail-actions">
              <button
                className="button button--primary"
                disabled={
                  product.stock === 0 ||
                  (!product.sample && product.stock === null)
                }
                onClick={() => addToCart(product)}
              >
                <ShoppingBag size={16} />
                Add to bag
              </button>
              <button
                className={`button button--outline${wishlist.includes(product.id) ? " is-saved" : ""}`}
                onClick={() => toggleWishlist(product.id)}
              >
                <Heart
                  size={16}
                  fill={wishlist.includes(product.id) ? "currentColor" : "none"}
                />
                {wishlist.includes(product.id) ? "Saved" : "Wishlist"}
              </button>
              <button
                className="button button--quiet"
                disabled={
                  product.stock === 0 ||
                  (!product.sample && product.stock === null)
                }
                onClick={() => {
                  addToCart(product);
                  navigate("/checkout");
                }}
              >
                Buy now
                <ArrowRight size={15} />
              </button>
            </div>
            <div className="detail-accordion">
              <details open>
                <summary>Description</summary>
                <p>{product.description}</p>
              </details>
              {product.benefits.length > 0 && (
                <details>
                  <summary>Benefits</summary>
                  <ul>
                    {product.benefits.map((benefit) => (
                      <li key={benefit}>{benefit}</li>
                    ))}
                  </ul>
                </details>
              )}
              {product.ingredients.length > 0 && (
                <details>
                  <summary>Ingredients</summary>
                  <p>{product.ingredients.join(", ")}</p>
                </details>
              )}
              <details>
                <summary>How to use</summary>
                <p>
                  Follow the verified instructions on the product packaging.
                  Instructions have not been supplied for this sample catalog
                  item.
                </p>
              </details>
              <details>
                <summary>Delivery and returns</summary>
                <p>
                  Shipping, return, and refund terms must be confirmed by the
                  store team before a real purchase.
                </p>
              </details>
            </div>
          </div>
        </div>
        <ProductReviews
          productId={product.id}
          reviews={data.reviews}
          repository={settings.githubRepository}
        />
        {related.length > 0 && (
          <ProductSection
            title="You may also like"
            products={related}
            {...gridProps}
          />
        )}
        {viewed.length > 0 && (
          <ProductSection
            title="Recently viewed"
            note="Stored in this browser only."
            products={viewed}
            {...gridProps}
          />
        )}
      </section>
    );
  }

  const renderPage = () => {
    if (path === "/") return renderHome();
    if (
      path === "/shop" ||
      path === "/search" ||
      path === "/wishlist" ||
      path === "/brands" ||
      path.startsWith("/category/")
    )
      return renderCatalog();
    if (path.startsWith("/product/")) {
      const product = publishedProducts.find(
        (item) => item.slug === path.split("/").pop(),
      );
      if (product) return renderProduct(product);
    }
    if (path === "/cart")
      return (
        <section className="standalone-cart">
          <PageTitle
            eyebrow="Your bag"
            title="Shopping bag"
            headingLevel="h1"
            note="Cart quantities and subtotal are stored in this browser and recalculate from the current product JSON."
          />
          {cart.length ? (
            <>
              <div className="standalone-cart__items">
                {cartTotals(cart, publishedProducts).validLines.map(
                  ({ line, product }) => (
                    <article className="standalone-cart__line" key={product.id}>
                      <img src={product.images[0]?.src} alt="" />
                      <div>
                        <span className="eyebrow">{product.brand}</span>
                        <button onClick={() => openProduct(product)}>
                          {product.name}
                        </button>
                        <small>
                          {product.sample
                            ? "Sample catalog item · not purchasable"
                            : product.stock === null
                              ? "Availability to be confirmed"
                              : `${product.stock} in stock`}
                        </small>
                      </div>
                      <div className="quantity-control">
                        <button
                          onClick={() =>
                            updateQuantity(product.id, line.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span>{line.quantity}</span>
                        <button
                          onClick={() =>
                            updateQuantity(product.id, line.quantity + 1)
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <strong>
                        {formatPrice(
                          productPrice(product) * line.quantity,
                          settings,
                        )}
                      </strong>
                      <button
                        className="icon-button"
                        onClick={() => removeCartItem(product.id)}
                        aria-label="Remove from cart"
                      >
                        <X size={17} />
                      </button>
                    </article>
                  ),
                )}
              </div>
              <div className="standalone-cart__summary">
                <span>Subtotal estimate</span>
                <strong>
                  {formatPrice(
                    cartTotals(cart, publishedProducts).subtotal,
                    settings,
                  )}
                </strong>
                <p>
                  Shipping and any discount will be confirmed by the store team.
                  No inventory is reserved.
                </p>
                <button
                  className="button button--primary"
                  onClick={() => navigate("/checkout")}
                >
                  Proceed to checkout
                  <ArrowRight size={15} />
                </button>
              </div>
            </>
          ) : (
            <div className="shop-empty">
              <ShoppingBag size={25} />
              <h3>Your bag is empty</h3>
              <button
                className="button button--primary"
                onClick={() => navigate("/shop")}
              >
                Continue shopping
              </button>
            </div>
          )}
        </section>
      );
    if (path === "/checkout")
      return (
        <CheckoutPage
          lines={cart}
          products={publishedProducts}
          settings={settings}
          repository={settings.githubRepository}
          onNavigate={navigate}
        />
      );
    if (path === "/collections" || path.startsWith("/collections/")) {
      const collectionId = path.split("/").pop();
      const collection = data.collections.find(
        (item) => item.id === collectionId,
      );
      if (collection)
        return (
          <section className="catalog-page">
            <div
              className="catalog-banner"
              style={{
                backgroundImage: `linear-gradient(90deg, rgba(247,241,232,.94), rgba(247,241,232,.05)), url(${collection.image})`,
              }}
            >
              <span className="eyebrow">CURATED / KBC</span>
              <h1>{collection.title}</h1>
              <p>{collection.description}</p>
            </div>
            <ProductGrid
              products={collection.productIds
                .map((id) =>
                  publishedProducts.find((product) => product.id === id),
                )
                .filter((product): product is Product => Boolean(product))}
              {...gridProps}
            />
          </section>
        );
      return (
        <section className="collection-index">
          <PageTitle
            eyebrow="KBC / Curated"
            title="Collections"
            headingLevel="h1"
            note="A few considered edits from the beauty shelves."
          />
          {data.collections.map((item) => (
            <button
              key={item.id}
              className="collection-index__card"
              onClick={() => navigate(`/collections/${item.id}`)}
            >
              <img src={item.image} alt="" />
              <span>
                <small>CURATED COLLECTION</small>
                <strong>{item.title}</strong>
                <p>{item.description}</p>
              </span>
              <ArrowRight size={18} />
            </button>
          ))}
        </section>
      );
    }
    if (path === "/account")
      return (
        <section className="account-page">
          <PageTitle
            eyebrow="KBC / Local account"
            title={accountMode === "profile" ? "Your profile" : "Your account"}
            headingLevel="h1"
            note={
              accountMode === "profile"
                ? "Manage the profile saved in this browser."
                : "Create a local profile or open one already saved in this browser."
            }
          />
          {accountMode === "profile" ? (
            <>
              <div className="account-card">
                {accountMessage && (
                  <p className="account-message" role="status">
                    {accountMessage}
                  </p>
                )}
                <label>
                  Name
                  <input
                    value={profile.name}
                    onChange={(event) => saveProfile("name", event.target.value)}
                  />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(event) => saveProfile("email", event.target.value)}
                  />
                </label>
                <label>
                  Phone
                  <input
                    value={profile.phone}
                    onChange={(event) => saveProfile("phone", event.target.value)}
                  />
                </label>
                <label>
                  Saved addresses
                  <textarea
                    value={profile.addresses.join("\n")}
                    onChange={(event) =>
                      saveProfile(
                        "addresses",
                        event.target.value.split("\n").filter(Boolean),
                      )
                    }
                    rows={3}
                  />
                </label>
                <label>
                  Preferences
                  <input
                    value={profile.preferences.join(", ")}
                    onChange={(event) =>
                      saveProfile(
                        "preferences",
                        event.target.value
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean),
                      )
                    }
                    placeholder="Skincare, soft color"
                  />
                </label>
                <p>
                  This profile is stored in this browser only. There is no password,
                  email verification, or secure account service connected.
                </p>
                <button
                  className="button button--outline account-signout"
                  onClick={signOutLocalProfile}
                >
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <div className="account-access">
              <div className="account-mode-switch" role="group" aria-label="Account options">
                <button
                  type="button"
                  aria-pressed={accountMode === "signin"}
                  onClick={() => {
                    setAccountMode("signin");
                    setAccountMessage("");
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  aria-pressed={accountMode === "signup"}
                  onClick={() => {
                    setAccountMode("signup");
                    setAccountMessage("");
                  }}
                >
                  Create account
                </button>
              </div>
              <form className="account-auth-form" onSubmit={submitAccount}>
                {accountMode === "signup" && (
                  <label>
                    Full name
                    <input
                      required
                      autoComplete="name"
                      value={accountName}
                      onChange={(event) => setAccountName(event.target.value)}
                    />
                  </label>
                )}
                <label>
                  Email address
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={accountEmail}
                    onChange={(event) => setAccountEmail(event.target.value)}
                  />
                </label>
                {accountMode === "signup" && (
                  <label>
                    Phone number <span className="account-optional">Optional</span>
                    <input
                      type="tel"
                      autoComplete="tel"
                      value={accountPhone}
                      onChange={(event) => setAccountPhone(event.target.value)}
                    />
                  </label>
                )}
                <button className="button button--primary" type="submit">
                  {accountMode === "signup" ? "Create local profile" : "Sign in locally"}
                  <ArrowRight size={15} />
                </button>
                {accountMessage && (
                  <p className="account-message" role="status">
                    {accountMessage}
                  </p>
                )}
              </form>
              <p className="account-local-notice">
                Preview only: profile data stays in this browser. Sign-in checks a
                saved email but does not verify identity. Do not enter sensitive
                information.
              </p>
            </div>
          )}
          <div className="account-shortcuts">
            <button onClick={() => navigate("/wishlist")}>
              <Heart size={17} />
              Wishlist <span>{wishlist.length}</span>
            </button>
            <button onClick={() => navigate("/cart")}>
              <ShoppingBag size={17} />
              Shopping bag <span>{cartCount}</span>
            </button>
            <button onClick={() => navigate("/track-order")}>
              <Search size={17} />
              Track order
            </button>
            <button onClick={() => navigate("/order-history")}>
              <ChevronRight size={17} />
              Order history
            </button>
          </div>
        </section>
      );
    if (path === "/order-history")
      return (
        <NoticePage title="Order history" onBack={() => navigate("/account")}>
          <p>
            Order history requires a published order record from an authorized
            store workflow. This static storefront has no secure order database,
            so no confirmed orders are shown here.
          </p>
          <button
            className="button button--outline"
            onClick={() => navigate("/track-order")}
          >
            Track an order
          </button>
        </NoticePage>
      );
    if (path === "/track-order")
      return <TrackOrder onBack={() => navigate("/account")} />;
    if (path === "/about")
      return (
        <NoticePage
          title="Your destination for Korean beauty & skincare."
          onBack={() => navigate("/")}
        >
          <p>
            Korean Beauty City is a premium storefront concept for Korean
            skincare, cosmetics, makeup, haircare, personal care, and beauty
            accessories.
          </p>
          <p>
            Products only become live offers after product information, brand
            details, pricing, availability, shipping, and return policies are
            verified by the store team.
          </p>
        </NoticePage>
      );
    if (path === "/contact")
      return (
        <NoticePage
          title="Contact Korean Beauty City"
          onBack={() => navigate("/")}
        >
          <p>
            Contact details will be published after the store team confirms a
            monitored address. Product and order questions should not be sent
            through public issues with personal details.
          </p>
          {settings.contactEmail ? (
            <a href={`mailto:${settings.contactEmail}`}>
              {settings.contactEmail}
            </a>
          ) : (
            <p className="data-caveat">
              No verified customer-service address has been configured.
            </p>
          )}
        </NoticePage>
      );
    if (path === "/faq")
      return (
        <NoticePage
          title="Frequently asked questions"
          onBack={() => navigate("/")}
        >
          <h2>Can I place an order here?</h2>
          <p>
            This is a static storefront preview. Checkout prepares a local order
            request file; it does not transmit or confirm an order.
          </p>
          <h2>Are prices and availability live?</h2>
          <p>
            No. Catalog entries are marked as examples until verified by the
            store team.
          </p>
          <h2>Can I pay by bank transfer?</h2>
          <p>
            Payment instructions are not published. Never transfer funds before
            receiving verified instructions from the store.
          </p>
        </NoticePage>
      );
    if (path === "/shipping" || path === "/returns" || path === "/refunds") {
      const policy =
        path === "/shipping"
          ? settings.shippingPolicy
          : path === "/returns"
            ? settings.returnPolicy
            : settings.refundPolicy;
      return (
        <NoticePage
          title={
            path === "/shipping"
              ? "Shipping policy"
              : path === "/returns"
                ? "Return policy"
                : "Refund policy"
          }
          onBack={() => navigate("/")}
        >
          <p>
            {policy ||
              "Store-specific terms have not been provided. This storefront makes no commitments about delivery dates, returns, or refunds."}
          </p>
          {!policy && (
            <p>
              These policies must be confirmed and published by an authorized
              store maintainer before accepting real orders.
            </p>
          )}
        </NoticePage>
      );
    }
    if (path === "/privacy")
      return (
        <NoticePage title="Privacy policy" onBack={() => navigate("/")}>
          <p>
            This is a static site hosted with GitHub Pages. Wishlist, cart,
            recently viewed products, theme, profile preferences, newsletter
            preview entries, and order draft files are local to the current
            browser. No cross-device account exists.
          </p>
          <p>
            Checkout downloads a private order-request JSON to the shopper's
            device. The page does not send personal address or contact details
            to GitHub Issues. Do not upload private order files to public
            repositories.
          </p>
          <p>
            GitHub may process standard hosting request logs. Review GitHub's
            privacy information for its infrastructure practices.
          </p>
        </NoticePage>
      );
    if (path === "/terms")
      return (
        <NoticePage title="Terms and conditions" onBack={() => navigate("/")}>
          <p>
            All visible product records in this preview are sample data, not
            offers for sale. Product claims, prices, brands, and stock must be
            verified before publication.
          </p>
          <p>
            Nothing on this site is medical advice. Confirm product details with
            original packaging and a qualified professional where appropriate.
          </p>
          <p>
            Any real transaction requires an authorized store workflow to verify
            the order, inventory, delivery, and payment. This static site does
            not provide those services.
          </p>
        </NoticePage>
      );
    if (path === "/admin")
      return (
        <NoticePage title="Store administration" onBack={() => navigate("/")}>
          <p>
            The local draft dashboard is not an authenticated admin system.
            Publishing requires an authorized GitHub commit or reviewed pull
            request.
          </p>
          <button
            className="button button--primary"
            onClick={() => setShowAdmin(true)}
          >
            Open draft dashboard
            <Settings2Icon />
          </button>
        </NoticePage>
      );
    return (
      <NoticePage
        title="This page is not on the shelf."
        onBack={() => navigate("/")}
      >
        <p>We couldn't find that page. Head back to the storefront.</p>
        <button
          className="button button--primary"
          onClick={() => navigate("/")}
        >
          Back to home
          <ArrowRight size={15} />
        </button>
      </NoticePage>
    );
  };

  const currentPage = renderPage();
  return (
    <div className="storefront-shell">
      <StoreHeader
        categories={categories}
        path={path}
        query={query}
        suggestions={searchSuggestions}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        dark={dark}
        onQueryChange={setQuery}
        onSearch={runSearch}
        onNavigate={navigate}
        onCart={() => setShowCart(true)}
        onTheme={() => setDark((value) => !value)}
      />
      <main className="store-main">
        {settings.sampleCatalog && (
          <div className="catalog-disclaimer">
            <Sparkles size={14} />
            <span>
              Catalog preview: products, brands, prices, and stock are examples
              pending verification. No item is currently a confirmed offer.
            </span>
          </div>
        )}
        {currentPage}
        <StoreFooter
          onNavigate={navigate}
          onAdmin={() => setShowAdmin(true)}
          settings={settings}
        />
      </main>
      {showCart && (
        <CartDrawer
          lines={cart}
          products={publishedProducts}
          settings={settings}
          onClose={() => setShowCart(false)}
          onNavigate={navigate}
          onQuantity={updateQuantity}
          onRemove={removeCartItem}
        />
      )}
      {quickProduct && (
        <ProductQuickView
          product={quickProduct}
          settings={settings}
          reviews={data.reviews}
          wished={wishlist.includes(quickProduct.id)}
          onClose={() => setQuickProduct(null)}
          onOpen={() => {
            const product = quickProduct;
            setQuickProduct(null);
            openProduct(product);
          }}
          onAdd={addToCart}
          onWish={toggleWishlist}
        />
      )}
      {showAdmin && (
        <ShopAdmin
          products={data.products}
          categories={data.categories}
          brands={data.brands}
          collections={data.collections}
          banners={data.banners}
          settings={settings}
          repository={settings.githubRepository}
          onClose={() => setShowAdmin(false)}
          onProducts={updateProducts}
          onCategories={updateCategories}
          onBrands={updateBrands}
          onCollections={updateCollections}
          onBanners={updateBanners}
          onSettings={updateSettings}
        />
      )}
      {toast && (
        <div className="shop-toast">
          <Check size={16} />
          {toast}
          <button onClick={() => setToast("")} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function Settings2Icon() {
  return <ChevronRight size={15} />;
}

function StoreFooter({
  onNavigate,
  onAdmin,
  settings,
}: {
  onNavigate: (path: string) => void;
  onAdmin: () => void;
  settings: StoreSettings;
}) {
  const groups = [
    {
      title: "Shop",
      links: [
        ["All products", "/shop"],
        ["Skincare", "/category/skincare"],
        ["Makeup", "/category/makeup"],
        ["Haircare", "/category/haircare"],
        ["Beauty tools", "/category/beauty-tools"],
      ],
    },
    {
      title: "Help",
      links: [
        ["FAQ", "/faq"],
        ["Shipping", "/shipping"],
        ["Returns", "/returns"],
        ["Refunds", "/refunds"],
        ["Track order", "/track-order"],
      ],
    },
    {
      title: "KBC",
      links: [
        ["About us", "/about"],
        ["Contact", "/contact"],
        ["Privacy", "/privacy"],
        ["Terms", "/terms"],
      ],
    },
    {
      title: "Your account",
      links: [
        ["My account", "/account"],
        ["Saved products", "/wishlist"],
        ["Shopping bag", "/cart"],
      ],
    },
  ];
  return (
    <footer className="store-footer">
      <div className="store-footer__top">
        <div className="store-footer__brand">
          <img src={settings.logo} alt={settings.storeName} />
          <p>{settings.tagline}</p>
          <span>Catalog preview · GitHub-hosted static storefront</span>
        </div>
        {groups.map((group) => (
          <div className="store-footer__group" key={group.title}>
            <h3>{group.title}</h3>
            {group.links.map(([label, href]) => (
              <button key={href} onClick={() => onNavigate(href)}>
                {label}
              </button>
            ))}
          </div>
        ))}
        <div className="store-footer__newsletter">
          <span className="eyebrow">A note from KBC</span>
          <p>Beauty starts with the details. Explore the sample catalog.</p>
          <button className="text-link" onClick={() => onNavigate("/shop")}>
            Browse products
            <ArrowRight size={14} />
          </button>
          {settings.githubRepository.includes("/") && (
            <a
              className="text-link"
              href={`https://github.com/${settings.githubRepository}/issues/new?template=product-submission.yml`}
              target="_blank"
              rel="noreferrer"
            >
              Suggest a product
              <ExternalLink size={13} />
            </a>
          )}
        </div>
      </div>
      <div className="store-footer__bottom">
        <span>
          © 2026 Korean Beauty City · Sample product data must be verified
          before sale.
        </span>
        <button onClick={onAdmin}>Store draft dashboard</button>
        <span>{settings.currency} prices</span>
      </div>
    </footer>
  );
}

function TrackOrder({ onBack }: { onBack: () => void }) {
  const [reference, setReference] = useState("");
  const [message, setMessage] = useState("");
  return (
    <NoticePage title="Track an order" onBack={onBack}>
      <p>
        Real tracking requires an order record published through an authorized
        store workflow. This static site cannot look up live orders or carrier
        status.
      </p>
      <form
        className="track-order-form"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage(
            reference.trim()
              ? "No tracking record is available here. Contact the verified store support channel."
              : "Enter an order reference.",
          );
        }}
      >
        <label>
          Order reference
          <input
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            placeholder="KBC-..."
          />
        </label>
        <button className="button button--primary">
          Check status
          <Search size={15} />
        </button>
        {message && <small>{message}</small>}
      </form>
    </NoticePage>
  );
}
