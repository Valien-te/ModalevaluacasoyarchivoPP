import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/base/Button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/base/Tooltip";

type EstadoCopia = "idle" | "copiando" | "copiado" | "error";

/** Botón de solo icono que copia un texto y confirma, o avisa si el navegador lo impide. */
export function BotonCopiar({ texto, etiqueta }: { texto: string; etiqueta: string }) {
  const [estado, setEstado] = useState<EstadoCopia>("idle");

  useEffect(() => {
    if (estado !== "copiado") return;
    const temporizador = setTimeout(() => setEstado("idle"), 2000);
    return () => clearTimeout(temporizador);
  }, [estado]);

  async function copiar() {
    if (estado === "copiando") return;
    setEstado("copiando");
    try {
      await navigator.clipboard.writeText(texto);
      setEstado("copiado");
    } catch {
      setEstado("error");
    }
  }

  return (
    <>
      <TooltipProvider delayDuration={300}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11 shrink-0 md:size-6"
              aria-label={etiqueta}
              disabled={!texto}
              loading={estado === "copiando"}
              loadingLabel={<span className="sr-only">Copiando</span>}
              onClick={() => void copiar()}
            >
              {estado === "copiado" ? (
                <Check aria-hidden="true" className="text-success-strong" />
              ) : (
                <Copy aria-hidden="true" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{estado === "copiado" ? "Copiado" : "Copiar"}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <span role="status" className="sr-only">
        {estado === "copiado" ? "Copiado al portapapeles." : ""}
      </span>
      {estado === "error" && (
        <span role="alert" className="type-meta text-destructive">
          No se pudo copiar. Vuelve a intentarlo.
        </span>
      )}
    </>
  );
}
