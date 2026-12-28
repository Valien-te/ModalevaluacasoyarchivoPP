import { ExternalLink, NotebookPen } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/base/Avatar";
import { Badge } from "@/components/base/Badge";
import { Button } from "@/components/base/Button";
import { Card, CardContent } from "@/components/base/Card";
import { Separator } from "@/components/base/Separator";

import type { CasoPP } from "../pp.types";
import { inicialesPersona } from "../pp-format";
import { CorreoCliente } from "./CorreoCliente";
import { ResponsableCaso } from "./ResponsableCaso";

type CampoResponsable = "abogadoTramitador" | "ejecutivoLegal" | "abogadoRedactor";
const RESPONSABLES: ReadonlyArray<{ campo: CampoResponsable; cargo: string }> = [
  { campo: "abogadoTramitador", cargo: "Abogado tramitador" },
  { campo: "ejecutivoLegal", cargo: "Ejecutivo legal" },
  { campo: "abogadoRedactor", cargo: "Abogado redactor" },
];

interface ContextoCasoProps {
  caso: CasoPP;
}

export function ContextoCaso({ caso }: ContextoCasoProps) {
  return (
    <section aria-labelledby="cliente-heading">
      <Card size="sm" elevation="raised">
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Avatar aria-hidden="true" className="size-14">
              <AvatarFallback className="bg-primary/10 type-subsection-title text-primary">
                {inicialesPersona(caso.nombreCliente, true)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h3 id="cliente-heading" className="break-words type-item-title">
                  {caso.nombreCliente}
                </h3>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {caso.servicioOrigen === "litigios" ? "Litigios" : "Liquidación"}
                </Badge>
              </div>
              <CorreoCliente key={caso.emailCliente} correo={caso.emailCliente} />
            </div>
            {caso.urlDrive && (
              <Button asChild variant="outline" size="sm" className="min-h-11 md:min-h-0">
                <a href={caso.urlDrive} target="_blank" rel="noreferrer">
                  Ir a Drive
                  <ExternalLink aria-hidden="true" />
                  <span className="sr-only"> (se abre en una pestaña nueva)</span>
                </a>
              </Button>
            )}
          </div>
          <Separator />
          <div className="grid gap-4 md:grid-cols-[minmax(0,0.9fr)_auto_minmax(0,1.1fr)]">
            <div className="min-w-0">
              <ul className="space-y-3" aria-label="Responsables del caso">
                {RESPONSABLES.map(({ campo, cargo }) => (
                  <ResponsableCaso key={campo} cargo={cargo} nombre={caso[campo]} />
                ))}
              </ul>
            </div>
            <Separator orientation="vertical" className="hidden h-auto self-stretch md:block" />
            <section aria-labelledby="notas-caso-heading" className="min-w-0">
              <h4 id="notas-caso-heading" className="flex items-center gap-2 type-action-label">
                <NotebookPen aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                Notas del caso
              </h4>
              <p className="mt-3 whitespace-pre-line break-words font-mono type-supporting text-foreground-secondary">
                {caso.notasCaso.trim() || "No hay notas registradas para este caso."}
              </p>
            </section>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
