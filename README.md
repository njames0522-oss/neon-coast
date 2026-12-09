# Neon Coast

A browser-based open-city game prototype with a Rust simulation core compiled to WebAssembly and a Three.js 3D renderer.

## Play

GitHub Actions builds the Rust WebAssembly module and deploys `public/` to GitHub Pages after each push to `main`.

After the first successful workflow run, visit:
https://njames0522-oss.github.io/neon-coast/

If Pages is not enabled automatically, open **Settings → Pages** and choose **GitHub Actions** as the deployment source.

## Controls

- **WASD / Arrow keys:** move and steer
- **Shift:** sprint on foot
- **E:** enter / exit vehicle
- **M:** start or replay the city objective
- Touch controls appear on small screens.

## Architecture

- `src/lib.rs`: Rust gameplay simulation compiled to WebAssembly.
- `public/app.js`: Three.js scene, procedural city, camera, input, and HUD.
- `public/style.css`: responsive interface.
- `.github/workflows/pages.yml`: tests, WASM build, bindings, and Pages deployment.

## Local build

Install Rust stable, the `wasm32-unknown-unknown` target, and `wasm-bindgen-cli 0.2.100`.

```sh
rustup target add wasm32-unknown-unknown
cargo test
cargo build --release --target wasm32-unknown-unknown
wasm-bindgen --target web --out-dir public/pkg target/wasm32-unknown-unknown/release/neon_coast.wasm
```

Serve `public/` with a local HTTP server. A `file://` URL will not work because browsers restrict WebAssembly loading.

## Current scope

This is the first playable vertical slice: a compact procedural coastal city, third-person follow camera, on-foot movement, a drivable vehicle, an arcade alert meter, and a simple objective loop. Pedestrians, traffic AI, expanded missions, audio, and richer collision/navigation are future milestones.
