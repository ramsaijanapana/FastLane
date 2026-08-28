/**
 * Pure reminder-platform helpers.
 * Callers pass a platform string (production `Platform.OS`, or a test value).
 * This module does not read Platform, process.env, or other runtime globals.
 */

export const remindersUnsupportedCopy =
  'Reminders are available on iPhone and Android only.';

export const REMINDER_HOUR_OPTIONS = [8, 12, 18, 19, 21] as const;

export function remindersAvailableOnThisPlatform(platform: string): boolean {
  return platform === 'ios' || platform === 'android';
}

export function persistableRemindersEnabled(
  requestedEnabled: boolean,
  platform: string,
): boolean {
  return remindersAvailableOnThisPlatform(platform) && requestedEnabled;
}
