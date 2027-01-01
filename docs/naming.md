# Neutral naming for third-party die systems

QuiltMeNot code, schemas, fixtures, tests, and generated output must not embed third-party trademarks or brand language. Each supported die-cutting ecosystem receives a neutral project codename; this file is the authoritative mapping.

## Mapping

| Project codename | Meaning |
| :--- | :--- |
| **die system 1** | The die-cutting ecosystem analyzed as the primary compatibility target in the feasibility review (`QuiltMeNot — Feasibility Review and ADR-001.md`). |

Future ecosystems take the next ordinal (`die system 2`, …) when independently sourced and tested.

## Conventions

- **Record namespace:** die, set, and cutter IDs use the `diesystem1:` prefix (for example `diesystem1:55710`), matching the schema ID pattern `^[a-z0-9.-]+:[a-z0-9.-]+$`.
- **Manufacturer field:** the canonical neutral token `diesystem1`.
- **Cutter IDs:** `diesystem1`, `diesystem1-me`, `diesystem1-bolt`, `diesystem1-big`.
- **Display names:** descriptive geometry names only ("Half Square Triangle — 4 in Finished Square"), never product-line names.
- **Item numbers and dimensions:** retained verbatim. They are factual compatibility data, not branding.
- **Provenance URIs:** retained verbatim as source citations, including any brand text inside a URL. Citations are evidence, not system naming.
- **Set aliases:** use neutral field names (`setSizeIn`, `shapeNumber`) and neutral set IDs.

## Scope

This policy covers the system: source code, schemas, fixtures, tests, docs describing runtime behavior, and all generated user output. The feasibility review is a historical evidence document and keeps its original citations and analysis language; it is not part of the runtime system.

Nothing here is a legal determination. Public-facing compatibility statements remain pending legal review, per the feasibility review's governance section.
