import {
  cloudAccountsEnabled,
  openFoodFactsLookupEnabled,
} from '../src/config/releaseCapabilities';

// Fail typecheck (queued) if either export widens to boolean or becomes true.
const cloudAccountsStayDisabled: false = cloudAccountsEnabled;
const openFoodFactsLookupStayDisabled: false = openFoodFactsLookupEnabled;

describe('releaseCapabilities', () => {
  it('keeps cloudAccountsEnabled a compile-time false literal', () => {
    expect(cloudAccountsEnabled).toBe(false);
    expect(cloudAccountsStayDisabled).toBe(false);
  });

  it('keeps openFoodFactsLookupEnabled a compile-time false literal', () => {
    expect(openFoodFactsLookupEnabled).toBe(false);
    expect(openFoodFactsLookupStayDisabled).toBe(false);
  });
});
