#!/usr/bin/env bash
# APPVERSE — Empaquetado reproducible del stage de ZCode Sites (v0.3.2).
#
# Automatiza el checklist de docs/DEPLOY.md §3b para que ningún despliegue
# pueda olvidar un paso. Uso:
#
#   npm run build && bash scripts/package-stage.sh
#
# El script NO sobrescribe start.sh (contiene la contraseña de producción y se
# gestiona manualmente): verifica que exista y aborta si falta.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

STAGE=".zcode-site/stage"

# 0. start.sh presente (se gestiona a mano; nunca se genera aquí).
if [ ! -f "$STAGE/start.sh" ]; then
  echo "ERROR: falta $STAGE/start.sh — créalo antes de empaquetar (ver DEPLOY.md §3b)."
  exit 1
fi
cp "$STAGE/start.sh" /tmp/appverse-start.keep

# 1. Stage nuevo desde cero (nunca parchear un stage viejo).
rm -rf "$STAGE"
mkdir -p "$STAGE"
cp -rL .next/standalone/. "$STAGE/"
cp -rL .next/static "$STAGE/.next/static"
cp -rL public "$STAGE/public"

# 2. Base de datos sembrada: la REAL de desarrollo (DATABASE_URL de .env),
#    no un snapshot desactualizado. Los secretos nunca viajan en el paquete.
DB_PATH="$(sed -n 's/^DATABASE_URL="file://p' .env | sed 's/"$//')"
if [ -z "$DB_PATH" ] || [ ! -f "$DB_PATH" ]; then
  echo "ERROR: DATABASE_URL de .env no apunta a un fichero válido ('$DB_PATH')."
  exit 1
fi
mkdir -p "$STAGE/prisma"
cp "$DB_PATH" "$STAGE/prisma/dev.db"

# 3. Restaurar start.sh y limpiar fugas de secretos.
mv /tmp/appverse-start.keep "$STAGE/start.sh"
chmod +x "$STAGE/start.sh"
rm -f "$STAGE"/.env "$STAGE"/.env.*

# 4. Verificaciones del checklist §3b (fallan el script si falta algo).
test -f "$STAGE/node_modules/@prisma/client/runtime/library.js" \
  || { echo "ERROR: falta @prisma/client/runtime/library.js (symlink desreferenciado a medias)."; exit 1; }
ls "$STAGE"/node_modules/.prisma/client/libquery_engine-*.node > /dev/null \
  || { echo "ERROR: falta el query engine de Prisma en el paquete."; exit 1; }
if grep -q $'\r' "$STAGE/start.sh"; then
  echo "ERROR: start.sh tiene saltos CRLF; debe ser LF puro."; exit 1
fi
if grep -E '^(DATABASE_URL|APPVERSE_SECRET|ADMIN_PASSWORD)=' "$STAGE"/.env 2>/dev/null; then
  echo "ERROR: el paquete contiene secretos en .env."; exit 1
fi

echo "Stage listo en $STAGE ($(du -sh "$STAGE" | cut -f1))."
echo "Siguiente paso: zcode-site check $STAGE && zcode-site deploy $STAGE"
