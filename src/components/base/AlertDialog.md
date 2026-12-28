# AlertDialog

Confirmación modal que **interrumpe** (rol `alertdialog`): la persona debe elegir entre cancelar o confirmar — no hay X, ni cierre con click afuera. Para destruir, descartar cambios o salir de un flujo con costo.

## Cuándo usarlo

Para confirmaciones que interrumpen de verdad: destruir, descartar cambios, salir de un flujo con costo. No hay X ni cierre con click afuera — la persona debe decidir. Si la acción es reversible o informativa, `AppDialog` basta.

## Composición

Composición Radix: `AlertDialogTrigger` abre `AlertDialogContent`, con `AlertDialogHeader` (`AlertDialogTitle`, `AlertDialogDescription`) y `AlertDialogFooter` con `AlertDialogCancel` y `AlertDialogAction`.

## Uso básico (acción destructiva)

```tsx
<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Eliminar contrato</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>¿Eliminar este contrato?</AlertDialogTitle>
      <AlertDialogDescription>
        Se eliminará de forma permanente, junto con sus documentos adjuntos. Esta acción no se puede
        deshacer.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancelar</AlertDialogCancel>
      <AlertDialogAction variant="destructive" onClick={eliminar}>
        Eliminar contrato
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

## Confirmación no destructiva

```tsx
<AlertDialogAction onClick={confirmar}>Enviar ahora</AlertDialogAction>
```

`AlertDialogAction` acepta las variantes de `Button` (`variant`/`size`); por defecto es la acción primaria. `AlertDialogCancel` siempre es `ghost`.

## AlertDialog vs Dialog

- **AlertDialog**: decisión bloqueante con consecuencias (eliminar, descartar, salir sin guardar). Escape/click afuera **no** cierran; siempre dos salidas explícitas.
- **Dialog / AppDialog**: trabajo dentro de un modal (formularios, detalle, selección). Se puede cerrar con Escape o click en el overlay sin perder nada importante.
- Si el "confirmar" requiere ingresar datos (motivo, contraseña), ya no es un AlertDialog: usa `Dialog` con formulario.

## Reglas

- El título es la pregunta concreta (_"¿Eliminar este contrato?"_), la descripción explica la consecuencia (_"…no se puede deshacer"_).
- La acción repite el verbo del título (_"Eliminar contrato"_), nunca "Aceptar"/"OK".
- Acción irreversible → `variant="destructive"`.
- No abuses: reserva la interrupción para decisiones con costo real; el éxito posterior se comunica con `Toaster`.

## Import

```tsx
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/base/AlertDialog";
```

## Props

| Pieza                                         | Qué es                                                                         |
| --------------------------------------------- | ------------------------------------------------------------------------------ |
| `AlertDialog` / `AlertDialogTrigger`          | Primitivas de Radix (`asChild` disponible en el trigger).                      |
| `AlertDialogContent`                          | Panel modal, mismo estilo que `DialogContent`. `className`, `...props`, `ref`. |
| `AlertDialogHeader` / `AlertDialogFooter`     | Layout de título/descripcion y acciones.                                       |
| `AlertDialogTitle` / `AlertDialogDescription` | Texto accesible del diálogo (obligatorios).                                    |
| `AlertDialogAction`                           | Botón que confirma y cierra. `variant`/`size` de `buttonVariants`.             |
| `AlertDialogCancel`                           | Botón que cancela y cierra (ghost).                                            |

## Para IA

1. Úsalo solo para confirmar acciones con consecuencias; el resto va en `Dialog`/`AppDialog`.
2. Título = pregunta con el verbo de la acción; descripción = consecuencia concreta; botón = mismo verbo.
3. `AlertDialogTrigger asChild` sobre un `Button` existente.
4. Tras confirmar, comunica el resultado (toast de éxito o error).
