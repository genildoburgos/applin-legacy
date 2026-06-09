const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
});

/**
 * Preço do micro-saas lido da env NEXT_PUBLIC_MICRO_SAAS_PRICE.
 * Fallback: 9.90
 */
function parseMicroSaasPrice(): number {
  const raw = process.env.NEXT_PUBLIC_MICRO_SAAS_PRICE;
  if (raw) {
    const parsed = parseFloat(raw);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  return 9.90;
}

export const MICRO_SAAS_PRICE = parseMicroSaasPrice();
export const MICRO_SAAS_PRICE_LABEL = formatCurrency(MICRO_SAAS_PRICE);

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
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
