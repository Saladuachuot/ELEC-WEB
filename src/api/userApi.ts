import axios from 'axios';
import { User, Transaction } from '../types/User';

const API_BASE = 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 5000,
});

api.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Response Error:', error);
    if (error.code === 'ECONNREFUSED') {
      alert('Không thể kết nối đến server. Vui lòng kiểm tra JSON Server.');
    }
    return Promise.reject(error);
  }
);

export const userApi = {
  login: async (username: string, password: string): Promise<User | null> => {
    try {
      const response = await api.get(`/users?username=${username}&password=${password}`);
      return response.data[0] || null;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  register: async (userData: Omit<User, 'id'>): Promise<User> => {
    try {
      const response = await api.post('/users', userData);
      return response.data;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  },

  checkEmailExists: async (email: string): Promise<boolean> => {
    try {
      const response = await api.get(`/users?email=${email}`);
      return response.data.length > 0;
    } catch (error) {
      console.error('Check email error:', error);
      return false;
    }
  },

  checkUsernameExists: async (username: string): Promise<boolean> => {
    try {
      const response = await api.get(`/users?username=${username}`);
      return response.data.length > 0;
    } catch (error) {
      console.error('Check username error:', error);
      return false;
    }
  },

  getUsers: async (): Promise<User[]> => {
    try {
      const response = await api.get('/users');
      return response.data;
    } catch (error) {
      console.error('Get users error:', error);
      throw error;
    }
  },

  getUserById: async (id: number): Promise<User> => {
    try {
      const response = await api.get(`/users/${id}`);
      return response.data;
    } catch (error) {
      console.error('Get user by id error:', error);
      throw error;
    }
  },

  updateUser: async (id: number, userData: Partial<User>): Promise<User> => {
    try {
      const response = await api.patch(`/users/${id}`, userData);
      return response.data;
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  },

  deleteUser: async (id: number): Promise<void> => {
    try {
      await api.delete(`/users/${id}`);
    } catch (error) {
      console.error('Delete user error:', error);
      throw error;
    }
  },

  updateWallet: async (userId: number, amount: number): Promise<User> => {
    try {
      const user = await userApi.getUserById(userId);
      const updatedUser = await userApi.updateUser(userId, {
        walletBalance: user.walletBalance + amount
      });
      
      await userApi.addTransaction({
        userId,
        amount,
        type: amount > 0 ? 'deposit' : 'purchase',
        description: amount > 0 ? 'Nạp tiền vào ví' : 'Mua game',
        date: new Date().toISOString()
      });
      
      return updatedUser;
    } catch (error) {
      console.error('Update wallet error:', error);
      throw error;
    }
  },

  addTransaction: async (transaction: Omit<Transaction, 'id'>): Promise<Transaction> => {
    try {
      const response = await api.post('/transactions', transaction);
      return response.data;
    } catch (error) {
      console.error('Add transaction error:', error);
      throw error;
    }
  },

  getTransactions: async (userId: number): Promise<Transaction[]> => {
    try {
      const response = await api.get(`/transactions?userId=${userId}`);
      return response.data;
    } catch (error) {
      console.error('Get transactions error:', error);
      throw error;
    }
  },

  purchaseGame: async (userId: number, gameId: number, price: number): Promise<boolean> => {
    try {
      const user = await userApi.getUserById(userId);
      
      if (user.walletBalance < price) {
        throw new Error('Số dư không đủ');
      }

      await userApi.updateUser(userId, {
        walletBalance: user.walletBalance - price
      });

      await userApi.addTransaction({
        userId,
        amount: -price,
        type: 'purchase',
        description: `Mua game #${gameId}`,
        date: new Date().toISOString()
      });

      return true;
    } catch (error) {
      console.error('Purchase game error:', error);
      throw error;
    }
  }
};