import { openFoodFactsLookupEnabled } from '../config/releaseCapabilities';

type OpenFoodFactsResponse = {
  status?: number;
  product?: {
    product_name?: string;
    brands?: string;
    quantity?: string;
    serving_size?: string;
    nutriments?: Record<string, unknown>;
  };
};

export type ScannedMealPrefill = {
  name: string;
  calories?: number;
  note?: string;
};

export type BarcodeLookupOptions = {
  contactUserAgent: string;
};

export type MealPrefillLookupOverride = {
  lookupEnabled: boolean;
  contactUserAgent?: string;
};

const OPEN_FOOD_FACTS_API = 'https://world.openfoodfacts.org/api/v2/product';
const OPEN_FOOD_FACTS_FIELDS =
  'product_name,brands,quantity,serving_size,nutriments';
const CONTACT_EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const CONTACT_URL = /https?:\/\/\S+/i;

const isLikelyProductBarcode = (value: string) => /^\d{8,14}$/.test(value);

const hasContactUserAgent = (value: string | undefined) => {
  const trimmed = value?.trim() ?? '';

  if (!trimmed) {
    return false;
  }

  return CONTACT_EMAIL.test(trimmed) || CONTACT_URL.test(trimmed);
};

const asFiniteNumber = (value: unknown) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value.replace(',', '.'));

    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }

  return undefined;
};

const parseQuantityAmount = (value: string | undefined) => {
  if (!value) {
    return undefined;
  }

  const match = value.match(/(\d+(?:[.,]\d+)?)\s*(g|ml)\b/i);

  if (!match) {
    return undefined;
  }

  const amount = Number.parseFloat(match[1].replace(',', '.'));

  return Number.isFinite(amount) ? amount : undefined;
};

const getCaloriesFromProduct = (product: OpenFoodFactsResponse['product']) => {
  const nutriments = product?.nutriments ?? {};
  const servingCalories = asFiniteNumber(nutriments['energy-kcal_serving']);

  if (servingCalories !== undefined) {
    return {
      calories: Math.round(servingCalories),
      noteSuffix: 'Calories filled from the listed serving.',
    };
  }

  const perHundredCalories = asFiniteNumber(nutriments['energy-kcal_100g']);
  const quantityAmount =
    parseQuantityAmount(product?.serving_size) ?? parseQuantityAmount(product?.quantity);

  if (perHundredCalories !== undefined && quantityAmount !== undefined) {
    return {
      calories: Math.round((perHundredCalories * quantityAmount) / 100),
      noteSuffix: 'Calories estimated from package quantity.',
    };
  }

  return {
    calories: undefined,
    noteSuffix: undefined,
  };
};

const buildFallbackPrefill = (data: string, type: string): ScannedMealPrefill => {
  const trimmed = data.trim();
  const compactText = trimmed.replace(/\s+/g, ' ');
  const looksLikeShortLabel =
    compactText.length > 0 &&
    compactText.length <= 48 &&
    !/^https?:\/\//i.test(compactText);

  return {
    name: looksLikeShortLabel ? compactText : 'Scanned item',
    note:
      looksLikeShortLabel
        ? `Scanned from ${type}.`
        : `Scanned ${type}: ${compactText || 'No data available.'}`,
  };
};

export const lookupProductFromBarcode = async (
  barcode: string,
  options: BarcodeLookupOptions,
): Promise<ScannedMealPrefill | null> => {
  if (!isLikelyProductBarcode(barcode) || !hasContactUserAgent(options.contactUserAgent)) {
    return null;
  }

  try {
    const response = await fetch(
      `${OPEN_FOOD_FACTS_API}/${encodeURIComponent(barcode)}.json?fields=${OPEN_FOOD_FACTS_FIELDS}`,
      {
        headers: {
          Accept: 'application/json',
          'User-Agent': options.contactUserAgent.trim(),
        },
      },
    );

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as OpenFoodFactsResponse;
    const product = payload.product;
    const productName = product?.product_name?.trim();

    if (!productName) {
      return null;
    }

    const calories = getCaloriesFromProduct(product);
    const brand = product?.brands?.trim();
    const quantity = product?.quantity?.trim();
    const noteParts = [
      brand ? `Brand: ${brand}.` : null,
      quantity ? `Pack: ${quantity}.` : null,
      calories.noteSuffix ?? null,
      `Barcode: ${barcode}.`,
      'Product data from Open Food Facts.',
    ].filter((part): part is string => Boolean(part));

    return {
      name: productName,
      calories: calories.calories,
      note: noteParts.join(' '),
    };
  } catch {
    return null;
  }
};

export const getMealPrefillFromScan = async (
  rawData: string,
  rawType: string,
  override?: MealPrefillLookupOverride,
): Promise<ScannedMealPrefill> => {
  const data = rawData.trim();
  const type = rawType.trim() || 'code';

  if (!data) {
    return {
      name: 'Scanned item',
      note: 'The code was detected, but it did not include readable text.',
    };
  }

  const lookupEnabled = override?.lookupEnabled ?? openFoodFactsLookupEnabled;
  const localFallback = buildFallbackPrefill(data, type);

  if (!isLikelyProductBarcode(data) || !lookupEnabled) {
    return localFallback;
  }

  const lookedUp = await lookupProductFromBarcode(data, {
    contactUserAgent: override?.contactUserAgent ?? '',
  });

  return lookedUp ?? localFallback;
};
