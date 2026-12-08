# PlayGround — Roblox oyun + Blender asset atölyesi

The user writes in Turkish. Reply in Turkish.

## What lives here
- `blender/lib/roblox_kit.py`: headless bpy helpers for low-poly, Roblox-ready meshes (1 unit = 1 stud).
- `blender/assets/*.py`: one script per asset (`build()` returns objects). `blender/build_all.py` builds, exports and renders them.
- `blender/exports/`: FBX + GLB files for Roblox Studio's 3D Importer, plus `report.json` (triangle counts and sizes in studs).
- `blender/renders/`: preview PNGs; `_contact_sheet.png` gives an overview.
- `docs/KAYNAKLAR.md`: a curated list of Roblox/Blender MCP servers, skills and templates.
- `.mcp.json`: Blender MCP and Roblox Studio MCP. Both only work on the user's own machine, with Blender or Studio open.

## Workflow
- For new models, follow `.claude/skills/roblox-blender-asset/SKILL.md`. Always render the model and look at the preview before saying it is done.
- Setup: `tools/setup_blender.sh` installs Blender 5.3 as the `bpy` module (needs Python 3.13). Run builds with `.venv-blender/bin/python blender/build_all.py [names]`.
- Commit the generated exports and renders together with the script that made them.
