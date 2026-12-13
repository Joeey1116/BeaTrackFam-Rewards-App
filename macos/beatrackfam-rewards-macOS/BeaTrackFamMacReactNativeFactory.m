// Copyright 2026-present Joseph Gabay. All rights reserved.

#import "BeaTrackFamMacReactNativeFactory.h"

// This file is a thin shim (pure ObjC, NOT ObjC++): it hands Swift an
// EXReactNativeFactory — Expo's own factory, which installs the Expo
// runtime (globalThis.expo) on macOS via its TARGET_OS_OSX
// hostDidStart: -> runtimeDelegate = self branch and its
// host:didInitializeRuntime: (setRuntime + setHostWrapper +
// registerNativeModules). The vanilla RCTReactNativeFactory never
// assigns RCTHost.runtimeDelegate, so the JS bundle dies at startup
// and the app sits on a blank white window.
//
// Why a .m, and why not our own subclass (the 16112c8 approach)?
// Our own subclass had to touch EXAppContext / EXHostWrapper /
// RCTHost in its own translation unit, and every way of doing that
// failed: textual imports pull <ReactCommon/RCTHost.h>'s graph
// (<folly/dynamic.h>) into the TU and the link dies with 21
// duplicate fmt::v12 symbols against libfmt.a (runs #14/#15);
// forward-declaring + categories does not compile (run #16);
// @import ExpoModulesCore still lands the fmt definitions in the TU
// (run #17). Expo's own factory does the identical wiring inside
// the Expo pod (where it compiles and links fine), so this shim
// just instantiates it. Being pure ObjC, it needs no -fcxx-modules
// and no C++ headers at all. Swift only ever sees the C function —
// the bridging header imports only the Foundation-only .h, which is
// why the factory is created here instead of in AppDelegate.swift.
@import Expo;

RCTReactNativeFactory *BeaTrackFamCreateMacReactNativeFactory(id<RCTReactNativeFactoryDelegate> delegate)
{
  return [[EXReactNativeFactory alloc] initWithDelegate:delegate];
}
