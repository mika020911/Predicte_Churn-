import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { cn } from "./cn";

export const fieldClasses =
  "block w-full rounded-xl border border-line-strong bg-white px-4 text-[0.9375rem] text-ink placeholder:text-ink-soft/70 shadow-[0_1px_0_rgb(var(--ink)/0.02)] transition-[border-color,box-shadow] duration-150 hover:border-ink/30 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-600/15 disabled:cursor-not-allowed disabled:bg-cream aria-[invalid=true]:border-red-500 aria-[invalid=true]:focus:ring-red-500/15";

export function Label({
  htmlFor,
  children,
  className,
}: {
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label htmlFor={htmlFor} className={cn("mb-2 block text-sm font-semibold text-ink", className)}>
      {children}
    </label>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(fieldClasses, "h-12", className)} {...props} />;
  },
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, ...props }, ref) {
    return <select ref={ref} className={cn(fieldClasses, "h-12 pr-10", className)} {...props} />;
  },
);
