import SwiftUI

struct GameView: View {
  @StateObject private var bridge = MetalBridge()

  var body: some View {
    ZStack {
      MetalGameView(bridge: bridge)
        .ignoresSafeArea()
        .gesture(
          DragGesture(minimumDistance: 0)
            .onEnded { value in
              bridge.pulse(at: value.location)
            }
        )

      VStack {
        HStack {
          Text("SHADER PULSE")
            .font(.system(size: 14, weight: .heavy, design: .rounded))
            .tracking(3)
            .foregroundStyle(.white.opacity(0.85))
          Spacer()
          Text("score \(bridge.score)")
            .font(.system(size: 14, weight: .semibold, design: .monospaced))
            .foregroundStyle(.cyan.opacity(0.9))
        }
        .padding(.horizontal, 20)
        .padding(.top, 12)

        Spacer()

        Text("tap to send a pulse")
          .font(.system(size: 13, weight: .medium, design: .rounded))
          .foregroundStyle(.white.opacity(0.55))
          .padding(.bottom, 28)
      }
      .allowsHitTesting(false)
    }
  }
}
