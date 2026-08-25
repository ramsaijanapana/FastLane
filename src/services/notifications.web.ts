export const ensureReminderPermissions = async () => ({ granted: false });

export const syncReminderSchedule = async (enabled: boolean, _hour: number) => {
  if (!enabled) {
    return true;
  }

  return false;
};
