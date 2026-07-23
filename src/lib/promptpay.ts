import promptpayQr from 'promptpay-qr';

/**
 * Generates a PromptPay payload string.
 * @param promptPayId The PromptPay ID (phone number or tax ID)
 * @param amount The amount to pay
 * @returns The payload string for the QR code
 */
export function generatePromptPayPayload(promptPayId: string, amount: number): string {
  if (!promptPayId) {
    throw new Error('PromptPay ID is required');
  }
  if (amount <= 0) {
    throw new Error('Amount must be greater than 0');
  }
  return promptpayQr(promptPayId, { amount });
}
