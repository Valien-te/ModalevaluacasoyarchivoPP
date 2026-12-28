import { Info } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/base/Tooltip";

/** Botón ⓘ con un dato secundario en tooltip. */
export function AyudaDetalle({ etiqueta, detalle }: { etiqueta: string; detalle: string }) {
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="flex size-6 items-center justify-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`${etiqueta}: ${detalle}`}
          >
            <Info className="size-3.5" aria-hidden />
          </button>
        </TooltipTrigger>
        <TooltipContent>{detalle}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
