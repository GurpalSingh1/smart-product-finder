/**
 * Wishlist.tsx — User's saved products page.
 *
 * States handled:
 *  1. Not logged in       → login prompt with Internet Identity button
 *  2. Loading             → skeleton grid (auth initialising or data fetching)
 *  3. Empty wishlist      → friendly empty state with link to /products
 *  4. Populated wishlist  → responsive ProductCard grid with heart-toggle to remove
 *  5. Error               → error message with retry
 */

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Heart, Package, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { ProductCard } from "../components/ProductCard";
import { useAuth } from "../hooks/useAuth";
import { useProducts } from "../hooks/useProducts";
import { useWishlist } from "../hooks/useWishlist";
import type { Product, WishlistEntry } from "../types";

// ─── Loading skeleton ────────────────────────────────────────────────────────

/** Skeleton card grid shown while data is loading */
function WishlistSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {(["a", "b", "c", "d"] as const).map((id) => (
        <div key={id} className="flex flex-col gap-3">
          {/* Simulate product image */}
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
          {/* Simulate category badge */}
          <Skeleton className="h-5 w-1/3 rounded-full" />
          {/* Simulate product name */}
          <Skeleton className="h-5 w-4/5" />
          {/* Simulate star rating */}
          <Skeleton className="h-4 w-1/2" />
          {/* Simulate price */}
          <Skeleton className="h-6 w-1/3" />
        </div>
      ))}
    </div>
  );
}

// ─── Login prompt ────────────────────────────────────────────────────────────

/** Shown when the user is not authenticated */
function LoginPrompt({ onLogin }: { onLogin: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col items-center justify-center py-28 gap-6 text-center"
      data-ocid="wishlist-login-prompt"
    >
      {/* Icon ring */}
      <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
        <Heart size={36} className="text-primary" />
      </div>

      <div className="max-w-sm">
        <h2 className="font-display text-2xl font-bold text-foreground mb-2">
          Save your favourite products
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Sign in with Internet Identity to keep a personal wishlist that syncs
          across devices. It only takes a moment!
        </p>
      </div>

      {/* Internet Identity login CTA */}
      <Button
        size="lg"
        onClick={onLogin}
        data-ocid="wishlist-login-btn"
        className="font-display font-semibold gap-2"
      >
        <Heart size={18} />
        Sign in to view wishlist
      </Button>
    </motion.div>
  );
}

// ─── Empty state ─────────────────────────────────────────────────────────────

/** Shown when the user is logged in but has not saved any products */
function EmptyWishlist() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col items-center justify-center py-28 gap-6 text-center"
      data-ocid="wishlist-empty-state"
    >
      {/* Icon ring */}
      <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center">
        <Package size={36} className="text-muted-foreground" />
      </div>

      <div className="max-w-sm">
        <h2 className="font-display text-2xl font-bold text-foreground mb-2">
          Your wishlist is empty
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Browse our catalogue and tap the{" "}
          <Heart
            size={13}
            className="inline-block align-middle fill-rose-400 stroke-rose-400"
          />{" "}
          heart icon on any product to save it here for later.
        </p>
      </div>

      {/* Navigate to products page */}
      <Button
        asChild
        size="lg"
        data-ocid="wishlist-browse-btn"
        className="font-display font-semibold gap-2"
      >
        <Link to="/products" search={{ q: "", category: "" }}>
          <ShoppingBag size={18} />
          Browse Products
        </Link>
      </Button>
    </motion.div>
  );
}

// ─── Error state ─────────────────────────────────────────────────────────────

function WishlistError({ message }: { message: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center py-20 gap-4 text-center"
      data-ocid="wishlist-error"
    >
      <p className="text-destructive font-medium">{message}</p>
      <Button
        variant="outline"
        onClick={() => window.location.reload()}
        data-ocid="wishlist-retry-btn"
      >
        Try again
      </Button>
    </div>
  );
}

// ─── Wishlist product grid ───────────────────────────────────────────────────

interface WishlistGridProps {
  entries: WishlistEntry[];
  products: Product[];
}

