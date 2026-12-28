import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, ArrowLeft, CircleAlert, Info } from "lucide-react";
import { useRef, useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/base/Accordion";
import { Button } from "@/components/base/Button";
import { Card, CardContent } from "@/components/base/Card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/base/Dialog";
import { Label } from "@/components/base/Label";
import { RadioGroup, RadioGroupItem } from "@/components/base/RadioGroup";
import { Spinner } from "@/components/base/Spinner";
import { cn } from "@/lib/utils/cn";

import type { AlcancePP, CapiPP, DecisionPP, VariantePP } from "../pp.types";
import { MAX_EXTENSIONES } from "../pp-etapa";
import { calcularNuevaFecha, ejecutarDecisiones, loadCaso } from "../pp-service";
import { ConfirmacionDecisiones } from "./ConfirmacionDecisiones";
import { ContextoCaso } from "./ContextoCaso";
import { GestionCard } from "./GestionCard";
import { ResultadoDecisiones } from "./ResultadoDecisiones";

// Plegado, el título y el chevrón del grupo cambian de color al pasar el cursor.
const TITULO_GRUPO =
  "py-1.5 data-[state=closed]:hover:text-primary data-[state=closed]:hover:[&>svg]:text-primary";

interface ResolucionCasoModalProps {
  variant: VariantePP;
  /** Destinatario de la tarea de evaluar; en archivar siempre es Capi Ops. */
  capi?: CapiPP;
  casoId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type FormularioResolucion = {
  alcance: AlcancePP;
  decisiones: Record<string, DecisionPP>;
  paso: "editar" | "confirmar" | "exito";
  otrasAbiertas: boolean;
};

export function ResolucionCasoModal({
  variant,
  capi = "Capi CX",
  casoId,
  open,
  onOpenChange,
}: ResolucionCasoModalProps) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["casoPP", variant, casoId, "contextoClienteV3"],
    queryFn: () => loadCaso(variant, casoId),
    enabled: open,
    staleTime: 0,
  });
  const destinatario: CapiPP = variant === "archivar" ? "Capi Ops" : capi;
  const [formulario, setFormulario] = useState<FormularioResolucion>({
    alcance: "gestiones",
    decisiones: {},
    paso: "editar",
    otrasAbiertas: false,
  });
  const { alcance, decisiones, paso, otrasAbiertas } = formulario;
  const executionLock = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mutation = useMutation({
    mutationFn: ejecutarDecisiones,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["casoPP", variant] });
      setFormulario((previous) => ({ ...previous, paso: "exito" }));
      requestAnimationFrame(() => headingRef.current?.focus());
    },
    onSettled: () => {
      executionLock.current = false;
    },
  });
  const datos = query.data;
  const gestiones = datos
    ? [...datos.gestiones].sort((a, b) => Number(b.requiereDecision) - Number(a.requiereDecision))
    : [];
  const requierenDecision = gestiones.filter(
    (gestion) => gestion.requiereDecision && gestion.activa,
  );
  const afectadas =
    alcance === "caso"
      ? gestiones.filter((gestion) => gestion.activa)
      : requierenDecision.filter((gestion) => decisiones[gestion.id]);
  const pendientes =
    alcance === "caso" ? 0 : requierenDecision.filter((gestion) => !decisiones[gestion.id]).length;
  const extender =
    alcance === "caso"
      ? 0
      : afectadas.filter((gestion) => decisiones[gestion.id] === "extender").length;
  const archivar =
    alcance === "caso"
      ? afectadas.length
      : afectadas.filter((gestion) => decisiones[gestion.id] === "archivar").length;
  const nuevaFecha = calcularNuevaFecha();
  const yaEjecutada = datos?.caso.tareaEstado === "ejecutada";
  const editando = paso === "editar" && !yaEjecutada;
  // Terminada la tarea, la modal se reduce a un mensaje central con el resumen plegado.
  const terminado = paso === "exito" || yaEjecutada;
  const otras = gestiones.filter((gestion) => !requierenDecision.includes(gestion));
  const avanzadas = gestiones.filter(
    (gestion) =>
      gestion.activa && !gestion.etapa.toLocaleLowerCase("es-CL").includes("recopilación"),
  );
  const titulo = terminado
    ? "Decisiones ejecutadas"
    : paso === "confirmar"
      ? "Confirmar decisiones"
      : variant === "evaluar"
        ? "Evaluar caso"
        : "Archivar caso o gestión";

  function ejecutar() {
    if (
      !datos ||
      executionLock.current ||
      mutation.isPending ||
      pendientes ||
      afectadas.length === 0
    )
      return;
    executionLock.current = true;
    mutation.mutate({
      casoId: datos.caso.id,
      alcance,
      capi: destinatario,
      decisiones: alcance === "caso" ? {} : decisiones,
      version: datos.caso.version,
    });
  }

  function cambiarPaso(next: "editar" | "confirmar") {
    mutation.reset();
    setFormulario((previous) => ({ ...previous, paso: next }));
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  async function actualizarCaso() {
    await query.refetch();
    setFormulario((previous) => ({ ...previous, decisiones: {} }));
    cambiarPaso("editar");
  }

  // Archivar una a una todas las gestiones activas es archivar el caso. No aplica si alguna
  // continúa su flujo.
  function archivaTodas(elegidas: Record<string, DecisionPP>) {
    const activas = gestiones.filter((gestion) => gestion.activa);
    return activas.length > 0 && activas.every((gestion) => elegidas[gestion.id] === "archivar");
  }

  function decidir(gestionId: string, decision: DecisionPP) {
    setFormulario((previous) => {
      const elegidas = { ...previous.decisiones, [gestionId]: decision };
      return archivaTodas(elegidas)
        ? { ...previous, decisiones: elegidas, alcance: "caso", otrasAbiertas: true }
        : { ...previous, decisiones: elegidas };
    });
  }

  function cambiarAlcance(next: AlcancePP) {
    setFormulario((previous) => ({
      ...previous,
      alcance: next,
      // Volver a resolver por gestión tras el cambio automático parte sin decisiones.
      decisiones:
        next === "gestiones" && archivaTodas(previous.decisiones) ? {} : previous.decisiones,
      // Al archivar todo, lo que antes continuaba debe quedar a la vista.
      otrasAbiertas: next === "caso" || previous.otrasAbiertas,
    }));
  }

  function tarjetaGestion(gestion: (typeof gestiones)[number]) {
    return (
      <GestionCard
        key={gestion.id}
        gestion={gestion}
        documentos={
          datos?.documentos.filter((documento) => documento.gestionId === gestion.id) ?? []
        }
        contactos={datos?.contactos.filter((contacto) => contacto.gestionId === gestion.id) ?? []}
        decision={decisiones[gestion.id]}
        archivoCompleto={alcance === "caso"}
        soloArchivo={
          variant === "archivar" || gestion.extensionNumero >= MAX_EXTENSIONES[destinatario]
        }
        nuevaFecha={nuevaFecha}
        onDecision={(decision) => decidir(gestion.id, decision)}
      />
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!mutation.isPending) onOpenChange(next);
      }}
    >
      <DialogContent
        {...(editando || terminado ? { "aria-describedby": undefined } : {})}
        className={cn(
          "flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] flex-col gap-0 overflow-hidden p-0 max-md:max-h-[100dvh] max-md:w-full max-md:rounded-none",
          terminado ? "max-w-lg" : "max-w-275",
        )}
        // El foco inicial va al título: en un botón marcaría "Cancelar" o abriría el tooltip de copiar.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          headingRef.current?.focus();
        }}
        onInteractOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          if (mutation.isPending) event.preventDefault();
        }}
      >
        <header
          className={cn(
            "shrink-0 border-b border-border px-4 py-4 md:px-10 lg:px-12",
            terminado && "sr-only",
          )}
        >
          <DialogTitle ref={headingRef} tabIndex={-1} scale="compact" className="outline-none">
            {titulo}
            {editando && (
              <span className="type-supporting font-normal text-muted-foreground">
                {" · "}
                {destinatario}
              </span>
            )}
          </DialogTitle>
          {!editando && !terminado && (
            <DialogDescription className="mt-1">
              Revisa el alcance antes de procesar las acciones conjuntamente.
            </DialogDescription>
          )}
        </header>
        <div
          className={cn(
            "relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-4",
            !terminado && "bg-surface-subtle md:px-10 md:pt-6 md:pb-6 lg:px-12",
            terminado && "md:px-8",
          )}
          aria-busy={query.isLoading || mutation.isPending}
        >
          {query.isLoading ? (
            <div className="flex min-h-60 items-center justify-center gap-3 type-supporting text-muted-foreground">
              <Spinner />
              Cargando el caso y sus gestiones…
            </div>
          ) : query.isError ? (
            <div role="alert" className="rounded-lg bg-destructive/10 p-4">
              <h3 className="type-item-title">No pudimos cargar el caso</h3>
              <p className="mt-1 type-supporting">
                {query.error instanceof Error
                  ? query.error.message
                  : "Reintenta para recuperar la información."}
              </p>
              <Button className="mt-3" variant="outline" onClick={() => void query.refetch()}>
                Reintentar carga
              </Button>
            </div>
          ) : datos ? (
            terminado ? (
              <ResultadoDecisiones caso={datos.caso} gestiones={gestiones} />
            ) : paso === "confirmar" ? (
              <ConfirmacionDecisiones
                caso={datos.caso}
                alcance={alcance}
                afectadas={afectadas}
                avanzadas={avanzadas}
                continuan={gestiones.filter(
                  (gestion) => gestion.activa && !afectadas.includes(gestion),
                )}
                decisiones={decisiones}
                nuevaFecha={nuevaFecha}
                archivar={archivar}
                error={mutation.error}
                procesando={mutation.isPending}
                actualizando={query.isFetching}
                onActualizar={actualizarCaso}
              />
            ) : (
              <div className="space-y-5">
                <Card
                  size="sm"
                  elevation="flat"
                  className="bg-info/10 ring-info/20"
                  role="note"
                  aria-label="Instrucciones de la tarea"
                >
                  <CardContent className="flex items-start gap-3">
                    <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-info" />
                    <p className="type-supporting text-foreground-secondary">
                      {variant === "evaluar"
                        ? "Revisa los antecedentes pendientes y las notas del caso. Decide qué gestiones requieren una extensión de plazo y cuáles deben archivarse, o si corresponde archivar el caso completo. Luego, presiona «Ejecutar decisiones»."
                        : "Las gestiones con plazo vencido ya no admiten más extensiones. Revisa sus antecedentes pendientes y las notas del caso, y archiva cada una o el caso completo si corresponde. Luego, presiona «Ejecutar decisiones»."}
                    </p>
                  </CardContent>
                </Card>
                <ContextoCaso caso={datos.caso} />
                <fieldset>
                  <legend className="mb-3 type-section-title">Alcance de la decisión</legend>
                  <RadioGroup
                    value={alcance}
                    onValueChange={(value) => cambiarAlcance(value as AlcancePP)}
                    className="flex flex-wrap gap-x-6 gap-y-3"
                  >
                    <div className="flex min-h-11 items-center gap-2 md:min-h-8">
                      <RadioGroupItem id="alcance-gestiones" value="gestiones" />
                      <Label
                        className="flex min-h-11 cursor-pointer items-center pr-2 md:min-h-8"
                        htmlFor="alcance-gestiones"
                      >
                        Resolver por gestión
                      </Label>
                    </div>
                    <div className="flex min-h-11 items-center gap-2 md:min-h-8">
                      <RadioGroupItem id="alcance-caso" value="caso" />
                      <Label
                        className="flex min-h-11 cursor-pointer items-center pr-2 md:min-h-8"
                        htmlFor="alcance-caso"
                      >
                        Archivar caso completo
                      </Label>
                    </div>
                  </RadioGroup>
                </fieldset>
                {alcance === "caso" && (
                  <div
                    className="flex gap-3 rounded-lg border border-warning/30 bg-warning/10 p-4"
                    role="note"
                  >
                    <CircleAlert className="size-5 shrink-0 text-warning-strong" aria-hidden />
                    <div>
                      <h3 className="type-action-label text-warning-strong">
                        Se archivarán todas las gestiones activas ({afectadas.length})
                      </h3>
                      <p className="mt-1 type-supporting">
                        {archivaTodas(decisiones) &&
                          "Elegiste archivar todas las gestiones activas. "}
                        Se cancelarán sus tareas y plazos pendientes.
                        {avanzadas.length > 0 &&
                          ` Incluye ${avanzadas.length} ${avanzadas.length === 1 ? "gestión que ya avanzó" : "gestiones que ya avanzaron"} más allá de la recopilación de antecedentes.`}
                      </p>
                      <p className="mt-2 type-meta text-muted-foreground">
                        El archivo no constituye una baja comercial del cliente.
                      </p>
                    </div>
                  </div>
                )}
                {gestiones.length === 0 && (
                  <p className="rounded-lg bg-background p-4 type-supporting text-muted-foreground">
                    Este caso no tiene gestiones asociadas.
                  </p>
                )}
                {requierenDecision.length > 0 && (
                  <Accordion type="single" collapsible defaultValue="decision">
                    <AccordionItem value="decision" className="border-0">
                      <AccordionTrigger className={TITULO_GRUPO}>
                        <span className="type-section-title">
                          Requieren decisión · {requierenDecision.length}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-3 px-px pb-2 text-foreground">
                        {requierenDecision.map(tarjetaGestion)}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}
                {otras.length > 0 && (
                  <Accordion
                    type="single"
                    collapsible
                    value={otrasAbiertas ? "otras" : ""}
                    onValueChange={(value) =>
                      setFormulario((previous) => ({
                        ...previous,
                        otrasAbiertas: value === "otras",
                      }))
                    }
                  >
                    <AccordionItem value="otras" className="border-0">
                      <AccordionTrigger className={TITULO_GRUPO}>
                        <span className="type-section-title">
                          {alcance === "caso"
                            ? `Otras gestiones, también se archivarán · ${otras.length}`
                            : `Continúan su flujo · ${otras.length}`}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-3 px-px pb-2 text-foreground">
                        {otras.map(tarjetaGestion)}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}
              </div>
            )
          ) : null}
        </div>
        <footer
          className={cn(
            "flex shrink-0 flex-col gap-3 bg-background px-4 py-4 md:flex-row md:items-center md:justify-between md:px-10 lg:px-12",
            terminado ? "md:justify-center" : "border-t border-border",
          )}
        >
          {terminado ? null : (
            <div className="flex flex-wrap gap-x-4 gap-y-1 type-meta" aria-live="polite">
              <span>
                <strong className="type-data">{pendientes}</strong> pendientes
              </span>
              <span>
                <strong className="type-data">{extender}</strong> a extender
              </span>
              <span>
                <strong className="type-data">{archivar}</strong> a archivar
              </span>
            </div>
          )}
          <div className="flex flex-col-reverse gap-2 md:flex-row md:items-center md:justify-end [&_button]:min-h-11 md:[&_button]:min-h-0">
            {terminado ? (
              <Button className="max-md:w-full" onClick={() => onOpenChange(false)}>
                Cerrar
              </Button>
            ) : paso === "confirmar" ? (
              <>
                <Button
                  variant="ghost"
                  disabled={mutation.isPending}
                  onClick={() => cambiarPaso("editar")}
                >
                  <ArrowLeft aria-hidden />
                  Volver a editar
                </Button>
                <Button
                  disabled={
                    mutation.isPending || !datos || pendientes > 0 || afectadas.length === 0
                  }
                  onClick={ejecutar}
                >
                  {mutation.isPending ? (
                    <Spinner size="sm" className="text-primary-foreground" />
                  ) : archivar > 0 ? (
                    <Archive aria-hidden />
                  ) : null}
                  {mutation.isPending
                    ? "Ejecutando…"
                    : mutation.isError
                      ? "Reintentar ejecución"
                      : "Confirmar ejecución"}
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={() => onOpenChange(false)}>
                  Cancelar
                </Button>
                <Button
                  disabled={!datos || query.isError || pendientes > 0 || afectadas.length === 0}
                  onClick={() => cambiarPaso("confirmar")}
                >
                  Ejecutar decisiones
                </Button>
              </>
            )}
          </div>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
