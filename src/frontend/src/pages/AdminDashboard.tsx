/**
 * AdminDashboard — overview page for admins.
 *
 * Shows key stats (total products, users, categories) and quick action
 * links to each admin management section. Redirects non-admins to home.
 */

import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  LayoutGrid,
  LogIn,
  Package,
  ShieldCheck,
  Tags,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageLoader } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { useBackend } from "../hooks/useBackend";
import { useCategories, useProducts } from "../hooks/useProducts";

// ─── Admin guard hook ─────────────────────────────────────────────────────────

/** Checks amIAdmin() on the backend. Returns null while loading. */
function useAdminCheck() {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();

  return useQuery<boolean>({
    queryKey: ["amIAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.amIAdmin();
    },
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 60_000,
  });
}

/** Fetches all users (admin only) and returns total count */
function useUserCount() {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();

  return useQuery<number>({
    queryKey: ["admin", "userCount"],
    queryFn: async () => {
      if (!actor) return 0;
      const users = await actor.listAllUsers();
      return users.length;
    },
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 30_000,
  });
}

// ─── Stat card component ──────────────────────────────────────────────────────

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | undefined;
  loading: boolean;
  href: string;
  delay: number;
}

function StatCard({ icon, label, value, loading, href, delay }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Link to={href}>
        <Card className="bg-card border border-border shadow-card hover:shadow-elevated transition-smooth cursor-pointer group">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {label}
            </CardTitle>
            <span className="text-primary group-hover:scale-110 transition-smooth">
              {icon}
            </span>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="font-display font-bold text-3xl text-foreground">
                {value ?? 0}
              </div>
            )}
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}

// ─── Quick action card ────────────────────────────────────────────────────────

interface QuickActionProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  delay: number;
}

function QuickAction({
  icon,
  title,
  description,
  href,
  delay,
}: QuickActionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Link to={href}>
        <Card className="p-5 flex items-start gap-4 hover:shadow-elevated transition-smooth cursor-pointer group border border-border bg-card h-full">
          <div className="p-2 rounded-lg bg-primary/10 text-primary flex-shrink-0">
            {icon}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display font-semibold text-foreground group-hover:text-primary transition-colors">
              {title}
            </p>
            <p className="text-sm text-muted-foreground mt-0.5 break-words">
              {description}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-smooth flex-shrink-0 mt-0.5" />
        </Card>
      </Link>
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function AdminDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated, isInitializing, login } = useAuth();

  // Check admin access
  const { data: isAdmin, isLoading: checkingAdmin } = useAdminCheck();

  // Stats data
  const { data: products, isLoading: loadingProducts } = useProducts();
  const { data: categories, isLoading: loadingCategories } = useCategories();
  const { data: userCount, isLoading: loadingUsers } = useUserCount();

  // Redirect non-admin authenticated users back to home
  useEffect(() => {
    if (!checkingAdmin && isAuthenticated && isAdmin === false) {
      navigate({ to: "/" });
    }
  }, [isAdmin, checkingAdmin, isAuthenticated, navigate]);

  // Show full-page loader while initializing auth
  if (isInitializing || checkingAdmin) {
    return <PageLoader label="Verifying admin access..." />;
  }

  // Prompt login if not authenticated
  if (!isAuthenticated) {
    return (
      <div
        className="flex flex-col items-center justify-center py-24 text-center"
        data-ocid="admin-auth-gate"
      >
        <ShieldCheck className="h-12 w-12 text-muted-foreground/40 mb-4" />
        <h1 className="font-display font-bold text-2xl text-foreground mb-2">
          Admin Area
        </h1>
        <p className="text-muted-foreground text-sm mb-6">
          Please log in with Internet Identity to access the admin dashboard.
        </p>
        <Button onClick={login} className="gap-2" data-ocid="admin-login-btn">
          <LogIn className="h-4 w-4" />
          Log In with Internet Identity
        </Button>
      </div>
    );
  }

  // Access denied for non-admins (brief flash before redirect)
  if (isAdmin === false) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <div className="text-center flex flex-col items-center gap-3">
          <AlertTriangle className="h-12 w-12 text-destructive" />
          <p className="text-lg font-display font-semibold text-foreground">
            Access Denied
          </p>
          <p className="text-muted-foreground text-sm">
            You do not have admin privileges.
          </p>
          <Button
            asChild
            variant="outline"
            size="sm"
            data-ocid="admin-back-home-btn"
          >
            <Link to="/">Go to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="bg-background min-h-full">
      {/* Breadcrumb bar */}
      <div className="bg-card border-b border-border px-4 py-3">
        <div className="container mx-auto flex items-center gap-2 text-sm flex-wrap">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span className="font-display font-semibold text-foreground">
            Admin Panel
          </span>
          <span className="text-muted-foreground">/</span>
          <span className="text-muted-foreground">Dashboard</span>
          <Badge variant="secondary" className="ml-auto text-xs">
            Admin
          </Badge>
        </div>
      </div>

      {/* Page header */}
      <div className="bg-muted/30 border-b border-border">
        <div className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="text-3xl font-display font-bold text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-1 font-body">
              Manage products, users, and categories from here.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Stats + actions */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats row */}
        <h2 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground mb-4">
          Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <StatCard
            icon={<Package className="h-4 w-4" />}
            label="Total Products"
            value={products?.length}
            loading={loadingProducts}
            href="/admin/products"
            delay={0}
          />
          <StatCard
            icon={<Users className="h-4 w-4" />}
            label="Registered Users"
            value={userCount}
            loading={loadingUsers}
            href="/admin/users"
            delay={0.1}
          />
          <StatCard
            icon={<Tags className="h-4 w-4" />}
            label="Categories"
            value={categories?.length}
            loading={loadingCategories}
            href="/admin/categories"
            delay={0.2}
          />
        </div>

        {/* Quick actions */}
        <h2 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <QuickAction
            icon={<Package className="h-5 w-5" />}
            title="Manage Products"
            description="Add, edit, or delete products in the store."
            href="/admin/products"
            delay={0.3}
          />
          <QuickAction
            icon={<Users className="h-5 w-5" />}
            title="View Users"
            description="Browse all registered users and their details."
            href="/admin/users"
            delay={0.4}
          />
          <QuickAction
            icon={<LayoutGrid className="h-5 w-5" />}
            title="Manage Categories"
            description="Create or remove product categories."
            href="/admin/categories"
            delay={0.5}
          />
        </div>
      </div>
    </div>
  );
}
