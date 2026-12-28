import { BotonCopiar } from "./BotonCopiar";

export function CorreoCliente({ correo }: { correo: string }) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1">
      <p className="min-w-0 break-words type-supporting text-muted-foreground">
        <span className="sr-only">Email: </span>
        {correo}
      </p>
      <BotonCopiar texto={correo} etiqueta="Copiar correo electrónico del cliente" />
    </div>
  );
}
