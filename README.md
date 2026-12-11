# @brishstack/tsconfig

Shared TypeScript configuration for BrishStack projects: strict type checking, modern ES module output, and JSX compiled with the [`@brishstack/js`](https://github.com/BrishStack/js) runtime.

## Install

```sh
npm install --save-dev @brishstack/tsconfig typescript
```

Works with TypeScript 5.x and 7.x.

## Usage

### Apps (Vite, esbuild, Bun, or any bundler)

```json
{
  "extends": "@brishstack/tsconfig",
  "include": ["src"]
}
```

### Libraries compiled with `tsc`

```json
{
  "extends": "@brishstack/tsconfig/library",
  "compilerOptions": {
    "rootDir": "src",
    "outDir": "dist"
  },
  "include": ["src"]
}
```

Set `rootDir`, `outDir` and `include` in your own file: paths in a shared preset are resolved relative to the preset, not to your project.

## What the presets set

| Option | Default preset | `library` preset |
| --- | --- | --- |
| Output | ES2022, ES modules | same |
| Module resolution | `Bundler` (extensionless imports allowed) | `NodeNext` (relative imports need `.js`, so the output runs in Node.js and browsers unchanged) |
| JSX | `react-jsx` with `jsxImportSource: "@brishstack/js"` | same |
| Strictness | `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch` | also `exactOptionalPropertyTypes` |
| Emit | — | `declaration`, `declarationMap`, `sourceMap` |
| Imports | `verbatimModuleSyntax`, `isolatedModules` (type-only imports must use `import type`) | same |

**Why `"jsx": "react-jsx"`?** It is TypeScript's name for the automatic JSX runtime; TypeScript accepts no custom value here. With `jsxImportSource` set to `@brishstack/js`, JSX compiles to calls into `@brishstack/js/jsx-runtime`. Nothing from React is imported or installed.

Override anything in your own `compilerOptions`.

## License

MIT © BrishStack
