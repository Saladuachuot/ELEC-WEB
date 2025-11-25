export interface Game {
  id: number;
  name: string;
  category: 'Sinh tồn' | 'Kinh dị' | 'Giải đố' | 'Khác';
  price: number;
  description: string;
  publisher: string;
  image: string;
  images: string[];
  releaseDate: string;
  rating: number;
}

export interface CartItem {
  id: number;
  userId: number;
  gameId: number;
  game: Game;
  addedAt: string;
}

export interface LibraryItem {
  id: number;
  userId: number;
  gameId: number;
  game: Game;
  purchasedAt: string;
  price: number;
  refundable: boolean;
}

export interface PurchaseHistory {
  id: number;
  userId: number;
  gameId: number;
  game: Game;
  purchasedAt: string;
  price: number;
  refunded: boolean;
}