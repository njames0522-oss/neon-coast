use wasm_bindgen::prelude::*;

const WALK_SPEED: f32 = 7.0;
const DRIVE_SPEED: f32 = 22.0;
const WORLD_LIMIT: f32 = 180.0;

#[wasm_bindgen]
pub struct Game {
    x: f32,
    z: f32,
    heading: f32,
    speed: f32,
    in_car: bool,
    heat: f32,
    mission: u8,
    mission_progress: f32,
    elapsed: f32,
}

#[wasm_bindgen]
impl Game {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Game {
        Game { x: 0.0, z: 0.0, heading: 0.0, speed: 0.0, in_car: false,
            heat: 0.0, mission: 0, mission_progress: 0.0, elapsed: 0.0 }
    }

    pub fn update(&mut self, forward: f32, turn: f32, dt: f32) {
        let dt = dt.clamp(0.0, 0.05);
        self.elapsed += dt;
        let forward = forward.clamp(-1.0, 1.0);
        let turn = turn.clamp(-1.0, 1.0);
        let max_speed = if self.in_car { DRIVE_SPEED } else { WALK_SPEED };
        let acceleration = if self.in_car { 32.0 } else { 24.0 };
        self.speed += forward * acceleration * dt;
        self.speed *= if forward.abs() < 0.01 { 0.90_f32.powf(dt * 60.0) } else { 0.985_f32.powf(dt * 60.0) };
        self.speed = self.speed.clamp(-max_speed * 0.55, max_speed);
        self.heading += turn * dt * (if self.in_car { 1.8 } else { 2.7 }) * (0.35 + self.speed.abs() / max_speed);
        self.x += self.heading.sin() * self.speed * dt;
        self.z += self.heading.cos() * self.speed * dt;

        if self.x.abs() > WORLD_LIMIT { self.x = self.x.signum() * WORLD_LIMIT; self.speed *= -0.2; }
        if self.z.abs() > WORLD_LIMIT { self.z = self.z.signum() * WORLD_LIMIT; self.speed *= -0.2; }

        if self.in_car && self.speed > 16.0 { self.heat = (self.heat + dt * 0.035).min(1.0); }
        else { self.heat = (self.heat - dt * 0.045).max(0.0); }

        if self.mission == 1 {
            self.mission_progress += dt;
            if (self.x - 60.0).hypot(self.z - 40.0) < 9.0 { self.mission = 2; }
        }
    }

    pub fn look(&mut self, delta: f32) {
        self.heading += delta.clamp(-0.5, 0.5);
    }

    pub fn set_position(&mut self, x: f32, z: f32) {
        self.x = x.clamp(-WORLD_LIMIT, WORLD_LIMIT);
        self.z = z.clamp(-WORLD_LIMIT, WORLD_LIMIT);
    }

    pub fn stop(&mut self) {
        self.speed = 0.0;
    }

    pub fn toggle_vehicle(&mut self) {
        self.in_car = !self.in_car;
        self.speed = 0.0;
    }

    pub fn start_mission(&mut self) {
        if self.mission == 0 || self.mission == 2 { self.mission = 1; self.mission_progress = 0.0; }
    }

    #[wasm_bindgen(getter)] pub fn x(&self) -> f32 { self.x }
    #[wasm_bindgen(getter)] pub fn z(&self) -> f32 { self.z }
    #[wasm_bindgen(getter)] pub fn heading(&self) -> f32 { self.heading }
    #[wasm_bindgen(getter)] pub fn speed(&self) -> f32 { self.speed }
    #[wasm_bindgen(getter)] pub fn in_car(&self) -> bool { self.in_car }
    #[wasm_bindgen(getter)] pub fn heat(&self) -> f32 { self.heat }
    #[wasm_bindgen(getter)] pub fn mission(&self) -> u8 { self.mission }
    #[wasm_bindgen(getter)] pub fn mission_progress(&self) -> f32 { self.mission_progress }
    #[wasm_bindgen(getter)] pub fn elapsed(&self) -> f32 { self.elapsed }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn player_moves_forward() {
        let mut game = Game::new();
        for _ in 0..60 { game.update(1.0, 0.0, 1.0 / 60.0); }
        assert!(game.z > 0.0);
    }
    #[test] fn vehicle_mode_toggles() {
        let mut game = Game::new();
        game.toggle_vehicle();
        assert!(game.in_car());
        game.toggle_vehicle();
        assert!(!game.in_car());
    }
    #[test] fn world_bounds_are_enforced() {
        let mut game = Game::new();
        game.x = WORLD_LIMIT - 0.1;
        for _ in 0..60 { game.update(1.0, 0.0, 1.0 / 30.0); }
        assert!(game.x.abs() <= WORLD_LIMIT);
        assert!(game.z.abs() <= WORLD_LIMIT);
    }
}
