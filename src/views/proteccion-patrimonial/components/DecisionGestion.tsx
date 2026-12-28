import { Archive, CalendarPlus, type LucideIcon } from "lucide-react";

import { Label } from "@/components/base/Label";
import { RadioGroup, RadioGroupItem } from "@/components/base/RadioGroup";
import { cn } from "@/lib/utils/cn";

import type { DecisionPP } from "../pp.types";
import { fechaCorta } from "../pp-format";
import { AyudaDetalle } from "./AyudaDetalle";

interface DecisionGestionProps {
  gestionId: string;
  tipoEscritura: string;
  decision?: DecisionPP;
  soloArchivo: boolean;
  nuevaFecha: string;
  onDecision: (decision: DecisionPP) => void;
}

/** Extender plazo o archivar una gestión, sin preselección, con su consecuencia debajo. */
export function DecisionGestion({
  gestionId,
  tipoEscritura,
  decision,
  soloArchivo,
  nuevaFecha,
  onDecision,
}: DecisionGestionProps) {
  return (
    <div className="px-4 pb-4">
      <RadioGroup
        aria-label={`Decisión sobre ${tipoEscritura}`}
        value={decision ?? ""}
        onValueChange={(value) => onDecision(value as DecisionPP)}
        className="flex flex-col gap-0 divide-y divide-border overflow-hidden rounded-lg border border-border sm:flex-row sm:divide-x sm:divide-y-0"
      >
        {!soloArchivo && (
          <OpcionDecision
            id={`${gestionId}-extender`}
            value="extender"
            seleccionada={decision === "extender"}
            icon={CalendarPlus}
            titulo="Extender plazo"
          />
        )}
        <OpcionDecision
          id={`${gestionId}-archivar`}
          value="archivar"
          seleccionada={decision === "archivar"}
          icon={Archive}
          titulo="Archivar gestión"
        />
      </RadioGroup>
      <div aria-live="polite">
        {decision === "extender" && !soloArchivo && (
          <p className="mt-2 flex items-center justify-center gap-1 type-supporting text-primary">
            <span>
              Nuevo vencimiento: <strong className="font-medium">{fechaCorta(nuevaFecha)}</strong>
            </span>
            <AyudaDetalle
              etiqueta="Cómo se calcula"
              detalle="10 días hábiles desde la ejecución. Calendario referencial de lunes a viernes."
            />
          </p>
        )}
        {decision === "archivar" && (
          <p className="mt-2 text-center type-supporting text-destructive">
            Se archivará solo esta gestión y se cancelarán sus tareas y plazos pendientes.
          </p>
        )}
      </div>
    </div>
  );
}

function OpcionDecision({
  id,
  value,
  seleccionada,
  icon: Icon,
  titulo,
}: {
  id: string;
  value: DecisionPP;
  seleccionada: boolean;
  icon: LucideIcon;
  titulo: string;
}) {
  const archivar = value === "archivar";
  return (
    <Label
      htmlFor={id}
      className={cn(
        "flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 px-4 transition-colors motion-reduce:transition-none",
        seleccionada
          ? archivar
            ? "bg-destructive/10 text-destructive"
            : "bg-primary/10 text-primary"
          : "bg-background text-foreground hover:bg-surface-subtle",
      )}
    >
      <RadioGroupItem
        id={id}
        value={value}
        className={cn(archivar && "border-destructive text-destructive")}
      />
      <Icon className="size-4 shrink-0" aria-hidden />
      <span className="type-action-label">{titulo}</span>
    </Label>
  );
}
