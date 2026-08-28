import { DEFAULT_SETTINGS } from '../src/constants';
import {
  persistableRemindersEnabled,
  remindersAvailableOnThisPlatform,
  remindersUnsupportedCopy,
  REMINDER_HOUR_OPTIONS,
} from '../src/config/remindersSupport';
import {
  ensureReminderPermissions,
  syncReminderSchedule,
} from '../src/services/notifications.web';

describe('remindersAvailableOnThisPlatform', () => {
  it('is false on web and true on iOS and Android', () => {
    expect(remindersAvailableOnThisPlatform('web')).toBe(false);
    expect(remindersAvailableOnThisPlatform('ios')).toBe(true);
    expect(remindersAvailableOnThisPlatform('android')).toBe(true);
  });

  it('is false for any other injected platform string', () => {
    expect(remindersAvailableOnThisPlatform('windows')).toBe(false);
    expect(remindersAvailableOnThisPlatform('macos')).toBe(false);
    expect(remindersAvailableOnThisPlatform('')).toBe(false);
  });
});

describe('persistableRemindersEnabled', () => {
  it('coerces imported or requested Reminder On to false on unsupported platforms', () => {
    expect(persistableRemindersEnabled(true, 'web')).toBe(false);
    expect(persistableRemindersEnabled(true, 'windows')).toBe(false);
    expect(persistableRemindersEnabled(false, 'web')).toBe(false);
  });

  it('keeps an explicit Reminder On on iOS and Android', () => {
    expect(persistableRemindersEnabled(true, 'ios')).toBe(true);
    expect(persistableRemindersEnabled(true, 'android')).toBe(true);
    expect(persistableRemindersEnabled(false, 'ios')).toBe(false);
    expect(persistableRemindersEnabled(false, 'android')).toBe(false);
  });
});

describe('reminders unsupported copy', () => {
  it('says reminders are available on iPhone and Android only', () => {
    expect(remindersUnsupportedCopy).toBe(
      'Reminders are available on iPhone and Android only.',
    );
    expect(remindersUnsupportedCopy).not.toMatch(/support@|mailto:|approved|legal/i);
  });
});

describe('web notification functions', () => {
  it('fail closed without requesting permission or scheduling', async () => {
    await expect(ensureReminderPermissions()).resolves.toEqual({
      granted: false,
    });
    await expect(syncReminderSchedule(true, 8)).resolves.toBe(false);
    await expect(syncReminderSchedule(false, 12)).resolves.toBe(true);
  });
});

describe('REMINDER_HOUR_OPTIONS', () => {
  it('includes the default reminder hour so On+Save can select the scheduled hour', () => {
    expect(REMINDER_HOUR_OPTIONS).toEqual([8, 12, 18, 19, 21]);
    expect(REMINDER_HOUR_OPTIONS).toContain(DEFAULT_SETTINGS.reminderHour);
    expect(DEFAULT_SETTINGS.reminderHour).toBe(19);
  });
});
