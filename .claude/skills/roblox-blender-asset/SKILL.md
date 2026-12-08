---
name: roblox-blender-asset
description: Builds a Roblox-ready low-poly 3D asset (prop, building, weapon, nature) with a Blender Python script, exports FBX/GLB and renders a preview. Use when the user asks for a model, mesh, prop, or design for their Roblox game, or wants something modelled in Blender.
---

# Roblox asset in Blender

There are two ways to work. Pick the first one that is available:

1. **Live Blender (MCP):** if the `blender` MCP tools are available (the user has Blender open), build in their scene with those tools. For anything more than a few objects, run the same `roblox_kit` code through the MCP's Python execution tool, so that the result stays reproducible.
2. **Headless script (always works, including in cloud sessions):**
   - Create the file `blender/assets/<snake_name>.py`. It defines `build()`, which returns a list of objects and normally holds a single joined mesh.
   - Run `python blender/build_all.py <snake_name>`. Use the `.venv-blender/bin/python` interpreter, and run `tools/setup_blender.sh` first if that environment is missing. Desktop Blender works too: `blender -b -P blender/build_all.py -- <snake_name>`.
   - Open `blender/renders/<snake_name>.png` and look at it yourself. Fix proportions, colours and gaps, then run the build again. Keep iterating until the model reads well at thumbnail size.
   - Run `python tools/contact_sheet.py` to refresh the overview image.

## Rules for Roblox

- **1 Blender unit = 1 stud.** A character is about 5 studs tall, a door 4×7, and a wall stud ~1 thick. Check `size_studs` in `blender/exports/report.json`.
- Keep each mesh **under 20 000 triangles**. Props should aim for under 1 000; `export_asset` will raise an error over the limit.
- Use `rk.join(...)` to make one mesh per prop, so it becomes a single MeshPart. Keep parts that need to move separately (a door, a chest lid when it opens) as separate objects in the returned list.
- Call `rk.set_origin_bottom(obj)` so the asset sits on the ground.
- Use flat colours through `rk.mat(name, "#hex")`, and reuse the same material name for the same colour. Roblox works best with a few materials per mesh.
- Use the low-poly style: few segments (6–12), `rk.jitter` for organic shapes, and small bevels (`bevel=0.05`) on hard edges.

## Helper API (blender/lib/roblox_kit.py)

`box, cylinder, cone, sphere, torus, prism(points_2d, depth)`, `jitter`, `join`, `set_origin_bottom`, `mat`, `export_asset`, `render_preview`, `tri_count`.

## Importing into Roblox Studio

Go to Studio → *Avatar/Home → Import 3D*, pick the `.fbx` (or `.glb`) and set **File Dimensions = Stud**. Check the size in the preview against `report.json`.
