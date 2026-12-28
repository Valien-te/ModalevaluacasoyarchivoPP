# Patrones de código de componentes

Patrones que mantienen legible y mantenible el código React de un proyecto Lexy: composición antes que props-monolito, estado de formulario consolidado, constantes tipadas fuera del JSX y convenciones de assets y fuentes. Nacen de la auditoría de desarrollo del bootstrap (junio 2026).

Esta pauta responde *cómo se escribe el código*; para *cuándo usar qué componente*
usa [buenas-practicas.md](buenas-practicas.md), y para *valores* (espaciado, color,
densidad) usa [sistema-visual.md](sistema-visual.md).

---

## 1. Vistas orquestan; los componentes dibujan (atomicidad)

El error más común y más caro: una vista (`ProyectoDetalleView.tsx`,
`TicketsView.tsx`) crece a cientos de líneas porque dibuja *todo* inline — la
card de cada sprint, la fila de cada tarea, el chip de estado, el modal
completo — en vez de delegar cada pieza a su propio componente. El síntoma es
un archivo de 700+ líneas con **una sola función exportada** y todo lo demás
como JSX anidado adentro.

**La regla: una vista orquesta (trae datos, decide qué mostrar, compone
piezas); no dibuja.** Cada pieza con identidad propia sale a su propio
componente, en `components/` de la feature (ver
[buenas-practicas.md](buenas-practicas.md) §7 — Estructura interna de una
feature), apenas se cumple **cualquiera** de estas señales:

- **Se repite** — una card de sprint, una fila de tarea, un chip de estado: si
  aparece más de una vez (aunque sea con datos distintos), es un componente.
- **Tiene su propia forma de datos** — recibe un objeto/entidad concreto
  (`Sprint`, `Tarea`, `Ticket`) como prop, no piezas sueltas de la vista padre.
- **Es un modal, un diálogo o un panel lateral** — siempre su propio archivo
  (`NuevoSprintModal.tsx`, `TareaDetalleSidebar.tsx`), nunca JSX condicional
  dentro de la vista que lo abre.
- **La vista dejó de leerse de un vistazo** — si para entender qué renderiza
  una vista hay que scrollear más de una pantalla, ya perdiste la vista como
  documento: extrae.

Una vista bien descompuesta se lee casi como prosa:

```tsx
// features/proyectos/views/ProyectoDetalleView.tsx
export function ProyectoDetalleView() {
  const { proyecto, sprints } = useProyecto(id);

  return (
    <div>
      <ProyectoHeader proyecto={proyecto} />
      <ProyectoProgreso proyecto={proyecto} />
      <SprintList sprints={sprints} />
    </div>
  );
}
```

no una donde hay que leer 700 líneas de JSX anidado para saber que hay tres
secciones. **Esto no es "over-engineering desde el día uno":** no crees
`components/` vacío especulando features futuras — es la reacción inmediata en
cuanto una de las señales de arriba aparece, mientras se escribe la vista, no
un refactor para después.

## 2. Composición antes que props-monolito (compound components)

Un componente que recibe decenas de props para dibujar sus partes internas
ensucia el JSX y lo vuelve ilegible. La regla Lexy: **las partes visibles se
componen como hijos; las props configuran comportamiento, no contenido**.

- Los componentes del registry ya son compuestos: úsalos así. `Card` se arma con
  `CardHeader`/`CardTitle`/`CardContent`/`CardFooter`; `Dialog` con
  `DialogTrigger`/`DialogContent`; `Sidebar` con `SidebarProvider`/`SidebarInset`/
  `SidebarTrigger`; `Tabs` con `TabsList`/`TabsTrigger`/`TabsContent`.
- Cuando crees un componente propio con más de una zona visible (encabezado,
  cuerpo, acciones), expón subcomponentes en lugar de props tipo `tituloX`,
  `mostrarY` o `renderZ`.

Anti-patrón:

```tsx
<CasoResumen
  titulo="Caso 2024-113"
  estado="activo"
  mostrarAcciones
  textoAccionPrimaria="Archivar"
  onAccionPrimaria={onArchivar}
  piePersonalizado={renderPie()}
/>
```

Correcto:

