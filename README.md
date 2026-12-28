# modalevaluarcasoyarchivopp

> Prototipo Lexy: modal para que Capi CX y Capi Ops resuelvan las gestiones de Protección Patrimonial con plazo de antecedentes vencido.

**Estado:** 🚧 En construcción
**Owner / Equipo responsable:** _(completar)_

---

## 1. ¿Qué es este proyecto?

Cuando vence el plazo para entregar antecedentes, el equipo revisa cada gestión del cliente y decide si extiende el plazo o la archiva (o archiva el caso completo). Flujo y reglas: `docs/modules.md`. Datos, integración y pendientes: `docs/architecture.md`.

## 2. Stack

| Ítem               | Detalle                                                    |
| ------------------ | ---------------------------------------------------------- |
| Framework          | React 19 + Vite                                            |
| Lenguaje           | TypeScript                                                 |
| Node               | `^20.19.0 \|\| >=22.12.0`                                  |
| Gestor de paquetes | pnpm                                                       |
| Bundler            | Vite 8 (Rolldown)                                          |
| State management   | Prototipo: mock-store interno (ver `docs/architecture.md`) |
| Testing            | `node:test` sobre el procesamiento de decisiones           |

> No asumas que este proyecto sigue la Biblia Frontend al 100% — puede tener
> excepciones puntuales. El detalle exacto vive en `docs/architecture.md`.

## 3. Links útiles

- **Repositorio:** (este)
- **Deploy:** `link`
- **Diseño (Figma):** `link`
- **Backlog / tablero:** `link a la Tarjeta, Maqueta o Lucidteca.`
- **Documentación de arquitectura de este proyecto:** `docs/architecture.md`
- **Mapa de módulos/features:** `docs/modules.md`
- **Convenciones generales de la empresa:** `link a la biblia frontend`

## 4. Cómo levantar el proyecto en local

```bash
pnpm install                                     # instalar dependencias
pnpm dev                                         # desarrollo
pnpm check:prototype                             # validar el contrato de datos del prototipo
pnpm test:pp                                     # pruebas del procesamiento de decisiones
npx @lexycl/create-lexy@latest view button       # ver un componente antes de instalarlo
npx @lexycl/create-lexy@latest add button        # instalarlo (local y editable)
```

### Variables de entorno

| Variable              | Descripción                                                           |
| --------------------- | --------------------------------------------------------------------- |
| `VITE_LEXY_PROTOTYPE` | En `false`, apaga el mock-store y el panel Designer (adapters reales) |

### Scripts disponibles

| Comando                | Qué hace                                           |
| ---------------------- | -------------------------------------------------- |
| `pnpm dev`             | Levanta el entorno de desarrollo                   |
| `pnpm build`           | Valida el contrato del prototipo y genera el build |
| `pnpm preview`         | Sirve el build de producción en local              |
| `pnpm lint`            | Corre el linter                                    |
| `pnpm typecheck`       | Revisa los tipos                                   |
| `pnpm test:pp`         | Prueba el procesamiento de decisiones              |
| `pnpm check:prototype` | Valida el contrato de datos del prototipo          |

## 5. La capa de prototipo

Mientras esto sea un prototipo, los datos salen de `src/prototype/mock-store/fixtures.ts`
y el panel del Designer muestra en vivo qué cargas y eventos ejecuta cada pantalla.
Vale tanto en `pnpm dev` como en un build desplegado: **un prototipo desplegado
sigue siendo un prototipo**, así que se puede compartir el link y recorrerlo.

Cuando Desarrollo conecte el backend real:

```bash
VITE_LEXY_PROTOTYPE=false pnpm build   # adapters reales, sin panel
```

Eso cambia `read`/`write` a los adapters de `src/prototype/ports/production.ts`
—stubs que hay que implementar— y saca el panel. El desmontaje definitivo (borrar
la capa completa) está en `ai/PRODUCTION-CLEANUP.md`.

## 6. Cómo contribuir

- Sigue las convenciones generales de la empresa: `link biblia`.
- Antes de abrir un PR, completa la plantilla de PR.
- **Si tu cambio agrega, mueve o elimina un módulo/feature, actualiza
  `docs/modules.md` en el mismo PR.**
