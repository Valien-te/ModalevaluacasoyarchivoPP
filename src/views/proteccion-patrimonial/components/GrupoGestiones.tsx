import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/base/Card";
import { cn } from "@/lib/utils/cn";

interface GrupoGestionesProps {
  titulo: string;
  cantidad: number;
  icon: LucideIcon;
  tono: string;
  detalle?: string;
  children: ReactNode;
}

/** Gestiones que comparten una misma acción o resultado, en el resumen de la modal. */
export function GrupoGestiones({
  titulo,
  cantidad,
  icon: Icon,
  tono,
  detalle,
  children,
}: GrupoGestionesProps) {
  return (
    <Card size="sm" elevation="raised">
      <CardContent>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h4 className="flex items-center gap-2 type-action-label">
            <Icon className={cn("size-4 shrink-0", tono)} aria-hidden />
            {titulo} · {cantidad}
          </h4>
          {detalle && <p className={cn("type-supporting", tono)}>{detalle}</p>}
        </div>
        <ul className="mt-2 divide-y divide-border-subtle">{children}</ul>
      </CardContent>
    </Card>
  );
}

export function FilaGestion({
  nombre,
  bien,
  children,
}: {
  nombre: string;
  bien: string;
  children?: ReactNode;
}) {
  return (
    <li className="grid items-center gap-x-4 gap-y-1 py-2.5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_10rem]">
      <p className="type-supporting font-medium break-words">{nombre}</p>
      <p className="type-meta break-words text-muted-foreground">{bien}</p>
      <div className="type-meta md:text-right">{children}</div>
    </li>
  );
}
