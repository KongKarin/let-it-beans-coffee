export interface CartItemWithPrice {
  price: number;
  quantity: number;
}

/**
 * Calculate the total price for a list of cart items.
 * Pure function — no side effects, easy to unit test.
 * Money logic: must be covered by automated tests per coding-standards.md.
 */
export function calculateTotal(items: CartItemWithPrice[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
