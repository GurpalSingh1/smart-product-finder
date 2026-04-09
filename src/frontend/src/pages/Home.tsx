/**
 * Home page — hero section + category cards + featured products grid + footer.
 * This is the main landing page for ShopSmart AI.
 */

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  Cpu,
  Headphones,
  Laptop,
  Search,
  Shirt,
  ShoppingBag,
  Smartphone,
  Star,
  Watch,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { ProductCard } from "../components/ProductCard";
import { useCategories, useProducts } from "../hooks/useProducts";

// ─── Category config with icons ────────────────────────────────────────────
const CATEGORY_CONFIG: Record<
  string,
  { icon: React.ElementType; color: string; bg: string }
> = {
  Electronics: { icon: Cpu, color: "text-blue-600", bg: "bg-blue-50" },
  Laptops: { icon: Laptop, color: "text-indigo-600", bg: "bg-indigo-50" },
  Smartphones: {
    icon: Smartphone,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  Fashion: { icon: Shirt, color: "text-pink-600", bg: "bg-pink-50" },
  Shoes: { icon: ShoppingBag, color: "text-amber-600", bg: "bg-amber-50" },
  Accessories: { icon: Watch, color: "text-teal-600", bg: "bg-teal-50" },
  Headphones: {
    icon: Headphones,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
};

// Fallback categories if backend hasn't loaded yet
const DEFAULT_CATEGORIES = [
  "Electronics",
  "Laptops",
  "Smartphones",
  "Fashion",
  "Shoes",
  "Accessories",
];

// ─── Feature highlights ────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: Bot,
    title: "AI-Powered Search",
    desc: "Ask our chatbot to find products by budget, category, or features.",
  },
  {
    icon: Star,
    title: "Curated Ratings",
    desc: "Every product is rated so you can shop with confidence.",
  },
  {
    icon: Zap,
    title: "Instant Results",
    desc: "Search across thousands of products in milliseconds.",
  },
];

// ─── Home Component ─────────────────────────────────────────────────────────

