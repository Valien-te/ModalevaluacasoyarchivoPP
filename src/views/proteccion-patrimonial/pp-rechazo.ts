/**
 * Texto del tooltip de un documento rechazado: corto, sin repetir el nombre del
 * documento, que ya está en la fila. Las claves son los motivos del catálogo de
 * revisión documental (Desk Acuso Recibo PP).
 */
const TEXTOS_RECHAZO: Record<string, string> = {
  "Documento ilegible": "Ilegible",
  "Documento vencido": "Vencido",
  "No coincide tipo de documento": "Documento incorrecto",
  "No coincide con el cliente": "Titular distinto",
  "Cliente no figura como dueño": "No es dueño",
  "Cliente/sociedad no figura como dueño": "No es dueño",
  "Cliente no figura como heredero": "No es heredero",
  "Cliente no es accionista": "No es accionista",
  "No coincide con el causante": "Otro causante",
  "No coincide con la propiedad": "Otra propiedad",
  "No coincide con la sociedad": "Otra sociedad",
  "No coincide con las fojas": "Fojas no coinciden",
  "Prohibición legal": "Con prohibición",
  Embargo: "Con embargo",
  "Vehículo prendado": "Con prenda",
  "No está al día": "No está al día",
  "Sociedad sin vigencia": "Sin vigencia",
};

/** Un motivo libre puede ser largo, así que se resume como "Otro motivo". */
export function textoRechazo(motivo: string) {
  return TEXTOS_RECHAZO[motivo] ?? "Otro motivo";
}
