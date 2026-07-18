import type { CartItem, SalsaId } from '../types';

export interface ShareData {
  items: CartItem[];
  salsas: Record<SalsaId, number>;
  bebidas: Array<{ nombre: string; cantidad: number; precio: number }>;
  total: number;
  ubicacion: string;
  salsasNombres: Record<SalsaId, string>;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) {
    return '¡Buenos días!';
  } else if (hour >= 12 && hour < 18) {
    return '¡Buenas tardes!';
  } else {
    return '¡Buenas noches!';
  }
}

export function generateOrderSummary(data: ShareData): string {
  const greeting = getGreeting();
  let summary = `${greeting} 🍔\n\n`;
  summary += `Tengo una deliciosa orden para ustedes:\n\n`;

  // Productos
  summary += `*HAMBURGUESAS Y ACOMPAÑAMIENTOS*\n`;
  data.items.forEach(item => {
    summary += `   ${item.cantidad}x ${item.nombre} — $${item.precio.toLocaleString()}\n`;
  });

  // Salsas
  let salsasTexto = '';
  (Object.keys(data.salsasNombres) as SalsaId[]).forEach(key => {
    const cant = data.salsas[key];
    if (cant > 0) {
      salsasTexto += `   ${cant}x ${data.salsasNombres[key]}\n`;
    }
  });
  if (salsasTexto) {
    summary += `\n*SALSAS ESPECIALES* 🌶️\n${salsasTexto}`;
  }

  // Bebidas
  if (data.bebidas.length > 0) {
    let bebidasTexto = '';
    data.bebidas.forEach(bebida => {
      if (bebida.cantidad > 0) {
        const subtotal = bebida.precio * bebida.cantidad;
        bebidasTexto += `   ${bebida.cantidad}x ${bebida.nombre} — $${subtotal.toLocaleString()}\n`;
      }
    });
    if (bebidasTexto) {
      summary += `\n*BEBIDAS FRÍAS* 🥤\n${bebidasTexto}`;
    }
  }

  // Desglose de precios
  summary += `\n*DESGLOSE DE PRECIOS*\n`;

  const itemsSubtotal = data.items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  summary += `   Comida: $${itemsSubtotal.toLocaleString()}\n`;

  const bebidasSubtotal = data.bebidas.reduce((sum, b) => sum + (b.cantidad > 0 ? b.precio * b.cantidad : 0), 0);
  if (bebidasSubtotal > 0) {
    summary += `   Bebidas: $${bebidasSubtotal.toLocaleString()}\n`;
  }

  const totalSalsas = Object.values(data.salsas).reduce((a, b) => a + b, 0);
  const cargoSalsas = Math.floor(totalSalsas / 2) * 1000;
  if (cargoSalsas > 0) {
    summary += `   Extra por salsas: $${cargoSalsas.toLocaleString()}\n`;
  }

  // Total
  summary += `\n*✨ TOTAL: $${data.total.toLocaleString()} ✨*`;
  summary += `\n\n📍 *Entregar en:* ${data.ubicacion}`;
  summary += `\n\n¡Gracias por tu orden! Prepararemos esto con amor 💚`;

  return summary;
}

export function copyToClipboard(text: string): Promise<boolean> {
  return navigator.clipboard
    .writeText(text)
    .then(() => true)
    .catch(() => false);
}

export function shareViaWhatsApp(phoneNumber: string, message: string) {
  const encodedMsg = encodeURIComponent(message);
  const url = `https://wa.me/${phoneNumber}?text=${encodedMsg}`;
  window.open(url, '_blank');
}
