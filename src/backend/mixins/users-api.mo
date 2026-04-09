// mixins/users-api.mo
// Public API endpoints for user management.
// Handles registration, profile retrieval, and admin-only user listing.
// Authentication is done via Internet Identity (the caller's Principal).

import List "mo:core/List";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import UserTypes "../types/users";
import UserLib "../lib/users";

mixin (
  users : List.List<UserTypes.UserProfile>,
) {

  // Registers the caller as a new user with an optional display name.
  // Returns the new profile, or an error if already registered.
  // The FIRST user to call this automatically becomes admin.
  public shared ({ caller }) func registerUser(displayName : Text) : async UserTypes.UserResult {
    let now = Time.now();
    UserLib.register(users, caller, displayName, now)
  };

  // Returns the caller's own profile.
  // Returns null if the caller has not registered yet.
  public query ({ caller }) func getMyProfile() : async ?UserTypes.UserProfile {
    UserLib.getByPrincipal(users, caller)
  };

  // Returns any user's profile by their principal.
  // Useful for the admin panel to look up individual users.
  public query func getUserProfile(principal : Principal) : async ?UserTypes.UserProfile {
    UserLib.getByPrincipal(users, principal)
  };

  // Returns all registered users.
  // Restricted to admins — non-admins receive an error trap.
  public shared ({ caller }) func listAllUsers() : async [UserTypes.UserProfile] {
    if (not UserLib.isAdmin(users, caller)) {
      Runtime.trap("Access denied: admin privileges required")
    };
    UserLib.listAll(users)
  };

  // Returns true if the caller is an admin.
  // The frontend uses this to show/hide the admin dashboard link.
  public query ({ caller }) func amIAdmin() : async Bool {
    UserLib.isAdmin(users, caller)
  };

};
