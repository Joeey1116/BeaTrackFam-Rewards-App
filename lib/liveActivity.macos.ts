/**
 * macOS variant of the Live Activity manager — Metro resolves this
 * file instead of liveActivity.ts for platform === 'macos';
 * iOS/Android/web are untouched.
 *
 * Live Activities are iOS-only (Lock Screen / Dynamic Island), so on
 * macOS every entry point is a no-op with the same exported API and
 * the same "unavailable — silent no-op" semantics liveActivity.ts
 * uses on other non-iOS platforms. Crucially this file never imports
 * expo-widgets or widgets/PointsActivity, keeping the whole iOS-only
 * widget graph out of the Mac bundle (metro.config.js also stubs
 * 'expo-widgets' for macos as a safety net). nextMilestone is pure
 * data logic shared with the other platforms, so it stays real.
 */
import { getRewards, type Reward } from './loyalty';
import type { PointsActivityProps } from '../widgets/PointsActivity';

/** Next reward the user can't afford yet (cheapest above their balance). */
export async function nextMilestone(points: number): Promise<Reward | null> {
  try {
    const rewards = await getRewards();
    const upcoming = rewards
      .filter((r) => r.cost > points)
      .sort((a, b) => a.cost - b.cost);
    return upcoming[0] ?? null;
  } catch {
    return null;
  }
}

export async function syncMilestoneActivity(_points: number): Promise<void> {
  // Live Activities do not exist on macOS — silent no-op.
}

export async function endMilestoneActivity(_finalProps?: PointsActivityProps): Promise<void> {
  // Live Activities do not exist on macOS — silent no-op.
}
