import Link from "next/link";
import { BrandMark } from "./brand-mark";

type BrandProps = {
  size?: "xl" | "lg" | "splash";
  reveal?: boolean;
};

const sizeClasses = {
  xl: "text-xl",
  lg: "text-lg",
  splash: "text-4xl sm:text-5xl",
} as const;

const markClasses = {
  xl: "h-8 w-8",
  lg: "h-7 w-7",
  splash: "h-12 w-12 sm:h-14 sm:w-14",
} as const;

function Word({
  children,
  delay,
  reveal,
}: {
  children: string;
  delay: number;
  reveal: boolean;
}) {
  if (!reveal) {
    return <span>{children}</span>;
  }

  return (
    <span className="landing-word" aria-hidden="true">
      <span
        className="landing-word-inner"
        style={{ animationDelay: `${delay}ms` }}
      >
        {children}
      </span>
    </span>
  );
}

export function Brand({ size = "xl", reveal = false }: BrandProps) {
  return (
    <Link
      href="/"
      aria-label="ChurnSight, accueil"
      className="inline-flex items-center gap-2.5"
    >
      <BrandMark className={markClasses[size]} />
      <span className={`font-bold tracking-tight ${sizeClasses[size]}`}>
        <span className="text-black">
          <Word delay={0} reveal={reveal}>
            Churn
          </Word>
        </span>
        <span className="text-blue-800">
          <Word delay={100} reveal={reveal}>
            Sight
          </Word>
        </span>
      </span>
    </Link>
  );
}