/**
 * Resolves wishlist entries (which only contain productId) to full Product
 * objects using the all-products cache, then renders them as ProductCard items.
 * The heart on each ProductCard toggles the wishlist, so users can remove
 * items directly from the grid.
 */
function WishlistGrid({ entries, products }: WishlistGridProps) {
  // Map productId (as string) → Product for O(1) lookups
  const productMap = new Map<string, Product>(
    products.map((p) => [p.id.toString(), p]),
  );

  // Resolve entry → Product, dropping any ids not yet in the cache
  const wishlistProducts: Product[] = entries
    .map((e) => productMap.get(e.productId.toString()))
    .filter((p): p is Product => p !== undefined);

  if (wishlistProducts.length === 0) {
    // Products loaded but no matches found — treat as empty
    return <EmptyWishlist />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {wishlistProducts.map((product, index) => (
        // ProductCard already handles wishlist toggle (heart button in top-right)
        // so removing from wishlist works out of the box.
        <ProductCard
          key={product.id.toString()}
          product={product}
          index={index}
        />
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

/**
 * Wishlist page component.
 * Coordinates auth state, wishlist entries, and product data to render
 * the correct view for the user's current state.
 */
export function Wishlist() {
  // ── Auth ───────────────────────────────────────────────────────────────────
  const { isAuthenticated, isInitializing, login } = useAuth();

  // ── Wishlist entries (productId + addedAt) ─────────────────────────────────
  const {
    data: wishlistEntries = [],
    isLoading: isWishlistLoading,
    isError: isWishlistError,
  } = useWishlist();

  // ── All products (to resolve productId → full Product object) ─────────────
  const {
    data: allProducts = [],
    isLoading: isProductsLoading,
    isError: isProductsError,
  } = useProducts();

  // ── Derived ────────────────────────────────────────────────────────────────
  const wishlistCount = wishlistEntries.length;
  // Show skeleton while auth initialises or queries run
  const isLoading = isInitializing || isWishlistLoading || isProductsLoading;
  const hasError = isWishlistError || isProductsError;

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div
      className="container mx-auto px-4 py-8 max-w-7xl"
      data-ocid="wishlist-page"
    >
      {/* ── Page header ── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-1">
          <Heart
            size={28}
            className={
              wishlistCount > 0
                ? "fill-rose-500 stroke-rose-500"
                : "stroke-foreground"
            }
          />
          <h1 className="font-display text-3xl font-bold text-foreground">
            My Wishlist
          </h1>

          {/* Item-count badge — only shown when logged in and non-zero */}
          {isAuthenticated && wishlistCount > 0 && (
            <span
              className="inline-flex items-center justify-center h-7 min-w-[1.75rem] px-2 rounded-full bg-primary text-primary-foreground font-display font-bold text-sm"
              data-ocid="wishlist-count-badge"
            >
              {wishlistCount}
            </span>
          )}
        </div>

        <p className="text-muted-foreground text-sm">
          {!isAuthenticated
            ? "Sign in to start saving products."
            : wishlistCount === 0
              ? "Products you save will appear here."
              : `You have ${wishlistCount} saved ${wishlistCount === 1 ? "product" : "products"}.`}
        </p>
      </motion.div>

      {/* ── State-based body ── */}

      {/* 1. Not logged in */}
      {!isInitializing && !isAuthenticated && <LoginPrompt onLogin={login} />}

      {/* 2. Loading (auth initialising or queries running) */}
      {isAuthenticated && isLoading && <WishlistSkeleton />}

      {/* 3. Error */}
      {isAuthenticated && !isLoading && hasError && (
        <WishlistError message="Failed to load your wishlist. Please try again." />
      )}

      {/* 4. Empty wishlist */}
      {isAuthenticated &&
        !isLoading &&
        !hasError &&
        wishlistEntries.length === 0 && <EmptyWishlist />}

      {/* 5. Populated wishlist grid */}
      {isAuthenticated &&
        !isLoading &&
        !hasError &&
        wishlistEntries.length > 0 && (
          <WishlistGrid entries={wishlistEntries} products={allProducts} />
        )}
    </div>
  );
}
