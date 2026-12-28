import { Avatar, AvatarFallback } from "@/components/base/Avatar";

import { inicialesPersona } from "../pp-format";

interface ResponsableCasoProps {
  cargo: string;
  nombre: string;
}

export function ResponsableCaso({ cargo, nombre }: ResponsableCasoProps) {
  return (
    <li className="flex items-center gap-3">
      <Avatar aria-hidden="true" className="size-8">
        <AvatarFallback className="type-meta">{inicialesPersona(nombre)}</AvatarFallback>
      </Avatar>
      <dl className="min-w-0">
        <dt className="type-meta text-muted-foreground">{cargo}</dt>
        <dd className="break-words type-action-label">{nombre}</dd>
      </dl>
    </li>
  );
}
