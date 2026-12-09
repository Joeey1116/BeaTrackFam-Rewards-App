// Metro config — Expo defaults, plus a macOS-only resolver shim for the
// react-native-macos target (see macos/ and .github/workflows/macos-build.yml).
// Mirrors the proven Flight Journal pilot setup.
//
// WHY THIS FILE EXISTS: until now the project had no metro.config.js and
// Expo used its built-in defaults. This file calls getDefaultConfig(),
// which IS those defaults (SDK 57's default resolver platforms already
// include 'macos', so .macos.ts/.macos.tsx variants resolve with no
// further config). The only addition is a resolveRequest wrapper that
// activates EXCLUSIVELY for platform === 'macos' bundles:
//
//   - 'react-native' (and its subpaths) resolve to 'react-native-macos',
//     the standard react-native-macos metro mapping. react-native-macos
//     is a fork of RN 0.83 while the app runs RN 0.86 on ios/android —
//     see the version-mismatch note in the macOS workflow header.
//   - 'expo-widgets' resolves to a local inert stub: Live Activities /
//     widgets are iOS-only, have no react-native-macos build, and the
//     Mac bundle must never include them. lib/liveActivity.macos.ts
//     already no-ops the whole feature on macOS; the stub is the
//     safety net for any shared file that names the module.
//
// iOS / Android / web bundles pass through to Expo's resolver untouched.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

const MACOS_MODULE_STUBS = {
  'expo-widgets': path.resolve(__dirname, 'src/macos-stubs/expo-widgets.ts'),
};

const upstreamResolveRequest =
  typeof config.resolver.resolveRequest === 'function'
    ? config.resolver.resolveRequest
    : null;

const resolveDefault = (context, moduleName, platform) =>
  upstreamResolveRequest
    ? upstreamResolveRequest(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform);

const RNSCREENS_MACOS_STUB = path.resolve(
  __dirname,
  'src/macos-stubs/rnscreens-tabs.tsx',
);

// tvOS stubs (Dec 3, 2026): when EXPO_TV=1 the bundle being produced IS
// the tvOS bundle (Metro still calls the platform "ios"). The packages
// below are iOS-phone-only — their native modules do not exist on tvOS,
// and expo-notifications' JS barrel eagerly evaluates
// PushTokenManager.native.js, whose top-level
// requireNativeModule('ExpoPushTokenManager') threw an UNHANDLED fatal
// exception at launch and got tvOS 3.0 (2003) rejected (proven by the
// tvOS simulator diagnostic run). Dec 9, 2026: expo-clipboard added —
// same eager requireNativeModule fatal, but on first navigation to the
// Rewards/Refer tabs (both statically import it), which got tvOS 4.0.0
// (4000) rejected 2.1(a). Resolving them to inert stubs keeps
// their JS out of the tvOS bundle entirely. iOS/Android/macOS builds
// never set EXPO_TV, so they resolve the real packages untouched.
const TVOS_MODULE_STUBS = {
  'expo-clipboard': path.resolve(
    __dirname,
    'src/tvos-stubs/expo-clipboard.ts',
  ),
  'expo-notifications': path.resolve(
    __dirname,
    'src/tvos-stubs/expo-notifications.ts',
  ),
  'expo-tracking-transparency': path.resolve(
    __dirname,
    'src/tvos-stubs/expo-tracking-transparency.ts',
  ),
  'expo-widgets': path.resolve(__dirname, 'src/tvos-stubs/expo-widgets.ts'),
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    process.env.EXPO_TV === '1' &&
    Object.prototype.hasOwnProperty.call(TVOS_MODULE_STUBS, moduleName)
  ) {
    return { type: 'sourceFile', filePath: TVOS_MODULE_STUBS[moduleName] };
  }
  if (platform === 'macos') {
    if (moduleName === 'react-native') {
      return context.resolveRequest(context, 'react-native-macos', platform);
    }
    if (moduleName.startsWith('react-native/')) {
      return context.resolveRequest(
        context,
        `react-native-macos/${moduleName.slice('react-native/'.length)}`,
        platform,
      );
    }
    if (Object.prototype.hasOwnProperty.call(MACOS_MODULE_STUBS, moduleName)) {
      return { type: 'sourceFile', filePath: MACOS_MODULE_STUBS[moduleName] };
    }
    try {
      return resolveDefault(context, moduleName, platform);
    } catch (e) {
      // react-native-screens ships a tail of native components
      // (native-tabs host/screen, the experimental "gamma" stack
      // header, …) for ios/android/web only — no .macos or .native
      // file exists, so resolution can NEVER succeed for them on
      // macOS. They are all native view components the macOS build
      // never renders (the macOS layout is a sidebar + <Slot />), so
      // an inert component stub is the correct resolution.
      if (context.originModulePath.includes('react-native-screens/')) {
        return { type: 'sourceFile', filePath: RNSCREENS_MACOS_STUB };
      }
      throw e;
    }
  }
  return resolveDefault(context, moduleName, platform);
};

module.exports = config;
