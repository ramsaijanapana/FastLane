import { openFoodFactsLookupEnabled } from '../src/config/releaseCapabilities';
import {
  getMealPrefillFromScan,
  lookupProductFromBarcode,
} from '../src/services/foodLookup';

const LOCAL_BARCODE_FALLBACK = {
  name: '12345678',
  note: 'Scanned from ean8.',
};

const TEST_CONTACT_USER_AGENT =
  'FastLane/0.0 (task-05-barcode-gate@example.invalid)';

const PRODUCT_RESPONSE = {
  product: {
    product_name: 'Sparkling Water',
    brands: 'Clear Spring',
    quantity: '330 ml',
    nutriments: {
      'energy-kcal_serving': 0,
    },
  },
};

const mockFetchResolved = (value: {
  ok: boolean;
  json: () => Promise<unknown>;
}) =>
  jest.spyOn(global, 'fetch').mockResolvedValue(value as Response);

describe('getMealPrefillFromScan production / default-off path', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('does not fetch and returns the local barcode fallback when lookup is off', async () => {
    const fetchMock = jest.spyOn(global, 'fetch');

    const result = await getMealPrefillFromScan('12345678', 'ean8');

    expect(openFoodFactsLookupEnabled).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toEqual(LOCAL_BARCODE_FALLBACK);
  });

  it('falls back to readable QR text when lookup is not needed', async () => {
    const fetchMock = jest.spyOn(global, 'fetch');

    const result = await getMealPrefillFromScan('Protein shake', 'qr');

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toEqual({
      name: 'Protein shake',
      note: 'Scanned from qr.',
    });
  });
});

describe('lookupProductFromBarcode true-path seam', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('sends one Open Food Facts request with a caller-provided contact User-Agent', async () => {
    expect(openFoodFactsLookupEnabled).toBe(false);

    const fetchMock = mockFetchResolved({
      ok: true,
      json: async () => PRODUCT_RESPONSE,
    });

    const result = await lookupProductFromBarcode('12345678', {
      contactUserAgent: TEST_CONTACT_USER_AGENT,
    });

    expect(openFoodFactsLookupEnabled).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];
    const headerRecord =
      init?.headers && !Array.isArray(init.headers) && !(init.headers instanceof Headers)
        ? (init.headers as Record<string, string>)
        : undefined;

    expect(String(url)).toBe(
      'https://world.openfoodfacts.org/api/v2/product/12345678.json?fields=product_name,brands,quantity,serving_size,nutriments',
    );
    expect(headerRecord).toEqual({
      Accept: 'application/json',
      'User-Agent': TEST_CONTACT_USER_AGENT,
    });

    const requestWire = `${String(url)} ${JSON.stringify(init ?? {})}`;
    expect(requestWire).not.toMatch(/protein shake|meal text/i);
    expect(requestWire).not.toMatch(/fastHistory|fastingHours|\bfasting\b/i);
    expect(requestWire).not.toMatch(/Authorization|Bearer |\bauthSession\b|\btoken\b/i);
    expect(requestWire).not.toMatch(/\bsession(?:Id|ID)?\b/i);

    expect(result?.name).toBe('Sparkling Water');
    expect(result?.calories).toBe(0);
    expect(result?.note).toContain('Brand: Clear Spring.');
    expect(result?.note).toContain('Barcode: 12345678.');
    expect(result?.note).toContain('Open Food Facts');
    expect(result?.note).not.toMatch(/https?:\/\//);
  });

  it('does not fetch when the User-Agent is blank', async () => {
    const fetchMock = jest.spyOn(global, 'fetch');

    await expect(
      lookupProductFromBarcode('12345678', { contactUserAgent: '   ' }),
    ).resolves.toBeNull();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not fetch when the User-Agent has no contact', async () => {
    const fetchMock = jest.spyOn(global, 'fetch');

    await expect(
      lookupProductFromBarcode('12345678', {
        contactUserAgent: 'FastLane/0.0',
      }),
    ).resolves.toBeNull();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not put meal text on the network when the value is not a barcode', async () => {
    const fetchMock = jest.spyOn(global, 'fetch');

    await expect(
      lookupProductFromBarcode('Protein shake', {
        contactUserAgent: TEST_CONTACT_USER_AGENT,
      }),
    ).resolves.toBeNull();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns null after one failed fetch without retrying', async () => {
    const fetchMock = jest
      .spyOn(global, 'fetch')
      .mockRejectedValue(new Error('network unavailable'));

    await expect(
      lookupProductFromBarcode('12345678', {
        contactUserAgent: TEST_CONTACT_USER_AGENT,
      }),
    ).resolves.toBeNull();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns null after one non-OK response without retrying', async () => {
    const fetchMock = mockFetchResolved({
      ok: false,
      json: async () => PRODUCT_RESPONSE,
    });

    await expect(
      lookupProductFromBarcode('12345678', {
        contactUserAgent: TEST_CONTACT_USER_AGENT,
      }),
    ).resolves.toBeNull();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns null after one malformed body without retrying', async () => {
    const fetchMock = mockFetchResolved({
      ok: true,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    });

    await expect(
      lookupProductFromBarcode('12345678', {
        contactUserAgent: TEST_CONTACT_USER_AGENT,
      }),
    ).resolves.toBeNull();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns null when the payload has no product name', async () => {
    const fetchMock = mockFetchResolved({
      ok: true,
      json: async () => ({ status: 0 }),
    });

    await expect(
      lookupProductFromBarcode('12345678', {
        contactUserAgent: TEST_CONTACT_USER_AGENT,
      }),
    ).resolves.toBeNull();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('getMealPrefillFromScan injected true path', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('keeps the local barcode when the injected seam cannot contact or look up', async () => {
    expect(openFoodFactsLookupEnabled).toBe(false);

    const blankAgentFetch = jest.spyOn(global, 'fetch');
    const blankAgentResult = await getMealPrefillFromScan('12345678', 'ean8', {
      lookupEnabled: true,
      contactUserAgent: '',
    });

    expect(blankAgentFetch).not.toHaveBeenCalled();
    expect(blankAgentResult).toEqual(LOCAL_BARCODE_FALLBACK);
    blankAgentFetch.mockRestore();

    const failedFetch = jest
      .spyOn(global, 'fetch')
      .mockRejectedValue(new Error('network unavailable'));
    const failedResult = await getMealPrefillFromScan('12345678', 'ean8', {
      lookupEnabled: true,
      contactUserAgent: TEST_CONTACT_USER_AGENT,
    });

    expect(failedFetch).toHaveBeenCalledTimes(1);
    expect(failedResult).toEqual(LOCAL_BARCODE_FALLBACK);
    expect(openFoodFactsLookupEnabled).toBe(false);
  });

  it('uses the seam result without flipping the production constant', async () => {
    const fetchMock = mockFetchResolved({
      ok: true,
      json: async () => PRODUCT_RESPONSE,
    });

    const result = await getMealPrefillFromScan('12345678', 'ean8', {
      lookupEnabled: true,
      contactUserAgent: TEST_CONTACT_USER_AGENT,
    });

    expect(openFoodFactsLookupEnabled).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.name).toBe('Sparkling Water');
    expect(result.note).toContain('Open Food Facts');
  });
});
