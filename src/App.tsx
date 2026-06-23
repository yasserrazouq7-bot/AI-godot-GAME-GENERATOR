import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Layers, 
  Gamepad2, 
  Eye, 
  Folder, 
  FolderOpen,
  FileCode, 
  FileJson,
  Download, 
  BookOpen, 
  Check, 
  Play, 
  Terminal, 
  Settings, 
  HelpCircle, 
  ChevronRight, 
  ArrowRight,
  Info,
  ChevronDown,
  Volume2,
  ListTodo,
  CheckSquare,
  Square,
  AlertTriangle,
  FileText,
  Cpu
} from "lucide-react";
import { PRESET_TEMPLATES } from "./templates";
import { GodotFile, ScenePreview, SceneNode, GenerationResult } from "./types";
import GodotTutorial from "./components/GodotTutorial";

// RegEx Syntax highlighting for GDScript nodes & keywords
function highlightGDScript(code: string) {
  if (!code) return "";
  let html = code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Highlight comments: # ...
  html = html.replace(/(#[^\n]*)/g, '<span class="text-emerald-500/70 italic">$1</span>');

  // Highlight annotations: @onready, @export
  html = html.replace(/(@onready|@export|@export_range|\bclass_name\b)/g, '<span class="text-[#E5c07b] font-semibold">$1</span>');

  // Highlight core Keywords
  const keywords = /\b(extends|var|func|if|else|elif|for|while|return|match|signal|await|and|or|not|in|pass|void|self)\b/g;
  html = html.replace(keywords, '<span class="text-[#c678dd] font-semibold">$1</span>');

  // Highlight specific Types
  const types = /\b(int|float|String|Vector3|Vector2|CharacterBody3D|CharacterBody2D|Node3D|Node2D|Camera3D|CollisionShape3D|MeshInstance3D|StandardMaterial3D|Color|Node|Control|Label|Button|ProgressBar|Panel)\b/g;
  html = html.replace(types, '<span class="text-[#61afef]">$1</span>');

  // Highlight strings: "..." or '...'
  html = html.replace(/("(?:[^"\\]|\\.)*")/g, '<span class="text-[#98c379]">$1</span>');
  html = html.replace(/('(?:[^'\\]|\\.)*')/g, '<span class="text-[#98c379]">$1</span>');

  // Highlight built-in functions
  const builtins = /\b(move_and_slide|get_node|translate|rotate_y|instantiate|queue_free|_ready|_process|_physics_process|_input|connect|emit_signal)\b/g;
  html = html.replace(builtins, '<span class="text-[#56b6c2] font-semibold">$1</span>');

  return html;
}

// RegEx Syntax highlighting for TSCN file structure
function highlightTscn(code: string) {
  if (!code) return "";
  let html = code
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Highlight headers: [gd_scene ...] or [node ...]
  html = html.replace(/(\[[a-zA-Z0-9_]+[^\]]*\])/g, '<span class="text-[#e5c07b] font-semibold">$1</span>');

  // Highlight attributes: word=
  html = html.replace(/([a-zA-Z0-9_\/:]+)\s*=/g, '<span class="text-[#61afef]">$1</span> =');

  // Highlight values/paths: "res://..." or sub_resource
  html = html.replace(/("(?:[^"\\]|\\.)*")/g, '<span class="text-[#98c379]">$1</span>');

  return html;
}

const GENERATION_STEPS = [
  { id: "planner", label: "Analyzing specs & designing architecture...", log: "Planning state engines..." },
  { id: "gdscript", label: "Synthesizing complete GDScript system logic...", log: "Processing move_and_slide(velocity) handles..." },
  { id: "tscn", label: "Compiling TSCN scene graphs (.tscn)...", log: "Constructing CapsuleShape3D collisions..." },
  { id: "assets", label: "Mapping procedural materials & color themes...", log: "Establishing low-poly textures..." },
  { id: "godot", label: "Writing default inputs & project.godot...", log: "Mapping physical WASD keys..." },
  { id: "zip", label: "Compressing into package archive READY_PROJECT.zip", log: "Final packaging completed!" }
];

export default function App() {
  const [prompt, setPrompt] = useState(
    "A 3D low-poly zombie survival game with crafting and inventory"
  );
  const [gameType, setGameType] = useState("Survival (Crafting)");
  const [style, setStyle] = useState("Low Poly 3D");
  const [camera, setCamera] = useState("3D First Person");
  const [mechanics, setMechanics] = useState<string[]>([
    "Shooting System",
    "Inventory System",
    "Enemy AI",
    "HP & Damage System"
  ]);
  const [mode, setMode] = useState("Single Player");
  const [worldTheme, setWorldTheme] = useState("Forest / Nature");

  // State to manage 12-step interactive tutorial handbook drawer
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);

  // Advanced Game Configuration Options (Collapsible accordion accordion)
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);
  const [physicsSpeed, setPhysicsSpeed] = useState(5.0);
  const [physicsJump, setPhysicsJump] = useState(4.5);
  const [physicsGravity, setPhysicsGravity] = useState(9.8);
  const [viewportRes, setViewportRes] = useState("1152x648");
  const [colorTone, setColorTone] = useState("Default Pastel");
  const [soundPack, setSoundPack] = useState("Standard Synth");
  const [keyForward, setKeyForward] = useState("W");
  const [keyBackward, setKeyBackward] = useState("S");
  const [keyLeft, setKeyLeft] = useState("A");
  const [keyRight, setKeyRight] = useState("D");
  const [keyJump, setKeyJump] = useState("Space");
  const [keyInteract, setKeyInteract] = useState("E");

  // Drag and Drop custom GLB asset support
  const [glbAsset, setGlbAsset] = useState<{ name: string; data: string; size: number } | null>(null);
  const [playerModelAsset, setPlayerModelAsset] = useState<{ name: string; data: string; size: number } | null>(null);
  const [terrainModelAsset, setTerrainModelAsset] = useState<{ name: string; data: string; size: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDraggingPlayer, setIsDraggingPlayer] = useState(false);
  const [isDraggingTerrain, setIsDraggingTerrain] = useState(false);

  // New camera parameters
  const [cameraFov, setCameraFov] = useState(75);
  const [cameraHeight, setCameraHeight] = useState(1.5);
  const [cameraSensitivity, setCameraSensitivity] = useState(0.002);

  // File loader handler
  const handleGlbUpload = (file: File) => {
    if (!file.name.endsWith(".glb") && !file.name.endsWith(".gltf")) {
      alert("Please upload a standard 3D Godot asset file (.glb or .gltf)!");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string") {
        const base64Data = result.split(",")[1];
        setGlbAsset({
          name: file.name,
          data: base64Data,
          size: file.size
        });
        setConsoleLogs(prev => [
          ...prev,
          `> [ASSET_ATTACHED] Dragged 3D Scene layout Model "${file.name}" ready for compiler linkage!`
        ]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePlayerModelUpload = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== "glb" && ext !== "gltf" && ext !== "obj") {
      alert("Please upload a standard Player 3D structure (.glb, .gltf, or .obj)!");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string") {
        const base64Data = result.split(",")[1];
        setPlayerModelAsset({
          name: file.name,
          data: base64Data,
          size: file.size
        });
        setConsoleLogs(prev => [
          ...prev,
          `> [PLAYER_MODEL_ATTACHED] Attached custom Player model "${file.name}" for custom character mesh rendering!`
        ]);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTerrainModelUpload = (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== "glb" && ext !== "gltf" && ext !== "obj") {
      alert("Please upload a standard Terrain 3D asset (.glb, .gltf, or .obj)!");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string") {
        const base64Data = result.split(",")[1];
        setTerrainModelAsset({
          name: file.name,
          data: base64Data,
          size: file.size
        });
        setConsoleLogs(prev => [
          ...prev,
          `> [TERRAIN_MODEL_ATTACHED] Attached custom Terrain model "${file.name}" with physical floor/ground structures!`
        ]);
      }
    };
    reader.readAsDataURL(file);
  };

  // Generation progress
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [generateError, setGenerateError] = useState<string | null>(null);

  // Result state
  const [result, setResult] = useState<GenerationResult | null>(null);

  // File explorer selected path
  const [selectedFilePath, setSelectedFilePath] = useState<string>("project.godot");
  // Expandable folder paths state
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    scenes: true,
    scripts: true
  });

  // Selected file node visualization tab support
  const [viewTab, setViewTab] = useState<"code" | "scene" | "readme">("code");
  const [selectedSceneIndex, setSelectedSceneIndex] = useState<number>(0);

  // Progress Ref and timers for real-look terminal logs
  const logTimerRef = useRef<NodeJS.Timeout | null>(null);
  const stepTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-fill form fields on preset template select
  const selectPreset = (preset: typeof PRESET_TEMPLATES[0]) => {
    setPrompt(preset.prompt);
    setGameType(preset.gameType);
    setStyle(preset.style);
    setCamera(preset.camera);
    setMechanics(preset.mechanics);
    setMode(preset.mode);
    if (preset.worldTheme) {
      setWorldTheme(preset.worldTheme);
    }
  };

  const toggleMechanic = (mechanic: string) => {
    if (mechanics.includes(mechanic)) {
      setMechanics(mechanics.filter(m => m !== mechanic));
    } else {
      setMechanics([...mechanics, mechanic]);
    }
  };

  // Run full pipeline generation
  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenerateError(null);
    setResult(null);
    setCurrentStepIndex(0);
    setConsoleLogs([
      "> [BOOT] AutoGodot compiler agent spinning up...",
      `> [INIT] Loading game blueprint specs: "${gameType}" with style "${style}"`,
      `> [INIT] Custom target: "${prompt}"`
    ]);

    // Interval to tick through simulated logs to provide a wonderful developer interface
    let stepIndex = 0;
    const addSimulatedLogs = () => {
      const logsPool = [
        `[COMPILER] Instantiating Godot 4.x environment configuration...`,
        `[BLUEPRINT] Structuring hierarchy for main_scene.tscn`,
        `[GD_WRITER] Generating character physics for ${camera}...`,
        `[BLUEPRINT] Defining standard inputs: WASD, space=jump, mouse_click=shoot`,
        `[ASSETS] Compiling standard materials with solid colors representing ${style}...`,
        `[SCENE_BUILDER] Pinning DirectionalLight3D and Camera3D coordinates...`,
        `[GD_WRITER] Refining move_and_slide() bounds without parameters (Godot 4 spec).`,
        `[COMPILER] Injecting script tags and signals hook into scenes/hud.tscn`
      ];

      setConsoleLogs(prev => [
        ...prev,
        `> ${logsPool[Math.floor(Math.random() * logsPool.length)]}`
      ]);
    };

    // Stagger steps
    const stepInterval = setInterval(() => {
      if (stepIndex < GENERATION_STEPS.length - 1) {
        stepIndex++;
        setCurrentStepIndex(stepIndex);
        setConsoleLogs(prev => [
          ...prev,
          `> [STEP ${stepIndex + 1}/${GENERATION_STEPS.length}] ${GENERATION_STEPS[stepIndex].label}`,
          `> [INFO] ${GENERATION_STEPS[stepIndex].log}`
        ]);
      }
    }, 2800);

    const logInterval = setInterval(addSimulatedLogs, 1200);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          gameType,
          style,
          camera,
          mechanics,
          mode,
          worldTheme,
          glbAsset,
          physicsSpeed,
          physicsJump,
          physicsGravity,
          viewportRes,
          colorTone,
          soundPack,
          keyForward,
          keyBackward,
          keyLeft,
          keyRight,
          keyJump,
          keyInteract
        })
      });

      const data = await response.json();

      clearInterval(stepInterval);
      clearInterval(logInterval);

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to generate project.");
      }

      // Finish logs visually green
      setCurrentStepIndex(GENERATION_STEPS.length - 1);
      setConsoleLogs(prev => [
        ...prev,
        "> [OK] Complete Godot files fully calculated!",
        "> [ZIP] Packing structure inside project files...",
        "> [SUCCESS] Generated project compiled successfully."
      ]);

      // Delay transition briefly so the user experiences the success state in full
      setTimeout(() => {
        setResult({
          success: true,
          title: data.title,
          description: data.description,
          files: data.files,
          sceneTree: data.sceneTree || [],
          zipBase64: data.zipBase64,
          fallbackMode: data.fallbackMode,
          fallbackReason: data.fallbackReason
        });
        setIsGenerating(false);

        // Find primary display file default selection
        const hasProject = data.files.some((f: any) => f.path === "project.godot");
        setSelectedFilePath(hasProject ? "project.godot" : data.files[0]?.path);
      }, 1000);

    } catch (err: any) {
      clearInterval(stepInterval);
      clearInterval(logInterval);
      console.error(err);
      setGenerateError(err.message || "A network or server error occurred.");
      setIsGenerating(false);
      setConsoleLogs(prev => [
        ...prev,
        `> [FATAL] Critical compile failure: ${err.message}`
      ]);
    }
  };

  // Trigger browser download of zipped Godot structure
  const downloadZip = () => {
    if (!result) return;
    const linkSource = `data:application/zip;base64,${result.zipBase64}`;
    const downloadLink = document.createElement("a");
    const fileName = `${result.title.toLowerCase().replace(/[^a-z0-9]/g, "_")}_godot_project.zip`;

    downloadLink.href = linkSource;
    downloadLink.download = fileName;
    downloadLink.click();
  };

  const selectedFile = result?.files.find(f => f.path === selectedFilePath);

  // Group paths into nice folder segments for visualization
  const getGroupedFiles = () => {
    if (!result) return { root: [] as GodotFile[], scenes: [] as GodotFile[], scripts: [] as GodotFile[] };
    const root: GodotFile[] = [];
    const scenes: GodotFile[] = [];
    const scripts: GodotFile[] = [];

    result.files.forEach(f => {
      if (f.path.startsWith("scenes/")) {
        scenes.push(f);
      } else if (f.path.startsWith("scripts/")) {
        scripts.push(f);
      } else {
        root.push(f);
      }
    });

    return { root, scenes, scripts };
  };

  const { root: rootFiles, scenes: sceneFiles, scripts: scriptFiles } = getGroupedFiles();

  return (
    <div className="min-h-screen bg-[#0f1115] text-[#e0e0e0] font-sans flex flex-col" id="main_container">
      
      {/* HEADER SECTION (ELEGANT DARK ARCHITECTURE) */}
      <header className="h-16 border-b border-[#222] flex items-center justify-between px-6 bg-[#0f1115] z-10 shrink-0 select-none animate-fade-in" id="app_header">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#478cbf] rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(71,140,191,0.3)] animate-pulse">
            <div className="w-3.5 h-3.5 bg-white rounded-full"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-md text-white font-sans">
                GodotAI Builder
              </span>
              <span className="text-[10px] text-[#478cbf] bg-[#1a1d23] border border-[#333] font-mono px-1.5 py-0.5 rounded uppercase font-semibold">
                v0.8.4-beta
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsTutorialOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#478cbf]/10 hover:bg-[#478cbf]/20 text-[#478cbf] border border-[#478cbf]/30 hover:border-[#478cbf]/60 rounded-lg text-xs font-mono font-semibold transition duration-155 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#478cbf] shrink-0" />
            <span className="tracking-wide uppercase text-[10.5px]">3D PLAYER HANDBOOK</span>
          </button>

          <div className="hidden sm:flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[11px] font-mono text-[#8e9299]">CLUSTER NODE: ACTIVE</span>
          </div>
          <div className="text-xs font-mono text-gray-400 bg-[#14171c] px-3 py-1.5 rounded-lg border border-[#222]">
            <span className="text-[#478cbf]">GDSCRIPT_ENGINE:</span> v4.3-stable
          </div>
        </div>
      </header>

      {/* CORE SPLIT WORKSPACE COLUMN */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-[1700px] w-full mx-auto" id="workspace_grid">
        
        {/* CONTROL FORM PANEL (LEFT 4 COLS) */}
        <section className="lg:col-span-4 flex flex-col gap-6" id="form_section">
          
          {/* Preset templates selector */}
          <div className="bg-[#14171c] rounded-xl border border-[#222] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#222] pb-2">
              <label className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#478cbf]" />
                Quickstart Presets
              </label>
              <span className="text-[10px] text-gray-500 font-mono">Setup sandbox parameters</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {PRESET_TEMPLATES.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => selectPreset(preset)}
                  className="group text-left p-3.5 rounded-xl border border-[#222] bg-[#0f1115] hover:border-[#478cbf]/50 hover:bg-[#1a1d23] transition-all flex flex-col gap-1 cursor-pointer"
                >
                  <span className="text-xs font-semibold text-[#478cbf] group-hover:text-white transition-colors">{preset.title}</span>
                  <span className="text-[11px] text-[#8e9299] group-hover:text-gray-300 transition-colors">{preset.subtitle}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Prompt builder card */}
          <div className="bg-[#14171c] rounded-xl border border-[#222] p-5 flex flex-col gap-5">
            <div className="border-b border-[#222] pb-2">
              <label className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#478cbf]" />
                Game Specification
              </label>
            </div>

            {/* Prompt Text Description */}
            <div className="flex flex-col gap-2">
              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your game concept..."
                  className="w-full h-36 bg-[#0f1115] text-[#e0e0e0] border border-[#333] rounded-xl p-4 text-sm leading-relaxed focus:border-[#478cbf] outline-none resize-none font-sans"
                />
                <div className="absolute bottom-3.5 right-3.5 text-[10px] text-gray-600 font-mono">
                  {prompt.length} chars
                </div>
              </div>
            </div>

            {/* Selection Grid for Type / Visual / Camera */}
            <div className="grid grid-cols-2 gap-3.5">
              
              {/* Game Type */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase">Perspective</label>
                <select
                  value={gameType}
                  onChange={(e) => setGameType(e.target.value)}
                  className="w-full bg-[#0f1115] border border-[#333] text-[#e0e0e0] rounded-lg px-3 py-2 text-xs flex justify-between items-center focus:outline-none focus:border-[#478cbf] appearance-none cursor-pointer"
                >
                  <option>Survival (Crafting)</option>
                  <option>FPS (Shooter)</option>
                  <option>Side-Scroller (2D Platformer)</option>
                  <option>RPG (Adventure)</option>
                  <option>Top-Down (Arcade)</option>
                  <option>Puzzle / Sandbox</option>
                </select>
              </div>

              {/* Visual Style */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase">Graphics Style</label>
                <select
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-[#0f1115] border border-[#333] text-[#e0e0e0] rounded-lg px-3 py-2 text-xs flex justify-between items-center focus:outline-none focus:border-[#478cbf] appearance-none cursor-pointer"
                >
                  <option>Low Poly 3D</option>
                  <option>Sci-Fi / Neon</option>
                  <option>Pixel Art Retro</option>
                  <option>Dark Horror / Gothic</option>
                  <option>Retro / Low-Fi</option>
                  <option>Cyberpunk / Bright</option>
                </select>
              </div>

              {/* Camera Perspective */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase">Camera setup</label>
                <select
                  value={camera}
                  onChange={(e) => setCamera(e.target.value)}
                  className="w-full bg-[#0f1115] border border-[#333] text-[#e0e0e0] rounded-lg px-3 py-2 text-xs flex justify-between items-center focus:outline-none focus:border-[#478cbf] appearance-none cursor-pointer"
                >
                  <option>3D First Person</option>
                  <option>3D Third Person</option>
                  <option>3D Top-down Orthographic</option>
                  <option>2D Side-view</option>
                  <option>2D Top-down</option>
                </select>
              </div>

              {/* Player Mode */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase">Target Mode</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="w-full bg-[#0f1115] border border-[#333] text-[#e0e0e0] rounded-lg px-3 py-2 text-xs flex justify-between items-center focus:outline-none focus:border-[#478cbf] appearance-none cursor-pointer"
                >
                  <option>Single Player</option>
                  <option>Local Multi-player</option>
                  <option>Local Co-op</option>
                </select>
              </div>

              {/* Environment / World Map Description */}
              <div className="col-span-2 space-y-1.5">
                <label className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase block">Environment / World Map Description</label>
                <input
                  type="text"
                  value={worldTheme}
                  onChange={(e) => setWorldTheme(e.target.value)}
                  placeholder="e.g. Dense forest with pine trees, old cabins, wooden logs, campfire clearings"
                  className="w-full bg-[#0f1115] border border-[#333] text-[#e0e0e0] rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#478cbf]"
                />
                <span className="text-[9px] text-[#8e9299] block font-mono">
                  Describe terrains, obstacles, foliage, or cities. The AI will translate this directly into your scenes/main.tscn!
                </span>
              </div>

              {/* Custom 3D City/World GLB Asset Drag & Drop */}
              <div className="col-span-2 space-y-1.5">
                <label className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase block flex items-center justify-between">
                  <span>Custom 3D Scene Model (.GLB)</span>
                  <span className="text-[9px] bg-indigo-950/60 text-indigo-400 px-1.5 py-0.5 rounded font-mono uppercase tracking-normal">Optional</span>
                </label>
                
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      handleGlbUpload(e.dataTransfer.files[0]);
                    }
                  }}
                  onClick={() => document.getElementById("glb-file-picker")?.click()}
                  className={`border border-dashed rounded-xl p-4 transition-all duration-200 cursor-pointer text-center relative group ${
                    isDragging
                      ? "border-[#478cbf] bg-[#1a2333]/50 shadow-[0_0_15px_rgba(71,140,191,0.15)]"
                      : "border-[#333] bg-[#0c0e12] hover:border-[#478cbf]/50 hover:bg-[#11141a]"
                  }`}
                >
                  <input
                    id="glb-file-picker"
                    type="file"
                    accept=".glb,.gltf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleGlbUpload(e.target.files[0]);
                      }
                    }}
                  />
                  
                  {glbAsset ? (
                    <div className="flex items-center justify-between gap-3 text-left bg-[#0f1115] p-2.5 rounded-lg border border-[#2d3139]">
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <div className="w-8 h-8 rounded bg-[#1e2330] flex items-center justify-center text-[#478cbf] shrink-0 border border-[#2e3745]">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                          </svg>
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-xs text-[#e0e0e0] font-mono font-medium truncate">{glbAsset.name}</p>
                          <p className="text-[9px] text-[#8e9299] font-mono">{(glbAsset.size / 1024).toFixed(1)} KB • Attached & Ready</p>
                        </div>
                      </div>
                      
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setGlbAsset(null);
                        }}
                        className="p-1 px-2 text-[10px] bg-red-950/40 hover:bg-red-950 text-red-400 rounded hover:text-red-300 font-mono transition"
                      >
                        REMOVE
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="w-10 h-10 rounded-full bg-[#1a1c23] group-hover:bg-[#1e2230] flex items-center justify-center text-[#8e9299] group-hover:text-[#478cbf] mx-auto transition-colors border border-[#2d3139]">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-medium text-[#e0e0e0]">
                          <span className="text-[#478cbf] font-semibold">Click to upload</span> or drag & drop GLB files
                        </p>
                        <p className="text-[9px] text-[#8e9299] font-mono">
                          Supports custom cities, maps, or terrain .glb/.gltf assets
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Mechanics Toggles list */}
            <div className="flex flex-col gap-2 mt-1">
              <label className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase flex items-center justify-between">
                <span>Included Systems</span>
                <span className="text-[11px] text-[#478cbf] font-mono lowercase">smart rules active</span>
              </label>
              
              <div className="flex flex-wrap gap-2 bg-[#0f1115] p-3 rounded-xl border border-[#333]">
                {[
                  "Shooting System",
                  "Inventory System",
                  "Crafting System",
                  "Enemy AI",
                  "HP & Damage System",
                  "Save & Load",
                  "Dynamic Audio"
                ].map(mech => {
                  const isChecked = mechanics.includes(mech);
                  return (
                    <button
                      key={mech}
                      onClick={() => toggleMechanic(mech)}
                      className={`px-2.5 py-1 text-[10px] rounded transition duration-150 cursor-pointer flex items-center gap-1.5 font-mono ${
                        isChecked 
                          ? "bg-[#1e232b] border border-[#478cbf]/30 text-[#478cbf] font-semibold" 
                          : "bg-[#0f1115] border border-[#333] text-[#8e9299] hover:bg-gray-800"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isChecked ? "bg-emerald-400" : "bg-gray-650"}`}></span>
                      <span>{mech.toUpperCase().replace(" SYSTEM", "").replace(" & ", "_")}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ADVANCED PARAMETERS (COLLAPSIBLE ACCORDION) */}
            <div className="border border-[#2d3139] bg-[#0c0e12] rounded-xl overflow-hidden transition-all duration-205">
              <button
                type="button"
                onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                className="w-full px-4 py-3.5 bg-[#11141a]/90 hover:bg-[#161a22] flex items-center justify-between text-left transition select-none cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Settings className="w-3.5 h-3.5 text-[#478cbf]" />
                  <span className="text-[10px] font-bold text-gray-200 uppercase tracking-widest font-mono">Advanced Settings</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] bg-[#478cbf]/15 text-[#478cbf] px-1.5 py-0.5 rounded font-mono uppercase font-semibold">modify presets</span>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isAdvancedOpen ? "rotate-180" : ""}`} />
                </div>
              </button>

              {isAdvancedOpen && (
                <div className="p-4 border-t border-[#2d3139] space-y-4 animate-fade-in bg-[#0f1115]/90 text-left">
                  {/* Physics Adjustments Section */}
                  <div className="space-y-3">
                    <h4 className="text-[9px] font-bold text-[#8e9299] tracking-wider uppercase border-b border-[#222]/60 pb-1.5 flex items-center gap-1">
                      <Cpu className="w-3 h-3 text-[#478cbf]" /> Player Character Physics
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Speed Slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[8.5px] font-mono text-[#8e9299]">
                          <span>BASE SPEED</span>
                          <span className="text-white font-medium">{physicsSpeed.toFixed(1)} m/s</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="20"
                          step="0.5"
                          value={physicsSpeed}
                          onChange={(e) => setPhysicsSpeed(parseFloat(e.target.value))}
                          className="w-full accent-[#478cbf] bg-[#1a1d23] h-1 rounded cursor-pointer"
                        />
                      </div>

                      {/* Jump Velocity Slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[8.5px] font-mono text-[#8e9299]">
                          <span>JUMP FORCE</span>
                          <span className="text-white font-medium">{physicsJump > 0 ? `${physicsJump.toFixed(1)} m/s` : "GROUNDED"}</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="15"
                          step="0.5"
                          value={physicsJump}
                          onChange={(e) => setPhysicsJump(parseFloat(e.target.value))}
                          className="w-full accent-[#478cbf] bg-[#1a1d23] h-1 rounded cursor-pointer"
                        />
                      </div>

                      {/* Gravity Multiplier Slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[8.5px] font-mono text-[#8e9299]">
                          <span>GRAVITY</span>
                          <span className="text-white font-medium">{physicsGravity.toFixed(1)} m/s²</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="30"
                          step="0.2"
                          value={physicsGravity}
                          onChange={(e) => setPhysicsGravity(parseFloat(e.target.value))}
                          className="w-full accent-[#478cbf] bg-[#1a1d23] h-1 rounded cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Environment Cosmetics */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#222]/30 pt-3">
                    {/* Viewport Resolution option */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-[#8e9299] tracking-wider uppercase block">Viewport Res</label>
                      <select
                        value={viewportRes}
                        onChange={(e) => setViewportRes(e.target.value)}
                        className="w-full bg-[#0a0c10] border border-[#2d3139] text-[#e0e0e0] rounded-lg px-2 py-1.5 text-[10px] focus:outline-none focus:border-[#478cbf] cursor-pointer"
                      >
                        <option>1152x648 (Default 16:9)</option>
                        <option>1920x1080 (HD 1080p)</option>
                        <option>1280x720 (Standard HD)</option>
                        <option>800x600 (Retro 4:3)</option>
                        <option>640x480 (VGA Classic)</option>
                      </select>
                    </div>

                    {/* Color tone presets */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-[#8e9299] tracking-wider uppercase block">Material Palette</label>
                      <select
                        value={colorTone}
                        onChange={(e) => setColorTone(e.target.value)}
                        className="w-full bg-[#0a0c10] border border-[#2d3139] text-[#e0e0e0] rounded-lg px-2 py-1.5 text-[10px] focus:outline-none focus:border-[#478cbf] cursor-pointer"
                      >
                        <option>Default Pastel</option>
                        <option>High Contrast Bright</option>
                        <option>Twilight Horror Dark</option>
                        <option>Neon Vaporwave</option>
                        <option>Monochrome Matrix</option>
                      </select>
                    </div>

                    {/* Sound Pack Preset selection */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-[#8e9299] tracking-wider uppercase block">Sound Preset</label>
                      <select
                        value={soundPack}
                        onChange={(e) => setSoundPack(e.target.value)}
                        className="w-full bg-[#0a0c10] border border-[#2d3139] text-[#e0e0e0] rounded-lg px-2 py-1.5 text-[10px] focus:outline-none focus:border-[#478cbf] cursor-pointer"
                      >
                        <option>Standard Synth</option>
                        <option>Retro 8-Bit Beeps</option>
                        <option>Sci-Fi Laser Beats</option>
                        <option>Horror Ambient Tone</option>
                        <option>None (Silent)</option>
                      </select>
                    </div>
                  </div>

                  {/* Input Bindings Settings */}
                  <div className="space-y-2 border-t border-[#222]/30 pt-3">
                    <h4 className="text-[9px] font-bold text-[#8e9299] tracking-wider uppercase flex items-center gap-1">
                      <Gamepad2 className="w-3 h-3 text-[#478cbf]" /> Custom WASD Key Bindings
                    </h4>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                      <div className="space-y-1">
                        <label className="text-[7.5px] text-[#8e9299] uppercase tracking-wider block font-semibold text-center">FORWARD</label>
                        <input
                          type="text"
                          maxLength={12}
                          value={keyForward}
                          onChange={(e) => setKeyForward(e.target.value.toUpperCase())}
                          className="w-full bg-[#0a0c10] border border-[#2d3139] text-white rounded text-center py-1 text-xs font-mono uppercase focus:border-[#478cbf] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[7.5px] text-[#8e9299] uppercase tracking-wider block font-semibold text-center">BACKWARD</label>
                        <input
                          type="text"
                          maxLength={12}
                          value={keyBackward}
                          onChange={(e) => setKeyBackward(e.target.value.toUpperCase())}
                          className="w-full bg-[#0a0c10] border border-[#2d3139] text-white rounded text-center py-1 text-xs font-mono uppercase focus:border-[#478cbf] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[7.5px] text-[#8e9299] uppercase tracking-wider block font-semibold text-center">LEFT</label>
                        <input
                          type="text"
                          maxLength={12}
                          value={keyLeft}
                          onChange={(e) => setKeyLeft(e.target.value.toUpperCase())}
                          className="w-full bg-[#0a0c10] border border-[#2d3139] text-white rounded text-center py-1 text-xs font-mono uppercase focus:border-[#478cbf] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[7.5px] text-[#8e9299] uppercase tracking-wider block font-semibold text-center">RIGHT</label>
                        <input
                          type="text"
                          maxLength={12}
                          value={keyRight}
                          onChange={(e) => setKeyRight(e.target.value.toUpperCase())}
                          className="w-full bg-[#0a0c10] border border-[#2d3139] text-white rounded text-center py-1 text-xs font-mono uppercase focus:border-[#478cbf] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[7.5px] text-[#8e9299] uppercase tracking-wider block font-semibold text-center">JUMP</label>
                        <input
                          type="text"
                          maxLength={12}
                          value={keyJump}
                          onChange={(e) => setKeyJump(e.target.value)}
                          className="w-full bg-[#0a0c10] border border-[#2d3139] text-white rounded text-center py-1 text-xs font-mono uppercase focus:border-[#478cbf] focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[7.5px] text-[#8e9299] uppercase tracking-wider block font-semibold text-center">INTERACT</label>
                        <input
                          type="text"
                          maxLength={12}
                          value={keyInteract}
                          onChange={(e) => setKeyInteract(e.target.value.toUpperCase())}
                          className="w-full bg-[#0a0c10] border border-[#2d3139] text-white rounded text-center py-1 text-xs font-mono uppercase focus:border-[#478cbf] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* GENERATE PRIMARY ACTION */}
            <div className="mt-2 text-left">
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt}
                className={`w-full py-4 bg-[#478cbf] hover:bg-[#59a2d8] text-white font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(71,140,191,0.2)] flex items-center justify-center gap-2 cursor-pointer ${
                  isGenerating || !prompt ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                <span>{isGenerating ? "COMPILING SYSTEM DESIGN..." : "GENERATE PROJECT"}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </button>
              <p className="text-center text-[10px] text-gray-500 mt-2.5 tracking-wide">Estimated build time: 15-20 seconds</p>

              {/* Interactive Godot 3D Player Guide block link */}
              <div 
                onClick={() => setIsTutorialOpen(true)}
                className="mt-4 p-3.5 bg-[#478cbf]/5 hover:bg-[#478cbf]/10 border border-[#478cbf]/20 hover:border-[#478cbf]/50 rounded-xl flex gap-3 items-start cursor-pointer group transition duration-155"
              >
                <BookOpen className="w-4 h-4 text-[#478cbf] shrink-0 mt-0.5 animate-bounce" />
                <div className="text-left flex-1">
                  <span className="text-[10px] font-sans font-bold text-white block uppercase tracking-wider">3D Player Handbook</span>
                  <span className="text-[9.5px] text-[#8e9299] group-hover:text-gray-300 transition-colors font-mono leading-normal block mt-1">
                    Confused on how to import, script or handle 3D player bodies? Read our step-by-step handbook!
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-500 shrink-0 self-center group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </div>
        </section>

        {/* WORKSPACE PREVIEW DISPLAY (RIGHT 8 COLS) */}
        <section className="lg:col-span-8 flex flex-col" id="output_section">
          
          {/* STATE A: GENERATION IN PROGRESS */}
          {isGenerating && (
            <div className="flex-1 bg-[#14171c] border border-[#222] rounded-xl p-6 flex flex-col justify-between shadow-xl min-h-[550px]" id="generating_console">
              
              {/* Steps and logs layout */}
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between border-b border-[#222] pb-4">
                  <div className="flex items-center gap-3">
                    <Terminal className="w-5 h-5 text-[#478cbf]" />
                    <h3 className="font-mono text-sm font-semibold tracking-wider text-white uppercase">GodotAI File Compiler Process</h3>
                  </div>
                  <span className="text-xs font-mono text-sky-400 animate-pulse">[ COMPILING BUILD ]</span>
                </div>

                {/* Staggered progress steps */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-3">
                    {GENERATION_STEPS.map((step, idx) => {
                      const idActive = idx === currentStepIndex;
                      const isCompleted = idx < currentStepIndex;
                      return (
                        <div
                          key={step.id}
                          className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                            idActive 
                              ? "bg-[#0f1115] border-l-4 border-[#478cbf] text-white translate-x-1" 
                              : isCompleted 
                              ? "text-gray-400 bg-[#0f1115]/30" 
                              : "text-gray-650"
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono leading-none ${
                            idActive 
                              ? "bg-[#478cbf] text-white font-bold animate-spin" 
                              : isCompleted 
                              ? "bg-[#478cbf]/20 text-[#478cbf] font-bold" 
                              : "bg-gray-800 text-gray-500"
                          }`}>
                            {isCompleted ? "✔" : idx + 1}
                          </div>
                          <span className="text-xs font-medium">{step.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right side live output console */}
                  <div className="bg-[#0a0c10] border border-[#222] rounded-xl p-5 font-mono text-[11px] leading-relaxed flex flex-col gap-1.5 h-64 overflow-y-auto select-all scrollbar-thin">
                    <div className="text-[#478cbf] mb-1 border-b border-[#222] pb-1.5 text-[10px] font-semibold tracking-wider uppercase">Live Backend Compiler Output</div>
                    {consoleLogs.map((log, i) => (
                      <div key={i} className="text-[#8e9299] break-all leading-normal">
                        {log}
                      </div>
                    ))}
                    <div className="text-sky-400 animate-pulse mt-1">&gt; Compiling next node blocks...</div>
                  </div>
                </div>
              </div>

              {/* Progress Bar status at the bottom */}
              <div className="border-t border-[#222] pt-6 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-400">Current Step: <strong className="text-[#478cbf]">{GENERATION_STEPS[currentStepIndex].label}</strong></span>
                  <span className="text-emerald-400">{(Math.min(((currentStepIndex + 1) / GENERATION_STEPS.length) * 100, 100)).toFixed(0)}% Completed</span>
                </div>
                <div className="w-full bg-[#0f1115] rounded-full h-2 overflow-hidden border border-[#333]">
                  <div 
                    className="bg-[#478cbf] h-full transition-all duration-700" 
                    style={{ width: `${((currentStepIndex + 1) / GENERATION_STEPS.length) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STATE B: STATIC INITIAL PLACEHOLDER (NO PROJECT YET) */}
          {!isGenerating && !result && (
            <div className="flex-1 bg-[#14171c] border border-[#222] rounded-xl p-8 flex flex-col items-center justify-center text-center gap-6 shadow-lg min-h-[550px]" id="empty_workspace">
              <div className="bg-[#0f1115] border border-[#333] w-20 h-20 rounded-full flex items-center justify-center text-[#478cbf] shadow-inner shadow-[0_0_20px_rgba(71,140,191,0.15)]">
                <Gamepad2 className="w-10 h-10 animate-beat text-[#478cbf]" />
              </div>
              <div className="max-w-md flex flex-col gap-2">
                <h3 className="text-lg font-bold text-white">No compiled project loaded</h3>
                <p className="text-xs text-[#8e9299] leading-relaxed">
                  Enter a detailed game idea description on the left hand panel (or choose an optimized preset template) and press <strong className="text-[#478cbf] font-semibold font-mono">"GENERATE PROJECT"</strong> to synthesize ready-to-use GDScript logic and configurations.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl text-left border-t border-[#222] pt-6 mt-2">
                <div className="p-4 bg-[#0f1115] rounded-xl border border-[#333] flex gap-3">
                  <div className="bg-[#478cbf]/10 p-2 rounded-lg text-[#478cbf] shrink-0 h-9 w-9 flex items-center justify-center">
                    <Check className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-gray-200">Godot 4.3 Native Setup</h4>
                    <p className="text-[11px] text-[#8e9299] mt-0.5 leading-relaxed">Generates real GDScripts and SCENEs compiled natively for Godot 4, removing old KinematicBody legacy blocks.</p>
                  </div>
                </div>
                <div className="p-4 bg-[#0f1115] rounded-xl border border-[#333] flex gap-3">
                  <div className="bg-[#478cbf]/10 p-2 rounded-lg text-[#478cbf] shrink-0 h-9 w-9 flex items-center justify-center">
                    <Download className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-gray-200">Exportable ZIP package</h4>
                    <p className="text-[11px] text-[#8e9299] mt-0.5 leading-relaxed">Output zip includes the project.godot and nested folders. Ready to be extracted and loaded into Godot Editor instantly!</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STATE C: ERROR BOUNDARY */}
          {generateError && !isGenerating && (
            <div className="flex-1 bg-red-950/20 border border-red-500/30 rounded-xl p-8 flex flex-col items-center justify-center text-center gap-4 shadow-lg min-h-[550px]" id="error_boundary">
              <div className="bg-red-500/10 text-red-400 p-3 rounded-full border border-red-500/20">
                <AlertTriangle className="w-10 h-10" />
              </div>
              <div className="max-w-xl">
                <h3 className="text-md font-bold text-red-200 uppercase tracking-widest font-mono">Compilation Fault Detected</h3>
                
                {generateError.includes("QUOTA_LIMIT_EXCEEDED") ? (
                  <div className="mt-4 p-4 bg-orange-950/20 border border-orange-500/30 rounded-xl text-left space-y-3">
                    <span className="text-xs font-bold text-orange-200 uppercase tracking-wider block">⚠️ Free Quota Limit Exceeded (429)</span>
                    <p className="text-[11px] text-orange-300 leading-relaxed font-sans">
                      The default free-tier API quota for GodotAI Builder is currently exhausted due to extremely high developer traffic. To secure immediate, uninterrupted private server compiles, you can use your own custom API key from Google AI Studio.
                    </p>
                    <div className="bg-black/50 p-3 rounded border border-orange-900/40 text-[10.5px] font-mono text-gray-300 space-y-2 leading-relaxed">
                      <p className="font-sans text-gray-400 font-semibold border-b border-orange-900/30 pb-1">🔧 How to unlock unlimited instant generations:</p>
                      <p>1. Go to <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-[#478cbf] hover:underline font-bold">Google AI Studio</a> and create a free Gemini API key.</p>
                      <p>2. Open this Applet's <strong>Settings &gt; Secrets</strong> panel (located in the workspace top-right or sidebar menu).</p>
                      <p>3. Set the key name to <code className="bg-[#1e2330] px-1.5 py-0.5 rounded text-white border border-[#333]">GEMINI_API_KEY</code> and paste your private API key.</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-red-300 mt-2 leading-relaxed">
                    {generateError}
                  </p>
                )}

                <div className="bg-black/40 p-3.5 rounded border border-red-900/40 text-[11px] text-gray-300 font-mono text-left mt-4 select-all leading-normal space-y-1.5">
                  <p>💡 <strong>Troubleshooting Guide:</strong></p>
                  <p>1. <strong>Quota Exceeded (429 / RESOURCE_EXHAUSTED):</strong> The free daily API tier has a metric limit on requests. Retrying in 30 seconds can often resolve temporary rate throttles.</p>
                  <p>2. <strong>Unlimited Access:</strong> You can supply your own custom Gemini API Key inside the <strong>Settings &gt; Secrets</strong> panel to get direct, highly responsive, uninterrupted project compiles!</p>
                </div>
              </div>
              <button
                onClick={handleGenerate}
                className="mt-6 px-5 py-2 bg-red-650 hover:bg-red-600 text-white rounded text-xs transition duration-150 font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Terminal className="w-4 h-4" />
                Retry Project Generation
              </button>
            </div>
          )}

          {/* STATE D: COMPLETED GAME WORKSPACE VIEW */}
          {result && !isGenerating && !generateError && (
            <div className="flex-1 bg-[#14171c] border border-[#222] rounded-xl shadow-2xl flex flex-col overflow-hidden min-h-[600px] animate-fade-in" id="active_workspace">
              
              {/* Fallback procedural alert warning notice if API quota freeze happened */}
              {result.fallbackMode && (
                <div className="bg-amber-950/30 border-b border-amber-500/20 px-6 py-3.5 flex items-start gap-3.5 text-left select-text">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
                  <div className="flex-1 space-y-1">
                    <div className="text-[10px] font-sans font-bold text-amber-200 uppercase tracking-widest flex items-center gap-2">
                      <span>offline safe compiler activated</span>
                      <span className="bg-amber-400/10 text-amber-400 border border-amber-400/20 text-[8px] px-1.5 py-0.5 rounded uppercase font-mono tracking-normal">successful build</span>
                    </div>
                    <p className="text-[9.5px] text-amber-300 font-mono leading-relaxed">
                      AutoGodot synthesized and compiled a complete, customized, 100% functional Godot 4.3 prototype locally on our servers because the model rate-limit was capped. To unlock fully custom generative AI mechanics, paste your own key inside the panel! (Key Name: <code className="bg-black/40 px-1 py-0.5 rounded border border-amber-900/40 text-white font-bold select-all">GEMINI_API_KEY</code>)
                    </p>
                  </div>
                </div>
              )}

              {/* Upper Game Showcase Header Banner */}
              <div className="bg-gradient-to-r from-[#0a0c10] to-[#14171c] p-6 border-b border-[#222] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[#478cbf] font-mono uppercase bg-[#1a1d23] border border-[#333] px-2.5 py-0.5 rounded font-semibold tracking-wider">
                      {result.fallbackMode ? "Procedural Prototype Created" : "AI Prototype Created"}
                    </span>
                    <h2 className="text-md font-bold text-white">{result.title}</h2>
                  </div>
                  <p className="text-xs text-[#8e9299] mt-1.5 leading-relaxed max-w-2xl">{result.description}</p>
                </div>
                <button
                  onClick={downloadZip}
                  className="bg-[#478cbf] hover:bg-[#59a2d8] text-white px-5 py-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition shadow-[0_0_15px_rgba(71,140,191,0.25)] max-w-xs shrink-0 self-start md:self-center"
                >
                  <Download className="w-4 h-4" />
                  DOWNLOAD ZIP
                </button>
              </div>

              {/* TAB TOGGLES */}
              <div className="bg-[#0f1115] px-4 py-2 border-b border-[#222] flex justify-between items-center select-none">
                <div className="flex gap-2 text-xs">
                  <button
                    onClick={() => setViewTab("code")}
                    className={`px-3 py-1.5 rounded font-medium transition cursor-pointer flex items-center gap-1.5 ${
                      viewTab === "code" ? "bg-[#1a1d23] border border-[#333] text-white" : "text-gray-400 hover:text-gray-200"
                    }`}
                  >
                    <FileCode className="w-3.5 h-3.5 text-[#478cbf]" />
                    Source Code Inspector
                  </button>
                  <button
                    onClick={() => setViewTab("scene")}
                    className={`px-3 py-1.5 rounded font-medium transition cursor-pointer flex items-center gap-1.5 ${
                      viewTab === "scene" ? "bg-[#1a1d23] border border-[#333] text-white" : "text-gray-400 hover:text-gray-200"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-[#478cbf]" />
                    Visual Scene Tree Explorer
                  </button>
                  <button
                    onClick={() => setViewTab("readme")}
                    className={`px-3 py-1.5 rounded font-medium transition cursor-pointer flex items-center gap-1.5 ${
                      viewTab === "readme" ? "bg-[#1a1d23] border border-[#333] text-white" : "text-gray-400 hover:text-gray-200"
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#478cbf]" />
                    README Guide
                  </button>
                  <button
                    onClick={() => setViewTab("tutorial" as any)}
                    className={`px-3 py-1.5 rounded font-medium transition cursor-pointer flex items-center gap-1.5 ${
                      (viewTab as string) === "tutorial" ? "bg-[#1a1d23] border border-[#333] text-white" : "text-gray-400 hover:text-gray-200"
                    }`}
                  >
                    <Cpu className="w-3.5 h-3.5 text-[#478cbf]" />
                    3D Player Handbook
                  </button>
                </div>
                <span className="text-[11px] font-mono text-[#8e9299] hidden sm:inline">Selected: {selectedFilePath}</span>
              </div>

              {/* CONTAINER: FILE EXPLORER + EDITOR TAB PREVIEWS */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-[450px]">
                
                {/* 1. FILE TREE SIDEBAR (LEFT 4 COLS OF THE SPLIT) */}
                <div className="md:col-span-4 bg-[#14171c] border-r border-[#222] p-4 flex flex-col gap-3">
                  <h3 className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase mb-1">File Explorer</h3>

                  <div className="flex flex-col gap-1 text-xs">
                    
                    {/* Root level files */}
                    {rootFiles.map(file => (
                      <button
                        key={file.path}
                        onClick={() => {
                          setSelectedFilePath(file.path);
                          if (file.path.endsWith(".md")) {
                            setViewTab("readme");
                          } else {
                            setViewTab("code");
                          }
                        }}
                        className={`w-full text-left py-2 px-2.5 rounded-lg flex items-center justify-between gap-2 cursor-pointer transition ${
                          selectedFilePath === file.path 
                            ? "bg-[#1a1d23] border border-[#333] text-white font-semibold" 
                            : "text-[#8e9299] hover:bg-[#0f1115] hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 font-mono truncate">
                          {file.path.endsWith(".godot") ? <FileJson className="w-3.5 h-3.5 text-[#478cbf] shrink-0" /> : <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />}
                          {file.path}
                        </span>
                        <span className="text-[9px] bg-[#1e232b] border border-[#478cbf]/30 text-[#478cbf] px-1 py-0.2 rounded font-mono shrink-0">CONFIG</span>
                      </button>
                    ))}

                    {/* Expandable scenes Folder */}
                    <div className="mt-1.5 flex flex-col">
                      <button
                        onClick={() => setExpandedFolders(prev => ({ ...prev, scenes: !prev.scenes }))}
                        className="w-full text-left py-1.5 px-2 text-[#478cbf] hover:text-white transition font-mono font-medium flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5">
                          {expandedFolders.scenes ? <FolderOpen className="w-4 h-4 text-[#e5c07b]" /> : <Folder className="w-4 h-4 text-[#e5c07b]" />}
                          res://scenes/
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">({sceneFiles.length})</span>
                      </button>

                      {expandedFolders.scenes && (
                        <div className="pl-4 border-l border-[#222] ml-3.5 flex flex-col gap-0.5 mt-0.5">
                          {sceneFiles.map(file => (
                            <button
                              key={file.path}
                              onClick={() => {
                                setSelectedFilePath(file.path);
                                setViewTab("code");
                              }}
                              className={`w-full text-left py-2 px-2.5 rounded-lg cursor-pointer transition ${
                                selectedFilePath === file.path 
                                  ? "bg-[#1a1d23] border border-[#333] text-white font-semibold" 
                                  : "text-[#8e9299] hover:bg-[#0f1115] hover:text-[#e0e0e0]"
                              }`}
                            >
                              <span className="font-mono text-[11px] truncate block">
                                🎬 {file.path.replace("scenes/", "")}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Expandable scripts Folder */}
                    <div className="mt-1.5 flex flex-col">
                      <button
                        onClick={() => setExpandedFolders(prev => ({ ...prev, scripts: !prev.scripts }))}
                        className="w-full text-left py-1.5 px-2 text-[#478cbf] hover:text-white transition font-mono font-medium flex items-center justify-between cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5">
                          {expandedFolders.scripts ? <FolderOpen className="w-4 h-4 text-[#61afef]" /> : <Folder className="w-4 h-4 text-[#61afef]" />}
                          res://scripts/
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">({scriptFiles.length})</span>
                      </button>

                      {expandedFolders.scripts && (
                        <div className="pl-4 border-l border-[#222] ml-3.5 flex flex-col gap-0.5 mt-0.5">
                          {scriptFiles.map(file => (
                            <button
                              key={file.path}
                              onClick={() => {
                                setSelectedFilePath(file.path);
                                setViewTab("code");
                              }}
                              className={`w-full text-left py-2 px-2.5 rounded-lg cursor-pointer transition ${
                                selectedFilePath === file.path 
                                  ? "bg-[#1a1d23] border border-[#333] text-white font-semibold" 
                                  : "text-[#8e9299] hover:bg-[#0f1115] hover:text-[#e0e0e0]"
                              }`}
                            >
                              <span className="font-mono text-[11px] truncate block">
                                📜 {file.path.replace("scripts/", "")}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Selected File Metadata Card */}
                  {selectedFile && (
                    <div className="mt-auto bg-[#0f1115]/80 p-3.5 rounded-xl border border-[#333]">
                      <div className="text-[10px] text-[#478cbf] font-mono uppercase tracking-wider font-bold mb-1">Architecture role</div>
                      <p className="text-[11px] text-[#8e9299] leading-normal font-sans">
                        {selectedFile.explanation}
                      </p>
                    </div>
                  )}
                </div>

                {/* 2. EDITOR/EXPLORER VIEWPORT CONTAINER (RIGHT 8 COLS OF THE SPLIT) */}
                <div className="md:col-span-8 bg-[#0a0c10]/40 flex flex-col">
                  
                  {/* TAB RENDER: CODE INSPECTOR */}
                  {viewTab === "code" && selectedFile && (
                    <div className="flex-1 flex flex-col h-full max-h-[500px]" id="tab_code_viewer">
                      <div className="bg-[#0f1115] px-4 py-2 border-b border-[#222] text-[10px] font-mono text-[#8e9299] flex items-center justify-between">
                        <span>Script Generator (AI)</span>
                        <span className="text-[10px] text-green-500 font-mono">GEN_SUCCESS</span>
                      </div>
                      
                      <div className="flex-1 overflow-auto p-5 bg-[#0a0c10] text-[#8e9299]">
                        <pre className="font-mono text-[11px] leading-relaxed whitespace-pre font-medium select-all">
                          <code 
                            dangerouslySetInnerHTML={{
                              __html: selectedFilePath.endsWith(".gd")
                                ? highlightGDScript(selectedFile.content)
                                : selectedFilePath.endsWith(".tscn")
                                ? highlightTscn(selectedFile.content)
                                : selectedFile.content
                            }} 
                          />
                        </pre>
                      </div>
                    </div>
                  )}

                  {/* TAB RENDER: VISUAL SCENE TREE EXPLORER */}
                  {viewTab === "scene" && (
                    <div className="flex-1 p-5 flex flex-col gap-4 max-h-[500px] overflow-auto" id="tab_scene_viewer">
                      
                      {/* Interactive Simulated 3D Viewport from template */}
                      <div className="h-44 bg-[#1a1d23] relative rounded-xl border border-[#333] flex items-center justify-center overflow-hidden shrink-0">
                        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(#333 1px, transparent 1px)", backgroundSize: "24px 24px" }}></div>
                        <div className="relative z-10 flex flex-col items-center">
                          <div className="w-16 h-16 border-2 border-[#478cbf] opacity-50 rotate-12 relative animate-spin-slow">
                            <div className="absolute inset-0 border border-dashed border-white/20"></div>
                          </div>
                          <div className="mt-3 text-[9px] font-mono text-[#8e9299] bg-[#0f1115]/90 px-2 py-0.5 rounded">
                            LOCAL_PREVIEW: {result.sceneTree?.[selectedSceneIndex]?.sceneName || "GameWorld.tscn"}
                          </div>
                        </div>
                        <div className="absolute top-3 right-3 flex gap-1.5 font-mono text-[9px]">
                          <div className="px-1.5 py-0.5 rounded bg-[#222] border border-[#333] text-gray-400">XYZ</div>
                          <div className="px-1.5 py-0.5 rounded bg-[#222] border border-[#333] text-[#478cbf]">CAM</div>
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#222] pb-3 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-[#8e9299] tracking-widest uppercase">Scene Hierarchy Inspector</label>
                          <p className="text-[11px] text-[#8e9299] mt-0.5">Physical arrangement logic of instantiated nodes in Godot Engine</p>
                        </div>
                        {result.sceneTree && result.sceneTree.length > 0 && (
                          <select
                            value={selectedSceneIndex}
                            onChange={(e) => setSelectedSceneIndex(Number(e.target.value))}
                            className="bg-[#0f1115] border border-[#333] rounded-lg text-xs p-1.5 text-[#e0e0e0] focus:outline-none focus:border-[#478cbf] cursor-pointer"
                          >
                            {result.sceneTree.map((scene, idx) => (
                              <option key={idx} value={idx}>
                                {scene.sceneName}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      {result.sceneTree && result.sceneTree[selectedSceneIndex] ? (
                        <div className="flex flex-col gap-4">
                          <div className="bg-[#14171c] rounded-xl p-4 border border-[#222] flex flex-col gap-3">
                            <span className="text-[10px] font-mono text-[#478cbf] font-bold uppercase tracking-wider block">
                              Root Scene: {result.sceneTree[selectedSceneIndex].sceneName}
                            </span>
                            
                            <div className="flex flex-col gap-1.5 font-mono">
                              {result.sceneTree[selectedSceneIndex].nodes.map((node, nIdx) => {
                                const hasParent = !!node.parent;
                                return (
                                  <div
                                    key={nIdx}
                                    style={{ paddingLeft: hasParent ? "2rem" : "0.5rem" }}
                                    className="flex items-start gap-2.5 p-2 rounded-lg bg-[#0f1115] border border-[#333] hover:border-[#478cbf]/30 transition-all text-xs"
                                  >
                                    <span className="text-gray-600 shrink-0 pt-0.5">
                                      {hasParent ? "└─" : "⊞"}
                                    </span>
                                    <div className="flex-1 flex flex-col gap-1">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-white text-xs font-semibold">{node.name}</span>
                                        <span className="text-[9px] bg-[#1e232b] border border-[#478cbf]/30 text-[#478cbf] px-1.5 rounded font-mono">
                                          {node.type}
                                        </span>
                                      </div>
                                      <span className="text-[11px] text-[#8e9299] font-sans leading-tight">
                                        {node.description}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-10 text-xs text-[#8e9299]">
                          No scene tree visualization configured for this file type.
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB RENDER: README & GUIDE DOCUMENTATION */}
                  {(viewTab === "readme" || !selectedFile) && (
                    <div className="flex-1 p-5 overflow-auto max-h-[500px]" id="tab_readme_viewer">
                      <div className="bg-[#14171c] rounded-xl p-5 border border-[#222] flex flex-col gap-4">
                        <div className="flex items-center gap-2 border-b border-[#222] pb-3">
                          <BookOpen className="w-5 h-5 text-[#478cbf]" />
                          <h3 className="text-sm font-bold text-white uppercase tracking-wider">How to import and run your project</h3>
                        </div>

                        <div className="text-xs text-[#e0e0e0] leading-relaxed flex flex-col gap-4">
                          <div>
                            <strong className="text-[#478cbf] font-semibold block mb-1 uppercase tracking-wide text-[11px]">Step 1: Download & Extract</strong>
                            <p className="text-[#8e9299]">Press the <strong className="text-white">"DOWNLOAD ZIP"</strong> button in the banner to export the project. Extract the compiled .zip content somewhere on your local solid storage.</p>
                          </div>
                          
                          <div>
                            <strong className="text-[#478cbf] font-semibold block mb-1 uppercase tracking-wide text-[11px]">Step 2: Load into Godot Engine</strong>
                            <p className="text-[#8e9299]">Open Godot Project Manager (v4.3 or higher recommended), select <strong className="text-white">"Import"</strong>, browse to the directory containing the extracted <strong className="text-white">project.godot</strong> file, and select "Import &amp; Edit".</p>
                          </div>

                          <div>
                            <strong className="text-[#478cbf] font-semibold block mb-1 uppercase tracking-wide text-[11px]">Step 3: Play Sandbox Level</strong>
                            <p className="text-[#8e9299]">Press <kbd className="bg-[#0f1115] px-1.5 py-0.5 rounded text-white border border-[#333]">F5</kbd> or click the play button in the top right of the Godot Engine interface. The compiled game will start playing immediately using the registered action mappings!</p>
                          </div>

                          <div className="bg-[#1e232b] p-3.5 rounded-lg border border-[#478cbf]/20 text-[11px] text-[#8e9299] leading-normal flex items-start gap-1.5">
                            <Info className="w-4 h-4 text-[#478cbf] shrink-0 mt-0.5 animate-bounce" />
                            <span>
                              <strong>Smart Dependency integration:</strong> Your selected player controller handles shooting inputs, HP depletion loops, sound mappings trigger, and score increments out of the box dynamically.
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB RENDER: INLINE 12-STEP HANDBOOK */}
                  {((viewTab as string) === "tutorial") && (
                    <div className="flex-1 p-5 overflow-auto max-h-[500px]" id="tab_interactive_tutorial">
                      <GodotTutorial onClose={() => setViewTab("readme")} />
                    </div>
                  )}

                </div>
              </div>
            </div>
          )}

        </section>

      </div>

      {/* FOOTER METADATA (MATCHED THEME) */}
      <footer className="h-12 border-t border-[#222] bg-[#0f1115] flex items-center justify-between px-6 shrink-0 select-none font-mono text-[10px] text-[#444] tracking-wide" id="app_footer">
        <div className="flex gap-4">
          <span>BUILD_ID: #ZOMBIE_SURVIVAL_A812</span>
          <span>GDSCRIPT_ENGINE: v4.3-stable</span>
        </div>
        <div className="flex gap-4">
          <span className="uppercase">Assets matched: 14/14 (Kenney/Quaternius)</span>
          <span className="text-white">System: <span className="text-green-500 font-bold">READY TO EXPORT</span></span>
        </div>
      </footer>

      {/* OVERLAY MODAL FOR THE HANDBOOK DRAWER */}
      {isTutorialOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 transition-all duration-200">
          <div className="w-full max-w-5xl shadow-2xl relative animate-fade-in">
            <GodotTutorial onClose={() => setIsTutorialOpen(false)} />
          </div>
        </div>
      )}

    </div>
  );
}
