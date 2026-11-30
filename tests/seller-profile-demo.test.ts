import { describe, expect, test } from 'bun:test';
import { getSellerDemoProfile, sellerContactComplete, sellerBankComplete } from '../src/lib/seller-profile-demo';

describe('Paramètres vendeur fictifs', () => {
  test('Mme Marchand n’est pas en indivision', () => {
    expect(getSellerDemoProfile('marchand').indivision).toBe(false);
    expect(getSellerDemoProfile('succession').indivision).toBe(true);
  });
  test('La newsletter reste facultative et désactivée initialement', () => {
    expect(getSellerDemoProfile('marchand').newsletter).toBe(false);
    expect(getSellerDemoProfile('succession').newsletter).toBe(false);
  });
  test('Les coordonnées complètes deviennent incomplètes si un champ essentiel manque', () => {
    const profile = getSellerDemoProfile('marchand');
    expect(sellerContactComplete(profile)).toBe(true);
    for (const key of ['firstName', 'lastName', 'email', 'phone', 'address', 'postalCode', 'city', 'country']) {
      expect(sellerContactComplete({ ...profile, [key]: ' ' })).toBe(false);
    }
    expect(sellerContactComplete({ ...profile, addressExtra: '' })).toBe(true);
  });
  test('Les coordonnées bancaires sont renseignées seulement avec titulaire, IBAN et BIC', () => {
    const profile = getSellerDemoProfile('marchand');
    expect(sellerBankComplete(profile)).toBe(true);
    for (const key of ['accountHolder', 'iban', 'bic']) {
      expect(sellerBankComplete({ ...profile, [key]: '' })).toBe(false);
    }
  });
});