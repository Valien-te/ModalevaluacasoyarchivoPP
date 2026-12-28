import { Archive, CalendarPlus, CircleCheck } from "lucide-react";

import { Badge } from "@/components/base/Badge";
import { Button } from "@/components/base/Button";
import { Spinner } from "@/components/base/Spinner";

import type { AlcancePP, CasoPP, DecisionPP, GestionPP } from "../pp.types";
import { fechaCorta } from "../pp-format";
import { FilaGestion, GrupoGestiones } from "./GrupoGestiones";

interface ConfirmacionDecisionesProps {
  caso: CasoPP;
  alcance: AlcancePP;
  afectadas: GestionPP[];
  avanzadas: GestionPP[];
  /** Gestiones activas que esta ejecución no modifica. */
  continuan: GestionPP[];
  decisiones: Record<string, DecisionPP>;
  nuevaFecha: string;
  archivar: number;
  error: Error | null;
  procesando: boolean;
  actualizando: boolean;
  onActualizar: () => Promise<void>;
}

export function ConfirmacionDecisiones({
  caso,
  alcance,
  afectadas,
  avanzadas,
  continuan,
  decisiones,
  nuevaFecha,
  archivar,
  error,
  procesando,
  actualizando,
  onActualizar,
}: ConfirmacionDecisionesProps) {
  const aArchivar = afectadas.filter(
    (gestion) => alcance === "caso" || decisiones[gestion.id] === "archivar",
  );
  const aExtender = afectadas.filter((gestion) => !aArchivar.includes(gestion));

  return (
    <section className="space-y-4">
      <div>
        <h3 className="type-subsection-title">
          {alcance === "caso"
            ? "Se archivará el caso completo"
            : afectadas.length === 1
              ? "1 gestión con una decisión"
              : `${afectadas.length} gestiones con una decisión`}
        </h3>
        <p className="mt-1 type-supporting text-muted-foreground">
          {caso.nombreCliente} · Defensoría {caso.idDefensoria}
        </p>
      </div>
      {aExtender.length > 0 && (
        <GrupoGestiones
          titulo="Se extienden"
          cantidad={aExtender.length}
          icon={CalendarPlus}
          tono="text-primary"
          detalle={`Nuevo vencimiento: ${fechaCorta(nuevaFecha)}`}
        >
          {aExtender.map((gestion) => (
            <FilaGestion key={gestion.id} nombre={gestion.tipoEscritura} bien={gestion.bien} />
          ))}
        </GrupoGestiones>
      )}
      {aArchivar.length > 0 && (
        <GrupoGestiones
          titulo="Se archivan"
          cantidad={aArchivar.length}
          icon={Archive}
          tono="text-destructive"
        >
          {aArchivar.map((gestion) => (
            <FilaGestion key={gestion.id} nombre={gestion.tipoEscritura} bien={gestion.bien}>
              {alcance === "caso" && avanzadas.some((item) => item.id === gestion.id) && (
                <Badge variant="secondary" className="bg-warning/10 text-warning-strong">
                  Ya avanzó de etapa
                </Badge>
              )}
            </FilaGestion>
          ))}
        </GrupoGestiones>
      )}
      {continuan.length > 0 && (
        <GrupoGestiones
          titulo="Continúan su flujo"
          cantidad={continuan.length}
          icon={CircleCheck}
          tono="text-success-strong"
          detalle="Sin cambios"
        >
          {continuan.map((gestion) => (
            <FilaGestion key={gestion.id} nombre={gestion.tipoEscritura} bien={gestion.bien}>
              <p className="text-muted-foreground">{gestion.etapa}</p>
            </FilaGestion>
          ))}
        </GrupoGestiones>
      )}
      <div className="space-y-1 type-supporting text-muted-foreground">
        {archivar > 0 && (
          <p>
            Al archivar se cancelan las tareas y los plazos pendientes. No es una baja comercial del
            cliente.
          </p>
        )}
        <p>
          Al confirmar se inician las comunicaciones. La tarea se completa solo si todo se procesa
          correctamente.
        </p>
      </div>
      {Boolean(error) && (
        <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-4">
          <h3 className="type-item-title text-destructive">No se ejecutaron las decisiones</h3>
          <p className="mt-1 type-supporting">
            {error instanceof Error ? error.message : "Revisa el caso y vuelve a intentar."}
          </p>
          <p className="mt-2 type-meta">
            La tarea sigue pendiente. Si el caso cambió, carga su estado actual para volver a
            decidir.
          </p>
          <Button
            variant="outline"
            className="mt-3"
            disabled={actualizando}
            onClick={() => void onActualizar()}
          >
            {actualizando ? "Cargando…" : "Actualizar caso"}
          </Button>
        </div>
      )}
      {procesando && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg bg-info/10 p-4 type-supporting"
        >
          <Spinner size="sm" />
          Procesando decisiones y preparando las comunicaciones…
        </div>
      )}
    </section>
  );
}