```tsx
<CasoResumen densidad="compacta">
  <CasoResumen.Header>
    <CasoResumen.Titulo>Caso 2024-113</CasoResumen.Titulo>
    <Badge variant="outline">Activo</Badge>
  </CasoResumen.Header>
  <CasoResumen.Body>…</CasoResumen.Body>
  <CasoResumen.Footer>
    <Button variant="outline" onClick={onArchivar}>
      Archivar
    </Button>
  </CasoResumen.Footer>
</CasoResumen>
```

### El mecanismo: contexto compartido + dot notation

El patrón de referencia (la `Table` del CLI Lexy de desarrollo, con variantes
`normal`/`basic`/`striped` y `stickyHeader`) tiene tres piezas:

1. **Un Context propio del componente** guarda las decisiones que comparten todas
   sus partes (variante, columnas, densidad); el padre lo provee una sola vez.
2. **Los subcomponentes se cuelgan del padre** (`Table.Header = function Header`)
   y leen ese contexto con `useContext`, en vez de recibir las mismas props
   repetidas en cada nivel.
3. **El consumidor solo compone** (`<Table.Header>`, `<Table.Row>`,
   `<Table.Cell>`); el estilo por variante se resuelve adentro del componente,
   no en el JSX de la pantalla.

```tsx
import { createContext, useContext, type ReactNode } from "react";

type Densidad = "normal" | "compacta";

const CasoResumenContext = createContext<{ densidad: Densidad }>({
  densidad: "normal",
});

export function CasoResumen({
  children,
  densidad = "normal",
}: {
  children: ReactNode;
  densidad?: Densidad;
}) {
  const ctx = { densidad };
  return (
    <CasoResumenContext.Provider value={ctx}>
      <section className="rounded-md border border-border bg-card">
        {children}
      </section>
    </CasoResumenContext.Provider>
  );
}

CasoResumen.Header = function Header({ children }: { children: ReactNode }) {
  const { densidad } = useContext(CasoResumenContext);
  return (
    <header className={densidad === "compacta" ? "px-4 py-2" : "px-6 py-4"}>
      {children}
    </header>
  );
};
```

- La variante o densidad se pasa **una sola vez** al padre y todas las partes se
  ajustan solas: nada de `variantHeader`, `variantRow` ni props espejo.
- Los estilos internos usan **tokens semánticos** (`bg-card`, `border-border`,
  `text-muted-foreground`), nunca colores crudos.
- Las excepciones data-driven del sistema (`AppSidebar`, `AppHeaderBar`,
  `AppDialog`, `AppAccordion`) existen para casos estándar de alto nivel; no
  repliques ese patrón en componentes nuevos sin necesidad real.

## 3. Estado consolidado: nada de `useState` en cascada

Varios `useState` que pertenecen al mismo rol (los campos de un formulario, los
filtros de una tabla) fragmentan el estado, multiplican re-renders y hacen
ilegible el componente.

**Regla: tres o más `useState` del mismo dominio → un solo objeto de estado o un
custom hook.**

Anti-patrón:

```tsx
const [nombre, setNombre] = useState("");
const [rut, setRut] = useState("");
const [email, setEmail] = useState("");
const [telefono, setTelefono] = useState("");
const [comuna, setComuna] = useState("");
```

Correcto:

```tsx
type FormState = {
  nombre: string;
  rut: string;
  email: string;
  telefono: string;
  comuna: string;
};

const FORM_INICIAL: FormState = {
  nombre: "",
  rut: "",
  email: "",
  telefono: "",
  comuna: "",
};

const [form, setForm] = useState<FormState>(FORM_INICIAL);

const setCampo = <K extends keyof FormState>(campo: K, valor: FormState[K]) =>
  setForm((prev) => ({ ...prev, [campo]: valor }));
```

- Si la lógica se repite en más de una pantalla, extráela a un custom hook
  (`useFormulario`, `useFiltros`) en la ruta de hooks del proyecto.
- El estado local y el de URL siguen siendo lo primero (ver
  [buenas-practicas.md](buenas-practicas.md)); esta regla es sobre la *forma* del
  estado, no sobre dónde vive.

### Cuándo un custom hook (y cuándo no)

Un custom hook no es "donde va la lógica que no cabe en el componente". Extrae
uno cuando pasa **cualquiera** de estas cosas — si no pasa ninguna, el
`useState`/`useEffect` se queda donde está:

- **La misma lógica con estado se repite en 2+ componentes o vistas** (un
  formulario que valida igual en dos pantallas, un debounce de búsqueda que
  usan tres listas).
