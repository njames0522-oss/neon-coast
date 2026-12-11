extends Node3D

const PLAYER_SCRIPT = preload("res://scripts/player.gd")
const VEHICLE_SCRIPT = preload("res://scripts/vehicle.gd")
const WORLD_SCRIPT = preload("res://scripts/world.gd")
const PEDESTRIAN_SCRIPT = preload("res://scripts/pedestrian.gd")

var player: CoastPlayer
var car: CoastVehicle
var world: CoastWorld
var driving := false
var started := false
var paused := false
var mission_active := false
var mission_done := false
var destination := Vector3(0,0,-72)
var prompt_label: Label
var mission_label: Label
var speed_label: Label
var menu_panel: PanelContainer
var settings_panel: PanelContainer

func _ready() -> void:
	world = WORLD_SCRIPT.new()
	add_child(world)
	player = PLAYER_SCRIPT.new()
	player.position = Vector3(0,0.1,18)
	add_child(player)
	# Keep the camera outside the player node so it remains active while the character is hidden in a vehicle.
	player.camera_pivot.reparent(self)
	player.camera_pivot.global_position = player.global_position + Vector3.UP * 1.45
	car = VEHICLE_SCRIPT.new()
	car.position = Vector3(3.5,0.1,13)
	add_child(car)
	for i in range(10):
		var pedestrian: CoastPedestrian = PEDESTRIAN_SCRIPT.new()
		pedestrian.position = Vector3(randf_range(-85,85),0.1,randf_range(-85,85))
		add_child(pedestrian)
	_create_destination()
	_build_interface()
	_show_menu()

func _process(_delta: float) -> void:
	if not started or paused:
		return
	player.camera_pivot.global_position = (car.global_position if driving else player.global_position) + Vector3.UP * (1.4 if driving else 1.45)
	var active_position: Vector3 = car.global_position if driving else player.global_position
	if mission_active and not mission_done and active_position.distance_to(destination) < 7:
		mission_done = true
		mission_active = false
		mission_label.text = "DELIVERY COMPLETE  •  $250 earned"
	if driving:
		speed_label.text = "%03d KM/H" % int(absf(car.speed)*3.6)
		prompt_label.text = "E  •  EXIT VEHICLE"
	else:
		speed_label.text = ""
		prompt_label.text = "E  •  ENTER VEHICLE" if player.global_position.distance_to(car.global_position)<5.5 else "WASD MOVE  •  SHIFT RUN  •  SPACE JUMP"
	if mission_active:
		mission_label.text = "DELIVERY: Reach the beach boardwalk  •  M"
	elif not mission_done:
		mission_label.text = "Explore the city  •  Press M to start a delivery"
	_update_destination_visibility()

func _unhandled_input(event: InputEvent) -> void:
	if driving and event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		player.camera_pivot.rotation.y -= event.relative.x * player.mouse_sensitivity
		player.camera.rotation.x = clampf(player.camera.rotation.x - event.relative.y * player.mouse_sensitivity, -0.85, 0.55)
	if event.is_action_pressed("pause") and started:
		_toggle_pause()
		get_viewport().set_input_as_handled()
	if event.is_action_pressed("interact") and started and not paused:
		_toggle_vehicle()
		get_viewport().set_input_as_handled()
	if event.is_action_pressed("mission") and started and not paused and not mission_done:
		mission_active = not mission_active
		get_viewport().set_input_as_handled()

func _toggle_vehicle() -> void:
	if driving:
		driving = false
		car.drive_enabled = false
		player.visible = true
		player.controls_enabled = true
		player.global_position = car.global_position+car.global_transform.basis.x*2.2+Vector3.UP*0.2
		player.velocity = Vector3.ZERO
		player.camera.current = true
	else:
		if player.global_position.distance_to(car.global_position)>5.5:
			return
		driving = true
		player.controls_enabled = false
		player.visible = false
		car.drive_enabled = true
		car.speed = 0
		player.camera_pivot.global_position = car.global_position+Vector3.UP*1.4
		player.camera_pivot.global_rotation.y = car.global_rotation.y

func _create_destination() -> void:
	var marker := MeshInstance3D.new()
	var cylinder := CylinderMesh.new()
	cylinder.top_radius = 3
	cylinder.bottom_radius = 3
	cylinder.height = 0.16
	marker.mesh = cylinder
	marker.position = destination+Vector3.UP*0.12
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.1,0.85,0.95,0.72)
	mat.emission_enabled = true
	mat.emission = Color(0.04,0.55,0.85)
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	marker.material_override = mat
	marker.name = "DeliveryDestination"
	add_child(marker)

func _update_destination_visibility() -> void:
	var marker := get_node_or_null("DeliveryDestination")
	if marker:
		marker.visible = mission_active and not mission_done

