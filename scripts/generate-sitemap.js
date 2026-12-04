import { readFileSync, writeFileSync } from "node:fs";

const baseUrl = "https://koreanbeautycity.com";
const products = JSON.parse(readFileSync("public/data/products.json", "utf8"));
const categories = JSON.parse(
  readFileSync("public/data/categories.json", "utf8"),
);
const staticRoutes = [
  "/",
  "/shop",
  "/collections",
  "/brands",
  "/about",
  "/contact",
  "/faq",
  "/shipping",
  "/returns",
  "/refunds",
  "/privacy",
  "/terms",
];
const routes = new Set([
  ...staticRoutes,
  ...categories.map((category) => `/category/${category.slug}`),
  ...products
    .filter((product) => product.published && !product.sample)
    .map((product) => `/product/${product.slug}`),
]);
const xmlEscape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const urls = [...routes]
  .map(
    (route) =>
      `  <url><loc>${xmlEscape(`${baseUrl}${route === "/" ? "/" : route}`)}</loc></url>`,
  )
  .join("\n");
writeFileSync(
  "public/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);
console.log(`Generated sitemap with ${routes.size} verified store routes.`);
