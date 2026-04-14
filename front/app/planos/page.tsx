'use client';

import { useMemo, useState } from 'react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { billingService } from '../../services/billing.service';

export default function PlanosPage() {
    const defaultPackageId = useMemo(
        () => process.env.NEXT_PUBLIC_BILLING_TEST_PACKAGE_ID || 'pack_essential',
        [],
    );

    const [packageId, setPackageId] = useState<string>(defaultPackageId);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const handleTestCheckout = async () => {
        setError('');
        setIsLoading(true);

        try {
            const response = await billingService.createCheckout(packageId.trim());
            window.location.href = response.initPoint;
        } catch {
            setError('Falha ao iniciar checkout. Verifique login e packageId.');
            setIsLoading(false);
        }
    };

    return (
        <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-6">
            <h1 className="text-2xl font-semibold">Teste Mercado Pago</h1>

            <Input
                value={packageId}
                onChange={(event) => setPackageId(event.target.value)}
                placeholder="packageId (ex.: pack_essential)"
            />

            <Button onClick={handleTestCheckout} disabled={isLoading || packageId.trim().length === 0}>
                {isLoading ? 'Abrindo checkout...' : 'Testar pagamento'}
            </Button>

            {error ? <p className="text-sm text-red-600">{error}</p> : null}
        </div>
    );
}
