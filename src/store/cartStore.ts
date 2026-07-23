import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { Product, ProductVariant } from '@prisma/client';

interface CartItem {
  id: string;
  variantId: string;
  quantity: number;
  variant: ProductVariant & {
    product: Product;
  };
}

interface CartStore {
  items: CartItem[];
  loading: boolean;
  setItems: (items: CartItem[]) => void;
  setLoading: (loading: boolean) => void;
  fetchCart: () => Promise<void>;
  addToCart: (variantId: string, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: () => number;
  isGuest: boolean;
  setIsGuest: (isGuest: boolean) => void;
  syncCartWithDb: () => Promise<void>;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      loading: false,
      isGuest: true,

      setIsGuest: (isGuest) => set({ isGuest }),

      setItems: (items) => set({ items }),
      setLoading: (loading) => set({ loading }),

      fetchCart: async () => {
        if (get().isGuest) return; // Guests don't fetch from DB
        set({ loading: true });
        try {
          const res = await fetch('/api/cart');
          if (res.ok) {
            const items = await res.json();
            set({ items });
          }
        } catch {
          // silently fail
        } finally {
          set({ loading: false });
        }
      },

      addToCart: async (variantId, quantity = 1, variantData?: any) => {
        if (get().isGuest) {
          // Local storage logic
          const items = [...get().items];
          const existing = items.find(i => i.variantId === variantId);
          if (existing) {
            existing.quantity += quantity;
          } else {
            // Need variantData for guest cart to render
            items.push({
              id: `local-${Date.now()}`,
              variantId,
              quantity,
              variant: variantData
            } as CartItem);
          }
          set({ items });
          return;
        }

        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ variantId, quantity }),
        });
        if (res.ok) {
          await get().fetchCart();
        }
      },

      updateQuantity: async (itemId, quantity) => {
        if (get().isGuest) {
          set((state) => ({
            items: state.items.map((item) =>
              item.id === itemId ? { ...item, quantity } : item
            ),
          }));
          return;
        }

        // Optimistic update
        set((state) => ({
          items: state.items.map((item) =>
            item.id === itemId ? { ...item, quantity } : item
          ),
        }));
        await fetch(`/api/cart/${itemId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quantity }),
        });
      },

      removeItem: async (itemId) => {
        if (get().isGuest) {
          set((state) => ({
            items: state.items.filter((item) => item.id !== itemId),
          }));
          return;
        }

        // Optimistic update
        set((state) => ({
          items: state.items.filter((item) => item.id !== itemId),
        }));
        await fetch(`/api/cart/${itemId}`, { method: 'DELETE' });
      },

      clearCart: async () => {
        if (get().isGuest) {
          set({ items: [] });
          return;
        }
        set({ items: [] });
        await fetch('/api/cart', { method: 'DELETE' });
      },

      syncCartWithDb: async () => {
        const localItems = get().items;
        if (localItems.length === 0) {
          // Nothing to sync, just fetch DB cart
          await get().fetchCart();
          return;
        }

        // Sync local items to DB
        const res = await fetch('/api/cart/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: localItems.map(i => ({ variantId: i.variantId, quantity: i.quantity }))
          }),
        });

        if (res.ok) {
          // Clear local, fetch merged from DB
          set({ items: [] }); // Clear it so persist wipes localStorage
          await get().fetchCart();
        }
      },

      totalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: 'cart-storage',
      // Only persist items if we are in guest mode. 
      // If we are logged in, we don't want to persist the DB cart to local storage.
      // We also don't persist 'isGuest' so it defaults to true on fresh load until AuthSync sets it.
      partialize: (state) => ({
        items: state.isGuest ? state.items : []
      }),
    }
  )
);
