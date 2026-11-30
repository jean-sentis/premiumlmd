import type { SellerScenario } from './seller-demo';

export interface SellerDemoProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  addressExtra: string;
  postalCode: string;
  city: string;
  country: string;
  accountHolder: string;
  iban: string;
  bic: string;
  indivision: boolean;
  newsletter: boolean;
}

export function getSellerDemoProfile(scenario: SellerScenario): SellerDemoProfile {
  return {
    firstName: 'Hélène', lastName: 'Marchand', email: 'helene.marchand@example.invalid',
    phone: '00 00 00 00 00', address: '10 Cours Napoléon', addressExtra: '',
    postalCode: '20000', city: 'Ajaccio', country: 'France',
    accountHolder: scenario === 'succession' ? 'Indivision Marchand' : 'Hélène Marchand',
    iban: 'FR00 0000 0000 0000 0000 0000 000', bic: 'DEMOFR00XXX',
    indivision: scenario === 'succession', newsletter: false,
  };
}

// Completion is a presence indicator for the demo, never a bank-account validation.
export function sellerContactComplete(profile: SellerDemoProfile): boolean {
  return [profile.firstName, profile.lastName, profile.email, profile.phone, profile.address,
    profile.postalCode, profile.city, profile.country].every(value => value.trim().length > 0);
}

export function sellerBankComplete(profile: SellerDemoProfile): boolean {
  return [profile.accountHolder, profile.iban, profile.bic].every(value => value.trim().length > 0);
}