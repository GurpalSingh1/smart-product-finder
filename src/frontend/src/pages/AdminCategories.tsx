/**
 * AdminCategories — manage product categories.
 *
 * Lists all existing categories with a delete button for each.
 * A form at the top allows adding a new category.
 * Access is guarded — non-admins are redirected to home.
 */

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  LayoutGrid,
  Plus,
  ShieldCheck,
  Tags,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { PageLoader } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { useBackend } from "../hooks/useBackend";

// ─── Admin guard hook ─────────────────────────────────────────────────────────

function useAdminCheck() {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();

  return useQuery<boolean>({
    queryKey: ["amIAdmin"],
    queryFn: async () => (actor ? actor.amIAdmin() : false),
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 60_000,
  });
}

// ─── Categories query ─────────────────────────────────────────────────────────

function useCategoryList() {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();

  return useQuery<string[]>({
    queryKey: ["categories"],
    queryFn: async () => (actor ? actor.listCategories() : []),
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 30_000,
  });
}

// ─── Main component ───────────────────────────────────────────────────────────

export function AdminCategories() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { actor } = useBackend();
  const { isAuthenticated, isInitializing } = useAuth();

  const { data: isAdmin, isLoading: checkingAdmin } = useAdminCheck();
  const { data: categories, isLoading: loadingCategories } = useCategoryList();

  // ── Local state ────────────────────────────────────────────────────────────
  const [newCategory, setNewCategory] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function showSuccess(msg: string) {
    setSuccessMsg(msg);
    setErrorMsg(null);
    setTimeout(() => setSuccessMsg(null), 4000);
  }

  function showError(msg: string) {
    setErrorMsg(msg);
    setSuccessMsg(null);
    setTimeout(() => setErrorMsg(null), 5000);
  }

  // ── Admin redirect ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!checkingAdmin && isAuthenticated && isAdmin === false) {
      navigate({ to: "/" });
    }
  }, [isAdmin, checkingAdmin, isAuthenticated, navigate]);

  // ── Add category mutation ──────────────────────────────────────────────────
  const addMutation = useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.addCategory(name);
    },
    onSuccess: (_, name) => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setNewCategory("");
      showSuccess(`Category "${name}" added!`);
    },
    onError: (err: Error) => showError(`Failed to add: ${err.message}`),
  });

  // ── Remove category mutation ───────────────────────────────────────────────
  const removeMutation = useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      await actor.removeCategory(name);
    },
    onSuccess: (_, name) => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setDeleteTarget(null);
      showSuccess(`Category "${name}" removed.`);
    },
    onError: (err: Error) => showError(`Failed to remove: ${err.message}`),
  });

  // ── Add handler ────────────────────────────────────────────────────────────
  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newCategory.trim();

    if (!trimmed) {
      setInputError("Category name cannot be empty.");
      return;
    }
    // Client-side duplicate check
    if (categories?.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setInputError("That category already exists.");
      return;
    }
    setInputError(null);
    addMutation.mutate(trimmed);
  }

  // ── Guards ─────────────────────────────────────────────────────────────────
  if (isInitializing || checkingAdmin) {
    return <PageLoader label="Verifying admin access..." />;
  }

  if (!isAuthenticated || isAdmin === false) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <div className="text-center">
          <AlertTriangle className="h-10 w-10 text-destructive mx-auto mb-2" />
          <p className="font-display font-semibold text-foreground">
            Access Denied
          </p>
          <Button asChild variant="outline" size="sm" className="mt-3">
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="bg-background min-h-full">
      {/* Breadcrumb navigation bar */}
      <div className="bg-card border-b border-border px-4 py-3">
        <div className="container mx-auto flex items-center gap-2 text-sm flex-wrap">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <Link
            to="/admin"
            className="font-display font-semibold text-foreground hover:text-primary transition-colors"
            data-ocid="admin-breadcrumb-link"
          >
            Admin Panel
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-muted-foreground">Categories</span>
        </div>
      </div>

      {/* Page header */}
      <div className="bg-muted/30 border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-display font-bold text-foreground">
            Manage Categories
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {categories ? `${categories.length} categories` : "Loading…"}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Status banners */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-primary/10 border border-primary/30 text-primary rounded-lg px-4 py-3 text-sm mb-4"
              data-ocid="admin-cat-success-banner"
            >
              <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
              {successMsg}
            </motion.div>
          )}
          {errorMsg && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 text-destructive rounded-lg px-4 py-3 text-sm mb-4"
              data-ocid="admin-cat-error-banner"
            >
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              {errorMsg}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Add category form ── */}
        <Card className="p-5 border border-border bg-card mb-6">
          <h2 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            Add New Category
          </h2>
          <form onSubmit={handleAdd} className="flex gap-3 items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="cat-input">Category Name</Label>
              <Input
                id="cat-input"
                placeholder="e.g. Tablets"
                value={newCategory}
                onChange={(e) => {
                  setNewCategory(e.target.value);
                  setInputError(null); // clear error as user types
                }}
                disabled={addMutation.isPending}
                data-ocid="admin-category-input"
              />
              {inputError && (
                <p className="text-xs text-destructive">{inputError}</p>
              )}
            </div>
            <Button
              type="submit"
              disabled={addMutation.isPending || !newCategory.trim()}
              data-ocid="admin-category-add-btn"
            >
              {addMutation.isPending ? (
                "Adding…"
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-1" /> Add
                </>
              )}
            </Button>
          </form>
        </Card>

        {/* ── Existing categories ── */}
        <Card className="border border-border bg-card overflow-hidden">
          {/* Section header */}
          <div className="px-5 py-4 border-b border-border bg-muted/20 flex items-center gap-2">
            <Tags className="h-4 w-4 text-primary" />
            <h2 className="font-display font-semibold text-foreground">
              Existing Categories
            </h2>
          </div>

          {loadingCategories ? (
            <div className="p-5 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : !categories || categories.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-12 text-center"
              data-ocid="admin-categories-empty"
            >
              <LayoutGrid className="h-10 w-10 text-muted-foreground mb-2" />
              <p className="font-display font-semibold text-foreground">
                No categories yet
              </p>
              <p className="text-sm text-muted-foreground">
                Add your first category above.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {categories.map((cat, i) => (
                <motion.li
                  key={cat}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between px-5 py-3 hover:bg-muted/20 transition-colors"
                  data-ocid={`admin-category-row-${cat.toLowerCase()}`}
                >
                  <div className="flex items-center gap-2.5">
                    <Badge variant="outline" className="text-xs font-mono">
                      {i + 1}
                    </Badge>
                    <span className="font-body text-foreground">{cat}</span>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    onClick={() => setDeleteTarget(cat)}
                    aria-label={`Remove category ${cat}`}
                    data-ocid={`admin-category-delete-${cat.toLowerCase()}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </motion.li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Remove Category?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove <strong>"{deleteTarget}"</strong>?
              Products in this category will not be deleted but will lose their
              category label.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin-cat-delete-cancel">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() =>
                deleteTarget && removeMutation.mutate(deleteTarget)
              }
              disabled={removeMutation.isPending}
              data-ocid="admin-cat-delete-confirm"
            >
              {removeMutation.isPending ? "Removing…" : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