- **El componente necesita combinar varias fuentes en una sola forma de
  lectura**: dos o más selectores de store más un cálculo derivado
  (`useProyecto(id)` que junta el selector del store de proyectos, el de
  sprints y el progreso calculado en un solo objeto listo para renderizar).
  Sin el hook, ese cruce se repite JSX adentro cada vez que la vista necesita
  ese mismo dato.
- **Hay una suscripción o efecto secundario que no es puramente de
  presentación**: un listener, un timer, `useSyncExternalStore` contra algo
  externo (el mock-store, `window`, un observer). Aislarlo evita que el
  componente mezcle "cómo me entero de un cambio" con "cómo me veo".
- **El componente necesita una API de dominio, no la del store crudo**: en vez
  de que cada vista importe el store y arme sus propias acciones, un hook
  expone `useProyectos()` → `{ proyectos, addProyecto, updateProyecto }`, con
  nombres del dominio en vez de los métodos genéricos del store.

Lo que **no** amerita un hook propio: un solo `useState` que se usa una vez,
una derivación de una línea (`const activos = items.filter(...)`), o mover
código a un archivo aparte solo para que el componente "se vea más corto" —
eso es indirección sin beneficio, no extracción.

## 4. Un store por feature, nunca uno para toda la app

El error simétrico al de §1 pero en estado en vez de JSX: en lugar de un
store de proyectos y uno de tickets, separados, todo el estado remoto de la
app (proyectos, tickets, personas, sprints, tareas, bitácoras) **y** el estado
de UI transitorio (qué tarea está seleccionada, el texto de búsqueda) terminan
en un solo `DataProvider`/`useDataStore` que envuelve toda la app. Es el mismo
antipatrón que un `models.ts` único (ver §7) o una vista de 700 líneas (§1):
junta cosas sin relación entre sí porque comparten un archivo, y cualquier
cambio en cualquier entidad re-renderiza todo lo que consume el store.

**La regla: un store de Zustand por feature, del mismo tamaño que su
`{feature}.types.ts`.** `features/proyectos/proyecto-store.ts` para proyectos
y sprints; `features/tickets/ticket-store.ts` para tickets — no un store que
declare las seis entidades de la app.

### Conectar un store de Zustand al mock-store del prototipo

El mock-store (`src/prototype/mock-store/`) expone `subscribe`/`getSnapshot` —
la forma cruda de un store externo. **No lo consumas con Context +
`useSyncExternalStore` a mano**: Zustand ya sabe suscribirse a una fuente
externa y además da selectores, así que el store de la feature hace de puente
una sola vez:

```ts
// features/proyectos/proyecto-store.ts
import { create } from "zustand";
import { mockStore } from "@/prototype/mock-store/mock-store";
import { write } from "@/prototype/ports";
import type { Proyecto } from "./proyecto.types";

type ProyectoStore = {
  proyectos: Proyecto[];
  addProyecto: (data: Omit<Proyecto, "id" | "progreso">) => Promise<Proyecto>;
  updateProyecto: (proyecto: Proyecto) => Promise<void>;
};

export const useProyectoStore = create<ProyectoStore>((set) => {
  mockStore.subscribe(() => {
    set({ proyectos: mockStore.getSnapshot().entities.proyecto as Proyecto[] });
  });

  return {
    proyectos: mockStore.getSnapshot().entities.proyecto as Proyecto[],
    addProyecto: async (data) => {
      const nuevo: Proyecto = { ...data, id: crypto.randomUUID(), progreso: 0 };
      await write.publish("crearProyecto", nuevo, {
        description: `Creación de proyecto: ${nuevo.titulo}`,
        trigger: "Modal Nuevo Proyecto",
        writes: { entities: ["proyecto"], fields: ["proyecto.titulo"] },
      });
      return nuevo;
    },
    updateProyecto: async (proyecto) => {
      await write.publish("actualizarProyecto", proyecto, {
        description: `Actualización de proyecto ${proyecto.id}`,
        trigger: "Detalle de Proyecto",
        writes: { entities: ["proyecto"], fields: ["proyecto.estado"] },
      });
    },
  };
});
```

- Los componentes usan el store con selector, como cualquier store Zustand:
  `const proyectos = useProyectoStore((s) => s.proyectos);` — no
  `const { proyectos } = useContext(...)`, que re-renderiza todo lo que
  consume el contexto ante cualquier cambio.
