// types/common.mo
// Cross-cutting types shared across all domains in the Smart Product Finder app.
// These types are used by multiple modules, so they live here to avoid duplication.

module {
  // A unique identifier for products (auto-incrementing counter)
  public type ProductId = Nat;

  // A timestamp in nanoseconds (from Time.now())
  public type Timestamp = Int;

  // The category of a product (e.g., "Electronics", "Laptops", etc.)
  public type Category = Text;
};
