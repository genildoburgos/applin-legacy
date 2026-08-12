export const APP_AUTH_DELIVERY = Symbol('APP_AUTH_DELIVERY');

export interface AppAuthDeliveryPort {
  deliverChallenge(input: { email: string; code: string; expiresInMinutes: number }): Promise<void>;
}
