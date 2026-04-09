/**
 * Shared TypeScript types for the ShopSmart AI application.
 * These types map to the backend interface defined in backend.d.ts.
 */

import type { Principal } from "@icp-sdk/core/principal";

// Re-export category type for convenience
export type Category = string;

// Unique identifier for products (bigint from the Motoko backend)
export type ProductId = bigint;

/**
 * A product in the store. The `price` is stored as bigint (in paisa/smallest unit).
 * Use formatPrice() utility to display as ₹ rupees.
 */
export interface Product {
  id: ProductId;
  name: string;
  description: string;
  category: Category;
  price: bigint; // in smallest currency unit (paise)
  rating: number; // 0-5 stars
  image: string; // URL or image path
  features: string[]; // list of key features
  createdAt: bigint; // timestamp
}

/**
 * Input shape when creating or updating a product (no id or createdAt).
 */
export interface ProductInput {
  name: string;
  description: string;
  category: Category;
  price: bigint;
  rating: number;
  image: string;
  features: string[];
}

/**
 * A user profile stored in the backend.
 */
export interface UserProfile {
  principal: Principal;
  displayName: string;
  isAdmin: boolean;
  registeredAt: bigint; // timestamp
}

/**
 * A wishlist entry linking a user to a product.
 */
export interface WishlistEntry {
  productId: ProductId;
  addedAt: bigint; // timestamp
  userPrincipal: Principal;
}

/**
 * Result types returned from backend mutations.
 */
export type ProductResult =
  | { __kind__: "ok"; ok: Product }
  | { __kind__: "err"; err: string };

export type UserResult =
  | { __kind__: "ok"; ok: UserProfile }
  | { __kind__: "err"; err: string };

/**
 * A single message in the AI chatbot conversation.
 */
export interface ChatMessage {
  id: string; // unique message id (timestamp-based)
  role: "user" | "bot"; // who sent the message
  content: string; // message text
  timestamp: Date;
  products?: Product[]; // optional product suggestions
}

/**
 * Utility: Format a bigint price (paise) to a human-readable ₹ string.
 * Example: 1999900n → "₹19,999"
 * We treat the bigint as full rupees for simplicity.
 */
export function formatPrice(price: bigint): string {
  const rupees = Number(price);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

/**
 * Utility: Format a bigint timestamp (nanoseconds from IC) to a readable date.
 */
export function formatTimestamp(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-IN");
}
