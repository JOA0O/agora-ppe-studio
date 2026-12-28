#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

if [ ! -f "$ROOT_DIR/frontend/dist/index.html" ]; then
  echo "[Agora] First run detected: building frontend..."
  (cd "$ROOT_DIR/frontend" && npm install && npm run build)
fi

echo "[Agora] Starting local studio server at http://127.0.0.1:8765 ..."
PYTHONIOENCODING=utf-8 python3 "$ROOT_DIR/app/server.py" --port 8765 --open
