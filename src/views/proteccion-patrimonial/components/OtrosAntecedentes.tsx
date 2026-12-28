import { MessageCircle, NotebookPen } from "lucide-react";

import type { ContactoPP, GestionPP } from "../pp.types";
import { fechaCorta, fechaDiaMes } from "../pp-format";
import { BotonCopiar } from "./BotonCopiar";
import { Desplegable } from "./Desplegable";
import { ItemConPunto } from "./ItemConPunto";

/** Información de consulta de una gestión: notas, box de Streak y contactos con el cliente. */
export function OtrosAntecedentes({
  gestion,
  contactos,
}: {
  gestion: GestionPP;
  contactos: ContactoPP[];
}) {
  const { notas, streakBoxKey } = gestion;
  // El más reciente primero: es el que orienta la decisión.
  const recientes = [...contactos].sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <Desplegable titulo="Otros antecedentes">
      <div className="grid pt-2 md:grid-cols-2">
        <div className="flex flex-col pb-4 md:pr-6 md:pb-0">
          <div className="flex items-start gap-2">
            <NotebookPen className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="type-action-label">Notas de la gestión</p>
              <p className="type-supporting font-mono break-words whitespace-pre-line text-muted-foreground">
                {notas || "Sin notas registradas"}
              </p>
            </div>
          </div>
          {/* Fuera de la sangría del texto: el campo ocupa todo el ancho de la columna. */}
          {streakBoxKey && (
            <div className="mt-auto pt-3">
              <div className="flex items-center gap-2 rounded-md border border-border bg-background py-1 pr-1 pl-3">
                <span className="shrink-0 border-r border-border pr-2 type-meta font-medium uppercase">
                  Streak
                </span>
                {/* Se corta donde acaba el espacio; el botón copia la clave completa. */}
                <span className="min-w-0 flex-1 truncate font-mono type-meta text-muted-foreground">
                  <span className="sr-only">Box key: </span>
                  {streakBoxKey}
                </span>
                <BotonCopiar texto={streakBoxKey} etiqueta="Copiar box key de Streak" />
              </div>
            </div>
          )}
        </div>
        <div className="flex items-start gap-2 border-t border-border pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-6">
          <MessageCircle className="mt-0.5 size-4 shrink-0 text-success-strong" aria-hidden />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="type-action-label">Contactos por WhatsApp · {recientes.length}</p>
            {recientes.length ? (
              <ul className="space-y-1 type-supporting text-muted-foreground">
                {recientes.map((contacto) => (
                  <li key={contacto.id} className="flex min-h-6 items-center justify-between gap-3">
                    <ItemConPunto>{contacto.tipo}</ItemConPunto>
                    <time
                      dateTime={contacto.fecha}
                      title={fechaCorta(contacto.fecha)}
                      className="shrink-0 type-meta"
                    >
                      {fechaDiaMes(contacto.fecha)}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="type-supporting text-muted-foreground">Aún no hay contactos</p>
            )}
          </div>
        </div>
      </div>
    </Desplegable>
  );
}
