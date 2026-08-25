import {
  privacyPolicyUrl,
  renderableLegalUrl,
  termsOfUseUrl,
  visibleLegalLinks,
} from '../src/config/legalLinks';

// Fail typecheck (queued) if either production slot widens or becomes non-empty.
const privacyPolicyUrlStaysEmpty: '' = privacyPolicyUrl;
const termsOfUseUrlStaysEmpty: '' = termsOfUseUrl;

const TEST_PRIVACY_URL = 'https://example.com/privacy';
const TEST_TERMS_URL = 'https://example.com/terms';

describe('production legal link slots', () => {
  it('keeps Privacy Policy and Terms of Use as exact empty strings', () => {
    expect(privacyPolicyUrl).toBe('');
    expect(termsOfUseUrl).toBe('');
    expect(privacyPolicyUrlStaysEmpty).toBe('');
    expect(termsOfUseUrlStaysEmpty).toBe('');
  });

  it('selects no links from the empty production constants', () => {
    expect(visibleLegalLinks()).toEqual([]);
    expect(
      visibleLegalLinks({
        privacyPolicyUrl,
        termsOfUseUrl,
      }),
    ).toEqual([]);
  });
});

describe('renderableLegalUrl', () => {
  it('returns the trimmed absolute HTTPS URL when it has a hostname', () => {
    expect(renderableLegalUrl(TEST_PRIVACY_URL)).toBe(TEST_PRIVACY_URL);
    expect(renderableLegalUrl(`  ${TEST_PRIVACY_URL}  `)).toBe(TEST_PRIVACY_URL);
    expect(renderableLegalUrl('HTTPS://example.com/privacy')).toBe(
      'HTTPS://example.com/privacy',
    );
    expect(renderableLegalUrl('https://user:pass@example.com/privacy')).toBe(
      'https://user:pass@example.com/privacy',
    );
  });

  it('rejects empty and whitespace values without throwing', () => {
    expect(() => renderableLegalUrl('')).not.toThrow();
    expect(() => renderableLegalUrl('   ')).not.toThrow();
    expect(() => renderableLegalUrl('\n\t')).not.toThrow();
    expect(renderableLegalUrl('')).toBeNull();
    expect(renderableLegalUrl('   ')).toBeNull();
    expect(renderableLegalUrl('\n\t')).toBeNull();
  });

  it('rejects relative, protocol-relative, and non-HTTPS values', () => {
    expect(renderableLegalUrl('/privacy')).toBeNull();
    expect(renderableLegalUrl('privacy')).toBeNull();
    expect(renderableLegalUrl('./terms')).toBeNull();
    expect(renderableLegalUrl('../terms')).toBeNull();
    expect(renderableLegalUrl('//example.com/privacy')).toBeNull();
    expect(renderableLegalUrl('http://example.com/privacy')).toBeNull();
  });

  it('rejects malformed, hostless, and username-only values', () => {
    expect(renderableLegalUrl('not a url')).toBeNull();
    expect(renderableLegalUrl('https://[')).toBeNull();
    expect(renderableLegalUrl('://example.com/privacy')).toBeNull();
    expect(renderableLegalUrl('https://')).toBeNull();
    expect(renderableLegalUrl('https:///privacy')).toBeNull();
    expect(renderableLegalUrl('https://user@')).toBeNull();
    expect(renderableLegalUrl('https://user:pass@')).toBeNull();
  });

  it('rejects collapsed-slash and backslash authorities that WHATWG would rewrite', () => {
    expect(renderableLegalUrl('https:///privacy')).toBeNull();
    expect(renderableLegalUrl('https:////example.com/privacy')).toBeNull();
    expect(renderableLegalUrl('HTTPS:///privacy')).toBeNull();
    expect(renderableLegalUrl('https:\\privacy')).toBeNull();
    expect(renderableLegalUrl('https:\\\\privacy')).toBeNull();
    expect(renderableLegalUrl('https://\\privacy')).toBeNull();
    expect(renderableLegalUrl('https://\\example.com/privacy')).toBeNull();
    expect(renderableLegalUrl('https:\\example.com/privacy')).toBeNull();
  });

  it('rejects non-string-like input without throwing', () => {
    const inputs: unknown[] = [
      null,
      undefined,
      0,
      1,
      false,
      true,
      {},
      [],
      { href: TEST_PRIVACY_URL },
      () => TEST_PRIVACY_URL,
    ];

    for (const input of inputs) {
      expect(() => renderableLegalUrl(input)).not.toThrow();
      expect(renderableLegalUrl(input)).toBeNull();
    }
  });
});

describe('visibleLegalLinks', () => {
  it('omits a slot whose candidate is not a renderable HTTPS URL', () => {
    expect(
      visibleLegalLinks({
        privacyPolicyUrl: '',
        termsOfUseUrl: '',
      }),
    ).toEqual([]);
    expect(
      visibleLegalLinks({
        privacyPolicyUrl: '   ',
        termsOfUseUrl: 'http://example.com/terms',
      }),
    ).toEqual([]);
  });

  it('selects only the Privacy Policy when that candidate is valid', () => {
    expect(privacyPolicyUrl).toBe('');
    expect(termsOfUseUrl).toBe('');

    expect(
      visibleLegalLinks({
        privacyPolicyUrl: `  ${TEST_PRIVACY_URL}  `,
        termsOfUseUrl: '',
      }),
    ).toEqual([{ label: 'Privacy Policy', url: TEST_PRIVACY_URL }]);

    expect(privacyPolicyUrl).toBe('');
    expect(termsOfUseUrl).toBe('');
  });

  it('selects only the Terms of Use when that candidate is valid', () => {
    expect(
      visibleLegalLinks({
        privacyPolicyUrl: '/privacy',
        termsOfUseUrl: TEST_TERMS_URL,
      }),
    ).toEqual([{ label: 'Terms of Use', url: TEST_TERMS_URL }]);
  });

  it('selects both slots when both candidates are valid HTTPS URLs', () => {
    expect(
      visibleLegalLinks({
        privacyPolicyUrl: TEST_PRIVACY_URL,
        termsOfUseUrl: TEST_TERMS_URL,
      }),
    ).toEqual([
      { label: 'Privacy Policy', url: TEST_PRIVACY_URL },
      { label: 'Terms of Use', url: TEST_TERMS_URL },
    ]);
    expect(privacyPolicyUrl).toBe('');
    expect(termsOfUseUrl).toBe('');
  });
});
