# Contexto de este proyecto

## Qué estamos construyendo

Modal operacional reutilizable de Protección Patrimonial para resolver gestiones cuando vence la entrega de antecedentes. Primera entrega: prototipo funcional con datos sintéticos y persistencia local.

## Para quién es

Equipo CRM: Capi CX y Capi Ops. La prioridad es comparar antecedentes, decidir por gestión y ejecutar conjuntamente sin perder contexto.

## Pantallas y flujos clave

- Evaluar caso: combinar extensiones de 10 días hábiles con archivos individuales.
- Archivar caso o gestión: resolver únicamente mediante archivo cuando se agotaron las extensiones.
- Ambas variantes permiten archivar el caso completo, incluyendo gestiones que avanzaron de etapa, con advertencia explícita.
- Confirmación previa con acciones y gestiones afectadas; éxito solamente después de procesar el conjunto.

## Datos principales

Cliente con servicio de origen (Litigios o Liquidación), email; abogado tramitador, ejecutivo legal y abogado redactor. Notas del caso de consulta como contexto para decidir. Gestiones y antecedentes clasificados por conformidad, entrega y revisión. Se conservan las gestiones que continúan su flujo junto a las que requieren decisión.

## Referencias

Pautas CRM y componentes del registry Lexy.

- `C:\Users\valen\OneDrive\Escritorio\Desarrollo\Desk Acuso Recibo PP`: referencia de solo lectura. Su catálogo de escrituras y documentos por tipo (`src/features/revision-documental/simulated-writing-service.ts`) limita las opciones de este prototipo; distingue documentos del cliente y del ejecutivo. No modificar ese desarrollo.

## Decisiones y restricciones

Solo las vigentes (consolidadas el 2026-12-28). Si una cambia, reemplaza su línea en vez de agregar otra. Flujo y reglas de negocio: `docs/modules.md`; pendientes de Desarrollo: `docs/architecture.md`.

**Modal**
- Ancho aproximado de 1.100 px, encabezado y pie fijos, cuerpo con scroll; en móvil se apila.
- Cuerpo gris suave, cards blancas con elevación. Título seguido de «· Capi CX» o «· Capi Ops» según quién recibió la tarea (Evaluar puede llegar a ambos; Archivar, solo a Capi Ops).
- La página de inicio es solo de demostración (no se monta): una card por modal.
- Ambas variantes tienen card de instrucciones con texto propio.

**Cliente**
- Avatar, nombre con servicio de origen y email copiable (sin RUT); responsables a la izquierda y notas a la derecha; botón «Ir a Drive».
- Notas en texto liso de consulta, sin autor ni fecha. (En prueba) notas del caso y de la gestión en monoespaciado. Sin historial de contactos a nivel de caso (va por gestión) ni de plazos.

**Gestiones**
- Dos grupos desplegables: «Requieren decisión» (cards abiertas) y «Continúan su flujo» (plegadas, «Sin cambios»). Todas las cards tienen la misma estructura.
- Etapa en texto bajo el nombre, con su color (ámbar, naranja, verde, lila, morados, rojo, gris), junto al bien.
- Nombres de etapa: Recopilación de antecedentes, En espera, En redacción, Para firma, Inscripción, Gestión exitosa, Gestión abortada, Archivada.
- Plazo: cuatro tramos centrados, sin números ni círculos; nombres debajo, pequeños; «Venció el…» en gris oscuro.
- Documentos: dos columnas, una línea por documento con punto gris. Pendientes con icono rojo suave; «Rechazado» en rojo y «Adicional» en gris, con detalle en ⓘ. Recibidos: solo «Aprobado» y «Por revisar». La ficha web es un documento más.
- Tooltip de rechazo: texto corto por motivo y fecha («Ilegible · 22 dic 2026»).
- «Otros antecedentes» (un solo desplegable entre documentos y decisión) muestra dos columnas sin fondo ni borde, como los documentos: Notas de la gestión (sin fecha) y box key de Streak en un campo monoespaciado con botón copiar (etiqueta dentro del campo) | Contactos por WhatsApp (tipo y día). Sin desplegables internos.
- Decisión: dos mitades a todo el ancho (Extender plazo | Archivar gestión), sin título ni preselección; debajo, la consecuencia.

- Extensiones: Capi CX solo 1.ª y 2.ª; Capi Ops hasta la extraordinaria. Si se archivan todas las gestiones activas, pasa solo a «Archivar caso completo».

**Confirmación y resultado**
- La confirmación agrupa por acción e incluye las gestiones sin cambios.
- Tarea ejecutada: modal pequeña, mensaje central («Las decisiones quedaron registradas y se notificarán a [nombre]») y resumen plegado.
