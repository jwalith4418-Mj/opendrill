# Changelog

## 3D wellbore explorer (phase 2)

- Added a 3D wellbore page driven by the directional survey model: minimum-curvature arc interpolation at any measured depth, depth slider with bit marker and position readout, optional dogleg-severity colouring, editable fictional casing strings and fictional formation layers.
- Depths and offsets use one true scale; tube and casing radii are exaggerated for visibility and the page says so. Casing and formations are teaching defaults, not designs.
- Added "3D wellbore" navigation to every page and tests (arc interpolation checked against an explicit mid-station survey).

## 3D virtual rig (phase 1)

- Added a physically shaded 3D land rig (Three.js 0.160.1 from CDN, PBR materials, image-based lighting, soft shadows) with orbit, zoom, click-to-select equipment and animated travelling block.
- Added 11 equipment entries across five systems, each linked to an academy chapter and related calculation, with a list/filter fallback if WebGL is unavailable.
- Added the "3D virtual rig" navigation entry to every page and tests for catalogue integrity and links. The Python core stays dependency-free; only this page loads Three.js.

## Petroleum geology visual learning

- Expanded Chapter 2 with rock types, petroleum-system processes, exploration and drilling connections.
- Added attributed 4K-class photographs, external real core references, a rotatable 3D conceptual petroleum system and 4K illustration export.
- Added pore-volume exercise, worked seismic example, knowledge checks and regression tests.


## High-resolution and 3D visual atlas

- Added three source-attributed 4K-class real rig photographs with responsive previews and original links.
- Added optional external derrick model viewer and an original interactive 3D well trajectory explorer with camera rotation, elevation and zoom.
- Retained conceptual 2D diagrams as supplementary accessible explanations; photorealistic subsurface media and full visual review remain pending.


## Drilling fundamentals before the rigsite tour

- Added an absolute-beginner sequence covering drilling, why wells are drilled, well anatomy, drilling methods, and classifications by purpose and trajectory.
- Added original well anatomy and trajectory diagrams, examples and self-checks.


## First rigsite learning experience

- Reframed chapter 1 as a virtual first rigsite visit: seven equipment zones, 15 role entries, conceptual drilling cycle, shift example, and well lifecycle.
- Added interactive site schematic, circulation animation and source-attributed visual resources.
- Corrected the visual lesson regression test to preserve the original four chapter checks without rejecting future additions.


## Equipment learning expansion

- Added 14 downhole tool and seven fishing equipment explanations, an interactive tubular geometry lab, worked examples and interview questions.
- Corrected academy structure tests to check required content within each chapter instead of counting repeated words globally.


## Historical technical reference mapping

- Mapped 22 IADC manual subject areas to the academy and identified deeper learning objectives.
- Added original solids-control equipment explanations and a worked classroom mass balance.
- Documented edition, copyright boundary and need for current technical verification.


## Visual academy expansion (post rc.4)

- Expanded four lessons with real equipment photo references, original animated diagrams, equipment descriptions and external videos. Added media attribution and reduced-motion support.


## 1.0.0-rc.4 — OpenDrill Academy

- 31 learning chapters across four levels, with examples, terminology, knowledge checks, search and local study progress.
- Detailed minimum-curvature survey report arithmetic including tangent vectors and dogleg calculations.
- Added academic content structure and worked survey regression tests. Independent technical and visual review remain pending.


## 1.0.0-rc.3 — worked calculation reports

- All 22 calculator exports now include worked numerical arithmetic, definitions and assumptions, with explicit metric conversion steps.
- Added assembly and DDR aggregate arithmetic and directional survey interval explanations.
- Added worked-report regression tests; no change to core calculation formulas (pump percentage formula label clarified).


## 1.0.0-rc.2 — workspace redesign

- Shared responsive engineering workspace, navigation, scalable SVG logo and favicon.
- Six introductory learning topics with formula context and links to interactive modules.
- Retained calculation logic, unit switching and reports; added static UI contract and inline module syntax tests.
- Independent engineering and visual browser review remain pending.

## 1.0.0-rc.1 — release candidate

- Search and category navigation for the 22 browser calculators.
- Python/JavaScript parity regression check for all calculator defaults and selected boundaries.
- Review checklist, contribution templates and security reporting guidance.
- Retains BHA geometry, DDR analysis, minimum-curvature survey, printable reports and metric display.
- Independent engineering and browser/print/accessibility review remains outstanding.

## 0.9.0
Metric switching for calculator inputs, results and reports.
## 0.8.0
Printable HTML reports for calculators and three specialist modules.
## 0.7.0
Minimum-curvature survey explorer.
## 0.6.0
Straight-section torque and drag educational models.
## 0.5.0
Hydraulics calculations.
## 0.4.0
DDR and NPT dashboard.
## 0.3.0
BHA geometry builder.
## 0.2.0
Pipe geometry and triplex pump calculations.
## 0.1.0
Initial calculators, browser interface and regression tests.