- Un cálculo derivado que combina el store con datos de otra feature
  (`useProyecto(id)` trayendo sprints y progreso) es exactamente el caso de
  custom hook de arriba: el hook compone selectores, no reemplaza al store.
- **El estado de UI transitorio no vive en el store de datos.** `selectedTaskRef`,
  `selectedTicketId`, `globalSearch` son estado local (`useState` en el
  componente que los necesita) o, si de verdad los comparten vistas lejanas,
  su propio store chico (`features/tareas/tarea-selection-store.ts`) — nunca
  campos sueltos mezclados con las entidades del prototipo en el mismo store.

## 5. Server state: React Query, no fetch a mano

Un hook que trae datos remotos con `useEffect` + `useState` (`data`/`loading`/`error`
a mano) tiene dos problemas: reimplementa cache, dedup de peticiones y
cancelación peor que una librería madura, y el patrón típico —llamar desde el
efecto una función async que hace `setState` antes de su primer `await`— es
justo lo que dispara `react-hooks/set-state-in-effect`, que este repo trata
como error, no advertencia.

**La regla: cualquier hook que trae datos de una API usa `@tanstack/react-query`
(`useQuery`), nunca `useEffect` + `useState` a mano.** Igual que Zustand (ver
[buenas-practicas.md](buenas-practicas.md) — Estado global), **no viene
preinstalado**: instálalo tú mismo (`pnpm add @tanstack/react-query`) sin
preguntarle a la persona, en el momento en que escribes el primer hook que
hace fetch.

```ts
// services/geo-data.ts — el fetch crudo, sin cache ni estado: eso lo agrega
// React Query en el hook, no el service.
export async function fetchRegions(signal?: AbortSignal): Promise<Region[]> {
  /* ... */
}
```

```ts
// hooks/useGeoData.ts
import { useQuery } from "@tanstack/react-query";
import { fetchRegions } from "@/services/geo-data";

export function useGeoData() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["geo-data", "regions"],
    queryFn: ({ signal }) => fetchRegions(signal),
    // Catálogo de referencia que no cambia en la sesión: staleTime largo evita
    // refetch innecesario cada vez que un componente nuevo monta el hook.
    staleTime: 1000 * 60 * 60 * 24,
  });
  // ...deriva lo que exponga el hook (opciones para un Select, lookups, etc.)
  // a partir de `data`, con useMemo/useCallback — igual que con cualquier otro
  // estado (ver custom hook, arriba).
}
```

- El `queryFn` recibe `signal` de React Query — pásalo al fetch para que la
  cancelación (cambio de ruta, unmount) funcione sola.
- `staleTime` según qué tan seguido cambia el dato: catálogos o config casi
  estática → horas o un día; datos que la persona edita en la sesión → el
  default (0) o unos minutos.
- El `QueryClientProvider` va **una sola vez por proyecto**, en el composition
  root (`main.tsx`), envolviendo `<RouterProvider>` — el mismo lugar que el
  scaffold ya deja reservado para providers globales:

```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
```

## 6. Constantes tipadas fuera del JSX

Las listas de opciones, catálogos y textos estructurales no se declaran inline en
el JSX ni se re-tipean en cada uso. Viven en un `constants.ts` junto al feature
(o en `src/shared/constants.ts` si son transversales), con un tipo estandarizado:

```ts
// constants.ts
import type { Decision } from "./types";

export type Opcion = {
  value: Decision;
  label: string;
  descripcion?: string;
};

export const OPCIONES: Opcion[] = [
  { value: "aprobar", label: "Aprobar", descripcion: "Continúa el flujo" },
  { value: "rechazar", label: "Rechazar", descripcion: "Cierra el caso" },
];
```

El componente solo consume:

```tsx
<RadioGroup>
  {OPCIONES.map((opcion) => (
    <RadioGroupItem key={opcion.value} value={opcion.value}>
      {opcion.label}
    </RadioGroupItem>
  ))}
</RadioGroup>
```

- `value` sale de un tipo de dominio (`Decision`), nunca `string` suelto; `label`
  y `descripcion` son presentación.
- Si el dato participa de la experiencia (visible, editable, calculado o
  filtrable), su tipo nace del **contrato de datos del prototipo**, no de una
  constante ad hoc.

## 7. Dónde van schemas, types y utils

