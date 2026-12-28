# Progress

Barra de progreso. Para mostrar avance.

## Cuándo usarlo

Para avance determinado — cuando sabes cuánto falta: pasos de un wizard, una carga con porcentaje. Si no puedes estimar el total, usa `Spinner` o `Skeleton`; una barra que salta a ciegas genera desconfianza.

## Composición

Una sola pieza (`Progress`) con `value` de 0 a 100. En wizards va arriba, acompañada del paso actual en texto.

## Uso básico

```tsx
<Progress />
```

## Reglas

- Usa Progress según el propósito descrito.
- No abuses de este componente en contexts donde no aplica.

## Import

```tsx
import { Progress } from "@/components/base/Progress";
```

## Props

Consulta la story en Storybook para ver las props disponibles.

## Ajuste local de accesibilidad

2026-12-28: se propaga `value` a la raíz Radix para exponer el porcentaje a lectores de pantalla (`aria-valuenow`). La transición del indicador respeta `prefers-reduced-motion`. Se conserva la API y la geometría del registry.

## Variante local segmentada

La prop opcional `segments` permite mostrar la distribución proporcional de varios estados con tokens semánticos (por ejemplo, documentos conformes, en revisión y pendientes). `value` sigue representando el avance completado, y `aria-valuetext` describe las cantidades por estado. Sin segmentos, el componente conserva la presentación original.

## Para IA

1. Identifica el contexto de uso del componente.
2. Importa Progress desde el path correcto.
3. Configura las props según la necesidad.
4. Verifica que el componente se integre correctamente en el layout.
5. Solo usa variantes documentadas.
