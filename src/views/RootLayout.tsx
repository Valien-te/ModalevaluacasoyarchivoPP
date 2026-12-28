import type { ReactNode } from "react";

import { PrototypeDesignerPanel } from "../prototype/designer-panel/PrototypeDesignerPanel";

const showPrototypeDesignerPanel = import.meta.env.VITE_LEXY_PROTOTYPE !== "false";

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      {showPrototypeDesignerPanel ? <PrototypeDesignerPanel /> : null}
    </>
  );
}
