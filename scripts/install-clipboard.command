#!/bin/zsh

# git clone 뒤 한 번 실행하면 macOS 설치용 DMG를 만들고 연다.
script_path="$0"
while [[ -L "$script_path" ]]; do
  link_dir="$(cd -P "$(dirname "$script_path")" && pwd)"
  script_path="$(readlink "$script_path")"
  [[ "$script_path" != /* ]] && script_path="$link_dir/$script_path"
done

project_dir="$(cd -P "$(dirname "$script_path")/.." && pwd)"

if ! command -v npm >/dev/null 2>&1; then
  echo "Node.js 20 이상이 필요합니다. https://nodejs.org 에서 설치한 뒤 다시 실행하세요."
  osascript -e 'display alert "Node.js가 필요합니다" message "Node.js 20 이상을 설치한 뒤 설치 파일을 다시 실행하세요."'
  exit 1
fi

cd "$project_dir" || exit 1
echo "설치 파일을 준비합니다. 처음에는 몇 분 정도 걸릴 수 있습니다..."
npm install || exit 1
npm run build:mac || exit 1

dmg_file="$(find "$project_dir/release" -maxdepth 1 -type f -name 'Liquid Clipboard-*.dmg' | head -n 1)"
if [[ -z "$dmg_file" ]]; then
  echo "DMG 파일을 찾지 못했습니다."
  exit 1
fi

open "$dmg_file"
echo "DMG를 열었습니다. Liquid Clipboard를 Applications 폴더로 드래그해 설치하세요."