export function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  // Load products and categories from backend
  const { data: products = [], isLoading } = useProducts();
  const { data: categories = [] } = useCategories();

  // Show only first 8 products as "featured"
  const featuredProducts = products.slice(0, 8);

  // Use backend categories or fall back to defaults
  const displayCategories =
    categories.length > 0 ? categories.slice(0, 6) : DEFAULT_CATEGORIES;

  // Handle hero search form submit
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate({
        to: "/products",
        search: { q: searchQuery.trim(), category: "" },
      });
    } else {
      navigate({ to: "/products", search: { q: "", category: "" } });
    }
  };

  return (
    <div className="flex flex-col">
      {/* ─── Hero Section ───────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden py-20 md:py-32"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.18 0.04 267) 0%, oklch(0.28 0.12 267) 40%, oklch(0.38 0.18 280) 70%, oklch(0.32 0.15 300) 100%)",
        }}
      >
        {/* Decorative blurred blobs for depth */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="absolute -top-32 -right-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
            style={{ background: "oklch(0.7 0.2 260)" }}
          />
          <div
            className="absolute bottom-0 -left-24 h-80 w-80 rounded-full opacity-20 blur-3xl"
            style={{ background: "oklch(0.65 0.22 300)" }}
          />
        </div>

        <div className="container relative mx-auto px-4 text-center max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          >
            {/* AI badge */}
            <Badge
              variant="secondary"
              className="mb-6 gap-2 px-4 py-1.5 text-sm font-medium border"
              style={{
                background: "oklch(1 0 0 / 0.12)",
                borderColor: "oklch(1 0 0 / 0.25)",
                color: "oklch(0.97 0 0)",
              }}
            >
              <Bot size={14} />
              AI-Assisted Shopping
            </Badge>

            {/* Main headline */}
            <h1
              className="font-display font-bold text-4xl md:text-5xl lg:text-6xl leading-tight mb-5"
              style={{ color: "oklch(0.97 0 0)" }}
            >
              Find Your Perfect Product{" "}
              <span
                style={{
                  background:
                    "linear-gradient(90deg, oklch(0.78 0.18 190), oklch(0.72 0.2 260))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                with AI
              </span>
            </h1>

            {/* Subtext */}
            <p
              className="text-lg md:text-xl mb-10 max-w-xl mx-auto leading-relaxed"
              style={{ color: "oklch(0.82 0.03 260)" }}
            >
              Search normally or chat with our AI assistant to get personalized
              product suggestions based on your budget, category, and features.
            </p>

            {/* Search bar */}
            <form
              onSubmit={handleSearch}
              className="flex gap-2 max-w-lg mx-auto mb-8"
            >
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "oklch(0.55 0 0)" }}
                />
                <Input
                  type="search"
                  placeholder='Try "laptop under ₹50000" or "wireless earbuds"'
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-12 text-base bg-card border-border text-foreground placeholder:text-muted-foreground"
                  data-ocid="hero-search-input"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                className="shrink-0 h-12 px-6 font-semibold"
                data-ocid="hero-search-btn"
              >
                Search
              </Button>
            </form>

            {/* CTA buttons */}
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/products" search={{ q: "", category: "" }}>
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2 font-semibold"
                  data-ocid="hero-browse-btn"
                >
                  <ShoppingBag size={16} />
                  Browse All Products
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 font-semibold border-white/30 text-white hover:bg-white/10 hover:text-white"
                style={{
                  borderColor: "oklch(1 0 0 / 0.3)",
                  color: "oklch(0.97 0 0)",
                }}
                onClick={() =>
                  window.scrollTo({
                    top: document.body.scrollHeight,
                    behavior: "smooth",
                  })
                }
                data-ocid="hero-chatbot-btn"
              >
                <Bot size={16} />
                Ask AI Chatbot
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── Category Cards Row ──────────────────────────────────────────── */}
      <section className="bg-background border-b border-border py-12">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="text-center mb-8"
          >
            <h2 className="font-display font-bold text-2xl text-foreground mb-2">
              Shop by Category
            </h2>
            <p className="text-muted-foreground text-sm">
              Browse our curated collections across all product categories
            </p>
          </motion.div>

          {/* 6-column grid on large screens, 3 on medium, 2 on small */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {displayCategories.map((cat, i) => {
              const config = CATEGORY_CONFIG[cat] ?? {
                icon: ShoppingBag,
                color: "text-primary",
                bg: "bg-muted",
              };
              const Icon = config.icon;
              return (
                <motion.div
                  key={cat}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07, duration: 0.35 }}
                >
                  <Link
                    to="/products"
                    search={{ q: "", category: cat }}
                    data-ocid={`category-card-${cat.toLowerCase()}`}
                  >
                    <div className="group flex flex-col items-center gap-3 p-5 rounded-xl bg-card border border-border shadow-card hover:border-primary/40 hover:shadow-elevated transition-smooth cursor-pointer text-center">
                      {/* Icon circle */}
                      <div
                        className={`h-12 w-12 rounded-full flex items-center justify-center ${config.bg} group-hover:scale-110 transition-smooth`}
                      >
                        <Icon size={22} className={config.color} />
                      </div>
                      <span className="font-display font-semibold text-sm text-foreground group-hover:text-primary transition-smooth leading-tight">
                        {cat}
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Feature Highlights Bar ─────────────────────────────────────── */}
      <section className="bg-muted/30 border-b border-border py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-4 p-4"
              >
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <feature.icon size={20} className="text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Featured Products Grid ──────────────────────────────────────── */}
      <section className="py-14 bg-background">
        <div className="container mx-auto px-4">
          {/* Section header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-display font-bold text-2xl text-foreground">
                Featured Products
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Handpicked selections across all categories
              </p>
            </div>
            <Link to="/products" search={{ q: "", category: "" }}>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                data-ocid="home-view-all-btn"
              >
                View All
                <ArrowRight size={14} />
              </Button>
            </Link>
          </div>

          {/* Loading skeleton */}
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }, (_, i) => `skeleton-${i}`).map(
                (id) => (
                  <div
                    key={id}
                    className="rounded-xl bg-card border border-border p-4 space-y-3"
                  >
                    <Skeleton className="h-48 w-full rounded-lg" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ),
              )}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && featuredProducts.length === 0 && (
            <div
              className="flex flex-col items-center justify-center py-20 text-center"
              data-ocid="home-empty-state"
            >
              <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mb-4">
                <ShoppingBag size={36} className="text-muted-foreground/50" />
              </div>
              <h3 className="font-display font-semibold text-foreground mb-2 text-lg">
                No products yet
              </h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-xs">
                Products will appear here once they are added to the store.
              </p>
              <Link to="/admin/products">
                <Button
                  variant="default"
                  size="sm"
                  data-ocid="home-add-products-cta"
                >
                  Add Products
                </Button>
              </Link>
            </div>
          )}

          {/* Products grid */}
          {!isLoading && featuredProducts.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {featuredProducts.map((product, i) => (
                <ProductCard
                  key={product.id.toString()}
                  product={product}
                  index={i}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── AI Chatbot CTA Banner ───────────────────────────────────────── */}
      <section className="bg-muted/40 border-t border-border py-14">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Bot size={28} className="text-primary" />
            </div>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground mb-3">
              Need help choosing?
            </h2>
            <p className="text-muted-foreground mb-6 leading-relaxed">
              Our AI chatbot can suggest the best products based on your budget
              and needs — just ask! Click the floating bot icon to start a
              conversation.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button
                size="lg"
                className="gap-2"
                data-ocid="home-chatbot-cta"
                onClick={() =>
                  document
                    .querySelector<HTMLButtonElement>(
                      "[data-ocid='chatbot-toggle']",
                    )
                    ?.click()
                }
              >
                <Bot size={18} />
                Try AI Assistant
              </Button>
              <Link to="/products" search={{ q: "", category: "" }}>
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2"
                  data-ocid="home-products-cta"
                >
                  <ShoppingBag size={18} />
                  Browse Products
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── Footer ─────────────────────────────────────────────────────── */}
      <footer className="bg-card border-t border-border py-10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Brand column */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <Bot size={16} className="text-primary-foreground" />
                </div>
                <span className="font-display font-bold text-lg text-foreground">
                  ShopSmart AI
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                An AI-assisted smart product finder for online shopping. Powered
                by intelligent rule-based recommendations to help you find the
                perfect product.
              </p>
            </div>

            {/* Categories column */}
            <div>
              <h4 className="font-display font-semibold text-foreground mb-3 text-sm uppercase tracking-wide">
                Categories
              </h4>
              <ul className="space-y-2">
                {DEFAULT_CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <Link
                      to="/products"
                      search={{ q: "", category: cat }}
                      className="text-sm text-muted-foreground hover:text-primary transition-smooth"
                      data-ocid={`footer-category-${cat.toLowerCase()}`}
                    >
                      {cat}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Links column */}
            <div>
              <h4 className="font-display font-semibold text-foreground mb-3 text-sm uppercase tracking-wide">
                Quick Links
              </h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    to="/"
                    className="text-sm text-muted-foreground hover:text-primary transition-smooth"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/products"
                    search={{ q: "", category: "" }}
                    className="text-sm text-muted-foreground hover:text-primary transition-smooth"
                    data-ocid="footer-all-products-link"
                  >
                    All Products
                  </Link>
                </li>
                <li>
                  <Link
                    to="/wishlist"
                    className="text-sm text-muted-foreground hover:text-primary transition-smooth"
                    data-ocid="footer-wishlist-link"
                  >
                    Wishlist
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin"
                    className="text-sm text-muted-foreground hover:text-primary transition-smooth"
                    data-ocid="footer-admin-link"
                  >
                    Admin Panel
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-border pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} ShopSmart AI. BCA Final Year Major
              Project.
            </p>
            <p className="text-sm text-muted-foreground">
              Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                  typeof window !== "undefined" ? window.location.hostname : "",
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