func _build_interface() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	var overlay := Control.new()
	overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	layer.add_child(overlay)
	var heading := Label.new()
	heading.text = "NEON COAST"
	heading.position = Vector2(24,18)
	heading.add_theme_font_size_override("font_size",19)
	overlay.add_child(heading)
	mission_label = Label.new()
	mission_label.position = Vector2(24,52)
	mission_label.add_theme_font_size_override("font_size",16)
	mission_label.add_theme_color_override("font_color",Color(0.62,0.88,0.95))
	overlay.add_child(mission_label)
	speed_label = Label.new()
	speed_label.anchor_left = 1
	speed_label.anchor_right = 1
	speed_label.offset_left = -210
	speed_label.offset_top = 24
	speed_label.offset_right = -24
	speed_label.add_theme_font_size_override("font_size",27)
	speed_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	overlay.add_child(speed_label)
	prompt_label = Label.new()
	prompt_label.anchor_left = 0.5
	prompt_label.anchor_top = 1
	prompt_label.anchor_right = 0.5
	prompt_label.anchor_bottom = 1
	prompt_label.offset_left = -240
	prompt_label.offset_top = -58
	prompt_label.offset_right = 240
	prompt_label.offset_bottom = -22
	prompt_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	prompt_label.add_theme_font_size_override("font_size",16)
	overlay.add_child(prompt_label)
	menu_panel = _make_panel(overlay,Vector2(400,390))
	var menu := VBoxContainer.new()
	menu.add_theme_constant_override("separation",13)
	menu_panel.add_child(menu)
	var title := Label.new()
	title.text = "NEON COAST"
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title.add_theme_font_size_override("font_size",38)
	title.add_theme_color_override("font_color",Color(0.25,0.85,0.95))
	menu.add_child(title)
	var subtitle := Label.new()
	subtitle.text = "A CITY THAT NEVER SITS STILL"
	subtitle.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	subtitle.add_theme_font_size_override("font_size",12)
	menu.add_child(subtitle)
	_add_button(menu,"NEW GAME  •  EXPLORE",_start_game)
	_add_button(menu,"SETTINGS",_show_settings)
	_add_button(menu,"CONTROLS",_show_controls)
	var note := Label.new()
	note.text = "WASD move  •  Mouse look  •  E interact"
	note.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	note.add_theme_font_size_override("font_size",12)
	menu.add_child(note)

	settings_panel = _make_panel(overlay,Vector2(420,350))
	settings_panel.visible = false
	var settings := VBoxContainer.new()
	settings.add_theme_constant_override("separation",12)
	settings_panel.add_child(settings)
	var settings_title := Label.new()
	settings_title.text = "SETTINGS"
	settings_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	settings_title.add_theme_font_size_override("font_size",30)
	settings.add_child(settings_title)
	var quality := OptionButton.new()
	quality.add_item("Low graphics")
	quality.add_item("Medium graphics")
	quality.add_item("High graphics")
	quality.select(1)
	quality.item_selected.connect(_set_quality)
	settings.add_child(quality)
	var sensitivity := HSlider.new()
	sensitivity.min_value = 0.001
	sensitivity.max_value = 0.006
	sensitivity.step = 0.0005
	sensitivity.value = player.mouse_sensitivity
	sensitivity.value_changed.connect(func(value: float): player.mouse_sensitivity = value)
	settings.add_child(sensitivity)
	_add_button(settings,"BACK",_show_menu)

func _make_panel(parent: Control,size: Vector2) -> PanelContainer:
	var panel := PanelContainer.new()
	panel.anchor_left = 0.5
	panel.anchor_top = 0.5
	panel.anchor_right = 0.5
	panel.anchor_bottom = 0.5
	panel.offset_left = -size.x/2
	panel.offset_top = -size.y/2
	panel.offset_right = size.x/2
	panel.offset_bottom = size.y/2
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.025,0.045,0.075,0.96)
	style.border_color = Color(0.12,0.58,0.70)
	style.set_border_width_all(2)
	style.set_corner_radius_all(12)
	style.content_margin_left = 28
	style.content_margin_right = 28
	style.content_margin_top = 25
	style.content_margin_bottom = 25
	panel.add_theme_stylebox_override("panel",style)
	parent.add_child(panel)
	return panel

func _add_button(parent: VBoxContainer,label: String,callback: Callable) -> void:
	var button := Button.new()
	button.text = label
	button.custom_minimum_size = Vector2(0,44)
	button.add_theme_font_size_override("font_size",16)
	button.pressed.connect(callback)
	parent.add_child(button)

func _show_menu() -> void:
	menu_panel.visible = true
	settings_panel.visible = false
	paused = false
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE

func _show_settings() -> void:
	menu_panel.visible = false
	settings_panel.visible = true

func _show_controls() -> void:
	var dialog := AcceptDialog.new()
	dialog.title = "CONTROLS"
	dialog.dialog_text = "WASD: Move / drive\nMouse: Look around\nShift: Sprint\nSpace: Jump / brake\nE: Enter or exit vehicle\nM: Start or cancel delivery\nEscape: Pause"
	add_child(dialog)
	dialog.popup_centered()

func _start_game() -> void:
	started = true
	paused = false
	menu_panel.visible = false
	settings_panel.visible = false
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	player.camera.current = true

func _toggle_pause() -> void:
	paused = not paused
	menu_panel.visible = paused
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE if paused else Input.MOUSE_MODE_CAPTURED

func _set_quality(index: int) -> void:
	var sun := world.get_child(1) as DirectionalLight3D
	if sun:
		sun.shadow_enabled = index >= 1
	var env := world.get_child(0) as WorldEnvironment
	if env and env.environment:
		env.environment.fog_enabled = index >= 1
		env.environment.fog_density = 0.0018 if index == 2 else (0.001 if index == 1 else 0.0)
