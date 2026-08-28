import { persistableRemindersEnabled } from '../config/remindersSupport';

export function beginDestructiveLocalWrite<T>(
  persistStateRef: { current: T },
  persistGenerationRef: { current: number },
  next: T,
): T {
  persistStateRef.current = next;
  persistGenerationRef.current += 1;
  return next;
}

export function stalePersistMustRewrite(
  startedGeneration: number,
  currentGeneration: number,
): boolean {
  return startedGeneration !== currentGeneration;
}

export function reminderScheduleForImportedSettings(
  remindersEnabled: boolean,
  reminderHour: number,
  platform: string,
): { enabled: boolean; hour: number } {
  return {
    enabled: persistableRemindersEnabled(remindersEnabled, platform),
    hour: reminderHour,
  };
}
