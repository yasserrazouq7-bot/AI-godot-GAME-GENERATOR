export interface GodotFile {
  path: string;
  content: string;
  explanation: string;
}

export interface SceneNode {
  name: string;
  type: string;
  parent?: string;
  description: string;
}

export interface ScenePreview {
  sceneName: string;
  nodes: SceneNode[];
}

export interface PresetTemplate {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
  gameType: string;
  style: string;
  camera: string;
  mechanics: string[];
  mode: string;
  worldTheme?: string;
}

export interface GenerationResult {
  success: boolean;
  title: string;
  description: string;
  files: GodotFile[];
  sceneTree: ScenePreview[];
  zipBase64: string;
  fallbackMode?: boolean;
  fallbackReason?: string;
}
