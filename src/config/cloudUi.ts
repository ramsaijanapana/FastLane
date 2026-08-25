/**
 * Pure cloud/session chrome and effect predicates.
 * Callers pass the cloud capability as an explicit boolean (production
 * `cloudAccountsEnabled`, or a test value). This module does not import,
 * mutate, or override Task 1's production constant.
 */

export function shouldRestoreCloudSession(
  cloudAccountsEnabled: boolean,
  hasStoredSession: boolean,
): boolean {
  return cloudAccountsEnabled && hasStoredSession;
}

export function shouldAllowCloudPull(
  cloudAccountsEnabled: boolean,
  ready: boolean,
  hasAuthSession: boolean,
): boolean {
  return cloudAccountsEnabled && ready && hasAuthSession;
}

export function shouldAllowCloudPush(
  cloudAccountsEnabled: boolean,
  ready: boolean,
  hasAuthSession: boolean,
  cloudReady: boolean,
): boolean {
  return cloudAccountsEnabled && ready && hasAuthSession && cloudReady;
}

export function shouldShowSocialToolbar(cloudAccountsEnabled: boolean): boolean {
  return cloudAccountsEnabled;
}

export function shouldShowAccountAuthForms(
  cloudAccountsEnabled: boolean,
): boolean {
  return cloudAccountsEnabled;
}

export function shouldShowApiEndpoint(cloudAccountsEnabled: boolean): boolean {
  return cloudAccountsEnabled;
}

export function deviceStatusLabel(
  cloudAccountsEnabled: boolean,
): 'On device' | 'Cloud On' {
  return cloudAccountsEnabled ? 'Cloud On' : 'On device';
}

export function primarySettingsTabLabel(
  cloudAccountsEnabled: boolean,
): 'Settings' | 'Account' {
  return cloudAccountsEnabled ? 'Account' : 'Settings';
}

export function settingsPanelChipLabel(
  cloudAccountsEnabled: boolean,
): 'Device' | 'Account' {
  return cloudAccountsEnabled ? 'Account' : 'Device';
}
