# Buenas prácticas de implementación Lexy

Reglas de oficio accionables: cuándo usar qué componente, cómo armar formularios,
qué estados son obligatorios y qué anti-patrones evitar. Heredan principios de
Fluent, Material y Apple HIG, aterrizados al registry Lexy y a React.

Esto responde *cuándo y cómo*. Para *valores* (espaciado, color, densidad) usa
[sistema-visual.md](sistema-visual.md); para *layouts completos* usa [recetas-layout.md](recetas-layout.md).

---

## 1. Elegir el componente correcto

**Antes de escribir un `<div>`/`<span>` con clases para dibujar algo, revisa esta
tabla.** Estos patrones parecen "un detalle chico, más rápido a mano" y por eso
son los que más se reinventan — pero el registry ya los resuelve, con
accesibilidad y variantes incluidas:

| Lo que se te pide dibujar | No lo hagas a mano con | Usa |
|---|---|---|
| Iniciales de una persona en un círculo | `<div className="rounded-full ...">AB</div>` | `Avatar` + `AvatarFallback` |
| Chip/pill de estado, área o urgencia | `<span className="rounded-full px-2 border ...">` | `Badge`, `Tag` o `StatusDot` (según si lleva punto de color, borde o es removible) |
| Barra de progreso | `<div className="h-2 bg-... rounded-full">` con un `style={{width}}` | `Progress` |
| Spinner de carga | SVG o CSS animado a mano | `Spinner` |
| Placeholder mientras carga | `<div className="animate-pulse bg-...">` | `Skeleton` |
| Tooltip / texto al hover | `title="..."` del HTML o div posicionado a mano | `Tooltip` |
| Contador/badge numérico (notificaciones) | `<span className="rounded-full text-xs">` | `CounterBadge` |
| Menú contextual o de opciones | `<div>` posicionado con `onClick` afuera | `DropdownMenu` o `Menubar` |

Si dudas si algo ya existe, **`npx @lexycl/create-lexy@latest view --list` primero
— siempre, no solo cuando "no se te ocurre nada"**: revisar toma segundos,
reescribir un componente con peor accesibilidad y sin las variantes del sistema
cuesta mucho más. Instalar un componente que termina sin usarse no cuesta nada;
reinventar uno que ya existía sí. Solo si `view` confirma que ninguno cumple, o
si el instalado necesita un ajuste real (edítalo, no lo dupliques), se justifica
código propio.

- **`Card` vs continuidad.** Usa `Card` para agrupar contenido independiente que se
  consulta como unidad (un resumen, un item de lista). **No** envuelvas cada sección
  de un formulario en una card: rompe la continuidad de lectura. En CRM, prefiere
  superficie plana y tablas antes que muchas cards compitiendo.
- **`Dialog` vs `Sheet` vs página.**
  - `Dialog`: confirmación o tarea corta y focal que no debe perder el contexto detrás.
  - `Sheet`: panel lateral para detalle o edición sin abandonar la lista (típico CRM).
  - Página: flujos largos, multi-paso o que merecen URL propia. No metas un wizard
    completo en un dialog.
- **Tabla vs lista.** Tabla cuando comparas registros por las mismas columnas
  (escaneo en diagonal, CRM). Lista cuando cada item es heterogéneo o se lee como
  bloque. No uses tabla para dos campos; no uses cards para 200 filas.
- **`Tabs` vs secciones.** Tabs para categorías pares que no se necesitan ver a la
  vez. Si el usuario debe comparar o leer todo en orden, usa secciones apiladas.
- **Botones.** `default` = acción primaria (una sola por vista/sección),
  `secondary`/`outline` = secundarias, `ghost` = terciarias o de baja jerarquía,
  `link` = navegación inline, `destructive` = solo acciones que borran o revierten.
- **Data-driven antes que primitivas.** Para sidebar, header, diálogo estándar y
  acordeón usa `AppSidebar`, `AppHeaderBar`, `AppDialog` y `AppAccordion` (les
  pasas datos y componen solos); para una app interna completa parte de
  `SidebarProvider` + `AppSidebar` + `SidebarInset` (receta 7). Las primitivas
  (`Sidebar`, `HeaderBar`, `Dialog`, `Accordion`) quedan para composiciones a
  medida que el wrapper no cubre.