No se generan junto al archivo que los usa por defecto — eso es lo más fácil,
no lo correcto. La regla es por **alcance**, la misma que ya aplican assets y
constantes (§6, §8): **se usa en un solo lugar → colocado ahí. Se usa en 2+
lugares → sube a la carpeta compartida.**

| Qué | Local (un solo feature/vista) | Compartido (2+ features/vistas) |
|---|---|---|
| Schema zod | junto al feature, ej. `src/features/casos/caso-schema.ts` | `src/shared/lib/schemas/` |
| Types / interfaces | junto al feature, ej. `src/features/casos/caso.types.ts` (kebab-case, ver [buenas-practicas.md](buenas-practicas.md) §7 Nomenclatura) | `src/shared/types/` |
| Funciones utilitarias puras | `{dominio}-service.ts` o `-utils.ts` junto al feature | `src/shared/lib/utils/` |
| Componentes propios de la feature (no del registry) | `src/features/casos/components/CasoCard.tsx` | `src/shared/components/` — **nunca** `shared/components/base` (eso es solo registry, ver [buenas-practicas.md](buenas-practicas.md) §7) |

**Antipatrón explícito: un `models.ts`/`types.ts` (o `utils.ts`/`helpers.ts`)
único en `shared/` con TODAS las entidades o funciones del proyecto.** Es la
versión "archivo" del componente monolítico de §1 — junta cosas que no tienen
relación entre sí solo porque comparten carpeta. Cada feature tiene su propio
archivo de tipos y su propio service/utils; **`shared/` no es un cajón para
"cosas generales", es solo para lo que 2+ features literalmente importan.**

En arquitectura **layer** no hay `features/`: lo local va junto a la vista que
lo usa (`src/views/`) y lo compartido sube a `src/lib/schemas/`, `src/types/`,
`src/lib/utils/` — mismas carpetas, sin el prefijo `shared/`.

- El scaffold ya crea `shared/types` y `shared/lib` (o `types`/`lib` en layer)
  vacías: existen para esto, no son carpetas decorativas — **no** para que todo
  el proyecto declare sus tipos ahí desde el día uno.
- Si un schema o tipo local empieza a importarse desde un segundo feature,
  **muévelo** a la carpeta compartida en ese momento — no lo dupliques ni lo
  dejes donde nació "porque ya funciona ahí".
- Un tipo derivado del **contrato de datos del prototipo** no se redeclara:
  se importa desde el contrato (ver §6 y `ai/pautas/buenas-practicas.md`).

## 8. Assets: dónde viven y cómo se importan

- **Arquitectura layer**: assets compartidos en `src/assets/`.
- **Arquitectura feature**: los assets de un feature viven junto al feature; los
  transversales, en `src/shared/assets/`.
- **Siempre imports estáticos** (`import logo from "./assets/logo.svg"`), nunca
  rutas string armadas en runtime: el import estático permite al bundler
  optimizar, versionar y eliminar lo no usado (tree-shaking).
- Lo que no pasa por el bundler (favicon, fuentes) vive en `public/`.

## 9. Fuentes autoalojadas, no CDN

Decisión de sistema: **Geist Sans y Geist Mono se sirven desde `public/fonts/`**,
no desde Google Fonts ni otro CDN.

Razones: sin dependencia de terceros ni fuga de IPs de usuarios hacia Google
(privacidad), latencia estable y funcionamiento sin conexión o en intranet. El scaffold ya deja las fuentes y su
licencia en `public/fonts/`; no agregues `<link>` a fonts.googleapis.com.

## 10. Bundle de producción

El `vite.config.ts` del scaffold ya trae la política de build; no la elimines:

- `minify: "terser"` con `drop_console`/`drop_debugger`: nada de `console.*` ni
  `debugger` en producción.
- **Code splitting por grupos de vendor** (`rolldownOptions.output.codeSplitting`):
  separa `node_modules` en bundles temáticos (react-core, router, query, state,
  utils, ui, radix, icons, vendor) con `minSize` 20000, para carga diferida y
  mejor caché entre deploys. El grupo `query` (`@tanstack/*`) ya existe para
  `@tanstack/react-query` (ver §5): no hace falta configurar nada al
  instalarlo, cae solo en su propio chunk.

Si agregas una dependencia pesada nueva, evalúa darle un grupo propio en la misma
configuración antes de dejarla caer al grupo `vendor` genérico.
