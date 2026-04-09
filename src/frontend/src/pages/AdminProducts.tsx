/**
 * AdminProducts — manage all products in the store.
 *
 * Shows a table of all products with Edit and Delete actions.
 * "Add Product" opens a modal form to create new products.
 * Edit button opens the same form pre-filled with existing data.
 * Includes admin guard: redirects non-admins to home.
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  Package,
  Pencil,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { LoadingSpinner, PageLoader } from "../components/LoadingSpinner";
import { useAuth } from "../hooks/useAuth";
import { useBackend } from "../hooks/useBackend";
import { useCategories } from "../hooks/useProducts";
import { formatPrice } from "../types";
import type { Product, ProductId, ProductInput } from "../types";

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

// ─── All products ─────────────────────────────────────────────────────────────

function useAllProducts() {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();

  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => (actor ? actor.listProducts() : []),
    enabled: !!actor && !isFetching && isAuthenticated,
    staleTime: 20_000,
  });
}

// ─── Product form shape ───────────────────────────────────────────────────────

interface ProductFormState {
  name: string;
  category: string;
  price: string; // typed as rupees string, converted to bigint on submit
  description: string;
  rating: string;
  image: string;
  features: string; // comma-separated list
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  category: "",
  price: "",
  description: "",
  rating: "4.0",
  image: "",
  features: "",
};

/** Pre-fill form from an existing Product */
function toFormState(p: Product): ProductFormState {
  return {
    name: p.name,
    category: p.category,
    price: String(p.price),
    description: p.description,
    rating: String(p.rating),
    image: p.image,
    features: p.features.join(", "),
  };
}

/** Convert validated form state to ProductInput for the backend */
function toProductInput(f: ProductFormState): ProductInput {
  return {
    name: f.name.trim(),
    category: f.category.trim(),
    price: BigInt(Math.round(Math.max(0, Number(f.price) || 0))),
    description: f.description.trim(),
    rating: Math.min(5, Math.max(0, Number.parseFloat(f.rating) || 0)),
    image: f.image.trim(),
    features: f.features
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0),
  };
}

// ─── Product form modal ───────────────────────────────────────────────────────

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  editingProduct: Product | null; // null = new product
  categories: string[];
  onSave: (input: ProductInput, id?: ProductId) => void;
  isSaving: boolean;
}