- **Listas largas.** Usa `Pagination` antes de renderizar cientos de filas o
  cortar la lista arbitrariamente. `ScrollArea` es para desborde controlado de
  paneles internos (no reemplaza el scroll de página ni la paginación).
- **Fechas.** Campo de fecha en formulario = `DatePicker`; selección visual de
  rango o navegación por mes = `Calendar` directo.
- **`Separator` solo cuando es estrictamente necesario.** Prefiere el espaciado y la
  agrupación (grid 8pt, fondos `card`, encabezados) para separar; el divisor es el
  último recurso, no el primero. Úsalo únicamente para un corte jerárquico real
  (p. ej. entre secciones de un menú o grupos de acciones), nunca entre cada
  elemento de una lista ni para decorar. Por defecto, **no agregues divisores**: si
  el layout se entiende sin ellos, déjalo sin ellos.

## 2. Formularios

- **`Label` siempre**, asociado con `htmlFor`/`id`. El placeholder **no** reemplaza al
  label: es un ejemplo o instrucción de acción.
- **Una columna por defecto.** Empareja campos (`grid grid-cols-2`) solo si se
  responden juntos y ayuda a escanear (ej. ciudad/región).
- **Agrupa con `fieldset`/`legend`** los campos de una misma decisión. El `legend`
  puede ir `sr-only` si el título visible ya lo cubre.
- **Validación en el momento correcto:** valida al salir del campo (`onBlur`) o al
  enviar, no en cada tecla. El error va **junto al campo**, dice qué pasó y cómo
  corregir, en tono neutro (ver [ux-writing.md](ux-writing.md)).
- **Estados del control:** marca inválido con `aria-invalid` (el `Input` ya lo
  estiliza), deshabilita con motivo, y en envío usa estado `loading` en el botón sin
  bloquear toda la pantalla.
- **Obligatorios:** indícalos de forma consistente y accesible, no solo con un
  asterisco suelto. Orden de tabulación = orden visual y de lectura.
- **No pierdas trabajo:** confirma antes de descartar cambios; preserva lo escrito
  ante un error de red.

## 3. Estados obligatorios (regla, no opción)

Toda vista que depende de datos resuelve **los cuatro**:

1. **Loading** — `Skeleton` con la forma del contenido real cuando el layout es
   conocido; `Spinner` solo para esperas puntuales sin layout (acción de botón,
   envío). Marca `aria-busy`/`aria-live`.
2. **Empty** — usa el componente `Empty` (título + descripción + acción): explica
   por qué está vacío y ofrece la acción de salida (ej. «Crear primer caso»). Un
   vacío sin acción es un callejón.
3. **Error** — di qué falló y ofrece reintentar; no escondas el error ni muestres
   datos a medias.
4. **Contenido** — el estado normal.

Éxito puntual (guardado, envío) → `Toast` con el siguiente paso, no un estado de
página. Ver receta 6 en [recetas-layout.md](recetas-layout.md).

## 4. Feedback y motion

- **Feedback inmediato.** Toda acción confirma su resultado: cambio de estado,
  toast, o transición. Nunca dejes al usuario sin saber si algo pasó.
- **No bloquees sin progreso.** Operación > ~400 ms muestra loading (botón, skeleton
  o barra). Para listas, prefiere optimistic UI solo si puedes revertir con claridad.
- **Motion corto y con propósito** (120–200 ms, sobre `opacity`/`transform`) y
  respeta `prefers-reduced-motion`. Detalles en [sistema-visual.md](sistema-visual.md). El movimiento
  nunca es la única señal de un cambio.

## 5. Densidad y responsive

- **Móvil primero en cliente; desktop primero en CRM** (el trabajo intensivo vive en
  pantallas grandes), pero ambos deben degradar con dignidad.
- **Qué colapsa:** en móvil, tablas densas pasan a lista o scroll horizontal
  controlado; toolbars apilan; sidebars se vuelven `Sheet`. No escondas acciones
  frecuentes, esconde detalle secundario.
- **Target táctil mínimo** ~44×44 px en superficies touch: usa `size='default'`
  (`h-10`) en cliente; reserva `sm` para toolbars de CRM con mouse.
- **Texto fluido:** no fijes alturas que rompan con texto más largo o zoom; respeta
  reflow hasta 200%.

## 6. React y código

- **Composición sobre props booleanas.** Prefiere componer (`Card` + contenido) antes
  que un mega-componente con diez flags. Si acumulas `isX`, `hasY`, `showZ`, divide.
