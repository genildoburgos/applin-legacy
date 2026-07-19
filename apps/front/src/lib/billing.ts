const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
});

const MICRO_SAAS_PRICE_ENV = parseFloat(process.env.NEXT_PUBLIC_MICRO_SAAS_PRICE ?? '');
const MICRO_SAAS_PRICE_BR = Number.isFinite(MICRO_SAAS_PRICE_ENV) && MICRO_SAAS_PRICE_ENV > 0
  ? MICRO_SAAS_PRICE_ENV
  : 19.00;

const MICRO_SAAS_PRICE_USD_ENV = parseFloat(process.env.NEXT_PUBLIC_MICRO_SAAS_PRICE_USD ?? '');
const MICRO_SAAS_PRICE_USD = Number.isFinite(MICRO_SAAS_PRICE_USD_ENV) && MICRO_SAAS_PRICE_USD_ENV > 0
  ? MICRO_SAAS_PRICE_USD_ENV
  : 9.90;

export const PRICING_CONFIG = {
  BR: {
    currency: 'BRL',
    amount: MICRO_SAAS_PRICE_BR,
    provider: 'mercadopago',
  },
  US: {
    currency: 'USD',
    amount: MICRO_SAAS_PRICE_USD,
    provider: 'stripe',
  },
};

export const MICRO_SAAS_PRICE = PRICING_CONFIG.BR.amount;
export const MICRO_SAAS_PRICE_LABEL = formatCurrency(MICRO_SAAS_PRICE);

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatDynamicCurrency(region: 'BR' | 'US', lang: string, multiplier: number = 1): string {
  const config = PRICING_CONFIG[region];
  const value = config.amount * multiplier;

  if (config.currency === 'USD') {
    return lang.startsWith('es') 
      ? `USD ${new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2 }).format(value)}`
      : `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(value)} USD`;
  }
  
  return lang.startsWith('en')
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BRL' }).format(value)
    : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function formatCreditsExpiry(creditsExpiry: string | null): string {
  if (!creditsExpiry) return 'Validade nao informada';

  const expiryDate = new Date(creditsExpiry);
  if (Number.isNaN(expiryDate.getTime())) return 'Validade nao informada';

  const diffMs = expiryDate.getTime() - Date.now();
  if (diffMs <= 0) return 'Expirado';

  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(expiryDate);

  if (daysLeft <= 1) return `Expira hoje (${formattedDate})`;
  return `Expira em ${daysLeft} dias (${formattedDate})`;
}
