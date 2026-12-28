import {
  definePrototypeDataContract,
  type EntitySpec,
  type FieldSpec,
} from "./data-contract-schema";

const validation = {
  status: "pendingTi" as const,
  note: "Confirmar nombres de fuentes, permisos Capi y reglas operacionales con TI. Prototipo sintético.",
};
const usage = { visible: true, editable: false, calculated: false, technical: false };
const usedIn = ["Modal operacional PP: evaluación y archivo"];
const field = (
  entity: string,
  id: string,
  description: string,
  dataType: FieldSpec["dataType"] = "string",
  enumValues?: string[],
): FieldSpec => ({
  id,
  productDescription: description,
  dataType,
  required: true,
  usage: {
    ...usage,
    visible:
      !["id", "casoId", "gestionId", "version", "ejecutadoEn", "ejecucionKey"].includes(id) &&
      !["tarea", "plazo", "comunicacion", "ciclo"].includes(entity),
    technical:
      ["id", "casoId", "gestionId", "version", "ejecutadoEn", "ejecucionKey"].includes(id) ||
      ["tarea", "plazo", "comunicacion", "ciclo"].includes(entity),
    editable: [
      "estado",
      "etapa",
      "tareaEstado",
      "requiereDecision",
      "activa",
      "fechaVencimiento",
      "extensionNumero",
    ].includes(id),
  },
  usedIn:
    entity === "ciclo"
      ? ["Runtime de procesamiento de plazos PP; sin lectura visual actualmente"]
      : usedIn,
  origin: "generatedByUsability",
  source: {
    kind: "lexyEntity",
    reference: `${entity}.${id === "id" ? `${entity}_id` : id.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}`,
  },
  dataClassification: [
    "nombreCliente",
    "rutCliente",
    "emailCliente",
    "resultado",
    "notasCaso",
  ].includes(id)
    ? "sensitive"
    : "internal",
  technicalValidation:
    id === "fechaVencimiento"
      ? {
          status: "pendingTi",
          note: "Extensiones desde fecha de ejecución en America/Santiago. Cómputo referencial lunes a viernes: confirmar calendario de feriados y reglas de corte con TI.",
        }
      : validation,
  ...(enumValues ? { enumValues } : {}),
});
const entity = (id: string, description: string, fields: FieldSpec[]): EntitySpec => ({
  id,
  productDescription: description,
  roleInExperience: description,
  usedIn:
    id === "ciclo"
      ? ["Runtime de procesamiento de plazos PP; sin lectura visual actualmente"]
      : usedIn,
  origin: "generatedByUsability",
  source: {
    kind: "lexyEntity",
    reference: id.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`),
  },
  dataClassification: "internal",
  technicalValidation: validation,
  fields: Object.fromEntries(fields.map((item) => [item.id, item])),
});
const fields = (name: string, specs: [string, string, FieldSpec["dataType"]?, string[]?][]) =>
  specs.map(([id, description, type, values]) => field(name, id, description, type, values));

export const prototypeDataContract = definePrototypeDataContract({
  contractVersion: "1",
  project: {
    name: "modalevaluarcasoyarchivopp",
    description:
      "Decisiones conjuntas por gestión o archivo completo de casos de Protección Patrimonial.",
  },
  entities: {
    resumenPp: entity(
      "resumenPp",
      "Resultados derivados localmente para preparar decisiones sin publicar acciones",
      [
        ...fields("resumen_pp", [
          [
            "inicialesPersona",
            "Iniciales visibles en el avatar del cliente y de sus responsables",
            "string",
          ],
          ["nuevaFecha", "Vencimiento propuesto para una extensión", "date"],
          ["documentosConformes", "Número de documentos conformes por gestión", "number"],
          ["totalDocumentos", "Total de antecedentes requeridos por gestión", "number"],
          ["progresoDocumental", "Porcentaje documental conforme", "number"],
          ["pendientesDecision", "Gestiones que todavía no tienen decisión", "number"],
          ["gestionesExtender", "Gestiones seleccionadas para extensión", "number"],
          ["gestionesArchivar", "Gestiones seleccionadas para archivo", "number"],
        ]).map((spec) => ({
          ...spec,
          source: { kind: "derived" as const },
          usage: { ...usage, calculated: true },
          derivation:
            spec.id === "inicialesPersona"
              ? "Usar la inicial del primer nombre y del apellido: para clientes sintéticos con dos apellidos se usa el penúltimo token, y para responsables el último token. Un nombre de una palabra usa una sola inicial; vacío usa ?. Confirmar nombres y apellidos separados con TI."
              : spec.id === "nuevaFecha"
                ? "Sumar 10 días de lunes a viernes desde la fecha de ejecución America/Santiago, excluyendo el día inicial. Preview recalculado antes de ejecutar. Feriados chilenos pendientes de integración con TI."
                : spec.id === "progresoDocumental"
                  ? "documentosConformes / totalDocumentos × 100; cero si no hay antecedentes."
                  : spec.id === "documentosConformes"
                    ? "Contar documentos de la gestión con estado conforme."
                    : spec.id === "totalDocumentos"
                      ? "Contar todos los documentos requeridos de la gestión."
                      : spec.id === "pendientesDecision"
                        ? "En alcance gestiones contar gestiones activas que requierenDecision sin decisión asignada; en alcance caso es cero."
                        : spec.id === "gestionesExtender"
                          ? "Contar decisiones individuales extender; en alcance caso es cero."
                          : "En alcance caso contar todas las gestiones activas; en alcance gestiones contar decisiones archivar.",
        })),
      ],
    ),
    caso: entity(
      "caso",
      "Caso PP y tarea operacional asociada",
      fields("caso", [
        ["id", "Identificador interno del caso", "identifier"],
        ["variant", "Variante de tarea", "enum", ["evaluar", "archivar"]],
        ["nombreCliente", "Nombre completo sintético del cliente"],
        ["idDefensoria", "ID de Defensoría"],
        ["ejecutivoLegal", "Ejecutivo legal asignado"],
        [
          "servicioOrigen",
          "Servicio desde el que proviene el cliente",
          "enum",
          ["litigios", "liquidacion"],
        ],
        ["emailCliente", "Correo electrónico del cliente"],
        ["abogadoTramitador", "Abogado tramitador del servicio de origen"],
        ["abogadoRedactor", "Abogado redactor de Protección Patrimonial"],
        [
          "notasCaso",
          "Texto de contexto operacional del caso, disponible solo para consulta; vacío si no hay notas",
        ],
        ["urlDrive", "Enlace a la carpeta de Drive del cliente; vacío si no tiene"],
        ["estado", "Estado del caso", "enum", ["activo", "archivado"]],
        ["tareaEstado", "Estado de la tarea Capi", "enum", ["pendiente", "ejecutada"]],
        ["ejecucionKey", "Huella estable para evitar doble procesamiento"],
        ["version", "Versión de concurrencia de las decisiones", "number"],
        ["ejecutadoEn", "Fecha de procesamiento de la tarea", "datetime"],
      ]),
    ),
    gestion: entity(
      "gestion",
      "Gestión de escritura asociada al caso",
      fields("gestion", [
        ["id", "Identificador interno gestion_id", "identifier"],
        ["casoId", "Caso relacionado caso_id", "identifier"],
        ["tipoEscritura", "Tipo de escritura"],
        ["bien", "Bien asociado"],
        ["etapa", "Etapa actual"],
        [
          "estadoFicha",
          "Estado de la ficha web en la modal Capi",
          "enum",
          ["Pendiente", "Aprobada"],
        ],
        [
          "fichaEnviada",
          "Indicador de envío de la ficha web, independiente de su aprobación; habilita la entrega documental del cliente. Fuente y derivación pendientes de confirmar con TI.",
          "boolean",
        ],
        ["requiereDecision", "Requiere decisión en la tarea actual", "boolean"],
        ["activa", "Gestión activa", "boolean"],
        ["fechaVencimiento", "Vencimiento vigente del plazo", "date"],
        ["extensionNumero", "Ciclo concedido de extensión", "number"],
        ["notas", "Nota de consulta sobre la gestión; vacío si no tiene"],
        ["streakBoxKey", "Box key de la gestión en Streak; vacío si no tiene"],
      ]).map((spec) =>
        ["notas", "streakBoxKey"].includes(spec.id) ? { ...spec, required: false } : spec,
      ),
    ),
    documento: entity(
      "documento",
      "Antecedentes documentales por gestión",
      fields("documento", [
        ["id", "Identificador documental", "identifier"],
        ["casoId", "Caso del antecedente", "identifier"],
        ["gestionId", "Gestión del antecedente", "identifier"],
        [
          "nombre",
          "Antecedente solicitado al cliente según catálogo PP de referencia; no incluye certificados que prepara el ejecutivo",
        ],
        [
          "estado",
          "Resultado de recepción y revisión",
          "enum",
          ["conforme", "pendiente", "revision"],
        ],
      ]).concat(
        fields("documento", [
          [
            "condicion",
            "Por qué un pendiente requiere atención: rechazado o pedido después por el ejecutivo legal",
            "enum",
            ["rechazado", "adicional"],
          ],
          ["motivoRechazo", "Motivo por el que se rechazó el documento"],
          ["solicitadoEn", "Fecha del rechazo o de la solicitud adicional", "date"],
        ]).map((spec) => ({ ...spec, required: false })),
      ),
    ),
    contacto: entity(
      "contacto",
      "Contactos por WhatsApp ejecutados por el ejecutivo en cada gestión",
      fields("contacto", [
        ["id", "Identificador del contacto", "identifier"],
        ["casoId", "Caso del contacto", "identifier"],
        ["gestionId", "Gestión del contacto", "identifier"],
        ["tipo", "Tarea de contacto ejecutada"],
        ["fecha", "Día en que se ejecutó el contacto", "date"],
      ]),
    ),
    ciclo: entity(
      "ciclo",
      "Historial de cuatro ciclos de plazo",
      fields("ciclo", [
        ["id", "Identificador del ciclo", "identifier"],
        ["casoId", "Caso del ciclo", "identifier"],
        ["numero", "Orden del ciclo", "number"],
        ["titulo", "Nombre del plazo"],
        ["duracion", "Duración normativa del plazo"],
        ["fechaVencimiento", "Vencimiento real o previsto", "date"],
        ["estado", "Estado temporal del ciclo", "enum", ["vencido", "vigente", "futuro"]],
        ["originaTarea", "Ciclo que origina la tarea", "boolean"],
      ]),
    ),
    tarea: entity(
      "tarea",
      "Tareas pendientes que se cancelan al archivar",
      fields("tarea", [
        ["id", "Identificador de tarea", "identifier"],
        ["casoId", "Caso de la tarea", "identifier"],
        ["gestionId", "Gestión de la tarea", "identifier"],
        [
          "estado",
          "Estado operacional de la tarea",
          "enum",
          ["pendiente", "cancelada", "ejecutada"],
        ],
      ]),
    ),
    plazo: entity(
      "plazo",
      "Plazos de antecedentes actualizables o cancelables",
      fields("plazo", [
        ["id", "Identificador de plazo", "identifier"],
        ["casoId", "Caso del plazo", "identifier"],
        ["gestionId", "Gestión del plazo", "identifier"],
        ["fechaVencimiento", "Fecha efectiva del plazo", "date"],
        ["estado", "Estado del plazo", "enum", ["vencido", "vigente", "cancelado"]],
      ]),
    ),
    comunicacion: entity(
      "comunicacion",
      "Comunicaciones simuladas en cola sin envío externo",
      fields("comunicacion", [
        ["id", "Identificador de comunicación", "identifier"],
        ["casoId", "Caso comunicado", "identifier"],
        ["gestionId", "Gestión comunicada", "identifier"],
        ["tipo", "Motivo de comunicación", "enum", ["extension", "archivoGestion", "archivoCaso"]],
        ["estado", "Cola simulada de comunicación", "enum", ["enCola"]],
      ]),
    ),
  },
  relations: [
    ...["gestion", "ciclo", "tarea", "plazo", "comunicacion"].map((toEntity) => ({
      id: `caso${toEntity[0].toUpperCase()}${toEntity.slice(1)}`,
      fromEntity: "caso",
      toEntity,
      cardinality: "oneToMany" as const,
      productDescription: `El caso agrupa ${toEntity}`,
      requiredBy: usedIn,
      resolution: "queried" as const,
      origin: "generatedByUsability" as const,
      source: {
        kind: "lexyEntity" as const,
        reference: `${toEntity.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)}.caso_id`,
      },
      dataClassification: "internal" as const,
      technicalValidation: validation,
    })),
    {
      id: "gestionContactos",
      fromEntity: "gestion",
      toEntity: "contacto",
      cardinality: "oneToMany",
      productDescription: "Contactos con el cliente en cada escritura",
      requiredBy: usedIn,
      resolution: "queried",
      origin: "generatedByUsability",
      source: { kind: "lexyEntity", reference: "contacto.gestion_id" },
      dataClassification: "internal",
      technicalValidation: validation,
    },
    {
      id: "gestionDocumentos",
      fromEntity: "gestion",
      toEntity: "documento",
      cardinality: "oneToMany",
      productDescription: "Documentos de cada escritura",
      requiredBy: usedIn,
      resolution: "queried",
      origin: "generatedByUsability",
      source: { kind: "lexyEntity", reference: "documento.gestion_id" },
      dataClassification: "internal",
      technicalValidation: validation,
    },
  ],
});
