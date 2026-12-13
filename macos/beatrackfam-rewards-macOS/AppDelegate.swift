import SwiftUI
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider

@main
struct BeaTrackFamRewardsMacApp: App {
  @NSApplicationDelegateAdaptor(AppDelegate.self) var appDelegate

  var body: some Scene {
    Window("BeaTrackFam Rewards", id: "main") {
      ReactNativeView(factory: appDelegate.reactNativeFactory)
    }
    .defaultSize(width: 1280, height: 720)
  }
}

// MARK: - App Delegate

class AppDelegate: NSObject, NSApplicationDelegate {
  private let reactNativeDelegate: ReactNativeDelegate
  let reactNativeFactory: RCTReactNativeFactory

  override init() {
    // NOTE: the react-native-macos 0.83 template assigns these `let`
    // properties AFTER super.init(), which Swift's definite-initialization
    // rules reject ("may only be initialized once" / "not initialized at
    // super.init call"). Stored properties of this class must be assigned
    // BEFORE super.init(); creating the delegate/factory as locals first
    // does not touch `self`, so this ordering is legal and behaves
    // identically.
    let delegate = ReactNativeDelegate()
    // The factory comes from BeaTrackFamCreateMacReactNativeFactory
    // (see BeaTrackFamMacReactNativeFactory.h), NOT the vanilla
    // RCTReactNativeFactory: the vanilla factory never installs the Expo
    // runtime (globalThis.expo), so the JS bundle dies at startup and
    // the app sits on a blank white window. Swift only ever sees the
    // factory function — the factory itself lives in the .m shim.
    let factory = BeaTrackFamCreateMacReactNativeFactory(delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    super.init()
  }
}

// MARK: - React Native Delegate

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func sourceURL(for bridge: RCTBridge) -> URL? {
    bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    // Expo entry point (matches ios/BeaTrackFamRewards: module name "main",
    // bundle root at the expo-router entry file, NOT the vanilla
    // template's "index").
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "node_modules/expo-router/entry")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}

// MARK: - React Native SwiftUI View

struct ReactNativeView: NSViewRepresentable {
  let factory: RCTReactNativeFactory

  func makeNSView(context: Context) -> NSView {
    // "main" is the module name the Expo JS entry registers under
    // (same as ios/BeaTrackFamRewards's AppDelegate).
    factory.rootViewFactory.view(withModuleName: "main")
  }

  func updateNSView(_ nsView: NSView, context: Context) {}
}
