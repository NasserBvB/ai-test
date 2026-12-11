#!/usr/bin/env bash
# Prepare macOS for Expo / React Native iOS testing via CLI (Xcode + simctl).
# Does not install the Xcode.app GUI workflow beyond requiring the Xcode toolchain.
set -euo pipefail

if [[ "$(uname -s)" != "Darwin" ]]; then
  cat <<'EOF'
This host is not macOS. Xcode / iOS Simulator only run on Apple silicon or Intel Macs.

Options from Linux / cloud agents:
  1. On your Mac:  pnpm mobile:setup:ios
  2. EAS cloud:    pnpm app <name> build:sim:ios
  3. Expo Simulators (paid EAS): eas simulator:start --platform ios

Exiting without changes.
EOF
  exit 0
fi

echo "==> iOS / Xcode CLI setup"

if ! xcode-select -p >/dev/null 2>&1; then
  echo "Xcode Command Line Tools missing. Starting installer…"
  xcode-select --install || true
  echo "Finish the GUI installer, then re-run: pnpm mobile:setup:ios"
  exit 1
fi

XCODE_PATH="$(xcode-select -p)"
echo "    xcode-select → $XCODE_PATH"

if [[ "$XCODE_PATH" == *"CommandLineTools"* ]]; then
  cat <<'EOF'
WARNING: xcode-select points at Command Line Tools only.
Expo run:ios needs the full Xcode.app (simulators + iOS SDK).

  1. Install Xcode from the Mac App Store
  2. sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
  3. sudo xcodebuild -license accept
  4. Re-run pnpm mobile:setup:ios
EOF
  exit 1
fi

echo "==> Accepting Xcode license (may prompt for sudo)"
sudo xcodebuild -license accept 2>/dev/null || xcodebuild -license accept || true

echo "==> xcodebuild version"
xcodebuild -version

echo "==> Ensuring first-launch packages"
sudo xcodebuild -runFirstLaunch 2>/dev/null || true

if ! command -v pod >/dev/null 2>&1; then
  echo "==> Installing CocoaPods"
  if command -v brew >/dev/null 2>&1; then
    brew install cocoapods
  else
    sudo gem install cocoapods
  fi
else
  echo "==> CocoaPods present: $(pod --version)"
fi

if ! command -v xcodegen >/dev/null 2>&1; then
  echo "==> Installing XcodeGen (for apps/shader-pulse)"
  if command -v brew >/dev/null 2>&1; then
    brew install xcodegen
  else
    echo "Homebrew not found — install XcodeGen manually: https://github.com/yonaskolb/XcodeGen"
  fi
else
  echo "==> XcodeGen present: $(xcodegen --version)"
fi

echo "==> Available iPhone simulators (sample)"
xcrun simctl list devices available | grep -E "iPhone" | head -n 12 || true

DEFAULT_DEVICE="${IOS_SIMULATOR_DEVICE:-iPhone 16}"
UDID="$(xcrun simctl list devices available | grep -F "$DEFAULT_DEVICE" | grep -oE '[A-F0-9-]{36}' | head -n1 || true)"

if [[ -n "${UDID:-}" ]]; then
  echo "==> Booting simulator: $DEFAULT_DEVICE ($UDID)"
  xcrun simctl boot "$UDID" 2>/dev/null || true
  open -a Simulator || true
else
  echo "==> Could not find device named '$DEFAULT_DEVICE'."
  echo "    Set IOS_SIMULATOR_DEVICE to an available name from the list above."
fi

cat <<'EOF'

Done. Typical Expo local loop on this Mac:

  pnpm app focus-utility install
  pnpm app focus-utility env
  pnpm app focus-utility run:ios

Or after a one-time native project:

  pnpm app focus-utility prebuild
  pnpm app focus-utility run:ios

shader-pulse (SwiftUI + Metal):

  pnpm app shader-pulse open
EOF
