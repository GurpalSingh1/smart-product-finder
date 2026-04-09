// mixins/wishlist-api.mo
// Public API endpoints for the wishlist system.
// All wishlist operations are tied to the caller's principal (Internet Identity).
// Users can only read and modify their own wishlist.

import List "mo:core/List";
import Time "mo:core/Time";
import WishlistTypes "../types/wishlist";
import Common "../types/common";
import WishlistLib "../lib/wishlist";

mixin (
  wishlist : List.List<WishlistTypes.WishlistEntry>,
) {

  // Adds a product to the caller's personal wishlist.
  // Silently does nothing if the product is already in the wishlist.
  public shared ({ caller }) func addToWishlist(productId : Common.ProductId) : async () {
    let now = Time.now();
    WishlistLib.add(wishlist, caller, productId, now)
  };

  // Removes a product from the caller's personal wishlist.
  // Silently does nothing if the product is not in the wishlist.
  public shared ({ caller }) func removeFromWishlist(productId : Common.ProductId) : async () {
    WishlistLib.remove(wishlist, caller, productId)
  };

  // Returns all wishlist entries for the logged-in caller.
  // Each entry contains the productId and when it was added.
  public query ({ caller }) func getMyWishlist() : async [WishlistTypes.WishlistEntry] {
    WishlistLib.getForUser(wishlist, caller)
  };

  // Returns true if a specific product is in the caller's wishlist.
  // Used by the frontend to show the "heart" / saved indicator on product cards.
  public query ({ caller }) func isInWishlist(productId : Common.ProductId) : async Bool {
    WishlistLib.contains(wishlist, caller, productId)
  };

};
