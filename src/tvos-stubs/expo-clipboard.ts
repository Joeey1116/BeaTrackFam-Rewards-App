/**
 * expo-clipboard stub for tvOS bundles ONLY (wired up in
 * metro.config.js when EXPO_TV=1; iOS/Android/macOS resolve the real
 * package).
 *
 * WHY: expo-clipboard has no tvOS native module (its podspec lists
 * iOS and macOS only). Its JS barrel eagerly evaluates
 * ExpoClipboard.js, whose top level calls
 * requireNativeModule('ExpoClipboard') — on tvOS that throws
 * "Cannot find native module 'ExpoClipboard'" as an UNHANDLED fatal
 * exception the moment a screen that statically imports it first
 * loads. That is exactly what happened Dec 9, 2026: the Rewards and
 * Refer tabs both statically import expo-clipboard, so tapping either
 * tab in review crashed the app and got tvOS 4.0.0 (4000) rejected
 * 2.1(a) — same failure mode as the Dec 3 ExpoPushTokenManager launch
 * fatal, one module further down the tab bar.
 *
 * Apple TV has no clipboard, so every export here is inert: reads
 * resolve empty, writes resolve false (nothing was copied), and the
 * paste button is unavailable. The Rewards/Refer screens hide their
 * copy/share buttons on tvOS (Platform.isTV), so these no-ops are a
 * safety net, never user-visible.
 */

export const clipboardEventName = 'onClipboardChanged';

export const isPasteButtonAvailable: boolean = false;

export function ClipboardPasteButton(_props: unknown): null {
  return null;
}

export function addClipboardListener(_listener: unknown) {
  return { remove: () => {} };
}

export function removeClipboardListener(_subscription: unknown): void {}

export async function getStringAsync(): Promise<string> {
  return '';
}

export async function setStringAsync(): Promise<boolean> {
  return false;
}

export async function hasStringAsync(): Promise<boolean> {
  return false;
}

export async function getUrlAsync(): Promise<string | null> {
  return null;
}

export async function setUrlAsync(): Promise<void> {}

export async function hasUrlAsync(): Promise<boolean> {
  return false;
}

export async function getImageAsync(): Promise<null> {
  return null;
}

export async function setImageAsync(): Promise<void> {}

export async function hasImageAsync(): Promise<boolean> {
  return false;
}

export default {};
