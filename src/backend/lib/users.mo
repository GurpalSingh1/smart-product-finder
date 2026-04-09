// lib/users.mo
// Domain logic for user management.
// Handles registration, profile retrieval, and admin checks.
//
// Admin rule: the first user to register is automatically made admin.
// Any subsequent user that the admin grants admin rights to is also admin.

import List "mo:core/List";
import Types "../types/users";

module {

  // Registers a new user and returns their profile.
  // If the user is already registered, returns an error.
  // The FIRST user to register is automatically granted admin status.
  public func register(
    users : List.List<Types.UserProfile>,
    principal : Principal,
    displayName : Text,
    now : Int,
  ) : Types.UserResult {
    // Check if this principal is already registered
    switch (users.find(func(u) { u.principal == principal })) {
      case (?_) {
        // Already registered — return an error
        #err("User already registered")
      };
      case null {
        // The first user to register becomes admin automatically
        let isAdmin = users.size() == 0;

        let profile : Types.UserProfile = {
          principal    = principal;
          displayName  = displayName;
          isAdmin      = isAdmin;
          registeredAt = now;
        };
        users.add(profile);
        #ok(profile)
      };
    }
  };

  // Returns a user profile by principal, or null if not found.
  public func getByPrincipal(
    users : List.List<Types.UserProfile>,
    principal : Principal,
  ) : ?Types.UserProfile {
    users.find(func(u) { u.principal == principal })
  };

  // Returns all registered user profiles as an immutable array.
  // Access control (admin check) is enforced by the caller in the mixin.
  public func listAll(users : List.List<Types.UserProfile>) : [Types.UserProfile] {
    users.toArray()
  };

  // Returns true if the given principal has admin privileges.
  // Admin status is stored in the UserProfile.isAdmin field.
  // The first registered user is always admin (set at registration time).
  public func isAdmin(
    users : List.List<Types.UserProfile>,
    principal : Principal,
  ) : Bool {
    switch (users.find(func(u) { u.principal == principal })) {
      case (?profile) { profile.isAdmin };
      case null       { false };
    }
  };

};
