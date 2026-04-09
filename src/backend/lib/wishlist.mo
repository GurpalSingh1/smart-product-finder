// lib/wishlist.mo
// Domain logic for the wishlist system.
// Handles adding, removing, and querying wishlist items per user.
// All operations are scoped to a specific user's principal.

import List "mo:core/List";
import Types "../types/wishlist";
import Common "../types/common";

module {

  // Adds a product to a user's wishlist.
  // No-op (does nothing) if the product is already in the wishlist —
  // prevents duplicate entries.
  public func add(
    wishlist : List.List<Types.WishlistEntry>,
    userPrincipal : Principal,
    productId : Common.ProductId,
    now : Int,
  ) : () {
    // Only add if not already present for this user+product combination
    let alreadyPresent = wishlist.any(func(e) {
      e.userPrincipal == userPrincipal and e.productId == productId
    });

    if (not alreadyPresent) {
      wishlist.add({
        userPrincipal = userPrincipal;
        productId     = productId;
        addedAt       = now;
      })
    }
  };

  // Removes a product from a user's wishlist.
  // No-op if the product is not in the wishlist.
  // Uses filter to rebuild the list without the matching entry.
  public func remove(
    wishlist : List.List<Types.WishlistEntry>,
    userPrincipal : Principal,
    productId : Common.ProductId,
  ) : () {
    // Keep all entries EXCEPT the one matching both user and product
    let filtered = wishlist.filter(func(e) {
      not (e.userPrincipal == userPrincipal and e.productId == productId)
    });
    wishlist.clear();
    wishlist.addAll(filtered.values())
  };

  // Returns all wishlist entries for a specific user as an immutable array.
  public func getForUser(
    wishlist : List.List<Types.WishlistEntry>,
    userPrincipal : Principal,
  ) : [Types.WishlistEntry] {
    wishlist.filter(func(e) { e.userPrincipal == userPrincipal }).toArray()
  };

  // Returns true if a specific product is already in the user's wishlist.
  public func contains(
    wishlist : List.List<Types.WishlistEntry>,
    userPrincipal : Principal,
    productId : Common.ProductId,
  ) : Bool {
    wishlist.any(func(e) {
      e.userPrincipal == userPrincipal and e.productId == productId
    })
  };

};
