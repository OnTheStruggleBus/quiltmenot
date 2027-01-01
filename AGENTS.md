# AGENTS.md

Guidance for AI coding agents working in this repository. Read `README.md` and, before contributing to anything architectural, the governing document `QuiltMeNot — Feasibility Review and ADR-001.md` (the feasibility review records ADR-001, the exact-geometry strategy, the MVP boundary, 70 acceptance vectors, the physical sew-test protocol, and the delivery roadmap).

## Project overview

QuiltMeNot is a free, local-first, open-source quilt-design and cutting application — a community-owned alternative to EQ8. This repository is a **headless, DOM-free TypeScript kernel** developed as plain folders in one repo, currently in **Phase 1: a headless validation spike** (ADR-001 is proposed, not yet accepted). Nothing here is a usable product yet.

Key architectural decisions from ADR-001:

- **Exact rationals for authored lengths.** Authored lengths are exact rationals serialized as strings (`"1/4"`). Derived seam-offset geometry converts to floating point only at a documented boundary. No epsilon-based "close enough" matching.
- **Construction recipes drive geometry.** Recipe + fabric assignments → finished pieces and seam topology → cut requirements → methods and material plan → instructions and exports.
- **One canonical instruction plan feeds every output** (HTML, SVG, PDF, cut lists); no exporter recalculates independently.
- **Die records carry provenance and a separate physical-verification state** (`derived-unverified`, `community-measured`, `physically-tested`, `physically-verified`).

## Technology stack and build

- **TypeScript 5.8**, ES2022 target, NodeNext module resolution, ESM (`"type": "module"`).
- **Zero runtime dependencies.** Dev dependencies only: `typescript`, `vitest` (^3.2), and `@types/node`, pinned via the committed `package-lock.json`.
- **No build output.** `tsconfig.json` sets `noEmit: true`; the project is type-checked and unit-tested, not bundled. (`dist/` and `coverage/` are gitignored.)
- Because module resolution is NodeNext and the package is ESM, **source imports must use the `.js` extension** (e.g. `import { Rational } from "./rational.js"`). Relative imports without the extension will fail type-checking.
- There is no `main`/`exports` entry point and no runtime entry point; every module is a library module under `src/`.

## Commands

```sh
npm install
npm test          # vitest run (one-shot run; drop `run` for watch mode)
npm run typecheck # tsc --noEmit
```

Both commands are expected to pass before any change is merged. The full acceptance suite eventually targets 70 vectors defined in the feasibility review; today only a small automated subset exists.

## Code organization

`src/` is divided by folder, each corresponding to a responsibility in ADR-001 (from the README):

| Folder | Responsibility |
| :--- | :--- |
| `src/model` | Core domain types and canonical project intent |
| `src/geometry` | Exact rational arithmetic, D4 transforms, derived cut geometry |
| `src/dies` | Die catalog records, provenance, semantic match keys |
| `src/construction` | Typed construction recipes (piece, join, unit, grid, row, …) |
| `src/plan` | Canonical instruction plans: cut lists, strips, subcuts, yardage |
| `src/export` | SVG, PDF, HTML, projector-file exporters |

Current implementation state: `src/geometry` has `rational.ts` (an exact-arithmetic `Rational` class over `bigint`, normalized on construction, parsed from the bounded 18-digit string grammar `numerator/denominator`), `allowance.ts` (`allowancedCut`, converting finished sizes to cut sizes by adding a constant seam allowance on every edge), `d4.ts` (the eight D4 transforms with direction/axis application — grain axes are undirected modulo 180°, print up-vectors are directed), and `sha256.ts` (a pure-TypeScript SHA-256 so the kernel stays platform-free and dependency-free; validated by known-answer tests), plus `algebraic.ts` (exact arithmetic in Q(sqrt2) with exact ordering) and `offset.ts` (analytic convex seam-offset templates — HST/QST cut geometry stays symbolic in Q(sqrt2); only axis-aligned and 45-degree edges are supported and anything else fails closed; `toNumber()` on `Sqrt2` is the documented floating-point boundary). `src/dies` has `record.ts` (typed die records with optional grain and feed policies), `validate.ts` (dependency-free fail-closed structural validation), and `match.ts` (semantic `requirementKey`/`candidateKey` construction, exact-equality matching — no epsilon — plus `matchPlacement` enforcing allowed transforms, grain/face/print constraints, mirrored-cutting permission, cutter compatibility, and feed-axis policy). `src/model` has `canonical.ts` (RFC 8785-style canonical JSON — integers only at this boundary — rational normalization, and `provenanceHash` = SHA-256 over canonical normalized records). Schemas live in `schemas/` and manufacturer-sourced fixtures in `fixtures/dies/` (neutral `diesystem1:` IDs). `src/construction` has `recipe.ts` (typed shape/unit/block definitions — joins with named seam edges and reverse-endpoints alignment, grids of unit refs), `shapes.ts` (canonical finished sizes and named edge lengths; HST hypotenuse and QST sides are exact radical lengths — `magnitude × √radical` — never floating point), and `derive.ts` (fail-closed validation with structured diagnostics, cycle detection, and block derivation into pieces plus ordered unit-then-block instruction steps; `composeD4` in `src/geometry/d4.ts` accumulates transforms through nesting), plus `quilt.ts` (straight-set whole-quilt aggregation: per-instance colorway remaps, per-block drill-downs that sum to the whole, exact quilt dimensions — no manual multiplication anywhere). `src/dies` also has `measure.ts` (typed measurement kinds — finished unit, unfinished unit, traditional source square, analytic pre-feature, measured outline, rough cut — which must never be interchanged; bare cut sizes without kind+source are rejected with metadata preserved). `src/plan` has `strips.ts` (identical-length strip subcuts with explicit capacity vs. required accounting, plus first-fit-decreasing mixed lengths that never claim optimal nesting), `yardage.ts` (exact contingency then upward rounding to a purchase increment, with exact inch/yard/meter conversion), `passes.ts` (homogeneous pass groups using the explicitly selected layer policy — never the manufacturer maximum as a default — summed as a labelled conservative unbatched baseline), and `instruction.ts` (the canonical `qmn.instruction-plan/v1` builder; all outputs must derive from this one plan), `calculator.ts` (the shared cut-calculator engine: typed construction methods — a metric 6 mm allowance stays exact at 30/127 in and must never silently match a 1/4-inch profile; traditional triangle formulas fail closed off 1/4 inch), and `rounding.ts` (ruler-rounding preflight: predicts accumulated assembled error and blocks the chart with exact/template/ruler-friendly alternatives when the budget fails). `src/model` also has `units.ts` (exact imperial/metric conversion — 1 in = 127/5000 m — mixed-fraction/decimal parsing that rejects locale-ambiguous input, and display formatting that marks approximations with ≈; purchase increments are unit-typed (`yd` or `m`) and a metric increment is its own computation, never a converted imperial rounding). The `index.ts` files re-export each folder's public surface; `src/export` is still an `export {};` placeholder awaiting implementation.

