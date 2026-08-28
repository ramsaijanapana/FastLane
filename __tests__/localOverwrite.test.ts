import { persistableRemindersEnabled } from '../src/config/remindersSupport';
import {
  beginDestructiveLocalWrite,
  reminderScheduleForImportedSettings,
  stalePersistMustRewrite,
} from '../src/services/localOverwrite';

describe('beginDestructiveLocalWrite', () => {
  it('assigns next state and increments the persist generation before any storage write', () => {
    const persistStateRef = { current: { label: 'A' } };
    const persistGenerationRef = { current: 0 };
    const next = { label: 'B' };

    const returned = beginDestructiveLocalWrite(
      persistStateRef,
      persistGenerationRef,
      next,
    );

    expect(returned).toBe(next);
    expect(persistStateRef.current).toBe(next);
    expect(persistGenerationRef.current).toBe(1);
  });
});

describe('stalePersistMustRewrite', () => {
  it('rewrites when a later destructive write bumped generation', () => {
    expect(stalePersistMustRewrite(0, 1)).toBe(true);
    expect(stalePersistMustRewrite(0, 0)).toBe(false);
    expect(stalePersistMustRewrite(1, 1)).toBe(false);
  });
});

describe('reminderScheduleForImportedSettings', () => {
  it('cancels native reminders when the imported backup has them off', () => {
    expect(
      reminderScheduleForImportedSettings(false, 19, 'ios'),
    ).toEqual({ enabled: false, hour: 19 });
    expect(
      reminderScheduleForImportedSettings(false, 8, 'android'),
    ).toEqual({ enabled: false, hour: 8 });
  });

  it('keeps an imported Reminder On only on iOS and Android', () => {
    expect(
      reminderScheduleForImportedSettings(true, 21, 'ios'),
    ).toEqual({ enabled: true, hour: 21 });
    expect(
      reminderScheduleForImportedSettings(true, 12, 'android'),
    ).toEqual({ enabled: true, hour: 12 });
  });

  it('coerces imported Reminder On to disabled on web so enable is never scheduled', () => {
    expect(
      reminderScheduleForImportedSettings(true, 19, 'web'),
    ).toEqual({ enabled: false, hour: 19 });
    expect(persistableRemindersEnabled(true, 'web')).toBe(false);
  });
});
