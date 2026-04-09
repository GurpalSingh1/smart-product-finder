/**
 * App.tsx — router configuration for ShopSmart AI.
 * Sets up TanStack Router with all application routes.
 */

import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Layout } from "./components/Layout";

import { AdminCategories } from "./pages/AdminCategories";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AdminProducts } from "./pages/AdminProducts";
import { AdminUsers } from "./pages/AdminUsers";
// Import all pages directly (no lazy loading to avoid TS issues)
import { Home } from "./pages/Home";
import { ProductDetail } from "./pages/ProductDetail";
import { Products } from "./pages/Products";
import { Wishlist } from "./pages/Wishlist";

// ─── Route definitions ──────────────────────────────────────────────────────

/** Root route wraps all pages with the shared Layout */
const rootRoute = createRootRoute({
  component: Layout,
});

/** Home page — hero section + featured products */
const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Home,
});

/** Product listing — browse all products with search & category filter */
const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/products",
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
    category: typeof search.category === "string" ? search.category : "",
  }),
  component: Products,
});

/** Product detail page — full product info, features, add to wishlist */
const productDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/products/$productId",
  component: ProductDetail,
});

/** Wishlist page — user's saved products */
const wishlistRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/wishlist",
  component: Wishlist,
});

/** Admin dashboard — overview for admins */
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminDashboard,
});

/** Admin: manage products */
const adminProductsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/products",
  component: AdminProducts,
});

/** Admin: manage users */
const adminUsersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/users",
  component: AdminUsers,
});

/** Admin: manage categories */
const adminCategoriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/categories",
  component: AdminCategories,
});

// ─── Router ─────────────────────────────────────────────────────────────────

const routeTree = rootRoute.addChildren([
  homeRoute,
  productsRoute,
  productDetailRoute,
  wishlistRoute,
  adminRoute,
  adminProductsRoute,
  adminUsersRoute,
  adminCategoriesRoute,
]);

const router = createRouter({ routeTree });

// Register the router type globally for type-safe <Link> usage
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ─── App component ───────────────────────────────────────────────────────────

export default function App() {
  return <RouterProvider router={router} />;
}
