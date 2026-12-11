import SwiftUI

@main
struct ShaderPulseApp: App {
  var body: some Scene {
    WindowGroup {
      GameView()
        .preferredColorScheme(.dark)
        .statusBarHidden(true)
    }
  }
}
