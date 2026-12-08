"""
Tüm Blender asset scriptlerini headless çalıştırır: build -> export (FBX+GLB) -> preview render.

    python blender/build_all.py                 # hepsi
    python blender/build_all.py sword cottage   # sadece seçilenler
    python blender/build_all.py --no-render     # sadece export

Gerekli: `bpy` modülü (tools/setup_blender.sh) veya Blender'ın kendisi:
    blender -b -P blender/build_all.py -- sword
"""
import importlib
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE / "lib"), str(HERE / "assets")]
import roblox_kit as rk  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
render = "--no-render" not in args
names = [a for a in args if not a.startswith("--")] or sorted(
    p.stem for p in (HERE / "assets").glob("*.py") if not p.stem.startswith("_"))

reports = []
for name in names:
    mod = importlib.import_module(name)
    rk.reset_scene()
    objs = mod.build()
    rep = rk.export_asset(name, objs)
    if render:
        rep["preview"] = str(rk.render_preview(name).relative_to(HERE.parent))
    reports.append(rep)
    print(f"[ok] {name}: {rep['total_tris']} tris, size(studs)={rep['meshes'][0]['size_studs']}")

report_path = HERE / "exports" / "report.json"
merged = {r["name"]: r for r in (json.loads(report_path.read_text()) if report_path.exists() else [])}
merged.update({r["name"]: r for r in reports})
report_path.write_text(json.dumps(sorted(merged.values(), key=lambda r: r["name"]), indent=2, ensure_ascii=False))
