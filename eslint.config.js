import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import prettierConfig from "eslint-config-prettier";
import convexPlugin from "@convex-dev/eslint-plugin";

export default tseslint.config(
  eslint.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
      },
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
    },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      // React rules
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "react/jsx-uses-react": "off",
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",

      // TypeScript rules
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/no-explicit-any": "warn",

      // General rules
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },
  // {
  //   // Disable unsafe-* rules for files using Convex API
  //   // These types are generated at deployment time via `npx convex dev`
  //   files: [
  //     "convex/**/*.ts",
  //     "src/routes/**/*.tsx",
  //     "src/components/**/*.tsx",
  //     "tests/**/*.{ts,tsx}",
  //   ],
  //   rules: {
  //     "@typescript-eslint/no-unsafe-assignment": "off",
  //     "@typescript-eslint/no-unsafe-member-access": "off",
  //     "@typescript-eslint/no-unsafe-call": "off",
  //     "@typescript-eslint/no-unsafe-return": "off",
  //     "@typescript-eslint/no-unsafe-argument": "off",
  //     "@typescript-eslint/no-redundant-type-constituents": "off",
  //   },
  // },
  ...convexPlugin.configs.recommended,
  {
    ignores: [
      "node_modules/**",
      "dist/**",
      ".output/**",
      ".nitro/**",
      ".tanstack/**",
      ".vinxi/**",
      "convex/_generated/**",
      "src/routeTree.gen.ts",
      ".netlify/**",
      "*.config.js",
    ],
  },
  prettierConfig
);
