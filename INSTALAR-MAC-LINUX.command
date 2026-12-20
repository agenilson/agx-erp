#!/bin/bash
# ERP AGX - instalador para Mac e Linux (sem precisar do GitHub)
SRC="$(cd "$(dirname "$0")" && pwd)"; DST="$HOME/AGX-ERP"
echo "Instalando o ERP AGX em $DST"
mkdir -p "$DST"; [ "$SRC" != "$DST" ] && cp -R "$SRC/." "$DST/"
chmod +x "$DST/instalar/abrir-erp.sh"
if [ "$(uname)" = "Darwin" ]; then
  L="$HOME/Desktop/ERP AGX.command"; printf '#!/bin/bash\n"%s/instalar/abrir-erp.sh"\n' "$DST" > "$L"; chmod +x "$L"
else
  mkdir -p "$HOME/.local/share/applications"
  for L in "$HOME/.local/share/applications/erp-agx.desktop" "$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")/erp-agx.desktop"; do
    [ -d "$(dirname "$L")" ] || continue
    printf '[Desktop Entry]\nType=Application\nName=ERP AGX\nExec="%s/instalar/abrir-erp.sh"\nIcon=%s/icon-512.png\nTerminal=false\n' "$DST" "$DST" > "$L"; chmod +x "$L"
  done
fi
echo "Pronto! Atalho ERP AGX criado. Abrindo o ERP..."
"$DST/instalar/abrir-erp.sh"
