export interface Product {
  id: string;
  nombre: string;
  precio: number;
  desc: string;
  img: string;
  categoria: string;
}

export interface CartItem extends Product {
  cantidad: number;
}

export interface Bebida {
  id: string;
  nombre: string;
  precio: number;
}

export type SalsaId = 'rosada' | 'roja' | 'mayonesa' | 'picante';

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userPhoto: string;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}
