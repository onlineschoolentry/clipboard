# Liquid Clipboard

Electron + React + TypeScript 기반 크로스플랫폼 클립보드 매니저입니다. macOS를 1차 타겟으로 두고 Windows 개발/테스트도 지원합니다.

## 실행

```bash
npm install
npm run dev
```

## 빌드

```bash
npm run build
npm run build:mac
npm run build:win
```

`better-sqlite3`는 네이티브 모듈이므로 `postinstall`에서 `electron-builder install-app-deps`를 실행합니다.

## 플랫폼 머티리얼

- macOS 26 이상: `electron-liquid-glass`를 통해 네이티브 Liquid Glass를 우선 적용합니다. 이 경로에서는 `vibrancy`를 같이 켜지 않습니다.
- macOS 25 이하: Electron `vibrancy: under-window`로 폴백합니다.
- Windows 11: Electron `setBackgroundMaterial('acrylic')`를 우선 적용하고, 런타임이 지원하지 않으면 `mica-electron` 어댑터를 시도합니다.
- Windows 10 이하: OS 머티리얼 적용 실패 시 다크 솔리드 폴백을 사용합니다.

CSS는 실제 배경 블러를 책임지지 않습니다. 렌징 테두리, 스페큘러 하이라이트, 동심 라운딩, hover/click 모션만 공통 장식 레이어로 담당합니다.

## 권한

macOS 자동 붙여넣기는 접근성 권한이 필요합니다. 붙여넣기가 실패하면 시스템 설정의 개인정보 보호 및 보안 > 손쉬운 사용에서 앱 권한을 허용하세요.

Windows 자동 붙여넣기는 PowerShell `SendKeys`를 사용합니다. 보안 정책상 PowerShell 실행이 막힌 환경에서는 수동 붙여넣기로 폴백해야 합니다.

## 핵심 기능

- Tray/Menu Bar 상주
- 글로벌 단축키: macOS `Command+Shift+V`, Windows `Control+Shift+V`
- 250ms 클립보드 polling
- 텍스트/URL/파일경로/이미지 자동 분류
- 최근 히스토리 유지, 중복 upsert, 핀 고정
- 이미지 파일 드래그 아웃: `webContents.startDrag({ file, icon })`
- 텍스트 카드 드래그: plain text drop
- SQLite 저장, 이미지는 `userData/images`에 PNG 저장
