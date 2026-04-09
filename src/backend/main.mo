// main.mo
// Composition root for the AI Smart Product Finder backend canister.
//
// This file is intentionally thin — it only:
//   1. Declares shared state (products, users, wishlist, categories, counters)
//   2. Seeds initial data (products + categories) on first run
//   3. Wires state into the domain mixins
//
// NO business logic lives here. All logic is in lib/ and mixins/.
//
// Domains:
//   - products: product catalog, search, filtering, admin CRUD
//   - users:    Internet Identity registration and admin checks
//   - wishlist: per-user product wishlist

import List "mo:core/List";
import ProductTypes "types/products";
import UserTypes "types/users";
import WishlistTypes "types/wishlist";
import Common "types/common";
import ProductLib "lib/products";

import ProductsApi "mixins/products-api";
import UsersApi "mixins/users-api";
import WishlistApi "mixins/wishlist-api";

actor {
  // ── Shared State ──────────────────────────────────────────────────────────

  // All products in the catalog (seeded below)
  let products = List.empty<ProductTypes.Product>();

  // All available product categories (pre-seeded with the 6 example categories)
  let categories = List.empty<Common.Category>();

  // All registered users
  let users = List.empty<UserTypes.UserProfile>();

  // All wishlist entries (all users combined, filtered by principal in queries)
  let wishlist = List.empty<WishlistTypes.WishlistEntry>();

  // Auto-incrementing counter for new product IDs.
  // Wrapped in a mutable record so the mixin can increment it by reference.
  // Starts at 1 and is incremented each time a product is added.
  let productIdCounter = { var value : Nat = 1 };

  // ── Initial Data Seeding ──────────────────────────────────────────────────
  // These expressions run once when the actor is first deployed.
  // Enhanced orthogonal persistence means this state is kept across upgrades.

  // Seed all 6 product categories
  do {
    categories.add("Electronics");
    categories.add("Laptops");
    categories.add("Smartphones");
    categories.add("Fashion");
    categories.add("Shoes");
    categories.add("Accessories");
  };

  // Seed 15+ example products and advance the ID counter past the seeded IDs
  productIdCounter.value := ProductLib.seedProducts(products, productIdCounter.value);

  // ── Mixin Composition ─────────────────────────────────────────────────────

  // Product catalog endpoints (list, search, filter, admin CRUD)
  include ProductsApi(products, categories, users, productIdCounter);

  // User management endpoints (register, profile, admin check)
  include UsersApi(users);

  // Wishlist endpoints (add, remove, query by caller)
  include WishlistApi(wishlist);
};
