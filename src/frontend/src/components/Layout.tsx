/**
 * Layout — shared page wrapper for the ShopSmart AI app.
 * Renders the sticky Navbar, a flexible main content area, a branded footer,
 * and the floating AI Chatbot (always visible on every route).
 */

import { Outlet } from "@tanstack/react-router";
import { Chatbot } from "./Chatbot";
import { Navbar } from "./Navbar";

/**
 * Root layout — wraps every page with the Navbar, footer, and chatbot.
 * Uses Outlet from TanStack Router to render the active page.
 */
export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Sticky header */}
      <Navbar />

      {/* Main content — active route renders here */}
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>

      {/* Floating AI Chatbot — fixed at bottom-right, visible on all pages */}
      <Chatbot />
    </div>
  );
}
