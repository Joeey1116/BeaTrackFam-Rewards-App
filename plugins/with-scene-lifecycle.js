/**
 * with-scene-lifecycle — adopt the UIScene-based life cycle (iOS / tvOS).
 *
 * Why: builds linked against the iOS 27 SDK (Xcode 27) are trapped at launch by
 * UIKit — EXC_BREAKPOINT in
 * `UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption` — unless the app
 * adopts the scene-based life cycle. Proven on device Dec 1, 2026: Flight Journal
 * 2.0.0 (2000) died 0.24s after launch, during scene creation, before any app or
 * React Native code ran; the scene-adopted 3.0.0 (3000) build opens clean. Builds
 * made with the iOS 26 SDK are exempt.
 *
 * What this plugin does at every `expo prebuild`:
 *   1. Info.plist — adds UIApplicationSceneManifest pointing the window-scene
 *      delegate at Expo's `ExpoAppSceneDelegate` (@objc EXExpoAppSceneDelegate,
 *      shipped in the `expo` package: "Required by the iOS 27, which asserts at
 *      launch unless the app adopts the scene-based life cycle").
 *   2. AppDelegate.swift — SURGICAL transform of the generated file (any other
 *      customizations in the file are preserved):
 *        - the class declaration gains `ExpoReactNativeFactoryProvider`
 *          conformance, which the scene delegate requires;
 *        - the legacy `#if os(iOS) || os(tvOS)` block that creates a UIWindow in
 *          didFinishLaunching and calls startReactNative is removed.
 *      ExpoAppSceneDelegate creates the UIWindow from the connecting
 *      UIWindowScene and starts React Native into it; SceneEventForwarder
 *      re-feeds URL / user-activity / life-cycle events to the AppDelegate
 *      overrides, so linking keeps working.
 *      The transform throws if the expected legacy shapes are not found, so a
 *      future template change fails the prebuild loudly instead of silently
 *      shipping an app that crashes at launch on iOS 27.
 */
const { withAppDelegate, withInfoPlist } = require('@expo/config-plugins');

const SCENE_COMMENT = `    // Scene-based life cycle: ExpoAppSceneDelegate creates the window from the
    // connecting UIWindowScene and starts React Native into it. Do NOT create a
    // window or call startReactNative here - apps linked against the iOS 27 SDK
    // that skip scene adoption are trapped at launch by UIKit.`;

function transformAppDelegate(contents) {
  if (
    contents.includes('ExpoReactNativeFactoryProvider') &&
    !contents.includes('UIWindow(frame:') &&
    !contents.includes('startReactNative(')
  ) {
    return contents; // already scene-based
  }

  let out = contents;

  if (!out.includes('ExpoReactNativeFactoryProvider')) {
    const decl = 'class AppDelegate: ExpoAppDelegate {';
    if (!out.includes(decl)) {
      throw new Error(
        'with-scene-lifecycle: "class AppDelegate: ExpoAppDelegate {" not found; ' +
          'the AppDelegate template shape has changed - update this plugin.'
      );
    }
    out = out.replace(
      decl,
      'class AppDelegate: ExpoAppDelegate, ExpoReactNativeFactoryProvider {'
    );
  }

  const blockRe = /#if os\(iOS\) \|\| os\(tvOS\)\n[\s\S]*?\n#endif/;
  const match = out.match(blockRe);
  if (match && match[0].includes('startReactNative') && match[0].includes('UIWindow(frame')) {
    out = out.replace(blockRe, SCENE_COMMENT);
  }

  if (out.includes('UIWindow(frame:') || out.includes('startReactNative(')) {
    throw new Error(
      'with-scene-lifecycle: legacy window/startReactNative code still present after ' +
        'transform; the AppDelegate template shape has changed - update this plugin.'
    );
  }
  return out;
}

function withSceneLifecycle(config) {
  config = withInfoPlist(config, (config) => {
    config.modResults.UIApplicationSceneManifest = {
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        UIWindowSceneSessionRoleApplication: [
          {
            UISceneConfigurationName: 'Default Configuration',
            UISceneDelegateClassName: 'EXExpoAppSceneDelegate',
          },
        ],
      },
    };
    return config;
  });

  config = withAppDelegate(config, (config) => {
    if (config.modResults.language !== 'swift') {
      throw new Error(
        'with-scene-lifecycle: expected a Swift AppDelegate, got ' + config.modResults.language
      );
    }
    config.modResults.contents = transformAppDelegate(config.modResults.contents);
    return config;
  });

  return config;
}

module.exports = withSceneLifecycle;
