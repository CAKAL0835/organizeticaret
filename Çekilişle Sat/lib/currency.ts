// Ülke -> para birimi eşlemesi ve tutar biçimlendirme. Kur kaynağı Frankfurter; desteklenmeyen birimde USD'ye düşülür.

const EURO = [
  'AT', 'BE', 'HR', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PT', 'SK', 'SI', 'ES',
  'BG', 'AD', 'MC', 'SM', 'VA', 'ME', 'XK',
];
const XOF = ['BJ', 'BF', 'CI', 'GW', 'ML', 'NE', 'SN', 'TG'];
const XAF = ['CM', 'CF', 'TD', 'CG', 'GQ', 'GA'];

const SINGLE: Record<string, string> = {
  // Avrupa (euro dışı)
  GB: 'GBP', CH: 'CHF', LI: 'CHF', SE: 'SEK', NO: 'NOK', DK: 'DKK', IS: 'ISK', PL: 'PLN', CZ: 'CZK', HU: 'HUF',
  RO: 'RON', RS: 'RSD', BA: 'BAM', AL: 'ALL', MK: 'MKD', UA: 'UAH', MD: 'MDL', BY: 'BYN', TR: 'TRY',
  // Afrika
  DZ: 'DZD', AO: 'AOA', BW: 'BWP', BI: 'BIF', CV: 'CVE', KM: 'KMF', CD: 'CDF', DJ: 'DJF', EG: 'EGP', ER: 'ERN',
  SZ: 'SZL', ET: 'ETB', GM: 'GMD', GH: 'GHS', GN: 'GNF', KE: 'KES', LS: 'LSL', LR: 'LRD', LY: 'LYD', MG: 'MGA',
  MW: 'MWK', MR: 'MRU', MU: 'MUR', MA: 'MAD', MZ: 'MZN', NA: 'NAD', NG: 'NGN', RW: 'RWF', ST: 'STN', SC: 'SCR',
  SL: 'SLE', SO: 'SOS', ZA: 'ZAR', SS: 'SSP', SD: 'SDG', TZ: 'TZS', TN: 'TND', UG: 'UGX', ZM: 'ZMW', ZW: 'USD',
  // Diğer
  US: 'USD', CA: 'CAD', MX: 'MXN', BR: 'BRL', AR: 'ARS', CL: 'CLP', CO: 'COP', PE: 'PEN', AU: 'AUD', NZ: 'NZD',
  JP: 'JPY', CN: 'CNY', IN: 'INR', KR: 'KRW', SG: 'SGD', MY: 'MYR', TH: 'THB', ID: 'IDR', PH: 'PHP', VN: 'VND',
  PK: 'PKR', BD: 'BDT', AE: 'AED', SA: 'SAR', QA: 'QAR', KW: 'KWD', BH: 'BHD', OM: 'OMR', JO: 'JOD', IL: 'ILS',
  RU: 'RUB', KZ: 'KZT', GE: 'GEL', AZ: 'AZN', AM: 'AMD',
};

export const COUNTRY_CURRENCY: Record<string, string> = (() => {
  const map: Record<string, string> = { ...SINGLE };
  EURO.forEach((c) => (map[c] = 'EUR'));
  XOF.forEach((c) => (map[c] = 'XOF'));
  XAF.forEach((c) => (map[c] = 'XAF'));
  return map;
})();

// Ayarlar'da seçilebilen para birimleri (USD + eşlemedeki tüm birimler)
export const SELECTABLE_CURRENCIES: string[] = Array.from(new Set(['USD', ...Object.values(COUNTRY_CURRENCY)])).sort();

export function currencyForCountry(country: string | null | undefined): string {
  if (!country) return 'USD';
  return COUNTRY_CURRENCY[country.toUpperCase()] ?? 'USD';
}

// Tutarı para birimine uygun biçimlendirir; Intl desteklenmiyorsa "12,34 EUR" biçimine düşer.
export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`;
  }
}
