// Copyright 2026-present Joseph Gabay. All rights reserved.

#import <Foundation/Foundation.h>

@class RCTReactNativeFactory;
@protocol RCTReactNativeFactoryDelegate;

/**
 Creates the macOS React Native factory (see the .m file).

 The factory installed here is Expo's own `EXReactNativeFactory`:
 the vanilla `RCTReactNativeFactory` never assigns
 `RCTHost.runtimeDelegate`, so the callback that binds Expo's
 `EXAppContext` to the JS runtime never fires, `globalThis.expo`
 is never installed, and the JS bundle dies while it is being
 evaluated (`Unhandled JS Exception: [runtime not ready]: TypeError:
 Cannot read property 'EventEmitter' of undefined`). The app then
 sits on a blank white window. On iOS this wiring is done by
 `ExpoReactNativeFactory`; on macOS it has a TARGET_OS_OSX branch
 doing the same job, so this function just instantiates it.

 The factory is created in the .m file, and Swift only ever sees
 this function. That split is deliberate: the bridging header
 imports only this Foundation-only header, so the bridging-header
 scan cannot fail on a React/Expo import (a header-path import
 does not resolve there — recording runs #4 and #6 — and is not
 reachable by any header search path in this build at all —
 recording run #9). The .m reaches Expo's factory through the
 module (`@import Expo;`). Do NOT move the factory creation into
 AppDelegate.swift.
 */

NS_ASSUME_NONNULL_BEGIN

// The function is DEFINED in a .m file (pure ObjC), so it has plain
// C linkage, and Swift (via the bridging header, a C context)
// expects the plain C symbol
// `_BeaTrackFamCreateMacReactNativeFactory`. The `extern "C"` guard
// below is kept so the declaration still agrees if the definition
// ever moves back to a .mm (ObjC++), where the definition would
// otherwise get C++-mangled linkage — recording run #13 compiled
// clean, then failed the link with "Undefined symbols:
// _BeaTrackFamCreateMacReactNativeFactory" for exactly that
// reason. This single declaration (seen by both Swift and the .m,
// which imports this header) makes declaration and definition agree
// on C linkage. Do NOT remove the guard, and do NOT declare the
// function a second time outside it (conflicting language linkage
// is a compile error).
#ifdef __cplusplus
extern "C" {
#endif

RCTReactNativeFactory *BeaTrackFamCreateMacReactNativeFactory(id<RCTReactNativeFactoryDelegate> delegate);

#ifdef __cplusplus
}
#endif

NS_ASSUME_NONNULL_END
