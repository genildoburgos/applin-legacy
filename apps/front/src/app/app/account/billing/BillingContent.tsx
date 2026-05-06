'use client';

import { PaywallState } from '@/components/app/PaywallState';
import { useCheckoutReturn } from '@/hooks/useCheckoutReturn';

export default function BillingContent() {
  useCheckoutReturn();
  return <PaywallState />;
}
