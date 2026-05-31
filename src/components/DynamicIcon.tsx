import { lazy, Suspense, type ComponentType } from "react";
import dynamicIconImports from "lucide-react/dynamicIconImports";
import { HelpCircle, type LucideProps } from "lucide-react";

interface Props extends Omit<LucideProps, "ref" | "name"> {
  name?: string | null;
}

export function DynamicIcon({ name, ...props }: Props) {
  const key = (name ?? "").trim().toLowerCase();
  if (!key || !(key in dynamicIconImports)) {
    return <HelpCircle {...props} />;
  }
  const LucideIcon = lazy(
    dynamicIconImports[key as keyof typeof dynamicIconImports],
  ) as unknown as ComponentType<LucideProps>;
  return (
    <Suspense fallback={<span className="inline-block" style={{ width: props.size ?? 24, height: props.size ?? 24 }} />}>
      <LucideIcon {...props} />
    </Suspense>
  );
}
