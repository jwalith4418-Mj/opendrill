# OpenDrill — Drilling Engineering Toolkit

An educational, dependency-free Python toolkit for petroleum engineering students and early-career engineers. This toolkit focuses on transparent formulas, explicit oilfield units and reproducible examples.

**Status:** 1.0.0-rc.4 release candidate. Not certified or validated for live drilling, well control, equipment selection or other operational decisions. Independent qualified engineering review is required before any operational use. No real well or employer data is included.

## Get started

- [Open the browser toolkit](https://rajkumar0103.github.io/opendrill/) — no installation needed.
- [Engineering review checklist](REVIEW.md) — independent review is open.
- [Changelog](CHANGELOG.md) and [contribution guide](CONTRIBUTING.md).

For local use, clone the repository, enter the project directory and run `python -m pip install .` (Python 3.10+). For the browser interface run `python -m http.server 8000 --directory docs`. Run both `python -m unittest discover -s tests -v` and `node --test tests/*.test.mjs` (Node 22+ and Python on PATH). The parity test invokes Python using the `PYTHON` environment variable if set. No package registry publication or formal engineering approval is claimed.

## 3D virtual rig

[Open the 3D rig](https://rajkumar0103.github.io/opendrill/rig3d.html): orbit a generic, simplified land rig and select equipment to see its role, the matching academy chapter and related calculator. Requires WebGL and loads Three.js from a CDN; it is not to scale and not an equipment or rig-layout reference.

## 3D wellbore explorer

[Open the 3D wellbore](https://rajkumar0103.github.io/opendrill/wellbore3d.html): paste a survey in the standard `md_ft,inc_deg,azi_deg` format to view the trajectory in 3D with a depth slider, dogleg-severity colouring, fictional casing strings and formation layers. Radii are exaggerated for visibility; no uncertainty or grid/magnetic correction; not a well plan or casing design.

## Learning workspace

The responsive interface includes shared navigation, a local SVG brand mark, categorized calculators and an introductory [learning centre](https://rajkumar0103.github.io/opendrill/learn.html) covering six foundational topics. It is not a complete curriculum or operational training course. Existing model implementations and report exports are retained. Browser rendering and independent engineering review remain open.

## Browser calculators

A static interactive interface is available in [docs/](docs/). Run locally using `python -m http.server 8000 --directory docs` and open `http://localhost:8000`. GitHub Pages can publish the `main` branch's `/docs` folder. The browser formulas mirror the Python prototype; both need independent engineering review.

## BHA geometry builder (v0.3.0)

[Open the browser BHA builder](https://rajkumar0103.github.io/opendrill/bha.html). Enter fictional or nonconfidential component length, OD and optional ID, reorder the sequence from bit to top, and view total length, maximum entered OD, minimum entered ID and unknown-ID count. The schematic represents relative OD, not vertical length to scale. It does not evaluate connection compatibility, drift, actual clearances, hydraulics, loads, well trajectory or tool suitability. Unknown IDs remain unknown.

Python example:

```python
from opendrill import Component, summarize_bha
print(summarize_bha([Component("Bit", 1, 8), Component("Collar", 30, 6.5, 2.5)]))
```

## DDR and NPT dashboard (v0.4.0)

[Open the dashboard](https://rajkumar0103.github.io/opendrill/ddr.html) or use the Python function `analyze_ddr_csv`. A fictional [example CSV](docs/sample-ddr.csv) contains two 24-hour days. The restricted unquoted CSV schema is `date,activity,hours,drilled_ft,category`. Activity must be drilling, npt or other. Footage is allowed only on drilling rows; category is required on NPT rows and blank otherwise. Dates are ISO YYYY-MM-DD, and summed daily hours must not exceed 24 (partial days allowed). Each row must represent nonoverlapping time; overlaps cannot be detected without timestamps. Weighted ROP = total drilled feet / drilling hours; unavailable if there are no drilling hours. NPT percentage = NPT hours / recorded hours × 100, not necessarily calendar time. Category totals summarize reported labels, not verified causes. The browser reads files locally; do not use confidential well data.

## Directional survey explorer (v0.7.0)

[Open the survey explorer](https://rajkumar0103.github.io/opendrill/survey.html). Enter `md_ft,inc_deg,azi_deg` stations in strictly increasing measured depth, with inclination measured from vertical and azimuth clockwise from a common north reference. All coordinates are relative to the first station (not necessarily surface). The minimum-curvature model uses the angle β between unit tangents, ratio factor RF = 2 tan(β/2)/β (limit 1), and increments ΔMD × RF × (u + v)/2. Dogleg severity is β in degrees × 100 / ΔMD(ft). Near-antipodal tangents are rejected. The plan and radial-departure profile connect computed station points, not continuous interpolated arcs. No uncertainty, magnetic/grid correction, collision, steering or design checks.

Python: `survey_trajectory([(0,0,0),(100,90,90)])` returns station dictionaries. Reference: [Introduction to Drilling Engineering, Chapter 12](https://romanshor.github.io/Introduction-to-Drilling-Engineering/main/chapters/chapter12_dd_calculations.html); Sawaryn and Thorogood, SPE Drilling & Completion 20(1), 2005, *A Compendium of Directional Calculations Based on the Minimum Curvature Method*.

## Printable engineering reports (v0.8.0)

Each calculator, BHA builder, DDR dashboard and survey explorer now includes a **Download printable report** button. It recalculates from current inputs, creates a standalone HTML document locally, and includes units, results, version, UTC creation time and model limitations. Open the downloaded HTML in a browser and use Print → Save as PDF, or print to paper. No PDF engine or server upload is required; print layout depends on the browser. Reports contain tables rather than chart images and do not provide engineering approval or certification. Never enter confidential data.

## Calculator unit switching (v0.9.0)

The calculator homepage supports oilfield and metric (SI-derived practical units) input and output. The same original oilfield formulas are evaluated after conversion; the displayed result is then converted. The pressure and density conversion tools retain their original input and output units; nozzle size remains an integer designation in 32nds of an inch; angles, percentages and time units are unchanged. The BHA, DDR and directional survey modules still use oilfield units and their existing CSV schemas. Printable calculator reports include entered inputs, original formula units and the metric result when applicable. Python users can call `convert_unit(10000, 'ft')` to receive `(3048.0, 'm')`; pass `to_metric=False` with the same oilfield unit key for the inverse. Factors use international foot/inch, US gallon, pound-force and mechanical horsepower definitions. Unit conversion does not remove approximation in the original formulas.

## Worked calculation reports

Every calculator report explains its purpose, symbols, constants, given inputs, conversions, numerical arithmetic steps, final result and limitations. The worked calculation is cross-checked against the original calculator; intermediate displayed numbers are rounded for readability, not used as rounded inputs. Metric reports show the conversion arithmetic. BHA and DDR reports show aggregate arithmetic and survey reports describe the minimum-curvature method and interval accumulation; survey reports additionally print tangent vectors, trigonometry, dot/cross products and substituted interval arithmetic. Independent engineering and print-layout review remain pending.

## OpenDrill Academy

[Study drilling engineering](https://rajkumar0103.github.io/opendrill/learn.html) through 31 original introductory chapters in four levels: foundations, core engineering, advanced concepts and professional application. Each includes plain-language explanations, engineering context, deeper concepts, a synthetic worked example, terminology and a self-check. Search, level filters and browser-local study checkboxes support navigation. Recommended external readings are listed on the academy page. This is a broad educational foundation, not an exhaustive graduate textbook, operational procedure or accredited curriculum; independent technical review is required.

## Quick start

Requires Python 3.10 or later. From the repository root:

```bash
python -m unittest discover -s tests -v
```

No third-party runtime libraries are required. Optional local installation: `python -m pip install .`.

```python
from opendrill import hydrostatic_pressure, equivalent_circulating_density
from opendrill import annular_velocity, annular_volume, npt_percentage

print(hydrostatic_pressure(10, 10000))                 # 5200 psi
print(equivalent_circulating_density(10, 10000, 260))  # 10.5 ppg
print(round(annular_velocity(400, 8.5, 5), 2))         # ft/min
print(round(annular_volume(8.5, 5, 1000), 2))           # bbl
print(npt_percentage(6, 24))                          # 25 percent
```

## Models and assumptions

| Function | Units | Model |
|---|---|---|
| Hydrostatic pressure | ppg, ft TVD → psi | 0.052 × density × TVD; uniform fluid density, gauge pressure |
| ECD | ppg, ft TVD, psi → ppg | density + friction loss / (0.052 × TVD); friction loss is supplied, not predicted; zero surface backpressure |
| Annular velocity | US gpm, inches → ft/min | Q / cross-sectional area with unit conversions; bulk average, full circular annulus |
| Annular volume | inches, ft length → bbl | circular annular area × length; constant diameter, 42 US gal/bbl |
| NPT | hours → % | NPT / total time × 100; total includes NPT |
| Pressure conversion | psi → bar | 1 psi ≈ 0.06894757293 bar |
| Density conversion | ppg → kg/m³ | 1 lb = 0.45359237 kg; 1 US gal = 0.003785411784 m³ |

TVD is true vertical depth, not measured depth. Annular volume uses section length, not TVD. Models omit transient effects, cuttings, eccentric flow effects, compressibility, variable geometry and temperature effects. No pressure-loss correlation, tool compatibility verdict or operating envelope is implemented. Values are illustrative, not recommended parameters.

## Drill string geometry and pump output (v0.2.0)

Four additional models use elementary cylindrical geometry and US customary units:

- Internal pipe capacity: π × ID² / 4 × length(ft) × 12 / (231 × 42), in bbl.
- Metal displacement: same volume equation with OD² − ID² replacing ID². This is metal volume, not actual trip displacement; joints, upsets, fluid filling, and closed-end effects are excluded.
- Single-acting triplex pump output: three cylinders × liner area (in²) × stroke length (in) / 231 × volumetric efficiency (fraction), in US gal per stroke.
- Triplex flow: estimated pump output × strokes per minute, in US gpm. Efficiency is user supplied as a percentage from 0 to 100; neither measured flow nor operating limits are predicted.

Example: a hypothetical 6-inch liner, 12-inch stroke and 95% efficiency produces approximately 4.186 US gal/stroke or 418.61 US gpm at 100 strokes/min. This is arithmetic illustration, not a recommended pump setting. Use manufacturer data and independent review for real equipment.

## Hydraulics calculations (v0.5.0)

- Hydraulic horsepower: Q(gpm) × supplied pressure drop(psi) / 1714, in hp.
- Identical nozzle total flow area: N × π × (size in 32nds / 32)² / 4, in in². For mixed sizes, sum the individual areas separately.
- Bulk average nozzle velocity: 231 × Q / (720 × TFA), in ft/s; all supplied flow is assumed to pass through the given area.
- Bit hydraulic power intensity: bit HHP / nominal circular bit face area, in hp/in². Use the supplied bit pressure drop, not standpipe pressure.
- Internal pipe velocity: same bulk velocity equation with the full circular pipe ID area.
- Theoretical circulation time: 42 × volume(bbl) / Q(gpm), in minutes, at constant flow.

These models do not predict friction losses, individual unequal jet flow, flow regime, safe operating limits, nozzle selection, pressure transients, or cuttings arrival. No optimization target is implied. See [Drilling Manual: drill bit hydraulics](https://www.drillingmanual.com/drill-bit-pressure-drop-hydraulic-horsepower-impact-force-calculation/) for conventional relationships and the existing drilling engineering references below.

## Torque and drag fundamentals (v0.6.0)

An idealized straight section at inclination θ from vertical (0–90°), with equal internal and external fluid densities and nonnegative buoyed weight W:

- Buoyancy factor β = 1 − fluid density / material density, both in ppg.
- Buoyed weight W = total air weight × β, in lbf.
- Axial weight component = W cos θ, in lbf.
- Sliding drag magnitude = μ W sin θ, in lbf.
- Rotational friction torque magnitude = μ W sin θ × contact radius(in) / 12, in ft·lbf.

Friction coefficient μ and contact radius are supplied, not inferred. Sliding and rotation are separate idealized cases. These are not whole-well hookload or torque predictions, and omit doglegs, curvature forces, pressure-area effects, stiffness, buckling, simultaneous rotation and translation, cuttings, tool-joint details and actual contact behavior. No operational limits or recommended friction coefficients are implied.

References: [Design of oil wells using analytical friction models](https://www.sciencedirect.com/science/article/abs/pii/S0920410501001474), and [Introduction to Drilling Engineering: advanced directional drilling](https://romanshor.github.io/Introduction-to-Drilling-Engineering/main/chapters/chapter13_advanced_dd.html).

## References and further reading

- Roman Shor, *Introduction to Drilling Engineering*, [Drilling Fluid Calculations](https://romanshor.github.io/Introduction-to-Drilling-Engineering/main/chapters/chapter06_fluid_calculations.html) and [Borehole Hydraulics](https://romanshor.github.io/Introduction-to-Drilling-Engineering/main/chapters/chapter07_borehole_hydraulics.html).
- Annular area and volume are derived from elementary circular geometry and US customary unit definitions.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Corrections, reproducible examples and independently checked test cases are welcome. Do not submit confidential operational data.

## Roadmap

- Extend metric interfaces to BHA, DDR and survey modules after independent feedback.
- Refine the DDR schema and analysis after independent feedback.
- Improve the educational BHA geometry model after independent feedback; avoid automatic equipment suitability claims.
- Seek independent engineering review and real user feedback before expanding models.

## License

MIT. See [LICENSE](LICENSE). Initial prototype prepared with AI assistance; maintainers should independently review the code and calculations before publishing or relying on them.

## Visual academy expansion

Chapters 4, 9, 10 and 11 now include expanded visual instruction. Photographs are externally hosted with source and license attribution; third-party photographs retain their own licenses and are not covered by the project's MIT license. Videos are external links, not hosted or certified courses. Original conceptual animations start paused and respect reduced-motion preferences. More chapter-specific multimedia and detailed derivations remain planned.

### Historical technical reference map

The academy maps its lessons and planned expansions to the IADC Drilling Manual, 11th edition (2000), chapter letters. This bibliographic reference does not imply endorsement, current compliance or independent validation. The copyrighted manual, images and tables are not included in the repository. New educational material is original; verify current standards and equipment-specific requirements independently.

### Equipment learning libraries

Expanded chapters 7, 8 and 23 with an interactive pipe cross-section, original worked section-property examples, 14 downhole tool explanations and seven fishing equipment entries. Linked manufacturer resources are external; the attributed Commons photograph retains CC BY-SA 4.0. The learning material is conceptual, not an equipment-selection or operating procedure.

### First rigsite visit

The first academy chapter introduces drilling through a conceptual onshore rigsite tour with seven equipment areas, 15 role entries, a six-stage drilling overview, fictional shift arithmetic and a 12-stage well lifecycle. It includes attributed photography, a user-controlled circulation animation and external videos curated by Stanford Understand Energy. This is not an actual site layout, access plan, operational procedure or competency course.

### Start from zero

Chapter 1 starts with drilling, its purposes, well anatomy, drilling methods, location, pressure-management concepts and well classifications by purpose and trajectory, before the virtual rigsite tour. Original conceptual figures and a self-check reinforce the distinctions.

### High-resolution and 3D learning media

Chapter 1 includes three real rig photos with verified original widths above 3840 px; attribution and original-source links are included. Browser previews are responsive external resources, not local 4K downloads. An optional external Sketchfab derrick viewer (Zeneric, CC BY 4.0; model also catalogued on Wikimedia Commons) loads on user request. The original dependency-free 3D well trajectory explorer uses real 3D coordinates and a camera projection; it is conceptual, not photorealistic or validated geometry. Third-party licenses remain separate from MIT. Browser and external asset availability require visual verification.

### Petroleum geology learning expansion

Chapter 2 covers rock types, petroleum generation and migration, traps, porosity/permeability/saturation, exploration and drilling relevance. Two externally hosted 4K-class CC BY 4.0 photographs are attributed; real core and micrograph sources are linked. An original rotatable shaded 3D conceptual block has selectable stages and 3840 × 2160 PNG export. The pore-volume exercise and seismic travel-time example are educational arithmetic only. No geological simulation, reserve estimate or well design is provided. Browser visual checks remain pending.
