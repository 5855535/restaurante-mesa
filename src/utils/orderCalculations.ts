import type { CartItem } from '../types';

export interface OrderBreakdown {
  subtotalProductos: number;
  subtotalBebidas: number;
  cargoSalsas: number;
  subtotal: number;
  total: number;
}

export function calculateOrderBreakdown(
  carrito: CartItem[],
  salsasCount: number,
  bebidasWithPrices: Array<{ precio: number; cantidad: number }>
): OrderBreakdown {
  const subtotalProductos = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

  const subtotalBebidas = bebidasWithPrices.reduce((sum, b) => sum + (b.precio * b.cantidad), 0);

  const cargoSalsas = Math.floor(salsasCount / 2) * 1000;

  const subtotal = subtotalProductos + subtotalBebidas + cargoSalsas;

  return {
    subtotalProductos,
    subtotalBebidas,
    cargoSalsas,
    subtotal,
    total: subtotal
  };
}
