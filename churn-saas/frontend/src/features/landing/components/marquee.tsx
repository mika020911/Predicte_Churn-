const marqueeItems = [
  "Import CSV",
  "Scores de risque",
  "Explications SHAP",
  "Actions de rétention",
  "Équipes et rôles",
  "Clé API",
  "Seuils de risque personnalisés",
];

export function Marquee() {
  return (
    <div
      className="landing-marquee overflow-hidden py-6"
      aria-label="Fonctionnalités ChurnSight"
    >
      <div className="flex w-max">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="landing-marquee-copy flex shrink-0 items-center gap-3 pr-3"
            aria-hidden={copy === 1}
          >
            {marqueeItems.map((item) => (
              <span
                key={`${copy}-${item}`}
                className="whitespace-nowrap rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-900"
              >
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
