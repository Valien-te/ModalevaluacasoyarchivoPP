import { statusDotVariants } from "@/components/base/StatusDot";
import { cn } from "@/lib/utils/cn";

/** Nombre de un elemento de lista, precedido por un punto gris pequeño. */
export function ItemConPunto({ children }: { children: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span className={cn(statusDotVariants({ tone: "gray" }), "size-[3px]")} aria-hidden />
      <span className="min-w-0 break-words">{children}</span>
    </span>
  );
}
