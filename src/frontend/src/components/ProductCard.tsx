/**
 * ProductCard — displays a single product in a card layout.
 * Shows image, name, category, price, rating, and a wishlist toggle.
 */

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useAuth } from "../hooks/useAuth";
import {
  useAddToWishlist,
  useIsInWishlist,
  useRemoveFromWishlist,
} from "../hooks/useWishlist";
import type { Product } from "../types";
import { formatPrice } from "../types";
import { CategoryBadge } from "./CategoryBadge";
import { StarRating } from "./StarRating";

interface ProductCardProps {
  product: Product;
  /** Animation delay for staggered grid entrance */
  index?: number;
}

/**
 * Animated product card with image, details, wishlist heart, and link to detail page.
 */
export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { isAuthenticated, login } = useAuth();
  const isWishlisted = useIsInWishlist(product.id);
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  // Handle wishlist toggle
  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault(); // prevent navigating to product page
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.info("Please log in to save items to your wishlist.");
      login();
      return;
    }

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

  const isPending = addToWishlist.isPending || removeFromWishlist.isPending;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
    >
      <Link
        to="/products/$productId"
        params={{ productId: product.id.toString() }}
        data-ocid={`product-card-${product.id}`}
      >
        <Card className="group h-full overflow-hidden border border-border shadow-card hover:shadow-hover transition-smooth cursor-pointer bg-card">
          {/* Product image */}
          <div className="relative aspect-[4/3] overflow-hidden bg-muted">
            <img
              src={product.image || "/assets/images/placeholder.svg"}
              alt={product.name}
              className="h-full w-full object-cover transition-smooth group-hover:scale-105"
              loading="lazy"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  "/assets/images/placeholder.svg";
              }}
            />

            {/* Wishlist heart button — overlays the image */}
            <Button
              variant="ghost"
              size="icon"
              aria-label={
                isWishlisted ? "Remove from wishlist" : "Add to wishlist"
              }
              data-ocid={`wishlist-toggle-${product.id}`}
              onClick={handleWishlistClick}
              disabled={isPending}
              className={cn(
                "absolute top-2 right-2 h-8 w-8 rounded-full bg-card/80 backdrop-blur-sm",
                "hover:bg-card transition-smooth shadow-card",
                isWishlisted && "text-rose-500",
              )}
            >
              <Heart
                size={16}
                className={cn(
                  "transition-smooth",
                  isWishlisted
                    ? "fill-rose-500 stroke-rose-500"
                    : "stroke-muted-foreground",
                )}
              />
            </Button>
          </div>

          <CardContent className="p-4 flex flex-col gap-2">
            {/* Category */}
            <CategoryBadge category={product.category} />

            {/* Product name */}
            <h3 className="font-display font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors duration-200">
              {product.name}
            </h3>

            {/* Rating */}
            <StarRating rating={product.rating} size={14} showValue />

            {/* Price */}
            <p className="font-display font-bold text-lg text-primary mt-auto pt-1">
              {formatPrice(product.price)}
            </p>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
