/**
 * Navbar — sticky top navigation bar for ShopSmart AI.
 * Contains: logo, search bar, wishlist icon with badge, auth button, admin link.
 */

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bot,
  Heart,
  LogIn,
  LogOut,
  Package,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useWishlistCount } from "../hooks/useWishlist";

/**
 * Sticky top navbar with logo, search, wishlist counter, and auth controls.
 */
export function Navbar() {
  const { isAuthenticated, login, logout, isLoggingIn } = useAuth();
  const wishlistCount = useWishlistCount();
  const navigate = useNavigate();

  // Local search input state
  const [searchQuery, setSearchQuery] = useState("");

  // Submit search — navigate to /products with query param
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate({
        to: "/products",
        search: { q: searchQuery.trim(), category: "" },
      });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-card border-b border-border shadow-card">
      <div className="container mx-auto px-4 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 shrink-0 group"
          data-ocid="nav-logo"
          aria-label="ShopSmart AI — Home"
        >
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center shadow-card group-hover:shadow-elevated transition-smooth">
            <Bot size={18} className="text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-lg text-foreground hidden sm:block">
            Shop<span className="text-primary">Smart</span> AI
          </span>
        </Link>

        {/* Search bar — grows to fill available space */}
        <form onSubmit={handleSearch} className="flex-1 max-w-xl">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <Input
              type="search"
              placeholder="Search products, brands, categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 bg-background border-input focus-visible:ring-primary"
              aria-label="Search products"
              data-ocid="nav-search-input"
            />
          </div>
        </form>

        {/* Right-side actions */}
        <nav
          className="flex items-center gap-1 shrink-0"
          aria-label="User actions"
        >
          {/* Wishlist icon with item count badge */}
          <Link
            to="/wishlist"
            data-ocid="nav-wishlist"
            aria-label={`Wishlist — ${wishlistCount} items`}
          >
            <Button variant="ghost" size="icon" className="relative h-9 w-9">
              <Heart size={18} className="text-foreground" />
              {wishlistCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-1 -right-1 h-4 min-w-4 px-1 text-[10px] rounded-full flex items-center justify-center leading-none"
                  data-ocid="nav-wishlist-count"
                >
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </Badge>
              )}
            </Button>
          </Link>

          {/* Products link */}
          <Link
            to="/products"
            search={{ q: "", category: "" }}
            data-ocid="nav-products"
          >
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              aria-label="Browse products"
            >
              <Package size={18} className="text-foreground" />
            </Button>
          </Link>

          {/* Admin link — only shown to admin users (the page itself enforces this) */}
          <Link to="/admin" data-ocid="nav-admin" aria-label="Admin dashboard">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <ShieldCheck
                size={18}
                className="text-muted-foreground hover:text-foreground transition-colors"
              />
            </Button>
          </Link>

          {/* Auth button */}
          {isAuthenticated ? (
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="gap-1.5 ml-1 hidden sm:flex"
              data-ocid="nav-logout-btn"
            >
              <LogOut size={14} />
              Logout
            </Button>
          ) : (
            <Button
              variant="default"
              size="sm"
              onClick={login}
              disabled={isLoggingIn}
              className="gap-1.5 ml-1 hidden sm:flex"
              data-ocid="nav-login-btn"
            >
              <LogIn size={14} />
              {isLoggingIn ? "Logging in..." : "Login"}
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
