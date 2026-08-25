import { cloudAccountsEnabled } from '../src/config/releaseCapabilities';
import {
  deviceStatusLabel,
  primarySettingsTabLabel,
  shouldAllowCloudPull,
  shouldAllowCloudPush,
  shouldRestoreCloudSession,
  settingsPanelChipLabel,
  shouldShowAccountAuthForms,
  shouldShowApiEndpoint,
  shouldShowSocialToolbar,
} from '../src/config/cloudUi';

describe('cloudUi predicates when cloud accounts are disabled', () => {
  it('does not restore a stored session even when a JWT is present', () => {
    expect(shouldRestoreCloudSession(false, true)).toBe(false);
    expect(shouldRestoreCloudSession(false, false)).toBe(false);
  });

  it('does not allow pull even when ready with an auth session', () => {
    expect(shouldAllowCloudPull(false, true, true)).toBe(false);
    expect(shouldAllowCloudPull(false, false, false)).toBe(false);
  });

  it('does not allow push even when ready, signed in, and cloud-ready', () => {
    expect(shouldAllowCloudPush(false, true, true, true)).toBe(false);
    expect(shouldAllowCloudPush(false, false, false, false)).toBe(false);
  });

  it('hides social toolbar, account auth forms, and the API endpoint', () => {
    expect(shouldShowSocialToolbar(false)).toBe(false);
    expect(shouldShowAccountAuthForms(false)).toBe(false);
    expect(shouldShowApiEndpoint(false)).toBe(false);
  });

  it('uses on-device chrome labels instead of Offline, Cloud On, or Account', () => {
    expect(deviceStatusLabel(false)).toBe('On device');
    expect(deviceStatusLabel(false)).not.toBe('Offline');
    expect(deviceStatusLabel(false)).not.toBe('Cloud On');
    expect(primarySettingsTabLabel(false)).toBe('Settings');
    expect(primarySettingsTabLabel(false)).not.toBe('Account');
    expect(settingsPanelChipLabel(false)).toBe('Device');
    expect(settingsPanelChipLabel(false)).not.toBe('Account');
  });
});

describe('cloudUi predicates when cloud accounts are enabled', () => {
  it('inverts restore, chrome, and labels without mutating the production constant', () => {
    expect(cloudAccountsEnabled).toBe(false);

    expect(shouldRestoreCloudSession(true, true)).toBe(true);
    expect(shouldShowSocialToolbar(true)).toBe(true);
    expect(shouldShowAccountAuthForms(true)).toBe(true);
    expect(shouldShowApiEndpoint(true)).toBe(true);
    expect(deviceStatusLabel(true)).toBe('Cloud On');
    expect(primarySettingsTabLabel(true)).toBe('Account');
    expect(settingsPanelChipLabel(true)).toBe('Account');

    expect(cloudAccountsEnabled).toBe(false);
  });

  it('allows pull only when ready and an auth session exists', () => {
    expect(shouldAllowCloudPull(true, true, true)).toBe(true);
    expect(shouldAllowCloudPull(true, false, true)).toBe(false);
    expect(shouldAllowCloudPull(true, true, false)).toBe(false);
  });

  it('allows push only when ready, signed in, and cloud-ready', () => {
    expect(shouldAllowCloudPush(true, true, true, true)).toBe(true);
    expect(shouldAllowCloudPush(true, false, true, true)).toBe(false);
    expect(shouldAllowCloudPush(true, true, false, true)).toBe(false);
    expect(shouldAllowCloudPush(true, true, true, false)).toBe(false);
  });

  it('still refuses restore when there is no stored session', () => {
    expect(shouldRestoreCloudSession(true, false)).toBe(false);
  });
});
