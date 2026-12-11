extends CharacterBody3D
class_name CoastPedestrian

var direction := Vector3.FORWARD
var change_timer := 0.0

func _ready() -> void:
	var collider := CollisionShape3D.new()
	var shape := CapsuleShape3D.new()
	shape.radius = 0.27
	shape.height = 1.65
	collider.shape = shape
	collider.position.y = 0.82
	add_child(collider)
	var torso := MeshInstance3D.new()
	var mesh := CapsuleMesh.new()
	mesh.radius = 0.25
	mesh.height = 0.95
	torso.mesh = mesh
	torso.position.y = 0.95
	var material := StandardMaterial3D.new()
	material.albedo_color = Color.from_hsv(randf(), 0.48, 0.82)
	torso.material_override = material
	add_child(torso)
	var head := MeshInstance3D.new()
	var head_mesh := SphereMesh.new()
	head_mesh.radius = 0.17
	head.mesh = head_mesh
	head.position.y = 1.65
	var skin := StandardMaterial3D.new()
	skin.albedo_color = Color(0.72, 0.52, 0.38)
	head.material_override = skin
	add_child(head)

func _physics_process(delta: float) -> void:
	change_timer -= delta
	if change_timer <= 0.0:
		change_timer = randf_range(2.0, 5.0)
		direction = Vector3(randf_range(-1, 1), 0, randf_range(-1, 1)).normalized()
	velocity.x = direction.x * 1.35
	velocity.z = direction.z * 1.35
	if not is_on_floor():
		velocity.y -= 9.8 * delta
	move_and_slide()
	rotation.y = lerp_angle(rotation.y, atan2(-direction.x, -direction.z), 5.0 * delta)
