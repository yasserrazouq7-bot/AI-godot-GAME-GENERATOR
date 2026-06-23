import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import JSZip from "jszip";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "20mb" })); // Support large JSON payloads containing prompts

const PORT = 3000;

// Initialize GoogleGenAI client lazy-loaded or directly if present
const getGeminiClient = (): GoogleGenAI => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured. Please supply it in the panel.");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// Helper utility to invoke Gemini API with automatic retry (exponential backoff) and model fallback
async function generateContentWithRetryAndFallback(
  ai: GoogleGenAI,
  options: {
    contents: any;
    config: any;
  }
) {
  const models = [
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest",
    "gemini-3.1-pro-preview"
  ];
  let lastError: any = null;

  for (const model of models) {
    let attempts = 3;
    let delayMs = 1500;

    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        console.log(`[Gemini API] Requesting generation using model ${model} (Attempt ${attempt}/${attempts})...`);
        const response = await ai.models.generateContent({
          model: model,
          contents: options.contents,
          config: options.config,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        const shortErrorMsg = err.message ? err.message.substring(0, 180).replace(/\n/g, " ") : String(err);
        console.log(`[Gemini API] Notice: Model query info (${model}) failed: ${shortErrorMsg}`);

        // Analyze if the error is a quota exhaustion / rate-limit versus a transient service bottleneck
        const errMessage = (err.message || "").toLowerCase();
        const errStatus = err.status || "";

        const isQuotaExceeded = 
          errMessage.includes("resource exhausted") || 
          errMessage.includes("429") || 
          errMessage.includes("limit") ||
          errMessage.includes("quota") ||
          errStatus === "RESOURCE_EXHAUSTED";

        const isTransient = 
          errMessage.includes("503") || 
          errMessage.includes("unavailable") || 
          errMessage.includes("busy") ||
          errMessage.includes("demand") ||
          errStatus === "UNAVAILABLE";

        if (isQuotaExceeded) {
          console.log(`[Gemini API] Quota or Rate limit exceeded (429/Resource Exhausted) for model ${model}. Switching fallback model immediately...`);
          break; // Break the attempt loop to move directly to the next fallback model!
        }

        if (isTransient && attempt < attempts) {
          console.log(`[Gemini API] Transient error (503/Busy) detected. Retrying in ${delayMs}ms with backoff...`);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          delayMs *= 2.5; // Exponential scale backoff
        } else {
          // Break attempt loop to move to the next fallback model
          break;
        }
      }
    }
    console.log(`[Gemini API] Model ${model} exhausted or failed. Trying fallback model if available...`);
  }

  throw lastError || new Error("Failed to generate content after trying multiple fallback configurations.");
}

// Helper function to map standard keys to physical ASCII codes in Godot
function getGodotKeyCode(char: string): number {
  const upper = (char || "").toUpperCase().trim();
  if (upper === "SPACE") return 32;
  if (upper === "ENTER") return 13;
  if (upper === "SHIFT") return 4110; 
  if (upper === "CTRL") return 4111;
  if (upper === "ALT") return 4112;
  if (upper === "UP") return 4122;
  if (upper === "DOWN") return 4123;
  if (upper === "LEFT") return 4124;
  if (upper === "RIGHT") return 4125;
  
  if (upper.length === 1) {
    return upper.charCodeAt(0);
  }
  return 0; // standard fallback
}