- **Respeta la API del registry.** Usa las variantes que expone el componente
  (`variant`, `size`, `tone`); no sobreescribas su estructura con `className` que
  rompa su comportamiento. Extiende vía `className` con `cn()`, no clonando estilos.
- **No reinventes lo que existe.** Antes de crear un control, busca en
  `lexy-ai-manifest.json`. Si falta, créalo siguiendo los patrones del proyecto.
- **`cn()` para clases condicionales**, nunca concatenación de strings con template
  literals sueltos.
- **Nunca `any`.** El lint lo marca como error (no un warning que se puede
  ignorar), pero no esperes a que falle: es una señal de que falta modelar el
  dato, no un atajo válido para ir rápido. La alternativa según el caso:
  - Dato externo de forma desconocida (payload de `read.load`, respuesta de
    API) → `unknown` y angosta con un parse de zod (`z.infer` da el tipo),
    nunca un cast a `any` para silenciar el error.
  - Función/hook genérico que acepta varias formas → un genérico (`<T>`), no
    `any` ni `as any` para forzar el tipo de retorno.
  - `catch (error)` → `error` ya es `unknown` en TS moderno; angosta con
    `instanceof Error` antes de leer `.message`.
  - Prop que "todavía no se sabe" → modélala igual, aunque sea un tipo chico
    (`Record<string, string>`, un union literal) — `any` no es un placeholder
    válido ni siquiera temporalmente.
  - Tercero sin tipos → un `.d.ts` local con la forma mínima que se usa, no
    `any` en el punto de uso.
- **Keys estables** en listas (id real, no índice cuando el orden cambia).
- **Sin estado derivado.** No guardes en estado lo que puedes calcular en render;
  evita efectos que solo sincronizan props con estado.
- **Accesibilidad en el código:** HTML semántico, un `main`, landmarks, headings sin
  saltos, foco visible, `aria-label` en botones solo-icono. Ver
  [arquitectura-informacion-ux.md](arquitectura-informacion-ux.md).

## 7. Convenciones de código (biblia front-end)

### Arquitectura del proyecto

La arquitectura no se elige por gusto técnico sino por la **forma del producto**
(el mismo criterio que usa la TUI de `create-lexy`, en `projectShape.ts`) — y es
**solo una decisión de organización de carpetas**, no de si hay routing:

| Forma del producto | Arquitectura |
|---|---|
| Pocas vistas, sin secciones de negocio separadas (landing, formulario, flujo corto) | **layered** (`src/components`, `src/views`…) |
| Varias secciones/dominios de negocio (dashboard, listados, detalle) | **feature** (`src/features`, `src/app`…) |

Un flujo de 3 pasos con URL propia por paso sigue siendo **layered** (no son
secciones de negocio distintas); un dashboard con una sola sección puede ser
**feature** si ya se anticipa que va a sumar más. Si el proyecto crece a varias
secciones estando en layered, esa es la señal para migrar a feature.

**El router es el estándar en cualquier arquitectura, siempre** — react-router
en modo **data router**, nunca `<Routes>`/`<Route>` inline ni `<BrowserRouter>`
en `main.tsx`. Lo único que cambia entre arquitecturas es la carpeta raíz
(`src/app` en feature, `src/views` en layered — `paths.app` en `.lexy`):

No hay `App.tsx`: `main.tsx` **es** el composition root. Piezas, cada una con
una responsabilidad fija — no se colapsan entre sí:

- **`main.tsx`** — `createRoot(...).render(<StrictMode><RouterProvider
  router={router} /></StrictMode>)`. Es donde van los providers/contexts
  globales del proyecto (theme, query client, i18n…), envolviendo
  `RouterProvider`. No lleva `<BrowserRouter>` (lo resuelve
  `createBrowserRouter`) ni conoce rutas.
- **`{app}/router/Router.tsx`** exporta `router`, construido con
  `createBrowserRouter([...])`. Cada rama que agrupa rutas reales lleva su
  propio `errorElement` — nunca queda una sección de la app sin manejo de
  error. Las vistas nuevas se agregan como children ahí.
- **`{app}/RootLayout.tsx`** — envuelve `Layout` por **composición JSX**
  (`element: <RootLayout><Layout /></RootLayout>`), no como un nivel de ruta
  propio. Es donde vive lo que debe sobrevivir a un reemplazo del Layout de
  negocio (la burbuja del Designer del prototipo; un futuro `AuthProvider`).
  Componente propio en su archivo — nunca una función inline dentro de
  `Router.tsx`.
