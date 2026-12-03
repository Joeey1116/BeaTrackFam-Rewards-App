/**
 * expo-widgets stub for tvOS bundles ONLY (wired up in
 * metro.config.js when EXPO_TV=1; iOS resolves the real package).
 *
 * Live Activities and home-screen widgets are iOS-only — expo-widgets
 * ships no tvOS build. lib/liveActivity.ts already lazy-imports the
 * package and no-ops when it is unavailable; this stub is the safety
 * net that keeps the package's JS out of the tvOS bundle entirely,
 * mirroring src/macos-stubs/expo-widgets.ts.
 */

export function after(date: Date): Date {
  return date;
}

export function createLiveActivity(_name: string, _component: unknown) {
  return {
    start: async () => null,
    getInstances: () => [] as unknown[],
  };
}

export type LiveActivityEnvironment = Record<string, unknown>;

export default {};
