# Changelog

All notable changes to **bun-plugin-sinwan** are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com) and bun-plugin-sinwan adheres to [Semantic Versioning](https://semver.org).

## [2.2.0] — Compiles on Several Cores

### Added

- **`workers` option, on by default**: the project scan and every compile run on a pool of Bun workers (sinwan-compiler `TransformPool`), because Bun loads a bundle's files at once but the compiler is synchronous. `true` picks the worker count (one less than the cores, at most 4), a number sets it, `false` compiles on the main thread. The plugin first analyzes the whole project in the workers (`AnalyzerCache.scanWith`), then compiles each file in a worker with the current metadata; with `cache.cachePath` the workers use the on-disk transform cache. Output is identical. On cazview: production build 12.5 s → 6.2 s, dev server cold start 13.2 s → 7.4 s, restart unchanged (about 1 s), hot reload of a file 192 ms.

### Changed

- **`sinwan-compiler` range is `>=2.2.0 <3.0.0`** (`TransformPool`, `AnalyzerCache.scanWith`).

### Fixed

- **`cache.cachePath` is resolved against `cache.root`**, as documented, for the analyzer cache too. It was passed on as given, so a relative path was read against the working directory while the transform folder (2.1.0) was placed next to it under `root`: with `root` other than the working directory the two ended up in different places. Apps that use `root: process.cwd()` see no change.

## [2.1.0] — Restarts Reuse Compiled Output

### Added

- **With `cache.cachePath`, compiled output is kept on disk** in a `transform/` folder next to the cache file (sinwan-compiler's `TransformCache`). A restarted dev server compiles only the files whose source, options, compiler version, looked-up reactive-props metadata or read files changed; the others come from disk with their diagnostics. On cazview (337 compiled files) the first page after a restart loads in about 1 s (68 s with 2.0.1 and compiler 2.0.6; 13 s on a cold start). `cache: true` without `cachePath` stays in memory.

### Changed

- **`sinwan-compiler` range is `>=2.1.0 <3.0.0`** (`TransformCache`, and 2.1's faster analyzer cache).

## [2.0.1] — sinwan-compiler 2.0.2 or later

### Fixed

- **`sinwan-compiler` range is `>=2.0.2 <3.0.0`** (was `>=2.0.0 <3.0.0`). Compilers before 2.0.2 narrowed a component's props from the callers the cache had seen so far, so a caller loaded later that passed a reactive value was ignored and the prop was read once (in sinflow's playground every edge stayed where it was drawn while its nodes moved); a component rendered only through a map or `<Dynamic>` passed its props on to children as static; and SW110 missed destructured snapshots. 2.0.2 scans the project before narrowing.

### Docs

- **Libraries should build with `cache: false`**: the cross-file analysis only sees the library's own files, not the apps that render its exported components. README and `agents/llms.index.txt`.

## [2.0.0] — sinwan-compiler 2.0: derived locals by default

bun-plugin-sinwan 2.0.0 needs **sinwan-compiler 2.x** (installed as its dependency) and is meant for **sinwan >= 2.7.0**.

### Breaking

- **`sinwan-compiler` range is `>=2.0.0 <3.0.0`** (was `>=1.4.0 <2.0.0`).
- **`derivedLocals` defaults to `true`.** The plugin forwards the option as given, and compiler 2.0 treats a missing value as `true`: a component-body `const` that reads reactive state (`const open = state.value > 0`) becomes a getter and stays live instead of being read once at mount. Pass `sinwan({ derivedLocals: false })` for the 1.x output, or put `/* sinwan-snapshot */` before one declaration that must stay a one-time read. With `dev`, SW110 is reported only with `derivedLocals: false`; SW111 is reported by default.

## [1.3.0] — Agent docs; the binary is named `bun-plugin-sinwan`

### Added

- **Agent docs** in `agents/` (shipped in the package): one `llms.<file>.txt` per source file plus a rules-first `agents/llms.txt`, every example run and type-checked. Each `dist/*.d.ts` names its doc in its first line. `bun run check:agents` (also in CI and `prepublishOnly`) fails when a source file has no doc or a doc misses an export.

### Changed

- **The binary is `bun-plugin-sinwan`, not `sinwan`.** sinwan-compiler, bun-plugin-sinwan and vite-plugin-sinwan all installed a `sinwan` binary, so installing two of them made the package manager warn or keep one link. `bunx bun-plugin-sinwan analyze` works as before; `sinwan analyze` is sinwan-compiler's.

### Fixed

- **Option docs**: the `explicitBindings` type comment said "default: true" (it is `false`); `dev` was described as "warn when template hoisting is skipped" (it is the development compile: every `SW1xx` rule and Sinwan's `development` build); the README listed `cache` as default `false` (it is `true`).

## [1.2.0] — Compiler diagnostics

### Added

- **Compiler diagnostics in the dev server** (sinwan-compiler 1.4): JSX that compiles but misbehaves (`SW101` zero-argument function props, `SW102` a new object in `Show`/`Match`/`Key` `when`, `SW103` `value={undefined}`, plus the existing hoisting, derived-local and style warnings) prints as `[Sinwan] file:line:column CODE: message` with a hint. The lint rules run only with `dev`; files under `node_modules` are skipped.
- **`onDiagnostic` option**: receives each diagnostic instead of printing it.

### Changed

- Requires `sinwan-compiler` `>=1.4.0 <2.0.0`.

## [1.1.0] — `<Img>` image optimization

### Added

- **`<Img>` (`sinwan/image`)**: the plugin compiles with `images: { host: "bun" }`, so static `<Img>` sources become `?sinwan-img=` imports, and it serves those imports with `sinwan-compiler/image`.
  - The images are optimized with `Bun.Image` and stored in the content-addressed cache (`.sinwan/images/`; unchanged images are not processed again), then emitted as hashed assets by `Bun.build` and the `Bun.serve` dev server (`[serve.static] plugins`).
  - `/x.jpg` resolves in `publicDir`, `./x.jpg` next to the importer, and other specifiers (tsconfig paths, packages) through Bun.
  - Optimized files are imported through `sinwan-img-file:`, which the plugin resolves directly. Bun caches directory listings, so files written to the cache after a first listing did not otherwise resolve when several images built at once.
  - Image errors are reported by the build and keep the dev server alive.
- **`images` option**: `publicDir`, `cacheDir`, `deviceSizes`, `imageSizes`, `quality`, `maxPixels` (`root` defaults to `cache.root`).

### Changed

- **`sinwan-compiler` dependency**: `>=1.3.0 <2.0.0`.

## [1.0.1] — Aliased imports reach the analyzer

### Fixed

- **Default `tsConfigPath` (`index.ts`)**: With `cache: true` (the default, used by `Bun.build` in app `build.ts` files) or a `cache` object without `tsConfigPath`, the analyzer received no tsconfig, so `@/…` imports were never linked to their files. Props passed through those imports were treated as static, and expressions such as `priceLabel(props.plan, props.billing)` compiled as one-time reads. The plugin now uses `tsconfig.json`, else `jsconfig.json`, in the cache root. An explicit `tsConfigPath` still wins.

### Changed

- **`sinwan-compiler` dependency**: `>=1.1.2 <2.0.0`. Compiler 1.1.2 reads tsconfig files with comments (as create-sinwan generates them) and follows `extends`; earlier versions silently ignored their `paths`.

## [1.0.0] — Compiler 1.0

bun-plugin-sinwan 1.0.0 requires **sinwan-compiler 1.0.0**. The plugin still calls `transformJSX` and does not bundle the compiler. Generated code follows the 1.0 compiler: hoist helpers import `sinwan/renderer/web`, and `createStore` / `createMutable` are recognized from `sinway`.

### Changed

- **`sinwan-compiler` dependency**: `>=1.0.0 <2.0.0`. The previous range stopped before 1.0.0.

## [0.3.1] — @sinwan-pure Resolver Forwarding

bun-plugin-sinwan 0.3.1 forwards the analyzer cache `resolve` callback to the compiler as `resolveImport`, enabling `@sinwan-pure` JSDoc annotation scanning across all import types (relative, bare specifiers, scoped packages, subpaths). Pair with **sinwan-compiler 0.4.0**.

### Added

- **`resolveImport` forwarding (`src/index.ts`)**: When the analyzer cache is enabled (`cache: true`, the default), the plugin forwards `cache.resolve` to the compiler as the `resolveImport` option. This allows the compiler to resolve imports using the plugin's module resolver, which handles workspace packages, tsconfig paths, and Bun module resolution. The compiler uses this resolver to find `@sinwan-pure`-annotated source files for purity scanning.

### Internal

- Documentation updated in `README.md` — references the `@sinwan-pure` JSDoc contract in `sinwan-compiler/docs/transform.md`.
- `bun test`: 34 pass / 0 fail. 100% line and function coverage. `bun run typecheck` clean. `bun run build` clean.

---

## [0.3.0] — Derived Locals

bun-plugin-sinwan 0.3.0 forwards the `derivedLocals` option to the compiler. Pair with **sinwan-compiler 0.3.2**.

### Added

- **`derivedLocals` option**: When `true`, the compiler promotes eligible derived `const` initializers to zero-arity getters.