- **`{app}/Layout.tsx`** — el **Layout de negocio**: recibido como `children`
  de `RootLayout`, renderiza sus rutas hijas con `<Outlet />`. El scaffold
  trae un `Layout.tsx` mínimo (pasa-manos); instalar un layout real
  (`add crm-app-layout`) lo reemplaza en el mismo lugar, en cualquier
  arquitectura — y como `RootLayout` envuelve por fuera, ese reemplazo nunca
  se lleva puesta la burbuja del Designer.
- **`{app}/Home.tsx`** (u otra vista índice) — como cualquier vista, en su
  propio archivo. Nunca un componente inline dentro de `Router.tsx`.

Todo vive en `{app}` (`src/app` en feature, `src/views` en layered — `paths.app`
en `.lexy`), nunca junto a las vistas de negocio: no son vistas, son el
cascarón de la app.

```tsx
// {app}/router/Router.tsx
export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <RootLayout>
        <Layout />
      </RootLayout>
    ),
    children: [
      {
        errorElement: <ErrorPage />,
        children: [{ path: "casos/:id", element: <CasoDetalle /> }],
      },
    ],
  },
]);
```

- **React Compiler** está activo en ambas arquitecturas (memoización automática
  vía babel en `vite.config.ts`): no agregues `useMemo`/`useCallback`
  defensivos: confía en el compilador y reserva la memoización manual para
  casos medidos.

### Estructura interna de una feature (Colocación)

Una feature **no es una vista con anexos**: es un dominio de negocio completo, y
por dentro se organiza por **tipo de archivo**, igual que la raíz del proyecto —
nunca todo plano ni todo mezclado en un solo componente gigante.

```
src/features/proyectos/
├── views/               # pantallas completas — se montan en Router.tsx
│   ├── ProyectosView.tsx
│   └── ProyectoDetalleView.tsx
├── components/          # piezas propias de ESTA feature, no reusadas afuera
│   └── ProyectoCard.tsx
├── hooks/
│   └── useProyecto.ts
├── proyecto-service.ts   # llamadas/lógica de datos de la feature
├── proyecto-type.ts      # tipos de dominio (o z.infer del schema)
└── index.ts              # barrel: API pública hacia otras features
```

En **layered** no hay `features/`: la misma separación por tipo va a nivel de
proyecto (`src/views/`, `src/components/`, `src/hooks/`, `src/lib/`, `src/types/`)
— la señal de que una vista necesita su propia carpeta interna (`views/`,
`components/` dentro de ella) es que **acumula piezas propias que nadie más usa**;
si eso pasa en layered, es la señal de que el proyecto creció y toca migrar a
feature (ver arriba).

Cuatro reglas explícitas — cada carpeta de la feature tiene un solo trabajo, y
**cada una es tan obligatoria como las otras**, no solo `components/`:

- **`views/` es obligatoria si la feature tiene más de una pantalla.** Las
  vistas nunca quedan sueltas en la raíz de la feature (`features/proyectos/
  ProyectosView.tsx` ❌) — van en `features/proyectos/views/ProyectosView.tsx`.
- **`shared/components/base` no es "donde van los componentes nuevos".** Ahí
  solo vive lo que trae el registry Lexy (`create-lexy add`) — Button, Card,
  Table… Un componente que tú construyes para una feature (`ProyectoCard`,
  `TicketModal`) va en `features/{feature}/components/`, y solo sube a
  `src/shared/components/` (un nivel distinto de `shared/components/base`) si
  una segunda feature realmente lo necesita.
- **Los tipos no se juntan en un `models.ts`/`types.ts` único para todo el
  proyecto.** Cada feature declara los suyos en su propio archivo
  (`features/proyectos/proyecto.types.ts`, `features/tickets/ticket.types.ts`)
  — un archivo de tipos "central" con todas las entidades de la app es el
  mismo antipatrón que un componente gigante, solo que con `interface` en vez
  de JSX. Sube a `shared/types/` únicamente el tipo que 2+ features
  literalmente importan.
