import js from "@eslint/js";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist"] },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      jsxA11y.flatConfigs.recommended,
    ],
    plugins: {
      "simple-import-sort": simpleImportSort,
    },
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      // tseslint.configs.recommended solo deja esta regla en "warn": no
      // rompe pnpm lint y `any` se cuela sin que tsc lo note (strict solo
      // atrapa any IMPLICITO, no una anotación explicita). La subimos a
      // error para que sea imposible mergear un `any` en silencio.
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
);
