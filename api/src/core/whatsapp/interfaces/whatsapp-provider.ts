export interface WhatsappProvider {
  sendText(instance: string, number: string, text: string): Promise<unknown>;
}
