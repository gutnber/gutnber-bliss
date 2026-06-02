type Props = { className?: string; title?: string };

/**
 * Gutnber monogram: { g } inside curly braces.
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
      {/* g glyph: bowl + descender with tail */}
      <path d="M38 26 C38 22 34 20 31 20 C27 20 24 23 24 28 C24 33 27 36 31 36 C34 36 38 34 38 30 L38 42 C38 47 35 50 31 50 C28 50 26 48 25 46" />
    </svg>
  );
}
