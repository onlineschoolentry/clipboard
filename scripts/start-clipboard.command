#!/bin/zsh

# 바탕화면 심볼릭 링크로 실행해도 실제 프로젝트 경로를 찾는다.
script_path="$0"
while [[ -L "$script_path" ]]; do
  link_dir="$(cd -P "$(dirname "$script_path")" && pwd)"
  script_path="$(readlink "$script_path")"
  [[ "$script_path" != /* ]] && script_path="$link_dir/$script_path"
done

project_dir="$(cd -P "$(dirname "$script_path")/.." && pwd)"
electron_path="$project_dir/node_modules/electron/dist/Electron.app/Contents/MacOS/Electron"
log_file="/tmp/liquid-clipboard.log"

if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js 20 이상이 필요합니다. https://nodejs.org 에서 설치한 뒤 다시 실행하세요."
  osascript -e 'display alert "Node.js가 필요합니다" message "Node.js 20 이상을 설치한 뒤 Liquid Clipboard를 다시 실행하세요."'
  exit 1
fi

cd "$project_dir" || exit 1

# clone 직후에도 이 파일 하나만 실행하면 필요한 의존성을 자동으로 설치한다.
if [[ ! -x "$electron_path" ]]; then
  echo "처음 실행 준비 중: 의존성을 설치합니다..."
  npm install || exit 1
fi

# 이미 실행 중이면 중복으로 띄우지 않는다.
if pgrep -f "$electron_path" >/dev/null; then
  exit 0
fi

if lsof -nP -iTCP:5173 -sTCP:LISTEN >/dev/null 2>&1; then
  nohup npm run dev:electron >"$log_file" 2>&1 &
else
  nohup npm run dev >"$log_file" 2>&1 &
fi
