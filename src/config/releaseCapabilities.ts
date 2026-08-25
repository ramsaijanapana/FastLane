/**
 * Compile-time release capability flags for the local-first v1 store binary.
 * Literal `false` constants only. Do not add environment-variable fallbacks
 * or runtime toggles.
 */

/**
 * Cloud accounts, Sign In, social login, and sync stay false until a later
 * phase has an HTTPS API, account deletion, durable storage, and legal
 * authority.
 */
export const cloudAccountsEnabled = false;

/**
 * Open Food Facts network lookup stays false until the later phase has a
 * contact User-Agent, attribution, and privacy disclosure.
 */
export const openFoodFactsLookupEnabled = false;