- **Un util/service que calcula algo del dominio de una feature vive en esa
  feature, no en `shared/lib/`.** Ejemplo real: una función que calcula la
  fecha tentativa de fin de un proyecto a partir de sus sprints es lógica de
  `proyectos`, no una utilidad genérica — va en
  `features/proyectos/proyecto-service.ts` (o `.../lib/`), nunca en
  `shared/lib/project-utils.ts`. `shared/lib/utils/` es para lo genérico de
  verdad: `cn()`, formateo de RUT, fechas — cosas sin opinión de dominio que
  cualquier feature podría necesitar.

Mismo criterio en las cuatro: **local a 1 lugar → colocado ahí; 2+ lugares →
sube** (ver [patrones-de-codigo.md](patrones-de-codigo.md) §7). Para *cuándo*
una pieza de una vista se gana su propio componente (antes de decidir dónde
ponerlo), ver [patrones-de-codigo.md](patrones-de-codigo.md) §1 — Vistas
orquestan, los componentes dibujan.

### Nomenclatura

| Qué | Convención | Ejemplo |
|---|---|---|
| Componentes y vistas | PascalCase | `Button.tsx`, `CasosDesk.tsx` |
| Hooks | `useX.ts` (camelCase con prefijo `use`) | `useCasos.ts`, `useIsMobile.ts` |
| Servicios y utils | kebab-case | `casos-service.ts`, `format-rut.ts` |
| Tipos (archivos) | kebab-case | `caso.types.ts`, `api-types.ts` |
| Variables y funciones | camelCase | `casosActivos`, `formatearPlazo()` |
| Borde back→front | `snake_case → camelCase` al recibir | `fecha_limite` → `fechaLimite` |

El mapeo `snake_case → camelCase` ocurre **una vez, en el borde** (el servicio que
consume la API); del servicio hacia adentro todo el front habla camelCase. No
dejes que el deletreo del backend se filtre a componentes o vistas.

### Estado global

- **Zustand es el estándar por defecto** para estado global (stores chicos,
  selectores, sin boilerplate). **No viene preinstalado** — a diferencia de
  `react-router`, que es base estructural del scaffold, un store es una
  decisión por feature. Instálalo tú mismo (`pnpm add zustand`) **sin
  preguntarle a la persona**, en el momento en que una feature cruza el umbral
  de abajo — es la misma autonomía que ya tienes para instalar dependencias de
  un componente del registry.
- **Umbral para instalarlo, sin pedir permiso:** el store de una feature va a
  tener **3 o más acciones** (`addProyecto`, `updateProyecto`, `addSprint`...)
  **o** el estado se comparte entre **2 o más vistas/componentes** que no son
  padre-hijo directo. Por debajo de eso, `useState` local alcanza.
- **Mientras no cruces el umbral, no niveles hacia arriba "por si acaso".**
  Y si lo cruzas, **zustand — nunca Context API "mientras tanto"**: no hay
  paso intermedio donde Context sea el store temporal antes de instalar
  zustand. Ver el antipatrón en la lista negra (§9) — es exactamente lo que
  se generó antes de esta regla.
- **Jotai** solo para casos genuinamente atómicos (muchas piezas de estado
  independientes y derivadas) — tampoco preinstalado, mismo criterio.
- **Redux** solo en escenarios complejos o legacy que ya lo usan; no para empezar.
- **No uses Context API para estado global.** Context es para inyección de
  dependencias de bajo cambio (tema, locale, usuario autenticado); como store
  re-renderiza árboles completos y no escala.
- **Un store por feature, nunca uno para toda la app.** `proyecto-store.ts` y
  `ticket-store.ts` separados, no un `useDataStore`/`DataProvider` único que
  mezcla todas las entidades del prototipo (proyectos, tickets, personas...)
  más el estado de UI transitorio (selección, búsqueda) en el mismo lugar —
  ver [patrones-de-codigo.md](patrones-de-codigo.md) §4, incluye cómo
  conectar el store al mock-store del prototipo con Zustand en vez de
  `Context` + `useSyncExternalStore` a mano.
- Antes de subir algo a un store global pregunta: ¿de verdad lo comparten vistas
  lejanas? El estado local (`useState`) y el de URL siguen siendo lo primero.

### Server state

- **`@tanstack/react-query` es el estándar por defecto** para datos que vienen
  de una API (no del mock-store del prototipo, que ya tiene su propio
  mecanismo). Mismo criterio que Zustand: **no viene preinstalado** —
  instálalo tú mismo (`pnpm add @tanstack/react-query`) **sin preguntarle a la
  persona**, en cuanto escribes el primer hook que hace fetch.
