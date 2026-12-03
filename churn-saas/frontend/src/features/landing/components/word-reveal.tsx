type WordRevealProps = {
  text: string;
  className?: string;
  startIndex?: number;
  baseDelay?: number;
};

export function WordReveal({
  text,
  className = "",
  startIndex = 0,
  baseDelay = 100,
}: WordRevealProps) {
  const words = text.split(" ");

  return (
    <span className={className} aria-label={text}>
      {words.map((word, index) => (
        <span key={`${word}-${startIndex + index}`}>
          <span className="landing-word" aria-hidden="true">
            <span
              className="landing-word-inner"
              style={{
                animationDelay: `${baseDelay + (startIndex + index) * 50}ms`,
              }}
            >
              {word}
            </span>
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
