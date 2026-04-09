// mixins/products-api.mo
// Public API endpoints for the product catalog.
// Exposes query and update functions for browsing, searching, and managing products.
// Admin-only functions verify caller's admin status before proceeding.

import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import ProductTypes "../types/products";
import UserTypes "../types/users";
import Common "../types/common";
import ProductLib "../lib/products";
import UserLib "../lib/users";

mixin (
  products : List.List<ProductTypes.Product>,
  categories : List.List<Common.Category>,
  users : List.List<UserTypes.UserProfile>,
  productIdCounter : { var value : Nat },
) {
  // ── Public Read Endpoints (query = free, no gas) ──────────────────────────

  // Returns all products in the catalog.
  // Clients use this to populate the product listing page.
  public query func listProducts() : async [ProductTypes.Product] {
    ProductLib.listAll(products)
  };

  // Returns a single product by ID.
  // Used by the product detail page.
  public query func getProduct(id : Common.ProductId) : async ?ProductTypes.Product {
    ProductLib.getById(products, id)
  };

  // Searches products by keyword in name or description (case-insensitive).
  // Powers the search bar on the frontend.
  public query func searchProducts(keyword : Text) : async [ProductTypes.Product] {
    ProductLib.searchByKeyword(products, keyword)
  };

  // Returns all products in a given category.
  // Used by the category filter on the product listing page.
  public query func getProductsByCategory(category : Common.Category) : async [ProductTypes.Product] {
    ProductLib.filterByCategory(products, category)
  };

  // Returns all available product categories.
  // Used to populate the category filter dropdown.
  public query func listCategories() : async [Common.Category] {
    ProductLib.listCategories(categories)
  };

  // ── Admin-Only Write Endpoints ────────────────────────────────────────────

  // Adds a new product to the catalog.
  // Only admins can call this — non-admins get a trap (error).
  public shared ({ caller }) func addProduct(input : ProductTypes.ProductInput) : async ProductTypes.ProductResult {
    // Verify the caller is an admin before doing anything
    if (not UserLib.isAdmin(users, caller)) {
      return #err("Access denied: admin privileges required")
    };

    // Use the current timestamp for createdAt
    let now = Time.now();

    // Add the product; lib function returns the new product with its assigned ID
    let newProduct = ProductLib.add(products, productIdCounter.value, input, now);

    // Increment the shared counter so the next product gets a unique ID.
    // productIdCounter is a mutable record reference, so this change persists.
    productIdCounter.value += 1;

    #ok(newProduct)
  };

  // Updates an existing product.
  // Only admins can call this.
  public shared ({ caller }) func updateProduct(
    id : Common.ProductId,
    input : ProductTypes.ProductInput,
  ) : async ProductTypes.ProductResult {
    if (not UserLib.isAdmin(users, caller)) {
      return #err("Access denied: admin privileges required")
    };
    ProductLib.update(products, id, input)
  };

  // Deletes a product from the catalog.
  // Only admins can call this. Returns true if deleted, false if not found.
  public shared ({ caller }) func deleteProduct(id : Common.ProductId) : async Bool {
    if (not UserLib.isAdmin(users, caller)) {
      Runtime.trap("Access denied: admin privileges required")
    };
    ProductLib.delete(products, id)
  };

  // Adds a new category (admin only).
  // Silently skips if category already exists.
  public shared ({ caller }) func addCategory(name : Common.Category) : async () {
    if (not UserLib.isAdmin(users, caller)) {
      Runtime.trap("Access denied: admin privileges required")
    };
    ProductLib.addCategory(categories, name)
  };

  // Removes a category (admin only).
  public shared ({ caller }) func removeCategory(name : Common.Category) : async () {
    if (not UserLib.isAdmin(users, caller)) {
      Runtime.trap("Access denied: admin privileges required")
    };
    ProductLib.removeCategory(categories, name)
  };
};
