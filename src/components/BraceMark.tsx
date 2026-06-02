import markAsset from "@/assets/gutnber-mark.svg.asset.json";
import wordmarkAsset from "@/assets/gutnber-wordmark.svg.asset.json";

type Props = { className?: string; title?: string };

/** Gutnber monogram mark (square logo). */
export function BraceMark({ className, title = "Gutnber" }: Props) {
  return <img src={markAsset.url} alt={title} className={className} />;
}

/** Gutnber wordmark (full logo with text). */
export function BraceWordmark({ className, title = "Gutnber" }: Props) {
  return <img src={wordmarkAsset.url} alt={title} className={className} />;
}
