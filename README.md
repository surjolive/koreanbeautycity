# Korean Beauty City

**Your Destination for Korean Beauty & Skincare.**

A responsive beauty and cosmetics storefront built with React, Vite, TypeScript, and Tailwind CSS. It is a static GitHub Pages site with a repository-backed product catalog; it has no server, database, payment gateway, or authentication provider.

The included product records and artwork are **development samples**, not real offers. Product details, ingredients, brand relationships, prices, discounts, stock, shipping, and policies must be verified by the store team before publication or sale.

## Run locally

Requires Node.js 22 or newer and npm.

```sh
npm ci
npm run dev
```

Production validation and build:

```sh
npm run validate:content
npm run build
npm run preview
```

## GitHub Pages

1. Push this repository to GitHub and set `main` as the default branch.
2. In **Settings → Pages**, choose **GitHub Actions** as the publishing source.
3. Set `githubRepository` in `public/data/store-settings.json` to `OWNER/REPOSITORY`. This only enables repository/issue links; it does not authenticate the browser.
4. `public/CNAME` is configured for `koreanbeautycity.com`. Configure the domain DNS records with the domain provider, then enable HTTPS in GitHub Pages after GitHub verifies DNS.
5. Push to `main`. Actions validates product content, builds the static site, and deploys `dist` to Pages. The pull-request workflow validates product records and runs a production build.

The Vite base path is `/` for the custom domain. `public/404.html` preserves clean client-side product/category routes on direct navigation and refresh. The production prebuild generates `favicon.ico` and refreshes `sitemap.xml`; only published, non-sample products are added to the sitemap.

## Product catalog

Published data is JSON in `public/data/`:

- `products.json`: product IDs, descriptions, prices, variants, stock state, tags, and image paths
- `categories.json`: top-level and nested product categories with local banners
- `brands.json`: brand records and verification state
- `banners.json`: homepage banner content
- `collections.json`: curated product IDs
- `reviews.json`: approved review records only
- `store-settings.json` and `navigation.json`: store identity and navigation

Product and category artwork lives in `public/assets/`. Replace illustrative artwork with product images that the store has permission to publish. Use root-relative paths such as `/assets/products/item.webp` in JSON. Add approved updates through an authorized GitHub commit or reviewed pull request.

Run `npm run validate:content` before opening a pull request. It checks JSON shape, IDs/slugs, price and discount values, stock values, brand/category/subcategory/collection references, review approval fields, local image paths, and domain configuration.

## Orders, accounts, and publishing boundaries

- Cart, wishlist, recently viewed items, theme, account preferences, and newsletter preview entries live in this browser's `localStorage`; they are not accounts or cross-device data.
- Checkout recalculates from the latest product JSON and downloads an order-request JSON to the shopper's device. It does not transmit an order, reserve inventory, verify payment, or confirm a purchase. The request contains personal contact and address fields, so do not place that file in a public GitHub Issue or repository.
- Cash on delivery and bank transfer are preference-only UI options. Never pay until an authorized store process provides verified instructions.
- The Store Dashboard edits browser-local drafts and exports JSON. Image selection only prepares a repository path; the selected file is not uploaded. No GitHub token or secret is present in frontend code.
- Product and review suggestions use GitHub Issues when configured. Issues are public; do not include personal data. Reviews require maintainer approval before appearing in `reviews.json`.
- Order tracking and order history require an order record from an authorized workflow; this static site cannot look up live tracking or confirmed orders.
- The `Sample` catalog badge and site-wide preview notice remain until product records are verified and published.

GitHub Pages serves static files, Actions validates/deploys, and Issues collect public, non-sensitive suggestions. No external hosting, storage, database, API key, or backend service is used.
