import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  Check,
  Download,
  ExternalLink,
  Plus,
  Save,
  Settings2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  Brand,
  Category,
  Collection,
  Product,
  StoreBanner,
  StoreSettings,
} from "../types";
import { downloadJson } from "../utils/storage";
import { formatPrice } from "./ProductCard";

type AdminProps = {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  collections: Collection[];
  banners: StoreBanner[];
  settings: StoreSettings;
  repository: string;
  onClose: () => void;
  onProducts: (value: Product[]) => void;
  onCategories: (value: Category[]) => void;
  onBrands: (value: Brand[]) => void;
  onCollections: (value: Collection[]) => void;
  onBanners: (value: StoreBanner[]) => void;
  onSettings: (value: StoreSettings) => void;
};

type ProductDraft = {
  id: string;
  name: string;
  brand: string;
  category: string;
  subcategory: string;
  price: string;
  salePrice: string;
  stock: string;
  description: string;
  image: string;
  imageAlt: string;
  size: string;
  tags: string;
  variations: string;
  featured: boolean;
  published: boolean;
  sample: boolean;
};
type BrandDraft = {
  id: string;
  name: string;
  description: string;
  logo: string;
  verified: boolean;
};
const blankDraft = (category: Category): ProductDraft => ({
  id: "",
  name: "",
  brand: "Catalog sample",
  category: category.name,
  subcategory: category.children?.[0]?.name ?? "",
  price: "",
  salePrice: "",
  stock: "",
  description: "",
  image: "/assets/products/serum.svg",
  imageAlt: "",
  size: "Not verified",
  tags: "",
  variations: "Single item",
  featured: false,
  published: false,
  sample: true,
});

