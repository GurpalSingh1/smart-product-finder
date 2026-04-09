/**
 * LoadingSpinner — a simple, accessible loading indicator.
 * Used while data is being fetched from the backend.
 */

import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  /** Size variant */
  size?: "sm" | "md" | "lg";
  /** Additional CSS classes */
  className?: string;
  /** Accessible label for screen readers */
  label?: string;
}

const SIZE_CLASSES = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-2",
  lg: "h-12 w-12 border-[3px]",
};

/**
 * Animated spinning circle with a primary color accent.
 * Always includes a visually hidden sr-only label for accessibility.
 */
export function LoadingSpinner({
  size = "md",
  className,
  label = "Loading...",
}: LoadingSpinnerProps) {
  return (
    <output aria-label={label} className="inline-flex">
      <span
        className={cn(
          "animate-spin rounded-full border-border border-t-primary",
          SIZE_CLASSES[size],
          className,
        )}
      />
      <span className="sr-only">{label}</span>
    </output>
  );
}

/**
 * Full-page loading state — centers the spinner vertically and horizontally.
 */
export function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-1 items-center justify-center py-24">
      <div className="flex flex-col items-center gap-3">
        <LoadingSpinner size="lg" label={label} />
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
