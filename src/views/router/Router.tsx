import { createBrowserRouter } from "react-router";

import { DesignerPanelPage } from "../../prototype/designer-panel/PrototypeDesignerPanel";
import { ErrorPage } from "../ErrorPage";
import { Home } from "../Home";
import { Layout } from "../Layout";
import { RootLayout } from "../RootLayout";

const showPrototypeDesignerPanel = import.meta.env.VITE_LEXY_PROTOTYPE !== "false";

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
        children: [{ index: true, element: <Home /> }],
      },
    ],
  },
  ...(showPrototypeDesignerPanel
    ? [{ path: "designer-panel", element: <DesignerPanelPage /> }]
    : []),
]);
