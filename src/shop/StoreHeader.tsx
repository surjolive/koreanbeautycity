import { useRef, useState } from "react";
import {
  ChevronDown,
  Heart,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import type { Category } from "../types";

export type ShopSuggestion = {
  id: string;
  label: string;
  detail: string;
  image: string;
  path: string;
};

type StoreHeaderProps = {
  categories: Category[];
  path: string;
  query: string;
  suggestions: ShopSuggestion[];
  cartCount: number;
  wishlistCount: number;
  dark: boolean;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  onNavigate: (path: string) => void;
  onCart: () => void;
  onTheme: () => void;
};

export default function StoreHeader({
  categories,
  path,
  query,
  suggestions,
  cartCount,
  wishlistCount,
  dark,
  onQueryChange,
  onSearch,
  onNavigate,
  onCart,
  onTheme,
}: StoreHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("");
  const [focused, setFocused] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const activeCategory = categories.find(
    (category) => category.slug === activeMenu,
  );

  function navigate(nextPath: string) {
    onNavigate(nextPath);
    setMenuOpen(false);
    setActiveMenu("");
    setFocused(false);
    setSearchOpen(false);
  }

  return (
    <>
      <div className="announcement-bar">
        <span>YOUR DESTINATION FOR KOREAN BEAUTY & SKINCARE</span>
        <button onClick={() => navigate("/shop")}>
          Catalog preview · sample prices & availability
        </button>
      </div>
      <header className="store-header">
        <button
          className="mobile-menu-button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <button
          className="store-logo"
          onClick={() => navigate("/")}
          aria-label="Korean Beauty City home"
        >
          <img src="/logo.svg" alt="Korean Beauty City" />
        </button>
        <nav
          className={`primary-nav${menuOpen ? " is-open" : ""}`}
          aria-label="Main navigation"
        >
          <button
            className={path === "/shop" ? "is-active" : ""}
            onClick={() => navigate("/shop")}
          >
            Shop all
          </button>
          {categories.slice(0, 5).map((category) => (
            <button
              key={category.id}
              className={path.includes(category.slug) ? "is-active" : ""}
              onMouseEnter={() => setActiveMenu(category.slug)}
              onFocus={() => setActiveMenu(category.slug)}
              onClick={() => navigate(`/category/${category.slug}`)}
            >
              {category.name}
              <ChevronDown size={12} />
            </button>
          ))}
          <button onClick={() => navigate("/brands")}>Brands</button>
        </nav>
        <div className="store-header__actions">
          <form
            className="store-search"
            onSubmit={(event) => {
              event.preventDefault();
              onSearch();
              setFocused(false);
              setSearchOpen(false);
            }}
            role="search"
          >
            <button
              className="store-search__trigger"
              type="button"
              aria-label="Open product search"
              onClick={() => {
                setSearchOpen(true);
                setFocused(true);
                requestAnimationFrame(() => searchInputRef.current?.focus());
              }}
            >
              <Search size={16} />
            </button>
            <input
              ref={searchInputRef}
              className={searchOpen ? "is-open" : ""}
              value={query}
              onFocus={() => setFocused(true)}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Search beauty essentials"
              aria-label="Search products"
            />
            {focused && query.length > 1 && suggestions.length > 0 && (
              <div className="store-search__suggestions">
                {suggestions.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => navigate(item.path)}
                  >
                    <img src={item.image} alt="" />
                    <span>
                      <strong>{item.label}</strong>
                      <small>{item.detail}</small>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </form>
          <button
            className="header-icon"
            onClick={onTheme}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
            title={dark ? "Light theme" : "Dark theme"}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            className="header-icon account-icon"
            onClick={() => navigate("/account")}
            aria-label="Account"
            title="Account"
          >
            <UserRound size={18} />
          </button>
          <button
            className="header-icon wishlist-icon"
            onClick={() => navigate("/wishlist")}
            aria-label={`Wishlist, ${wishlistCount} items`}
            title="Wishlist"
          >
            <Heart size={18} />
            {wishlistCount > 0 && (
              <span className="header-count">{wishlistCount}</span>
            )}
          </button>
          <button
            className="header-icon cart-icon"
            onClick={onCart}
            aria-label={`Cart, ${cartCount} items`}
            title="Shopping cart"
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && <span className="header-count">{cartCount}</span>}
          </button>
        </div>
        {activeCategory && (
          <div className="mega-menu" onMouseLeave={() => setActiveMenu("")}>
            <div>
              <span className="eyebrow">Shop {activeCategory.name}</span>
              <h3>{activeCategory.description}</h3>
              <button
                className="text-link"
                onClick={() => navigate(`/category/${activeCategory.slug}`)}
              >
                View all {activeCategory.name} <span>→</span>
              </button>
            </div>
            <div className="mega-menu__links">
              {activeCategory.children?.map((child) => (
                <button
                  key={child.id}
                  onClick={() =>
                    navigate(
                      `/category/${activeCategory.slug}?subcategory=${encodeURIComponent(child.name)}`,
                    )
                  }
                >
                  {child.name}
                </button>
              ))}
            </div>
            <img src={activeCategory.banner} alt="" />
          </div>
        )}
      </header>
      <nav className="mobile-shop-nav" aria-label="Mobile shopping navigation">
        <button
          className={path === "/" || path === "/shop" ? "is-active" : ""}
          onClick={() => navigate("/shop")}
        >
          <Search size={19} />
          <span>Shop</span>
        </button>
        <button
          className={path.startsWith("/category") ? "is-active" : ""}
          onClick={() => navigate("/collections")}
        >
          <Menu size={19} />
          <span>Categories</span>
        </button>
        <button
          className={path === "/wishlist" ? "is-active" : ""}
          onClick={() => navigate("/wishlist")}
        >
          <Heart size={19} />
          <span>Saved</span>
          {wishlistCount > 0 && <i>{wishlistCount}</i>}
        </button>
        <button
          className={path === "/account" ? "is-active" : ""}
          onClick={() => navigate("/account")}
        >
          <UserRound size={19} />
          <span>Account</span>
        </button>
        <button onClick={onCart}>
          <ShoppingBag size={19} />
          <span>Bag</span>
          {cartCount > 0 && <i>{cartCount}</i>}
        </button>
      </nav>
    </>
  );
}
