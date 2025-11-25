import axios from 'axios';
import { Game, CartItem, LibraryItem, PurchaseHistory } from '../types/Game';

const API_BASE = 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

api.interceptors.request.use(
  (config) => {
    console.log(`🔄 API Call: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error(' API Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    console.log(`API Success: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(' API Response Error:', error);
    
    if (error.code === 'ECONNREFUSED') {
      alert(' Không thể kết nối đến server. Vui lòng kiểm tra JSON Server.');
    } else if (error.response?.status === 404) {
      console.warn(' Resource not found:', error.config.url);
    } else if (error.response?.status >= 500) {
      alert(' Lỗi server. Vui lòng thử lại sau.');
    }
    
    return Promise.reject(error);
  }
);

export const gameApi = {
  getGames: async (
    page: number = 1, 
    limit: number = 30, 
    search: string = '', 
    category: string = ''
  ): Promise<{ games: Game[]; total: number }> => {
    try {
      let url = `/games?_page=${page}&_limit=${limit}`;
      if (search) url += `&name_like=${encodeURIComponent(search)}`;
      if (category && category !== 'Tất cả') url += `&category=${encodeURIComponent(category)}`;
      
      const response = await api.get(url);
      return {
        games: response.data,
        total: parseInt(response.headers['x-total-count'] || '0')
      };
    } catch (error) {
      console.error(' getGames error:', error);
      throw new Error('Không thể tải danh sách game');
    }
  },

  getGameById: async (id: number): Promise<Game> => {
    try {
      const response = await api.get(`/games/${id}`);
      return response.data;
    } catch (error: any) {
      console.error(' getGameById error:', error);
      if (error.response?.status === 404) {
        throw new Error('Game không tồn tại');
      }
      throw new Error('Không thể tải thông tin game');
    }
  },

  createGame: async (game: Omit<Game, 'id'>): Promise<Game> => {
    try {
      const response = await api.post('/games', {
        ...game,
        createdAt: new Date().toISOString()
      });
      return response.data;
    } catch (error) {
      console.error(' createGame error:', error);
      throw new Error('Không thể tạo game mới');
    }
  },

  updateGame: async (id: number, game: Partial<Game>): Promise<Game> => {
    try {
      const response = await api.patch(`/games/${id}`, {
        ...game,
        updatedAt: new Date().toISOString()
      });
      return response.data;
    } catch (error) {
      console.error(' updateGame error:', error);
      throw new Error('Không thể cập nhật game');
    }
  },

  deleteGame: async (id: number): Promise<void> => {
    try {
      await api.delete(`/games/${id}`);
    } catch (error) {
      console.error(' deleteGame error:', error);
      throw new Error('Không thể xóa game');
    }
  },

  getCart: async (userId: number): Promise<CartItem[]> => {
    try {
      await api.get(`/users/${userId}`);
      
      const response = await api.get(`/cart?userId=${userId}&_expand=game`);
      return response.data;
    } catch (error: any) {
      console.error(' getCart error:', error);
      if (error.response?.status === 404) {
        throw new Error('User không tồn tại. Vui lòng đăng nhập lại.');
      }
      throw new Error('Không thể tải giỏ hàng');
    }
  },

  addToCart: async (userId: number, gameId: number): Promise<CartItem> => {
    try {

      await Promise.all([
        api.get(`/users/${userId}`),
        api.get(`/games/${gameId}`)
      ]);

      const existingCart = await api.get(`/cart?userId=${userId}&gameId=${gameId}`);
      if (existingCart.data.length > 0) {
        throw new Error('Game đã có trong giỏ hàng');
      }

      const response = await api.post('/cart', {
        userId,
        gameId,
        addedAt: new Date().toISOString()
      });

      const cartItemResponse = await api.get(`/cart/${response.data.id}?_expand=game`);
      return cartItemResponse.data;
    } catch (error: any) {
      console.error(' addToCart error:', error);
      if (error.response?.status === 404) {
        throw new Error('User hoặc game không tồn tại');
      }
      throw error.message ? error : new Error('Không thể thêm vào giỏ hàng');
    }
  },

  removeFromCart: async (cartItemId: number): Promise<void> => {
    try {
      await api.delete(`/cart/${cartItemId}`);
    } catch (error) {
      console.error(' removeFromCart error:', error);
      throw new Error('Không thể xóa khỏi giỏ hàng');
    }
  },

  clearCart: async (userId: number): Promise<void> => {
    try {
      const cartItems = await gameApi.getCart(userId);
      await Promise.all(
        cartItems.map(item => gameApi.removeFromCart(item.id))
      );
    } catch (error) {
      console.error(' clearCart error:', error);
      throw new Error('Không thể xóa giỏ hàng');
    }
  },


  getLibrary: async (userId: number): Promise<LibraryItem[]> => {
    try {

      await api.get(`/users/${userId}`);
      
      const response = await api.get(`/library?userId=${userId}&_expand=game`);
      return response.data.map((item: LibraryItem) => ({
        ...item,
        refundable: gameApi.isRefundable(item.purchasedAt)
      }));
    } catch (error: any) {
      console.error(' getLibrary error:', error);
      if (error.response?.status === 404) {
        throw new Error('User không tồn tại');
      }
      throw new Error('Không thể tải thư viện game');
    }
  },

  addToLibrary: async (userId: number, gameId: number, price: number): Promise<LibraryItem> => {
    try {
      await Promise.all([
        api.get(`/users/${userId}`),
        api.get(`/games/${gameId}`)
      ]);

      const existingLibrary = await api.get(`/library?userId=${userId}&gameId=${gameId}`);
      if (existingLibrary.data.length > 0) {
        throw new Error('Bạn đã sở hữu game này');
      }

      const response = await api.post('/library', {
        userId,
        gameId,
        price,
        purchasedAt: new Date().toISOString(),
        refundable: true
      });

      const libraryItemResponse = await api.get(`/library/${response.data.id}?_expand=game`);
      return libraryItemResponse.data;
    } catch (error: any) {
      console.error(' addToLibrary error:', error);
      if (error.response?.status === 404) {
        throw new Error('User hoặc game không tồn tại');
      }
      throw error.message ? error : new Error('Không thể thêm vào thư viện');
    }
  },

  refundGame: async (libraryItemId: number): Promise<void> => {
    try {
      const libraryItem = await api.get(`/library/${libraryItemId}`);
      
      if (!libraryItem.data.refundable) {
        throw new Error('Không thể hoàn tiền cho game này');
      }

      if (!gameApi.isRefundable(libraryItem.data.purchasedAt)) {
        throw new Error('Đã quá 2 ngày, không thể hoàn tiền');
      }

      await api.patch(`/library/${libraryItemId}`, { 
        refundable: false 
      });
    } catch (error: any) {
      console.error(' refundGame error:', error);
      throw error.message ? error : new Error('Không thể hoàn tiền');
    }
  },

  getPurchaseHistory: async (userId: number): Promise<PurchaseHistory[]> => {
    try {
 
      await api.get(`/users/${userId}`);
      
      const response = await api.get(`/purchaseHistory?userId=${userId}&_expand=game`);
      return response.data;
    } catch (error: any) {
      console.error(' getPurchaseHistory error:', error);
      if (error.response?.status === 404) {
        throw new Error('User không tồn tại');
      }
      throw new Error('Không thể tải lịch sử mua hàng');
    }
  },

  addPurchase: async (userId: number, gameId: number, price: number): Promise<PurchaseHistory> => {
    try {
      await Promise.all([
        api.get(`/users/${userId}`),
        api.get(`/games/${gameId}`)
      ]);

      const response = await api.post('/purchaseHistory', {
        userId,
        gameId,
        price,
        purchasedAt: new Date().toISOString(),
        refunded: false
      });

      const purchaseResponse = await api.get(`/purchaseHistory/${response.data.id}?_expand=game`);
      return purchaseResponse.data;
    } catch (error: any) {
      console.error(' addPurchase error:', error);
      if (error.response?.status === 404) {
        throw new Error('User hoặc game không tồn tại');
      }
      throw new Error('Không thể thêm vào lịch sử mua hàng');
    }
  },

  isRefundable: (purchasedAt: string): boolean => {
    const purchaseDate = new Date(purchasedAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - purchaseDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 2;
  },

  purchaseGames: async (userId: number, gameIds: number[]): Promise<{
    success: boolean;
    libraryItems: LibraryItem[];
    errors: string[];
  }> => {
    const errors: string[] = [];
    const libraryItems: LibraryItem[] = [];

    try {
      const userResponse = await api.get(`/users/${userId}`);
      const user = userResponse.data;

      const games = await Promise.all(
        gameIds.map(id => api.get(`/games/${id}`).then(res => res.data))
      );

      const totalPrice = games.reduce((sum, game) => sum + game.price, 0);

      if (user.walletBalance < totalPrice) {
        throw new Error('Số dư không đủ để mua các game này');
      }

      for (const game of games) {
        try {
          const libraryItem = await gameApi.addToLibrary(userId, game.id, game.price);
          libraryItems.push(libraryItem);

          await gameApi.addPurchase(userId, game.id, game.price);

        } catch (error: any) {
          errors.push(`Lỗi khi mua ${game.name}: ${error.message}`);
        }
      }

      if (libraryItems.length > 0) {
        await api.patch(`/users/${userId}`, {
          walletBalance: user.walletBalance - totalPrice
        });
      }

      return {
        success: errors.length === 0,
        libraryItems,
        errors
      };

    } catch (error: any) {
      console.error(' purchaseGames error:', error);
      throw error.message ? error : new Error('Không thể hoàn tất giao dịch');
    }
  }
};