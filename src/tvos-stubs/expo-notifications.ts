/**
 * expo-notifications stub for tvOS bundles ONLY (wired up in
 * metro.config.js when EXPO_TV=1; iOS/Android/macOS resolve the real
 * package).
 *
 * WHY: expo-notifications has no tvOS native module. Its JS barrel
 * eagerly evaluates PushTokenManager.native.js, whose top level calls
 * requireNativeModule('ExpoPushTokenManager') — on tvOS that throws
 * "Cannot find native module 'ExpoPushTokenManager'" as an UNHANDLED
 * fatal exception during startup (proven Dec 3, 2026 by the tvOS
 * simulator diagnostic run: RCTFatalException before any screen).
 * Apple TV has no push notifications, so every export here is inert,
 * matching the "notifications unavailable — silent no-op" semantics
 * lib/notifications.ts already applies when its lazy import fails.
 */

const deniedPermission = {
  status: 'denied',
  granted: false,
  canAskAgain: false,
  expires: 'never',
};

export const AndroidImportance = {
  UNSPECIFIED: 0,
  NONE: 1,
  MIN: 2,
  LOW: 3,
  DEFAULT: 4,
  HIGH: 5,
  MAX: 6,
};

export function setNotificationHandler(_handler: unknown): void {}

export function addNotificationResponseReceivedListener(_listener: unknown) {
  return { remove: () => {} };
}

export function addNotificationReceivedListener(_listener: unknown) {
  return { remove: () => {} };
}

export function removeNotificationSubscription(_subscription: unknown): void {}

export async function getLastNotificationResponseAsync(): Promise<null> {
  return null;
}

export async function getPermissionsAsync() {
  return deniedPermission;
}

export async function requestPermissionsAsync() {
  return deniedPermission;
}

export async function getDevicePushTokenAsync(): Promise<never> {
  throw new Error('Push notifications are not available on tvOS.');
}

export async function getExpoPushTokenAsync(): Promise<never> {
  throw new Error('Push notifications are not available on tvOS.');
}

export async function setNotificationChannelAsync(
  _id: string,
  _channel: unknown,
): Promise<null> {
  return null;
}

export default {};
