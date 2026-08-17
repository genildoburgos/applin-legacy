export const RECOVERY_DELAYS = {
  recovery_1: 7_200_000,
  recovery_2: 86_400_000,
  recovery_3: 172_800_000,
  recovery_4: 259_200_000,
  recovery_5: 518_400_000,
} as const;

export const PAID_NURTURING_DELAYS = {
  paid_customer_usage_check: 7_200_000,
  paid_customer_feedback: 432_000_000,
  paid_customer_testimonial_request: 1_209_600_000,
  paid_customer_repurchase_soft: 864_000_000,
  paid_customer_reactivation: 2_592_000_000,
} as const;
