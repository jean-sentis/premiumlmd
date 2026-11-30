import { describe, expect, test } from 'bun:test';
import { sellerPostalAtElapsed } from '../src/lib/seller-postal-demo';

describe('Saisie du code postal vendeur fictif', () => {
  test('Le champ reste vide pendant deux secondes', () => {
    expect(sellerPostalAtElapsed(0)).toBe('');
    expect(sellerPostalAtElapsed(1999)).toBe('');
    expect(sellerPostalAtElapsed(2000)).toBe('2');
  });
  test('Le code 20 000 est ensuite saisi progressivement', () => {
    expect(sellerPostalAtElapsed(2120)).toBe('20');
    expect(sellerPostalAtElapsed(2240)).toBe('20 ');
    expect(sellerPostalAtElapsed(2600)).toBe('20 000');
    expect(sellerPostalAtElapsed(5000)).toBe('20 000');
  });
});