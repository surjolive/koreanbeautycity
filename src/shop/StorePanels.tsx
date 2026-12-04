import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import type { CartLine, Product, StoreSettings } from "../types";
import { downloadJson } from "../utils/storage";
import { cartTotals, productPrice } from "./utils";
import { formatPrice } from "./ProductCard";

type CartProps = {
  lines: CartLine[];
  products: Product[];
  settings: StoreSettings;
  onClose: () => void;
  onNavigate: (path: string) => void;
  onQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
};

export function CartDrawer({
  lines,
  products,
  settings,
  onClose,
  onNavigate,
  onQuantity,
  onRemove,
}: CartProps) {
  const { validLines, subtotal } = cartTotals(lines, products);
  return (
    <div
      className="overlay cart-overlay"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
      >
        <header className="panel-heading">
          <div>
            <span className="eyebrow">Your edit</span>
            <h2>
              Shopping bag{" "}
              <small>
                ({validLines.reduce((sum, item) => sum + item.line.quantity, 0)}
                )
              </small>
            </h2>
          </div>
          <button
            className="header-icon"
            onClick={onClose}
            aria-label="Close shopping bag"
          >
            <X size={20} />
          </button>
        </header>
        <div className="cart-drawer__body">
          {!validLines.length ? (
            <div className="shop-empty">
              <span>
                <ShoppingBag size={22} />
              </span>
              <h3>Your bag is taking a breather</h3>
              <p>
                Explore the catalog preview and add something to your local bag.
              </p>
              <button
                className="button button--primary"
                onClick={() => {
                  onClose();
                  onNavigate("/shop");
                }}
              >
                Browse products
                <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            validLines.map(({ line, product }) => (
              <article className="cart-line" key={product.id}>
                <button
                  className="cart-line__image"
                  onClick={() => {
                    onClose();
                    onNavigate(`/product/${product.slug}`);
                  }}
                >
                  <img
                    src={product.images[0]?.src}
                    alt={product.images[0]?.alt ?? product.name}
                  />
                </button>
                <div className="cart-line__detail">
                  <span className="eyebrow">{product.brand}</span>
                  <button
                    className="cart-line__name"
                    onClick={() => {
                      onClose();
                      onNavigate(`/product/${product.slug}`);
                    }}
                  >
                    {product.name}
                  </button>
                  {line.variation && <small>{line.variation}</small>}
                  <span className="cart-line__price">
                    {formatPrice(productPrice(product), settings)}
                  </span>
                  <div className="quantity-control">
                    <button
                      onClick={() => onQuantity(product.id, line.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={13} />
                    </button>
                    <span>{line.quantity}</span>
                    <button
                      onClick={() => onQuantity(product.id, line.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  <small className="stock-note">
                    {product.stock === null
                      ? "Availability to be confirmed"
                      : product.stock === 0
                        ? "Out of stock"
                        : `${product.stock} available`}
                  </small>
                </div>
                <button
                  className="icon-button cart-line__remove"
                  onClick={() => onRemove(product.id)}
                  aria-label={`Remove ${product.name}`}
                >
                  <Trash2 size={16} />
                </button>
              </article>
            ))
          )}
        </div>
        {validLines.length > 0 && (
          <footer className="cart-drawer__footer">
            <div className="subtotal-line">
              <span>Subtotal estimate</span>
              <strong>{formatPrice(subtotal, settings)}</strong>
            </div>
            <p>
              Shipping and any discount will be confirmed by the store team.
              Sample catalog prices are illustrative only.
            </p>
            <button
              className="button button--primary checkout-cta"
              onClick={() => {
                onClose();
                onNavigate("/checkout");
              }}
            >
              Continue to checkout
              <ArrowRight size={15} />
            </button>
            <button
              className="button button--quiet continue-shopping"
              onClick={onClose}
            >
              <ArrowLeft size={14} />
              Continue shopping
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}

type CheckoutProps = {
  lines: CartLine[];
  products: Product[];
  settings: StoreSettings;
  repository: string;
  onNavigate: (path: string) => void;
};
type CheckoutFields = {
  fullName: string;
  email: string;
  phone: string;
  division: string;
  district: string;
  city: string;
  address: string;
  postalCode: string;
  billingSameAsPresent: boolean;
  billingDivision: string;
  billingDistrict: string;
  billingCity: string;
  billingAddress: string;
  billingPostalCode: string;
  notes: string;
  payment: string;
};

const bangladeshDistricts: Record<string, string[]> = {
  Barishal: ["Barguna", "Barishal", "Bhola", "Jhalokati", "Patuakhali", "Pirojpur"],
  Chattogram: [
    "Bandarban", "Brahmanbaria", "Chandpur", "Chattogram", "Cumilla",
    "Cox's Bazar", "Feni", "Khagrachhari", "Lakshmipur", "Noakhali",
    "Rangamati",
  ],
  Dhaka: [
    "Dhaka", "Faridpur", "Gazipur", "Gopalganj", "Kishoreganj", "Madaripur",
    "Manikganj", "Munshiganj", "Narayanganj", "Narsingdi", "Rajbari",
    "Shariatpur", "Tangail",
  ],
  Khulna: [
    "Bagerhat", "Chuadanga", "Jashore", "Jhenaidah", "Khulna", "Kushtia",
    "Magura", "Meherpur", "Narail", "Satkhira",
  ],
  Mymensingh: ["Jamalpur", "Mymensingh", "Netrokona", "Sherpur"],
  Rajshahi: [
    "Bogura", "Joypurhat", "Naogaon", "Natore", "Chapainawabganj", "Pabna",
    "Rajshahi", "Sirajganj",
  ],
  Rangpur: [
    "Dinajpur", "Gaibandha", "Kurigram", "Lalmonirhat", "Nilphamari",
    "Panchagarh", "Rangpur", "Thakurgaon",
  ],
  Sylhet: ["Habiganj", "Moulvibazar", "Sunamganj", "Sylhet"],
};

export function CheckoutPage({
  lines,
  products,
  settings,
  repository,
  onNavigate,
}: CheckoutProps) {
  const [fields, setFields] = useState<CheckoutFields>({
    fullName: "",
    email: "",
    phone: "",
    division: "",
    district: "",
    city: "",
    address: "",
    postalCode: "",
    billingSameAsPresent: true,
    billingDivision: "",
    billingDistrict: "",
    billingCity: "",
    billingAddress: "",
    billingPostalCode: "",
    notes: "",
    payment: "Cash on delivery",
  });
  const [prepared, setPrepared] = useState(false);
  const [preparedReference, setPreparedReference] = useState("");
  const { validLines } = useMemo(
    () => cartTotals(lines, products),
    [lines, products],
  );
  const discount = validLines.reduce(
    (sum, item) =>
      sum +
      Math.max(0, item.product.price - productPrice(item.product)) *
        item.line.quantity,
    0,
  );
  const regularSubtotal = validLines.reduce(
    (sum, { line, product }) => sum + product.price * line.quantity,
    0,
  );
  const estimatedTotal = regularSubtotal - discount;
  const hasSample = validLines.some(({ product }) => product.sample);
  const issueBody = [
    `Order request reference: ${preparedReference}`,
    "",
    "Product IDs and quantities:",
    ...validLines.map(
      ({ line, product }) => `- ${product.id}: ${line.quantity}`,
    ),
    "",
    "No customer name, address, phone, email, payment data, or order JSON is included in this public issue.",
    "This is a request for maintainer review only. It is not a confirmed order, payment, or stock reservation.",
  ].join("\n");
  const issueLink =
    repository.includes("/") && preparedReference
      ? `https://github.com/${repository}/issues/new?template=order-request.yml&title=${encodeURIComponent(`Order request review: ${preparedReference}`)}&body=${encodeURIComponent(issueBody)}`
      : "";

  function update<K extends keyof CheckoutFields>(
    key: K,
    value: CheckoutFields[K],
  ) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  function prepareOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validLines.length) return;
    const reference = `KBC-${Date.now().toString(36).toUpperCase()}`;
    const orderDraft = {
      reference,
      status: "draft-only-not-submitted",
      createdAt: new Date().toISOString(),
      customer: {
        fullName: fields.fullName,
        email: fields.email,
        phone: fields.phone,
      },
      presentAddress: {
        country: "Bangladesh",
        division: fields.division,
        district: fields.district,
        cityOrUpazila: fields.city,
        address: fields.address,
        postalCode: fields.postalCode,
      },
      billingAddress: fields.billingSameAsPresent
        ? {
            sameAsPresentAddress: true,
            country: "Bangladesh",
            division: fields.division,
            district: fields.district,
            cityOrUpazila: fields.city,
            address: fields.address,
            postalCode: fields.postalCode,
          }
        : {
            sameAsPresentAddress: false,
            country: "Bangladesh",
            division: fields.billingDivision,
            district: fields.billingDistrict,
            cityOrUpazila: fields.billingCity,
            address: fields.billingAddress,
            postalCode: fields.billingPostalCode,
          },
      orderNotes: fields.notes,
      items: validLines.map(({ line, product }) => ({
        productId: product.id,
        productName: product.name,
        quantity: line.quantity,
        variation: line.variation ?? "",
        currentUnitPrice: productPrice(product),
        currency: settings.currency,
        sample: product.sample,
      })),
      subtotalEstimate: regularSubtotal,
      discountEstimate: discount,
      totalEstimate: estimatedTotal,
      shipping: "To be confirmed by store team",
      payment: fields.payment,
      note: "This file is stored/downloaded by the customer. No order has been transmitted or confirmed; payment and stock require manual verification.",
    };
    downloadJson(`${reference.toLowerCase()}-order-request.json`, orderDraft);
    setPreparedReference(reference);
    setPrepared(true);
  }

  if (!validLines.length)
    return (
      <section className="checkout-page">
        <button className="back-link" onClick={() => onNavigate("/shop")}>
          <ArrowLeft size={15} />
          Continue shopping
        </button>
        <div className="shop-empty">
          <span>
            <ShoppingBag size={22} />
          </span>
          <h2>Your bag is empty</h2>
          <p>Add catalog items before preparing an order request.</p>
          <button
            className="button button--primary"
            onClick={() => onNavigate("/shop")}
          >
            Browse products
          </button>
        </div>
      </section>
    );

  return (
    <section className="checkout-page">
      <button className="back-link" onClick={() => onNavigate("/cart")}>
        <ArrowLeft size={15} />
        Back to bag
      </button>
      <div className="page-title">
        <span className="eyebrow">A careful checkout</span>
        <h1>Delivery details</h1>
        <p>
          Prepare a local request. This static site cannot securely transmit or
          confirm an order.
        </p>
      </div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={prepareOrder}>
          <p className="required-fields-note">
            <span aria-hidden="true">*</span> Required fields
          </p>
          <section>
            <h2>Contact</h2>
            <div className="field-grid">
              <label className="required-field">
                Full name
                <input
                  required
                  autoComplete="name"
                  value={fields.fullName}
                  onChange={(event) => update("fullName", event.target.value)}
                />
              </label>
              <label className="required-field">
                Email
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={fields.email}
                  onChange={(event) => update("email", event.target.value)}
                />
              </label>
              <label className="required-field">
                Phone number
                <input
                  required
                  autoComplete="tel"
                  type="tel"
                  inputMode="tel"
                  pattern="(?:01[3-9][0-9]{8}|\+?8801[3-9][0-9]{8})"
                  title="Enter a valid Bangladesh mobile number, such as 01712345678 or +8801712345678."
                  placeholder="01XXXXXXXXX"
                  value={fields.phone}
                  onChange={(event) => update("phone", event.target.value)}
                />
              </label>
            </div>
          </section>
          <section>
            <h2>Present / delivery address</h2>
            <div className="field-grid">
              <label>
                Country
                <input
                  readOnly
                  autoComplete="country-name"
                  value="Bangladesh"
                />
              </label>
              <label className="required-field">
                Division
                <select
                  required
                  autoComplete="address-level1"
                  value={fields.division}
                  onChange={(event) => {
                    update("division", event.target.value);
                    update("district", "");
                  }}
                >
                  <option value="">Select division</option>
                  {Object.keys(bangladeshDistricts).map((division) => (
                    <option key={division} value={division}>
                      {division}
                    </option>
                  ))}
                </select>
              </label>
              <label className="required-field">
                District
                <select
                  required
                  autoComplete="address-level2"
                  disabled={!fields.division}
                  value={fields.district}
                  onChange={(event) => update("district", event.target.value)}
                >
                  <option value="">Select district</option>
                  {(bangladeshDistricts[fields.division] ?? []).map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </label>
              <label className="required-field">
                City / Upazila
                <input
                  required
                  autoComplete="address-level3"
                  placeholder="Enter your city, upazila, or town"
                  value={fields.city}
                  onChange={(event) => update("city", event.target.value)}
                />
              </label>
              <label className="field-full required-field">
                Present address (house, road, area)
                <textarea
                  required
                  rows={3}
                  autoComplete="street-address"
                  placeholder="House or flat, road, area or village"
                  value={fields.address}
                  onChange={(event) => update("address", event.target.value)}
                />
              </label>
              <label>
                Postal code
                <input
                  autoComplete="postal-code"
                  value={fields.postalCode}
                  onChange={(event) => update("postalCode", event.target.value)}
                />
              </label>
              <label>
                Order notes
                <textarea
                  rows={2}
                  value={fields.notes}
                  onChange={(event) => update("notes", event.target.value)}
                />
              </label>
            </div>
          </section>
          <section>
            <h2>Billing address</h2>
            <label className="billing-same-address">
              <input
                type="checkbox"
                checked={fields.billingSameAsPresent}
                onChange={(event) =>
                  update("billingSameAsPresent", event.target.checked)
                }
              />
              <span>Billing address is the same as present address</span>
            </label>
            {!fields.billingSameAsPresent && (
              <div className="field-grid billing-address-fields">
                <label>
                  Country
                  <input
                    readOnly
                    autoComplete="country-name"
                    value="Bangladesh"
                  />
                </label>
                <label className="required-field">
                  Division
                  <select
                    required
                    autoComplete="address-level1"
                    value={fields.billingDivision}
                    onChange={(event) => {
                      update("billingDivision", event.target.value);
                      update("billingDistrict", "");
                    }}
                  >
                    <option value="">Select division</option>
                    {Object.keys(bangladeshDistricts).map((division) => (
                      <option key={division} value={division}>
                        {division}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="required-field">
                  District
                  <select
                    required
                    autoComplete="address-level2"
                    disabled={!fields.billingDivision}
                    value={fields.billingDistrict}
                    onChange={(event) =>
                      update("billingDistrict", event.target.value)
                    }
                  >
                    <option value="">Select district</option>
                    {(bangladeshDistricts[fields.billingDivision] ?? []).map(
                      (district) => (
                        <option key={district} value={district}>
                          {district}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <label className="required-field">
                  City / Upazila
                  <input
                    required
                    autoComplete="address-level3"
                    value={fields.billingCity}
                    onChange={(event) =>
                      update("billingCity", event.target.value)
                    }
                  />
                </label>
                <label className="field-full required-field">
                  Billing address (house, road, area)
                  <textarea
                    required
                    rows={3}
                    autoComplete="street-address"
                    placeholder="House or flat, road, area or village"
                    value={fields.billingAddress}
                    onChange={(event) =>
                      update("billingAddress", event.target.value)
                    }
                  />
                </label>
                <label>
                  Postal code
                  <input
                    autoComplete="postal-code"
                    value={fields.billingPostalCode}
                    onChange={(event) =>
                      update("billingPostalCode", event.target.value)
                    }
                  />
                </label>
              </div>
            )}
          </section>
          <section>
            <h2>Payment preference</h2>
            <div className="payment-options">
              <label>
                <input
                  type="radio"
                  name="payment"
                  value="Cash on delivery"
                  checked={fields.payment === "Cash on delivery"}
                  onChange={(event) => update("payment", event.target.value)}
                />
                <span>
                  <strong>Cash on delivery</strong>
                  <small>
                    Preference only. Availability must be confirmed by the
                    store.
                  </small>
                </span>
              </label>
              <label>
                <input
                  type="radio"
                  name="payment"
                  value="Bank transfer"
                  checked={fields.payment === "Bank transfer"}
                  onChange={(event) => update("payment", event.target.value)}
                />
                <span>
                  <strong>Bank transfer</strong>
                  <small>
                    Do not transfer funds until the store provides verified
                    instructions.
                  </small>
                </span>
              </label>
            </div>
          </section>
          <div className="checkout-privacy">
            <strong>Private details stay in your downloaded file.</strong>
            <p>
              Order details include your name, address, phone, and email. They
              are not placed into a public GitHub issue. Keep the downloaded
              file private and share it only through a verified private store
              contact, if one is configured.
            </p>
          </div>
          <button
            className="button button--primary checkout-submit"
            type="submit"
          >
            <Check size={16} />
            Prepare order request
          </button>
          {prepared && (
            <div className="order-prepared">
              <Check size={17} />
              <div>
                <strong>Request file prepared on this device.</strong>
                <p>
                  No order was sent, payment was not processed, and stock has
                  not been reserved.
                </p>
                {issueLink && (
                  <a href={issueLink} target="_blank" rel="noreferrer">
                    Open a public review issue (no personal details){" "}
                    <ArrowRight size={13} />
                  </a>
                )}
              </div>
            </div>
          )}
        </form>
        <aside className="order-summary">
          <span className="eyebrow">Order summary</span>
          <h2>
            {validLines.length} item{validLines.length === 1 ? "" : "s"}
          </h2>
          {validLines.map(({ line, product }) => (
            <div className="summary-item" key={product.id}>
              <img src={product.images[0]?.src} alt="" />
              <div>
                <strong>{product.name}</strong>
                <small>
                  Qty {line.quantity}
                  {line.variation ? ` / ${line.variation}` : ""}
                </small>
              </div>
              <span>
                {formatPrice(productPrice(product) * line.quantity, settings)}
              </span>
            </div>
          ))}
          <div className="summary-rule">
            <span>Subtotal estimate</span>
            <strong>{formatPrice(regularSubtotal, settings)}</strong>
          </div>
          {discount > 0 && (
            <div className="summary-rule">
              <span>{hasSample ? "Sample discount" : "Discount"}</span>
              <strong>-{formatPrice(discount, settings)}</strong>
            </div>
          )}
          <div className="summary-rule">
            <span>Shipping</span>
            <span className="muted">To be confirmed</span>
          </div>
          <div className="summary-total">
            <span>Estimated total</span>
            <strong>{formatPrice(estimatedTotal, settings)}</strong>
          </div>
          <p>{settings.shippingEstimate}</p>
          {hasSample && (
            <div className="sample-warning">
              This cart contains example products and prices. It is not a real
              offer and cannot be purchased.
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
