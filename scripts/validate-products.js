import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';

const dataRoot = resolve('public/data');
const publicRoot = resolve('public');
const errors = [];

function loadJson(filename) {
  try {
    return JSON.parse(readFileSync(resolve(dataRoot, filename), 'utf8'));
  } catch (error) {
    errors.push(`${filename}: ${error.message}`);
    return null;
  }
}

function records(filename, value, fields) {
  if (!Array.isArray(value)) {
    errors.push(`${filename}: expected an array`);
    return [];
  }
  const ids = new Set();
  for (const [index, item] of value.entries()) {
    for (const field of fields) {
      if (typeof item[field] !== 'string' || item[field].trim() === '') {
        errors.push(`${filename}[${index}]: missing string field "${field}"`);
      }
    }
    if (item.id && ids.has(item.id)) errors.push(`${filename}[${index}]: duplicate id "${item.id}"`);
    if (item.id) ids.add(item.id);
  }
  return value;
}

function localAsset(reference, label) {
  if (typeof reference !== 'string' || !reference.startsWith('/')) {
    errors.push(`${label}: use a root-relative repository asset path`);
    return;
  }
  const assetPath = resolve(publicRoot, `.${reference}`);
  const pathFromPublic = relative(publicRoot, assetPath);
  if (pathFromPublic.startsWith('..') || isAbsolute(pathFromPublic) || !existsSync(assetPath)) {
    errors.push(`${label}: repository asset not found or outside public/: "${reference}"`);
  }
}

const products = records('products.json', loadJson('products.json'), ['id', 'name', 'slug', 'brand', 'category', 'subcategory', 'description']);
const categories = records('categories.json', loadJson('categories.json'), ['id', 'name', 'slug', 'description', 'banner']);
const brands = records('brands.json', loadJson('brands.json'), ['id', 'name', 'description', 'logo']);
const banners = records('banners.json', loadJson('banners.json'), ['id', 'title', 'subtitle', 'image', 'primaryHref', 'secondaryHref']);
const collections = records('collections.json', loadJson('collections.json'), ['id', 'title', 'description', 'image']);
const reviews = loadJson('reviews.json');
const settings = loadJson('store-settings.json');
const navigation = loadJson('navigation.json');

const productIds = new Set(products.map((product) => product.id));
const productSlugs = new Set();
const brandNames = new Set(brands.map((brand) => brand.name.toLowerCase()));
const categoryNames = new Set(categories.map((category) => category.name.toLowerCase()));
const subcategoryNames = new Set(categories.flatMap((category) => (category.children ?? []).map((child) => child.name.toLowerCase())));

for (const [index, product] of products.entries()) {
  if (productSlugs.has(product.slug)) errors.push(`products.json[${index}]: duplicate slug "${product.slug}"`);
  productSlugs.add(product.slug);
  if (!Number.isFinite(product.price) || product.price < 0) errors.push(`products.json[${index}]: price must be a non-negative number`);
  if (product.salePrice !== null && (!Number.isFinite(product.salePrice) || product.salePrice < 0 || product.salePrice >= product.price)) errors.push(`products.json[${index}]: salePrice must be null or less than price`);
  if (product.stock !== null && (!Number.isInteger(product.stock) || product.stock < 0)) errors.push(`products.json[${index}]: stock must be null or a non-negative integer`);
  if (!categoryNames.has(String(product.category).toLowerCase())) errors.push(`products.json[${index}]: unknown category "${product.category}"`);
  if (product.subcategory && subcategoryNames.size && !subcategoryNames.has(String(product.subcategory).toLowerCase())) errors.push(`products.json[${index}]: unknown subcategory "${product.subcategory}"`);
  if (!brandNames.has(String(product.brand).toLowerCase())) errors.push(`products.json[${index}]: unknown brand "${product.brand}"`);
  if (!Array.isArray(product.images) || product.images.length === 0) errors.push(`products.json[${index}]: add at least one product image`);
  for (const [imageIndex, image] of (product.images ?? []).entries()) localAsset(image.src, `products.json[${index}].images[${imageIndex}]`);
  for (const field of ['ingredients', 'benefits', 'skinTypes', 'tags', 'variations']) if (!Array.isArray(product[field])) errors.push(`products.json[${index}]: ${field} must be an array`);
}

for (const [index, category] of categories.entries()) localAsset(category.banner, `categories.json[${index}].banner`);
for (const [index, brand] of brands.entries()) localAsset(brand.logo, `brands.json[${index}].logo`);
for (const [index, banner] of banners.entries()) localAsset(banner.image, `banners.json[${index}].image`);

for (const [index, collection] of collections.entries()) {
  localAsset(collection.image, `collections.json[${index}].image`);
  for (const productId of collection.productIds ?? []) if (!productIds.has(productId)) errors.push(`collections.json[${index}]: unknown product "${productId}"`);
}

if (!Array.isArray(reviews)) errors.push('reviews.json: expected an array');
for (const [index, review] of (Array.isArray(reviews) ? reviews : []).entries()) {
  if (!productIds.has(review.productId)) errors.push(`reviews.json[${index}]: unknown product "${review.productId}"`);
  if (!Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5) errors.push(`reviews.json[${index}]: rating must be an integer from 1 to 5`);
  if (typeof review.approved !== 'boolean' || typeof review.sample !== 'boolean') errors.push(`reviews.json[${index}]: approved and sample must be booleans`);
  for (const [imageIndex, image] of (review.images ?? []).entries()) localAsset(image.src, `reviews.json[${index}].images[${imageIndex}]`);
}

if (!settings || settings.canonicalUrl !== 'https://koreanbeautycity.com') errors.push('store-settings.json: canonicalUrl must be https://koreanbeautycity.com');
if (!settings || !/^[A-Z]{3}$/.test(settings.currency)) errors.push('store-settings.json: currency must be a 3-letter ISO code');
if (!Array.isArray(navigation)) errors.push('navigation.json: expected an array');
for (const [index, item] of (Array.isArray(navigation) ? navigation : []).entries()) {
  if (!item.label || !item.href?.startsWith('/')) errors.push(`navigation.json[${index}]: label and root-relative href are required`);
}

if (errors.length) {
  console.error(`Product validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Product validation passed: ${products.length} products, ${categories.length} categories, ${brands.length} brands, ${collections.length} collections, ${reviews.length} approved-data records.`);
}
