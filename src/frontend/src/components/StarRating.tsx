/**
 * StarRating — displays 5 stars with filled/half/empty states.
 * Used in product cards and product detail pages.
 */

import { cn } from "@/lib/utils";
import { Star } from "lucide-react";

interface StarRatingProps {
  /** Rating value between 0 and 5 */
  rating: number;
  /** Total number of stars (default: 5) */
  max?: number;
  /** Size of each star in pixels (default: 16) */
  size?: number;
  /** Show numeric rating alongside stars */
  showValue?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Renders a row of star icons matching the given rating.
 * Stars are filled (primary color), partial, or empty (muted).
 */
export function StarRating({
  rating,
  max = 5,
  size = 16,
  showValue = false,
  className,
}: StarRatingProps) {
  // Clamp rating between 0 and max
  const clampedRating = Math.max(0, Math.min(max, rating));

  return (
    <div
      className={cn("flex items-center gap-0.5", className)}
      aria-label={`Rating: ${clampedRating} out of ${max} stars`}
      role="img"
    >
      {Array.from({ length: max }, (_, i) => {
        const starKey = `star-${i}`;
        const fillPercent = Math.max(0, Math.min(1, clampedRating - i));
        const isFull = fillPercent >= 0.75;
        const isEmpty = fillPercent < 0.25;

        return (
          <span
            key={starKey}
            className="relative inline-flex"
            style={{ width: size, height: size }}
          >
            {/* Background (empty) star */}
            <Star
              size={size}
              className="text-muted-foreground/30"
              fill="currentColor"
            />
            {/* Foreground (filled) star — clipped to fill percentage */}
            {!isEmpty && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: isFull ? "100%" : `${fillPercent * 100}%` }}
              >
                <Star
                  size={size}
                  className="text-amber-400"
                  fill="currentColor"
                />
              </span>
            )}
          </span>
        );
      })}

      {/* Optional numeric value */}
      {showValue && (
        <span className="ml-1 text-sm text-muted-foreground font-medium">
          {clampedRating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
