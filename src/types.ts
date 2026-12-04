export type ProductImage = { src: string; alt: string };
export type ProductVariation = { type: string; options: string[] };

export type Product = {
  id: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  subcategory: string;
  price: number;
  salePrice: number | null;
  currency: string;
  images: ProductImage[];
  description: string;
  ingredients: string[];
  benefits: string[];
  skinTypes: string[];
  size: string;
  variations: ProductVariation[];
  stock: number | null;
  featured: boolean;
  bestSelling?: boolean;
  trending?: boolean;
  published: boolean;
  sample: boolean;
  tags: string[];
  createdAt: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  banner: string;
  parentId?: string;
  children?: { id: string; name: string }[];
};

export type Brand = {
  id: string;
  name: string;
  description: string;
  verified: boolean;
  logo: string;
};
export type Collection = {
  id: string;
  title: string;
  description: string;
  productIds: string[];
  image: string;
};
export type StoreBanner = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};
export type Review = {
  id: string;
  productId: string;
  customerName: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  approved: boolean;
  sample: boolean;
  images?: ProductImage[];
};
export type CartLine = {
  productId: string;
  quantity: number;
  variation?: string;
};
export type StoreSettings = {
  storeName: string;
  shortName: string;
  tagline: string;
  description: string;
  canonicalUrl: string;
  githubRepository: string;
  currency: string;
  currencySymbol: string;
  shippingEstimate: string;
  shippingPolicy: string;
  returnPolicy: string;
  refundPolicy: string;
  contactEmail: string;
  logo: string;
  favicon: string;
  sampleCatalog: boolean;
  newsletterEnabled: boolean;
  defaultTheme: string;
};
