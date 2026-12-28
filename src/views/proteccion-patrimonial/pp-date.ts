/** Calendario referencial: lunes a viernes. Los feriados chilenos requieren integración con calendario TI. */
export function fechaSantiago(instante: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instante);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function calcularNuevaFecha(desde: string = fechaSantiago()): string {
  const fecha = new Date(`${desde}T12:00:00Z`);
  if (!Number.isFinite(fecha.getTime())) throw new Error("No se pudo calcular el nuevo plazo.");
  let restantes = 10;
  while (restantes > 0) {
    fecha.setUTCDate(fecha.getUTCDate() + 1);
    if (fecha.getUTCDay() !== 0 && fecha.getUTCDay() !== 6) restantes -= 1;
  }
  return fecha.toISOString().slice(0, 10);
}
