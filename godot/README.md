# Neon Coast — Godot 4 edition

This is the new Godot 4 / GDScript implementation. The original Rust/WebAssembly prototype remains in the repository root while this version is developed and tested.

## First playable milestone

- Procedurally generated coastal city, roads, buildings, beach and boardwalk.
- Third-person human character with WASD movement, mouse look, sprint and jump.
- Enterable, drivable car with steering, acceleration, braking and collision.
- Pedestrians with lightweight wandering behavior.
- Delivery objective and basic HUD, menu and graphics settings.
- Godot Compatibility renderer for WebGL-oriented export.

## Open locally

Install Godot 4.4.1 or newer (standard build), open this folder as a project, and press F6/F5. The browser build is produced by GitHub Actions.

## Controls

- WASD: move / drive
- Mouse: camera
- Shift: sprint
- Space: jump / brake
- E: enter / exit car
- M: start / cancel delivery
- Escape: pause

## Exports

Install the matching Godot export templates in the editor. The Web and Windows Desktop presets are in export_presets.cfg. GitHub Actions builds the web export and uploads a Windows build artifact.

This is milestone one, not a claim that every feature in the full design brief is finished. Traffic routing, police AI, expanded missions, audio, deeper vehicle physics, and a larger streamed world are planned follow-up systems.
