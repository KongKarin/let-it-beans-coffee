import { calculateTotal, CartItemWithPrice } from '@/lib/cart';

describe('calculateTotal', () => {
  it('returns 0 for an empty cart', () => {
    expect(calculateTotal([])).toBe(0);
  });

  it('returns the price for a single item with quantity 1', () => {
    const items: CartItemWithPrice[] = [{ price: 390, quantity: 1 }];
    expect(calculateTotal(items)).toBe(390);
  });

  it('multiplies price by quantity for a single item', () => {
    const items: CartItemWithPrice[] = [{ price: 390, quantity: 3 }];
    expect(calculateTotal(items)).toBe(1170);
  });

  it('sums totals across multiple items', () => {
    const items: CartItemWithPrice[] = [
      { price: 390, quantity: 2 },
      { price: 520, quantity: 1 },
      { price: 450, quantity: 3 },
    ];
    expect(calculateTotal(items)).toBe(2650);
  });

  it('handles large quantities correctly', () => {
    const items: CartItemWithPrice[] = [{ price: 100, quantity: 100000 }];
    expect(calculateTotal(items)).toBe(10000000);
  });
});