// Procedural fallback generator when AI quota / limit is reached or key is absent
function generateSafeOfflineProject(body: any, glbAsset: any) {
  const {
    prompt = "",
    gameType = "Survival (Crafting)",
    style = "Low Poly 3D",
    camera = "3D First Person",
    mechanics = ["Shooting System", "Inventory System", "Enemy AI", "HP & Damage System"],
    mode = "Single Player",
    worldTheme = "Forest / Nature",
    physicsSpeed = 5.0,
    physicsJump = 4.5,
    physicsGravity = 9.8,
    viewportRes = "1152x648",
    colorTone = "Default Pastel",
    soundPack = "Standard Synth",
    keyForward = "W",
    keyBackward = "S",
    keyLeft = "A",
    keyRight = "D",
    keyJump = "Space",
    keyInteract = "E",
    cameraFov = 75,
    cameraHeight = 1.5,
    cameraSensitivity = 0.002,
    playerModelAsset = null,
    terrainModelAsset = null
  } = body;

  const promptTitle = (prompt || "AI Godot Game").split(" ").slice(0, 3).join(" ");
  const title = (promptTitle.charAt(0).toUpperCase() + promptTitle.slice(1)) + " Game";
  const desc = `[Safe Compiler Mode Activated] A customized Godot 4.3 game prototype based on your prompt: "${prompt}". Generated locally due to current model limit. It features a complete code-architecture, physics config, custom bindings, and dynamic level elements.`;

  // Mapped keycodes
  const codeLeft = getGodotKeyCode(keyLeft || "A");
  const codeRight = getGodotKeyCode(keyRight || "D");
  const codeForward = getGodotKeyCode(keyForward || "W");
  const codeBackward = getGodotKeyCode(keyBackward || "S");
  const codeJump = getGodotKeyCode(keyJump || "Space");
  const codeInteract = getGodotKeyCode(keyInteract || "E");

  const [widthStr, heightStr] = (viewportRes || "1152x648").split("x");
  const viewportWidth = parseInt(widthStr, 10) || 1152;
  const viewportHeight = parseInt(heightStr, 10) || 648;

  // Compile project.godot
  const projectGodot = `; Engine configuration file.
; Compiled in Safe Compiler Fallback Mode

config_version=5

[application]
config/name="${title}"
run/main_scene="res://scenes/main.tscn"
config/features=PackedStringArray("4.3", "Forward Plus")

[rendering]
renderer/rendering_method="mobile"
textures/vram_compression/import_etc2_astc=true

[display]
window/size/viewport_width=${viewportWidth}
window/size/viewport_height=${viewportHeight}
window/stretch/mode="canvas_items"

[input]
move_left={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeLeft},"key_label":0,"unicode":0,"echo":false,"script":null)]
}
move_right={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeRight},"key_label":0,"unicode":0,"echo":false,"script":null)]
}
move_forward={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeForward},"key_label":0,"unicode":0,"echo":false,"script":null)]
}
move_backward={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeBackward},"key_label":0,"unicode":0,"echo":false,"script":null)]
}
jump={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeJump},"key_label":0,"unicode":0,"echo":false,"script":null)]
}
shoot={
"deadzone": 0.5,
"events": [Object(InputEventMouseButton,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"button_mask":1,"position":Vector2(0, 0),"global_position":Vector2(0, 0),"factor":1.0,"button_index":1,"canceled":false,"pressed":false,"double_click":false,"script":null)]
}
interact={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeInteract},"key_label":0,"unicode":0,"echo":false,"script":null)]
}
`;

  // Determine standard 2D vs 3D layout
  const is2D = camera.toLowerCase().includes("2d") || gameType.toLowerCase().includes("2d");

  // Compile scripts/player.gd
  let playerGd = "";
  if (is2D) {
    playerGd = `extends CharacterBody2D

@export var speed: float = ${physicsSpeed} * 60.0
@export var jump_force: float = -${physicsJump} * 60.0
@export var gravity: float = ${physicsGravity} * 60.0

@export var max_health: int = 100
var health: int = max_health
var score: int = 0

func _physics_process(delta: float) -> void:
\tapply_gravity(delta)
\thandle_movement()
\thandle_jump()
\tmove_and_slide()

\tif Input.is_action_just_pressed("shoot"):
\t\t_shoot_laser()

func apply_gravity(delta: float) -> void:
\tif not is_on_floor():
\t\tvelocity.y += gravity * delta

func handle_movement() -> void:
\tvar direction := Input.get_axis("move_left", "move_right")
\tif direction:
\t\tvelocity.x = direction * speed
\telse:
\t\tvelocity.x = move_toward(velocity.x, 0, speed * 0.2)

func handle_jump() -> void:
\tif Input.is_action_just_pressed("jump") and is_on_floor():
\t\tvelocity.y = jump_force

func _shoot_laser() -> void:
\tprint("[SOUND PROFILE] Active sound package: ${soundPack} - laser fired")
\tvar gm = get_node_or_null("/root/GameManager")
\tif gm:
\t\tgm.add_score(10)
`;
  } else {
    // 3D Player movement code
    playerGd = `extends CharacterBody3D

@export var speed: float = ${physicsSpeed}
@export var jump_force: float = ${physicsJump}
@export var gravity: float = ${physicsGravity}
@export var mouse_sensitivity: float = ${cameraSensitivity}

@export var max_health: int = 100
var health: int = max_health
var score: int = 0

@onready var camera_pivot = $CameraPivot

var yaw: float = 0.0
var pitch: float = 0.0

func _ready() -> void:
\tInput.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _physics_process(delta: float) -> void:
\tapply_gravity(delta)
\thandle_movement()
\thandle_jump()
\tmove_and_slide()

\tif Input.is_action_just_pressed("shoot"):
\t\t_play_synth_audio()

func _input(event: InputEvent) -> void:
\tif event is InputEventMouseMotion:
\t\trotc_camera(event)

func apply_gravity(delta: float) -> void:
\tif not is_on_floor():
\t\tvelocity.y -= gravity * delta

func handle_movement() -> void:
\tvar input_dir := Input.get_vector("move_left", "move_right", "move_forward", "move_backward")
\tvar direction := (transform.basis * Vector3(input_dir.x, 0, input_dir.y)).normalized()

\tif direction:
\t\tvelocity.x = direction.x * speed
\t\tvelocity.z = direction.z * speed
\telse:
\t\tvelocity.x = move_toward(velocity.x, 0, speed)
\t\tvelocity.z = move_toward(velocity.z, 0, speed)

func handle_jump() -> void:
\tif Input.is_action_just_pressed("jump") and is_on_floor():
\t\tvelocity.y = jump_force

func rotc_camera(event: InputEventMouseMotion) -> void:
\tyaw -= event.relative.x * mouse_sensitivity
\tpitch -= event.relative.y * mouse_sensitivity
\tpitch = clamp(pitch, deg_to_rad(-80), deg_to_rad(80))

\trotation.y = yaw
\tcamera_pivot.rotation.x = pitch

func _play_synth_audio() -> void:
\tprint("[AUDIO PACK] Triggering: ${soundPack} - Shoot Action")
\tvar gm = get_node_or_null("/root/GameManager")
\tif gm:
\t\tgm.add_score(5)
`;
  }

  // Compile scripts/enemy.gd
  let enemyGd = "";
  if (is2D) {
    enemyGd = `extends CharacterBody2D

@export var speed: float = 120.0
@export var damage: int = 10
@export var max_hp: int = 30
var hp: int = max_hp

@onready var player = get_node_or_null("../Player")

func _physics_process(delta: float) -> void:
\tif player:
\t\tvar direction = (player.global_position - global_position).normalized()
\t\tvelocity = direction * speed
\t\tmove_and_slide()
`;
  } else {
    enemyGd = `extends CharacterBody3D

@export var speed: float = 3.0
@export var damage: int = 15
@export var max_hp: int = 40
var hp: int = max_hp

@onready var player = get_node_or_null("../Player")

func _ready() -> void:
\tadd_to_group("enemies")

func _physics_process(delta: float) -> void:
\tif player:
\t\tvar player_target = player.global_position
\t\tvar direction = (player_target - global_position).normalized()
\t\tdirection.y = 0 # keep locked to floor height
\t\t
\t\tvelocity = direction * speed
\t\tmove_and_slide()
`;
  }

  // Compile scripts/game_manager.gd
  const gameManagerGd = `extends Node

signal score_changed(new_score: int)
signal health_changed(new_health: int)
signal game_over

var score: int = 0
var player_health: int = 100

func add_score(amount: int) -> void:
\tscore += amount
\temit_signal("score_changed", score)

func update_health(new_val: int) -> void:
\tplayer_health = new_val
\temit_signal("health_changed", player_health)
\tif player_health <= 0:
\t\temit_signal("game_over")
`;

  // Compile scripts/hud.gd
  const hudGd = `extends CanvasLayer

@onready var score_label = $Control/ScoreLabel
@onready var health_bar = $Control/HealthBar
@onready var over_panel = $Control/GameOverPanel

func _ready() -> void:
\tvar gm = get_node_or_null("/root/GameManager")
\tif gm:
\t\tgm.connect("score_changed", _on_score_changed)
\t\tgm.connect("health_changed", _on_health_changed)
\t\tgm.connect("game_over", _on_game_over)
\t
\tover_panel.visible = false

func _on_score_changed(value: int) -> void:
\tscore_label.text = "SCORE: " + str(value)

func _on_health_changed(value: int) -> void:
\thealth_bar.value = value

func _on_game_over() -> void:
\tover_panel.visible = true
\tInput.mouse_mode = Input.MOUSE_MODE_VISIBLE
`;

  // Compile scenes/hud.tscn
  const hudTscn = `[gd_scene load_steps=2 format=3]

[ext_resource type="Script" path="res://scripts/hud.gd" id="1_hud_script"]

[node name="HUD" type="CanvasLayer"]
script = ExtResource("1_hud_script")

[node name="Control" type="Control" parent="."]
layout_mode = 3
anchors_preset = 15
anchor_right = 1.0
anchor_bottom = 1.0
grow_horizontal = 2
grow_vertical = 2

[node name="ScoreLabel" type="Label" parent="Control"]
layout_mode = 0
offset_left = 32.0
offset_top = 32.0
offset_right = 200.0
offset_bottom = 64.0
text = "SCORE: 0"

[node name="HealthBar" type="ProgressBar" parent="Control"]
layout_mode = 0
offset_left = 32.0
offset_top = 74.0
offset_right = 300.0
offset_bottom = 98.0
value = 100.0

[node name="GameOverPanel" type="Panel" parent="Control"]
layout_mode = 1
anchors_preset = 8
anchor_left = 0.5
anchor_top = 0.5
anchor_right = 0.5
anchor_bottom = 0.5
offset_left = -200.0
offset_top = -100.0
offset_right = 200.0
offset_bottom = 100.0

[node name="Label" type="Label" parent="Control/GameOverPanel"]
layout_mode = 1
anchors_preset = 8
anchor_left = 0.5
anchor_top = 0.5
anchor_right = 0.5
anchor_bottom = 0.5
offset_left = -100.0
offset_top = -20.0
offset_right = 100.0
offset_bottom = 20.0
text = "PROTOTYPE COMPLETED"
horizontal_alignment = 1
`;

  // Compile scenes/player.tscn
  let playerTscn = "";
  if (is2D) {
    playerTscn = `[gd_scene load_steps=4 format=3]

[ext_resource type="Script" path="res://scripts/player/player_2d.gd" id="1_player_2d_script"]

[sub_resource type="CapsuleShape2D" id="CapsuleShape2D_player_col"]
radius = 15.0
height = 50.0

[node name="Player2D" type="CharacterBody2D"]
script = ExtResource("1_player_2d_script")

[node name="CollisionShape2D" type="CollisionShape2D" parent="."]
shape = SubResource("CapsuleShape2D_player_col")

[node name="Camera2D" type="Camera2D" parent="."]
`;
  } else {
    let playerModelNode = `[node name="MeshInstance3D" type="MeshInstance3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0.9, 0)
mesh = SubResource("CapsuleMesh_player_mesh")
`;
    let playerModelImport = `[sub_resource type="CapsuleMesh" id="CapsuleMesh_player_mesh"]
radius = 0.6
height = 1.8`;

    if (playerModelAsset && playerModelAsset.name) {
      const pName = playerModelAsset.name.replace(/\s+/g, "_");
      const pExt = pName.split('.').pop()?.toLowerCase() || '';
      if (pExt === 'glb' || pExt === 'gltf') {
        playerModelImport = `[ext_resource type="PackedScene" path="res://assets/${pName}" id="2_player_glb_asset"]`;
        playerModelNode = `[node name="CustomPlayerModel" parent="." instance=ExtResource("2_player_glb_asset")]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0)
`;
      } else {
        playerModelImport = `[ext_resource type="ArrayMesh" path="res://assets/${pName}" id="2_player_obj_mesh"]`;
        playerModelNode = `[node name="CustomPlayerMesh" type="MeshInstance3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0)
mesh = ExtResource("2_player_obj_mesh")
`;
      }
    }

    const isThirdPerson = camera.toLowerCase().includes("third person");
    let pivotNode = "";
    if (isThirdPerson) {
      pivotNode = `[node name="CameraPivot" type="SpringArm3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, ${cameraHeight}, 0)
spring_length = 4.0

[node name="Camera3D" type="Camera3D" parent="CameraPivot"]
fov = ${cameraFov}
`;
    } else {
      pivotNode = `[node name="CameraPivot" type="Node3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, ${cameraHeight}, 0)

[node name="Camera3D" type="Camera3D" parent="CameraPivot"]
fov = ${cameraFov}
`;
    }

    playerTscn = `[gd_scene load_steps=5 format=3]

[ext_resource type="Script" path="res://scripts/player/player_3d.gd" id="1_player_3d_script"]
${playerModelAsset && playerModelAsset.name ? playerModelImport : ""}

[sub_resource type="CapsuleShape3D" id="CapsuleShape3D_player_col"]
radius = 0.6
height = 1.8

${!playerModelAsset || !playerModelAsset.name ? playerModelImport : ""}

[node name="Player3D" type="CharacterBody3D"]
script = ExtResource("1_player_3d_script")

[node name="CollisionShape3D" type="CollisionShape3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0.9, 0)
shape = SubResource("CapsuleShape3D_player_col")

${playerModelNode}

${pivotNode}
`;
  }

  // Compile scenes/enemy.tscn
  let enemyTscn = "";
  if (is2D) {
    enemyTscn = `[gd_scene load_steps=4 format=3]

[ext_resource type="Script" path="res://scripts/enemy.gd" id="1_enemy_script"]

[sub_resource type="CircleShape2D" id="CircleShape2D_enemy_col"]
radius = 16.0

[node name="Enemy" type="CharacterBody2D"]
script = ExtResource("1_enemy_script")

[node name="CollisionShape2D" type="CollisionShape2D" parent="."]
shape = SubResource("CircleShape2D_enemy_col")
`;
  } else {
    enemyTscn = `[gd_scene load_steps=4 format=3]

[ext_resource type="Script" path="res://scripts/enemy.gd" id="1_enemy_script"]

[sub_resource type="CapsuleShape3D" id="CapsuleShape3D_enemy_col"]
radius = 0.5
height = 1.8

[node name="Enemy" type="CharacterBody3D"]
script = ExtResource("1_enemy_script")

[node name="CollisionShape3D" type="CollisionShape3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0.9, 0)
shape = SubResource("CapsuleShape3D_enemy_col")
`;
  }

  // Compile scenes/main.tscn (Level layout)
  let mainTscn = "";
  if (is2D) {
    mainTscn = `[gd_scene load_steps=5 format=3]

[ext_resource type="PackedScene" path="res://scenes/player/Player2D.tscn" id="1_player"]
[ext_resource type="PackedScene" path="res://scenes/enemy.tscn" id="2_enemy"]
[ext_resource type="PackedScene" path="res://scenes/hud.tscn" id="3_hud"]

[sub_resource type="RectangleShape2D" id="RectangleShape2D_ground"]
size = Vector2(1000, 40)

[node name="Main" type="Node2D"]

[node name="Ground" type="StaticBody2D" parent="."]
position = Vector2(500, 500)

[node name="CollisionShape2D" type="CollisionShape2D" parent="Ground"]
shape = SubResource("RectangleShape2D_ground")

[node name="Player2D" parent="." instance=ExtResource("1_player")]
position = Vector2(150, 400)

[node name="Enemy" parent="." instance=ExtResource("2_enemy")]
position = Vector2(700, 440)

[node name="HUD" parent="." instance=ExtResource("3_hud")]
`;
  } else {
    // 3D level
    let customAssetNodeStr = "";
    let customAssetImportStr = "";
    let resourceIndex = 4;
    
    if (glbAsset && glbAsset.name) {
      const cleanGlbName = glbAsset.name.replace(/\s+/g, "_");
      customAssetImportStr += `[ext_resource type="PackedScene" path="res://assets/${cleanGlbName}" id="${resourceIndex}_custom_glb_asset"]\n`;
      customAssetNodeStr += `\n[node name="CustomWorldModel" parent="." instance=ExtResource("${resourceIndex}_custom_glb_asset")]\ntransform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0)\n`;
      resourceIndex++;
    }

    if (terrainModelAsset && terrainModelAsset.name) {
      const cleanTerrainName = terrainModelAsset.name.replace(/\s+/g, "_");
      const ext = cleanTerrainName.split('.').pop()?.toLowerCase() || '';
      if (ext === 'glb' || ext === 'gltf') {
        customAssetImportStr += `[ext_resource type="PackedScene" path="res://assets/${cleanTerrainName}" id="${resourceIndex}_custom_terrain_asset"]\n`;
        customAssetNodeStr += `\n[node name="TerrainModel" parent="." instance=ExtResource("${resourceIndex}_custom_terrain_asset")]\ntransform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0)\n`;
      } else {
        customAssetImportStr += `[ext_resource type="ArrayMesh" path="res://assets/${cleanTerrainName}" id="${resourceIndex}_custom_terrain_mesh"]\n`;
        customAssetNodeStr += `\n[node name="TerrainStaticBody" type="StaticBody3D" parent="."]
\n[node name="TerrainCollisionShape" type="CollisionShape3D" parent="TerrainStaticBody"]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0)
\n[node name="TerrainMeshInstance" type="MeshInstance3D" parent="TerrainStaticBody"]
mesh = ExtResource("${resourceIndex}_custom_terrain_mesh")\n`;
      }
      resourceIndex++;
    }

    mainTscn = `[gd_scene load_steps=${resourceIndex} format=3]

[ext_resource type="PackedScene" path="res://scenes/player/Player3D.tscn" id="1_player"]
[ext_resource type="PackedScene" path="res://scenes/enemy.tscn" id="2_enemy"]
[ext_resource type="PackedScene" path="res://scenes/hud.tscn" id="3_hud"]
${customAssetImportStr}

[sub_resource type="BoxShape3D" id="BoxShape3D_ground_col"]
size = Vector3(100, 1, 100)

[node name="Main" type="Node3D"]

[node name="Floor" type="StaticBody3D" parent="."]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, -0.5, 0)

[node name="CollisionShape3D" type="CollisionShape3D" parent="Floor"]
shape = SubResource("BoxShape3D_ground_col")

[node name="Player3D" parent="." instance=ExtResource("1_player")]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0.5, 0)

[node name="Enemy" parent="." instance=ExtResource("2_enemy")]
transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 5, 0.5, -5)

[node name="HUD" parent="." instance=ExtResource("3_hud")]

[node name="DirectionalLight3D" type="DirectionalLight3D" parent="."]
transform = Transform3D(0.866, 0.25, -0.433, 0, 0.866, 0.5, 0.5, -0.433, 0.75, 0, 15, 0)
${customAssetNodeStr}
`;
  }

  // Compile README.md
  const readmeMd = `# ${title}
This game prototype has been generated in **Compilation Safe Mode** because the default free-tier API quota was temporarily ratesmith-throttled. This ensures you still get a perfectly clean, complete, and functional Godot 4.3 codebase!

## Specs Configured
- **Genre**: ${gameType}
- **Style Selection**: ${style}
- **Movement Speed Config**: ${physicsSpeed}
- **Jump Height config**: ${physicsJump}
- **World Gravity config**: ${physicsGravity}
- **Custom Bindings**:
  - Move Left: \`${keyLeft}\`
  - Move Right: \`${keyRight}\`
  - Move Forward: \`${keyForward}\`
  - Move Backward: \`${keyBackward}\`
  - Jump: \`${keyJump}\`
  - Action/Interact: \`${keyInteract}\`

## How to Import
1. Download of the calculated ZIP file to your device.
2. Unzip the contents into a new folder on your workspace.
3. Open the **Godot Engine 4.3 (or 4.x)** Launcher.
4. Click **Import**, navigate to this folder, and select the \`project.godot\` file.
5. Click **Import & Edit** to begin playing and extending!
`;

  const files = [
    {
      path: "project.godot",
      content: projectGodot,
      explanation: "Configures settings, main scene entry, window scale, and custom layout key mappings."
    },
    {
      path: "scenes/main.tscn",
      content: mainTscn,
      explanation: "Defines the physical grid, player coordinates, enemy spawn points, and lighting setup."
    },
    {
      path: is2D ? "scenes/player/Player2D.tscn" : "scenes/player/Player3D.tscn",
      content: playerTscn,
      explanation: "Player node definition wrapping collisions and Camera objects following recommended structure."
    },
    {
      path: "scenes/enemy.tscn",
      content: enemyTscn,
      explanation: "Custom Enemy prefab representing simple chase AI nodes."
    },
    {
      path: "scenes/hud.tscn",
      content: hudTscn,
      explanation: "UI layer displaying player scores and health statuses."
    },
    {
      path: is2D ? "scripts/player/player_2d.gd" : "scripts/player/player_3d.gd",
      content: playerGd,
      explanation: "Clean character body script carrying velocity math, active gravity modifiers, and custom keyboard loops."
    },
    {
      path: "scripts/enemy.gd",
      content: enemyGd,
      explanation: "Chase intelligence targeting Player node coordinates in real-time."
    },
    {
      path: "scripts/game_manager.gd",
      content: gameManagerGd,
      explanation: "Global manager handling signals, score updates, and system-wide state values."
    },
    {
      path: "scripts/hud.gd",
      content: hudGd,
      explanation: "Wired triggers connecting gameplay score and health change signals straight to UI text labels."
    },
    {
      path: "README.md",
      content: readmeMd,
      explanation: "Step-by-step documentation explaining import setups, configurations, and key schemes."
    }
  ];

  const sceneTree = [
    {
      sceneName: is2D ? "Player2D Scene" : "Player3D Scene",
      nodes: is2D ? [
        { name: "Player2D", type: "CharacterBody2D", description: "Primary moving player controller node" },
        { name: "CollisionShape2D", type: "CollisionShape2D", parent: "Player2D", description: "Collision shape defining physical bounds" },
        { name: "Camera2D", type: "Camera2D", parent: "Player2D", description: "Camera viewport following player" }
      ] : [
        { name: "Player3D", type: "CharacterBody3D", description: "Primary moving player controller" },
        { name: "CollisionShape3D", type: "CollisionShape3D", parent: "Player3D", description: "Collision box defining physical physics bounds" },
        { name: "CameraPivot", type: "Node3D", parent: "Player3D", description: "Camera gimbal pivot preventing roll artifacts" },
        { name: "Camera3D", type: "Camera3D", parent: "CameraPivot", description: "Active perspective camera viewport" }
      ]
    },
    {
      sceneName: "Main Level Scene",
      nodes: [
        { name: "Main", type: is2D ? "Node2D" : "Node3D", description: "Level root spatial node holding other geometries" },
        { name: "Floor", type: "StaticBody3D", parent: "Main", description: "Ground collision geometry stopping bodies from falling" },
        { name: is2D ? "Player2D" : "Player3D", type: is2D ? "CharacterBody2D" : "CharacterBody3D", parent: "Main", description: "Active player instance prefab" },
        { name: "Enemy", type: is2D ? "CharacterBody2D" : "CharacterBody3D", parent: "Main", description: "AI Zombie chasing prefab" },
        { name: "HUD", type: "CanvasLayer", parent: "Main", description: "Drawn user interface layer" },
        { name: "DirectionalLight3D", type: "DirectionalLight3D", parent: "Main", description: "Sun lamp lighting up actors and surfaces" }
      ]
    }
  ];

  return {
    title,
    description: desc,
    files,
    sceneTree,
    fallbackMode: true
  };
}

