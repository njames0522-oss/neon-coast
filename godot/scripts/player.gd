extends CharacterBody3D
class_name CoastPlayer

var controls_enabled := true
var camera_pivot: Node3D
var camera: Camera3D
var walk_speed := 5.2
var sprint_speed := 8.2
var mouse_sensitivity := 0.0025

func _ready() -> void:
	name = "Player"
	var collider := CollisionShape3D.new()
	var capsule := CapsuleShape3D.new()
	capsule.radius = 0.36
	capsule.height = 1.85
	collider.shape = capsule
	collider.position.y = 0.93
	add_child(collider)

	var body := MeshInstance3D.new()
	var body_mesh := CapsuleMesh.new()
	body_mesh.radius = 0.34
	body_mesh.height = 1.05
	body.mesh = body_mesh
	body.material_override = _mat(Color(0.12, 0.42, 0.78))
	body.position.y = 1.08
	add_child(body)
	var head := MeshInstance3D.new()
	var head_mesh := SphereMesh.new()
	head_mesh.radius = 0.23
	head.mesh = head_mesh
	head.material_override = _mat(Color(0.78, 0.57, 0.40))
	head.position.y = 1.78
	add_child(head)
	for side in [-1.0, 1.0]:
		var arm := MeshInstance3D.new()
		var arm_mesh := CapsuleMesh.new()
		arm_mesh.radius = 0.105
		arm_mesh.height = 0.72
		arm.mesh = arm_mesh
		arm.material_override = _mat(Color(0.78, 0.57, 0.40))
		arm.position = Vector3(side * 0.43, 1.12, 0)
		add_child(arm)
		var leg := MeshInstance3D.new()
		var leg_mesh := CapsuleMesh.new()
		leg_mesh.radius = 0.14
		leg_mesh.height = 0.82
		leg.mesh = leg_mesh
		leg.material_override = _mat(Color(0.08, 0.10, 0.15))
		leg.position = Vector3(side * 0.17, 0.43, 0)
		add_child(leg)

	camera_pivot = Node3D.new()
	camera_pivot.position = Vector3(0, 1.45, 0)
	add_child(camera_pivot)
	camera = Camera3D.new()
	camera.position = Vector3(0, 2.0, 6.5)
	camera.fov = 72.0
	camera.look_at(Vector3(0, 0.7, 0), Vector3.UP)
	camera_pivot.add_child(camera)
	camera.current = true

func _unhandled_input(event: InputEvent) -> void:
	if not controls_enabled or Input.mouse_mode != Input.MOUSE_MODE_CAPTURED:
		return
	if event is InputEventMouseMotion:
		camera_pivot.rotation.y -= event.relative.x * mouse_sensitivity
		camera.rotation.x = clampf(camera.rotation.x - event.relative.y * mouse_sensitivity, -0.85, 0.55)

func _physics_process(delta: float) -> void:
	if not controls_enabled:
		return
	if not is_on_floor():
		velocity.y -= 9.8 * delta
	elif Input.is_action_just_pressed("jump"):
		velocity.y = 5.0
	var input_vector := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var direction := Vector3(input_vector.x, 0, input_vector.y).rotated(Vector3.UP, camera_pivot.rotation.y).normalized()
	var speed := sprint_speed if Input.is_action_pressed("sprint") else walk_speed
	if direction.length_squared() > 0.001:
		velocity.x = move_toward(velocity.x, direction.x * speed, 24.0 * delta)
		velocity.z = move_toward(velocity.z, direction.z * speed, 24.0 * delta)
		rotation.y = lerp_angle(rotation.y, atan2(-direction.x, -direction.z), 12.0 * delta)
	else:
		velocity.x = move_toward(velocity.x, 0.0, 20.0 * delta)
		velocity.z = move_toward(velocity.z, 0.0, 20.0 * delta)
	move_and_slide()

func _mat(color: Color) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = 0.82
	return material
