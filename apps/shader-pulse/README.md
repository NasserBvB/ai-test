# Shader Pulse

Native **SwiftUI + Metal** mini-game sandbox (Xcode / CLI — not Expo).

Tap to send pulse rings through a fragment-shader field. Built so you can iterate on Metal without leaving the terminal:

```bash
# once on the Mac
pnpm mobile:setup:ios          # Xcode + CocoaPods + xcodegen
brew install xcodegen          # if setup skipped it

pnpm app shader-pulse open     # xcodegen generate && open .xcodeproj
pnpm app shader-pulse run      # build + install + launch Simulator
```

## Layout

| Path | Role |
| --- | --- |
| `project.yml` | XcodeGen spec (source of truth for the Xcode project) |
| `Sources/ShaderPulseApp.swift` | `@main` SwiftUI app |
| `Sources/GameView.swift` | HUD + tap handling |
| `Sources/MetalGameView.swift` | `UIViewRepresentable` Metal host |
| `Sources/Renderer.swift` | MTKView delegate, uniforms, pulse state |
| `Shaders/Pulse.metal` | Fragment shader |

## Why this exists

Expo apps in this repo cover utilities/games with AppLovin. This folder is the place to try **Apple-native** visuals (Metal shaders + SwiftUI chrome) without RN/Unity overhead.
