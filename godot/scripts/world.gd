extends Node3D
class_name CoastWorld

var building_materials: Array[StandardMaterial3D] = []
var street_material: StandardMaterial3D
var sidewalk_material: StandardMaterial3D
var ground_material: StandardMaterial3D

func _ready() -> void:
	_build_environment()
	_build_city()

func _build_environment() -> void:
	var world_env := WorldEnvironment.new()
	var environment := Environment.new()
	environment.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var sky_material := ProceduralSkyMaterial.new()
	sky_material.sky_top_color = Color(0.10, 0.25, 0.42)
	sky_material.sky_horizon_color = Color(0.75, 0.57, 0.40)
	sky_material.ground_bottom_color = Color(0.08, 0.11, 0.13)
	sky_material.ground_horizon_color = Color(0.35, 0.38, 0.36)
	sky.sky_material = sky_material
	environment.sky = sky
	environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	environment.ambient_light_color = Color(0.55, 0.62, 0.72)
	environment.ambient_light_energy = 0.65
	environment.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	environment.fog_enabled = true
	environment.fog_light_color = Color(0.58, 0.66, 0.70)
	environment.fog_density = 0.0018
	world_env.environment = environment
	add_child(world_env)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -28, 0)
	sun.light_energy = 1.15
	sun.shadow_enabled = true
	add_child(sun)
	street_material = _mat(Color(0.105, 0.12, 0.14))
	sidewalk_material = _mat(Color(0.42, 0.43, 0.40))
	ground_material = _mat(Color(0.20, 0.31, 0.20))
	for color in [Color(0.66,0.68,0.70),Color(0.72,0.61,0.48),Color(0.47,0.56,0.62),Color(0.76,0.73,0.63),Color(0.48,0.52,0.48)]:
		building_materials.append(_mat(color))

func _build_city() -> void:
	_box_static("Terrain", Vector3(0,-0.6,0), Vector3(230,1,230), ground_material)
	for i in range(-3,4):
		_box_visual("RoadNS", Vector3(i*30.0,-0.04,0), Vector3(10,0.08,210), street_material)
		_box_visual("RoadEW", Vector3(0,-0.03,i*30.0), Vector3(210,0.08,10), street_material)
		_box_visual("Sidewalk", Vector3(i*30.0+6,0.02,0), Vector3(2,0.12,210), sidewalk_material)
		_box_visual("Sidewalk", Vector3(i*30.0-6,0.02,0), Vector3(2,0.12,210), sidewalk_material)
		_box_visual("Sidewalk", Vector3(0,0.02,i*30.0+6), Vector3(210,0.12,2), sidewalk_material)
		_box_visual("Sidewalk", Vector3(0,0.02,i*30.0-6), Vector3(210,0.12,2), sidewalk_material)
	var rng := RandomNumberGenerator.new()
	rng.seed = 20261211
	for x in range(-3,3):
		for z in range(-3,3):
			var center := Vector3(x*30.0+15,0,z*30.0+15)
			for slot in range(3):
				var offset := Vector3(rng.randf_range(-7,7),0,rng.randf_range(-7,7))
				var floors := rng.randi_range(2,7)
				var width := rng.randf_range(5.5,9)
				var depth := rng.randf_range(5.5,9)
				var height := floors*3.0
				var pos := center+offset+Vector3(0,height/2,0)
				var mat := building_materials[rng.randi_range(0,building_materials.size()-1)]
				_box_static("Building_%d_%d_%d" % [x,z,slot],pos,Vector3(width,height,depth),mat)
				var roof := MeshInstance3D.new()
				var roof_mesh := BoxMesh.new()
				roof_mesh.size = Vector3(width*0.24,0.65,depth*0.22)
				roof.mesh = roof_mesh
				roof.position = pos+Vector3(0,height/2+0.34,0)
				roof.material_override = _mat(Color(0.25,0.28,0.30))
				add_child(roof)
	_build_beach()
	_build_trees()
	_build_road_markers()

func _build_beach() -> void:
	_box_visual("Beach",Vector3(0,-0.03,-119),Vector3(230,0.1,20),_mat(Color(0.78,0.66,0.45)))
	_box_visual("Ocean",Vector3(0,-0.35,-139),Vector3(230,0.4,22),_mat(Color(0.035,0.28,0.40)))
	_box_visual("Boardwalk",Vector3(0,0.12,-111),Vector3(210,0.22,3.5),_mat(Color(0.36,0.24,0.15)))

func _build_trees() -> void:
	for i in range(38):
		var x := randf_range(-100,100)
		var z := randf_range(-100,100)
		var trunk := MeshInstance3D.new()
		var trunk_mesh := CylinderMesh.new()
		trunk_mesh.top_radius = 0.18
		trunk_mesh.bottom_radius = 0.28
		trunk_mesh.height = 2.4
		trunk.mesh = trunk_mesh
		trunk.position = Vector3(x,1.2,z)
		trunk.material_override = _mat(Color(0.28,0.17,0.10))
		add_child(trunk)
		var crown := MeshInstance3D.new()
		var sphere := SphereMesh.new()
		sphere.radius = 1.7
		sphere.height = 3.4
		crown.mesh = sphere
		crown.position = Vector3(x,3.2,z)
		crown.material_override = _mat(Color(0.12,0.34,0.19))
		add_child(crown)

func _build_road_markers() -> void:
	var line_mat := _mat(Color(0.83,0.78,0.52))
	for i in range(-3,4):
		for z in range(-9,10):
			_box_visual("LaneMark",Vector3(i*30.0,0.015,z*10.0),Vector3(0.12,0.025,3.2),line_mat)
		for x in range(-9,10):
			_box_visual("LaneMark",Vector3(x*10.0,0.016,i*30.0),Vector3(3.2,0.025,0.12),line_mat)

func _box_static(label: String,pos: Vector3,size: Vector3,material: Material) -> void:
	var body := StaticBody3D.new()
	body.name = label
	body.position = pos
	var mesh := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = size
	mesh.mesh = box
	mesh.material_override = material
	body.add_child(mesh)
	var collider := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	collider.shape = shape
	body.add_child(collider)
	add_child(body)

func _box_visual(label: String,pos: Vector3,size: Vector3,material: Material) -> void:
	var mesh := MeshInstance3D.new()
	mesh.name = label
	var box := BoxMesh.new()
	box.size = size
	mesh.mesh = box
	mesh.material_override = material
	mesh.position = pos
	add_child(mesh)

func _mat(color: Color) -> StandardMaterial3D:
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	material.roughness = 0.88
	return material
