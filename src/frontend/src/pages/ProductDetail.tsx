/**
 * ProductDetail.tsx — Full product information page at /products/:productId
 *
 * Features:
 *  - Breadcrumb navigation (Home → Products → Product name)
 *  - Large product image with fallback
 *  - Name, formatted ₹ price, category badge, star rating, description
 *  - Key features list with check icons
 *  - Add-to-wishlist heart button (persisted via backend)
 *  - Related products row: up to 4 products in the same category
 *  - Loading skeleton and error / not-found states
 */

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { CheckCircle, Heart, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { CategoryBadge } from "../components/CategoryBadge";
import { ProductCard } from "../components/ProductCard";
import { StarRating } from "../components/StarRating";
import { useAuth } from "../hooks/useAuth";
import { useProduct, useProductsByCategory } from "../hooks/useProducts";
import {
  useAddToWishlist,
  useIsInWishlist,
  useRemoveFromWishlist,
} from "../hooks/useWishlist";
import { formatPrice } from "../types";

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function ProductDetailSkeleton() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb skeleton */}
      <Skeleton className="h-4 w-48 mb-6 rounded" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image skeleton */}
        <Skeleton className="aspect-square w-full rounded-xl" />

        {/* Info skeleton */}
        <div className="space-y-4">
          <Skeleton className="h-5 w-24 rounded" />
          <Skeleton className="h-8 w-3/4 rounded" />
          <Skeleton className="h-5 w-32 rounded" />
          <Skeleton className="h-9 w-28 rounded" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-5/6 rounded" />
          <Skeleton className="h-4 w-4/6 rounded" />
          <Separator />
          <div className="space-y-2">
            {["f1", "f2", "f3"].map((k) => (
              <Skeleton key={k} className="h-4 w-full rounded" />
            ))}
          </div>
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}

// ─── Related products row ─────────────────────────────────────────────────────

interface RelatedProductsProps {
  category: string;
  currentId: bigint;
}

