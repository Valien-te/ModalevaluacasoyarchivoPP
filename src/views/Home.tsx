import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/base/Badge";
import { Button } from "@/components/base/Button";
import { Spinner } from "@/components/base/Spinner";

import { ResolucionCasoModal } from "./proteccion-patrimonial/components/ResolucionCasoModal";
import type { VariantePP } from "./proteccion-patrimonial/pp.types";
import { resetDemoPp } from "./proteccion-patrimonial/pp-service";

export function Home() {
  const [variant, setVariant] = useState<VariantePP>("evaluar");
  const [open, setOpen] = useState(true);
  const [session, setSession] = useState(0);
  const queryClient = useQueryClient();
  const reset = useMutation({
    mutationFn: resetDemoPp,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["casoPP"] });
      setSession((value) => value + 1);
    },
  });

  function abrir(next: VariantePP) {
    setVariant(next);
    setOpen(true);
  }

  return (
    <main className="min-h-screen bg-surface-container text-foreground">
      <header className="border-b border-border bg-background px-4 py-4 md:px-8">
        <p className="type-item-title">
          Lexy{" "}
          <span className="ml-2 type-supporting font-normal text-muted-foreground">
            Operaciones
          </span>
        </p>
      </header>
      <section className="mx-auto max-w-300 px-4 py-8 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="type-subsection-title">Protección patrimonial</h1>
            <p className="mt-2 type-supporting text-muted-foreground">
              Resolución de gestiones con plazo de antecedentes vencido.
            </p>
          </div>
          <Badge variant="outline">Prototipo funcional</Badge>
        </div>
        <div className="mt-6 rounded-lg bg-background p-4 md:p-6">
          <h2 className="type-section-title">Tareas de Capi</h2>
          <p className="mt-1 type-supporting text-muted-foreground">
            Recorre ambos escenarios con datos de ejemplo. Los cambios se conservan en este
            navegador.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button onClick={() => abrir("evaluar")}>Evaluar caso</Button>
            <Button variant="outline" onClick={() => abrir("archivar")}>
              Archivar caso o gestión
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              disabled={reset.isPending}
              onClick={() => reset.mutate()}
            >
              {reset.isPending ? <Spinner size="sm" /> : <RotateCcw aria-hidden />}Restablecer
              ejemplos
            </Button>
            <p className="type-meta text-muted-foreground">
              Reinicia las decisiones de ambos casos de demostración.
            </p>
          </div>
          {reset.isSuccess && (
            <p role="status" className="mt-2 type-meta text-success-strong">
              Ejemplos restablecidos.
            </p>
          )}
          {reset.isError && (
            <p role="alert" className="mt-2 type-meta text-destructive">
              No se pudieron restablecer los ejemplos. Vuelve a intentarlo.
            </p>
          )}
        </div>
      </section>
      <ResolucionCasoModal
        key={`${variant}-${session}`}
        variant={variant}
        open={open}
        onOpenChange={setOpen}
      />
    </main>
  );
}