## Code style and conventions

- Strict TypeScript everywhere (`"strict": true`); no `any` unless a test is deliberately probing bad inputs (existing tests cast with `as unknown as bigint` for that purpose).
- 2-space indent, double quotes, semicolons, `camelCase` for functions/methods, `PascalCase` for classes and types. Match the existing files.
- `Rational` values are constructed via `Rational.of(bigint, bigint)` or `Rational.parse(string)` / `parsePositive(string)` — never from `number` literals (unsafe inputs throw `TypeError` by design).
- Tests are colocated under `test/` (not next to sources), named `<module>.test.ts`, and use Vitest's `describe`/`it`/`expect`. Tests reference acceptance-vector IDs from the feasibility review in their `describe` titles (e.g. `R01 rational normalization`, `G01 constant seam allowance on a finished square`) — follow this convention when adding tests tied to acceptance vectors.
- Default to no comments; the code and history speak for themselves.

## Testing strategy

- Unit tests run under Vitest with Node environment, no DOM (the kernel is DOM-free).
- The `describe` blocks are named after the acceptance-vector IDs in the feasibility review (`R##`, `G##`, …). When implementing work that maps to one of the 70 acceptance vectors, name the test block with that ID.
- Beyond automated tests, the feasibility review defines **physical gates** (cut-and-sew trials with per-dimension error budgets, measured Letter/A4 printing, projection calibration) and **human gates** (output-comprehension sessions with target quilters, accessibility review). These cannot be run by an agent; record results rather than claiming them.

## Security and data considerations

- No secrets, credentials, network calls, or user-data collection anywhere in the kernel; it is pure computation. Do not add runtime dependencies without explicit approval — the no-dependency posture is a deliberate project decision.
- Die data provenance is governed by the design document: original factual die data aims for CC0 where possible with independently sourced provenance per record; **do not redistribute manufacturer instruction PDFs, photos, diagrams, or proprietary layouts**.
- **Neutral naming:** never write third-party die-system trademarks into code, schemas, fixtures, tests, or generated output. Use the codenames in `docs/naming.md` (the first ecosystem is "die system 1", namespace `diesystem1:`). Item numbers and dimensions are factual data and stay verbatim; provenance URIs stay verbatim as citations.
- Verification claims must be limited to what was actually demonstrated, per SKU, recipe version, cutter, and layer policy.

## Platform APIs

The kernel runs in the browser (offline PWA) and in Node for tests. Prefer native platform capabilities where they exist, behind a small abstraction with a portable fallback:

- **Hashing:** `sha256HexNative` (in `src/model/hash.ts`) uses native `SubtleCrypto` where available and falls back to the pure-TypeScript `sha256Hex` in `src/geometry/sha256.ts`. Both paths must produce identical digests (tested).
- **Future editor rendering:** use WebGPU (Metal-backed on Apple, D3D12 on Windows, Vulkan elsewhere) with a WebGL/Canvas2D fallback tier. Direct Metal/OpenGL calls are not possible from the browser platform; do not add native modules or FFI to the kernel.
- **Print and export paths stay vector** (SVG/PDF in physical units). Never route measured output through GPU rasterization — the true-scale acceptance vectors depend on it.

## Licensing

Code is MIT (`LICENSE`). Planned data posture is CC0 for original factual die data (see "Governance and licensing" in the README).