function ProductFormModal({
  open,
  onClose,
  editingProduct,
  categories,
  onSave,
  isSaving,
}: ProductFormModalProps) {
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof ProductFormState, string>>
  >({});

  // Reset the form whenever the modal opens or the product changes
  useEffect(() => {
    if (open) {
      setForm(editingProduct ? toFormState(editingProduct) : EMPTY_FORM);
      setErrors({});
    }
  }, [open, editingProduct]);

  /** Update a single text/textarea field */
  function setField(field: keyof ProductFormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    };
  }

  /** Validate and call onSave */
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Partial<Record<keyof ProductFormState, string>> = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.category.trim()) errs.category = "Category is required";
    const priceNum = Number(form.price);
    if (!form.price || Number.isNaN(priceNum) || priceNum < 0)
      errs.price = "Enter a valid price in ₹";
    if (!form.description.trim()) errs.description = "Description is required";
    const r = Number.parseFloat(form.rating);
    if (Number.isNaN(r) || r < 0 || r > 5) errs.rating = "Rating must be 0 – 5";

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onSave(toProductInput(form), editingProduct?.id);
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display">
            {editingProduct ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="pf-name">Product Name *</Label>
            <Input
              id="pf-name"
              placeholder="e.g. Samsung Galaxy M34"
              value={form.name}
              onChange={setField("name")}
              data-ocid="admin-product-name"
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name}</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label htmlFor="pf-category">Category *</Label>
            <Select
              value={form.category}
              onValueChange={(v) => {
                setForm((prev) => ({ ...prev, category: v }));
                setErrors((prev) => ({ ...prev, category: undefined }));
              }}
            >
              <SelectTrigger
                id="pf-category"
                data-ocid="admin-product-category"
              >
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && (
              <p className="text-xs text-destructive">{errors.category}</p>
            )}
          </div>

          {/* Price + Rating */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="pf-price">Price (₹) *</Label>
              <Input
                id="pf-price"
                type="number"
                min={0}
                placeholder="e.g. 19999"
                value={form.price}
                onChange={setField("price")}
                data-ocid="admin-product-price"
              />
              {errors.price && (
                <p className="text-xs text-destructive">{errors.price}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pf-rating">Rating (0–5)</Label>
              <Input
                id="pf-rating"
                type="number"
                step={0.1}
                min={0}
                max={5}
                placeholder="e.g. 4.2"
                value={form.rating}
                onChange={setField("rating")}
                data-ocid="admin-product-rating"
              />
              {errors.rating && (
                <p className="text-xs text-destructive">{errors.rating}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="pf-desc">Description *</Label>
            <Textarea
              id="pf-desc"
              rows={3}
              placeholder="Describe the product..."
              value={form.description}
              onChange={setField("description")}
              data-ocid="admin-product-description"
            />
            {errors.description && (
              <p className="text-xs text-destructive">{errors.description}</p>
            )}
          </div>

          {/* Image URL */}
          <div className="space-y-1.5">
            <Label htmlFor="pf-image">Image URL</Label>
            <Input
              id="pf-image"
              placeholder="https://example.com/image.jpg"
              value={form.image}
              onChange={setField("image")}
              data-ocid="admin-product-image"
            />
          </div>

          {/* Features */}
          <div className="space-y-1.5">
            <Label htmlFor="pf-features">
              Features{" "}
              <span className="text-muted-foreground font-normal text-xs">
                (comma-separated)
              </span>
            </Label>
            <Input
              id="pf-features"
              placeholder="e.g. 5000mAh battery, 50MP camera, 5G"
              value={form.features}
              onChange={setField("features")}
              data-ocid="admin-product-features"
            />
            <p className="text-xs text-muted-foreground">
              Separate each feature with a comma
            </p>
          </div>
        </form>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button
            onClick={(e) => handleSubmit(e as unknown as React.FormEvent)}
            disabled={isSaving}
            data-ocid="admin-product-submit-btn"
          >
            {isSaving ? (
              <span className="flex items-center gap-2">
                <LoadingSpinner size="sm" /> Saving…
              </span>
            ) : editingProduct ? (
              "Update Product"
            ) : (
              "Add Product"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function AdminProducts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { actor } = useBackend();
  const { isAuthenticated, isInitializing } = useAuth();

  const { data: isAdmin, isLoading: checkingAdmin } = useAdminCheck();
  const { data: products, isLoading: loadingProducts } = useAllProducts();
  const { data: categories = [] } = useCategories();

  // ── Local UI state ─────────────────────────────────────────────────────────
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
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

  // ── Add product mutation ───────────────────────────────────────────────────
  const addMutation = useMutation({
    mutationFn: async (input: ProductInput) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.addProduct(input);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setFormOpen(false);
      showSuccess("Product added successfully!");
    },
    onError: (err: Error) => showError(`Failed to add product: ${err.message}`),
  });

  // ── Update product mutation ────────────────────────────────────────────────
  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: ProductId; input: ProductInput }) => {
      if (!actor) throw new Error("Not connected");
      const result = await actor.updateProduct(id, input);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setFormOpen(false);
      setEditingProduct(null);
      showSuccess("Product updated successfully!");
    },
    onError: (err: Error) => showError(`Failed to update: ${err.message}`),
  });

  // ── Delete product mutation ────────────────────────────────────────────────
  const deleteMutation = useMutation({
    mutationFn: async (id: ProductId) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteProduct(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setDeleteTarget(null);
      showSuccess("Product deleted.");
    },
    onError: (err: Error) => showError(`Delete failed: ${err.message}`),
  });

  // ── Event handlers ─────────────────────────────────────────────────────────
  function handleSave(input: ProductInput, id?: ProductId) {
    if (id !== undefined) {
      updateMutation.mutate({ id, input });
    } else {
      addMutation.mutate(input);
    }
  }

  const isSaving = addMutation.isPending || updateMutation.isPending;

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
          <span className="text-muted-foreground">Products</span>
          <div className="ml-auto">
            <Button
              size="sm"
              onClick={() => {
                setEditingProduct(null);
                setFormOpen(true);
              }}
              data-ocid="admin-add-product-btn"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add Product
            </Button>
          </div>
        </div>
      </div>

      {/* Page header */}
      <div className="bg-muted/30 border-b border-border">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-display font-bold text-foreground">
            Manage Products
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {products ? `${products.length} products in store` : "Loading…"}
          </p>
        </div>
      </div>

      {/* Status banners */}
      <div className="container mx-auto px-4 pt-4">
        <AnimatePresence>
          {successMsg && (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-primary/10 border border-primary/30 text-primary rounded-lg px-4 py-3 text-sm mb-4"
              data-ocid="admin-success-banner"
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
              data-ocid="admin-error-banner"
            >
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              {errorMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Product table */}
      <div className="container mx-auto px-4 pb-10">
        <Card className="border border-border overflow-hidden bg-card">
          {loadingProducts ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : !products || products.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16 text-center"
              data-ocid="admin-products-empty"
            >
              <Package className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="font-display font-semibold text-foreground">
                No products yet
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                Click "Add Product" to add the first product to the store.
              </p>
              <Button
                size="sm"
                onClick={() => {
                  setEditingProduct(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Add Product
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/40 border-b border-border text-left">
                    <th className="px-4 py-3 font-display font-semibold text-foreground">
                      Product
                    </th>
                    <th className="px-4 py-3 font-display font-semibold text-foreground hidden sm:table-cell">
                      Category
                    </th>
                    <th className="px-4 py-3 font-display font-semibold text-foreground text-right">
                      Price
                    </th>
                    <th className="px-4 py-3 font-display font-semibold text-foreground text-right hidden md:table-cell">
                      Rating
                    </th>
                    <th className="px-4 py-3 font-display font-semibold text-foreground text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product, i) => (
                    <motion.tr
                      key={product.id.toString()}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                      data-ocid="admin-product-row"
                    >
                      {/* Name + thumbnail */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    "/assets/images/placeholder.svg";
                                }}
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center">
                                <Package className="h-5 w-5 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <span className="font-medium text-foreground truncate max-w-[180px]">
                            {product.name}
                          </span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <Badge variant="secondary">{product.category}</Badge>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3 text-right font-mono text-foreground whitespace-nowrap">
                        {formatPrice(product.price)}
                      </td>

                      {/* Rating */}
                      <td className="px-4 py-3 text-right hidden md:table-cell">
                        <span className="flex items-center justify-end gap-1 text-foreground">
                          <Star className="h-3.5 w-3.5 fill-current text-amber-500" />
                          {product.rating.toFixed(1)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingProduct(product);
                              setFormOpen(true);
                            }}
                            aria-label={`Edit ${product.name}`}
                            data-ocid={`admin-edit-product-${product.id}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`Delete ${product.name}`}
                            data-ocid={`admin-delete-product-${product.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* Add / Edit product form modal */}
      <ProductFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingProduct(null);
        }}
        editingProduct={editingProduct}
        categories={categories}
        onSave={handleSave}
        isSaving={isSaving}
      />

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete Product?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>"{deleteTarget?.name}"</strong>? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin-delete-cancel">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() =>
                deleteTarget && deleteMutation.mutate(deleteTarget.id)
              }
              disabled={deleteMutation.isPending}
              data-ocid="admin-delete-confirm"
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
