// types/wishlist.mo
// Wishlist type definitions for the Smart Product Finder app.

import Common "common";

module {
  // A single wishlist entry linking a user principal to a product
  public type WishlistEntry = {
    userPrincipal : Principal;    // The user who added the product
    productId : Common.ProductId; // The product that was added
    addedAt : Int;                // Timestamp when it was added
  };
};
