import type { CapiPP } from "./pp.types";

/**
 * Color del texto por etapa operacional de una gestión. El color identifica la etapa, no la
 * urgencia; el nombre siempre va escrito. Se evalúa en orden: los cierres primero.
 */
const TEXTOS_ETAPA: ReadonlyArray<{ clave: string; className: string }> = [
  { clave: "archiv", className: "text-zinc-500" },
  { clave: "abortad", className: "text-red-700" },
  { clave: "exitos", className: "text-violet-900" },
  { clave: "recopilaci", className: "text-amber-700" },
  { clave: "espera", className: "text-orange-700" },
  { clave: "redacci", className: "text-green-700" },
  { clave: "firma", className: "text-fuchsia-700" },
  { clave: "inscripci", className: "text-violet-600" },
];

export function colorEtapa(etapa: string): string {
  const nombre = etapa.toLocaleLowerCase("es-CL");
  return (
    TEXTOS_ETAPA.find(({ clave }) => nombre.includes(clave))?.className ??
    "text-foreground-secondary"
  );
}

/** Fases del plazo de entrega, en orden. El índice equivale a `gestion.extensionNumero`. */
export const FASES_PLAZO = [
  "Plazo inicial",
  "1.ª extensión",
  "2.ª extensión",
  "Extraordinaria",
] as const;

/**
 * Extensión más alta que puede alcanzar cada Capi: CX concede la 1.ª y la 2.ª; Capi Ops además la
 * extraordinaria. Al llegar al tope, la gestión solo puede archivarse.
 */
export const MAX_EXTENSIONES: Record<CapiPP, number> = {
  "Capi CX": FASES_PLAZO.length - 2,
  "Capi Ops": FASES_PLAZO.length - 1,
};
