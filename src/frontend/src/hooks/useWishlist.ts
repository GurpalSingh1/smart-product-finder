/**
 * useWishlist — React Query hooks for wishlist management.
 * Handles fetching, adding, and removing wishlist items.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProductId, WishlistEntry } from "../types";
import { useAuth } from "./useAuth";
import { useBackend } from "./useBackend";

// ─── Fetch wishlist ─────────────────────────────────────────────────────────

/**
 * Fetch the current user's wishlist.
 * Only runs when the user is authenticated.
 */
export function useWishlist() {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();

  return useQuery<WishlistEntry[]>({
    queryKey: ["wishlist"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyWishlist();
    },
    // Only fetch when authenticated and actor is ready
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 30_000,
  });
}

// ─── Wishlist count ─────────────────────────────────────────────────────────

/**
 * Returns just the number of items in the wishlist.
 * Used by the Navbar badge.
 */
export function useWishlistCount() {
  const { data } = useWishlist();
  return data?.length ?? 0;
}

// ─── Check if product is in wishlist ───────────────────────────────────────

/**
 * Check whether a specific product is in the current user's wishlist.
 * Uses React Query cache for efficiency.
 */
export function useIsInWishlist(productId: ProductId) {
  const { data: wishlist = [] } = useWishlist();
  return wishlist.some((entry) => entry.productId === productId);
}

// ─── Add to wishlist ────────────────────────────────────────────────────────

/**
 * Mutation to add a product to the wishlist.
 * Invalidates the wishlist query on success.
 */
export function useAddToWishlist() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();

  return useMutation<void, Error, ProductId>({
    mutationFn: async (productId: ProductId) => {
      if (!actor) throw new Error("Not connected to backend");
      return actor.addToWishlist(productId);
    },
    onSuccess: () => {
      // Refresh the wishlist after adding
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });
}

// ─── Remove from wishlist ───────────────────────────────────────────────────

/**
 * Mutation to remove a product from the wishlist.
 * Invalidates the wishlist query on success.
 */
export function useRemoveFromWishlist() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();

  return useMutation<void, Error, ProductId>({
    mutationFn: async (productId: ProductId) => {
      if (!actor) throw new Error("Not connected to backend");
      return actor.removeFromWishlist(productId);
    },
    onSuccess: () => {
      // Refresh the wishlist after removing
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });
}
