/**
 * Products.tsx — Product listing page at /products
 *
 * Features:
 *  - Search bar (debounced, synced to ?q= URL param)
 *  - Category filter chips (All + each category)
 *  - Sort dropdown: Default / Price Low→High / Price High→Low / Top Rated
 *  - Responsive product grid using <ProductCard />
 *  - Skeleton loading, empty state with CTA
 */

import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { CategoryBadge } from "../components/CategoryBadge";
import { ProductCard } from "../components/ProductCard";
import {
  useCategories,
  useProducts,
  useSearchProducts,
} from "../hooks/useProducts";
import type { Product } from "../types";

// ─── Sort options ─────────────────────────────────────────────────────────────

type SortOption = "default" | "price-asc" | "price-desc" | "rating-desc";

const SORT_LABELS: Record<SortOption, string> = {
  default: "Default",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  "rating-desc": "Top Rated",
};

/** Sort a product array by the chosen option. */
function sortProducts(products: Product[], sort: SortOption): Product[] {
  const copy = [...products];
  if (sort === "price-asc")
    return copy.sort((a, b) => Number(a.price - b.price));
  if (sort === "price-desc")
    return copy.sort((a, b) => Number(b.price - a.price));
  if (sort === "rating-desc") return copy.sort((a, b) => b.rating - a.rating);
  return copy;
}

// ─── Skeleton grid ────────────────────────────────────────────────────────────

const SKELETON_KEYS = ["sk1", "sk2", "sk3", "sk4", "sk5", "sk6", "sk7", "sk8"];

function ProductGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {SKELETON_KEYS.map((key) => (
        <div
          key={key}
          className="rounded-xl overflow-hidden border border-border bg-card"
        >
          <Skeleton className="aspect-[4/3] w-full" />
          <div className="p-4 space-y-2">
            <Skeleton className="h-4 w-20 rounded" />
            <Skeleton className="h-5 w-full rounded" />
            <Skeleton className="h-4 w-28 rounded" />
            <Skeleton className="h-6 w-24 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function Products() {
  // URL search params typed by the route's validateSearch
  const { q: urlQuery, category: urlCategory } = useSearch({
    from: "/products",
  });
  const navigate = useNavigate({ from: "/products" });

  // Local state — search input is controlled so typing feels instant
  const [searchInput, setSearchInput] = useState(urlQuery);
  const [activeCategory, setActiveCategory] = useState(urlCategory);
  const [sortOption, setSortOption] = useState<SortOption>("default");
  const [sortOpen, setSortOpen] = useState(false);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── Data fetching ────────────────────────────────────────────────────────
  const { data: allProducts = [], isLoading: allLoading } = useProducts();
  const { data: searchResults = [], isLoading: searchLoading } =
    useSearchProducts(urlQuery);
  const { data: categories = [] } = useCategories();

  // Sync URL category → local when navigating from another page
  useEffect(() => {
    setActiveCategory(urlCategory);
  }, [urlCategory]);

  // ─── Search input handler — debounce URL push ─────────────────────────────
  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      navigate({ search: { q: value, category: activeCategory } });
    }, 400);
  };

  const handleClearSearch = () => {
    setSearchInput("");
    navigate({ search: { q: "", category: activeCategory } });
  };

  // ─── Category chip toggle ─────────────────────────────────────────────────
  const handleCategoryClick = (cat: string) => {
    const next = activeCategory === cat ? "" : cat;
    setActiveCategory(next);
    navigate({ search: { q: urlQuery, category: next } });
  };

  const clearAllFilters = () => {
    setSearchInput("");
    setActiveCategory("");
    navigate({ search: { q: "", category: "" } });
  };

  // ─── Derived product list ─────────────────────────────────────────────────
  const isLoading = allLoading || (!!urlQuery.trim() && searchLoading);

  const displayedProducts = useMemo(() => {
    let base: Product[] = urlQuery.trim() ? searchResults : allProducts;
    if (activeCategory) {
      base = base.filter((p) => p.category === activeCategory);
    }
    return sortProducts(base, sortOption);
  }, [urlQuery, searchResults, allProducts, activeCategory, sortOption]);

  const isFiltered = !!urlQuery || !!activeCategory;

  return (
    <div className="min-h-screen bg-background">
      {/* ─── Page header ──────────────────────────────────────────────────── */}
      <div className="bg-card border-b border-border py-7 shadow-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Breadcrumb */}
          <nav
            className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3"
            aria-label="Breadcrumb"
          >
            <Link
              to="/"
              className="hover:text-foreground transition-colors duration-200"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-foreground font-medium">Products</span>
          </nav>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            {activeCategory ? activeCategory : "All Products"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isLoading
              ? "Loading products…"
              : `${displayedProducts.length} product${displayedProducts.length !== 1 ? "s" : ""} found`}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* ─── Search + Sort row ────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search input */}
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <Input
              type="search"
              placeholder="Search products by name or keyword…"
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9 pr-9 bg-card border-input"
              data-ocid="products-search-input"
              aria-label="Search products"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors duration-200"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Sort dropdown */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setSortOpen((prev) => !prev)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setSortOpen(false);
              }}
              data-ocid="sort-dropdown-trigger"
              aria-haspopup="true"
              aria-expanded={sortOpen}
              className={cn(
                "flex items-center gap-2 px-4 py-2 h-10 rounded-lg border border-input bg-card",
                "text-sm font-medium text-foreground min-w-[200px] justify-between",
                "hover:bg-muted transition-colors duration-200",
              )}
            >
              <span className="flex items-center gap-1.5">
                <SlidersHorizontal
                  size={13}
                  className="text-muted-foreground"
                />
                <span className="text-muted-foreground mr-1">Sort:</span>
                {SORT_LABELS[sortOption]}
              </span>
              <ChevronDown
                size={13}
                className={cn(
                  "text-muted-foreground transition-transform duration-200",
                  sortOpen && "rotate-180",
                )}
              />
            </button>

            {sortOpen && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-10 cursor-default"
                  aria-hidden="true"
                  tabIndex={-1}
                  onClick={() => setSortOpen(false)}
                  onKeyUp={(e) => {
                    if (e.key === "Escape") setSortOpen(false);
                  }}
                />
                <div className="absolute right-0 top-full mt-1.5 z-20 bg-card border border-border rounded-xl shadow-elevated py-1 min-w-[200px]">
                  {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSortOption(opt);
                        setSortOpen(false);
                      }}
                      data-ocid={`sort-option-${opt}`}
                      className={cn(
                        "block w-full text-left px-4 py-2.5 text-sm transition-colors duration-150",
                        sortOption === opt
                          ? "text-primary font-semibold bg-primary/5"
                          : "text-foreground hover:bg-muted",
                      )}
                    >
                      {SORT_LABELS[opt]}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* ─── Category filter chips ─────────────────────────────────────────── */}
        {categories.length > 0 && (
          <div
            className="flex flex-wrap gap-2 items-center"
            aria-label="Filter by category"
          >
            {/* "All" chip */}
            <button
              type="button"
              onClick={() => handleCategoryClick("")}
              onKeyUp={(e) => {
                if (e.key === "Enter" || e.key === " ") handleCategoryClick("");
              }}
              data-ocid="category-filter-all"
              aria-pressed={!activeCategory}
              className={cn(
                "px-4 py-1.5 rounded-full text-sm font-medium border transition-smooth",
                !activeCategory
                  ? "bg-primary text-primary-foreground border-primary shadow-card"
                  : "bg-card text-muted-foreground border-border hover:border-primary/60 hover:text-primary",
              )}
            >
              All
            </button>

            {/* Per-category chips */}
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryClick(cat)}
                onKeyUp={(e) => {
                  if (e.key === "Enter" || e.key === " ")
                    handleCategoryClick(cat);
                }}
                data-ocid={`category-filter-${cat.toLowerCase()}`}
                aria-pressed={activeCategory === cat}
                className={cn(
                  "rounded-full transition-smooth",
                  activeCategory === cat &&
                    "ring-2 ring-primary/60 ring-offset-1",
                )}
              >
                <CategoryBadge
                  category={cat}
                  className="rounded-full px-4 py-1.5 text-sm cursor-pointer"
                />
              </button>
            ))}

            {/* Clear all filters */}
            {isFiltered && (
              <button
                type="button"
                onClick={clearAllFilters}
                onKeyUp={(e) => {
                  if (e.key === "Enter" || e.key === " ") clearAllFilters();
                }}
                data-ocid="clear-all-filters"
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-muted-foreground hover:text-destructive transition-colors duration-200"
              >
                <X size={12} />
                Clear all
              </button>
            )}
          </div>
        )}

        {/* ─── Product grid ────────────────────────────────────────────────── */}
        {isLoading ? (
          <ProductGridSkeleton />
        ) : displayedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {displayedProducts.map((product, index) => (
              <ProductCard
                key={product.id.toString()}
                product={product}
                index={index}
              />
            ))}
          </div>
        ) : (
          /* ─── Empty state ─────────────────────────────────────────────── */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center justify-center py-20 text-center"
            data-ocid="products-empty-state"
          >
            <div className="text-6xl mb-5 select-none">🔍</div>
            <h2 className="font-display text-xl font-semibold text-foreground mb-2">
              No products found
            </h2>
            <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
              {isFiltered
                ? "Try adjusting your search term or removing category filters to discover more products."
                : "No products are available right now. Check back soon!"}
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={clearAllFilters}
                onKeyUp={(e) => {
                  if (e.key === "Enter" || e.key === " ") clearAllFilters();
                }}
                data-ocid="products-reset-btn"
                className="mt-5 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors duration-200"
              >
                Reset all filters
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
