#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
node tools/grade.cjs
node tools/courses/check.mjs
node tools/courses/check-editorial.mjs
node tools/courses/check-learning.mjs
node tools/check-review.cjs
node tools/pilot/check.cjs
node tools/pilot/check-logic.mjs
node tools/check-runtimes.cjs
node tools/architecture/check-continuity.mjs
node tools/architecture/check-budget.mjs
node tools/architecture/check-pilot-week.mjs
node tools/architecture/sql-connect/check-sync-scenarios.mjs
node tools/architecture/sql-connect/check-portfolio.mjs
node tools/architecture/sql-connect/check-autosave.mjs
node tools/architecture/sql-connect/check-window.mjs
python3 tools/architecture/check_android_preview.py
python3 tools/architecture/check_sync_devices.py
node tools/conferir_mapa.cjs
node tools/conferir_aulas.cjs
node tools/conferir_python.cjs
python3 tools/conferir_caso.py
for script in tools/dados_*.py; do
  python3 "$script"
done
python3 tools/check_field.py
python3 tools/check_light.py
python3 tools/check_portal.py
