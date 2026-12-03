/**
 * expo-tracking-transparency stub for tvOS bundles ONLY (wired up in
 * metro.config.js when EXPO_TV=1; iOS resolves the real package).
 *
 * App Tracking Transparency is an iOS-phone concept — there is no ATT
 * prompt and no advertising identifier on Apple TV, and the package's
 * native module does not exist in a tvOS build. The app only ever
 * lazy-imports this package inside try/catch, but resolving it to an
 * inert stub keeps its JS barrel out of the tvOS bundle entirely.
 * Both entry points report "unavailable", which the call sites already
 * treat as "tracking stays off — the app works fine without it".
 */

const unavailablePermission = {
  status: 'unavailable',
  granted: false,
  canAskAgain: false,
  expires: 'never',
};

export async function getTrackingPermissionsAsync() {
  return unavailablePermission;
}

export async function requestTrackingPermissionsAsync() {
  return unavailablePermission;
}

export function isAvailable(): boolean {
  return false;
}

export default {};
