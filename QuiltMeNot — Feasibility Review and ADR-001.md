# QuiltMeNot — Feasibility Review and ADR-001

**Status:** ADR-001 proposed · **Date:** 2026-12-31 · **Scope:** product evidence, architecture selection, exact-geometry strategy, MVP boundary, JSON formats, validation spike, and delivery roadmap.

<callout icon="verified-check" bg="green">**Product mission:** build a free, open-source, community-built alternative to EQ8 for quilters who cannot justify its cost. **Recommendation:** proceed with a headless parametric design-and-cutting kernel and independently checked physical outputs. Use a clean TypeScript core rather than forking Prunus now. Use Qube 8 for the validation spike. The MVP die catalog covers the base Mix & Match Qube family in all eight standard sizes—4, 5, 6, 8, 9, 10, 12, and 16 inches—for base shapes 1, 2, 3, 4, 5, and 8. Base shapes 6 and 7, Companion Angles/Corners, other companion sets, and strip-cutter dies are deferred; generic rotary strip and rectangle math remains. This is a starting point toward EQ8-style workflows, not a claim of full EQ8 parity. Exact matching means exact declared parameters, not proven physical equivalence; a single fixture setup earns only `physically-tested`, while `physically-verified` requires repeatability. Browser durability, import security, and user comprehension are explicit release gates.</callout>

# Executive conclusion

The project is feasible if the EQ8-alternative mission is delivered incrementally and “exact” is scoped carefully. A design-first, die-aware composer built from named parametric templates is a tractable engineering problem and can support real block design, quilt layout, fabric requirements, printing, and cutting workflows without requiring users to purchase proprietary software. A general system that immediately matches all of EQ8, infers construction from arbitrary planar geometry, proves equivalence to physical dies from outlines alone, optimizes all fabric layouts, and emits reliable instructions is several products at once. The mission is broad; each release contract must remain narrow and testable.

The proposed three-model split is sound, but the construction recipe must be a source-of-truth model from the start, not something hoped for after face extraction. Likewise, rational arithmetic is appropriate for authored finished geometry and matching parameters, but it cannot represent every seam-offset vertex: offsetting a 45° edge by 1/4 inch introduces √2. Exact die matching should therefore use canonical template identity and exact parameters, with numeric geometry reserved for rendering, export, and validation.

| Decision | Recommendation | Reason |
| :--- | :--- | :--- |
| Architecture | **C → A:** headless validation spike, then a clean parametric core and minimal UI. | Retires geometry and sewing risk before UI cost; avoids inheriting an immature application’s abstractions. |
| Prunus | Do not fork yet; mine its local-first file/PWA conventions. | MIT reuse is permitted, but the repository describes an early app shell, not a validated die-geometry kernel. |
| Geometry | Exact rational design parameters; semantic die match keys; floating-point or algebraic derived cut paths. | 1/64-inch ticks alone cannot exactly represent rotated or offset geometry. |
| MVP die scope | All eight base Mix & Match Qube sizes for shapes 1, 2, 3, 4, 5, and 8; generic rotary strip rectangles; exact imperial/metric converter and cut calculator; 12 blocks; straight-set quilts. | Covers the base-size matrix for the non-angle core shapes while reusing parametric recipes. Base shapes 6 and 7, all companion sets, strip-cutter dies, curves, freeform drafting, and BOB remain outside the MVP. |
| Effort | 675–1,025 focused hours for a trimmed useful release; 1,460–2,160 for the community EQ8-alternative MVP after adding exact unit conversion, the cut calculator, accessibility review, real-world stock and print verification, reproducibility, project-governance gates, and calibrated layered projector export. | Revised planning ranges include durability, import security, repeated sewing, physical-print, and physical-projection tests, stock and measurement fixtures, transactional recovery, accessibility work, representative target-user validation, and release governance; they remain estimates, not commitments. |

# Current evidence changes the product hypothesis

This review used public product pages and repository evidence available on 2026-12-31. It did not create vendor accounts, execute the commercial applications, measure physical dies, or independently verify competitor output. Prices below are snapshots, not durable quotes.

## AccuQuiltable is now a module family, not two products