function RelatedProducts({ category, currentId }: RelatedProductsProps) {
  const { data: related = [], isLoading } = useProductsByCategory(category);

  // Exclude the current product and limit to 4
  const others = related.filter((p) => p.id !== currentId).slice(0, 4);

  if (isLoading) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-12">
        <Separator className="mb-8" />
        <h2 className="font-display text-xl font-semibold text-foreground mb-5">
          Related Products
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {["r1", "r2", "r3", "r4"].map((k) => (
            <div
              key={k}
              className="rounded-xl overflow-hidden border border-border bg-card"
            >
              <Skeleton className="aspect-[4/3] w-full" />
              <div className="p-3 space-y-1.5">
                <Skeleton className="h-3 w-14 rounded" />
                <Skeleton className="h-4 w-full rounded" />
                <Skeleton className="h-5 w-20 rounded" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (others.length === 0) return null;

  return (
    <section
      className="bg-muted/30 border-t border-border py-10"
      data-ocid="related-products-section"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h2 className="font-display text-xl font-semibold text-foreground mb-5">
          Related Products
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {others.map((product, idx) => (
            <ProductCard
              key={product.id.toString()}
              product={product}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export function ProductDetail() {
  const { productId } = useParams({ from: "/products/$productId" });
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  // Convert string URL param to bigint for the backend call
  const id = productId ? BigInt(productId) : null;

  const { data: product, isLoading, isError } = useProduct(id);
  const isWishlisted = useIsInWishlist(id ?? 0n);
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  // ─── Wishlist toggle ──────────────────────────────────────────────────────
  const handleWishlistToggle = () => {
    if (!isAuthenticated) {
      toast.info("Please log in to save items to your wishlist.");
      login();
      return;
    }
    if (!product) return;

    if (isWishlisted) {
      removeFromWishlist.mutate(product.id, {
        onSuccess: () =>
          toast.success(`Removed "${product.name}" from wishlist`),
        onError: () => toast.error("Failed to update wishlist"),
      });
    } else {
      addToWishlist.mutate(product.id, {
        onSuccess: () => toast.success(`Added "${product.name}" to wishlist ❤️`),
        onError: () => toast.error("Failed to update wishlist"),
      });
    }
  };

  // ─── Loading state ────────────────────────────────────────────────────────
  if (isLoading) return <ProductDetailSkeleton />;

  // ─── Error / not found state ──────────────────────────────────────────────
  if (isError || !product) {
    return (
      <div
        className="flex flex-col items-center justify-center py-24 px-4 text-center"
        data-ocid="product-not-found"
      >
        <ShoppingBag size={56} className="text-muted-foreground/30 mb-5" />
        <h1 className="font-display font-bold text-2xl text-foreground mb-2">
          Product Not Found
        </h1>
        <p className="text-muted-foreground mb-6 max-w-sm">
          This product doesn't exist or may have been removed.
        </p>
        <Link to="/products" search={{ q: "", category: "" }}>
          <Button variant="default" data-ocid="product-not-found-back-btn">
            Browse Products
          </Button>
        </Link>
      </div>
    );
  }

  const isPending = addToWishlist.isPending || removeFromWishlist.isPending;

  return (
    <div className="min-h-screen bg-background">
      {/* ─── Breadcrumb ──────────────────────────────────────────────────── */}
      <div className="bg-card border-b border-border py-3 shadow-card">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <nav
            className="flex items-center flex-wrap gap-1.5 text-sm text-muted-foreground"
            aria-label="Breadcrumb"
          >
            <Link
              to="/"
              className="hover:text-foreground transition-colors duration-200"
            >
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to="/products"
              search={{ q: "", category: "" }}
              className="hover:text-foreground transition-colors duration-200"
            >
              Products
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to="/products"
              search={{ q: "", category: product.category }}
              className="hover:text-foreground transition-colors duration-200"
            >
              {product.category}
            </Link>
            <span aria-hidden="true">/</span>
            <span
              className="text-foreground font-medium truncate max-w-[200px]"
              title={product.name}
            >
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      {/* ─── Product detail ───────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12"
        >
          {/* Product image */}
          <div
            className="rounded-xl overflow-hidden bg-muted aspect-square shadow-card"
            data-ocid="product-image"
          >
            <img
              src={product.image || "/assets/images/placeholder.svg"}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/assets/images/placeholder.svg";
              }}
            />
          </div>

          {/* Product info panel */}
          <div className="flex flex-col gap-4">
            {/* Category badge */}
            <CategoryBadge
              category={product.category}
              onClick={() =>
                navigate({
                  to: "/products",
                  search: { q: "", category: product.category },
                })
              }
            />

            {/* Name */}
            <h1
              className="font-display font-bold text-2xl md:text-3xl text-foreground leading-tight"
              data-ocid="product-name"
            >
              {product.name}
            </h1>

            {/* Rating */}
            <StarRating rating={product.rating} showValue size={18} />

            {/* Price */}
            <p
              className="font-display font-bold text-3xl text-primary"
              data-ocid="product-price"
            >
              {formatPrice(product.price)}
            </p>

            {/* Description */}
            <p className="text-muted-foreground text-sm leading-relaxed">
              {product.description}
            </p>

            <Separator />

            {/* Key features list */}
            {product.features.length > 0 && (
              <div data-ocid="product-features">
                <h3 className="font-display font-semibold text-sm text-foreground mb-3 uppercase tracking-wide">
                  Key Features
                </h3>
                <ul className="flex flex-col gap-2">
                  {product.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-muted-foreground"
                    >
                      <CheckCircle
                        size={14}
                        className="text-primary mt-0.5 shrink-0"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Separator />

            {/* Wishlist CTA */}
            <Button
              variant={isWishlisted ? "default" : "outline"}
              size="lg"
              className={cn(
                "gap-2 w-full transition-smooth",
                isWishlisted && "shadow-card",
              )}
              onClick={handleWishlistToggle}
              disabled={isPending}
              data-ocid="product-wishlist-btn"
              aria-label={
                isWishlisted ? "Remove from wishlist" : "Add to wishlist"
              }
            >
              <Heart
                size={18}
                className={cn(
                  "transition-smooth",
                  isWishlisted ? "fill-current" : "",
                )}
              />
              {isWishlisted ? "Saved to Wishlist" : "Add to Wishlist"}
            </Button>

            {/* Login hint for unauthenticated users */}
            {!isAuthenticated && (
              <p className="text-xs text-muted-foreground text-center">
                <button
                  type="button"
                  onClick={login}
                  className="underline hover:text-foreground transition-colors duration-200"
                >
                  Log in
                </button>{" "}
                to save this product to your wishlist
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* ─── Related products ─────────────────────────────────────────────── */}
      <RelatedProducts category={product.category} currentId={product.id} />
    </div>
  );
}
