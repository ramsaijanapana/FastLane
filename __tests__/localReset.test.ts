import {
  DEFAULT_SETTINGS,
  LEGACY_STORAGE_KEY,
  STORAGE_KEY,
} from '../src/constants';
import {
  confirmDestructiveEdit,
  createDestructiveConfirmButtons,
} from '../src/services/destructiveConfirm';
import {
  createDefaultAppState,
  localResetConfirmSpec,
  migrateAppState,
  resetLocalAppState,
} from '../src/utils';

const FORBIDDEN_COPY = /support@|mailto:|approved|legal|https?:\/\//i;

const collectCopy = (spec: {
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
}) => `${spec.title} ${spec.message} ${spec.cancelLabel} ${spec.confirmLabel}`;

const createMemoryStorage = (initial: Record<string, string> = {}) => {
  const store = { ...initial };
  const calls: Array<[string, string, string?]> = [];

  return {
    store,
    calls,
    async removeItem(key: string) {
      calls.push(['removeItem', key]);
      delete store[key];
    },
    async setItem(key: string, value: string) {
      calls.push(['setItem', key, value]);
      store[key] = value;
    },
  };
};

describe('createDefaultAppState', () => {
  it('returns a value equal to migrated defaults', () => {
    const now = 1_700_000_000_000;
    const created = createDefaultAppState(now);
    const migrated = migrateAppState({ lastUpdatedAt: now });

    expect(created).toEqual(migrated);
    expect(created.settings).toEqual(DEFAULT_SETTINGS);
    expect(created.settings.displayName).toBe(DEFAULT_SETTINGS.displayName);
    expect(created.settings.defaultFastGoalHours).toBe(
      DEFAULT_SETTINGS.defaultFastGoalHours,
    );
    expect(created.settings.dailyWaterGoalMl).toBe(
      DEFAULT_SETTINGS.dailyWaterGoalMl,
    );
    expect(created.settings.dailyCalorieGoal).toBe(
      DEFAULT_SETTINGS.dailyCalorieGoal,
    );
    expect(created.settings.weeklyFastGoal).toBe(DEFAULT_SETTINGS.weeklyFastGoal);
    expect(created.settings.themeKey).toBe(DEFAULT_SETTINGS.themeKey);
    expect(created.activeFast).toBeNull();
    expect(created.fastHistory).toEqual([]);
    expect(created.meals).toEqual([]);
    expect(created.waterEntries).toEqual([]);
    expect(created.xp).toBe(0);
  });

  it('does not include an auth token or server fields', () => {
    const created = createDefaultAppState(1_700_000_000_000);
    const serialized = JSON.stringify(created);

    expect(created).not.toHaveProperty('token');
    expect(Object.keys(created).sort()).toEqual(
      [
        'activeFast',
        'fastHistory',
        'lastUpdatedAt',
        'meals',
        'settings',
        'waterEntries',
        'xp',
      ].sort(),
    );
    expect(serialized).not.toMatch(/token|authorization|bearer/i);
    expect(serialized).not.toMatch(/https?:\/\//i);
  });
});

describe('local reset confirmation', () => {
  it('locks clear-data title and message on this device', () => {
    const spec = localResetConfirmSpec();

    expect(spec).toEqual({
      title: 'Clear data on this device?',
      message:
        'This resets display name, goals, theme, and all tracking stored on this device to defaults. This cannot be undone.',
      cancelLabel: 'Cancel',
      confirmLabel: 'Clear data',
    });
    expect(collectCopy(spec)).not.toMatch(FORBIDDEN_COPY);
  });

  it('does not wipe storage when cancel is pressed', async () => {
    const dirty = JSON.stringify({
      xp: 42,
      settings: { displayName: 'Ada', themeKey: 'ocean' },
    });
    const legacyDirty = JSON.stringify({ xp: 7, settings: { displayName: 'V1' } });
    const storage = createMemoryStorage({
      [STORAGE_KEY]: dirty,
      [LEGACY_STORAGE_KEY]: legacyDirty,
    });
    let resets = 0;
    let reminderSideEffects = 0;

    const buttons = createDestructiveConfirmButtons(
      localResetConfirmSpec(),
      () => {
        resets += 1;
        reminderSideEffects += 1;
        void resetLocalAppState(storage);
      },
    );
    const cancel = buttons.find((button) => button.style === 'cancel');

    cancel?.onPress?.();
    cancel?.onPress?.();

    expect(cancel?.text).toBe('Cancel');
    expect(resets).toBe(0);
    expect(reminderSideEffects).toBe(0);
    expect(storage.calls).toEqual([]);
    expect(storage.store[STORAGE_KEY]).toBe(dirty);
    expect(storage.store[LEGACY_STORAGE_KEY]).toBe(legacyDirty);
  });

  it('reuses Task 7 confirmation so confirm owns a single local reset', async () => {
    const dirty = JSON.stringify({ xp: 99, meals: [{ id: 'm1' }] });
    const legacyDirty = JSON.stringify({ xp: 3, meals: [{ id: 'legacy' }] });
    const storage = createMemoryStorage({
      [STORAGE_KEY]: dirty,
      [LEGACY_STORAGE_KEY]: legacyDirty,
    });
    const next = createDefaultAppState(1_700_000_000_000);
    let presentedTitle = '';
    let presentedButtons: Array<{
      text: string;
      style?: string;
      onPress?: () => void;
    }> = [];
    let finished: Promise<unknown> | undefined;
    let reminderSideEffects = 0;

    confirmDestructiveEdit(
      localResetConfirmSpec(),
      () => {
        reminderSideEffects += 1;
        finished = resetLocalAppState(storage, next);
      },
      (title, _message, buttons) => {
        presentedTitle = title;
        presentedButtons = buttons ?? [];
      },
    );

    expect(presentedTitle).toBe('Clear data on this device?');
    expect(storage.store[STORAGE_KEY]).toBe(dirty);
    expect(storage.store[LEGACY_STORAGE_KEY]).toBe(legacyDirty);
    expect(finished).toBeUndefined();
    expect(reminderSideEffects).toBe(0);

    presentedButtons.find((button) => button.style === 'cancel')?.onPress?.();
    expect(storage.store[STORAGE_KEY]).toBe(dirty);
    expect(storage.store[LEGACY_STORAGE_KEY]).toBe(legacyDirty);
    expect(storage.calls).toEqual([]);
    expect(reminderSideEffects).toBe(0);

    const confirm = presentedButtons.find(
      (button) => button.style === 'destructive',
    );
    confirm?.onPress?.();
    confirm?.onPress?.();
    expect(confirm?.text).toBe('Clear data');

    await finished;

    expect(JSON.parse(storage.store[STORAGE_KEY])).toEqual(next);
    expect(storage.store[LEGACY_STORAGE_KEY]).toBeUndefined();
  });
});

describe('resetLocalAppState', () => {
  it('overwrites STORAGE_KEY before removing LEGACY_STORAGE_KEY', async () => {
    const dirty = JSON.stringify({
      xp: 80,
      settings: {
        displayName: 'Ada',
        themeKey: 'ocean',
        defaultFastGoalHours: 20,
      },
      meals: [{ id: 'm1', name: 'Kept', timestamp: 1 }],
    });
    const legacyDirty = JSON.stringify({
      xp: 11,
      settings: { displayName: 'Legacy Ada' },
    });
    const storage = createMemoryStorage({
      [STORAGE_KEY]: dirty,
      [LEGACY_STORAGE_KEY]: legacyDirty,
    });
    const next = createDefaultAppState(1_700_000_000_000);
    const payload = JSON.stringify(next);

    const result = await resetLocalAppState(storage, next);

    expect(result).toEqual(next);
    expect(storage.calls[0]).toEqual(['setItem', STORAGE_KEY, payload]);
    expect(storage.calls[1]).toEqual(['removeItem', LEGACY_STORAGE_KEY]);
    expect(storage.calls).toHaveLength(2);
    expect(
      storage.calls.some(
        (call) => call[0] === 'removeItem' && call[1] === STORAGE_KEY,
      ),
    ).toBe(false);
    expect(
      storage.calls.findIndex(
        (call) => call[0] === 'setItem' && call[1] === STORAGE_KEY,
      ),
    ).toBeLessThan(
      storage.calls.findIndex(
        (call) => call[0] === 'removeItem' && call[1] === LEGACY_STORAGE_KEY,
      ),
    );
    expect(JSON.parse(String(storage.calls[0]?.[2]))).toEqual(next);
    expect(JSON.parse(storage.store[STORAGE_KEY])).toEqual(next);
    expect(storage.store[LEGACY_STORAGE_KEY]).toBeUndefined();
    expect(JSON.parse(storage.store[STORAGE_KEY]).settings).toEqual(
      DEFAULT_SETTINGS,
    );
    expect(JSON.parse(storage.store[STORAGE_KEY]).settings.displayName).toBe(
      DEFAULT_SETTINGS.displayName,
    );
    expect(JSON.parse(storage.store[STORAGE_KEY]).settings.themeKey).toBe(
      DEFAULT_SETTINGS.themeKey,
    );
    expect(JSON.parse(storage.store[STORAGE_KEY]).meals).toEqual([]);
    expect(JSON.parse(storage.store[STORAGE_KEY]).xp).toBe(0);
    expect(storage.store[STORAGE_KEY]).not.toMatch(/token/i);
  });

  it('does not delete legacy or the current key when the current write fails', async () => {
    const dirty = JSON.stringify({ xp: 80, settings: { displayName: 'Ada' } });
    const legacyDirty = JSON.stringify({ xp: 11, settings: { displayName: 'V1' } });
    const store: Record<string, string> = {
      [STORAGE_KEY]: dirty,
      [LEGACY_STORAGE_KEY]: legacyDirty,
    };
    const calls: Array<[string, string, string?]> = [];
    const storage = {
      store,
      calls,
      async removeItem(key: string) {
        calls.push(['removeItem', key]);
        delete store[key];
      },
      async setItem(key: string, value: string) {
        calls.push(['setItem', key, value]);
        throw new Error('write failed');
      },
    };
    const next = createDefaultAppState(1_700_000_000_000);

    await expect(resetLocalAppState(storage, next)).rejects.toThrow(
      'write failed',
    );

    expect(calls[0]).toEqual(['setItem', STORAGE_KEY, JSON.stringify(next)]);
    expect(calls.some((call) => call[0] === 'removeItem')).toBe(false);
    expect(
      calls.some((call) => call[0] === 'removeItem' && call[1] === STORAGE_KEY),
    ).toBe(false);
    expect(store[STORAGE_KEY]).toBe(dirty);
    expect(store[LEGACY_STORAGE_KEY]).toBe(legacyDirty);
  });
});
