import { createRequire } from "node:module";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

// import.meta.dirname needs @types/node 20.11+; this repo pins 18.
const rootDir = dirname(fileURLToPath(import.meta.url));

// eslint-config-next 15 publishes only eslintrc configs, so FlatCompat loads
// them. eslint-config-next 16 exports flat configs and can drop this.
// Its plugins (@next/next, react, react-hooks, import, jsx-a11y) are its own
// dependencies, which pnpm does not hoist, so resolve them from its directory.
const compat = new FlatCompat({
  baseDirectory: rootDir,
  resolvePluginsRelativeTo: dirname(
    createRequire(import.meta.url).resolve("eslint-config-next/package.json"),
  ),
});

// Flat config never merges configs from parent directories, so this file is
// the whole config even in a worktree nested inside another checkout.
export default defineConfig([
  // .claude/ holds nested git worktrees with their own sources.
  globalIgnores([".claude/", ".next/", "out/", "build/", "next-env.d.ts"]),
  ...compat.extends("next/core-web-vitals"),
  tseslint.configs.recommended,
  {
    files: ["**/*.ts", "**/*.tsx"],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: rootDir,
      },
    },
  },
  {
    rules: {
      "@typescript-eslint/consistent-type-imports": [
        "warn",
        {
          prefer: "type-imports",
          fixStyle: "inline-type-imports",
        },
      ],
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // CommonJS config files load plugins with require().
    files: ["**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
]);
