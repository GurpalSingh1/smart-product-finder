/**
 * useAuth — wraps Internet Identity login/logout.
 * Provides a clean, typed interface for authentication state.
 */

import { useInternetIdentity } from "@caffeineai/core-infrastructure";

/**
 * Authentication hook used throughout the app.
 * Returns the identity, login status helpers, and login/logout actions.
 */
export function useAuth() {
  const {
    identity,
    login,
    clear,
    loginStatus,
    isInitializing,
    isLoggingIn,
    isLoginSuccess,
    isLoginError,
    loginError,
  } = useInternetIdentity();

  // A user is considered "authenticated" once an identity is available
  const isAuthenticated = !!identity;

  // The user's principal string (used to identify them in the backend)
  const principalText = identity?.getPrincipal().toText() ?? null;

  return {
    /** The raw Identity object from Internet Identity */
    identity,
    /** The user's principal as a string (null when not logged in) */
    principalText,
    /** True when the user has an active identity */
    isAuthenticated,
    /** True while Internet Identity is initializing (loading stored identity) */
    isInitializing,
    /** True while a login popup is open */
    isLoggingIn,
    /** True after successful login */
    isLoginSuccess,
    /** True if login failed */
    isLoginError,
    loginError,
    /** Current login status string */
    loginStatus,
    /** Open the Internet Identity login popup */
    login,
    /** Log out — clears identity from state and storage */
    logout: clear,
  };
}