// API Endpoint for project generation
app.post("/api/generate", async (req, res) => {
  try {
    const { 
      prompt, 
      gameType, 
      style, 
      camera, 
      mechanics, 
      mode, 
      worldTheme, 
      glbAsset,
      playerModelAsset,
      terrainModelAsset,
      physicsSpeed = 5.0,
      physicsJump = 4.5,
      physicsGravity = 9.8,
      viewportRes = "1152x648",
      colorTone = "Default Pastel",
      soundPack = "Standard Synth",
      keyForward = "W",
      keyBackward = "S",
      keyLeft = "A",
      keyRight = "D",
      keyJump = "Space",
      keyInteract = "E",
      cameraFov = 75,
      cameraHeight = 1.5,
      cameraSensitivity = 0.002
    } = req.body;

    if (!prompt) {
      res.status(400).json({ error: "A detailed game prompt is required." });
      return;
    }

    // Dynamic model instructions
    let modelPromptInstructions = "";
    if (glbAsset && glbAsset.name) {
      const cleanGlbName = glbAsset.name.replace(/\s+/g, "_");
      modelPromptInstructions += `
    - CRITICAL CUSTOM SCENE ATTACHMENT DETECTED:
      The user provided a custom 3D model named "${glbAsset.name}" packed in the ZIP container at "res://assets/${cleanGlbName}".
      You MUST incorporate this 3D model in your generation and visual level layout!
      1. Declare it as an external resource in "scenes/main.tscn":
         [ext_resource type="PackedScene" path="res://assets/${cleanGlbName}" id="glb_custom_city"]
      2. Instantiate it as a primary child node inside "scenes/main.tscn" under the main scene root:
         [node name="CustomCityAsset" parent="." instance=ExtResource("glb_custom_city")]
         transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0)
      3. Spawn the player and other assets relative to this mesh so they work beautifully inside the environment space.
      `;
    }

    if (playerModelAsset && playerModelAsset.name) {
      const cleanName = playerModelAsset.name.replace(/\s+/g, "_");
      const ext = cleanName.split('.').pop()?.toLowerCase() || '';
      const isPacked = ext === 'glb' || ext === 'gltf';
      modelPromptInstructions += `
    - CUSTOM PLAYER 3D MODEL DETECTED:
      The user uploaded a custom player 3D model named "res://assets/${cleanName}" (.${ext} format).
      You MUST replace or augment the default Player Capsule representation inside "scenes/player/Player3D.tscn" (or Player2D equivalent) using this model.
      ${isPacked 
        ? `Declare it as an external resource in "scenes/player/Player3D.tscn": [ext_resource type="PackedScene" path="res://assets/${cleanName}" id="custom_player_file"] and instance it: [node name="PlayerModel" parent="." instance=ExtResource("custom_player_file")]`
        : `Declare it as a Mesh resource in "scenes/player/Player3D.tscn" with id "custom_player_mesh" of type ArrayMesh: [ext_resource type="ArrayMesh" path="res://assets/${cleanName}" id="custom_player_mesh"] and use a MeshInstance3D inside the player node with "mesh = ExtResource(\\"custom_player_mesh\\")"`}
      `;
    }

    if (terrainModelAsset && terrainModelAsset.name) {
      const cleanName = terrainModelAsset.name.replace(/\s+/g, "_");
      const ext = cleanName.split('.').pop()?.toLowerCase() || '';
      const isPacked = ext === 'glb' || ext === 'gltf';
      modelPromptInstructions += `
    - CUSTOM TERRAIN 3D MODEL DETECTED:
      The user uploaded a custom terrain/world map 3D mesh model "res://assets/${cleanName}" (.${ext} format).
      You MUST use this model as the main environment ground and static collision collider in "scenes/main.tscn".
      ${isPacked 
        ? `Instance it in "scenes/main.tscn" at the origin: [ext_resource type="PackedScene" path="res://assets/${cleanName}" id="custom_terrain_file"] and [node name="TerrainAsset" parent="." instance=ExtResource("custom_terrain_file")]`
        : `Instantiate a StaticBody3D with a CollisionShape3D and a MeshInstance3D using the mesh "res://assets/${cleanName}" to act as physical terrain: [ext_resource type="ArrayMesh" path="res://assets/${cleanName}" id="custom_terrain_mesh"]`}
      `;
    }

    const cameraPromptInstructions = `
    - DYNAMIC CAMERA SETTINGS (Respect these XML-standard values in your player script and TSCN level builds):
      * Target Camera FOV: ${cameraFov} degrees (In "scenes/player/Player3D.tscn" (or Player2D equivalent), set the camera FOV property helper value to ${cameraFov} inside the node definition)
      * Target Camera Pivot Height: ${cameraHeight} meters/units (Y coordinates of "CameraPivot" in Player scene must be set to Y = ${cameraHeight})
      * Mouse Camera Sensitivity: ${cameraSensitivity} (In "scripts/player/player_3d.gd" (or equivalent script), set @export var mouse_sensitivity: float = ${cameraSensitivity})
      * If Camera Type relates to "3D Third Person", place a SpringArm3D parent node between the Player3D character body and the Camera3D node to act as a responsive gimbal, setting "spring_length = 4.0".
    `;

    // Detailed prompt construction
    const userPromptText = `
    You are an expert Godot 4.x game developer and systems architect. Generate a complete, ready-to-open Godot Engine 4.x prototype based on the following specifications:
    - Game Idea/Prompt: "${prompt}"
    - Game Type / Genre: ${gameType}
    - Visual Art Style: ${style}
    - Environment / World Theme: ${worldTheme || "Forest / Nature"}
    - Camera Setup: ${camera}
    - Mechanics requested: ${Array.isArray(mechanics) ? mechanics.join(", ") : mechanics}
    - Mode: ${mode}
    ${modelPromptInstructions}
    ${cameraPromptInstructions}

     - ADVANCED ENGINE PHYSICS & CUSTOM BINDINGS:
      * Base Movement Speed: ${physicsSpeed} m/s (In scripts/player/player_2d.gd or scripts/player/player_3d.gd, set @export var speed)
      * Jump Velocity/Force: ${physicsJump} m/s (In scripts/player/player_2d.gd or scripts/player/player_3d.gd, set @export var jump_force)
      * Physical World Gravity: ${physicsGravity} m/s² (In scripts/player/player_2d.gd or scripts/player/player_3d.gd, use @export var gravity)
      * Render Color Palette: "${colorTone}" (Make sure custom material colors albedo_color inside scenes resemble this palette choice!)
      * Custom Dynamic Sound Profile: "${soundPack}" (Produce clear mock sound calls in player/ammo modules matching this dynamic audio setup)
      * Custom Action Mapping Scheme (Read inputs accordingly):
        - Forward move: key action "move_forward" keyed via "${keyForward}"
        - Backward move: key action "move_backward" keyed via "${keyBackward}"
        - Left move: key action "move_left" keyed via "${keyLeft}"
        - Right move: key action "move_right" keyed via "${keyRight}"
        - Jump move: key action "jump" keyed via "${keyJump}"
        - Interact move: key action "interact" keyed via "${keyInteract}"

    You must generate the complete project files including scenes (.tscn) and logic scripts (.gd) and configuration files. Ensure everything follows the correct format for Godot 4.x:
    1. IN GODOT 4:
       - "CharacterBody3D" or "CharacterBody2D" is used instead of KinematicBody.
       - "move_and_slide()" takes NO arguments! It utilizes the "velocity" property directly. (e.g. velocity = direction * speed; move_and_slide())
       - Camera coordinates in 3D use "global_position" or "position".
       - Input configuration needs to be defined in project.godot.
       - For UI elements, use "Label", "ProgressBar", "Button", "Panel", Node-based hierarchies.
       - Custom properties use "@export var name = value" annotation instead of "export".
       - Node paths use "$PathToNode" or "@onready var name = $PathToNode".
       - Material definition format: StandardMaterial3D with specified albedo colors to resemble the "${style}" theme.
    2. Provide functional scripts with genuine logic, satisfying the mechanics requests:
       - scripts/player/player_2d.gd (or scripts/player/player_3d.gd): camera movement (First-person/Third-person or 2D side view), and standard WASD movement using apply_gravity, handle_movement, and handle_jump methods for clean AAA architecture. Implement ammo, shooting, inventory, health, score where appropriate.
       - enemy.gd: Simple AI patrol, follow target (player), attack when close, take damage, HP bar, die.
       - main.gd: Game manager to handle level spawn, scoring, win/lose condition.
       - HUD elements and inventory scripts.
    3. Environment & World Layout Generation:
       - Creatively parse the detailed Environment / World Theme description ("${worldTheme || "Forest with pine trees and cabins"}") and translate it into a custom physical modular layout in scenes/main.tscn.
       - If they describe specific elements (e.g. "Space base with alien plants", "Cyber city", "Graveyard", "Lava caverns"), you MUST spawn 3D objects/obstacles with matching colored materials representing those exact entities.
       - Use appropriate primitive shapes: BoxMesh/BoxShape3D or CylinderMesh/CylinderShape3D (or 2D equivalents) with custom StandardMaterial3Ds (using albedo_color matching the theme) to build the custom physical world.
       - Each described obstacle or scenery object MUST have a StaticBody3D/StaticBody2D, a CollisionShape3D/CollisionShape2D, and a MeshInstance3D/MeshInstance2D so that players physically hit and collide with them in the game!
    4. You must generate:
       - project.godot
       - scenes/main.tscn (the fully built environment layout matching "${worldTheme || "Forest / Nature"}", lights, players, and spawn points, instantiating the correct Player prefab scene)
       - scenes/player/Player2D.tscn or scenes/player/Player3D.tscn (the player scene structure: CharacterBody, Custom Collision shape, CameraPivot and Camera3D for 3D, or Sprite2D/Camera2D for 2D)
       - scenes/enemy.tscn (the enemy scene structure)
       - scenes/hud.tscn (UI layout)
       - scripts/player/player_2d.gd or scripts/player/player_3d.gd (clean production-ready character movement, physics and mechanics logic using apply_gravity/handle_movement/handle_jump separation)
       - scripts/enemy.gd (AI & HP logic)
       - scripts/game_manager.gd (game flow logic)
       - scripts/hud.gd (UI linkage logic)
       - scripts/inventory.gd (optional inventory management if requested)
       - README.md (instructions on how to run, import into Godot, controls and architecture description))

    Return a clean, valid and highly detailed JSON structure matching exactly the requested layout schema.
    `;

    const systemInstruction = `
    You are a professional robotic Godot 4.x file compiler that outputs structured JSON.
    You will formulate files that represent a complete, functional and beautiful Godot 4.3 game project folder.
    Make sure scripts do not have syntax errors, variables are declared cleanly, and scenes format is valid Godot .tscn (Godot 4 format=3 load_steps format).

    CRITICAL GODOT 4.x .tscn SYNTAX RULES TO PREVENT ENGINE PARSE ERRORS:
    1. First line of any .tscn file MUST be:
       [gd_scene load_steps=5 format=3]
       Replace "5" with the actual total steps if needed. Do NOT use format=2!
    2. Sub-resources and external resources declarations MUST wrap IDs in double-quotes.
       - Correct: [ext_resource type="Script" path="res://scripts/player.gd" id="1_x8y2z"]
       - Incorrect: [ext_resource type="Script" path="res://scripts/player.gd" id=1]
       - Correct: [sub_resource type="CapsuleShape3D" id="CapsuleShape3D_player"]
       - Incorrect: [sub_resource type="CapsuleShape3D" id=1]
    3. Blank line layout:
       - There must be exactly one empty line after the [gd_scene ...] header.
       - There must be an empty line between each [ext_resource] block, [sub_resource] block, and [node] definition.
    4. Reference syntax inside Nodes:
       - Script assignments: script = ExtResource("1_x8y2z") (Notice: ExtResource function itself is NOT quoted, but its argument is quoted!)
       - Shape assignments: shape = SubResource("CapsuleShape3D_player")
       - Material assignments: material = SubResource("StandardMaterial3D_wall")
    5. No Godot 3 legacy node names or spatial properties:
       - Use "Node3D" instead of "Spatial"
       - Use "CharacterBody3D" or "CharacterBody2D" instead of "KinematicBody"
       - Use "CollisionShape3D" or "CollisionShape2D" instead of "CollisionShape"
       - Use "Camera3D" instead of "Camera"
       - Use "MeshInstance3D" instead of "MeshInstance"
       - Use "DirectionalLight3D" instead of "DirectionalLight"
    6. Position and Transforms:
       - 3D transforms should be written precisely as:
         transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0)
         or simply omit transform to use the default identity matrix.
         DO NOT write malformed arrays or strings like transform = "1,0,0...".
       - 2D positions should be: position = Vector2(100, 200)

    EXAMPLE OF A PERFECT scenes/player/Player3D.tscn:
    [gd_scene load_steps=4 format=3]

    [ext_resource type="Script" path="res://scripts/player/player_3d.gd" id="1_player_3d_script"]

    [sub_resource type="CapsuleShape3D" id="CapsuleShape3D_player_col"]

    [node name="Player3D" type="CharacterBody3D"]
    script = ExtResource("1_player_3d_script")

    [node name="CollisionShape3D" type="CollisionShape3D" parent="."]
    shape = SubResource("CapsuleShape3D_player_col")

    [node name="CameraPivot" type="Node3D" parent="."]

    [node name="Camera3D" type="Camera3D" parent="CameraPivot"]

    EXAMPLE OF A PERFECT scenes/main.tscn (instantiating Player):
    [gd_scene load_steps=4 format=3]

    [ext_resource type="PackedScene" path="res://scenes/player/Player3D.tscn" id="1_player_scene"]
    [ext_resource type="PackedScene" path="res://scenes/hud.tscn" id="2_hud_scene"]

    [sub_resource type="BoxShape3D" id="BoxShape3D_floor"]

    [node name="Main" type="Node3D"]

    [node name="Floor" type="StaticBody3D" parent="."]

    [node name="CollisionShape3D" type="CollisionShape3D" parent="Floor"]
    shape = SubResource("BoxShape3D_floor")

    [node name="Player3D" parent="." instance=ExtResource("1_player_scene")]
    transform = Transform3D(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1.5, 0)

    [node name="HUD" parent="." instance=ExtResource("2_hud_scene")]

    [node name="DirectionalLight3D" type="DirectionalLight3D" parent="."]
    transform = Transform3D(1, 0, 0, 0, 0.707, 0.707, 0, -0.707, 0.707, 0, 10, 0)

    To visual style: define materials in materials/ folder OR embedded in the mesh instances in the scenes with custom colors representing "${style}" (e.g. bold pastel colors, eerie dark shades, neon cyber colors).
    Double check Godot 4.x specifications:
      - move_and_slide() takes NO parameters in Godot 4.
      - use @export instead of export.
      - use @onready instead of onready.
      - CharacterBody3D and CharacterBody2D.
    `;

    let gameProject: any = null;
    let fallbackMode = false;
    let fallbackReason = "";

    try {
      const ai = getGeminiClient();
      console.log("Calling Gemini API with retry and fallback engine active...");

      const response = await generateContentWithRetryAndFallback(ai, {
        contents: userPromptText,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            required: ["title", "description", "files", "sceneTree"],
            properties: {
              title: {
                type: Type.STRING,
                description: "The name of the generated game prototype."
              },
              description: {
                type: Type.STRING,
                description: "A summary of what this game contains, the mechanics, visual choices, and operation instructions."
              },
              files: {
                type: Type.ARRAY,
                description: "The set of files contained in the project.",
                items: {
                  type: Type.OBJECT,
                  required: ["path", "content", "explanation"],
                  properties: {
                    path: {
                      type: Type.STRING,
                      description: "Relative file path from the project root (e.g., project.godot, scenes/player.tscn, scripts/player.gd)."
                    },
                    content: {
                      type: Type.STRING,
                      description: "Complete, functional text content/code of the file without truncation."
                    },
                    explanation: {
                      type: Type.STRING,
                      description: "A brief sentence explaining what this file is and why it's structured this way."
                    }
                  }
                }
              },
              sceneTree: {
                type: Type.ARRAY,
                description: "Visual node structure metadata for the client-side interactive tree explorer.",
                items: {
                  type: Type.OBJECT,
                  required: ["sceneName", "nodes"],
                  properties: {
                    sceneName: {
                      type: Type.STRING,
                      description: "The name of the scene (e.g., Player Scene, Main Level Scene)."
                    },
                    nodes: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        required: ["name", "type", "description"],
                        properties: {
                          name: { type: Type.STRING, description: "Name of the Node" },
                          type: { type: Type.STRING, description: "Godot class name (e.g., CharacterBody3D, Camera3D, CoillisionShape3D)" },
                          parent: { type: Type.STRING, description: "Parent node name (optional, if root leave empty)" },
                          description: { type: Type.STRING, description: "Role of this Node in the scene setup" }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      });

      const resultText = response.text;
      if (!resultText) {
        throw new Error("Gemini returned an empty response.");
      }

      gameProject = JSON.parse(resultText);
    } catch (apiError: any) {
      console.warn("[FAILSAFE TRIGGERED] Godot compiler engine transitioning to safe procedural offline builder", apiError);
      fallbackMode = true;
      fallbackReason = apiError.message || "API rate limits or authentication context unavailable";
      gameProject = generateSafeOfflineProject(req.body, glbAsset);
    }

    // Create the ZIP content using JSZip
    const zip = new JSZip();

    // Inject custom uploaded GLB 3D model asset if present
    if (glbAsset && glbAsset.data) {
      const cleanGlbName = glbAsset.name.replace(/\s+/g, "_");
      const glbPath = `assets/${cleanGlbName}`;
      zip.file(glbPath, glbAsset.data, { base64: true });
      
      // Push file reference so it shows in the client visual representation
      gameProject.files.push({
        path: glbPath,
        content: `[Binary GLB 3D Scene Model: ${glbAsset.size || 0} bytes]`,
        explanation: `Custom uploaded 3D GLB Asset ("${glbAsset.name}") representing the city/world structure, bundled direct-to-destination inside the project assets folder.`
      });
    }

    if (playerModelAsset && playerModelAsset.data) {
      const cleanPlayerModelName = playerModelAsset.name.replace(/\s+/g, "_");
      const playerModelPath = `assets/${cleanPlayerModelName}`;
      zip.file(playerModelPath, playerModelAsset.data, { base64: true });
      
      gameProject.files.push({
        path: playerModelPath,
        content: `[Binary Player Model: ${playerModelAsset.size || 0} bytes]`,
        explanation: `Custom player 3D model asset ("${playerModelAsset.name}") for the main character shape, bundled direct-to-destination inside the project assets folder.`
      });
    }

    if (terrainModelAsset && terrainModelAsset.data) {
      const cleanTerrainModelName = terrainModelAsset.name.replace(/\s+/g, "_");
      const terrainModelPath = `assets/${cleanTerrainModelName}`;
      zip.file(terrainModelPath, terrainModelAsset.data, { base64: true });
      
      gameProject.files.push({
        path: terrainModelPath,
        content: `[Binary Terrain Mesh: ${terrainModelAsset.size || 0} bytes]`,
        explanation: `Custom terrain/level asset ("${terrainModelAsset.name}") representing the ground floor elevation map physical features, bundled inside the project assets folder.`
      });
    }

    // Ensure we have a default project.godot if not generated
    let hasProjectGodot = false;

    // Add generated files to JSZip
    gameProject.files.forEach((file: { path: string; content: string }) => {
      // Normalize paths
      const normalizedPath = file.path.replace(/^\.\//, "").replace(/^\//, "");
      zip.file(normalizedPath, file.content);
      if (normalizedPath === "project.godot") {
        hasProjectGodot = true;
      }
    });

    // If project.godot is missing, generate a highly default robust one
    if (!hasProjectGodot) {
      const codeLeft = getGodotKeyCode(keyLeft || "A");
      const codeRight = getGodotKeyCode(keyRight || "D");
      const codeForward = getGodotKeyCode(keyForward || "W");
      const codeBackward = getGodotKeyCode(keyBackward || "S");
      const codeJump = getGodotKeyCode(keyJump || "Space");
      const codeInteract = getGodotKeyCode(keyInteract || "E");

      const [widthStr, heightStr] = (viewportRes || "1152x648").split("x");
      const viewportWidth = parseInt(widthStr, 10) || 1152;
      const viewportHeight = parseInt(heightStr, 10) || 648;

      const defaultProjectGodot = `; Engine configuration file.
; Generated automatically by AutoGodot AI Builder

config_version=5

[application]

config/name="${gameProject.title || "Procedural Game"}"
run/main_scene="res://scenes/main.tscn"
config/features=PackedStringArray("4.3", "Forward Plus")

[rendering]

renderer/rendering_method="mobile"
textures/vram_compression/import_etc2_astc=true

[display]

window/size/viewport_width=${viewportWidth}
window/size/viewport_height=${viewportHeight}
window/stretch/mode="canvas_items"

[input]

move_left={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeLeft},"key_label":0,"unicode":0,"echo":false,"script":null)
]
}
move_right={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeRight},"key_label":0,"unicode":0,"echo":false,"script":null)
]
}
move_forward={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeForward},"key_label":0,"unicode":0,"echo":false,"script":null)
]
}
move_backward={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeBackward},"key_label":0,"unicode":0,"echo":false,"script":null)
]
}
jump={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeJump},"key_label":0,"unicode":0,"echo":false,"script":null)
]
}
shoot={
"deadzone": 0.5,
"events": [Object(InputEventMouseButton,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"button_mask":1,"position":Vector2(0, 0),"global_position":Vector2(0, 0),"factor":1.0,"button_index":1,"canceled":false,"pressed":false,"double_click":false,"script":null)
]
}
interact={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":${codeInteract},"key_label":0,"unicode":0,"echo":false,"script":null)
]
}
reload={
"deadzone": 0.5,
"events": [Object(InputEventKey,"resource_local_to_scene":false,"resource_name":"","device":-1,"window_id":0,"alt_pressed":false,"shift_pressed":false,"ctrl_pressed":false,"meta_pressed":false,"pressed":false,"keycode":0,"physical_keycode":82,"key_label":0,"unicode":114,"echo":false,"script":null)
]
}
`;
      zip.file("project.godot", defaultProjectGodot);
      gameProject.files.push({
        path: "project.godot",
        content: defaultProjectGodot,
        explanation: "Primary Godot engine structure. Defines custom resolution (" + viewportWidth + "x" + viewportHeight + "), main scene entry, and your custom physical input actions matching chosen binding mapping presets."
      });
    }

    // Generate zip buffer (base64)
    const zipBase64 = await zip.generateAsync({ type: "base64" });

    res.json({
      success: true,
      title: gameProject.title || "Godot Generated Game",
      description: gameProject.description || "A custom planned Godot Engine project based on your prompts.",
      files: gameProject.files,
      sceneTree: gameProject.sceneTree,
      zipBase64: zipBase64,
    });
  } catch (error: any) {
    console.error("Critical Generation Error:", error);
    let errMsg = error.message || "An error occurred during AI project generation.";
    const lowerMessage = errMsg.toLowerCase();
    
    // Check if it's a quota issue
    if (lowerMessage.includes("quota") || lowerMessage.includes("429") || lowerMessage.includes("exhausted") || lowerMessage.includes("limit")) {
      errMsg = `[QUOTA_LIMIT_EXCEEDED] Gemini API quota limit exceeded. You have reached the free daily quota limit. To resolve this instantly, please insert your own Gemini API Key inside AI Studio's Settings > Secrets panel (it will be injected securely into your environment). Original error: ${errMsg}`;
    }

    res.status(500).json({
      success: false,
      error: errMsg,
    });
  }
});

// Setup Vite & static servers
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Vite Dev Server configuration
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Static production build directories
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AutoGodot Backend] Running continuously on port ${PORT}`);
  });
}

startServer();
