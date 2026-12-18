# MealMate Figma Prototype

This directory contains the UI prototype deliverable for MealMate:

- `MealMatePrototype.fig` — Ready-to-open Figma design and interactive click-through prototype covering Login, Registration, Home Feed, Explore/Search, Recipe Detail, Saved Recipe, Create Recipe, Author & User Profiles (Follow/Unfollow), Weekly Meal Planner, Add Meal Dialog, and Categorized Shopping List.
- `manifest.json` & `code.js` — Figma development plugin source used to generate all interactive prototype frames and navigation flows programmatically.

## How to Open in Figma

1. Open [Figma](https://www.figma.com) (Desktop app or browser).
2. Click **Import** (or **File -> New -> Import**), then choose `MealMatePrototype.fig`.
3. Open the imported file and click the **Present (Play)** button in the top-right corner to walk through the interactive user flows.

## Regenerating via the Figma Plugin (Optional)

1. In Figma Desktop, open an empty page in a design file.
2. Go to **Plugins -> Development -> Import plugin from manifest...** and select `prototype/manifest.json`.
3. Run **Plugins -> Development -> MealMate prototype** to rebuild all screens and prototype links automatically.
