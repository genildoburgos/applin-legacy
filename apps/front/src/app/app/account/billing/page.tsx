import { redirect } from 'next/navigation';

export default function BillingPage() {
  redirect('/app/account?tab=billing&confirmPlans=1&plansSource=legacy_billing_route');
}
