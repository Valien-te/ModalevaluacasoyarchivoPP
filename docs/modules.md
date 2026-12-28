# Mapa de módulos — Protección Patrimonial

| Módulo               | Qué hace                                                                    | Ubicación                           | Estado                  |
| -------------------- | --------------------------------------------------------------------------- | ----------------------------------- | ----------------------- |
| Resolución PP        | Modal para extender plazos o archivar gestiones, o el caso completo         | `src/views/proteccion-patrimonial/` | Prototipo funcional     |
| Página de ejemplos   | Abre ambas variantes y restablece los datos de ejemplo                      | `src/views/Home.tsx`                | Prototipo funcional     |
| Runtime de prototipo | Carga, persiste y aplica cambios sobre datos de ejemplo; panel del Designer | `src/prototype/`                    | Se retira en producción |

## Resolución PP

La usa el equipo CRM cuando vence el plazo de entrega de antecedentes.

| Variante   | Quién    | Acciones por gestión      |
| ---------- | -------- | ------------------------- |
| `evaluar`  | Capi CX  | Extender plazo o archivar |
| `archivar` | Capi Ops | Solo archivar             |

La modal recibe el destinatario en la prop `capi` y lo muestra en el título; las acciones no cambian según quién sea.

### Flujo

1. **Editar:** instrucciones, datos del cliente, alcance (por gestión o caso completo) y gestiones.
2. **Confirmar:** resumen agrupado en «Se extienden», «Se archivan» y «Continúan su flujo».
3. **Ejecutada:** mensaje central y resumen plegado. También se ve al reabrir una tarea ya ejecutada.

### Reglas

- Ninguna decisión viene preseleccionada y elegir no ejecuta nada; solo confirmar.
- No se puede avanzar con gestiones pendientes de decisión.
- Capi CX puede conceder la 1.ª y la 2.ª extensión; Capi Ops, además la extraordinaria. Al llegar al tope de quien ejecuta, la gestión solo puede archivarse.
- Extender suma 10 días hábiles desde la ejecución.
- Archivar cancela las tareas y los plazos de la gestión. No es una baja comercial.
- Si se marcan para archivo todas las gestiones activas, el alcance cambia solo a «Archivar caso completo»; no ocurre si alguna continúa su flujo.
- Cuando no queda ninguna gestión activa, el caso se archiva.
- Archivar el caso completo incluye las gestiones que ya avanzaron de etapa, y se advierte.
- El lote se aplica completo o no se aplica; si el caso cambió desde que se abrió, se rechaza.

### Card de gestión

- Encabezado: tipo de escritura, etapa, bien y la decisión actual.
- Línea de plazo (solo si requiere decisión): cuatro fases y la fecha de vencimiento de la actual.
- Documentos: «Pendientes del cliente» y «Antecedentes recibidos» (Aprobado o Por revisar). La ficha web cuenta como un documento más.
- Un pendiente puede estar «Rechazado» (motivo corto y fecha en ⓘ) o ser «Adicional» (pedido por el ejecutivo legal).
- Antes de la decisión: «Otros antecedentes», cerrado por defecto. Al abrirlo, dos columnas sin fondo ni borde: notas de la gestión y box key de Streak (campo con botón copiar) | contactos por WhatsApp (tipo y día). Solo lectura.

Las gestiones se agrupan en «Requieren decisión» (abiertas) y «Continúan su flujo» (plegadas).

### Archivos

| Archivo                                 | Responsabilidad                                                                         |
| --------------------------------------- | --------------------------------------------------------------------------------------- |
| `components/ResolucionCasoModal.tsx`    | Carga del caso, estado de la modal y pasos                                              |
| `components/ContextoCaso.tsx`           | Cliente, responsables, notas y enlace a Drive (usa `CorreoCliente` y `ResponsableCaso`) |
| `components/GestionCard.tsx`            | Card de una gestión                                                                     |
| `components/FasesPlazo.tsx`             | Línea de fases del plazo                                                                |
| `components/DocumentosGestion.tsx`      | Documentos pendientes y recibidos                                                       |
| `components/OtrosAntecedentes.tsx`      | Notas, box de Streak y contactos (usa `Desplegable` y `BotonCopiar`)                    |
| `components/ItemConPunto.tsx`           | Fila con punto de las listas de la card                                                 |
| `components/DecisionGestion.tsx`        | Selector extender / archivar                                                            |
| `components/ConfirmacionDecisiones.tsx` | Paso de confirmación                                                                    |
| `components/ResultadoDecisiones.tsx`    | Tarea ejecutada                                                                         |
| `components/GrupoGestiones.tsx`         | Grupo de filas de la confirmación                                                       |
| `components/AyudaDetalle.tsx`           | ⓘ con tooltip                                                                           |
| `pp.types.ts`                           | Tipos del dominio                                                                       |
| `pp-service.ts`                         | Lectura y publicación a través de los ports                                             |
| `pp-etapa.ts`                           | Colores de etapa, fases del plazo y máximo de extensiones                               |
| `pp-rechazo.ts`                         | Texto corto de cada motivo de rechazo                                                   |
| `pp-date.ts` / `pp-format.ts`           | Cálculo de plazo y formato de fechas e iniciales                                        |

La lógica que aplica las decisiones está en `src/prototype/ports/pp-batch.ts` y sus pruebas en `scripts/pp-batch.test.ts`. **El backend real debe reproducir esas reglas**, porque esa carpeta se elimina en producción.
