export function fechaCorta(fecha?: string | null) {
  if (!fecha) return "Sin asignar";
  return new Intl.DateTimeFormat("es-CL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "America/Santiago",
  }).format(new Date(fecha.length === 10 ? `${fecha}T12:00:00-03:00` : fecha));
}

/** Día y mes, para listas donde el año se sobreentiende. */
export function fechaDiaMes(fecha: string) {
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    month: "short",
    timeZone: "America/Santiago",
  }).format(new Date(fecha.length === 10 ? `${fecha}T12:00:00-03:00` : fecha));
}

export function inicialesPersona(nombre: string, dosApellidos = false): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  if (!palabras.length) return "?";
  const primerNombre = palabras[0];
  const apellido =
    palabras[dosApellidos && palabras.length > 2 ? palabras.length - 2 : palabras.length - 1];
  return `${primerNombre[0]}${palabras.length > 1 ? apellido[0] : ""}`.toLocaleUpperCase("es-CL");
}
