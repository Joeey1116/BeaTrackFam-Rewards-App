/**
 * expo-widgets stub for macOS bundles ONLY (wired up in
 * metro.config.js; iOS resolves the real package).
 *
 * Live Activities and widgets are iOS-only — expo-widgets ships no
 * react-native-macos build, so the module cannot resolve for the
 * macos platform. Nothing on macOS calls into this stub in practice:
 * lib/liveActivity.macos.ts replaces the whole Live Activity manager
 * with a no-op implementation that never imports expo-widgets (and
 * widgets/PointsActivity.tsx is only ever loaded through it). This
 * stub is a safety net for any shared file that names the module:
 * every export is inert, matching the "Live Activities unavailable —
 * silent no-op" semantics lib/liveActivity.ts already uses elsewhere.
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
