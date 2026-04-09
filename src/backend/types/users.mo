// types/users.mo
// User and authentication type definitions for the Smart Product Finder app.

module {
  // A registered user profile
  // Uses Principal (Internet Identity) as the unique identifier
  public type UserProfile = {
    principal : Principal;    // The user's Internet Identity principal
    displayName : Text;       // Optional display name (can be empty)
    isAdmin : Bool;           // Whether this user has admin privileges
    registeredAt : Int;       // Registration timestamp (nanoseconds)
  };

  // Result type for user operations that may fail
  public type UserResult = {
    #ok : UserProfile;
    #err : Text;
  };
};
