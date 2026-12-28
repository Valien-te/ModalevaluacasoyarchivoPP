import { cn } from "@/lib/utils/cn";

import { FASES_PLAZO } from "../pp-etapa";
import { fechaCorta } from "../pp-format";

interface FasesPlazoProps {
  extensionNumero: number;
  fechaVencimiento: string;
}

/**
 * Línea por tramos del plazo de entrega: cada fase con su nombre bajo su tramo y la fecha en la
 * actual, que está vencida. En móvil quedan los tramos y solo el texto de la fase actual.
 */
export function FasesPlazo({ extensionNumero, fechaVencimiento }: FasesPlazoProps) {
  const actual = Math.min(Math.max(extensionNumero, 0), FASES_PLAZO.length - 1);
  const vencimiento = `Venció el ${fechaCorta(fechaVencimiento)}`;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-1.5 pt-2">
      <ol aria-label="Fases del plazo de entrega" className="grid grid-cols-4 gap-1 md:gap-2">
        {FASES_PLAZO.map((fase, index) => {
          const cumplida = index < actual;
          const vigente = index === actual;

          return (
            <li
              key={fase}
              aria-current={vigente ? "step" : undefined}
              className="flex min-w-0 flex-col gap-1.5"
            >
              <span
                aria-hidden
                className={cn(
                  "h-1 rounded-full",
                  cumplida ? "bg-primary/30" : vigente ? "bg-primary" : "bg-border",
                )}
              />
              <div className="text-center type-meta max-md:sr-only">
                <p className={vigente ? "font-medium text-foreground" : "text-muted-foreground"}>
                  {fase}
                  {cumplida && <span className="sr-only">, cumplida</span>}
                </p>
                {vigente && <p className="text-foreground-secondary">{vencimiento}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      <p
        className="flex flex-wrap items-baseline justify-center gap-x-3 type-meta md:hidden"
        aria-hidden
      >
        <span className="font-medium">{FASES_PLAZO[actual]}</span>
        <span className="text-foreground-secondary">{vencimiento}</span>
      </p>
    </div>
  );
}
