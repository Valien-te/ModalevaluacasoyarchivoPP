export type VariantePP = "evaluar" | "archivar";
/** Quién recibió la tarea. Evaluar puede llegar a cualquiera; archivar, solo a Capi Ops. */
export type CapiPP = "Capi CX" | "Capi Ops";
export type DecisionPP = "extender" | "archivar";
export type AlcancePP = "gestiones" | "caso";
export type CasoPP = {
  id: string;
  variant: VariantePP;
  nombreCliente: string;
  idDefensoria: string;
  ejecutivoLegal: string;
  servicioOrigen: "litigios" | "liquidacion";
  emailCliente: string;
  abogadoTramitador: string;
  abogadoRedactor: string;
  notasCaso: string;
  /** Carpeta de documentos del cliente; vacío si no tiene. */
  urlDrive?: string;
  estado: "activo" | "archivado";
  tareaEstado: "pendiente" | "ejecutada";
  version: number;
  ejecutadoEn: string;
};
export type GestionPP = {
  id: string;
  casoId: string;
  tipoEscritura: string;
  bien: string;
  etapa: string;
  estadoFicha: "Pendiente" | "Aprobada";
  fichaEnviada: boolean;
  requiereDecision: boolean;
  activa: boolean;
  fechaVencimiento: string;
  extensionNumero: number;
  /** Nota de consulta sobre esta gestión. */
  notas?: string;
  /** Identificador de la box de la gestión en Streak. */
  streakBoxKey?: string;
};
export type DocumentoPP = {
  id: string;
  casoId: string;
  gestionId: string;
  nombre: string;
  estado: "conforme" | "pendiente" | "revision";
  /** Solo en pendientes: rechazado (debe reemplazarse) o pedido después por el ejecutivo. */
  condicion?: "rechazado" | "adicional";
  motivoRechazo?: string;
  /** Fecha del rechazo o de la solicitud adicional. */
  solicitadoEn?: string;
};
/** Contacto por WhatsApp ejecutado por el ejecutivo en una gestión. */
export type ContactoPP = {
  id: string;
  casoId: string;
  gestionId: string;
  tipo: string;
  fecha: string;
};
export type DatosCasoPP = {
  caso: CasoPP;
  gestiones: GestionPP[];
  documentos: DocumentoPP[];
  contactos: ContactoPP[];
};
export type EjecutarDecisionesPP = {
  casoId: string;
  alcance: AlcancePP;
  /** Quién ejecuta: define hasta qué extensión puede conceder. */
  capi: CapiPP;
  decisiones: Record<string, DecisionPP>;
  /** Versión del caso que se revisó; si cambió, el lote se rechaza. */
  version: number;
};
