// types/products.mo
// Product-specific type definitions for the Smart Product Finder app.
// Defines the Product record shape and related types.

import Common "common";

module {
  // A product in the store catalog
  // This type is "shared" (no var fields, no mutable containers) so it can be
  // passed across canister boundaries and returned from public functions.
  public type Product = {
    id : Common.ProductId;        // Unique product identifier
    name : Text;                   // Product display name
    category : Common.Category;   // Category (Electronics, Laptops, etc.)
    price : Nat;                   // Price in smallest currency unit (e.g., paise)
    description : Text;            // Full product description
    rating : Float;                // Average rating (0.0 to 5.0)
    image : Text;                  // URL or path to product image
    features : [Text];             // List of feature bullet points
    createdAt : Common.Timestamp;  // When product was added
  };

  // Input type for creating/updating a product (no id, no createdAt — those are generated)
  public type ProductInput = {
    name : Text;
    category : Common.Category;
    price : Nat;
    description : Text;
    rating : Float;
    image : Text;
    features : [Text];
  };

  // Result type for product operations that may fail
  public type ProductResult = {
    #ok : Product;
    #err : Text;
  };
};
