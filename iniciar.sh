#!/usr/bin/env bash
set -e

RUTA_PROYECTO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PUERTO="${1:-${PUERTO:-3002}}"
URL_LOCAL="http://localhost:${PUERTO}"

cd "$RUTA_PROYECTO"

echo "=============================================="
echo " SpriteBake 3D - Inicio local"
echo "=============================================="
echo "Proyecto: $RUTA_PROYECTO"
echo "Puerto: $PUERTO (puedes cambiarlo con: ./iniciar.sh 3010)"
echo ""

if [ ! -d "node_modules" ]; then
  echo "[1/3] Instalando dependencias..."
  npm install
else
  echo "[1/3] Dependencias detectadas."
fi

echo "[2/3] Iniciando servidor de desarrollo en $URL_LOCAL"
echo "Presiona Ctrl+C para detener."
echo ""

if command -v xdg-open >/dev/null 2>&1; then
  (sleep 3 && xdg-open "$URL_LOCAL" >/dev/null 2>&1) &
elif command -v gio >/dev/null 2>&1; then
  (sleep 3 && gio open "$URL_LOCAL" >/dev/null 2>&1) &
fi

echo "[3/3] Abre este enlace en tu navegador: $URL_LOCAL"
echo ""

npm run dev -- --hostname 0.0.0.0 --port "$PUERTO"
