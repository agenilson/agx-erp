#!/bin/bash
# ERP AGX - abre o ERP no Mac ou Linux (liga o servidor local se precisar)
DIR="$(cd "$(dirname "$0")/.." && pwd)"; PORT=8723; URL="http://localhost:$PORT/"
up(){ (exec 3<>/dev/tcp/127.0.0.1/$PORT) 2>/dev/null; }
if ! up; then
  PY=$(command -v python3 || command -v python)
  if [ -z "$PY" ]; then echo "Instale o Python 3 (python.org) para abrir o ERP sem internet."; read -r -p "Enter para sair"; exit 1; fi
  (cd "$DIR" && nohup "$PY" -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &)
  for i in $(seq 1 40); do up && break; sleep 0.25; done
fi
if [ "$(uname)" = "Darwin" ]; then
  if [ -d "/Applications/Google Chrome.app" ]; then open -na "Google Chrome" --args --app="$URL"
  elif [ -d "/Applications/Microsoft Edge.app" ]; then open -na "Microsoft Edge" --args --app="$URL"
  else open "$URL"; fi
else
  for b in google-chrome google-chrome-stable chromium chromium-browser microsoft-edge; do
    if command -v $b >/dev/null; then nohup $b --app="$URL" >/dev/null 2>&1 & exit 0; fi
  done
  xdg-open "$URL" >/dev/null 2>&1 &
fi
