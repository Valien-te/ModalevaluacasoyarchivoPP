import { fixtures } from "@/prototype/mock-store/fixtures";
import { mockStore } from "@/prototype/mock-store/mock-store";
import { read, write } from "@/prototype/ports";

import type {
  CasoPP,
  ContactoPP,
  DatosCasoPP,
  DocumentoPP,
  EjecutarDecisionesPP,
  GestionPP,
  VariantePP,
} from "./pp.types";

export { calcularNuevaFecha } from "./pp-date";

export async function loadCaso(variant: VariantePP, casoId?: string): Promise<DatosCasoPP> {
  const casos = await read.load<CasoPP[]>(
    "casoPp",
    { variant, ...(casoId ? { id: casoId } : {}) },
    {
      description: "Cliente, responsables y tarea del caso PP",
      trigger: "Al abrir la modal PP",
      reads: {
        entities: ["caso"],
        fields: [
          "caso.id",
          "caso.variant",
          "caso.nombreCliente",
          "caso.idDefensoria",
          "caso.ejecutivoLegal",
          "caso.servicioOrigen",
          "caso.emailCliente",
          "caso.abogadoTramitador",
          "caso.abogadoRedactor",
          "caso.notasCaso",
          "caso.urlDrive",
          "caso.estado",
          "caso.tareaEstado",
          "caso.version",
          "caso.ejecutadoEn",
        ],
      },
    },
  );
  const caso = casos[0];
  if (!caso) throw new Error("No hay un caso disponible para esta tarea.");
  const params = { casoId: caso.id };
  const [gestiones, documentos, contactos] = await Promise.all([
    read.load<GestionPP[]>("gestionesPp", params, {
      description: "Todas las escrituras y su situación actual",
      trigger: "Al abrir el caso PP",
      reads: {
        entities: ["gestion"],
        fields: [
          "gestion.id",
          "gestion.casoId",
          "gestion.tipoEscritura",
          "gestion.bien",
          "gestion.etapa",
          "gestion.estadoFicha",
          "gestion.fichaEnviada",
          "gestion.requiereDecision",
          "gestion.activa",
          "gestion.fechaVencimiento",
          "gestion.extensionNumero",
          "gestion.notas",
          "gestion.streakBoxKey",
        ],
      },
    }),
    read.load<DocumentoPP[]>("documentosPp", params, {
      description: "Antecedentes conformes, pendientes y por revisar",
      trigger: "Al abrir el caso PP",
      reads: {
        entities: ["documento"],
        fields: [
          "documento.id",
          "documento.casoId",
          "documento.gestionId",
          "documento.nombre",
          "documento.estado",
          "documento.condicion",
          "documento.motivoRechazo",
          "documento.solicitadoEn",
        ],
      },
    }),
    read.load<ContactoPP[]>("contactosPp", params, {
      description: "Contactos con el cliente ejecutados por gestión",
      trigger: "Al abrir el caso PP",
      reads: {
        entities: ["contacto"],
        fields: [
          "contacto.id",
          "contacto.casoId",
          "contacto.gestionId",
          "contacto.tipo",
          "contacto.fecha",
        ],
      },
    }),
  ]);
  return { caso, gestiones, documentos, contactos };
}

export async function ejecutarDecisiones(input: EjecutarDecisionesPP): Promise<void> {
  await write.publish("decisionesPpEjecutadas", input, {
    description: "Procesamiento conjunto de decisiones PP y comunicaciones simuladas",
    trigger: "Al confirmar el resumen de decisiones",
    writes: {
      entities: ["caso", "gestion", "plazo", "tarea", "ciclo", "comunicacion"],
      fields: [
        "caso.id",
        "caso.estado",
        "caso.tareaEstado",
        "caso.version",
        "caso.ejecutadoEn",
        "caso.ejecucionKey",
        "gestion.id",
        "gestion.casoId",
        "gestion.etapa",
        "gestion.activa",
        "gestion.requiereDecision",
        "gestion.fechaVencimiento",
        "gestion.extensionNumero",
        "plazo.estado",
        "plazo.fechaVencimiento",
        "tarea.estado",
        "ciclo.estado",
        "ciclo.fechaVencimiento",
        "comunicacion.id",
        "comunicacion.casoId",
        "comunicacion.gestionId",
        "comunicacion.tipo",
        "comunicacion.estado",
      ],
    },
  });
}

/** Reinicia únicamente los ejemplos locales del prototipo, sin comunicación externa. */
export async function resetDemoPp(): Promise<void> {
  if (import.meta.env.VITE_LEXY_PROTOTYPE === "false")
    throw new Error("El reinicio solo está disponible en el prototipo.");
  mockStore.transact((draft) => {
    draft.entities = structuredClone(fixtures.entities);
    draft.datasetVersion = fixtures.datasetVersion;
    draft.entitySequences = Object.fromEntries(
      Object.entries(draft.entities).map(([id, records]) => [id, records.length + 1]),
    );
  });
}
