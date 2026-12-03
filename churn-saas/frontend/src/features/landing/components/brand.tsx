import Link from "next/link";

type BrandProps = {
  size?: "xl" | "lg";
};

export function Brand({ size = "xl" }: BrandProps) {
  return (
    <Link
      href="/"
      aria-label="ChurnSight, accueil"
      className="inline-flex items-center"
    >
      <span
        className={`font-bold tracking-tight ${
          size === "xl" ? "text-xl" : "text-lg"
        }`}
      >
        <span className="text-black">Churn</span>
        <span className="text-blue-800">Sight</span>
      </span>
    </Link>
  );
}