| Offering | Current public evidence | Design implication |
| :--- | :--- | :--- |
| GO! Quilt | The [live landing page](https://goquilt.accuquilt.com/) confirms hundreds of customizable patterns, solid colors, user fabric uploads, and downloadable custom instructions. | It is pattern customization, not evidence of freeform die-first drafting. Product-library-aware missing-die recommendations remain unverified from public pages. |
| Basic Tools | The [official listing](https://www.accuquilt.com/accuquiltable-design-software-basic-tools.html) showed a $19.99 special price and $39.99 regular price. It includes die management and rough-cutting guides. | Low price does not remove the platform and extensibility gaps. |
| Block Maker | The [official listing](https://www.accuquilt.com/accuquiltable-design-software-block-maker.html) showed $239.99 special / $269.99 regular and lists custom blocks, quilt building, swatch import, fabric requirements, and printing. | Treat this as a secondary workflow baseline. Design and yardage are required EQ8-alternative capabilities, while EQ8—not AccuQuiltable alone—defines the broader replacement target. |
| BOB collections | A [March 2026 announcement](https://www.accuquilt.com/blog/news/accuquiltable-design-software-introducing-new-bob-collections) introduced Classic and Specialty add-ons, each with 50+ dies and 230+ usable shapes. It advertised an $89.99 BOB bundle and $299.99 Block Maker + BOB bundle. | The older FAQ saying BOB support is only being explored is stale. Keep BOB out of QuiltMeNot’s MVP for technical and rights reasons, not because the vendor lacks it. |
| Strip Builder | A [July 2026 announcement](https://www.accuquilt.com/blog/news/accuquiltable-strip-builder-design-software) describes custom strip lengths, squares, rectangles, diamonds, templates, and full strip-only layouts. Block Maker is still required for the Fabric Calculator and full pattern saving. | Strip-only drafting is also not unique. Open formats, static browser deployment without a desktop install, transparent rules, user-extensible die records, and accessible output remain differentiators; offline desktop design by itself is not unique. |

The [current FAQ](https://www.accuquilt.com/accuquiltable) still directly supports several original observations: Windows/macOS rather than iPad/mobile, no user-added die shapes, module-gated libraries, custom swatch uploads, and fabric calculations that include work-page blocks/borders/sashing but exclude binding, backing, batting, and other materials. The same page is internally stale on BOB support, so newer dated announcements take precedence.

## The Qube family is reusable, but not metadata-free

AccuQuilt’s [16-inch launch announcement](https://www.accuquilt.com/blog/videos/introducing-the-go-qube-mix-and-match-16-finished-block-and-companion-sets) calls it the eighth Qube size. The standard family is 4, 5, 6, 8, 9, 10, 12, and 16 inches. QuiltLab’s independently maintained [die guide](https://www.quiltlab.co/quilting-tools/accuquilt-dies), checked against manufacturer pages in November 2026, lists 124 Qube dies and 18 strip cutters and states the same eight-size family.

The [8-inch set](https://www.accuquilt.com/go-qube-mix-match-8-block.html) provides a useful fixture: shapes 1–5 and 8 are respectively a 4-inch finished square, 2-inch square, 4-inch HST, 4-inch QST, 2-inch HST, and 2 × 4-inch rectangle. Their item numbers are 55708, 55709, 55710, 55711, 55712, and 55715. The [16-inch set](https://www.accuquilt.com/go-qube-mix-match-16-block.html) reuses 55708 and 55710 as shapes 2 and 5, demonstrating both the value of parametric reuse and the need for set aliases rather than duplicated geometry.

<callout icon="shield" bg="yellow">Do not generate a die catalog from set size alone. Shared dies, different board sizes, blade counts, rough-cut strategies, cutter compatibility, and provenance are per-SKU data. A parametric shape recipe can cover geometry while SKU records still require independent sourcing and verification.</callout>

## Free quilt-design tools exist; QuiltMeNot’s mission is a community-owned EQ8 alternative

| Project | Verified position | Reuse or competitive consequence |
| :--- | :--- | :--- |
| Prunus Quilts | [MIT, Vue 3/Quasar, PWA, versioned local files](https://github.com/RagingRoosevelt/quilting_prunusdomestic_com). Its README explicitly says early development and features arriving incrementally. | Strong conventions for offline files, migrations, and user ownership; weak evidence of a reusable validated die/cutting engine. |
| svg_quilter | [MIT Python toolkit](https://github.com/neonfuzz/svg_quilter) for straight-path SVG to FPP grouping, seam allowance, and PDF/PNG output. | Useful algorithms and fixtures for a later FPP phase; not a browser foundation and not straight-seamed die matching. |
| PreQuilt | The [official site](https://prequilt.com/) lists custom blocks, SVG import, yardage/cut lists/backing/binding, and $50/year Basic or $100/year Market plans. | “Browser drafting plus full yardage” is not a new category. No open-source license was identified on the product site. |
| NiftyFifty | Its [vendor comparison](https://niftyfiftyquilting.com/quilt-design-software) claims free custom design, cutting charts, true-size templates, and pattern PDFs. | Treat as a vendor claim pending hands-on testing. Affordability is central to QuiltMeNot’s mission, but a credible EQ8 alternative still needs complete, understandable design-to-output workflows rather than a zero-price label alone. |
| QuiltLab | Its die guide publishes item numbers, sizes, patterns, and a strict rule never to suggest a die even 1/16 inch off. | Validates user demand for exact matching. Independently source facts rather than copying the compilation. |

**EQ8 is the primary product baseline, not merely another competitor.** Electric Quilt’s official [Qube add-ons](https://electricquilt.com/online-shop/accuquilt-go-qube-dynamic-duos/) and [BOB libraries](https://electricquilt.com/online-shop/accuquilt-go-bob-collectors-edition-1/) provide die-compatible blocks, SKU/finished-size organization, and Qube size-conversion references. Its [support guidance](https://support.electricquilt.com/articles/using-accuquilt-add-ons-with-eq8/) explicitly maps EQ8 finished sizes to the chart’s finished sewn size, and EQ8 can emit yardage estimates, rotary charts, templates, and FPP output. These capabilities define the user workflows QuiltMeNot must progressively replace for its target community. The paid Windows/macOS products and closed add-on distribution also explain the affordability and ownership motivation. QuiltMeNot should not pretend that die logic alone substitutes for EQ8; it should combine general quilt design with user-extensible die records, transparent compatibility and verification logic, open project ownership, and accessible browser output.

The product statement is: **a free, local-first, open-source quilt-design and cutting application built by and for the community as an alternative to EQ8, with no license fee, paid feature tier, or required account for core workflows.** It must let users design blocks and quilts, assign fabrics, calculate requirements, produce instructions and true-scale outputs, and use AccuQuilt-compatible dies without surrendering project ownership. Die compatibility rules are inspectable, versioned, testable, and user-extensible. Full EQ8 parity is a long-term direction, not a first-release claim; target-user validation must prioritize the EQ8 workflows that matter most to quilters excluded by its cost.

## EQ8 blog and discussion review: recurring pitfalls to avoid

This review compared independent blogs and quilting discussions with Electric Quilt’s own support documentation. The findings are qualitative signals, not prevalence statistics; EQ8 was not hands-on benchmarked in this pass. Official documentation confirms several underlying behaviors, while individual comments establish how those behaviors can frustrate particular users. The response is to improve the workflow and expose assumptions, not to clone EQ8’s interface.

| Observed pitfall and evidence | Required QuiltMeNot response |
| :--- | :--- |
| **Learning curve and conceptual overhead.** Independent [beginner guidance](https://www.seasonedhomemaker.com/all-about-eq8-software/), a [comparative review](https://stitchinheaven.com/blogs/quilting/the-most-popular-quilt-design-software-options), and a [2025 user discussion](https://www.reddit.com/r/quilting/comments/1n2aodx/should_i_buy_eq8/) repeatedly describe a learning curve, clunky workflows, or dependence on tutorials. | Use task-first flows for design → fabric → calculate → print, progressive disclosure, an in-context glossary, and a small guided sample project. A new user should not need an external video course to complete the core workflow. Built-in accessible help and diagnostics are part of the free-product support model. |
| **Generated cutting is not necessarily the user’s preferred construction method.** A [community discussion](https://www.reddit.com/r/quilting/comments/16e1cnh/quilting_software/) says cutting and sewing options are not always how the user would make the piece; a [designer review](https://geekybobbin.com/eq8-overview/) notes that strip-piecing and two-at-a-time HST methods still require human choice. | Keep construction recipes explicit and selectable. Traditional HST/QST methods, strip subcutting, die methods, and templates carry distinct instructions and provenance. Never label a generated method “best”; show the chosen method, assumptions, and reasonable alternatives supported by the catalog. |
| **Per-block output can leave multiplication to the user.** Electric Quilt’s [own lesson](https://support.electricquilt.com/articles/eq8-lesson-1/) explains that patch counts beside a block diagram are for one block and must be multiplied for repeated blocks. | Aggregate actual required pieces, fabrics, strips, subcuts, capacity, and yardage across the entire quilt automatically. Preserve per-block breakdowns as drill-downs, but never require users to multiply repeated blocks or reconcile colorway totals manually. |
| **Ruler rounding can accumulate into substantial assembly error.** Electric Quilt’s [rounding guidance](https://support.electricquilt.com/articles/understanding-rotary-cutting/) demonstrates a 10-inch block becoming 9 5/8 inches after repeated 1/8-inch rounding and recommends comparing exact values or templates. | Compute exact dimensions first, then evaluate the selected ruler increment against per-piece and accumulated finished-dimension error. If the declared error budget fails, suppress the rotary chart and offer exact values, true-scale templates, or nearby ruler-friendly block sizes. Never silently print the failing rounded plan. |
| **Print size depends on context.** Electric Quilt’s [print guidance](https://support.electricquilt.com/articles/using-eq-printouts-to-make-your-quilt/) warns that a block can print at its drawing-board size from one worktable and its quilt-instance size from another. | Print from stable assembly-instance IDs, not whichever editor happens to be active. Every output records project/version, block instance, finished size, colorway, units, scale, and calibration. The preview explicitly states which quilt instance and size is being exported. |
| **Print arrangement can be repetitive or fragile.** A [user report](https://www.reddit.com/r/quilting/comments/16e1cnh/quilting_software/) describes redoing foundation print placement after leaving the program; Electric Quilt’s [printing options](https://support.electricquilt.com/articles/printing-a-foundation-pattern/) expose several interacting layout settings. | Persist print settings, selected colorway, page size, orientation, tiling, template positions, and arrangement versions in the project. Regeneration after reload must reproduce the same layout and provenance hash unless the user explicitly changes it. FPP sectioning remains later-scope, but the persistence contract applies now. |
| **Saving is not always the familiar save-command model.** Electric Quilt’s [save documentation](https://support.electricquilt.com/articles/understanding-how-to-save-in-eq8/) requires both adding work to the Sketchbook and naming the project; its [educator blog](https://doyoueq.com/blog/2023/06/eq8-lessons-with-lori-beginner-basics-how-to-save-your-projects-quilts-and-blocks/) calls saving a major beginner issue. | Provide continuous local recovery with a visible dirty/recovered/exported state, last-successful-save information, explicit user-named project export, and a clear distinction between browser recovery and a durable downloaded archive. Never make users infer a two-step save ritual or rely on an unnamed Sketchbook. |
| **Fabric import scale and performance need care.** Electric Quilt’s [scale guide](https://support.electricquilt.com/articles/getting-the-correct-fabric-scale/) requires ruler-based calibration; its [fabric-download guidance](https://support.electricquilt.com/articles/downloading-a-manufacturers-fabrics/) warns that some large images can slow the program. Recent users also mention scaling annoyance in the [2025 discussion](https://www.reddit.com/r/quilting/comments/1n2aodx/should_i_buy_eq8/). | Provide guided ruler calibration with independent horizontal/vertical distances, units, and a visual confirmation. Do not infer physical scale from image DPI. Keep swatch scale separate from sewing geometry, process images locally, generate bounded previews, and enforce memory/size budgets without silently degrading the archive’s original asset. |
| **Offline and device expectations vary sharply.** The [community discussion](https://www.reddit.com/r/quilting/comments/16e1cnh/quilting_software/) includes both phone/tablet demand and strong objections to web-only tools that stop working without reliable internet or across browsers. | Treat offline-after-first-load, no-account operation, no license checks, cross-browser testing, high-DPI rendering, explicit file export, and download/upload fallback as core. Browser delivery is not sufficient evidence of device support; publish the actual tested matrix. Generate PDF directly rather than requiring a virtual printer. |
| **Cutting maps and instructions can be too thin.** The [comparative review](https://stitchinheaven.com/blogs/quilting/the-most-popular-quilt-design-software-options) criticizes missing cutting-map output, while a [PatternReview discussion](https://sewing.patternreview.com/SewingDiscussions/topic/122716) shows users struggling to locate usable cutting instructions. | Generate a conservative visual cut map from the canonical instruction plan. Label fabric, strip number, dimensions, actual subcuts, piece IDs, and leftovers. It is a presentation of the validated plan, not a claim of optimal 2D nesting, and it must agree with every other output. |
| **Precision and editing models can surprise users.** A [detailed user account](https://www.reddit.com/r/quilting/comments/16i0t86/best_softwareprogram_for_quilt_design_proscons/) describes 12.001/11.998 sizing artifacts, cumbersome worktable transitions, and blurry interface text. | Keep exact rational block instances and numeric x/y/size controls, make snap behavior explicit, and prohibit floating-point display drift in project dimensions. Render text and controls sharply at high DPI and test block-to-quilt resize round-trips without hidden tolerance adjustments. |
| **EQ8’s breadth is not a reason to expand the MVP indiscriminately.** Discussions mention modern/improv layouts, curves, FPP, EPP, and quilting overlays, but these needs are not uniform. | Keep base Qube shapes 1–5 and 8, straight-set quilts, simple borders, rotary math, and accessible output as the MVP. Record curves, FPP, EPP, advanced layouts, and quilting overlays as separately validated later systems rather than weakening core cutting and save/print behavior. |

## Third gap analysis: real-world variation, reproducibility, and governance

The remaining architectural risks are not additional die shapes or broader EQ8 feature parity. They are physical variation, long-term reproducibility, and the operating model of a community project. These additions define contracts and release gates; they do not expand the base-Qube MVP boundary.

| Gap | Required contract and release response |
| :--- | :--- |
| **Fabric stock and preparation** | Model nominal and usable WOF, selvedge removal, defects, prewashing, and measured post-preparation dimensions. Distinguish yardage, fat quarters, remnants, and user-defined rectangular stock. Support fabric already owned and report shortages rather than always converting requirements into purchases. Shrinkage estimates are labelled assumptions and never silently alter exact design geometry. |
| **Physical measurement protocol** | A verification run records calibrated equipment, measurement resolution, raw per-dimension results, fabric, thread, machine, pressing method, operator, layer count, die or board identifier, visible wear, and measurement uncertainty. Nominal and scant quarter-inch seams are explicit sewing profiles; pressing and fabric distortion are tested rather than hidden as universal correction factors. |
| **Physical printer verification** | Correct PDF points are insufficient. Test Letter and A4 output through representative viewers, browsers, operating systems, and printers; cover actual-size versus fit-to-page behavior, margins, tiling overlap, and registration marks. Measure the printed calibration controls with a ruler. The release gate concerns the paper result. |
| **Reproducible projects** | Each project records the catalog, construction-recipe, instruction-plan, and application versions used for its outputs. After an update, regenerate the original result from those versions or explain the differences and require explicit non-destructive migration. A catalog correction must never silently rewrite an existing quilt’s cutting instructions. |
| **Editor transaction behavior** | Provide undo and redo across geometry, fabric, colorway, layout, and print settings. Writes and migrations are atomic; crashes, interrupted upgrades, quota exhaustion, and malformed imports leave a recoverable prior state. Consequential migrations provide a readable change summary before commitment. |
| **Licensing, governance, and interoperability** | Before community contributions, choose licenses for code, catalog data, block recipes, documentation, and original diagrams; define contributor licensing or DCO policy, user ownership of projects and exports, review authority for verification claims, dispute handling, security disclosure, deprecation, and maintainer succession. Do not imply EQ8 project import, proprietary-library compatibility, or lossless conversion without separate research and tests. The initial commitment is open QuiltMeNot JSON plus documented CSV, SVG, and PDF exports. |
| **Representative target-user research** | Recruit quilters excluded by EQ8’s cost, AccuQuilt owners and rotary-only quilters, beginners and experienced designers, imperial, metric, and mixed-unit users, disabled quilters using their own assistive technology, and users on lower-powered devices or unreliable connections. Test complete workflows rather than collecting feature preferences alone. |
| **Performance and storage budgets** | Declare target project sizes and device classes, including block instances, fabric assets, page counts, startup and calculation latency, memory, and offline storage. Test browser eviction and quota exhaustion. Large-swatch limits alone do not prove that a large quilt remains usable. |
| **Localization beyond units** | English-only remains a valid MVP boundary, but geometry code must not embed English instruction fragments, decimal-point-only parsing, imperial-only syntax, or Letter-only printing. Decimal commas, translated terminology, and additional paper sizes must not require a second calculation engine. |
| **Private diagnostics, trustworthy releases, and safety** | No default telemetry. Diagnostic export is user initiated, previewable, and redacts project or swatch content. Pin dependencies, inventory them, provide release checksums or signatures and rollback procedures, and prevent silent service-worker updates from changing output. Generated instructions include appropriate rotary-cutter, die-cutter, blade-handling, and pressing safety guidance. Verification badges describe dimensional evidence, not a guarantee for every physical setup. |

<callout icon="shield" bg="orange">These requirements need explicit recosting rather than absorption into the existing roadmap. The planning increment is 10–20 hours for evidence design, 40–70 for the validation spike, 140–230 additional cumulative hours for a trimmed release, and 190–310 additional cumulative hours for the community EQ8-alternative MVP. They remain planning ranges, not commitments.</callout>

# Adversarial findings tighten the acceptance contract

The architecture remains viable, but only with the following distinctions treated as normative rather than left to implementation judgment.

| Challenged assumption | Adjusted finding |
| :--- | :--- |
| A design piece supplies a die feature recipe | That inverts the dependency. Match a generic requirement key to die candidates; dog-ear and notch recipe versions belong to the selected candidate and its verification record. |
| One successful block verifies a die | It validates one fixture only. Use `physically-tested` for the spike and reserve `physically-verified` for repeated independent trials with no hidden averaging of failures. |
| Two child rotations define a sewn join | They do not. Named anchors, edge IDs, endpoint alignment, and derived translations are required; otherwise the example project is geometrically under-specified. |
| Per-group pass sums are optimal | They are a conservative, unbatched baseline and may overstate labor. Valid multi-fabric stacking is a later planning feature, not something to deny or silently assume. |
| A PWA makes local projects durable | Offline caching and IndexedDB do not constitute backup. Explicit file export, crash recovery, service-worker update tests, and safe archive/SVG handling are required. |
| Rational strings alone make records safe and exact | Physical dimensions also need positive-value constraints, consistent verification enums, canonical serialization, and a specified hash algorithm. |
| Grain is a directed vector | Grain is normally an undirected axis, optionally supplemented by warp direction. Directional print has a directed up vector; the two must not share semantics. |
| A narrow die-planning utility fulfills the EQ8-alternative mission | It does not. Die-aware cutting is one integrated capability. Target-user sessions must test complete design-to-output workflows and identify which EQ8 functions are essential, which can arrive later, and whether the free community-owned application is understandable and useful to the people it is intended to serve. |

# ADR-001: adopt a design-first, die-aware, local-first parametric kernel

**Status:** Proposed. Acceptance requires the validation spike, physical sew-test gates, and output-comprehension gates in this document, not merely a successful software demonstration. Acceptance permits further development with `physically-tested` records; it does not justify a broader `physically-verified` claim.

## Context

QuiltMeNot needs to produce designs that are visually coherent, traditionally pieceable, and cuttable with a user’s actual dies. It must preserve user ownership through open files and static hosting while avoiding unsupported claims of physical compatibility. The architecture must make incorrect cutting advice difficult to emit accidentally.

## Decision drivers

1. Correct finished dimensions and constant seam allowances across block scaling.
2. No “close enough” die recommendations, including 1/16-inch near misses.
3. Construction instructions that describe units and seams, not just polygons.
4. Explicit grain, fabric-face, directional-print, rotation, and reflection constraints.
5. Traceable die metadata and a separate physical-verification state.
6. True-scale vector print and calibrated projector output, with non-drag, non-color-only interaction and semantic alternatives.
7. Offline static deployment with versioned, validated, migratable project files.
8. Minimize initial UI and geometry-kernel risk; defer optimization and general freeform drafting.
9. Recover local work across reloads and service-worker upgrades without treating browser storage as a backup.
10. Fail closed on malformed projects, archive traversal, resource bombs, active SVG content, and non-positive physical dimensions.

## Considered architecture and scope strategies

| Strategy | Time and reuse | Correctness risk | Extensibility |
| :--- | :--- | :--- | :--- |
| **A. Clean parametric core from scratch** | Roughly 160–240 hours to a vertical kernel and small test UI; little direct reuse. | Lowest domain-model risk if templates and construction are designed together; danger of underestimating data work. | Best long-term boundaries for dies, recipes, planning, and exporters. |
| **B. Fork Prunus Quilts** | Potential 50–100 hours of shell/file/PWA reuse after a 2–5 day code audit; core die work remains. | Medium-high integration risk: early codebase, no proven die semantics, and dependency/architecture coupling. | Attractive only if upstream goals align and contributions are welcome; otherwise a parallel core is still required. |
| **C. Headless kernel plus minimal spike harness** | 185–285 hours to tested geometry, matching, exact unit conversion and cut calculations, basic plans, SVG/PDF fixtures, layered and flattened projector-file fixtures with physical projection checks, repeated sewing and physical-print tests, stock and measurement protocols, version-pinned reproduction and migration preflight, transactional recovery checks, accessibility design review, output-comprehension checks, and a CLI or deliberately thin UI. | Fastest way to expose false assumptions; risk is throwing away harness code or stopping before physical validation. | Strong if public APIs and schemas are stable and the harness is explicitly disposable. |

## Decision

Choose **C as the validation stage, followed by A for the product**. Build DOM-free TypeScript modules in one repository, initially as folders rather than a prematurely published package fleet: `model`, `geometry`, `dies`, `construction`, `plan`, and `export`. Use Vitest and golden files from the first commit. Keep the UI framework undecided until the spike proves the core contracts.

Do not fork Prunus now. Revisit if its maintainer wants compatible die semantics and its code audit demonstrates that its schema, migration, PWA, and file handling can be reused without weakening the core. svg_quilter remains a later FPP reference, not a dependency of the straight-seamed kernel.

## Consequences

- **Positive:** geometry and match rules can be property-tested without a browser; exporters and future Rust/WASM implementations share contracts; physical fixtures become regression assets; the eventual UI cannot silently invent its own seam semantics.
- **Negative:** two small harnesses are written before a polished editor; some CLI/test-harness work is intentionally discarded; framework selection and visual design happen later.
- **Operational:** every die record needs provenance and review. Physical verification becomes a recurring data-governance task, not a one-time coding task.
- **Compatibility:** pure TypeScript is sufficient for the spike. Clipper2 WASM is introduced only when concave offsets or freeform booleans justify its binary size, quantization boundary, and independent port audit.

# Easy parts versus deceptively hard parts

| Area | Assessment |
| :--- | :--- |
| Squares, rectangles, HST/QST templates | **Easy to moderate.** Direct parametric recipes and exact parameter matching are straightforward; physical dog-ear profiles still require fixtures. |
| Finished/cut/construction separation | **Moderate and essential.** The main risk is inconsistent duplication, which stable derivation pipelines prevent. |
| Generic exact outline equivalence | **Hard.** Rotated seam offsets are irrational; curves compound the problem. Use semantic templates and restrict unverified imports. |
| Traditional assembly instructions | **Hard.** A planar face graph lacks unit names, seam intent, pressing strategy, and human-readable grouping. Store typed construction recipes. |
| Passes, rough cuts, and yardage | **Moderate to hard.** Simple identical rectangles are easy; layered directional multi-shape boards and mixed subcuts become constrained packing problems. |
| True-scale vector PDF | **Moderate.** Point-based geometry is deterministic; page layout, font embedding, printer settings, and independent preflight need engineering. |
| Accessible editor | **Hard but tractable if designed in.** A semantic HTML model and complete keyboard command path must coexist with SVG from the start. |
| Freeform drafting, curves, BOB, FPP | **Separate later phases.** Each introduces different mathematics, rights questions, or construction rules. |

# Resolve the geometry model without false exactness

## Finished geometry: exact parameters and topology

Use arbitrary-precision rational values for authored lengths and parameters, serialized as strings such as `"1/4"` or `"9/2"` inches. JavaScript BigInt-backed numerator/denominator pairs avoid JSON number precision loss. A 1/64-inch snap grid is a useful UI constraint for the initial composer, but it is not the universal geometry representation.

1. Persist shape family, exact parameters, assembly topology, fabric role, and transforms; derive finished polygons rather than independently editing their vertices.
2. Use integer matrices for the dihedral D4 operations: quarter-turn rotations and reflections. Store fabric-face changes separately from geometric transforms.
3. Compare exact template family and normalized parameters for straight-edged supported dies. Never use an epsilon to declare a near-size die compatible.
4. Use robust predicates for topology construction when freeform drafting arrives; rational inputs do not make downstream floating-point intersections exact.

## Cut geometry: intrinsic seam rules and derived numeric paths

A die’s seam allowance is intrinsic to its cut template, not a second global allowance applied during export. Rotary cut geometry may use the project allowance; die matching succeeds only when the project and template seam semantics agree.

The common claim that straight-edged seam offsets remain rational is false. For a finished HST with vertices (0,0), (4,0), and (0,4), offsetting each edge outward by 1/4 inch makes the diagonal cut line `x + y = 4 + √2/4`. Its intersection with `y = -1/4` has an irrational x coordinate. The nominal cut leg is approximately 4.853553 inches, not a rational 1/64-inch value.

Accordingly, the spike should generate supported convex templates analytically, retain symbolic formulas where useful, and convert to double precision only at a documented boundary. Test distances, invariants, and expected algebraic values numerically; test compatibility through exact match keys. Do not run every design through a general offset engine.

## Published “cut sizes” are several different measurements

A second research pass on 2026-12-31 supports the conventional formulas but rejects a generic `cutSizeIn` field. AccuQuilt’s [pattern-translation guide](https://www.accuquilt.com/blog/translate-quilt-patterns-with-go-qubes) gives finished size + 7/8 inch for a traditional HST source square and + 1 1/4 inches for QST, while calling Qube shape 3 “4 1/2-inch cut, 4-inch finished.” Independent patterns substitute [SKU 55710 for 4 7/8-inch squares](https://sewcanshe.com/diamond-in-a-square-3-yard-quilt-pattern/) and [SKU 55711 for 5 1/4-inch squares](https://sewcanshe.com/free-3-yard-baby-quilt-pattern-starship/). A [SKU-specific retailer listing](https://www.worldweidner.com/products/accuquilt-go-half-square-triangle-4-finished-square-die-55710) also reports 4 1/2-inch cut and 4-inch finished sizes. These values are consistent only when each measurement keeps its own meaning.

| Quantity for the 4-inch HST example | Value | Permitted interpretation |
| :--- | :--- | :--- |
| Finished sewn unit | 4 × 4 inches | Assembly target after adjacent seams consume allowances. |
| Unfinished sewn unit | 4 1/2 × 4 1/2 inches | Manufacturer/retailer “cut size” for the HST unit; not the physical blade’s bounding box. |
| Traditional source square | 4 7/8 × 4 7/8 inches | Input to a conventional two-at-a-time HST method; not a measured die outline. |
| Analytic pre-feature offset leg | ≈ 4.853553 inches | Derived outward-offset polygon before dog-ear clipping; neither the marketed unit size nor a measured blade dimension. |
| Rough-cut square | 5 1/4 × 5 1/4 inches | Fabric-coverage strategy for the Qube SKU, including placement allowance; not finished or blade geometry. |
| Physical blade outline | Unknown | Requires direct measurement and sewn validation of the exact SKU and recipe. |

The same distinction applies to QST: the traditional source square is 5 1/4 inches, the analytic pre-feature base and height are approximately 5.207107 and 2.603553 inches, and the unfinished hourglass unit is 4 1/2 inches. The small difference between a rounded traditional source dimension and an analytic outline is not evidence of physical blade equivalence.

<callout icon="shield" bg="yellow">The indexed 2023 [Cutting Equivalents Chart](https://www.accuquilt.com/media/refcharts/GO_Cutting_Equivalents_Chart-QQJ31.pdf) presents a 4 1/4-inch value in its “Actual Die Cut or Hand Cut Size” column beside a 4-inch HST row that includes SKU 55710. That conflicts with the manufacturer’s translation guidance, the 4 1/2-inch unfinished-unit listing, and independent 4 7/8-inch substitutions. Record this as an unresolved source conflict. Do not use the row as a blade specification or silently rewrite it to fit the formula.</callout>

When general offsets become necessary, [Clipper2](https://github.com/AngusJohnson/Clipper2) supplies robust integer polygon booleans and offsets under the permissive Boost Software License 1.0. Its integer coordinates still require an explicit scale/quantization policy. The upstream project is transitioning maintenance, and the [WASM port is independent](https://github.com/ErikSom/Clipper2-WASM); pin and audit the exact port rather than assuming upstream maintenance covers it.

## Curves and imported custom outlines

Do not promise exact equivalence for imported curves. Cubic Bézier offsets are not generally cubic Béziers, and flattening introduces a chord error. Preserve original SVG path data and physical units, record calibration, and hash the normalized source. Identical source outlines may match by identity; independently measured or flattened outlines can only return `candidate-unverified` until physically approved.

Custom die import belongs after the MVP. The importer must validate scale, document physical measurement uncertainty, and prevent unverified records from receiving a “verified exact” output badge.

# Compatibility is a semantic decision, not polygon similarity

## Canonical match keys

Each design requirement defines a `requirementKey` from family, canonical finished parameters, intrinsic seam-allowance profile, and required handedness. A die candidate carries those compatibility fields plus its die ID, cut-feature recipe version, and verification state. The design piece does not need to know dog-ear or notch recipes. Matching normalizes allowed D4 transforms, compares exact requirement keys, then snapshots the selected candidate key into the result. Board layout angle is excluded from piece geometry and handled as a board-to-fabric transform.

```
requirementKey = family
               + canonicalFinishedParameters
               + seamAllowanceProfile
               + requiredHandedness

candidateKey = requirementKey
             + dieId
             + cutFeatureRecipeVersion

match = exactRequirementKeyEquality
      AND allowedTransformExists
      AND grainPolicySatisfied
      AND fabricFaceSatisfied
      AND directionalPrintSatisfied
      AND cutterCompatible

output = candidateKey
       + geometryVerification
       + provenanceHash
```

Dog ears, notches, and registration features belong to the candidate’s cut-feature recipe and selected output, not to the generic design requirement. They do not license a near match to a different finished shape. A 4-inch HST and a 4 1/16-inch HST must never share a requirement key.

## Cutting method and confidence are orthogonal

| Output field | Allowed meaning |
| :--- | :--- |
| `method` | `die`, `strip-plus-rotary-subcut`, `die-plus-rotary-trim`, or `rotary-only`. |
| `geometryVerification` | `derived-unverified`, `community-measured`, `physically-tested`, or `physically-verified`. Manufacturer versus community metadata provenance is recorded separately in `metadataStatus`. |
| `match` | `exact-parametric`, `custom-source-identity`, or `unverified-candidate`. There is no approximate-exact state; `exact-parametric` does not assert physical cut fidelity. |
| `provenanceHash` | SHA-256 over the RFC 8785 canonical JSON representation of the normalized die records and template versions used, repeated in exports for reproducibility. |

`exact-parametric` means exact equality between declared requirement and candidate parameters. It does not mean the manufacturer published the complete cut outline or that a physical sample passed. The UI and PDF must always pair the match label with its independent verification state.

# Construction recipes drive geometry and instructions

The three models remain distinct, but their dependency direction matters:

```
parametric construction recipe + fabric assignments
        → finished pieces and seam topology
        → cut requirements
        → die/rotary methods and material plan
        → accessible instructions and exports
```

For the MVP, use typed nodes such as `piece`, `join`, `unit`, `grid`, `row`, `sashing`, and `border-ring`. Each node knows its finished dimensions, child order, seam references, and instruction template. Repetition references definitions rather than copying polygons. Derived planar topology validates that units tile without gaps or overlaps.

Do not infer traditional piecing order solely from planar subdivision. Leake et al.’s [FPP research](https://mackenzieleake.com/projects/paperpiecing/files/FPP_small.pdf) proves a dual-hypergraph acyclicity condition for foundation paper piecing and generates sewing orders by leaf plucking. That is valuable later, but FPP sew-and-flip feasibility is not the same problem as generating conventional HST-unit → block → row instructions.

# Model grain, face, and print as separate constraints

A geometric rotation does not fully describe a fabric placement. Track piece, assembly, and fabric coordinate frames, plus a separate cutter feed axis. Grain is normally an undirected axis, with optional warp direction where warp/weft matters; directional print has an optional directed up vector; right-side-up/down is a separate face state.

| Constraint | Required behavior |
| :--- | :--- |
| Grain policy | Template declares permitted straight-grain axes or bias policy. Compare undirected axes modulo 180° unless warp direction is explicitly constrained. A candidate transform is rejected if it puts a restricted edge on the wrong grain. |
| Handedness | Reflection of a chiral piece requires an allowed mirrored template or cutting right-side-down; record the face consequence. |
| Directional print | Arbitrary rotation is disallowed. Group pieces by required print orientation rather than assuming every rotation has equal yield. |
| Bias exposure | Compute each seam edge’s angle to grain and warn when a user-selected placement creates unintended bias edges. |
| Board angle | Store blade/board transforms and feed-axis grain requirements per SKU; do not bake an assumed global 5° angle into every die. AccuQuilt’s [accuracy guidance](https://www.accuquilt.com/blog/how-to-get-the-most-accurate-cuts-from-your-fabric-cutter) recommends lengthwise grain through the roller for geometric shapes but crosswise placement for open-ended strip blades, so feed direction cannot be inferred solely from finished-piece grain. |

# Cutting plans and yardage need conservative algorithms first

## Rotary instructions must be projections of one canonical plan

Every `rotary-only` and `strip-plus-rotary-subcut` output must derive from one versioned `instructionPlan`. That plan links the construction recipe and requirement IDs to fabric assignments, finished dimensions, seam allowance, explicitly typed cut dimensions, usable width of fabric, strip counts, actual subcut sequences, grain/face/print constraints, waste assumptions, and warnings. The cut list, yardage calculator, semantic HTML, SVG labels, PDF booklet, tiled templates, and layered or flattened projector PDF render this same plan; no exporter may independently recalculate dimensions, counts, rounding, handedness, or instruction order.

Capacity and required production must remain distinct. For S01, three 2 1/2-inch strips at 40-inch usable WOF provide 24 potential rectangles, but the project requires only 18. The canonical actual subcut sequence is **8 + 8 + 2**, with six unused positions recorded as remaining capacity rather than six pieces the user is told to cut. Yardage still accounts for all three strips. Any difference between what an output expresses must be labelled, never contradictory.

## Projector-file export is an MVP output

The primary projector artifact is a direct, offline-generated, true-scale vector PDF using optional-content groups (layers), derived from the same canonical cut requirements and instruction plan as the printed templates. Community projector-file guidance consistently emphasizes calibration layers, whole pieces, thick lines, large labels, generous panning margins, explicit mirrored pieces, and top-level layers for viewer compatibility ([Seamwork projector FAQ](https://help.seamwork.com/hc/en-us/articles/4402983283475-Projector-Files-FAQ), [Projector Sewing overview](https://projectorsewing.com/all-about-projector-files/), and [community design recommendations](https://sashasewist.info/projectorfiledesigners/)). These are projector-specific presentation requirements, not permission to create another geometry engine.

| Contract area | MVP requirement |
| :--- | :--- |
| **Canonical scene and measurement meaning** | Projector layout consumes requirement IDs, fabric assignments, allowed transforms, grain, face, print, handedness, and typed cut outlines from the canonical plan. Cut outlines are primary; finished or seam lines are separately styled and labelled. Finished dimensions, unfinished units, traditional source squares, rough cuts, and die blade outlines cannot be interchanged. Units and visual settings never alter path geometry, counts, match keys, or provenance. |
| **Whole-piece artboards** | Use one untiled artboard when declared viewer and page-box limits permit. Otherwise paginate only between complete pieces, repeat calibration and project context on every artboard, and provide an index. Never split a piece across pages, overlap pieces, silently downscale, or claim optimal nesting. Leave generous navigation margins and persist artboard order, margins, selected layers, colors, labels, and layout version. |
| **Layers and fallbacks** | Provide documented top-level layers for imperial calibration, metric calibration, light background, dark background, cut outlines by useful fabric or requirement group, labels, grain or directional-print markers, and optional seam lines. Do not depend on nested-layer support. Publish the tested viewer and projection-application matrix; also export a flattened PDF containing an explicitly selected layer set for viewers without reliable optional-content support. Existing SVG may use the same scene and physical units but is not labelled universally projector compatible. |
| **Projection calibration** | Include imperial and metric calibration grids with large labelled frames, independent horizontal and vertical controls, diagonals, and center and corner checks. Instructions require physical mount alignment before software zoom, measurement across the usable cutting area, and recalibration after movement or setup changes. A file cannot correct projector tilt, non-uniform scaling, focus, or keystone distortion. If measurements exceed the declared tolerance, cutting is blocked rather than excused by a correct-looking center square. |
| **Projection legibility and accessibility** | Offer high-contrast light and dark schemes, projector-oriented heavy strokes and large labels, and text or pattern meaning in addition to color. Projector-oriented defaults may use nominal 4-point strokes and 20-point labels, but stroke centerlines remain the exact cut paths and presentation settings never move geometry. Labels identify project or version, assembly instance, colorway, piece and fabric IDs, cut quantity, measurement kind, units, scale, verification state, and provenance hash. Semantic HTML remains the accessible instruction alternative; a projected visual scene is never the only way to obtain the instructions. |
| **Grain, face, reflection, and quantity** | Show grain axes and directional-print up vectors, align pieces only through allowed transforms, and avoid unnecessary fabric rotation. Provide full pieces rather than assuming folded-fabric cutting. Where handedness matters, emit explicit left and right or mirrored pieces with unambiguous cut-one-of-each instructions and face-up or face-down state. Never let a generic Cut 2 label silently create two identical pieces when a mirrored pair is required. |
| **Verification boundary** | Inspect page boxes, path coordinates, layer defaults, flattened output, fonts, and provenance digitally, then physically project and measure representative fixtures in the center and at the extents. Complete a projected cut-and-sew trial before claiming physical testing. One projector, viewer, and mount combination verifies only that setup; broader claims require the published test matrix. Direct export works offline without a virtual printer, remote service, or account. |

**Evidence boundary:** the detailed projector-file conventions cited above come predominantly from garment-sewing workflows. They are transferable output guidance, not proof that the QuiltMeNot quilting workflow is understood or useful. Target-user sessions must include projector-using quilters and test block and piece selection, fabric grouping, grain and directional print, mirrored pairs, large-project navigation, calibration comprehension, and projected cutting.

<callout icon="verified-check">Projector export adds 5–10 evidence-design hours, 15–25 spike hours, and 55–90 cumulative hours through the community EQ8-alternative MVP. The trimmed-release phase itself receives no additional feature commitment; its cumulative range increases only because the evidence and spike now include projector fixtures. Full layered and flattened projector export is required for the community MVP.</callout>

```json
{
  "schema": "qmn.instruction-plan/v1",
  "method": "strip-plus-rotary-subcut",
  "requirementIds": ["s01-rectangle"],
  "fabricId": "fabric-a",
  "finishedPiece": { "widthIn": "2/1", "heightIn": "4/1" },
  "cutPiece": { "widthIn": "5/2", "heightIn": "9/2", "measurementKind": "rotary-cut-outline" },
  "usableWofIn": "40/1",
  "stripWidthIn": "5/2",
  "stripCount": 3,
  "subcutLengthIn": "9/2",
  "actualSubcutsPerStrip": [8, 8, 2],
  "requiredPieces": 18,
  "capacityPieces": 24,
  "unusedCapacityPieces": 6,
  "yardage": {
    "beforeContingencyIn": "15/2",
    "contingencyPercent": 10,
    "afterContingencyIn": "33/4",
    "purchase": { "value": "1/4", "unit": "yd" },
    "purchaseLengthIn": "9/1",
    "purchaseLengthM": "1143/5000"
  }
}
```

## Open-licensed reuse and independent fixtures

Use open projects to strengthen implementation and testing, not as unexamined authorities for sewing correctness. Pin every reused dependency or fixture to an exact commit, retain its license and notices, record the files or algorithms reused, and run QuiltMeNot’s own differential and physical tests. Public source without an explicit license is not reusable code. Instruction prose and diagrams must remain original parametric output rather than copied proprietary pattern text.

| Project | Reviewed license and role | MVP use and boundary |
| :--- | :--- | :--- |
| [Prunus Quilts](https://github.com/RagingRoosevelt/quilting_prunusdomestic_com) | MIT; browser application and specifications | Audit local-first files, migrations, offline behavior, and output fixtures for reusable conventions. Do not fork now and do not assume its yardage or cutting estimates have been physically validated. |
| [svg_quilter](https://github.com/neonfuzz/svg_quilter) | MIT; Python geometry and print toolkit | Use its seam-allowance, labeling, flipped-output, PDF/PNG, and end-to-end fixtures as independent differential evidence where applicable. It targets FPP, so it is not a rotary-method or traditional instruction-order oracle. |
| [Clipper2](https://github.com/AngusJohnson/Clipper2) / [Clipper2-WASM](https://github.com/ErikSom/Clipper2-WASM) | Permissive geometry kernels; audit the exact port | Compare numeric offsets and polygon invariants against analytic supported templates. Geometry agreement does not validate wording, construction order, grain policy, or physical cutting accuracy. |
| [pdf-lib](https://pdf-lib.js.org/) | Open-source PDF generation | Use for independently inspected vector output, page boxes, calibration controls, and physical units. It supplies no quilting semantics, so all instruction content still comes from the canonical plan. |

## Rotary-instruction consistency vectors

| ID | Vector | Required result |
| :--- | :--- | :--- |
| I01 | S01 actual cuts versus strip capacity | Every output reports 18 required rectangles, three strips, actual subcuts 8 + 8 + 2, capacity 24, and six unused positions. No output tells the user to cut 24 pieces or calculates yardage from only two strips. |
| I02 | HST/QST method and allowance consistency | Finished unit, unfinished unit, traditional source square, analytic outline, and rough cut keep their labels across HTML, SVG, PDF, and cut lists. Seam allowance is applied exactly once, and cutting steps reference the same construction-recipe version and requirement IDs. |
| I03 | Open-license fixture provenance | A reused upstream fixture records project, exact commit, license, local modifications, and expected differences. A differential mismatch blocks release until investigated; neither upstream agreement nor a successful snapshot alone counts as physical verification. |

## Metric conversion and the cut calculator are MVP features

“Standard” is implemented as imperial/US-customary quilting units with explicit metric equivalents. NIST defines **1 inch as exactly 25.4 mm** and derives **1 yard as exactly 0.9144 m** ([NIST length guidance](https://www.nist.gov/pml/owm/si-units-length)). User input retains its original rational value and unit; computation normalizes to exact rational inches for the existing die and construction contracts. Conversion and rounding for display happen only at the output boundary. Never maintain separate imperial and metric geometry or yardage calculations that can drift.

```json
{
  "schema": "qmn.measurement/v1",
  "input": { "value": "4953/40", "unit": "mm" },
  "canonicalIn": "39/8",
  "measurementKind": "traditional-source-square",
  "display": {
    "imperial": "4 7/8 in",
    "metric": "123.825 mm",
    "approximate": false
  }
}
```

| Measurement | Exact equivalent | Required interpretation |
| :--- | :--- | :--- |
| 1/4-inch seam allowance | 6.35 mm | Exact conversion; 6 mm or 6.5 mm is a different allowance, not an equivalent die-match parameter. |
| 2 1/2-inch strip | 63.5 mm | Exact converted strip width; do not round before calculating subcuts. |
| 4 1/2-inch rectangle length | 114.3 mm | Exact converted cut dimension; preserve its measurement kind. |
| 4 7/8-inch HST source square | 123.825 mm | Traditional source square, not an unfinished HST unit or blade outline. |
| 40-inch usable WOF | 1,016 mm / 101.6 cm | Usable fabric width after the user’s exclusions, not assumed nominal bolt width. |
| 1 yard / 1/4 yard | 0.9144 m / 0.2286 m | Exact length conversion; retailer purchase increments remain separately configurable. |

### Easy converter behavior

- Provide a standalone, offline-capable converter and the same component inline beside dimensions. Accept value plus unit for inches, yards, millimeters, centimeters, and meters; support mixed fractions, fractions, and decimal input with explicit errors for ambiguous or non-positive physical dimensions.
- Offer one-click unit swapping, keyboard-operable unit selectors, copyable results, and imperial-only, metric-only, or dual-unit display. Preserve the exact rational internally and mark rounded working values with ≈ and the selected precision. A unit preference changes presentation, never the construction requirement or provenance hash.

### Cut calculator behavior

The standalone calculator and project-generated calculator share one headless engine. Inputs are construction method, finished dimensions, seam allowance, required piece count, usable WOF, unit preference, contingency, and purchase increment. Square/rectangle strip-subcut, traditional two-at-a-time HST, and traditional four-at-a-time QST methods are separate recipes; the calculator must not apply one generic “cut size” formula to every shape or claim a calculated traditional source square is die geometry.

- Outputs include typed cut dimensions, strip width and count, actual subcuts per strip, required pieces, capacity and unused positions, residuals, exact required fabric length, contingency-adjusted length, and rounded purchase length in the selected unit system. Show the formula and assumptions in plain language and provide the same results to the accessible instruction plan.
- Calculate with exact values, apply contingency once, then round upward to the user-selected retailer increment. Converting a pre-rounded imperial purchase into metric is not the same operation as rounding the exact requirement to a metric increment; the UI must label which purchase policy was selected.

## Second adversarial review: additional findings and corrections

| Challenged assumption or failure | Correction now required |
| :--- | :--- |
| Round to familiar metric values before geometry or matching | Rejected. Keep exact rationals through construction, matching, nesting, and yardage. Round only for labelled display or the final purchase increment. |
| 6 mm or 6.5 mm is interchangeable with 1/4 inch | Rejected. The exact conversion is 6.35 mm. A user-selected 6 mm or 6.5 mm allowance creates a different requirement and must not silently match a 1/4-inch die profile. |
| Separate imperial and metric calculators are acceptable | Rejected. One canonical engine and instruction plan produce both presentations. Unit toggles must not alter requirement IDs, match keys, geometry, piece counts, or provenance. |
| S01’s 8 1/4-inch contingency-adjusted length is the rounded purchase | Rejected and corrected in the sample. The imperial purchase is 1/4 yard = 9 inches = 0.2286 m. The 8 1/4-inch value is retained separately as the exact contingency-adjusted requirement. |
| A metric purchase is just the rounded imperial purchase converted | Not necessarily. Start from the exact required length and apply the selected metric increment. A 0.25 m purchase policy is distinct from a 1/4-yard policy, even though both may be valid choices. |
| A generic shape-plus-allowance formula can drive every calculator method | Rejected. Construction method is mandatory. Square/rectangle, HST, QST, die, and rough-cut semantics remain typed and independently tested. |
| Metric output needs only a converted label on an imperial PDF | Rejected. Physical print geometry must remain true-scale in PDF points and SVG units, with independent horizontal/vertical 1-inch and 50-mm calibration controls. Labels never rescale geometry. |
| Automated accessibility scans establish an accessible product | Rejected. Manual assistive-technology workflows, non-drag alternatives, reflow, cognitive-load review, and disabled-user sessions are release gates. |
| Catalog coverage means every base Qube SKU is physically verified | Rejected. The MVP may catalog all eight base sizes, but each SKU retains its own derived-unverified, community-measured, physically-tested, or physically-verified state. |

## Accessibility and unit-conversion acceptance vectors

| ID | Vector | Required result |
| :--- | :--- | :--- |
| A01 | Non-drag editing parity | A keyboard-only user and a single-pointer user can perform every required selection, insertion, movement, rotation, reflection, deletion, and reorder operation with equivalent model results and visible focus. |
| A02 | Converter and calculator with assistive technology | Labels, units, examples, errors, results, and approximations are announced correctly. Focus does not jump unexpectedly, and a completed result is available as a status message without per-keystroke chatter. |
| A03 | Reflow, target size, and obscured focus | Core workflows remain usable at 400% zoom and 320-CSS-pixel reflow. Sticky UI does not hide focused controls, targets satisfy the declared WCAG 2.2 AA policy, and no required operation depends on fine dragging. |
| A04 | Instruction alternatives | Semantic HTML exposes every diagram’s content and all cutting steps in a logical reading order. Large-print and high-contrast modes preserve units and piece IDs; untagged PDF is not represented as accessible PDF. |
| N01 | Exact conversion round-trips | 1/4 in = 6.35 mm, 2 1/2 in = 63.5 mm, 4 7/8 in = 123.825 mm, and 1 yd = 0.9144 m. Exact rational round-trips preserve the original value; display rounding never feeds back into computation. |
| N02 | Metric allowance is not silent substitution | Entering 6 mm or 6.5 mm does not become a 1/4-inch requirement. The calculator shows the exact chosen value and die matching rejects incompatible seam profiles. |
| N03 | S01 dual-unit cut calculation | The engine returns three strips, actual subcuts 8 + 8 + 2, 18 required pieces, 7 1/2 inches before contingency, 8 1/4 inches after contingency, and a 1/4-yard purchase = 9 inches = 0.2286 m under the imperial purchase policy. |
| N04 | Unit toggle and metric purchase policy | Switching display units leaves canonical values, match keys, counts, and provenance unchanged. Selecting a 0.25 m retailer increment instead recomputes upward from the exact 0.20955 m contingency-adjusted requirement and is not labelled as exactly 1/4 yard. |

## EQ8-pitfall regression and workflow vectors

| ID | Vector | Required result |
| :--- | :--- | :--- |
| E01 | First-use guided workflow | A new target user creates an 8-inch Pinwheel, assigns two fabrics, chooses units, calculates whole-quilt requirements, and exports instructions without external tutorial material. Every critical workflow misunderstanding is fixed and retested. |
| E02 | Exact resize and layout coordinates | A 12-inch block remains exactly 12 inches through block → quilt → export round-trips, never 12.001 or 11.998. Numeric x/y, block size, sashing, borders, and overall quilt dimensions agree exactly across views. |
| E03 | Whole-quilt aggregation and colorways | Repeated blocks and differently colored instances produce correct automatic totals by requirement and fabric with no manual multiplication. Per-block drill-downs sum to the whole, and the selected colorway is the one exported. |
| E04 | Accumulated rounding failure and alternative | For seven rectangles across a 10-inch block with 1/4-inch allowance and 1/8-inch ruler rounding, the preflight predicts a 9 5/8-inch assembled width and blocks the chart. It offers exact/template output or a ruler-friendly 10 1/2-inch alternative instead of hiding the 3/8-inch error. |
| E05 | Print context and layout persistence | An 8-inch block definition placed as a 12-inch quilt instance exports at 12 inches with the correct instance and colorway. Print settings, page layout, template positions, tiling, and selected colorway survive reload and produce the same provenance hash. |
| E06 | Unambiguous recovery and export state | Users can distinguish recovered browser state from a durable exported project. Dirty, recovered, exported, and failed-save states are visible; reload, offline restart, and service-worker upgrade do not silently discard work. |
| E07 | Fabric scale and large-image handling | Horizontal and vertical ruler calibration produces the declared physical swatch scale independent of DPI. Changing swatch scale never changes sewing geometry, and oversized imports are bounded or rejected with an accessible diagnostic rather than freezing the editor. |
| E08 | Offline, high-DPI, and direct export | After the declared first-load preparation, the tested workflow works with networking disabled and no account or license check. PDF downloads directly without a virtual printer, and text/control rendering remains legible at high DPI in the published browser matrix. |
| E09 | Visual cut-map consistency | The S01 cut map shows three strips with actual subcuts 8 + 8 + 2, 18 required pieces, and six unused positions. Every strip, dimension, piece ID, and leftover agrees with the canonical plan, HTML, SVG, and PDF. |
| E10 | Construction-method choice | Two-at-a-time HST, QST, die, strip-subcut, and template fixtures retain their selected method and assumptions through calculation and export. The application offers supported alternatives without silently switching methods or declaring one universally best. |

## Third-gap acceptance and release vectors

| ID | Vector | Required result |
| :--- | :--- | :--- |
| G01 | Stock, preparation, and shortages | Nominal and measured post-preparation stock remain distinct. Yardage, fat-quarter, remnant, and custom-stock fixtures respect usable dimensions and grain; an insufficient owned-fabric supply produces a shortage rather than an invented purchase or silent geometry change. |
| G02 | Measurement uncertainty and sewing profile | Independent trials preserve raw measurements, calibrated equipment, setup metadata, and per-dimension outcomes. Nominal and scant quarter-inch profiles are not interchanged, and no failed dimension is averaged away. |
| G03 | Physical Letter and A4 printing | Representative end-to-end print paths produce measured calibration controls within the declared tolerance. Fit-to-page, margin, tiling, and registration failures are detected or clearly blocked rather than being inferred correct from PDF geometry. |
| G04 | Project version pinning and migration | A project regenerates its original semantic instruction plan under the recorded catalog and recipe versions. An update either preserves that result or presents a non-destructive migration diff; the pre-migration project remains recoverable. |
| G05 | Undo, atomic editing, and recovery | Undo and redo cover model and output settings. Interrupted writes, migrations, quota failures, and malformed imports cannot leave a partially committed current project or destroy the last valid recovery state. |
| G06 | Community rights and interoperability boundary | Code, data, documentation, contributor, generated-output, verification-review, security, and succession policies are approved before public contribution intake. No unsupported EQ8 import or proprietary-library compatibility claim appears in product output or documentation. |
| G07 | Representative workflow research | Participants cover the declared cost, construction-method, experience, unit, disability, device, and connectivity segments. Critical failures in complete design-to-sew workflows are fixed and retested rather than converted into optional feature requests. |
| G08 | Project-scale performance and storage | The declared maximum fixture meets startup, editing, calculation, export, and memory budgets on the published device matrix. Storage eviction and quota exhaustion produce recovery-safe, accessible diagnostics without project loss. |
| G09 | Locale-safe parsing and output architecture | Decimal-comma and decimal-point fixtures follow explicit locale rules without ambiguous parsing. English, translated-test, imperial, metric, Letter, and A4 presentations share the same canonical geometry and instruction plan. |
| G10 | Private diagnostics, release integrity, and safety | No telemetry leaves the device by default. A diagnostic bundle requires consent, preview, and redaction; release integrity and rollback checks pass; service-worker updates do not silently change output; printed instructions include the declared physical-safety guidance. |

## Projector-export acceptance vectors

| ID | Vector | Required result |
| :--- | :--- | :--- |
| P01 | Canonical whole-piece projector scene | A chiral, directional-print fixture emits complete uncut pieces with explicit left and right labels, correct face and grain, required quantities, and distinct cut and seam semantics. Geometry, counts, units, and provenance agree with the canonical plan and all other exports. |
| P02 | Layered and flattened projector PDFs | Top-level calibration, background, cut-group, label, marker, and seam layers have documented defaults in the tested layer-capable viewers. A flattened fallback contains exactly the selected layer set. Over-limit layouts paginate only between whole pieces and never silently scale or split them. |
| P03 | Physical projection calibration and sewing | Imperial and metric controls measure within declared tolerances horizontally and vertically at the center and usable extents, and frame diagonals expose non-square projection. A projected cut-and-sew fixture passes its dimensional gates; keystone, movement, focus, or scale failure blocks cutting and records the setup as unverified. |
| P04 | Persistent, accessible, offline projector output | Layer selections, light or dark scheme, labels, line settings, margins, artboard order, colorway, and calibration preference survive reload with the same provenance hash. Export works offline, no meaning depends on color alone, and semantic HTML supplies the same required instructions and quantities. |

The formula `ceil(pieces / shapes-per-pass)` is valid only inside a homogeneous group after `shapes-per-pass` has accounted for usable blade instances, user-selected layer count, fabric face, and orientation. Summing these groups is a conservative unbatched baseline, not a minimum pass count: valid multi-fabric stacks could share passes, but only a later coverage-, face-, grain-, and print-aware planner may combine them.

1. Group requirements by die, fabric, transform/face, and layer policy; compute and sum passes as a labelled conservative unbatched baseline, never as an optimal or minimum total.
2. Represent rough cutting as strategies—rectangle, strip-and-fanfold, or board-cover region—not just blade bounding box plus an arbitrary margin.
3. For strip subcuts, calculate identical-length yield as `floor(usableWOF / subcutLength)`. Use first-fit decreasing for mixed lengths and show residual waste; do not claim optimal nesting.
4. Treat `floor(usableWOF / subcutLength)` as ideal arithmetic. Record actual usable WOF after selvage removal, rough-cut and placement allowances, and the selected subcut method; never substitute nominal fabric width for measured usable width.
5. Round final purchase yardage upward only after usable-width loss, seam joins, and a configurable waste buffer. Keep raw math and rounded purchase advice separate.
6. Make straight binding/backing/batting calculators explicit recipe types. Defer bias binding, mitered borders, directional backing layouts, and longarm-specific rules until their inputs exist.

# Generate physical output in points, with an accessible HTML sibling

Use [pdf-lib](https://pdf-lib.js.org/) (MIT) for the initial vector booklet and templates. It runs in JavaScript environments and draws vector paths and text. Define one PDF user-space unit as 1/72 inch, so Letter is 612 × 792 pt and a calibration square is exactly 72 × 72 pt. Tiling is a coordinate transform with page clip rectangles, overlap, registration marks, page coordinates, and dashed internal seam lines—not a screenshot.

Typst (Apache-2.0) is attractive for sophisticated layout, but requiring a service or introducing a large browser compilation pipeline is not justified for the spike. A small explicit PDF layout engine is easier to preflight against physical dimensions. SVG export carries physical units independently; DXF remains later.

Large-print, high-contrast PDF is not automatically screen-reader-accessible PDF. pdf-lib should not be presented as a PDF/UA or tagged-PDF solution. Generate a semantic HTML instruction booklet with the same content as the accessible sibling, and treat PDF tagging as a separate later requirement if needed.

# JSON format sketch: die definitions

Use JSON Schema draft 2020-12 for validation and TypeBox or an equivalent validator for TypeScript types. Rational values are strings; IDs are stable namespaced identifiers; display names are editable metadata rather than lookup keys. The following is a schema fragment, intentionally showing the important constraints rather than every metadata field.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://quiltmenot.example/schemas/die-v1.schema.json",
  "type": "object",
  "required": [
    "schema", "id", "manufacturer", "itemNumber", "board",
    "shape", "yield", "provenance"
  ],
  "properties": {
    "schema": { "const": "qmn.die/v1" },
    "id": { "type": "string", "pattern": "^[a-z0-9.-]+:[a-z0-9.-]+$" },
    "manufacturer": { "type": "string" },
    "itemNumber": { "type": "string" },
    "board": {
      "type": "object",
      "required": ["widthIn", "heightIn", "compatibleCutters"],
      "properties": {
        "widthIn": { "$ref": "#/$defs/positiveRationalInch" },
        "heightIn": { "$ref": "#/$defs/positiveRationalInch" },
        "compatibleCutters": {
          "type": "array",
          "items": { "type": "string" },
          "minItems": 1,
          "uniqueItems": true
        }
      },
      "additionalProperties": true
    },
    "shape": {
      "type": "object",
      "required": [
        "family", "recipe", "parameters", "seamAllowanceIn",
        "featureRecipeVersion", "handedness"
      ],
      "properties": {
        "family": {
          "enum": ["square", "rectangle", "hst", "qst", "custom-outline"]
        },
        "recipe": { "type": "string" },
        "parameters": {
          "type": "object",
          "minProperties": 1,
          "additionalProperties": { "$ref": "#/$defs/positiveRationalInch" }
        },
        "seamAllowanceIn": { "$ref": "#/$defs/positiveRationalInch" },
        "unfinishedUnit": {
          "type": "object",
          "required": ["widthIn", "heightIn"],
          "properties": {
            "widthIn": { "$ref": "#/$defs/positiveRationalInch" },
            "heightIn": { "$ref": "#/$defs/positiveRationalInch" }
          }
        },
        "traditionalSourceSquareIn": {
          "$ref": "#/$defs/positiveRationalInch"
        },
        "featureRecipeVersion": { "type": "string", "minLength": 1 },
        "handedness": { "enum": ["achiral", "left", "right"] }
      }
    },
    "yield": {
      "type": "object",
      "required": ["bladeInstances"],
      "properties": {
        "bladeInstances": { "type": "integer", "minimum": 1 },
        "recommendedMaxCottonLayers": { "type": "integer", "minimum": 1 }
      }
    },
    "provenance": {
      "type": "object",
      "required": ["metadataStatus", "geometryVerification", "sources"],
      "properties": {
        "metadataStatus": {
          "enum": ["manufacturer-metadata", "community-measured", "user-authored"]
        },
        "geometryVerification": {
          "enum": [
            "derived-unverified", "community-measured",
            "physically-tested", "physically-verified"
          ]
        },
        "sources": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "object",
            "required": ["uri", "retrievedOn", "fields"],
            "properties": {
              "uri": { "type": "string", "format": "uri" },
              "retrievedOn": { "type": "string", "format": "date" },
              "fields": {
                "type": "array",
                "items": { "type": "string" },
                "minItems": 1,
                "uniqueItems": true
              }
            }
          }
        }
      }
    }
  },
  "$defs": {
    "rationalInch": {
      "type": "string",
      "pattern": "^-?(0|[1-9][0-9]*)/[1-9][0-9]*$"
    },
    "positiveRationalInch": {
      "type": "string",
      "pattern": "^[1-9][0-9]*/[1-9][0-9]*$"
    }
  }
}
```

An 8-inch Qube shape 3 record could then begin as follows. The rough-cut values come from AccuQuilt’s [fabric reference chart](https://www.accuquilt.com/media/refcharts/GO_Fabric_Reference_Chart-QQJ29.pdf); the derived cut recipe remains explicitly unverified until a physical test.

```json
{
  "schema": "qmn.die/v1",
  "id": "accuquilt:55710",
  "manufacturer": "AccuQuilt",
  "itemNumber": "55710",
  "name": "GO! Half Square Triangle-4 in Finished Square",
  "setAliases": [
    { "setId": "accuquilt:55776", "qubeSizeIn": "8/1", "shapeNumber": "3" }
  ],
  "board": {
    "widthIn": "6/1",
    "heightIn": "6/1",
    "compatibleCutters": ["go-me", "go", "go-bolt", "go-big"]
  },
  "shape": {
    "family": "hst",
    "recipe": "qube-hst-v1",
    "parameters": { "finishedSquareIn": "4/1" },
    "seamAllowanceIn": "1/4",
    "unfinishedUnit": { "widthIn": "9/2", "heightIn": "9/2" },
    "traditionalSourceSquareIn": "39/8",
    "featureRecipeVersion": "dogears-qube-hst-v1-unverified",
    "handedness": "achiral"
  },
  "grain": {
    "policy": "straight-axes",
    "allowedAxes": [0, 1],
    "pairRightSidesRecommended": true
  },
  "yield": {
    "bladeInstances": 2,
    "recommendedMaxCottonLayers": 6
  },
  "roughCutStrategies": [
    {
      "kind": "square-per-two-blades",
      "widthIn": "21/4",
      "heightIn": "21/4",
      "source": "manufacturer-fabric-reference"
    }
  ],
  "provenance": {
    "metadataStatus": "manufacturer-metadata",
    "geometryVerification": "derived-unverified",
    "sources": [
      {
        "uri": "https://www.accuquilt.com/go-qube-mix-match-8-block.html",
        "retrievedOn": "2026-12-31",
        "fields": ["itemNumber", "name", "parameters", "board", "setAliases"]
      },
      {
        "uri": "https://www.accuquilt.com/media/refcharts/GO_Fabric_Reference_Chart-QQJ29.pdf",
        "retrievedOn": "2026-12-31",
        "fields": ["yield", "roughCutStrategies"]
      },
      {
        "uri": "https://www.accuquilt.com/blog/translate-quilt-patterns-with-go-qubes",
        "retrievedOn": "2026-12-31",
        "fields": ["shape.unfinishedUnit", "shape.traditionalSourceSquareIn"]
      }
    ]
  }
}
```

## Required die-record invariants

- Item number plus manufacturer identifies a physical product; a parametric recipe identifies geometry. Neither substitutes for the other.
- Every manufacturer-metadata field has a source and retrieval date. Geometry verification is recorded separately.
- Changing a cut feature recipe increments its version and invalidates affected physical-verification claims.
- Unknown families fail closed to rotary-only output. They never silently enter approximate matching.
- Board compatibility and maximum layers constrain planning, not finished-shape equality.
- Generic rational arithmetic may accept signed values, but every physical length, finished parameter, board dimension, and seam allowance must validate against the positive-length definition.
- Enable JSON Schema format assertions for source URIs and dates. Normalize rationals and records before hashing; use RFC 8785 canonical JSON and SHA-256 so key order and insignificant formatting cannot change provenance hashes.
- Reject a generic `cutSizeIn` as blade geometry. Store finished unit, unfinished unit, traditional source square, analytic pre-feature geometry, measured physical outline, and rough-cut strategy as separate typed quantities with their own provenance.
- Treat `recommendedMaxCottonLayers` as an upper recommendation, never as the default tested layer count. The planner must use the user-selected or physically tested layer policy and expose it in the cut plan.

# JSON format sketch: project files

A project stores intent and construction, not generated cut plans. Finished geometry, match results, yardage, and exports are deterministic outputs tagged with engine and die-catalog hashes. This prevents a saved project from preserving stale or contradictory cut paths.

```json
{
  "schema": "qmn.project/v1",
  "id": "project:01Jexample",
  "name": "Pinwheel validation quilt",
  "settings": {
    "lengthUnit": "in",
    "seamAllowanceIn": "1/4",
    "usableWofIn": "40/1",
    "wasteFraction": "1/10",
    "purchaseRoundingYd": "1/8",
    "geometryConvention": "canonical-anchors-v1"
  },
  "inventory": {
    "cutters": ["go"],
    "dieIds": ["accuquilt:55710", "accuquilt:55715"],
    "customDieRecords": []
  },
  "fabrics": {
    "A": { "kind": "solid", "color": "#1F4E79", "directional": false },
    "B": { "kind": "solid", "color": "#F2F2F2", "directional": false }
  },
  "definitions": {
    "shapes": {
      "hst4": {
        "family": "hst",
        "parameters": { "finishedSquareIn": "4/1" }
      }
    },
    "units": {
      "hstAB": {
        "kind": "join",
        "join": {
          "allowanceIn": "1/4",
          "left": { "child": 0, "edge": "hypotenuse" },
          "right": { "child": 1, "edge": "hypotenuse" },
          "alignment": "reverse-endpoints"
        },
        "children": [
          { "shape": "hst4", "fabric": "A", "transform": "r0" },
          { "shape": "hst4", "fabric": "B", "transform": "r0" }
        ]
      }
    },
    "blocks": {
      "pinwheel8": {
        "kind": "grid",
        "finishedSizeIn": "8/1",
        "cells": [
          [
            { "unit": "hstAB", "transform": "r0" },
            { "unit": "hstAB", "transform": "r90" }
          ],
          [
            { "unit": "hstAB", "transform": "r270" },
            { "unit": "hstAB", "transform": "r180" }
          ]
        ]
      }
    }
  },
  "layout": {
    "kind": "straight-set",
    "rows": [
      [
        { "block": "pinwheel8", "transform": "r0" },
        { "block": "pinwheel8", "transform": "r90" }
      ]
    ],
    "sashing": null,
    "borders": []
  },
  "extensions": {}
}
```

Shape recipes own canonical local coordinates, named seam-edge IDs, and anchors. A `join` references child indices and named edges; `reverse-endpoints` determines the relative rotation and translation needed to make the seams coincident with opposing seam directions. Child transforms express design or fabric orientation before join placement; grid transforms act about the unit’s finished center. Derived assembly transforms are outputs, not independently persisted geometry, and fabric face remains a separate optional state.

## Persistence and migration rules

- The plain project is a UTF-8 `.qmn.json` file. A shareable `.qmnb` bundle is ZIP containing `project.json`, a manifest, and content-addressed swatch assets.
- User-uploaded swatches stay local unless the user exports a bundle. Manufacturer swatches require explicit redistribution permission.
- Loading validates the complete document before changing application state. Unknown families and malformed references fail with actionable errors; unknown extension keys are preserved where practical.
- Every schema version has fixtures and forward migrations. A newer reader never writes an older version than it read.
- Cut plans record engine version, die-catalog hash, project hash, and verification summary. They are regenerable artifacts, not source of truth.
- CSV is an inventory-import convenience only. Item numbers are normalized as strings, ambiguous rows require user resolution, and CSV never establishes geometry.

## Browser durability and untrusted bundles

- Use IndexedDB for crash recovery, not as the sole project archive. Show dirty/recovery state, request persistent storage where available, and provide an explicit `.qmn.json` or `.qmnb` save/export action.
- Use the File System Access API where available and a download/upload fallback elsewhere, including iPad and Safari workflows. A successful cache write is never reported as a durable file save.
- Apply schema migrations to a copy during service-worker upgrades. Keep the prior application and recovery snapshot available until the new version opens and exports the project successfully; never clear old caches first.
- Reject archive absolute paths, parent traversal, duplicate normalized names, hash mismatches, excessive expansion ratios, and file-count/size limits before extraction or state mutation.
- Treat imported SVG as active content. Block scripts, event handlers, external resources, and dangerous references; sanitize in an isolated context or rasterize previews rather than injecting raw SVG into the application DOM.
- Use a restrictive Content Security Policy and keep imported project data, swatches, and recovery snapshots local unless the user explicitly exports them.

# MVP boundary: base Mix & Match Qube sets only

| Included after the spike | Explicitly excluded |
| :--- | :--- |
| Base Mix & Match Qube sets in 4, 5, 6, 8, 9, 10, 12, and 16-inch sizes, limited to base shapes 1, 2, 3, 4, 5, and 8. Source every SKU, board, cutter-compatibility record, and set alias; reuse geometry only when exact parametric requirements match. Qube 8 remains the validation-spike fixture, not the whole MVP catalog. | Base Qube shapes 6 and 7 (square-on-point and parallelogram), Companion Angles, Companion Corners, every other companion set, strip-cutter dies, BOB, appliqué, and curves. Angle support is a separate later release, not a hidden MVP dependency. |
| Generic rotary strip widths and rectangles, identical and conservative mixed-length subcuts, and grain/face constraints. These basic construction calculations do not imply support for strip-cutter dies. | Strip-cutter die compatibility, optimal 2D nesting, directional-print optimization, automatic fan-fold planning, and arbitrary angled strip shapes. |
| Typed unit/block recipes, 12 independently sourced public-domain blocks, straight-set layout, sashing/cornerstones, simple straight borders. | Freeform seam drafting, planar face extraction as an editing paradigm, on-point layouts, mitered borders, automatic traditional sew-order inference. |
| Die and rotary methods with explicit construction-method choice, whole-quilt aggregation, passes by homogeneous group, rough cuts, conservative visual cut maps, top yardage, straight binding, simple backing and batting, plus the standalone imperial/metric converter and shared cut calculator with exact conversion, rounding-error preflight, and configurable purchase increments. | Bias binding, complex backing/longarm layouts, specialty materials, and guaranteed minimum fabric claims. |
| Open JSON/bundle, local solids/patterns and ruler-calibrated user swatches, SVG/PNG, direct vector PDF booklet and tiled templates, layered and flattened whole-piece projector PDFs with imperial/metric calibration and light/dark schemes, semantic HTML instructions, and persistent print/projector-layout and colorway settings. | DXF, FPP, accounts/cloud sync, community registry, URL sharing, and bundling third-party fabric libraries. |
| Offline PWA, full command/keyboard and non-drag path, piece tree, labels/patterns/grayscale preview, large-print output, WCAG 2.2 AA design review, manual assistive-technology test scripts, and disabled-user workflow sessions. | A claim of WCAG conformance based only on automated scans, or tagged accessible PDF without a dedicated implementation. |

## Accessibility acceptance criteria

- Every drag operation has a single-pointer and keyboard alternative; numeric position, rotation, reflection, insertion, deletion, and reorder commands operate on the same model.
- The semantic HTML mirror exposes quilt → block → unit → piece relationships, selected fabric, dimensions, cutting method, and warnings. SVG is a projection, not the only interface.

The accessibility review adopts [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) as the design target for the browser application and semantic HTML. This is a target, not a conformance claim. Automated scans can assist, but release acceptance requires manual keyboard, zoom/reflow, screen-reader, cognitive-load, print-output, and disabled-user review.

| Review area | Finding incorporated into the plan |
| :--- | :--- |
| Editor and canvas | A keyboard path around the canvas is insufficient if pointer users can still perform operations that keyboard and single-pointer users cannot. Every drag, rotate, reflect, insert, delete, reorder, and selection action needs an equivalent command or numeric control operating on the same model. Focus must remain visible, logical, and unobscured by sticky toolbars. |
| Screen-reader model | The quilt → block → unit → piece tree must expose names, fabric, dimensions, units, selection, validation state, and actions. The visual canvas and SVG cannot be the only way to understand or edit a design. Dynamic selection and calculation updates need deliberate status announcements without unexpected focus movement. |
| Converter and calculator | Every input has a persistent visible label, an explicit unit control, accepted-format examples, and programmatically associated errors. Support mixed fractions such as `4 7/8`, rational input such as `39/8`, and decimals. Do not rely on placeholder text, color-only errors, or live-region chatter on every keystroke; announce a completed result or validation summary politely. |
| Low vision, reflow, and motor access | Test 400% zoom and 320-CSS-pixel reflow, text resizing, high contrast, visible focus, and reduced motion. WCAG 2.2’s AA minimum pointer target is 24 × 24 CSS pixels with exceptions; use 44 × 44 as the design preference where practical. No essential action may require fine dragging or multipoint gestures. |
| Fabric and diagram perception | Color is never the sole carrier of fabric, piece, warning, or validation meaning. Provide text labels, patterns, grayscale preview, contrast-checked lines and controls, and a textual alternative for every diagram. User swatches need editable names rather than automatic color names alone. |
| Cognitive load and units | Use plain-language steps, consistent terminology, one primary action per instruction step, and no requirement for mental unit conversion. Offer imperial-only, metric-only, and dual-unit display preferences. Dual-unit output must not create cluttered or contradictory instructions; approximations are visibly marked and repeated values remain identical. |
| Exported instructions | Semantic HTML is the primary accessible instruction format. SVG requires a text equivalent, and PDF remains a print artifact until tagged reading order, document structure, and assistive-technology behavior are separately implemented and tested. Large-print and high-contrast instructions are required; automated PDF generation alone does not establish accessibility. |

### Accessibility review and release protocol

1. Review wireframes and the canonical instruction plan before editor implementation, including converter/calculator labels, errors, focus order, non-drag commands, and single/dual-unit presentation.
2. Run automated checks during development, then manually test complete design → calculate → convert → export workflows with keyboard-only navigation, NVDA/Firefox or NVDA/Chrome, VoiceOver/Safari on macOS and iPadOS where available, 400% zoom/reflow, high contrast, and reduced motion.
3. Include people with relevant access needs in moderated sessions. Test comprehension and task completion with real block design, unit conversion, cutting calculations, recovery, and printed/HTML instructions rather than asking only whether the interface seems accessible.
4. Block release on unresolved critical keyboard traps, inaccessible required controls, missing text alternatives, incorrect announced units, or instructions that cannot be followed with the declared output format. Publish the tested matrix and remaining limitations; never claim conformance from scans alone.
- Touch targets meet WCAG 2.2 AA’s 24 × 24 CSS-pixel minimum, with 44 × 44 as the practical design goal. Focus remains visible and unobscured.
- Piece labels and line styles survive grayscale; no instruction depends only on color. Live announcements occur on committed actions, not every pointer-move frame.
- Large-print instructions use 18–24 pt body text, high-contrast line art, distinct cut/seam styles, and an equivalent semantic HTML booklet.
- Automated checks supplement manual keyboard, VoiceOver, and NVDA tests; they do not establish conformance by themselves.

# IP, provenance, and data governance

The proposed guardrails are directionally strong. Individual dimensions and item numbers are factual data, but that does not automatically make an entire curated compilation, diagram, instruction booklet, or blade arrangement safe to copy. Independently collect fields needed for compatibility, link to sources, and author original diagrams and prose.

No official AccuQuilt trademark-use guide was located in this review. Before public launch, have counsel review the nominative compatibility statement, project identity, and data distribution. The working statement “Compatible with AccuQuilt GO! Qube dies; not affiliated with or endorsed by AccuQuilt” is a sensible draft, not a legal clearance.

- Use Apache-2.0 or MIT for original code after a contributor/patent policy decision; use CC0 for original factual die data where possible and CC-BY-4.0 only when attribution propagation is desired.
- Keep content licenses per record and preserve attribution in packs and exports. Do not mark public-domain block recipes without documenting the basis for that status.
- Do not scrape or redistribute manufacturer instruction PDFs, product photos, diagrams, proprietary BOB layouts, licensed artist designs, or fabric swatches.
- Pin dependency versions and generate an SBOM/license report. MIT applies to Prunus, svg_quilter, and pdf-lib; Clipper2 is BSL-1.0; Typst is Apache-2.0. A compatible license does not validate correctness or maintenance.

# Validation spike: prove a sewable vertical slice

**Goal:** given a versioned die catalog and a Pinwheel project, produce a match report, cut list, conservative yardage, SVG preview, true-scale PDF, and semantic HTML instructions without an interactive editor. Then cut and sew the same fixtures and test output comprehension with target users. The spike succeeds only if digital and physical results agree within declared tolerances and users can interpret method, match, and verification labels. Passing fixtures are `physically-tested`, not automatically `physically-verified`.

## Deliverables

1. A DOM-free TypeScript library with rational values, D4 transforms, square/rectangle/HST/QST templates, semantic matching, typed construction, strip subcuts, homogeneous die-pass grouping, and basic yardage.
2. A CLI reading the example project and die records, failing with structured diagnostics for unsupported or unverified requests.
3. Golden SVG, PDF, HTML, and JSON outputs plus an independent PDF geometry preflight. No canvas screenshot printing.
4. Manufacturer-source fixtures for Qube 8 shapes 1–5 and 8, one strip family, provenance tests, schema round-trips, and migration fixtures.
5. A deliberately thin preview UI only if needed for visual inspection; no investment in drag editing, accounts, or a component framework.
6. A physical-test log with die SKU, fabric and actual usable WOF, selected and maximum layer counts, grain direction, cutter feed direction, board transform, cutter, measurements, photographs kept as validation evidence, and sewing observations.
7. A moderated output-comprehension report from 5–8 target quilters, including people who cannot justify EQ8’s cost, experienced die users, and people with relevant access needs. This tests whether the outputs and EQ8-alternative mission are understood and useful and captures priority design workflows; it does not claim editor usability before an editor exists.

## Concrete automated test vectors

| ID | Vector | Required result |
| :--- | :--- | :--- |
| R01 | Rational normalization | `2/4` normalizes to `1/2`; negative values work; zero denominators and unsafe numeric inputs are rejected. |
| G01 | 4-inch finished square, 1/4-inch allowance | Rotary cut is 4 1/2 × 4 1/2 inches. Scaling finished size to 8 inches gives 8 1/2, not 9 inches: allowance does not scale. |
| G02 | 4-inch HST offset | Diagonal cut line is `x + y = 4 + √2/4`; nominal leg is `4 + 1/2 + √2/4 ≈ 4.853553` inches before any die-specific dog-ear feature. |
| G03 | HST scale invariance | Doubling finished coordinates doubles finished area by four; the 1/4-inch normal offset and nominal leg extension remain constant. |
| G04 | 4-inch QST template | For finished vertices (0,0), (4,0), and (2,2), four pieces tile the intended square. Before die-specific features, outward 1/4-inch offsets give nominal base `4 + (1 + √2)/2 ≈ 5.207107` inches and height `2 + (1 + √2)/4 ≈ 2.603553` inches; each cut edge is 1/4 inch from its finished seam line within numeric tolerance. |
| M01 | Qube 8 shape 3 / SKU 55710 | A generic 4-inch HST requirement with no die feature recipe returns `method=die`, `match=exact-parametric`, the selected candidate key, and current verification metadata. |
| M02 | Near miss | A 4 1/16-inch HST does not match the 4-inch die, regardless of transform or epsilon configuration. |
| M03 | Quarter-turn and grain-axis equivalence | Rotating an achiral HST by 90° can match. The undirected grain axis transforms modulo 180°, while the directed print vector transforms separately and may reject the placement. |
| M04 | Synthetic chiral template, test-only | A mirrored synthetic chiral piece matches only when the template permits it; output records the required right-side-down/face change. Directional print can still reject it. This unit fixture does not add parallelograms to the MVP. |
| S01 | 18 rectangles, 2 × 4 inches finished | Cut size is 2 1/2 × 4 1/2 inches. At 40-inch usable WOF, each 2 1/2-inch strip yields eight rectangles; 18 require three strips. |
| Y01 | S01 purchase rounding | Three strips consume 7 1/2 inches before buffer. With 10% waste, 8 1/4 inches ≈ 0.2292 yard rounds upward to 1/4 yard, not 1/8 yard. |
| S02 | Mixed subcut lengths | First-fit decreasing never over-allocates a strip; residual lengths are reported and no optimal-nesting claim appears. |
| P01 | 25 HSTs, two blades, selected six-layer fixture | Using an explicitly selected six-layer policy, a homogeneous group has at most 12 pieces per pass and requires three passes. Reducing the selected policy to three layers yields six per pass and five passes; neither value is an implicit default. |
| P02 | Two fabrics or print orientations | Pass counts are computed per group and summed as a labelled conservative unbatched baseline. Unused capacity is not pooled into a misleading minimum, and valid cross-fabric stacking is neither assumed nor declared impossible. |
| C01 | 8-inch Pinwheel | Four HST units and eight triangles are derived; instructions name unit assembly before the 2 × 2 block join. |
| C02 | Invalid construction | A gap, overlap, unresolved seam role, incompatible join anchors, ambiguous endpoint alignment, or cyclic unit definition blocks cutting-plan generation. |
| J01 | Project round-trip | Supported data and extension keys survive; output has the current schema version and no generated cut plan embedded. |
| J02 | Untrusted project | Malformed rationals, oversized assets, invalid IDs, and missing references produce diagnostics without partial state mutation. |
| X01 | US Letter PDF | Page box is 612 × 792 pt; independent path inspection finds a 72 × 72 pt calibration square and vector cut/seam paths. |
| X02 | Two-page tiled template | Clipped geometry joins across pages, overlap and registration marks agree, and no page scales the template to fit. |
| X03 | SVG physical units | The root dimensions and viewBox preserve inches independently of the PDF exporter; raster PNG is preview-only. |

## Additional adversarial acceptance vectors

These cases close failure modes exposed by challenging the contracts. M05, D01, and J03–J05 are automated tests; X04 is a print-preflight test; U01 and V01 are human/physical acceptance gates.

| ID | Vector | Required result |
| :--- | :--- | :--- |
| M05 | Requirement/candidate separation | A generic requirement has no `featureRecipeVersion`. Matching selects a candidate and snapshots its recipe/version; changing that recipe changes provenance without changing the finished requirement. |
| D01 | Non-positive physical lengths | Zero and negative board, finished-shape, strip, and seam dimensions are rejected even though the generic signed rational parser can represent them. |
| J03 | Reload, crash, and service-worker upgrade | Committed recovery state survives reload and upgrade; migration runs on a copy; the prior version remains usable until the migrated project opens and exports successfully. |
| J04 | Malicious archive and SVG | Traversal, duplicate names, expansion bombs, hash mismatches, scripts, event handlers, and external references fail before extraction, DOM insertion, network access, or state mutation. |
| J05 | Canonical provenance hash | Object key order, formatting, and equivalent rational spellings do not change the SHA-256 hash; a semantic die or recipe change does. |
| X04 | Non-uniform print scaling | Long horizontal and vertical control dimensions detect different X/Y scale factors and origin offsets. Include independent 1-inch and 50-mm controls and verify their vector geometry as well as their labels. A correct 1-inch square alone is insufficient evidence, and changing unit labels must never rescale the artwork. |
| U01 | Target-user output comprehension | In 5–8 moderated sessions, participants distinguish die versus rotary method, exact-parametric versus physical verification, and the required next action. Every critical misunderstanding is resolved and retested. |
| V01 | Single test versus repeatability | One passing fixture earns only `physically-tested`. `physically-verified` requires three independent cut-and-sew trials with every per-dimension gate passing; averaging cannot hide a failure. |

## Sizing-evidence regression vectors

| ID | Vector | Required result |
| :--- | :--- | :--- |
| G05 | HST measurement semantics | For a 4-inch finished HST, finished unit 4 inches, unfinished unit 4 1/2 inches, traditional source square 4 7/8 inches, analytic pre-feature leg ≈ 4.853553 inches, and Qube rough cut 5 1/4 inches remain distinct and non-interchangeable. |
| G06 | QST measurement semantics | Traditional source square 5 1/4 inches, analytic base ≈ 5.207107 inches, analytic height ≈ 2.603553 inches, and unfinished hourglass unit 4 1/2 inches retain separate labels and provenance. |
| D02 | Ambiguous imported cut size | A record containing only `cutSizeIn=4 1/2` cannot generate a blade outline. The importer requires a declared measurement kind and source or rejects the geometry while preserving nominal metadata. |
| M06 | Shared shape, different SKU | SKUs 55710 and 55031 may share the 4-inch finished HST requirement while retaining different board dimensions, blade instances, rough cuts, compatible cutters, and verification records. |
| P03 | Maximum versus tested layers | A six-layer cotton maximum does not silently become the selected planning value. The plan records the actual layer policy and flags it when untested for the fabric/die combination. |
| F01 | Feed-axis policy | Geometric-die and strip-die fixtures independently record grain relative to the roller feed axis. A valid finished-piece grain transform cannot override an incompatible feed policy. |

The acceptance suite now contains **70 vectors**: 21 core automated vectors, eight adversarial acceptance cases (including human and physical gates), six sizing-evidence regressions, three rotary-instruction consistency vectors, eight accessibility/unit-conversion vectors, ten EQ8-pitfall regression/workflow vectors, ten third-gap acceptance and release vectors, and four projector-export vectors. The count describes planned coverage, not tests already executed.

## Property and differential tests

- Generate random rational square/rectangle dimensions and verify translation, D4 round-trips, constant allowance, and canonical-key normalization.
- For supported convex templates, compare analytic offsets with a Clipper2 implementation at the numeric boundary; do not treat the same implementation as its own oracle.
- For one rotary fixture, independently parse the generated HTML, SVG, and PDF and compare requirement IDs, dimensions, actual piece counts, strip counts, and subcut sequences with the canonical instruction plan. Snapshot equality alone is insufficient because a consistently wrong renderer can preserve its own mistake.
- Verify area and perimeter relationships with independent formulas, and compare PDF path bounds against the exported geometry.
- Fuzz project JSON, transforms, and strip packers. Every failure must be explicit; silent fallback from die to rotary is forbidden unless the output labels the changed method.

## Physical sew-test protocol

1. **Print preflight.** Print Letter and A4 fixtures at 100% / actual size with “fit to page” disabled. Measure the 1-inch square plus long horizontal and vertical control dimensions and page origins. Reject any scale other than 1:1, non-uniform scaling, or unexpected offsets before cutting fabric.
2. **HST block.** Cut eight triangles with SKU 55710, following the recorded grain and face rules. Sew four HST units and one 8-inch Pinwheel without unplanned trimming.
3. **QST unit.** Cut four QST pieces with SKU 55711 and assemble the intended hourglass unit. Check diagonal alignment, point truncation, and final size.
4. **Strip rectangles.** Cut the S01 rectangle set using the selected strip method and compare subcut count, residual fabric, grain, and finished dimensions with the plan.
5. **Controls and replication.** Repeat the HST and QST fixtures in three independent cut-and-sew trials, varying fabric batch or behavior at least once. Include a rotary-cut control from the same derived geometry so cutting-record error can be distinguished from sewing technique. Measure units before final assembly.
6. **Record evidence.** Measure flexible fabric with a repeatable method, photograph alignment and finished units, and log fabric behavior. Start with one layer before testing additional layers. Record lengthwise/crosswise grain relative to the machine feed axis; geometric-die and open-ended strip-die guidance may differ. Treat six cotton layers as a recommended maximum, not a validated default.

Proposed physical acceptance targets are maximum absolute error of 1/32 inch for each straight-edge cut measurement and 1/16 inch for each finished-unit dimension in every trial, with no unplanned trimming and no structurally clipped points. Record measurement resolution and method; never average away a failed dimension. These are project gates, not manufacturer tolerances. Investigate repeatable systematic error against the rotary control rather than widening tolerances until the fixture passes.

One successful fixture setup earns `physically-tested` only for the tested recipe version, die SKU, cutter, fabric/method conditions, and documented layer policy. `physically-verified` additionally requires all three independent trials to pass. A passed square does not verify an HST; a passed HST at one size does not automatically verify every related SKU.

# Roadmap and effort estimate

| Phase | Focused hours | Cumulative | Outcome and gate |
| :--- | :--- | :--- | :--- |
| 0. Evidence plan | 60–100 | 60–100 | Die inventory selected; source fixtures and rights rules established; open-license reuse ledger and pinned upstream fixtures chosen; EQ8-pitfall matrix and first-use workflow script agreed; exact conversion and purchase-rounding vectors agreed; fabric-stock, measurement-uncertainty, physical-print, project-versioning, recovery, performance, locale, diagnostics, safety, projector-layer, calibration, and flattened-fallback fixtures agreed; code/data/documentation licensing and community-governance proposals drafted; accessibility design review planned; exact first blocks and sewing fixtures chosen; representative target users, including projector-using quilters, recruited and the output-comprehension script agreed. |
| 1. Validation spike | 185–285 | 245–385 | Headless vertical slice, spike-required and adversarial tests, exact conversion and cut-calculator vectors, whole-quilt aggregation and accumulated-rounding preflight, cross-output instruction/cut-map consistency checks with open-license differential fixtures, direct PDF and print-layout persistence preflight, HST/QST/strip fixtures with controls and replication, stock and measurement-uncertainty fixtures, measured Letter/A4 print tests, layered and flattened projector-file fixtures with measured center/extent calibration and a projected cut-and-sew trial, project-version pinning and non-destructive migration preflight, transactional recovery and storage-failure checks, accessibility design review, representative first-use/output-comprehension sessions, and diagnostics/release-governance preflight. ADR accepted, revised, or stopped here; catalog claims remain within the evidence. |
| 2. Trimmed useful release | 430–640 | 675–1,025 | Inventory and owned-fabric stock, constrained composer, 12 blocks, straight-set quilt, exact imperial/metric converter and basic cut calculator, version-pinned open files with explicit save/recovery, undo/redo, atomic migrations and safe imports, basic plans/yardage with shortage reporting, keyboard-first/non-drag editor, vector/HTML output with measured physical-print verification, offline PWA, locale-safe parsing, accessible diagnostics, accessibility design review, performance/storage budgets, and upgrade testing. |
| 3. Community EQ8-alternative MVP | 785–1,135 | 1,460–2,160 | All eight base Mix & Match Qube sizes for shapes 1–5 and 8, exact imperial/metric conversion and full cut calculator, 30–50 blocks, swatch workflow, broader material and owned-stock calculators, tiled templates with representative physical-print coverage, layered and flattened projector PDFs with physical-projection coverage, accessibility hardening with manual and disabled-user review, representative workflow research, cross-browser/migration and performance/storage coverage, community licensing and governance, private diagnostics, release integrity, and physical-safety guidance. No angle or companion-set work is required to call this MVP complete. |
| 4. Later: Angles and advanced systems | Estimate separately | — | An Angles release for base Qube shapes 6 and 7 and Companion Angles/Corners, followed as separately planned by other companion sets, strip-cutter dies, freeform planar drafting, custom outlines, FPP, curves/appliqué, BOB, registry, optimized nesting, DXF, and share links. |

At 15–20 focused hours per week, evidence plus spike now takes roughly 13–26 weeks, a trimmed release 34–69 weeks, and the community EQ8-alternative MVP 73–144 weeks. These planning ranges include exact unit conversion, the cut calculator, repeated sewing, physical-print, and physical-projection tests, real-world stock and measurement protocols, accessibility design and disabled-user review, representative output-comprehension work, version-pinned reproducibility, transactional editing, browser durability and storage failures, locale-safe architecture, import security, private diagnostics, release integrity, and community governance. Procurement, helper availability, legal review, printer-matrix access, and delayed participant recruitment can add calendar time. The earlier 450–650-hour estimate is no longer a safe envelope for the full trimmed release after these additions; it may fund only a narrower intermediate release. The mission remains a free community alternative even though delivery must be incremental. The MVP estimate covers the eight base Qube sizes for shapes 1–5 and 8, the converter and cut calculator, expanded accessibility work, the third-gap release gates, and layered projector export; the Angles release and other advanced systems require separate estimates. The EQ8-pitfall mitigations and third-gap correctness gates are mandatory within that scope. If the estimate comes under pressure, defer the 30–50-block catalog expansion before weakening whole-quilt totals, rounding-error preflight, stock accuracy, physical and projection verification, project reproducibility, transactional recovery, save/print persistence, offline behavior, fabric calibration, accessibility, release integrity, or first-use guidance.

## Go / revise / stop gates

| Decision | Condition |
| :--- | :--- |
| **Go** | All spike-required, adversarial, unit-conversion, and applicable accessibility vectors pass; physical fixtures meet every per-trial gate; verification labels stay within the evidence; the same normalized inputs regenerate consistent plans and hashes independent of display units; and no critical accessibility barrier or target-user misunderstanding remains unresolved after retesting. |
| **Revise** | Geometry is sound but dog-ear, grain, rough-cut, instruction, unit-conversion, purchase-rounding, accessibility, durability, security, or output-comprehension assumptions fail. Narrow templates, repair the contract, or postpone verification badges rather than adding approximate matching or hiding the failure behind UI work. |
| **Stop or split** | Supported Qube shapes cannot produce repeatable sewn units, typed construction cannot generate comprehensible instructions, or target users see no sufficient advantage over incumbent workflows. Split die-data validation from the design tool or reposition the product instead of treating technical success as product validation. |

# Decisions needed before implementation

1. **Physical inventory:** which base Qube sizes, individual SKUs, cutter models, printers, and fabrics are available for fixtures? MVP catalog coverage may span all eight base sizes, but verification claims must remain SKU-specific and follow what was actually tested.
2. **Release priority:** is complete material yardage more important than a larger block catalog? If so, keep 12 blocks and fund binding/backing/batting before expanding the block catalog or starting the Angles release.
3. **Code governance:** Apache-2.0 for its explicit patent grant versus MIT for maximum simplicity, plus the desired contributor model.
4. **Prunus relationship:** independent implementation with shared ideas, or an upstream conversation about a compatible core after the spike?
5. **Accessibility test matrix:** target iPad/VoiceOver, desktop/NVDA, Chromebook/keyboard, 400% zoom/reflow, and printer combinations that can be tested consistently across editor, converter, cut calculator, recovery, and instruction workflows.

# Final recommendation

Proceed with the 60–100-hour evidence plan followed by the 185–285-hour headless spike, exact imperial/metric conversion and cut-calculator fixtures, accessibility design review, three physical fixture families with controls and replication, real-world stock and measurement protocols, measured physical-print and projection tests, layered and flattened projector-file fixtures, project-version and recovery preflight, representative target-user sessions that include quilters who need a no-cost EQ8 alternative and people with relevant access needs, and explicit community-licensing and release-governance proposals. Do not commit to full EQ8 parity, a Prunus fork, angle/companion-set support, or the original delivery estimate until that evidence exists. The MVP die scope is the base Mix & Match Qube family in all eight sizes for shapes 1–5 and 8; base shapes 6 and 7 and all angle/companion dies belong to a later release. If the spike passes, use it as the foundation for the free community quilt designer—not as permission to stop at a die-planning utility. The release path must grow block and quilt editing, fabric assignment and owned stock, exact unit conversion, the shared cut calculator, yardage and shortages, accessible instructions, durable version-pinned user-owned designs, and physically verified true-scale print and calibrated projector exports alongside open die semantics, conservative cutting plans, private diagnostics, release integrity, and verification claims limited to what was actually demonstrated.

<h1 folded="true">Selected evidence and limitations</h1>

Primary product evidence: [GO! Quilt](https://goquilt.accuquilt.com/); [AccuQuiltable FAQ](https://www.accuquilt.com/accuquiltable); [Basic Tools](https://www.accuquilt.com/accuquiltable-design-software-basic-tools.html); [Block Maker](https://www.accuquilt.com/accuquiltable-design-software-block-maker.html); [2026 BOB collections](https://www.accuquilt.com/blog/news/accuquiltable-design-software-introducing-new-bob-collections); [2026 Strip Builder](https://www.accuquilt.com/blog/news/accuquiltable-strip-builder-design-software); [Qube 8](https://www.accuquilt.com/go-qube-mix-match-8-block.html); [Qube 16](https://www.accuquilt.com/go-qube-mix-match-16-block.html); and the [fabric reference chart](https://www.accuquilt.com/media/refcharts/GO_Fabric_Reference_Chart-QQJ29.pdf).

Reusable-code and technical evidence: [Prunus Quilts](https://github.com/RagingRoosevelt/quilting_prunusdomestic_com); [svg_quilter](https://github.com/neonfuzz/svg_quilter); [Clipper2](https://github.com/AngusJohnson/Clipper2); [Clipper2-WASM](https://github.com/ErikSom/Clipper2-WASM); [pdf-lib](https://pdf-lib.js.org/); and [Leake et al., FPP research](https://mackenzieleake.com/projects/paperpiecing/files/FPP_small.pdf). Competitor capability claims from PreQuilt, NiftyFifty, and QuiltLab are linked in the relevant sections and were not independently benchmarked here.

EQ8 itself was not hands-on benchmarked in the blog/discussion pass; projector applications and hardware were not hands-on benchmarked either, and most detailed projector-file evidence comes from garment sewing rather than quilting; forum comments are qualitative anecdotes rather than prevalence data, and official support documentation was used to confirm underlying behaviors where possible. Unresolved by public evidence: GO! Quilt’s exact Product Library/missing-die behavior, AccuQuiltable’s real-world accessibility, current appliqué support, official AccuQuilt trademark guidance, every current strip-module price, physical cut-outline fidelity, and the conflicting 2023 equivalents-chart HST value. No open blade-level Qube geometry catalog was found in this search, but that absence is not proof that none exists. QuiltNotes detail pages rejected direct automated access, so only indexed catalog excerpts were used; its interactive calculators were not benchmarked.
