/**
 * useProducts — React Query hooks for fetching product data.
 * All queries use the backend actor through useBackend().
 */

import { useQuery } from "@tanstack/react-query";
import type { Category, Product } from "../types";
import { useBackend } from "./useBackend";

// ─── List all products ──────────────────────────────────────────────────────

/**
 * Fetch every product in the store.
 * Returns an empty array until the actor is ready.
 */
export function useProducts() {
  const { actor, isFetching } = useBackend();

  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listProducts();
    },
    enabled: !!actor && !isFetching,
    staleTime: 30_000, // cache for 30s before re-fetching
  });
}

// ─── Search products by keyword ─────────────────────────────────────────────

/**
 * Search products by a keyword string.
 * Only runs when keyword is non-empty.
 */
export function useSearchProducts(keyword: string) {
  const { actor, isFetching } = useBackend();

  return useQuery<Product[]>({
    queryKey: ["products", "search", keyword],
    queryFn: async () => {
      if (!actor || !keyword.trim()) return [];
      return actor.searchProducts(keyword.trim());
    },
    enabled: !!actor && !isFetching && keyword.trim().length > 0,
    staleTime: 15_000,
  });
}

// ─── Products by category ───────────────────────────────────────────────────

/**
 * Fetch products filtered to a specific category.
 * Pass an empty string or null to skip.
 */
export function useProductsByCategory(category: Category | null) {
  const { actor, isFetching } = useBackend();

  return useQuery<Product[]>({
    queryKey: ["products", "category", category],
    queryFn: async () => {
      if (!actor || !category) return [];
      return actor.getProductsByCategory(category);
    },
    enabled: !!actor && !isFetching && !!category,
    staleTime: 30_000,
  });
}

// ─── Single product by ID ───────────────────────────────────────────────────

/**
 * Fetch a single product by its ID.
 * Returns null if not found.
 */
export function useProduct(id: bigint | null) {
  const { actor, isFetching } = useBackend();

  return useQuery<Product | null>({
    queryKey: ["product", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getProduct(id);
    },
    enabled: !!actor && !isFetching && id !== null,
    staleTime: 60_000,
  });
}

// ─── Categories ─────────────────────────────────────────────────────────────

/**
 * Fetch all available product categories.
 */
export function useCategories() {
  const { actor, isFetching } = useBackend();

  return useQuery<Category[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCategories();
    },
    enabled: !!actor && !isFetching,
    staleTime: 60_000,
  });
}
