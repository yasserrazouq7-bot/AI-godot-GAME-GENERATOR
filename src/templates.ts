import { PresetTemplate } from "./types";

export const PRESET_TEMPLATES: PresetTemplate[] = [
  {
    id: "zombie_survival",
    title: "Zombie Survival 3D",
    subtitle: "Low-poly 3D shooter with crafting",
    prompt: "A 3D low-poly zombie survival game where players scavenge wood and iron to craft defenses, build barricades, shoot coming hordes, and maintain health parameters.",
    gameType: "Survival (Crafting)",
    style: "Low Poly 3D",
    camera: "3D First Person",
    mechanics: ["Shooting System", "Inventory System", "Crafting System", "Enemy AI", "HP & Damage System"],
    mode: "Single Player",
    worldTheme: "Dense forest filled with tall green pine trees, ancient wooden logs, and scattered campfire clearings"
  },
  {
    id: "sci_fi_platformer",
    title: "Cosmic Platformer 2D",
    subtitle: "Neon-drenched retro side-scroller",
    prompt: "A 2D sci-fi speedrun platformer set in a neon city. The player can shoot laser pulses, climb glowing walls, dash past autonomous robot drones, and save checkpoints.",
    gameType: "Side-Scroller (2D Platformer)",
    style: "Sci-Fi / Neon",
    camera: "2D Side-view",
    mechanics: ["Shooting System", "Enemy AI", "HP & Damage System", "Dynamic Audio"],
    mode: "Single Player",
    worldTheme: "Neon-lit cyber city alleyways with metallic pillars, concrete blocks, and glowing signage columns"
  },
  {
    id: "desert_racer",
    title: "Dust Drift Racer 3D",
    subtitle: "Top-down retro arcade racing",
    prompt: "An arcade top-down sand dune racer with high speed drifts, physics obstacle impacts, scoring mechanics, checkpoints, and automated opponent racers AI.",
    gameType: "Top-Down (Arcade)",
    style: "Retro / Low-Fi",
    camera: "3D Top-down Orthographic",
    mechanics: ["Enemy AI", "HP & Damage System", "Save & Load", "Dynamic Audio"],
    mode: "Local Multi-player",
    worldTheme: "Arid desert wasteland with orange sand dunes, ancient stone pillars, and segmented cacti columns"
  },
  {
    id: "rpg_crawler",
    title: "Dungeon Crawler RPG",
    subtitle: "Isometric fantasy hack-and-slash",
    prompt: "An isometric roguelike dungeon crawler where a wizard navigates procedurally mapped chambers, collects potions, fires spells at animated skeleton patrol squads, and solves ancient relics puzzles.",
    gameType: "RPG (Adventure)",
    style: "Dark Horror / Gothic",
    camera: "3D Third Person",
    mechanics: ["Shooting System", "Inventory System", "Enemy AI", "HP & Damage System", "Dynamic Audio"],
    mode: "Single Player",
    worldTheme: "Eerie stone-brick subterranean dungeons, cylindrical support pillars, and secret chamber walls"
  }
];
