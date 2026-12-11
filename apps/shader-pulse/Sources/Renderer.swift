import MetalKit
import simd

struct PulseUniforms {
  var time: Float
  var resolution: SIMD2<Float>
  var pulseCount: Float
  var _pad: Float = 0
  // up to 8 pulses: xy = position (pixels), z = birth time, w = unused
  var pulses: (SIMD4<Float>, SIMD4<Float>, SIMD4<Float>, SIMD4<Float>,
               SIMD4<Float>, SIMD4<Float>, SIMD4<Float>, SIMD4<Float>)
}

final class Renderer: NSObject, MTKViewDelegate {
  private weak var bridge: MetalBridge?
  private var device: MTLDevice!
  private var queue: MTLCommandQueue!
  private var pipeline: MTLRenderPipelineState!
  private var start: CFTimeInterval = CACurrentMediaTime()
  private var pulses: [SIMD4<Float>] = []
  private let maxPulses = 8

  init(bridge: MetalBridge) {
    self.bridge = bridge
    super.init()
    Task { @MainActor in
      bridge.renderer = self
    }
  }

  func attach(view: MTKView, device: MTLDevice) {
    self.device = device
    view.delegate = self
    queue = device.makeCommandQueue()

    guard
      let library = device.makeDefaultLibrary(),
      let vertex = library.makeFunction(name: "pulse_vertex"),
      let fragment = library.makeFunction(name: "pulse_fragment")
    else {
      assertionFailure("Missing Pulse.metal functions")
      return
    }

    let desc = MTLRenderPipelineDescriptor()
    desc.vertexFunction = vertex
    desc.fragmentFunction = fragment
    desc.colorAttachments[0].pixelFormat = view.colorPixelFormat
    pipeline = try! device.makeRenderPipelineState(descriptor: desc)
  }

  func spawnPulse(at point: CGPoint) {
    let t = Float(CACurrentMediaTime() - start)
    var next = pulses
    next.insert(SIMD4(Float(point.x), Float(point.y), t, 0), at: 0)
    if next.count > maxPulses {
      next = Array(next.prefix(maxPulses))
    }
    pulses = next
  }

  func mtkView(_ view: MTKView, drawableSizeWillChange size: CGSize) {}

  func draw(in view: MTKView) {
    guard
      let drawable = view.currentDrawable,
      let rpd = view.currentRenderPassDescriptor,
      let cmd = queue.makeCommandBuffer(),
      let enc = cmd.makeRenderCommandEncoder(descriptor: rpd),
      let pipeline
    else { return }

    let time = Float(CACurrentMediaTime() - start)
    let res = SIMD2(Float(view.drawableSize.width), Float(view.drawableSize.height))
    var packed = Array(repeating: SIMD4<Float>(0, 0, -100, 0), count: maxPulses)
    for (i, p) in pulses.prefix(maxPulses).enumerated() {
      // Convert UIKit points → drawable pixels
      let scale = view.contentScaleFactor
      packed[i] = SIMD4(p.x * Float(scale), p.y * Float(scale), p.z, 0)
    }

    var uniforms = PulseUniforms(
      time: time,
      resolution: res,
      pulseCount: Float(min(pulses.count, maxPulses)),
      pulses: (
        packed[0], packed[1], packed[2], packed[3],
        packed[4], packed[5], packed[6], packed[7]
      )
    )

    enc.setRenderPipelineState(pipeline)
    enc.setFragmentBytes(&uniforms, length: MemoryLayout<PulseUniforms>.stride, index: 0)
    enc.drawPrimitives(type: .triangle, vertexStart: 0, vertexCount: 3)
    enc.endEncoding()
    cmd.present(drawable)
    cmd.commit()
  }
}
