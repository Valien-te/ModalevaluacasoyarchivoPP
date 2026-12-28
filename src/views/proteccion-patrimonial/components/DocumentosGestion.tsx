import { Clock, FolderCheck, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils/cn";

import type { DocumentoPP, GestionPP } from "../pp.types";
import { fechaCorta } from "../pp-format";
import { textoRechazo } from "../pp-rechazo";
import { AyudaDetalle } from "./AyudaDetalle";
import { ItemConPunto } from "./ItemConPunto";

const NOMBRES_CORTOS: Record<string, string> = {
  "Certificado de dominio vigente": "Dominio vigente",
  "Certificado de hipotecas y gravámenes": "Hipotecas y gravámenes",
  "Copia de la inscripción conservatoria": "Inscripción conservatoria",
};

function nombreCorto(nombre: string) {
  return NOMBRES_CORTOS[nombre] ?? nombre;
}

function CondicionDocumento({ documento }: { documento: DocumentoPP }) {
  const rechazado = documento.condicion === "rechazado";
  const etiqueta = rechazado ? "Rechazado" : "Adicional";
  const detalle = [
    rechazado
      ? documento.motivoRechazo && textoRechazo(documento.motivoRechazo)
      : "Pedido por el ejecutivo legal",
    documento.solicitadoEn && fechaCorta(documento.solicitadoEn),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <span className="flex shrink-0 items-center gap-1">
      <span
        className={cn(
          "type-meta font-medium",
          rechazado ? "text-red-600" : "text-foreground-secondary",
        )}
      >
        {etiqueta}
      </span>
      <AyudaDetalle etiqueta={etiqueta} detalle={detalle} />
    </span>
  );
}

/** Antecedentes de una gestión: lo que falta del cliente y lo ya recibido. */
export function DocumentosGestion({
  gestion,
  documentos,
}: {
  gestion: GestionPP;
  documentos: DocumentoPP[];
}) {
  const conformes = documentos.filter((documento) => documento.estado === "conforme");
  const revision = documentos.filter((documento) => documento.estado === "revision");
  // Primero lo rechazado, después lo adicional y al final lo que aún no se entrega.
  const prioridad = { rechazado: 0, adicional: 1 };
  const pendientes = documentos
    .filter((documento) => documento.estado === "pendiente")
    .sort(
      (a, b) =>
        (a.condicion ? prioridad[a.condicion] : 2) - (b.condicion ? prioridad[b.condicion] : 2),
    );
  // La ficha web enviada cuenta como un antecedente recibido más.
  const recibidos = conformes.length + revision.length + (gestion.fichaEnviada ? 1 : 0);

  return (
    <div className="grid md:grid-cols-2">
      <div className="pb-4 md:pr-6 md:pb-0">
        <DocumentosLista
          titulo="Pendientes del cliente"
          documentos={pendientes}
          vacio="Sin entregas pendientes"
          fichaPendiente={!gestion.fichaEnviada}
          icon={Clock}
          tone="text-red-500"
        />
      </div>
      <div className="flex items-start gap-2 border-t border-border pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
        <FolderCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="type-action-label">Antecedentes recibidos · {recibidos}</p>
          {recibidos ? (
            <ul className="space-y-1 type-supporting text-muted-foreground">
              {gestion.fichaEnviada && (
                <li className="flex min-h-6 items-center justify-between gap-3">
                  <ItemConPunto>Ficha web</ItemConPunto>
                  <span
                    className={cn(
                      "type-meta font-medium",
                      gestion.estadoFicha === "Aprobada" ? "text-success-strong" : "text-primary",
                    )}
                  >
                    {gestion.estadoFicha === "Aprobada" ? "Aprobada" : "Por revisar"}
                  </span>
                </li>
              )}
              {[...revision, ...conformes].map((documento) => (
                <li key={documento.id} className="flex min-h-6 items-center justify-between gap-3">
                  <ItemConPunto>{nombreCorto(documento.nombre)}</ItemConPunto>
                  {documento.estado === "conforme" ? (
                    <span className="type-meta font-medium text-success-strong">Aprobado</span>
                  ) : (
                    <span className="type-meta font-medium text-primary">Por revisar</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="type-supporting text-muted-foreground">Aún no se reciben documentos</p>
          )}
        </div>
      </div>
    </div>
  );
}

function DocumentosLista({
  titulo,
  documentos,
  vacio,
  icon: Icon,
  tone,
  fichaPendiente = false,
}: {
  titulo: string;
  documentos: DocumentoPP[];
  vacio: string;
  icon: LucideIcon;
  tone: string;
  fichaPendiente?: boolean;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className={cn("mt-0.5 size-4 shrink-0", tone)} aria-hidden />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="type-action-label">
          {titulo} · {documentos.length + (fichaPendiente ? 1 : 0)}
        </p>
        {documentos.length || fichaPendiente ? (
          <ul className="space-y-1 type-supporting text-muted-foreground">
            {fichaPendiente && (
              <li className="flex min-h-6 items-center">
                <ItemConPunto>Ficha web</ItemConPunto>
              </li>
            )}
            {documentos.map((documento) => (
              <li key={documento.id} className="flex min-h-6 items-center justify-between gap-3">
                <ItemConPunto>{nombreCorto(documento.nombre)}</ItemConPunto>
                {documento.condicion && <CondicionDocumento documento={documento} />}
              </li>
            ))}
          </ul>
        ) : (
          <p className="type-supporting text-muted-foreground">{vacio}</p>
        )}
      </div>
    </div>
  );
}
