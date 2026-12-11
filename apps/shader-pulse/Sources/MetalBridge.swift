import Combine
import CoreGraphics
import Foundation

/// Thin observable bridge between SwiftUI and the Metal renderer.
@MainActor
final class MetalBridge: ObservableObject {
  @Published var score: Int = 0

  weak var renderer: Renderer?

  func pulse(at point: CGPoint) {
    renderer?.spawnPulse(at: point)
    score += 1
  }
}
