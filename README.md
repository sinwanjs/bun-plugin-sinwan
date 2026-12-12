# bun-plugin-sinwan

Bun plugin for [Sinwan](https://sinwanjs.com) — JSX transformation with template hoisting and reactive expression wrapping powered by `sinwan-compiler`.

## Install

```sh
bun add -d bun-plugin-sinwan
```

## Usage

```ts
import { sinwan } from "bun-plugin-sinwan";

await Bun.build({
  entrypoints: ["src/index.tsx"],
  plugins: [sinwan()],
  outdir: "dist",
});
```

Configure JSX in the app (`tsconfig.json` `jsx` / `jsxImportSource`, or Bun's equivalent). The plugin does not set Bun's JSX runtime.

## Compiler updates

The plugin depends on `sinwan-compiler` `>=2.0.2 <3.0.0` and does not bundle it. A new 2.x compiler is picked up by `bun update sinwan-compiler`. Publish a new plugin when its own API changes, or when the compiler reaches 3.0. Plugin 1.x uses compiler 1.x.

## Options

```ts
sinwan({
  // Enable template hoisting (default: true)
  hoist: true,
  // Development compile: SW1xx lint rules + the development build of sinwan
  // (default: NODE_ENV !== "production"; set false or NODE_ENV=production for production bundles)
  dev: true,
  // Emit explicit binding descriptors (default: false)
  explicitBindings: false,
  // Path to reactive-props metadata from `sinwan analyze`
  analyze: "./.sinwan/props.json",
  // Incremental cross-file analysis for dev/HMR
  cache: {
    root: process.cwd(),
    tsConfigPath: "./tsconfig.json",
    cachePath: "./.sinwan/cache.json",
    bunfigPath: "./bunfig.toml",
  },
  // Library/publish builds: keep sinwan/* as bare imports
  peerExternal: false,
});
```

| Option             | Type                            | Default                     | Description                                           |
| ------------------ | ------------------------------- | --------------------------- | ----------------------------------------------------- |
| `hoist`            | `boolean`                       | `true`                      | Hoist static DOM to module-level templates            |
| `dev`              | `boolean`                       | `NODE_ENV !== "production"` | Development compile: `SW1xx` lint rules, the `development` build of `sinwan` |
| `explicitBindings` | `boolean`                       | `false`                     | Emit compiler-driven binding descriptors              |
| `analyze`          | `string`                        | `undefined`                 | Path to reactive-props metadata from `sinwan analyze` |
| `cache`            | `boolean \| SinwanCacheOptions` | `true`                      | Incremental in-memory cross-file analysis (`false` to turn off); `false` for libraries. With `cachePath`, compiled output is also kept on disk (`transform/` next to it) and reused after a restart |
| `workers`          | `boolean \| number`             | `true`                      | Analyze and compile in Bun workers (one less than the cores, at most 4); a number sets the count, `false` compiles on the main thread |
| `peerExternal`     | `boolean`                       | `false`                     | Library builds: leave `sinwan/*` as bare externals    |

**Libraries: build with `cache: false`.** The cross-file analysis only sees the files it is given, not the apps that will render a library's exported components; narrowing those components from the library's own callers (or its tests) makes their props one-time reads in every app. With `cache: false` each file is compiled on its own and every prop of an exported component stays reactive. Apps keep the default `true`: since sinwan-compiler 2.0.2 the analysis scans the project before it narrows a prop.

Derived locals are on by default: an eligible reactive `const` derivation inside component setup becomes a getter, so it stays live. Pass `sinwan({ derivedLocals: false })` for the plugin 1.x output, where it is read once at mount. Pair with sinwan 2.7.0 or later, where a computed created in a component is disposed with it. `/* sinwan-snapshot */` preserves an intentional one-shot read. In development, the compiler diagnoses eligible JSX snapshots and setup `if` reads. Imported functions annotated with `/** @sinwan-pure */` JSDoc are also promoted; see the [`@sinwan-pure` JSDoc contract](../sinwan-compiler/docs/transform.md#sinwan-pure-jsdoc-contract) in the compiler docs.

## Images

`<Img>` from `sinwan/image` is optimized by this plugin with Bun's `Bun.Image`, in `Bun.build` and in the `Bun.serve` dev server (`[serve.static] plugins`). Static sources become hashed WebP/AVIF/JPEG/PNG assets with a `srcset`; files are cached in `.sinwan/images/`, so unchanged images are not processed again. Settings:

```ts
sinwan({
  images: {
    publicDir: "public",          // src="/x.jpg"
    cacheDir: ".sinwan/images",
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    quality: 75,
  },
});
```

Serve runtime sources with `createImageHandler` from `sinwan-compiler/image` (see the `sinwan` README).

## Analyzer CLI

```sh
bunx bun-plugin-sinwan analyze [root] [outFile]   # same as bunx sinwan-compiler analyze
```

The binary is named `bun-plugin-sinwan`; the `sinwan` command belongs to sinwan-compiler.

## How it works

- Transforms `.tsx` and `.jsx` files via Bun's `onLoad` hook
- Static DOM elements are hoisted to module-level template objects
- Dynamic expressions are wrapped in zero-arity functions for fine-grained reactivity
- Component calls (capitalised tags) are left for the runtime

## License

MIT © Mohammed Ben Cheikh
