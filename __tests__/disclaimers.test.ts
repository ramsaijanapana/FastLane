import { medicalDisclaimer, nutritionDisclaimer } from '../src/copy/disclaimers';

describe('disclaimers', () => {
  it('locks the exact not-medical-advice sentence', () => {
    expect(medicalDisclaimer).toBe(
      'FastLane provides general wellness information and is not medical advice.',
    );
  });

  it('locks the exact not-nutrition-advice estimate-only sentence', () => {
    expect(nutritionDisclaimer).toBe(
      'Calorie estimates are approximate and are not nutrition advice.',
    );
  });
});
