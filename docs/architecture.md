# Arquitectura — Protección Patrimonial

## 1. Visión general

SPA en React, prototipo funcional. La pantalla lee y publica a través de _ports_; hoy los resuelven adapters mock sobre datos de ejemplo guardados en el navegador. No hay backend ni envío real de comunicaciones.

```text
Vistas PP → pp-service → ports (read / write) → adapter mock → mock-store (localStorage)
                                             ↘ adapter de producción (por implementar)
```

## 2. Stack

| Área               | Implementación                                           |
| ------------------ | -------------------------------------------------------- |
| Base               | React 19, TypeScript estricto, Vite 8, React Router 7    |
| Dependencias       | pnpm 10                                                  |
| Carga y caché      | TanStack Query                                           |
| Estado de la modal | Estado local en `ResolucionCasoModal`                    |
| Validación         | Zod (contrato de datos y lote de decisiones)             |
| UI                 | Componentes del registry Lexy (código local) sobre Radix |
| Estilo             | Tailwind 4 con tema Lexy, Geist, iconos Lucide           |
| Autenticación      | No implementada                                          |

## 3. Estructura

```text
src/
  components/base/            Componentes del registry Lexy
  views/
    Home.tsx                  Página de ejemplos
    proteccion-patrimonial/   Componentes, tipos y lógica de PP (ver modules.md)
    router/                   Rutas
  prototype/
    data-contract/            Entidades, campos, relaciones y validación
    mock-store/               Datos de ejemplo (fixtures) y persistencia
    ports/                    Lectura, publicación y adapters
    designer-panel/           Inspección de cargas y publicaciones
  lib/utils/                  Utilidades
  lexy-theme.css              Tokens del sistema Lexy
scripts/                      Validación del contrato y pruebas
```

## 4. Datos

| Operación   | Nombre en los ports                                    | Cuándo            |
| ----------- | ------------------------------------------------------ | ----------------- |
| Lectura     | `casoPp`, `gestionesPp`, `documentosPp`, `contactosPp` | Al abrir la modal |
| Publicación | `decisionesPpEjecutadas`                               | Al confirmar      |

El detalle de cada campo está en `src/prototype/data-contract/prototype-data-contract.ts`.

La publicación envía `casoId`, `alcance`, `decisiones` (por ID de gestión) y la `version` del caso revisado. El procesamiento debe ser atómico e idempotente: repetir el mismo lote no cambia nada y un lote distinto sobre una tarea ejecutada se rechaza.

Al cambiar los datos de ejemplo hay que subir `datasetVersion` en `fixtures.ts`; el navegador descarta lo guardado con versiones anteriores.

## 5. Entorno

```bash
pnpm dev               # desarrollo
pnpm check:prototype   # contrato de datos
pnpm test:pp           # pruebas del procesamiento de decisiones
pnpm typecheck
pnpm lint
pnpm build             # genera dist/
```

`VITE_LEXY_PROTOTYPE=false` cambia a los adapters de producción y quita el panel del Designer. Sin esa variable, un build publicado sigue siendo prototipo. No hay deploy ni CI configurados.

## 6. Pendientes para Desarrollo

**Integración**

- Implementar los adapters en `src/prototype/ports/production.ts`.
- Trasladar al backend las reglas de `ports/pp-batch.ts`.
- Conectar la cola de comunicaciones; el prototipo solo las marca como encoladas.
- Entregar a la modal quién recibió la tarea (prop `capi`).
- Definir permisos de Capi CX y Capi Ops; hoy la variante solo cambia la pantalla.

**Datos y reglas por confirmar**

- Calendario de días hábiles: hoy es lunes a viernes, sin feriados.
- Origen del enlace de Drive (`caso.urlDrive`); en el ejemplo abre la portada.
- Si el sistema guarda `condicion`, `motivoRechazo` y `solicitadoEn` de cada documento.
- Dónde queda el texto de «Otro motivo»: el tooltip no lo muestra.
- Origen de la nota de cada gestión (`notas`) y de `streakBoxKey`; las box keys del ejemplo son inventadas.
- Fuente de los contactos con el cliente (entidad `contacto`): hoy datos de ejemplo con los tipos de tarea del flujo del ejecutivo.
- Fuente de `fichaEnviada`, independiente de la aprobación de la ficha.
- Los elementos `pendingTi` del contrato.

**Deuda conocida**

- La etapa llega como texto y se reconoce por fragmentos (`pp-etapa.ts` y la advertencia de gestiones avanzadas en la modal). Conviene un código de etapa.
- Los nombres cortos de documentos y los iconos por tipo de escritura también dependen del texto.

Antes de producción, revisar `ai/PRODUCTION-CLEANUP.md`.
