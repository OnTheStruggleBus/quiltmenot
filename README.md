# QuiltMeNot

A free, local-first, open-source quilt-design and cutting application built by and for the community as an alternative to EQ8 — no license fee, no paid tier, no required account for core workflows.

QuiltMeNot lets quilters design blocks and quilts, assign fabrics, calculate requirements, produce instructions and true-scale outputs, and use their existing cutting dies without surrendering project ownership. Die compatibility rules are inspectable, versioned, testable, and user-extensible. Third-party die ecosystems are referenced under neutral codenames (see `docs/naming.md`); the first compatibility target is "die system 1".

## Status

**Early validation spike — ADR-001 proposed, not yet accepted.** The project is in Phase 1 (headless validation spike) of the roadmap in the feasibility review. Nothing here is a usable product yet.

The governing document is [QuiltMeNot — Feasibility Review and ADR-001](<QuiltMeNot — Feasibility Review and ADR-001.md>). It records the product evidence, architecture decision (ADR-001: a design-first, die-aware, local-first parametric kernel), exact-geometry strategy, MVP boundary, 70 planned acceptance vectors, physical sew-test protocol, and delivery roadmap. Read it before contributing.

## Mission and scope

- **In scope (MVP):** die system 1 base mix-and-match set shapes 1–5 and 8 in all eight standard sizes (4, 5, 6, 8, 9, 10, 12, 16 inch), generic rotary strip math, exact imperial/metric conversion, a shared cut calculator, typed construction recipes, conservative cutting plans and yardage, whole-quilt aggregation, version-pinned open project files, accessible output (semantic HTML, vector PDF, true-scale templates, layered projector PDFs), offline browser deployment.
- **Out of scope (MVP):** die system 1 base set shapes 6 and 7, angle/corner companion sets, strip-cutter dies, box-of-blocks shape collections, curves, freeform drafting, FPP. These are separately estimated later phases.
- **Not a claim of full EQ8 parity.** The MVP covers the base-size matrix for the non-angle core shapes; EQ8-style workflows arrive incrementally.

## Architecture

Per ADR-001, the foundation is a **headless, DOM-free TypeScript kernel** developed as plain folders in one repository — not a package fleet and not a fork of an existing app:

| Folder | Responsibility |
| :--- | :--- |
| `src/model` | Core domain types and canonical project intent |
| `src/geometry` | Exact rational arithmetic, D4 transforms, derived cut geometry |
| `src/dies` | Die catalog records, provenance, semantic match keys |
| `src/construction` | Typed construction recipes (piece, join, unit, grid, row, …) |
| `src/plan` | Canonical instruction plans: cut lists, strips, subcuts, yardage |
| `src/export` | SVG, PDF, HTML, projector-file exporters |

Key contracts from the design document:

- Authored lengths are **exact rationals** serialized as strings (`"1/4"`); derived seam-offset geometry converts to floating point only at a documented boundary. No epsilon-based "close enough" die matching — a 4-inch HST requirement never matches a 4 1/16-inch die.
- **Construction recipes drive geometry**, not the reverse: recipe + fabric assignments → finished pieces and seam topology → cut requirements → methods and material plan → instructions and exports.
- One **canonical instruction plan** feeds every output (HTML, SVG, PDF, cut lists); no exporter recalculates independently.
- Every die record carries **provenance and a separate physical-verification state** (`derived-unverified`, `community-measured`, `physically-tested`, `physically-verified`). One passing fixture earns `physically-tested` only.

## Development

```sh
npm install
npm test          # Vitest
npm run typecheck # tsc --noEmit
```

No runtime dependencies; dev dependencies are pinned via the committed `package-lock.json`.

## Verification

The acceptance suite targets 70 vectors defined in the feasibility review — automated geometry/matching/planning tests plus physical gates (cut-and-sew trials with per-dimension error budgets, measured Letter/A4 printing, projection calibration) and human gates (output-comprehension sessions with target quilters, accessibility review). Physical fixtures currently use the 6-inch die system 1 base set and its mid-size roller cutter; the ADR names the 8-inch set as the canonical spike fixture, so fixture substitution is recorded as an ADR addendum when the spike report lands.

## Roadmap

| Phase | Focus |
| :--- | :--- |
| 0 | Evidence plan: die inventory with per-SKU provenance, fixtures, governance drafts |
| 1 | **Validation spike (current):** headless vertical slice — Pinwheel project → match report, cut list, yardage, SVG/PDF/HTML — then physical sew tests and user-comprehension sessions. ADR-001 is accepted, revised, or stopped at this gate. |
| 2 | Trimmed useful release: constrained composer, 12 blocks, straight-set quilts, stock/shortages, keyboard-first editor, offline PWA |
| 3 | Community EQ8-alternative MVP: all eight base sizes, 30–50 blocks, swatch workflow, projector PDFs, accessibility hardening, governance live |
| 4+ | Angles release (shapes 6/7, companions), strip dies, FPP, curves/BOB, separately estimated |

## Governance and licensing

- Code: MIT (see `LICENSE`).
- Planned data posture (per the design document): CC0 for original factual die data where possible; independently sourced provenance per record; no redistribution of manufacturer instruction PDFs, photos, diagrams, or proprietary layouts.
- Verification claims are limited to what was actually demonstrated, per SKU, recipe version, cutter, and layer policy.

The system uses neutral codenames for third-party die ecosystems (`docs/naming.md`); public-facing compatibility statements remain pending legal review before launch.
