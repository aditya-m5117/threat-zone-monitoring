# Threat Zone — Implementation & Design Plan

## Product scope

Rebuild the supplied Streamlit prototype as a responsive, interactive website while retaining the source behavior and its simulation-only caveats. The two copies of `app.py` are duplicates; the separately supplied `threat_logic.py` and `test_threat_logic.py` provide the authoritative thresholds, 23 hand-expected scenarios, and additional boundary/property checks.

## Implementation approach

- Build a client-side React + TypeScript application with Vite; no account, server, or database is needed for this simulated prototype. Keep sensor values and the latest 500 readings in browser session state, matching the supplied app’s in-session behavior.
- Port the exact classification rules into a small shared logic module: HIGH for flame, gas ≥ 700, or temperature ≥ 70 °C; otherwise MEDIUM for gas ≥ 400 or temperature ≥ 50 °C; otherwise LOW. Humidity is displayed and recorded but never affects the classification.
- Record only changed sensor-reading signatures with local timestamps, show newest first, export `threat_zone_event_history.csv`, and clear history without immediately re-recording unchanged readings.
- Use an interactive Leaflet map with coordinate entry/reset and the three illustrative LOW/MEDIUM/HIGH circles at 300/200/100 m, a station marker and a legend. Clearly state that their radii are display values—not calculated danger distances. Render OpenFreeMap’s public dark vector style through the MapLibre–Leaflet bridge and retain visible attribution.
- Implement custom SVG trend charts for gas, temperature, and humidity. Use the source’s demonstration threshold lines for gas and temperature and make clear that points represent recorded input changes, not continuous sampling.
- Port the full 23-row scenario table and the independent boundary/property checks, including decimal readings just below thresholds, into the shared threat logic tests. The scenario UI reports actual versus hand-entered expected results and PASS/FAIL.
- Preserve the supplied ESP32/LoRa disconnected and simulated-sensor statuses, default values/location, editable coordinate/sensor ranges, simulation labels, and prototype/non-safety disclaimer.

## Project structure

- `index.html` — Vite entry document and metadata.
- `public/manus-routes.json` — route declaration for the single dashboard page.
- `public/` — site favicon and static assets.
- `src/main.tsx` — React entry point.
- `src/App.tsx` — dashboard layout, simulation state, navigation, history, and section composition.
- `src/components/` — reusable sensor controls, threat badge, Leaflet map, trends, scenario table, event history, and hardware status components.
- `src/lib/threatLogic.ts` — shared exact thresholds, classifier, and 23 source scenarios.
- `src/styles/` — design tokens, responsive layout, and component styling.
- `tests/threatLogic.test.ts` — scenario, boundary, decimal, and monotonic-property tests.
- `app.config.ts` — project brand logo metadata required for a website checkpoint.

## Design options considered

- **Signal-noir cartography (0.064):** midnight navigation surfaces, luminous radar rings, acid-lime instrumentation, and map-first visual hierarchy. **Selected.**
- **Analog field-survey folio (0.038):** warm paper, plotted coordinates, restrained ink, and archival annotation.
- **Contemporary incident-room console (0.081):** pale mineral panels, crisp status bands, and clean enterprise operations styling.

## Selected visual direction

- **Design Movement:** Signal-noir cartography fused with Swiss technical instrumentation.
- **Core Principles:** Make current threat status immediately legible; let spatial context lead; use restrained, precise instrument-like UI; keep simulated data and safety limits explicit.
- **Color Philosophy:** Deep blue-black surfaces frame the map and keep long sessions calm. Acid-lime marks focus and primary action; amber and coral signal increasing simulated threat; muted teal represents LOW. Color is always paired with text and symbols.
- **Layout Paradigm:** A compact instrument rail anchors the left; a wide operational canvas gives the live threat map priority; sensor controls sit beside it as an adjustable console. Trends, history, scenario tests, and connectivity sit in distinct lower workspaces, stacking into a single column on narrow screens rather than compressing into tiny cards.
- **Signature Elements:** Nested radar rings; fine topographic contour lines; monospaced coordinate/readout labels.
- **Interaction Philosophy:** Sensor edits update classification and map emphasis immediately. Labels expose units and bounds, feedback is explicit, buttons remain keyboard reachable, and clearing history/resetting location is predictable.
- **Animation:** Use subtle breathing on the station marker and a brief, soft status transition when the level changes; avoid flashing or urgent motion. Respect reduced-motion preferences and keep charts/map controls steady.
- **Typography System:** Space Grotesk for display headlines, IBM Plex Sans for explanatory copy and controls, and IBM Plex Mono for coordinates, units, and compact telemetry. Use system fallbacks if remote fonts are unavailable.
- **Brand Essence:** A simulation-first hazard-zone dashboard for project teams that makes sensor thresholds and spatial context easy to inspect without claiming real-world safety authority. **Precise, composed, transparent.**
- **Brand Voice:** Short, instrument-like headlines and candid microcopy. Example lines: “See what changed.” “Simulation only. Display radii are not danger distances.”
- **Wordmark & Logo:** A custom `TZ` signal mark built from a crosshair, one interrupted circular sweep, and a small lime station point beside a compact Threat Zone wordmark.
- **Signature Brand Color:** Acid-lime `#D3FF6B`.

## Serving and constraints

Vite serves the client app on the project’s configured Preview port. Map tiles require browser access to the selected public tile provider; controls, classification, scenarios, charts, and CSV export remain local to the page. The site will not connect to physical ESP32/LoRa hardware or represent the illustrative radii or thresholds as validated safety guidance.

## Map source and attribution

OpenFreeMap’s public instance documents no API key or registration requirement and provides the dark style at `https://tiles.openfreemap.org/styles/dark`. MapLibre automatically includes attribution; the dashboard also names OpenFreeMap, OpenMapTiles, and OpenStreetMap. The default OpenStreetMap raster service requires a valid Referer, while the managed Preview response applies `Referrer-Policy: no-referrer`; the keyless vector style avoids that conflict.

- OpenFreeMap overview: <https://openfreemap.org/>
- OpenFreeMap quick start and style integration: <https://openfreemap.org/quick_start/>
- OpenStreetMap standard raster tile policy: <https://operations.osmfoundation.org/policies/tiles/>
