import { useState, useEffect } from 'react';

export function useBillingRegion() {
  const [region, setRegion] = useState<'BR' | 'US'>('BR');

  useEffect(() => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const isBrazilTimezone = timezone && timezone.startsWith('America/') && 
      ['Sao_Paulo', 'Bahia', 'Recife', 'Fortaleza', 'Rio_Branco', 'Manaus', 'Porto_Velho', 'Cuiaba', 'Campo_Grande', 'Belem', 'Maceio'].some(city => timezone.includes(city));
    
    let billingRegion: 'BR' | 'US' = 'US';
    if (isBrazilTimezone) {
      billingRegion = 'BR';
    } else if (navigator.language.startsWith('pt')) {
      billingRegion = 'BR';
    }
    if (billingRegion !== 'BR') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRegion(billingRegion);
    }
  }, []);

  return region;
}
