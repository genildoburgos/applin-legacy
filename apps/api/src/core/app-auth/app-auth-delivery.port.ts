export const APP_AUTH_DELIVERY = Symbol('APP_AUTH_DELIVERY');

export interface AppAuthDeliveryPort {
  sendCode(input: { email: string; code: string }): Promise<void>;
}

/** Development/test adapter: it intentionally never sends real email. */
export class NullAppAuthDelivery implements AppAuthDeliveryPort {
  async sendCode(): Promise<void> {
    return undefined;
  }
}
