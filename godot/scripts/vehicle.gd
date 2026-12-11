extends CharacterBody3D
class_name CoastVehicle

var drive_enabled := false
var speed := 0.0
var max_speed := 25.0
var acceleration := 18.0
var steering := 1.7

func _ready() -> void:
	name = "CoastCar"
	var collider := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(2.0, 1.15, 4.0)
	collider.shape = shape
	collider.position.y = 0.75
	add_child(collider)
	var chassis := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = Vector3(2.0, 0.72, 4.0)
	chassis.mesh = box
	chassis.position.y = 0.82
	chassis.material_override = _mat(Color(0.82, 0.20, 0.12))
	add_child(chassis)
	var cabin := MeshInstance3D.new()
	var cabin_mesh := BoxMesh.new()
	cabin_mesh.size = Vector3(1.55, 0.72, 1.8)
	cabin.mesh = cabin_mesh
	cabin.position = Vector3(0, 1.48, -0.15)
	cabin.material_override = _mat(Color(0.12, 0.22, 0.29))
	add_child(cabin)
	for x in [-0.94, 0.94]:
		for z in [-1.25, 1.25]:
			var wheel := MeshInstance3D.new()
			var wheel_mesh := CylinderMesh.new()
			wheel_mesh.top_radius = 0.38
			wheel_mesh.bottom_radius = 0.38
			wheel_mesh.height = 0.22
			wheel.mesh = wheel_mesh
			wheel.position = Vector3(x, 0.43, z)
			wheel.rotation.z = PI / 2.0
			wheel.material_override = _mat(Color(0.025, 0.03, 0.035))
			add_child(wheel)

func _physics_process(delta: float) -> void:
	if not is_on_floor():
		velocity.y -= 9.8 * delta
	if drive_enabled:
		var throttle := Input.get_action_strength("move_forward") - Input.get_action_strength("move_back")
		var steer := Input.get_action_strength("move_right") - Input.get_action_strength("move_left")
		if absf(throttle) > 0.01:
			speed = move_toward(speed, throttle * max_speed, acceleration * delta)
		else:
			speed = move_toward(speed, 0.0, 5.5 * delta)
		var steering_scale := clampf(absf(speed) / 5.0, 0.0, 1.0)
		rotation.y -= steer * steering * steering_scale * delta * signf(speed if absf(speed) > 0.1 else 1.0)
		var forward := -global_transform.basis.z
		velocity.x = forward.x * speed
		velocity.z = forward.z * speed
	else:
		velocity.x = move_toward(velocity.x, 0.0, 12.0 * delta)
		velocity.z = move_toward(velocity.z, 0.0, 12.0 * delta)
	move_and_slide()
	if get_slide_collision_count() > 0 and drive_enabled:
		speed *= 0.94

func _mat(color: Color) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = 0.55
	return material
