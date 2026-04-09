/**
 * CategoryBadge — displays a product category as a styled badge.
 * Each category gets a consistent color from a predefined palette.
 */

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Category } from "../types";

// Map common categories to visual color styles
const CATEGORY_STYLES: Record<string, string> = {
  Electronics: "bg-blue-100 text-blue-800 border-blue-200",
  Laptops: "bg-indigo-100 text-indigo-800 border-indigo-200",
  Smartphones: "bg-violet-100 text-violet-800 border-violet-200",
  Fashion: "bg-pink-100 text-pink-800 border-pink-200",
  Shoes: "bg-orange-100 text-orange-800 border-orange-200",
  Accessories: "bg-teal-100 text-teal-800 border-teal-200",
};

// Fallback style for unknown categories
const FALLBACK_STYLE = "bg-secondary text-secondary-foreground border-border";

interface CategoryBadgeProps {
  /** The category label to display */
  category: Category;
  /** Additional CSS classes */
  className?: string;
  /** Click handler for filtering by this category */
  onClick?: () => void;
}

/**
 * A small, colorful badge that displays the product's category.
 * Clicking it (when onClick is provided) can filter by that category.
 */
export function CategoryBadge({
  category,
  className,
  onClick,
}: CategoryBadgeProps) {
  const colorStyle = CATEGORY_STYLES[category] ?? FALLBACK_STYLE;

  return (
    <Badge
      variant="outline"
      className={cn(
        "text-xs font-medium px-2 py-0.5 border transition-smooth",
        colorStyle,
        onClick && "cursor-pointer hover:opacity-80",
        className,
      )}
      onClick={onClick}
      data-ocid={
        onClick ? `category-badge-${category.toLowerCase()}` : undefined
      }
    >
      {category}
    </Badge>
  );
}