- **Nunca `useEffect` + `useState` a mano para traer datos remotos.** Además de
  reimplementar cache y cancelación peor que la librería, el patrón típico
  dispara `react-hooks/set-state-in-effect` (error del lint, no advertencia) —
  ver [patrones-de-codigo.md](patrones-de-codigo.md) §5, incluye el patrón
  completo (`useQuery`, `staleTime`, dónde va el `QueryClientProvider`).
- **El `QueryClientProvider` se agrega una sola vez**, en el composition root
  (`main.tsx`), no por cada hook que lo necesita.

### Validación

- **Zod es mandatorio en formularios**: el schema valida y **`z.infer` es la única
  fuente de verdad del tipado** — no declares a mano un tipo que duplica el schema.
- El componente `Form` del registry ya integra react-hook-form + zodResolver:
  instálalo con `create-lexy add form` (trae `zod` y `@hookform/resolvers`).
- Los mensajes de error viven en el schema, en español neutro que dice cómo
  corregir (ver [ux-writing.md](ux-writing.md)).
- El mismo criterio aplica al borde back→front: si parseas respuestas de API,
  valida con zod y deriva el tipo con `z.infer`.

### Barrels (index.ts)

- **Solo como API pública de una feature hacia afuera**: `features/casos/index.ts`
  exporta lo que otras features pueden consumir.
- **Dentro de una feature, imports directos al archivo hermano**
  (`./casos-service`, `./CasoCard`) — nunca a través del barrel propio (ciclos,
  bundles inflados, jumps de navegación).
- En arquitectura layer no hay barrels: se importa directo del archivo
  (`@/components/base/Button`).

## 8. Performance percibida

- **Lazy de vistas pesadas** (`React.lazy` + `Suspense`) con un fallback que respete
  el layout, no un salto en blanco.
- **Sin layout shift:** reserva espacio para imágenes (`width`/`height` o aspect),
  skeletons del tamaño final, y evita que el contenido «salte» al cargar.
- **Listas largas:** pagina o virtualiza antes de renderizar miles de filas.

## 9. Anti-patrones Lexy (lista negra)

No hagas esto, aunque «se vea bien»:

- **Eyebrow decorativo** (`PASO 1`, `CLIENTE`, `LEGAL TECH`) que repite el título o
  solo adorna. Solo si comunica estado, ubicación real o categoría que cambia la decisión.
- **Hero comercial en un intake o formulario.** Una ficha no es una landing.
- **Card envolviendo cada sección** de un formulario o cada fila de una tabla.
- **Color como único signo de estado.** Siempre acompaña con texto o icono.
- **Title Case** en UI. Usa sentence case (mayúscula solo inicial).
- **«¿Estás seguro?»** sin explicar la consecuencia concreta y cómo deshacer.
- **Emoji** en la interfaz: no son parte de la identidad Lexy.
- **Densidad sin jerarquía** en CRM: meter datos sin alineación ni agrupación no es
  eficiencia, es ruido.
- **Aire de cliente en una herramienta de trabajo** (y viceversa): confundir los dos
  mundos es el error más grave.
- **Esconder con progressive disclosure** costos, riesgos, plazos, errores
  bloqueantes o próximos pasos.
- **Context API como store global**, o un solo `DataProvider`/`useDataStore`
  para todas las entidades de la app (proyectos, tickets, personas... y el
  estado de UI transitorio en el mismo objeto), o tipos duplicando un schema
  de zod a mano: van contra las convenciones de la sección 7.
- **Fetch a mano** (`useEffect` + `useState` para `data`/`loading`/`error`) en
  vez de `@tanstack/react-query`: va contra las convenciones de Server state,
  arriba, y el lint lo rechaza (`react-hooks/set-state-in-effect`).

---

## Checklist antes de entregar

1. ¿El componente elegido es el correcto para la tarea (no card por defecto)?
2. ¿Una sola acción primaria por vista/sección?
3. ¿Formularios con `Label`, error junto al campo y orden de tab correcto?
4. ¿Resolviste loading, empty, error y contenido?
5. ¿Hay feedback de toda acción y nada bloquea sin progreso?
6. ¿Responsive: colapsa detalle, no acciones frecuentes; target táctil suficiente?
7. ¿Código accesible, semántico y respetando la API del registry?
8. ¿Ningún anti-patrón de la lista negra?
