#!/usr/bin/env bash
# Headless Blender (bpy pip modülü) kurulumu — bulut oturumu ya da CI için.
# Masaüstünde normal Blender varsa buna gerek yok: `blender -b -P blender/build_all.py`
set -euo pipefail
VENV="${BLENDER_VENV:-.venv-blender}"
PY="${PYTHON:-python3}"
# bpy 5.3.x -> Python 3.13 ister
"$PY" -c 'import sys; assert sys.version_info[:2]==(3,13), "bpy 5.3 icin Python 3.13 gerekli"'
[ -d "$VENV" ] || "$PY" -m venv "$VENV"
"$VENV/bin/pip" install -q --upgrade pip
"$VENV/bin/pip" install -q "bpy==5.3.*" pillow
"$VENV/bin/python" -c 'import bpy; print("Blender", bpy.app.version_string, "hazir")'
echo "Calistir: $VENV/bin/python blender/build_all.py"
