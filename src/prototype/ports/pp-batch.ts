import { z } from "zod";

import { calcularNuevaFecha, fechaSantiago } from "../../views/proteccion-patrimonial/pp-date";
import { MAX_EXTENSIONES } from "../../views/proteccion-patrimonial/pp-etapa";
import type { PrototypeMockStore } from "../mock-store/mock-store";

const batchSchema = z
  .object({
    casoId: z.string().min(1),
    alcance: z.enum(["gestiones", "caso"]),
    capi: z.enum(["Capi CX", "Capi Ops"]),
    decisiones: z.record(z.string(), z.enum(["extender", "archivar"])),
    version: z.number().int().positive(),
  })
  .strict();

/** Una única transacción valida primero todas las decisiones y publica el conjunto completo. */
export function procesarDecisionesPp(
  store: PrototypeMockStore,
  payload: unknown,
  instante: Date = new Date(),
): void {
  const result = batchSchema.safeParse(payload);
  if (!result.success)
    throw new Error("Las decisiones no son válidas. Revisa las gestiones e inténtalo nuevamente.");
  const { casoId, alcance, capi, decisiones, version } = result.data;
  const ejecucionKey = JSON.stringify({
    alcance,
    decisiones: Object.fromEntries(
      Object.entries(decisiones).sort(([a], [b]) => a.localeCompare(b)),
    ),
  });
  const snapshot = store.getSnapshot();
  const caso = snapshot.entities.caso?.find((record) => record.id === casoId);
  if (!caso) throw new Error("El caso ya no está disponible. Vuelve a abrir la tarea.");
  // Reintentos del mismo conjunto son idempotentes; una decisión distinta nunca se reaplica.
  if (caso.tareaEstado === "ejecutada") {
    if (caso.ejecucionKey === ejecucionKey) return;
    throw new Error(
      "Esta tarea ya fue ejecutada. Vuelve a abrir el caso para consultar su estado.",
    );
  }
  if (caso.version !== version)
    throw new Error(
      "El caso cambió desde que lo abriste. Vuelve a cargarlo para revisar las decisiones.",
    );
  if (caso.estado !== "activo") throw new Error("El caso ya está archivado.");
  const gestiones = (snapshot.entities.gestion ?? []).filter((record) => record.casoId === casoId);
  const afectadas =
    alcance === "caso"
      ? gestiones.filter((record) => record.activa === true)
      : gestiones.filter((record) => record.requiereDecision === true && record.activa === true);
  if (afectadas.length === 0) throw new Error("No hay gestiones pendientes de resolver.");
  if (alcance === "caso" && Object.keys(decisiones).length > 0)
    throw new Error("El archivo completo se ejecuta como una sola decisión de caso.");
  if (alcance === "gestiones") {
    if (
      Object.keys(decisiones).length !== afectadas.length ||
      Object.keys(decisiones).some((id) => !afectadas.some((record) => record.id === id))
    ) {
      throw new Error("Asigna una decisión a cada gestión pendiente y revisa que siga disponible.");
    }
    for (const gestion of afectadas) {
      const decision = decisiones[String(gestion.id)];
      if (!decision) throw new Error("Todavía hay gestiones sin decisión.");
      if (
        decision === "extender" &&
        (caso.variant === "archivar" || Number(gestion.extensionNumero) >= MAX_EXTENSIONES[capi])
      )
        throw new Error("Esta gestión agotó sus extensiones y solo puede archivarse.");
    }
  }
  const nuevoVencimiento = calcularNuevaFecha(fechaSantiago(instante));
  store.transact((draft) => {
    const casoActual = draft.entities.caso.find((record) => record.id === casoId);
    if (!casoActual || casoActual.version !== version || casoActual.tareaEstado !== "pendiente")
      throw new Error("La tarea cambió. Vuelve a cargarla antes de ejecutar.");
    for (const original of afectadas) {
      const gestion = draft.entities.gestion.find((record) => record.id === original.id);
      if (!gestion) throw new Error("Una gestión cambió antes de ejecutar. Revisa el caso.");
      const decision = alcance === "caso" ? "archivar" : decisiones[String(gestion.id)];
      gestion.requiereDecision = false;
      if (decision === "extender") {
        gestion.fechaVencimiento = nuevoVencimiento;
        gestion.extensionNumero = Number(gestion.extensionNumero) + 1;
        for (const plazo of draft.entities.plazo.filter(
          (record) => record.gestionId === gestion.id && record.estado !== "cancelado",
        )) {
          plazo.estado = "vigente";
          plazo.fechaVencimiento = nuevoVencimiento;
        }
        const ciclo = draft.entities.ciclo.find(
          (record) => record.casoId === casoId && record.numero === gestion.extensionNumero,
        );
        if (ciclo) {
          ciclo.fechaVencimiento = nuevoVencimiento;
          ciclo.estado = "vigente";
        }
      } else {
        gestion.activa = false;
        gestion.etapa = "Archivada";
        for (const tarea of draft.entities.tarea.filter(
          (record) => record.gestionId === gestion.id && record.estado === "pendiente",
        ))
          tarea.estado = "cancelada";
        for (const plazo of draft.entities.plazo.filter(
          (record) => record.gestionId === gestion.id && record.estado !== "cancelado",
        ))
          plazo.estado = "cancelado";
      }
      draft.entities.comunicacion.push({
        id: `comunicacion${casoId}${gestion.id}v${version}`,
        casoId,
        gestionId: gestion.id,
        tipo:
          alcance === "caso"
            ? "archivoCaso"
            : decision === "extender"
              ? "extension"
              : "archivoGestion",
        estado: "enCola",
      });
    }
    // Sin gestiones activas el caso (caja madre) se archiva, también si se archivaron una a una.
    const quedanActivas = draft.entities.gestion.some(
      (record) => record.casoId === casoId && record.activa === true,
    );
    if (!quedanActivas) casoActual.estado = "archivado";
    casoActual.tareaEstado = "ejecutada";
    casoActual.ejecutadoEn = instante.toISOString();
    casoActual.ejecucionKey = ejecucionKey;
    casoActual.version = version + 1;
  });
}
