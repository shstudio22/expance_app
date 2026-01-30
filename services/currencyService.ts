
/**
 * SpendWise Currency Service
 * Simplified to support only 4 specific currencies: BDT, INR, PKR, USD.
 * Rates are approximate relative to USD.
 */

export const EXCHANGE_RATES: Record<string, number> = {
  'USD': 1.0,
  'BDT': 117.5,
  'INR': 83.5,
  'PKR': 278.4
};

export const convertCurrency = (amount: number, from: string, to: string): number => {
  if (!amount) return 0;
  if (from === to) return amount;
  
  // Normalize to USD first
  const amountInUSD = amount / (EXCHANGE_RATES[from] || 1);
  
  // Convert from USD to target
  return amountInUSD * (EXCHANGE_RATES[to] || 1);
};

export const getSymbolForCode = (code: string): string => {
  const symbols: Record<string, string> = {
    'USD': '$',
    'BDT': '৳',
    'INR': '₹',
    'PKR': 'Rs'
  };
  return symbols[code] || '$';
};

/**
 * Formats a number as a currency string.
 * We manually prepend the symbol to ensure BDT (৳) and others look exactly as intended.
 */
export const formatCurrency = (amount: number, code: string): string => {
  const symbol = getSymbolForCode(code);
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  // Handle spacing for symbols like "Rs" vs single characters like "$" or "৳"
  const spacer = (code === 'PKR' || code === 'BDT') ? ' ' : '';
  return `${symbol}${spacer}${formattedNumber}`;
};
