import { cn } from "./cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block animate-pulse rounded-lg bg-cream-deep motion-reduce:animate-none",
        className,
      )}
    />
  );
}
