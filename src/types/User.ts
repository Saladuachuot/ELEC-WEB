export interface User {
  id: number;
  username: string;
  password: string;
  email: string;
  displayName: string;
  birthDate: string;
  walletBalance: number;
  role: 'user' | 'admin';
  avatar: string;
  createdAt: string;
}

export interface Transaction {
  id: number;
  userId: number;
  amount: number;
  type: 'deposit' | 'purchase' | 'refund';
  description: string;
  date: string;
}