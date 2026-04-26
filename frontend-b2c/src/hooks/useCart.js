import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCart = create(
  persist(
    (set, get) => ({
      items: [],
      negocioId: null,

      setNegocioId: (id) => set({ negocioId: id }),

      addItem: (product) => {
        const items = get().items;
        const existing = items.find(item => item.producto_id === product.producto_id);
        if (existing) {
          set({
            items: items.map(item =>
              item.producto_id === product.producto_id
                ? { ...item, cantidad: parseFloat(item.cantidad) + parseFloat(product.cantidad) }
                : item
            ),
          });
        } else {
          set({ items: [...items, product] });
        }
      },

      removeItem: (productId) => {
        set({ items: get().items.filter(item => item.producto_id !== productId) });
      },

      updateQuantity: (productId, cantidad) => {
        if (cantidad <= 0) {
          get().removeItem(productId);
        } else {
          set({
            items: get().items.map(item =>
              item.producto_id === productId ? { ...item, cantidad } : item
            ),
          });
        }
      },

      clear: () => set({ items: [] }),

      total: () => get().items.reduce((sum, item) => {
        return sum + (parseFloat(item.precio_unitario) * parseFloat(item.cantidad));
      }, 0),

      count: () => get().items.reduce((sum, item) => sum + 1, 0),
    }),
    { name: 'b2c-cart' }
  )
);
