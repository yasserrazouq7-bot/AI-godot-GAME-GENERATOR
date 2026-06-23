import React, { useState } from "react";
import { 
  BookOpen, 
  X, 
  Check, 
  Copy, 
  ChevronRight, 
  ChevronLeft, 
  Layers, 
  Play, 
  MousePointer, 
  PlusCircle, 
  Sliders, 
  Search, 
  Settings, 
  Eye, 
  Cpu,
  Sparkles
} from "lucide-react";

interface GodotTutorialProps {
  onClose: () => void;
}

export default function GodotTutorial({ onClose }: GodotTutorialProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [copied, setCopied] = useState(false);

  // The 12-step tutorial configuration matching the user's detailed handbook
  const steps = [
    {
      id: "intro",
      title: "1. Search Resources & Prep",
      short: "Preparation",
      description: "Getting ready to construct your master Godot 3D project. Browse additional resources or jump straight into the manual.",
      icon: <Search className="w-5 h-5 text-sky-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            Building 3D characters in Godot is a highly structured process. To gather theoretical knowledge before programming, developers often look up key search terms:
          </p>
          <div className="bg-[#0c0e12] rounded-xl border border-[#333] p-4 space-y-3">
            <span className="text-[10px] font-mono text-[#478cbf] font-bold uppercase tracking-wider block">Recommended Web Search Terminology</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { label: "Godot 3D Player Guide", q: "Godot 3D Player movement step by step guide" },
                { label: "CharacterBody3D Tutorial", q: "Godot 4 CharacterBody3D tutorial" },
                { label: "FPS Controller Godot 4", q: "Godot 4 first person controller tutorial" },
                { label: "Input Map Configuration", q: "Godot 4 input map setup key bindings" }
              ].map((item, idx) => (
                <a
                  key={idx}
                  href={`https://www.google.com/search?q=${encodeURIComponent(item.q)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-2.5 bg-[#14171c] hover:bg-[#1a202c] border border-[#222] hover:border-sky-500/40 rounded-lg text-[11px] font-mono text-[#e0e0e0] transition"
                >
                  <span className="truncate mr-1">🔍 {item.label}</span>
                  <ChevronRight className="w-3 h-3 text-[#8e9299]" />
                </a>
              ))}
            </div>
          </div>
          <div className="p-3 bg-sky-950/20 rounded-lg border border-sky-400/20 flex gap-2.5">
            <BookOpen className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            <span className="text-[11px] text-sky-300 leading-relaxed">
              Use this companion guide alongside GodotAI Builder to quickly bridge the gap between AI generation blueprints and your local local editor!
            </span>
          </div>
        </div>
      )
    },
    {
      id: "create_project",
      title: "2. Create a New Project",
      short: "New Project",
      description: "Initializing your blank slate game workspace within Godot Engine launcher.",
      icon: <PlusCircle className="w-5 h-5 text-green-400" />,
      content: (
        <div className="space-y-3">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            First things first, boot up Godot Engine and instantiate a brand-new project to compile files into:
          </p>
          <ol className="text-xs space-y-2.5 text-[#e0e0e0] list-decimal pl-4 font-sans leading-relaxed">
            <li>Open the <strong>Godot Project Manager</strong> launcher on your local station.</li>
            <li>Click the <span className="bg-[#1e2330] border border-[#333] px-1.5 py-0.5 rounded text-white font-mono text-[10px]">+ New Project</span> button in the upper options panel.</li>
            <li>Give your game project a unique name (e.g. <code>GodotAI_3D_Prototype</code>).</li>
            <li>Choose or create an empty folder destination on your SSD.</li>
            <li>Click <strong>Create & Edit</strong> to open Godot's visual ecosystem interface!</li>
          </ol>
        </div>
      )
    },
    {
      id: "player_scene",
      title: "3. Create the Player Scene",
      short: "Player Scene",
      description: "Setting up the root hierarchy and renaming essential physics nodes.",
      icon: <Layers className="w-5 h-5 text-yellow-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            In Godot, everything is a node. We will construct our Player character using a 3D scene that contains physics, a physical body representation, collision parameters, and a camera.
          </p>
          <div className="bg-[#0c0e12] rounded-xl border border-[#333] p-4">
            <div className="text-[10px] text-[#478cbf] font-mono uppercase font-bold tracking-wider mb-2 flex items-center gap-1.5">
              <span>Scene Tree Structure</span>
              <span className="text-[9px] text-[#8e9299] capitalize">(Parent-to-Child nested design)</span>
            </div>
            
            <div className="font-mono text-xs text-[#e0e0e0] space-y-1 bg-[#14171c] p-3 rounded-lg border border-[#222]">
              <div className="text-white font-semibold">👤 Player (CharacterBody3D)</div>
              <div className="pl-6 text-gray-400">├── 🛑 CollisionShape3D <span className="text-[10px] text-gray-500">(Physics wrapper)</span></div>
              <div className="pl-6 text-gray-400">├── 📦 MeshInstance3D <span className="text-[10px] text-gray-500">(Visible body)</span></div>
              <div className="pl-6 text-gray-400">└── ⚙️ CameraPivot (Node3D) <span className="text-[10px] text-gray-500">(Prevents camera roll artifacts)</span></div>
              <div className="pl-12 text-gray-400">└── 🎥 Camera3D <span className="text-[10px] text-gray-500">(Eyes & First-Person viewport)</span></div>
            </div>
          </div>
          <ol className="text-xs space-y-2 text-[#e0e0e0] list-decimal pl-4 leading-relaxed">
            <li>Click <strong>3D Scene</strong> under <em>Create Root Node</em> to make a new empty space.</li>
            <li>Right click the <code>Node3D</code> root, select <strong>Change Type</strong>, and change it to <code>CharacterBody3D</code>.</li>
            <li>Double click it to rename it precisely to <code>Player</code>.</li>
          </ol>
        </div>
      )
    },
    {
      id: "collision",
      title: "4. Add Collision",
      short: "Collision Shape",
      description: "Exposing a capsule volume boundary to handle physics collisions inside the game scene.",
      icon: <Sliders className="w-5 h-5 text-orange-400" />,
      content: (
        <div className="space-y-3">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            Without physics bounds, your player will forever fall straight through the ground mesh. Let's solve this:
          </p>
          <ol className="text-xs space-y-2.5 text-[#e0e0e0] list-decimal pl-4 leading-relaxed">
            <li>Right-click your <code>Player</code> root node, click <strong>Add Child Node</strong>, select <code>CollisionShape3D</code>, and add it.</li>
            <li>Select the new <code>CollisionShape3D</code> item in the hierarchy.</li>
            <li>Move your cursor to the right-hand panel (<strong>Inspector</strong>).</li>
            <li>Find the <strong>Shape</strong> property, click the drop-down (currently <em>[empty]</em>), and select <strong>New CapsuleShape3D</strong>.</li>
            <li>This exposes a cylindrical pill wireframe in the viewport! Perfect for humanoid bounds.</li>
          </ol>
        </div>
      )
    },
    {
      id: "mesh",
      title: "5. Add a Visual Mesh",
      short: "Mesh Instance",
      description: "Giving the character a visible representation so players can see their avatar in 3D.",
      icon: <Eye className="w-5 h-5 text-purple-400" />,
      content: (
        <div className="space-y-3">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            Now we need a solid graphical body inside the collision wireframe so we aren't steering an invisible ghost:
          </p>
          <ol className="text-xs space-y-2.5 text-[#e0e0e0] list-decimal pl-4 leading-relaxed">
            <li>Right-click the <code>Player</code> root, click <strong>Add Child Node</strong>, search for <code>MeshInstance3D</code>, and create it.</li>
            <li>With <code>MeshInstance3D</code> selected, navigate to the <strong>Inspector</strong> panel.</li>
            <li>Click the <strong>Mesh</strong> property drop-down and choose <strong>New CapsuleMesh</strong>.</li>
            <li>Ensure the CapsuleMesh scales match the CapsuleShape3D boundaries. This capsule represents the visual character!</li>
          </ol>
        </div>
      )
    },
    {
      id: "camera",
      title: "6. Position the Camera",
      short: "Camera3D Setup",
      description: "Framing the camera correctly with an orbital pitch pivot to look like an expert first-person model.",
      icon: <Cpu className="w-5 h-5 text-indigo-400" />,
      content: (
        <div className="space-y-3">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            Next, let's tie the user's viewport to the character body. We need to create a camera pivot at eye-level to capture mouse looking cleanly:
          </p>
          <ol className="text-xs space-y-2.5 text-[#e0e0e0] list-decimal pl-4 leading-relaxed">
            <li>Right-click the <code>Player</code> root, choose <strong>Add Child Node</strong>, select standard <code>Node3D</code>, and rename it to <code>CameraPivot</code>.</li>
            <li>In the <strong>Inspector</strong> for <code>CameraPivot</code>, set position Y = <code>1.5</code>.</li>
            <li>Right-click <code>CameraPivot</code>, choose <strong>Add Child Node</strong>, find <code>Camera3D</code>, and instantiate. This nested node manages perspective without cumulative camera roll artifacts!</li>
          </ol>
        </div>
      )
    },
    {
      id: "ground",
      title: "7. Create the Floor",
      short: "Ground Object",
      description: "Spawning a custom static platform with box shapes to prevent falling into the black void.",
      icon: <Layers className="w-5 h-5 text-zinc-400" />,
      content: (
        <div className="space-y-3">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            Before we test physics calculations, we must offer a static landing platform to represent the ground terrain:
          </p>
          <div className="bg-[#0c0e12] rounded-xl border border-[#333] p-3.5">
            <div className="font-mono text-xs text-[#e0e0e0] space-y-1 bg-[#14171c] p-2.5 rounded border border-[#222]">
              <div className="text-white font-semibold">🧱 Ground (StaticBody3D)</div>
              <div className="pl-6 text-gray-400">├── 🛑 CollisionShape3D <span className="text-[10px] text-gray-500">(BoxShape3D)</span></div>
              <div className="pl-6 text-gray-400">└── ⚙ MeshInstance3D <span className="text-[10px] text-gray-500">(BoxMesh)</span></div>
            </div>
          </div>
          <ol className="text-xs space-y-2 text-[#e0e0e0] list-decimal pl-4 leading-relaxed">
            <li>Create a separate <strong>StaticBody3D</strong> node in your world scene and rename it to <code>Ground</code>.</li>
            <li>Add a <code>CollisionShape3D</code> with a <strong>New BoxShape3D</strong>.</li>
            <li>Add a <code>MeshInstance3D</code> with a <strong>New BoxMesh</strong>.</li>
            <li>Using the 3D translation handles or Inspector Transform tab, scale the ground scale X and Z properties to <code>40.0</code> so the player has plenty of space to run around!</li>
            <li>Move the <code>Player</code> node upwards Y = <code>3.0</code> so they start hovering directly above the floor.</li>
          </ol>
        </div>
      )
    },
    {
      id: "script",
      title: "8. Add Player Script",
      short: "GDScript Code",
      description: "Attaching the ultimate high-performance movement and gravity logic script.",
      icon: <Play className="w-5 h-5 text-emerald-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            Now let's bring the player to life! Attach a new script to control physical operations (WASD keys, gravity pull, jumping velocities):
          </p>
          <ol className="text-xs space-y-2 text-[#e0e0e0] list-decimal pl-4 leading-relaxed">
            <li>Select your <code>Player</code> character root node (the <code>CharacterBody3D</code>).</li>
            <li>Click the <strong>Attach Script</strong> tiny icon in the topmost row of the Scene bar hierarchy.</li>
            <li>Name your script <code>player.gd</code> and click <strong>Create</strong>.</li>
            <li>Erase default placeholder comments and insert the code below:</li>
          </ol>

          <div className="relative">
            <div className="absolute top-2.5 right-2.5 flex items-center z-10">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`extends CharacterBody3D

@export var speed: float = 5.0
@export var jump_force: float = 4.5
@export var gravity: float = 9.8
@export var mouse_sensitivity: float = 0.002

@onready var camera_pivot = $CameraPivot

var yaw: float = 0.0
var pitch: float = 0.0

func _ready() -> void:
    Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _physics_process(delta: float) -> void:
    apply_gravity(delta)
    handle_movement()
    handle_jump()
    move_and_slide()

func _input(event: InputEvent) -> void:
    if event is InputEventMouseMotion:
        rotate_camera(event)

func apply_gravity(delta: float) -> void:
    if not is_on_floor():
        velocity.y -= gravity * delta

func handle_movement() -> void:
    var input_dir := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
    var direction := (transform.basis * Vector3(input_dir.x, 0, input_dir.y)).normalized()
    
    if direction:
        velocity.x = direction.x * speed
        velocity.z = direction.z * speed
    else:
        velocity.x = move_toward(velocity.x, 0, speed)
        velocity.z = move_toward(velocity.z, 0, speed)

func handle_jump() -> void:
    if Input.is_action_just_pressed("jump") and is_on_floor():
        velocity.y = jump_force

func rotate_camera(event: InputEventMouseMotion) -> void:
    yaw -= event.relative.x * mouse_sensitivity
    pitch -= event.relative.y * mouse_sensitivity
    pitch = clamp(pitch, deg_to_rad(-80), deg_to_rad(80))

    rotation.y = yaw
    camera_pivot.rotation.x = pitch`);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className={`p-2 rounded text-xs transition duration-150 flex items-center gap-1.5 ${
                  copied 
                    ? "bg-emerald-600 text-white" 
                    : "bg-[#1e2330] hover:bg-[#282f42] text-[#478cbf] border border-[#333]"
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="font-mono text-[10px] tracking-wider uppercase font-bold">
                  {copied ? "COPIED" : "COPY CODE"}
                </span>
              </button>
            </div>

            <div className="bg-[#0c0e12] rounded-xl p-4 overflow-x-auto max-h-60 border border-[#333] font-mono text-[10px] text-gray-300 leading-normal scrollbar-thin">
              <pre className="select-all">
                <code>{`extends CharacterBody3D

@export var speed: float = 5.0
@export var jump_force: float = 4.5
@export var gravity: float = 9.8
@export var mouse_sensitivity: float = 0.002

@onready var camera_pivot = $CameraPivot

var yaw: float = 0.0
var pitch: float = 0.0

func _ready() -> void:
    Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _physics_process(delta: float) -> void:
    apply_gravity(delta)
    handle_movement()
    handle_jump()
    move_and_slide()

func _input(event: InputEvent) -> void:
    if event is InputEventMouseMotion:
        rotate_camera(event)

func apply_gravity(delta: float) -> void:
    if not is_on_floor():
        velocity.y -= gravity * delta

func handle_movement() -> void:
    var input_dir := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
    var direction := (transform.basis * Vector3(input_dir.x, 0, input_dir.y)).normalized()
    
    if direction:
        velocity.x = direction.x * speed
        velocity.z = direction.z * speed
    else:
        velocity.x = move_toward(velocity.x, 0, speed)
        velocity.z = move_toward(velocity.z, 0, speed)

func handle_jump() -> void:
    if Input.is_action_just_pressed("jump") and is_on_floor():
        velocity.y = jump_force

func rotate_camera(event: InputEventMouseMotion) -> void:
    yaw -= event.relative.x * mouse_sensitivity
    pitch -= event.relative.y * mouse_sensitivity
    pitch = clamp(pitch, deg_to_rad(-80), deg_to_rad(80))

    rotation.y = yaw
    camera_pivot.rotation.x = pitch`}</code>
              </pre>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "inputs",
      title: "9. Configure Key Inputs",
      short: "Input Maps",
      description: "Mapping W, A, S, D and Space inside Godot project settings parameters.",
      icon: <Settings className="w-5 h-5 text-fuchsia-400" />,
      content: (
        <div className="space-y-3">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            By default, Godot maps general handles like <code>ui_left</code> to arrow keys. Let's register standard mechanical mouse/keyboard WASD layout maps:
          </p>
          <ol className="text-xs space-y-2.5 text-[#e0e0e0] list-decimal pl-4 leading-relaxed">
            <li>Go to the topmost horizontal system menu, click <strong>Project</strong> &gt; <strong>Project Settings</strong>.</li>
            <li>In the setting options navigation, select the <strong>Input Map</strong> tab.</li>
            <li>Add these custom mapping handles or look for them:
              <ul className="list-disc pl-5 mt-1.5 space-y-1 font-mono text-[11px] text-[#8e9299]">
                <li><strong className="text-white">"ui_left"</strong>: Click <kbd className="bg-[#1e2330] px-1 py-0.2 rounded border border-[#333] text-sky-400 font-bold font-mono">+</kbd>, press <kbd className="text-white font-bold bg-[#333] px-1">A</kbd> key, and confirm.</li>
                <li><strong className="text-white">"ui_right"</strong>: Click <kbd className="bg-[#1e2330] px-1 py-0.2 rounded border border-[#333] text-sky-400 font-bold font-mono">+</kbd>, press <kbd className="text-white font-bold bg-[#333] px-1">D</kbd> key, and confirm.</li>
                <li><strong className="text-white">"ui_up"</strong>: Click <kbd className="bg-[#1e2330] px-1 py-0.2 rounded border border-[#333] text-sky-400 font-bold font-mono">+</kbd>, press <kbd className="text-white font-bold bg-[#333] px-1">W</kbd> key, and confirm.</li>
                <li><strong className="text-white">"ui_down"</strong>: Click <kbd className="bg-[#1e2330] px-1 py-0.2 rounded border border-[#333] text-sky-400 font-bold font-mono">+</kbd>, press <kbd className="text-white font-bold bg-[#333] px-1">S</kbd> key, and confirm.</li>
                <li><strong className="text-white">"ui_accept"</strong>: Space is bound by default to handle jump triggers.</li>
              </ul>
            </li>
          </ol>
        </div>
      )
    },
    {
      id: "test",
      title: "10. Test and Play Sandbox",
      short: "Play Sandbox",
      description: "Running your sandbox prototype live locally to test constraints.",
      icon: <Play className="w-5 h-5 text-red-400" />,
      content: (
        <div className="space-y-3">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            All scripts and settings have aligned perfectly! Test your player movement locally:
          </p>
          <ol className="text-xs space-y-2.5 text-[#e0e0e0] list-decimal pl-4 leading-relaxed">
            <li>Save your player scene by pressing <kbd className="bg-[#1e2330] border border-[#333] text-gray-200 px-1 py-0.2 rounded">Ctrl + S</kbd> as <code>player.tscn</code>.</li>
            <li>Ensure both <strong>Ground</strong> and your <strong>Player</strong> are compiled inside <code>Main.tscn</code>.</li>
            <li>Press the big <strong>Play</strong> button in the topmost right corner (or press <kbd className="bg-[#1e2330] border border-[#333] text-gray-200 px-1 py-0.2 rounded">F5</kbd> on Windows).</li>
            <li>Godot will boot your compiled level scene live. Use your keyboard's <kbd className="text-white bg-[#222] px-1 font-mono font-bold">W</kbd><kbd className="text-white bg-[#222] px-1 font-mono font-bold">A</kbd><kbd className="text-white bg-[#222] px-1 font-mono font-bold">S</kbd><kbd className="text-white bg-[#222] px-1 font-mono font-bold">D</kbd> keys to race around and tap <kbd className="text-white bg-[#222] px-1 font-mono font-bold font-sans">Space</kbd> to jump!</li>
          </ol>
        </div>
      )
    },
    {
      id: "mouselook",
      title: "11. Mouse Look Look-up",
      short: "Add Mouse Look",
      description: "How to transition into standard FPS 3D camera mouse tracking.",
      icon: <MousePointer className="w-5 h-5 text-teal-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            To view the environment as you swing your physical mouse around (standard FPS look-around logic), you must handle input actions in <code>_unhandled_input(event)</code>. Since this varies based on personal preference, review official or community guides:
          </p>
          <div className="bg-[#0c0e12] rounded-xl border border-[#333] p-4 space-y-3.5">
            <span className="text-[10px] font-mono text-[#478cbf] font-bold uppercase tracking-wider block">Quick Search Recommendations</span>
            <div className="grid grid-cols-1 gap-2">
              {[
                { label: "Search: 'Godot FPS mouse look tutorial'", q: "Godot FPS mouse look tutorial" },
                { label: "Search: 'Godot first person controller camera'", q: "Godot first person controller camera rotation" },
                { label: "Search: 'Godot CharacterBody3D movement'", q: "Godot CharacterBody3D movement tutorial mouse look" }
              ].map((search, i) => (
                <a
                  key={i}
                  href={`https://www.google.com/search?q=${encodeURIComponent(search.q)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 bg-[#14171c] hover:bg-[#1a202c] border border-[#222] hover:border-[#478cbf] rounded-lg text-xs font-mono text-[#e0e0e0] flex items-center justify-between transition cursor-pointer"
                >
                  <span>🔗 {search.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                </a>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-[#8e9299] leading-relaxed">
            Tip: Most scripts grab mouse input and lock it within the viewport center during play using:
            <code className="block mt-1 bg-black/50 p-1.5 rounded text-sky-400 font-mono text-[10px]">Input.set_mouse_mode(Input.MOUSE_MODE_CAPTURED)</code>
          </p>
        </div>
      )
    },
    {
      id: "improvements",
      title: "12. Systems to Upgrade",
      short: "Future Improvements",
      description: "Exciting systems to expand into your newly integrated CharacterBody3D script.",
      icon: <Sparkles className="w-5 h-5 text-rose-400" />,
      content: (
        <div className="space-y-4">
          <p className="text-xs text-[#8e9299] leading-relaxed">
            Now that your basic movement physics work like fine Swiss clocks, expand the scope of operations! You can integrate custom components generated by GodotAI Builder:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { t: "Crouching & Sprinting", d: "Modify SPEED constraints when Shift or Control keys are held down." },
              { t: "Animations", d: "Attach AnimationTree nodes and tie parameters into your velocity direction vector." },
              { t: "Weapons and Shooting", d: "Spawn raycasts under the Camera3D node to check where crosshairs point upon click." },
              { t: "Inventories & Crafting", d: "Reference custom script classes and spawn arrays containing items dynamically." }
            ].map((node, i) => (
              <div key={i} className="bg-[#14171c] p-3 rounded-lg border border-[#222]">
                <h4 className="text-xs font-semibold text-[#e0e0e0]">{node.t}</h4>
                <p className="text-[10px] text-[#8e9299] mt-1 leading-normal">{node.d}</p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#8e9299] leading-relaxed font-sans mt-1">
            Browse through the <strong>Source Code Inspector</strong> tab on the left to see exactly how our compiler implemented these systems for you in real-time inside the zipped output!
          </p>
        </div>
      )
    }
  ];

  return (
    <div className="bg-[#14171c]/95 backdrop-blur-md rounded-2xl border border-sky-500/20 shadow-2xl flex flex-col md:grid md:grid-cols-12 min-h-[580px] overflow-hidden" id="tutorial_wrapper">
      
      {/* 1. STEP NAVIGATION SLIDER LEFT SIDEBAR (4 COLS) */}
      <div className="md:col-span-4 bg-[#0a0c10] border-r border-[#222] p-4 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#222] pb-3 shrink-0">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#478cbf]" />
              <span className="text-[10px] font-bold text-white tracking-widest uppercase">Godot Handbook</span>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-[#1e2330] rounded-lg text-gray-400 hover:text-white transition duration-150 cursor-pointer md:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5 max-h-[460px] overflow-y-auto scrollbar-thin">
            {steps.map((step, idx) => (
              <button
                key={step.id}
                onClick={() => setActiveStep(idx)}
                className={`w-full text-left p-2 rounded-xl transition flex items-center gap-3 cursor-pointer group hover:translate-x-0.5 duration-100 ${
                  idx === activeStep 
                    ? "bg-[#14171c] border border-sky-500/30 text-white" 
                    : "text-[#8e9299] hover:bg-[#0f1115] hover:text-[#e0e0e0]"
                }`}
              >
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                  idx === activeStep 
                    ? "bg-[#478cbf]/20 border-[#478cbf]/30 text-[#478cbf]" 
                    : "bg-[#14171c] border-[#222] text-gray-500 group-hover:text-gray-300"
                }`}>
                  <span className="font-mono text-[10px] font-bold">{idx + 1}</span>
                </div>
                <div className="overflow-hidden">
                  <span className={`block text-xs font-semibold truncate ${idx === activeStep ? "text-white" : "text-[#8e9299] group-hover:text-gray-300"}`}>{step.short}</span>
                  <span className="block text-[9px] text-gray-500 truncate font-mono">Step {idx + 1}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#222] flex items-center justify-between text-[11px] text-gray-600 font-mono">
          <span>CHAPTER 1/1</span>
          <span>12 MODULES</span>
        </div>
      </div>

      {/* 2. BODY CONTENT HANDLER RIGHT CANVAS (8 COLS) */}
      <div className="md:col-span-8 p-6 flex flex-col justify-between" id="tutorial_canvas">
        
        {/* Upper Header portion */}
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#222] pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[#0f1115] rounded-xl border border-[#333]">
                {steps[activeStep].icon}
              </div>
              <div>
                <span className="text-[10px] text-[#478cbf] font-mono uppercase tracking-wider font-bold">MODULE {activeStep + 1} / 12</span>
                <h3 className="text-md font-bold text-white leading-tight">{steps[activeStep].title}</h3>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 bg-[#0a0c10] hover:bg-[#1e2330] rounded-xl text-gray-400 hover:text-white transition duration-150 cursor-pointer hidden md:flex border border-[#222]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="text-xs text-[#8e9299] font-sans leading-relaxed">
            {steps[activeStep].description}
          </div>

          {/* Actual Step UI components */}
          <div className="bg-[#14171c]/50 p-4 rounded-xl border border-[#222]/80 min-h-[220px]">
            {steps[activeStep].content}
          </div>
        </div>

        {/* Stepper Pagination handles */}
        <div className="mt-6 pt-4 border-t border-[#222]/60 flex items-center justify-between shrink-0">
          <button
            onClick={() => setActiveStep(prev => Math.max(0, prev - 1))}
            disabled={activeStep === 0}
            className={`px-4 py-2 rounded-lg text-xs font-mono transition flex items-center gap-1.5 cursor-pointer border ${
              activeStep === 0 
                ? "bg-[#0c0e12]/40 border-[#222] text-gray-600 cursor-not-allowed" 
                : "bg-[#0c0e12] hover:bg-[#1e2330] border-[#333] text-gray-200"
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>PREVIOUS</span>
          </button>

          <span className="text-[11px] font-mono text-gray-500">
            {activeStep + 1} of {steps.length} Steps
          </span>

          <button
            onClick={() => {
              if (activeStep < steps.length - 1) {
                setActiveStep(prev => prev + 1);
              } else {
                onClose();
              }
            }}
            className="px-4 py-2 bg-sky-650 hover:bg-sky-600 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer font-mono"
          >
            <span>{activeStep === steps.length - 1 ? "FINISH HANDBOOK" : "NEXT STEP"}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

    </div>
  );
}
