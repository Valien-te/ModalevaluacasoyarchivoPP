import * as ProgressPrimitive from "@radix-ui/react-progress";
import * as React from "react";

import { cn } from "@/lib/utils/cn";

type ProgressSegment = { value: number; className: string };
type ProgressProps = React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> & {
  /** Distribución proporcional por estados; value sigue siendo el avance conforme. */
  segments?: ProgressSegment[];
};

const Progress = React.forwardRef<React.ElementRef<typeof ProgressPrimitive.Root>, ProgressProps>(
  ({ className, value, segments, ...props }, ref) => (
    <ProgressPrimitive.Root
      ref={ref}
      value={value}
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-secondary", className)}
      {...props}
    >
      {segments?.some((segment) => segment.value > 0) ? (
        <div className="flex h-full gap-0.5" aria-hidden="true">
          {segments
            .filter((segment) => segment.value > 0)
            .map((segment, index) => (
              <div
                key={index}
                className={cn("h-full min-w-0 rounded-full", segment.className)}
                style={{ flex: segment.value }}
              />
            ))}
        </div>
      ) : (
        <ProgressPrimitive.Indicator
          className="h-full w-full flex-1 bg-primary transition-transform motion-reduce:transition-none"
          style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
        />
      )}
    </ProgressPrimitive.Root>
  ),
);
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
