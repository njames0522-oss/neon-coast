# Neon Coast

Neon Coast now contains two playable game implementations:

- **Original browser prototype:** Rust simulation + Three.js renderer at the root of GitHub Pages.
- **Godot 4 edition:** the new GDScript open-city game, published at the /godot/ path.

## Play

Original prototype:
https://njames0522-oss.github.io/neon-coast/

Godot 4 browser build:
https://njames0522-oss.github.io/neon-coast/godot/

GitHub Actions builds both the original Rust/WASM project and the Godot web export, then deploys them together. The Windows Godot build is uploaded as a separate Actions artifact.

## Godot project

Open the godot/ folder in Godot 4.4.1 or newer.

The first playable milestone includes a procedural coastal city, a human player character, third-person mouse camera, a drivable vehicle, pedestrians, a delivery objective, a HUD, a main menu, and basic graphics settings.

Controls:
- WASD: move / drive
- Mouse: look
- Shift: sprint
- Space: jump
- E: enter / exit vehicle
- M: start / cancel delivery
- Escape: pause

See godot/README.md for project details and local setup.

## Original Rust project

The original Rust/WebAssembly prototype remains intact in the repository root:
- src/lib.rs: Rust simulation.
- public/app.js: Three.js renderer and interface.
- public/style.css: responsive UI.
- .github/workflows/pages.yml: tests, builds, and combined GitHub Pages deployment.

The Godot project is being developed alongside it so the existing playable version is not discarded while the new build is tested.
