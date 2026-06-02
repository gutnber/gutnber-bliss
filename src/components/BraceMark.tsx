import markRaw from "@/assets/gutnber-mark.inline.svg?raw";
import wordmarkRaw from "@/assets/gutnber-wordmark.inline.svg?raw";

type Props = { className?: string; title?: string };

/**
 * Inline SVG renderer — paths use `currentColor` for letterforms and
 * `var(--background)` for letter counters, so holes blend with the page.
 */
function InlineSvg({ raw, className, title }: { raw: string; className?: string; title?: string }) {
  return (
    <span
      role="img"
      aria-label={title}
      className={className}
      style={{ display: "inline-block", lineHeight: 0, color: "currentColor" }}
      dangerouslySetInnerHTML={{
        __html: raw.replace(/<svg([^>]*)>/, (_m, attrs: string) => {
          const w = /\bwidth="([\d.]+)"/.exec(attrs)?.[1];
          const h = /\bheight="([\d.]+)"/.exec(attrs)?.[1];
          const hasVB = /\bviewBox=/.test(attrs);
          const cleaned = attrs
            .replace(/\s*width="[^"]*"/, "")
            .replace(/\s*height="[^"]*"/, "");
          const vb = hasVB ? "" : ` viewBox="0 0 ${w ?? 100} ${h ?? 100}"`;
          return `<svg${cleaned}${vb} preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block">`;
        }),
      }}
    />
  );
}

export function BraceMark({ className, title = "Gutnber" }: Props) {
  return <InlineSvg raw={markRaw} className={className} title={title} />;
}

export function BraceWordmark({ className, title = "Gutnber" }: Props) {
  return <InlineSvg raw={wordmarkRaw} className={className} title={title} />;
}
