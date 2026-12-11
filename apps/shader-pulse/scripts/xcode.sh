#!/usr/bin/env bash
# CLI helpers for Shader Pulse (macOS + Xcode + xcodegen).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

cmd="${1:-help}"
shift || true

if [[ "$(uname -s)" != "Darwin" ]]; then
  echo "shader-pulse needs macOS + Xcode. On this host, open the sources in apps/shader-pulse/ on a Mac."
  exit 1
fi

need() {
  command -v "$1" >/dev/null 2>&1 || {
    echo "Missing '$1'. Run: pnpm mobile:setup:ios"
    exit 1
  }
}

generate() {
  need xcodegen
  xcodegen generate
  echo "Generated ShaderPulse.xcodeproj"
}

case "$cmd" in
  help|-h|--help)
    echo "Usage: pnpm app shader-pulse <open|build|run>"
    ;;
  open)
    generate
    open ShaderPulse.xcodeproj
    ;;
  build)
    generate
    need xcodebuild
    xcodebuild \
      -project ShaderPulse.xcodeproj \
      -scheme ShaderPulse \
      -destination 'platform=iOS Simulator,name=iPhone 16' \
      -derivedDataPath build \
      build "$@"
    ;;
  run)
    generate
    need xcodebuild
    need xcrun
    DEST="${IOS_SIMULATOR_DEVICE:-iPhone 16}"
    UDID="$(xcrun simctl list devices available | grep -F "$DEST" | grep -oE '[A-F0-9-]{36}' | head -n1 || true)"
    if [[ -z "${UDID:-}" ]]; then
      echo "No simulator named '$DEST'. Set IOS_SIMULATOR_DEVICE."
      xcrun simctl list devices available | grep iPhone | head
      exit 1
    fi
    xcrun simctl boot "$UDID" 2>/dev/null || true
    open -a Simulator
    xcodebuild \
      -project ShaderPulse.xcodeproj \
      -scheme ShaderPulse \
      -destination "id=$UDID" \
      -derivedDataPath build \
      build
    APP="$(find build/Build/Products -name 'ShaderPulse.app' -type d | head -n1)"
    if [[ -z "$APP" ]]; then
      echo "Could not find ShaderPulse.app under build/"
      exit 1
    fi
    xcrun simctl install "$UDID" "$APP"
    xcrun simctl launch "$UDID" com.nasserbvb.shaderpulse
    ;;
  *)
    echo "Unknown command: $cmd"
    exit 1
    ;;
esac
