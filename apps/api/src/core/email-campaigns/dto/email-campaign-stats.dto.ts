export class EmailCampaignStatsDto {
  scheduled: number;
  sent: number;
  cancelled: number;          // total cancelados (inclui payment_approved + outros)
  cancelledByPayment: number;   // cancelReason = 'payment_approved' (convertidos)
  failed: number;
}
