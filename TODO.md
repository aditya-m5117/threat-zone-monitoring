# TODO

## Visual redesign and dashboard shell — complete
- Transform the basic Streamlit-looking prototype into an appealing, creative, responsive website.
- Use the approved signal-noir cartography design: deep blue-black surfaces, map-forward hierarchy, acid-lime `#D3FF6B` brand accent, nested radar rings, restrained contour motifs, and monospaced telemetry; pair colors with text/symbols and respect reduced-motion preferences.
- Show the Threat Zone dashboard as simulation mode and keep the prototype/non-safety disclaimer visible: readings and zones are illustrative, thresholds are not validated real-world safety limits, and the product is not for emergency response or real-world hazard prediction.

## Sensor controls and threat classification — complete
- Default map coordinates to latitude `12.8406`, longitude `80.1534`; allow latitude from `-90` to `90` and longitude from `-180` to `180`, and provide Reset Map Location.
- Default simulated sensors to gas `250`, temperature `30 °C`, humidity `55%`, and flame off. Allow gas `0–1000` arbitrary units, temperature `0–100 °C`, humidity `0–100%`, and a flame-detected checkbox.
- Classify as HIGH when flame is detected OR gas is at least `700` OR temperature is at least `70 °C`; otherwise classify as MEDIUM when gas is at least `400` OR temperature is at least `50 °C`; otherwise classify as LOW. Humidity is displayed and recorded but is not used in classification.
- Preserve the demonstration threshold explanation and status messages: LOW “Conditions are currently normal.”; MEDIUM “Monitor the situation closely.”; HIGH “Immediate attention required!”. Keep units and the Simulation label visible.

## GIS threat-zone map — complete
- Center an interactive map on the entered coordinates (initially `12.8406, 80.1534`) and let Reset Map Location restore those coordinates.
- Show the simulated monitoring-station marker with current threat level and coordinates, plus a legend for LOW (normal simulated conditions), MEDIUM (elevated simulated readings), and HIGH (flame or high simulated readings); identify the current level.
- Draw all illustrative threat circles at LOW `300 m`, MEDIUM `200 m`, and HIGH `100 m`; visually emphasize the current level. Explicitly label the highlighted radius as an illustrative display value, not a calculated danger distance.

## Event history and CSV export — complete
- Keep the event list empty before its first sensor signature is registered, then record the initial dashboard reading once. Thereafter, record a local-clock timestamped event only when gas, temperature, humidity, flame, or threat level changes. Each event contains `Timestamp`, `Gas`, `Temperature (°C)`, `Humidity (%)`, `Flame` (`Yes`/`No`), `Threat Level`, and `Data Source` (`Simulated`).
- Show events newest first, retain only the latest `500`, and state that timestamps use the computer's local clock.
- Provide CSV download named `threat_zone_event_history.csv` and a Clear Event History action. Clearing history must not immediately re-add the unchanged current reading; the current reading is added again only after a sensor signature change.
- Provide a “No events recorded yet” empty-history state before the first reading is registered and after history is cleared.

## Sensor trend analysis — complete
- Show gas, temperature, and humidity trends from recorded simulated input changes; these are not continuous sensor samples.
- Use timestamps for the horizontal axis, show gas on a `0–1000` scale and temperature/humidity on `0–100` scales, and use step-after sensor-change lines.
- Add demonstration threshold lines for gas MEDIUM `400` and HIGH `700`, and temperature MEDIUM `50 °C` and HIGH `70 °C`; do not add a classification threshold for humidity. Label the lines as illustrative/demo thresholds.
- Provide a clear empty state when there are no valid trend timestamps.

## Scenario tests and hardware status — complete
- Show all 23 supplied hand-expected scenarios, each using the same `classify_threat()` logic as the dashboard; display `Group`, `Scenario`, `Gas`, `Temperature (°C)`, `Flame`, `Expected`, `Actual`, and `Result` with a PASS/FAIL summary. A wrong expected value must be reported as FAIL.
- Preserve these expected scenario cases: Normal conditions (250,30,no→LOW); gas boundary (399→LOW, 400→MEDIUM, 401→MEDIUM); gas high boundary (699→MEDIUM, 700→HIGH, 701→HIGH); temperature medium boundary (49→LOW, 50→MEDIUM, 51→MEDIUM); temperature high boundary (69→MEDIUM, 70→HIGH, 71→HIGH); flame off at baseline (→LOW), flame on at baseline (→HIGH), flame on at minimum readings (0,0→HIGH); combined below-medium (399,49→LOW), both medium boundaries (400,50→MEDIUM), both below-high (699,69→MEDIUM), gas 450 with temperature 70 (→HIGH), and flame on with temperature 50 (→HIGH); all sensors at minimum (→LOW) and all at maximum (1000,100,flame on→HIGH).
- Preserve independent boundary/property checks: below/at/above all thresholds; decimal values `399.9/49.9` remain LOW and `699.9/69.9` remain MEDIUM; only LOW/MEDIUM/HIGH labels are returned; flame always yields HIGH; increasing gas or temperature never lowers severity; the scenario table covers every gas and temperature boundary and both flame states; an intentionally wrong expected scenario returns FAIL.
- Report hardware status exactly as ESP32 not connected, LoRa Communication not connected, and Sensor Source simulated data.
