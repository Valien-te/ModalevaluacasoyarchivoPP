import { ChevronRight } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

import { cn } from "@/lib/utils/cn";

/** Desplegable discreto, cerrado por defecto, para información secundaria de consulta. */
export function Desplegable({ titulo, children }: { titulo: string; children: ReactNode }) {
  const id = useId();
  const [abierto, setAbierto] = useState(false);

  return (
    <div>
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto((previo) => !previo)}
        className="flex min-h-11 cursor-pointer items-center gap-1 rounded-md type-meta font-medium text-muted-foreground outline-none aria-[expanded=false]:hover:text-primary focus-visible:ring-2 focus-visible:ring-ring md:min-h-7"
      >
        <ChevronRight
          aria-hidden
          className={cn(
            "size-3.5 transition-transform motion-reduce:transition-none",
            abierto && "rotate-90",
          )}
        />
        {titulo}
      </button>
      <div id={id} hidden={!abierto} className="pb-1">
        {children}
      </div>
    </div>
  );
}
