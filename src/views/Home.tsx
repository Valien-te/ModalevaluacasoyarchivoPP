import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Archive, ClipboardCheck, type LucideIcon, RotateCcw } from "lucide-react";
import { type ReactNode, useState } from "react";

import { Badge } from "@/components/base/Badge";
import { Button } from "@/components/base/Button";
import { Card, CardContent } from "@/components/base/Card";
import { Spinner } from "@/components/base/Spinner";

import { ResolucionCasoModal } from "./proteccion-patrimonial/components/ResolucionCasoModal";
import type { CapiPP, VariantePP } from "./proteccion-patrimonial/pp.types";
import { resetDemoPp } from "./proteccion-patrimonial/pp-service";

/** Página de demostración para abrir las modales; no se monta en el producto. */
export function Home() {
  const [variant, setVariant] = useState<VariantePP>("evaluar");
  const [capi, setCapi] = useState<CapiPP>("Capi CX");
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);
  const queryClient = useQueryClient();
  const reset = useMutation({
    mutationFn: resetDemoPp,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["casoPP"] });
      setSession((value) => value + 1);
    },
  });

  function abrir(next: VariantePP, destinatario: CapiPP) {
    setVariant(next);
    setCapi(destinatario);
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
              Modales para las tareas de gestiones con plazo de antecedentes vencido.
            </p>
          </div>
          <Badge variant="outline">Prototipo funcional</Badge>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <TareaDemo
            titulo="Evaluar caso"
            descripcion="Extender el plazo o archivar cada gestión, o archivar el caso completo."
            destinatarios="Capi CX o Capi Ops"
            icon={ClipboardCheck}
          >
            <Button onClick={() => abrir("evaluar", "Capi CX")}>Ver como Capi CX</Button>
            <Button variant="outline" onClick={() => abrir("evaluar", "Capi Ops")}>
              Ver como Capi Ops
            </Button>
          </TareaDemo>
          <TareaDemo
            titulo="Archivar caso o gestión"
            descripcion="Sin más extensiones: archivar cada gestión o el caso completo."
            destinatarios="Capi Ops"
            icon={Archive}
          >
            <Button onClick={() => abrir("archivar", "Capi Ops")}>Ver modal</Button>
          </TareaDemo>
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
            Reinicia las decisiones de ambos casos de demostración. Los cambios se conservan en este
            navegador.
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
      </section>
      <ResolucionCasoModal
        key={`${variant}-${session}`}
        variant={variant}
        capi={capi}
        open={open}
        onOpenChange={setOpen}
      />
    </main>
  );
}

function TareaDemo({
  titulo,
  descripcion,
  destinatarios,
  icon: Icon,
  children,
}: {
  titulo: string;
  descripcion: string;
  destinatarios: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <Card elevation="raised">
      <CardContent className="flex h-full flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-5" aria-hidden />
          </span>
          <h2 className="min-w-0 type-section-title">Modal para tarea: {titulo}</h2>
        </div>
        <p className="type-supporting text-muted-foreground">{descripcion}</p>
        <p className="type-meta">
          <span className="text-muted-foreground">La recibe: </span>
          <span className="font-medium">{destinatarios}</span>
        </p>
        <div className="mt-auto flex flex-wrap gap-3">{children}</div>
      </CardContent>
    </Card>
  );
}
