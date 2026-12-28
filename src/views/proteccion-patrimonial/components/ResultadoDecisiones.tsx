import { Archive, CircleCheck, type LucideIcon } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/base/Accordion";
import { cn } from "@/lib/utils/cn";

import type { CasoPP, GestionPP } from "../pp.types";
import { fechaCorta } from "../pp-format";

export function ResultadoDecisiones({ caso, gestiones }: { caso: CasoPP; gestiones: GestionPP[] }) {
  const archivadas = gestiones.filter((gestion) => !gestion.activa);
  const activas = gestiones.filter((gestion) => gestion.activa);

  return (
    <section className="space-y-6 pt-4">
      <div role="status" className="flex flex-col items-center gap-2 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-success/10">
          <CircleCheck aria-hidden className="size-7 text-success-strong" />
        </span>
        <h3 className="type-subsection-title">Tarea completada</h3>
        <p className="type-supporting text-muted-foreground">
          Las decisiones quedaron registradas y se notificarán a {caso.nombreCliente}.
        </p>
      </div>
      <Accordion type="multiple" className="rounded-lg border border-border-subtle px-4">
        <GrupoResultado
          titulo="Archivadas"
          gestiones={archivadas}
          icon={Archive}
          tono="text-destructive"
        />
        <GrupoResultado
          titulo="Siguen activas"
          gestiones={activas}
          icon={CircleCheck}
          tono="text-success-strong"
        />
      </Accordion>
    </section>
  );
}

function GrupoResultado({
  titulo,
  gestiones,
  icon: Icon,
  tono,
}: {
  titulo: string;
  gestiones: GestionPP[];
  icon: LucideIcon;
  tono: string;
}) {
  if (!gestiones.length) return null;
  return (
    <AccordionItem value={titulo} className="border-border-subtle last:border-0">
      <AccordionTrigger className="gap-2 py-3 hover:no-underline">
        <span className="flex flex-1 items-center gap-2">
          <Icon className={cn("size-4 shrink-0", tono)} aria-hidden />
          {titulo} · {gestiones.length}
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-3">
        <ul className="space-y-2 pl-6">
          {gestiones.map((gestion) => (
            <li key={gestion.id}>
              <p className="type-supporting text-foreground">{gestion.tipoEscritura}</p>
              <p className="type-meta text-muted-foreground">
                {gestion.activa
                  ? `${gestion.etapa} · Vence ${fechaCorta(gestion.fechaVencimiento)}`
                  : gestion.bien}
              </p>
            </li>
          ))}
        </ul>
      </AccordionContent>
    </AccordionItem>
  );
}
