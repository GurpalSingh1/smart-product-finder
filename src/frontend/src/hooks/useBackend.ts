/**
 * useBackend — returns a typed backend actor instance.
 * All API calls go through this hook via the useActor pattern.
 *
 * Uses createActor from the generated backend bindings and wires it
 * to the user's Internet Identity via useActor from core-infrastructure.
 */

import { useActor } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";

/**
 * Returns the backend actor and a loading flag.
 * actor is null while the identity is initializing or not logged in.
 *
 * Usage:
 *   const { actor, isFetching } = useBackend();
 *   if (!actor) return <Loading />;
 *   const products = await actor.listProducts();
 */
export function useBackend() {
  // useActor receives the createActor function and calls it with
  // the canister ID, upload/download helpers, and auth options automatically.
  return useActor(createActor);
}
