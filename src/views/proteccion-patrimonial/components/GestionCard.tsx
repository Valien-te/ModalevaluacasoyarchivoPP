import { Archive, Armchair, CarFront, FileText, House, ScrollText } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/base/Accordion";
import { Card, CardContent } from "@/components/base/Card";
import { cn } from "@/lib/utils/cn";

import type { ContactoPP, DecisionPP, DocumentoPP, GestionPP } from "../pp.types";
import { colorEtapa } from "../pp-etapa";
import { DecisionGestion } from "./DecisionGestion";
import { DocumentosGestion } from "./DocumentosGestion";
import { FasesPlazo } from "./FasesPlazo";
import { OtrosAntecedentes } from "./OtrosAntecedentes";

interface GestionCardProps {
  gestion: GestionPP;
  documentos: DocumentoPP[];
  contactos: ContactoPP[];
  decision?: DecisionPP;
  archivoCompleto: boolean;
  soloArchivo: boolean;
  nuevaFecha: string;
  onDecision: (decision: DecisionPP) => void;
}

function IconoGestion({ tipo }: { tipo: string }) {
  const nombre = tipo.toLocaleLowerCase("es-CL");
  if (nombre.includes("vehículo") || nombre.includes("vehiculo"))
    return <CarFront className="size-5" aria-hidden />;
  if (nombre.includes("bienes muebles")) return <Armchair className="size-5" aria-hidden />;
  if (nombre.includes("hereditari")) return <ScrollText className="size-5" aria-hidden />;
  if (nombre.includes("inmueble") || nombre.includes("inmobiliari"))
    return <House className="size-5" aria-hidden />;
  return <FileText className="size-5" aria-hidden />;
}

export function GestionCard({
  gestion,
  documentos,
  contactos,
  decision,
  archivoCompleto,
  soloArchivo,
  nuevaFecha,
  onDecision,
}: GestionCardProps) {
  const afectada = archivoCompleto && gestion.activa;
  const requiereDecision = gestion.requiereDecision && gestion.activa;
  // Con la card plegada, el encabezado sigue diciendo qué falta o qué se eligió.
  const resumen = !gestion.activa
    ? "Archivada"
    : afectada
      ? "Se archivará"
      : !requiereDecision
        ? "Sin cambios"
        : decision === "extender"
          ? "Extender plazo"
          : decision === "archivar"
            ? "Archivar gestión"
            : "Sin decidir";

  const encabezado = (
    <span className="flex min-w-0 flex-1 items-center gap-3 text-left">
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-lg",
          requiereDecision
            ? "bg-primary/10 text-primary"
            : "bg-surface-container text-muted-foreground",
        )}
      >
        <IconoGestion tipo={gestion.tipoEscritura} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block type-item-title break-words">{gestion.tipoEscritura}</span>
        <span className="block type-meta font-normal text-muted-foreground">
          <span className={cn("font-medium", colorEtapa(gestion.etapa))}>
            <span className="sr-only">Etapa: </span>
            {gestion.etapa}
          </span>
          {" · "}
          {gestion.bien}
        </span>
      </span>
      <span className="type-meta font-medium text-muted-foreground">{resumen}</span>
    </span>
  );

  return (
    <Card size="sm" elevation="raised" className={cn("py-0", afectada && "ring-destructive/30")}>
      <CardContent className="px-0">
        <Accordion type="single" collapsible defaultValue={requiereDecision ? gestion.id : ""}>
          <AccordionItem value={gestion.id} className="border-0">
            <AccordionTrigger className="gap-3 p-4 hover:no-underline">
              {encabezado}
            </AccordionTrigger>
            <AccordionContent className="pt-1 pb-0 text-foreground">
              <div className="space-y-5 px-4 pb-4">
                {requiereDecision && (
                  <FasesPlazo
                    extensionNumero={gestion.extensionNumero}
                    fechaVencimiento={gestion.fechaVencimiento}
                  />
                )}
                <DocumentosGestion gestion={gestion} documentos={documentos} />
                <OtrosAntecedentes gestion={gestion} contactos={contactos} />
              </div>
              {requiereDecision && !archivoCompleto ? (
                <DecisionGestion
                  gestionId={gestion.id}
                  tipoEscritura={gestion.tipoEscritura}
                  decision={decision}
                  soloArchivo={soloArchivo}
                  nuevaFecha={nuevaFecha}
                  onDecision={onDecision}
                />
              ) : afectada ? (
                <p className="flex items-start gap-2 bg-destructive/10 px-4 py-3 type-meta text-destructive">
                  <Archive className="mt-0.5 size-4 shrink-0" aria-hidden />
                  Se archivará esta gestión y se cancelarán sus tareas y plazos pendientes.
                </p>
              ) : null}
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
