type BrandMarkProps = {
  className?: string;
};

/**
 * Pictogramme ChurnSight : un œil (« Sight ») dont la pupille porte une
 * courbe descendante (« Churn »). Dessiné en SVG pour rester net à toutes
 * les tailles, sans dépendre d'une image.
 */
export function BrandMark({ className = "h-10 w-10" }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      <rect width="40" height="40" rx="11" className="fill-brand-800" />
      <path
        d="M7 20c3.4-5.6 8-8.4 13-8.4s9.6 2.8 13 8.4c-3.4 5.6-8 8.4-13 8.4S10.4 25.6 7 20Z"
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="20" r="5.2" fill="#fff" />
      <path
        d="M16.6 18.2l2.3 2.6 1.9-1.6 2.6 3"
        fill="none"
        className="stroke-brand-800"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
