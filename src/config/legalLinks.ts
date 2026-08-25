/**
 * Empty-safe Privacy Policy and Terms of Use configuration slots.
 * Production destinations stay exact empty strings until an external
 * legal decision supplies them. This module does not invent URLs,
 * read environment variables, or mutate the production constants.
 *
 * A candidate is selectable only after trim when it parses as an
 * absolute HTTPS URL with a non-empty hostname.
 */

export const privacyPolicyUrl = '';
export const termsOfUseUrl = '';

export function renderableLegalUrl(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.hostname.length === 0) {
      return null;
    }
    return trimmed;
  } catch {
    return null;
  }
}

export function visibleLegalLinks(
  candidates: {
    privacyPolicyUrl: unknown;
    termsOfUseUrl: unknown;
  } = {
    privacyPolicyUrl,
    termsOfUseUrl,
  },
): Array<{ label: 'Privacy Policy' | 'Terms of Use'; url: string }> {
  const links: Array<{ label: 'Privacy Policy' | 'Terms of Use'; url: string }> =
    [];

  const privacy = renderableLegalUrl(candidates.privacyPolicyUrl);
  if (privacy) {
    links.push({ label: 'Privacy Policy', url: privacy });
  }

  const terms = renderableLegalUrl(candidates.termsOfUseUrl);
  if (terms) {
    links.push({ label: 'Terms of Use', url: terms });
  }

  return links;
}
