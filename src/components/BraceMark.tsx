type Props = { className?: string; title?: string };

/**
 * Gutnber monogram: { h } inside curly braces.
 * Pure SVG, currentColor — inherits text color.
 */
export function BraceMark({ className, title = "Gutnber" }: Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={title}
      role="img"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <title>{title}</title>
      {/* Left brace */}
      <path d="M22 8 C14 8 14 18 14 24 C14 30 8 32 8 32 C8 32 14 34 14 40 C14 46 14 56 22 56" />
      {/* Right brace */}
      <path d="M42 8 C50 8 50 18 50 24 C50 30 56 32 56 32 C56 32 50 34 50 40 C50 46 50 56 42 56" />
      {/* h glyph */}
      <path d="M26 18 L26 46 M26 32 L34 32 C36 32 38 34 38 36 L38 46" />
    </svg>
  );
}