export default function ShopAdmin({
  products,
  categories,
  brands,
  collections,
  banners,
  settings,
  repository,
  onClose,
  onProducts,
  onCategories,
  onBrands,
  onCollections,
  onBanners,
  onSettings,
}: AdminProps) {
  const [tab, setTab] = useState<
    "dashboard" | "products" | "categories" | "brands" | "store"
  >("dashboard");
  const [draft, setDraft] = useState<ProductDraft>(() =>
    blankDraft(
      categories[0] ?? {
        id: "skincare",
        name: "Skincare",
        slug: "skincare",
        description: "",
        banner: "",
      },
    ),
  );
  const [editingId, setEditingId] = useState("");
  const [notice, setNotice] = useState("");
  const [categoryDraft, setCategoryDraft] = useState({
    id: "",
    name: "",
    description: "",
    banner: "/assets/categories/skincare.svg",
    parentId: "",
  });
  const [brandDraft, setBrandDraft] = useState<BrandDraft>({
    id: "",
    name: "",
    description: "",
    logo: "/assets/brands/catalog-sample.svg",
    verified: false,
  });
  const repositoryUrl = repository.includes("/")
    ? `https://github.com/${repository}`
    : "";

  function updateDraft<K extends keyof ProductDraft>(
    key: K,
    value: ProductDraft[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function editProduct(product: Product) {
    setEditingId(product.id);
    setDraft({
      id: product.id,
      name: product.name,
      brand: product.brand,
      category: product.category,
      subcategory: product.subcategory,
      price: String(product.price),
      salePrice: product.salePrice === null ? "" : String(product.salePrice),
      stock: product.stock === null ? "" : String(product.stock),
      description: product.description,
      image: product.images.map((image) => image.src).join(", "),
      imageAlt: product.images.map((image) => image.alt).join(" | "),
      size: product.size,
      tags: product.tags.join(", "),
      variations: product.variations[0]?.options.join(", ") ?? "",
      featured: product.featured,
      published: product.published,
      sample: product.sample,
    });
  }

  function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    const currentPaths = draft.image
      .split(",")
      .map((path) => path.trim())
      .filter(Boolean);
    const preparedPaths = files.map((file) => {
      const filename = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
      return `/assets/products/${filename}`;
    });
    const nextPaths = [...new Set([...currentPaths, ...preparedPaths])];
    updateDraft("image", nextPaths.join(", "));
    setNotice(
      `Prepared ${preparedPaths.length} repository image path(s). Selected files remain on this device; add them to GitHub separately.`,
    );
  }

  function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id =
      editingId ||
      `kbc-${draft.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}`;
    const slug = draft.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const current = products.find((product) => product.id === editingId);
    const sale = draft.salePrice.trim() ? Number(draft.salePrice) : null;
    const stock = draft.stock.trim() ? Number(draft.stock) : null;
    const record: Product = {
      id,
      name: draft.name.trim(),
      slug,
      brand: draft.brand.trim() || "Unverified brand",
      category: draft.category,
      subcategory: draft.subcategory,
      price: Number(draft.price),
      salePrice: sale,
      currency: settings.currency,
      images: draft.image
        .split(",")
        .map((src) => src.trim())
        .filter(Boolean)
        .map((src, index) => ({
          src,
          alt: draft.imageAlt.split("|")[index]?.trim() || draft.name,
        })),
      description: draft.description.trim(),
      ingredients: current?.ingredients ?? [],
      benefits: current?.benefits ?? [],
      skinTypes: current?.skinTypes ?? [],
      size: draft.size.trim() || "Not verified",
      variations: draft.variations.trim()
        ? [
            {
              type: "Option",
              options: draft.variations
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean),
            },
          ]
        : [],
      stock,
      featured: draft.featured,
      published: draft.published,
      sample: draft.sample,
      tags: draft.tags
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      createdAt: current?.createdAt ?? new Date().toISOString().slice(0, 10),
    };
    const next = editingId
      ? products.map((product) => (product.id === editingId ? record : product))
      : [record, ...products];
    onProducts(next);
    setEditingId("");
    setDraft(
      blankDraft(
        categories[0] ?? {
          id: "skincare",
          name: "Skincare",
          slug: "skincare",
          description: "",
          banner: "",
        },
      ),
    );
    setNotice(
      "Product changes saved as a local draft. Export products.json and publish through an authorized GitHub commit or pull request.",
    );
  }

  function removeProduct(id: string) {
    onProducts(products.filter((product) => product.id !== id));
    onCollections(
      collections.map((collection) => ({
        ...collection,
        productIds: collection.productIds.filter(
          (productId) => productId !== id,
        ),
      })),
    );
    setNotice(
      "Product removed from the local draft. The published catalog is unchanged until a GitHub commit is reviewed and merged.",
    );
  }

  function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id =
      categoryDraft.id ||
      categoryDraft.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    if (!id || !categoryDraft.name.trim()) return;
    const parent = categories.find(
      (category) => category.id === categoryDraft.parentId,
    );
    if (parent) {
      onCategories(
        categories.map((category) =>
          category.id === parent.id
            ? {
                ...category,
                children: [
                  ...(category.children ?? []).filter(
                    (child) => child.id !== id,
                  ),
                  { id, name: categoryDraft.name },
                ],
              }
            : category,
        ),
      );
    } else {
      const record: Category = {
        id,
        name: categoryDraft.name.trim(),
        slug: id,
        description: categoryDraft.description.trim(),
        banner: categoryDraft.banner,
        children: [],
      };
      onCategories(
        categoryDraft.id
          ? categories.map((category) =>
              category.id === id ? record : category,
            )
          : [...categories, record],
      );
    }
    setCategoryDraft({
      id: "",
      name: "",
      description: "",
      banner: "/assets/categories/skincare.svg",
      parentId: "",
    });
    setNotice(
      "Category saved as a local draft. Export categories.json before publishing.",
    );
  }

  function editCategory(category: Category) {
    setCategoryDraft({
      id: category.id,
      name: category.name,
      description: category.description,
      banner: category.banner,
      parentId: "",
    });
  }

  function updateCollectionProduct(
    collectionId: string,
    productId: string,
    checked: boolean,
  ) {
    onCollections(
      collections.map((collection) =>
        collection.id === collectionId
          ? {
              ...collection,
              productIds: checked
                ? [...new Set([...collection.productIds, productId])]
                : collection.productIds.filter((id) => id !== productId),
            }
          : collection,
      ),
    );
  }

  const outOfStock = products.filter((product) => product.stock === 0).length;
  const published = products.filter((product) => product.published).length;
  const featuredCount = products.filter((product) => product.featured).length;
  const recentProducts = [...products]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);
  const exports: Record<string, unknown> = {
    "products.json": products,
    "categories.json": categories,
    "brands.json": brands,
    "banners.json": banners,
    "collections.json": collections,
    "reviews.json": [],
    "store-settings.json": settings,
  };

  return (
    <div
      className="overlay overlay--studio"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="shop-admin"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-title"
      >
        <header className="shop-admin__header">
          <div>
            <span className="eyebrow">Korean Beauty City / draft tools</span>
            <h2 id="admin-title">Store dashboard</h2>
          </div>
          <button
            className="header-icon"
            onClick={onClose}
            aria-label="Close store dashboard"
          >
            <X size={20} />
          </button>
        </header>
        <nav className="shop-admin__tabs">
          {(
            ["dashboard", "products", "categories", "brands", "store"] as const
          ).map((item) => (
            <button
              key={item}
              className={tab === item ? "is-active" : ""}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="shop-admin__body">
          {notice && (
            <p className="admin-notice">
              <Check size={15} />
              {notice}
              <button onClick={() => setNotice("")} aria-label="Dismiss">
                <X size={14} />
              </button>
            </p>
          )}
          {tab === "dashboard" && (
            <>
              <div className="admin-stat-grid">
                <article>
                  <strong>{products.length}</strong>
                  <span>Catalog records</span>
                </article>
                <article>
                  <strong>{published}</strong>
                  <span>Marked published</span>
                </article>
                <article>
                  <strong>{categories.length}</strong>
                  <span>Categories</span>
                </article>
                <article>
                  <strong>{outOfStock}</strong>
                  <span>Out of stock</span>
                </article>
              </div>
              <div className="admin-message">
                <h3>Local draft workspace</h3>
                <p>
                  These counts describe the JSON currently loaded into this
                  browser. Stock and prices marked as examples are not live
                  inventory or offers. No customer accounts, verified orders,
                  payment state, or sales analytics exist on this static site.
                </p>
                <div className="admin-actions">
                  {Object.keys(exports).map((filename) => (
                    <button
                      className="button button--outline button--small"
                      key={filename}
                      onClick={() => downloadJson(filename, exports[filename])}
                    >
                      <Download size={13} />
                      {filename}
                    </button>
                  ))}
                </div>
                {repositoryUrl && (
                  <div className="admin-links">
                    <a
                      href={`${repositoryUrl}/issues`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Review product submissions <ExternalLink size={13} />
                    </a>
                    <a
                      href={`${repositoryUrl}/actions`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Deployment workflow runs <ExternalLink size={13} />
                    </a>
                  </div>
                )}
              </div>
              <div className="admin-message">
                <h3>Recent catalog records</h3>
                {recentProducts.length ? (
                  <ul className="admin-recent-list">
                    {recentProducts.map((product) => (
                      <li key={product.id}>
                        <strong>{product.name}</strong>
                        <small>
                          {product.createdAt} /{" "}
                          {product.sample ? "sample data" : "verified record"}
                        </small>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>No product records are available.</p>
                )}
                <p>
                  Pending product suggestions are reviewed in GitHub Issues; no
                  live submission count is available to this static dashboard.
                </p>
              </div>
              <div className="admin-message admin-message--caution">
                <h3>Not an authenticated admin console</h3>
                <p>
                  Never add a GitHub token here. Export JSON, add product media
                  to the repository, and submit a pull request. GitHub Actions
                  validates changes; maintainers authorize and merge
                  publication.
                </p>
              </div>
            </>
          )}
          {tab === "products" && (
            <>
              <div className="admin-section-heading">
                <div>
                  <h3>Product management</h3>
                  <p>
                    {products.length} catalog records / {featuredCount} featured
                  </p>
                </div>
                <button
                  className="button button--primary button--small"
                  onClick={() => {
                    setEditingId("");
                    setDraft(blankDraft(categories[0]));
                  }}
                >
                  <Plus size={14} />
                  New product
                </button>
              </div>
              <form className="admin-form" onSubmit={saveProduct}>
                <div className="admin-form__grid">
                  <label>
                    Product name
                    <input
                      required
                      value={draft.name}
                      onChange={(event) =>
                        updateDraft("name", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Brand
                    <input
                      required
                      value={draft.brand}
                      onChange={(event) =>
                        updateDraft("brand", event.target.value)
                      }
                    />
                    <small>Only publish brand claims that are verified.</small>
                  </label>
                  <label>
                    Category
                    <select
                      value={draft.category}
                      onChange={(event) =>
                        updateDraft("category", event.target.value)
                      }
                    >
                      {categories.map((category) => (
                        <option key={category.id}>{category.name}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Subcategory
                    <input
                      value={draft.subcategory}
                      onChange={(event) =>
                        updateDraft("subcategory", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Regular price
                    <input
                      required
                      type="number"
                      min="0"
                      step="1"
                      value={draft.price}
                      onChange={(event) =>
                        updateDraft("price", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Sale price (optional)
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={draft.salePrice}
                      onChange={(event) =>
                        updateDraft("salePrice", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Stock quantity (leave blank if unverified)
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={draft.stock}
                      onChange={(event) =>
                        updateDraft("stock", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Size / pack
                    <input
                      value={draft.size}
                      onChange={(event) =>
                        updateDraft("size", event.target.value)
                      }
                    />
                  </label>
                  <label className="field-full">
                    Description
                    <textarea
                      required
                      rows={3}
                      value={draft.description}
                      onChange={(event) =>
                        updateDraft("description", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Variation values, comma separated
                    <input
                      value={draft.variations}
                      onChange={(event) =>
                        updateDraft("variations", event.target.value)
                      }
                      placeholder="Shade 01, Shade 02"
                    />
                  </label>
                  <label>
                    Search tags
                    <input
                      value={draft.tags}
                      onChange={(event) =>
                        updateDraft("tags", event.target.value)
                      }
                      placeholder="serum, skincare"
                    />
                  </label>
                  <label>
                    Product image paths (comma separated)
                    <input
                      required
                      value={draft.image}
                      onChange={(event) =>
                        updateDraft("image", event.target.value)
                      }
                    />
                  </label>
                  <label>
                    Image descriptions (separate with |)
                    <input
                      value={draft.imageAlt}
                      onChange={(event) =>
                        updateDraft("imageAlt", event.target.value)
                      }
                    />
                  </label>
                  <label className="file-input-label">
                    <Upload size={15} />
                    Choose product image
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImage}
                    />
                    <small>
                      Prepares a repository path only; no file is uploaded.
                    </small>
                  </label>
                </div>
                <div className="admin-toggle-row">
                  <label>
                    <input
                      type="checkbox"
                      checked={!draft.sample}
                      onChange={(event) =>
                        updateDraft("sample", !event.target.checked)
                      }
                    />
                    Mark product details verified
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={draft.featured}
                      onChange={(event) =>
                        updateDraft("featured", event.target.checked)
                      }
                    />
                    Featured
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={draft.published}
                      onChange={(event) =>
                        updateDraft("published", event.target.checked)
                      }
                    />
                    Include in public catalog JSON
                  </label>
                  <span>
                    Only mark verified after checking the product, brand, price,
                    image rights, and stock.
                  </span>
                </div>
                <div className="admin-form__actions">
                  <button className="button button--primary button--small">
                    <Save size={14} />
                    Save local draft
                  </button>
                  <button
                    type="button"
                    className="button button--quiet"
                    onClick={() => {
                      setEditingId("");
                      setDraft(blankDraft(categories[0]));
                    }}
                  >
                    Clear
                  </button>
                </div>
              </form>
              <div className="admin-product-list">
                {products.map((product) => (
                  <div key={product.id}>
                    <img src={product.images[0]?.src} alt="" />
                    <span>
                      <strong>{product.name}</strong>
                      <small>
                        {product.brand} /{" "}
                        {formatPrice(
                          product.salePrice ?? product.price,
                          settings,
                        )}{" "}
                        /{" "}
                        {product.stock === null
                          ? "availability unverified"
                          : `${product.stock} stock`}
                      </small>
                    </span>
                    <button
                      className="icon-button"
                      onClick={() => editProduct(product)}
                      aria-label={`Edit ${product.name}`}
                    >
                      <Settings2 size={15} />
                    </button>
                    <button
                      className="icon-button icon-button--danger"
                      onClick={() => removeProduct(product.id)}
                      aria-label={`Remove ${product.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === "categories" && (
            <>
              <div className="admin-section-heading">
                <div>
                  <h3>Category management</h3>
                  <p>Top-level and nested shop navigation.</p>
                </div>
              </div>
              <form className="admin-form" onSubmit={saveCategory}>
                <div className="admin-form__grid">
                  <label>
                    Category name
                    <input
                      required
                      value={categoryDraft.name}
                      onChange={(event) =>
                        setCategoryDraft((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Parent category
                    <select
                      value={categoryDraft.parentId}
                      onChange={(event) =>
                        setCategoryDraft((current) => ({
                          ...current,
                          parentId: event.target.value,
                        }))
                      }
                    >
                      <option value="">Top-level</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Banner asset path
                    <input
                      value={categoryDraft.banner}
                      onChange={(event) =>
                        setCategoryDraft((current) => ({
                          ...current,
                          banner: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Description
                    <input
                      value={categoryDraft.description}
                      onChange={(event) =>
                        setCategoryDraft((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                    />
                  </label>
                </div>
                <button className="button button--primary button--small">
                  <Plus size={14} />
                  {categoryDraft.id ? "Save category" : "Add category"}
                </button>
                <button
                  type="button"
                  className="button button--quiet"
                  onClick={() =>
                    setCategoryDraft({
                      id: "",
                      name: "",
                      description: "",
                      banner: "/assets/categories/skincare.svg",
                      parentId: "",
                    })
                  }
                >
                  Clear
                </button>
              </form>
              <div className="admin-product-list">
                {categories.map((category) => (
                  <div key={category.id}>
                    <img src={category.banner} alt="" />
                    <span>
                      <strong>{category.name}</strong>
                      <small>
                        {category.children?.length ?? 0} subcategories /{" "}
                        {category.description}
                      </small>
                    </span>
                    <button
                      className="icon-button"
                      onClick={() => editCategory(category)}
                      aria-label={`Edit ${category.name}`}
                    >
                      <Settings2 size={15} />
                    </button>
                    <button
                      className="icon-button icon-button--danger"
                      onClick={() =>
                        onCategories(
                          categories.filter((item) => item.id !== category.id),
                        )
                      }
                      aria-label={`Remove ${category.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === "brands" && (
            <>
              <div className="admin-section-heading">
                <div>
                  <h3>Brand management</h3>
                  <p>
                    Use brand names only after verifying product representation
                    and permissions.
                  </p>
                </div>
              </div>
              <form
                className="admin-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  const id =
                    brandDraft.id ||
                    brandDraft.name
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/(^-|-$)/g, "");
                  if (!id || !brandDraft.name.trim()) return;
                  const record = {
                    ...brandDraft,
                    id,
                    name: brandDraft.name.trim(),
                  };
                  onBrands(
                    brandDraft.id
                      ? brands.map((brand) =>
                          brand.id === brandDraft.id ? record : brand,
                        )
                      : [...brands, record],
                  );
                  setBrandDraft({
                    id: "",
                    name: "",
                    description: "",
                    logo: "/assets/brands/catalog-sample.svg",
                    verified: false,
                  });
                  setNotice(
                    "Brand saved as a local draft. Export brands.json and publish through an authorized pull request.",
                  );
                }}
              >
                <div className="admin-form__grid">
                  <label>
                    Brand name
                    <input
                      required
                      value={brandDraft.name}
                      onChange={(event) =>
                        setBrandDraft((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Logo asset path
                    <input
                      required
                      value={brandDraft.logo}
                      onChange={(event) =>
                        setBrandDraft((current) => ({
                          ...current,
                          logo: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="field-full">
                    Description
                    <input
                      value={brandDraft.description}
                      onChange={(event) =>
                        setBrandDraft((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                    />
                  </label>
                </div>
                <label className="admin-verified-brand">
                  <input
                    type="checkbox"
                    checked={brandDraft.verified}
                    onChange={(event) =>
                      setBrandDraft((current) => ({
                        ...current,
                        verified: event.target.checked,
                      }))
                    }
                  />
                  Brand details verified
                </label>
                <div className="admin-form__actions">
                  <button className="button button--primary button--small">
                    <Plus size={14} />
                    {brandDraft.id ? "Save brand" : "Add brand"}
                  </button>
                  <button
                    type="button"
                    className="button button--quiet"
                    onClick={() =>
                      setBrandDraft({
                        id: "",
                        name: "",
                        description: "",
                        logo: "/assets/brands/catalog-sample.svg",
                        verified: false,
                      })
                    }
                  >
                    Clear
                  </button>
                </div>
              </form>
              <div className="admin-product-list">
                {brands.map((brand) => (
                  <div key={brand.id}>
                    <img src={brand.logo} alt="" />
                    <span>
                      <strong>{brand.name}</strong>
                      <small>
                        {brand.verified ? "Verified" : "Unverified sample"} ·{" "}
                        {brand.description}
                      </small>
                    </span>
                    <button
                      className="icon-button"
                      onClick={() => setBrandDraft({ ...brand })}
                      aria-label={`Edit ${brand.name}`}
                    >
                      <Settings2 size={15} />
                    </button>
                    <button
                      className="icon-button icon-button--danger"
                      onClick={() =>
                        onBrands(brands.filter((item) => item.id !== brand.id))
                      }
                      aria-label={`Remove ${brand.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {tab === "store" && (
            <>
              <div className="admin-section-heading">
                <div>
                  <h3>Storefront settings</h3>
                  <p>
                    Saved locally until you export and commit
                    store-settings.json.
                  </p>
                </div>
              </div>
              <div className="admin-form">
                <div className="admin-form__grid">
                  <label>
                    Store name
                    <input
                      value={settings.storeName}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          storeName: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label>
                    Tagline
                    <input
                      value={settings.tagline}
                      onChange={(event) =>
                        onSettings({ ...settings, tagline: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    Logo asset path
                    <input
                      value={settings.logo}
                      onChange={(event) =>
                        onSettings({ ...settings, logo: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    Favicon asset path
                    <input
                      value={settings.favicon}
                      onChange={(event) =>
                        onSettings({ ...settings, favicon: event.target.value })
                      }
                    />
                  </label>
                  <label className="field-full">
                    Store description
                    <textarea
                      rows={3}
                      value={settings.description}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          description: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label>
                    Contact email
                    <input
                      type="email"
                      value={settings.contactEmail}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          contactEmail: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label>
                    GitHub repository (owner/name)
                    <input
                      value={settings.githubRepository}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          githubRepository: event.target.value,
                        })
                      }
                      placeholder="owner/repository"
                    />
                  </label>
                  <label>
                    Currency code
                    <input
                      value={settings.currency}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          currency: event.target.value.toUpperCase(),
                        })
                      }
                    />
                  </label>
                  <label>
                    Currency symbol
                    <input
                      value={settings.currencySymbol}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          currencySymbol: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="admin-verified-brand">
                    <input
                      type="checkbox"
                      checked={settings.sampleCatalog}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          sampleCatalog: event.target.checked,
                        })
                      }
                    />
                    Show sample-catalog notice
                  </label>
                  <label className="field-full">
                    Shipping estimate notice
                    <input
                      value={settings.shippingEstimate}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          shippingEstimate: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="field-full">
                    Shipping policy
                    <textarea
                      rows={3}
                      value={settings.shippingPolicy}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          shippingPolicy: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="field-full">
                    Return policy
                    <textarea
                      rows={3}
                      value={settings.returnPolicy}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          returnPolicy: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label className="field-full">
                    Refund policy
                    <textarea
                      rows={3}
                      value={settings.refundPolicy}
                      onChange={(event) =>
                        onSettings({
                          ...settings,
                          refundPolicy: event.target.value,
                        })
                      }
                    />
                  </label>
                </div>
                <div className="admin-section-heading admin-section-heading--collections">
                  <div>
                    <h3>Featured collections</h3>
                    <p>Select products for each curated collection.</p>
                  </div>
                </div>
                {collections.map((collection) => (
                  <fieldset className="collection-editor" key={collection.id}>
                    <legend>{collection.title}</legend>
                    {products.map((product) => (
                      <label key={product.id}>
                        <input
                          type="checkbox"
                          checked={collection.productIds.includes(product.id)}
                          onChange={(event) =>
                            updateCollectionProduct(
                              collection.id,
                              product.id,
                              event.target.checked,
                            )
                          }
                        />
                        <span>{product.name}</span>
                      </label>
                    ))}
                  </fieldset>
                ))}
                <div className="admin-section-heading admin-section-heading--collections">
                  <div>
                    <h3>Homepage banner</h3>
                    <p>Static promotional text and image path.</p>
                  </div>
                </div>
                {banners.map((banner, index) => (
                  <div className="admin-form__grid" key={banner.id}>
                    <label>
                      Hero title
                      <input
                        value={banner.title}
                        onChange={(event) =>
                          onBanners(
                            banners.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, title: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </label>
                    <label>
                      Eyebrow
                      <input
                        value={banner.eyebrow}
                        onChange={(event) =>
                          onBanners(
                            banners.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, eyebrow: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </label>
                    <label className="field-full">
                      Subtitle
                      <input
                        value={banner.subtitle}
                        onChange={(event) =>
                          onBanners(
                            banners.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, subtitle: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </label>
                    <label className="field-full">
                      Banner image path
                      <input
                        value={banner.image}
                        onChange={(event) =>
                          onBanners(
                            banners.map((item, itemIndex) =>
                              itemIndex === index
                                ? { ...item, image: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </label>
                  </div>
                ))}
                <button
                  className="button button--outline button--small"
                  onClick={() => downloadJson("store-settings.json", settings)}
                >
                  <Download size={14} />
                  Export settings
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
