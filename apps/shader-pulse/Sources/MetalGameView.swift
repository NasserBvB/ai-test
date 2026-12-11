import MetalKit
import SwiftUI

struct MetalGameView: UIViewRepresentable {
  @ObservedObject var bridge: MetalBridge

  func makeCoordinator() -> Renderer {
    Renderer(bridge: bridge)
  }

  func makeUIView(context: Context) -> MTKView {
    let view = MTKView()
    guard let device = MTLCreateSystemDefaultDevice() else {
      return view
    }
    view.device = device
    view.clearColor = MTLClearColor(red: 0.02, green: 0.03, blue: 0.06, alpha: 1)
    view.colorPixelFormat = .bgra8Unorm
    view.isPaused = false
    view.enableSetNeedsDisplay = false
    view.framebufferOnly = true
    context.coordinator.attach(view: view, device: device)
    return view
  }

  func updateUIView(_ uiView: MTKView, context: Context) {}
}
