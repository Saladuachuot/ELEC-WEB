import React, { useState, useEffect } from 'react';
import { userApi } from '../api/userApi';
import { useAuth } from '../contexts/AuthContext';
import { Transaction } from '../types/User';

const SettingsPage: React.FC = () => {
  const { user, updateWallet } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [depositAmount, setDepositAmount] = useState('');

  useEffect(() => {
    const loadTransactions = async () => {
      if (!user) return;
      
      try {
        const transactionsData = await userApi.getTransactions(user.id);
        setTransactions(transactionsData);
      } catch (error) {
        console.error('Error loading transactions:', error);
      }
    };

    if (activeTab === 'transactions') {
      loadTransactions();
    }
  }, [user, activeTab]);

  const handleDeposit = async () => {
    if (!user || !depositAmount) return;
    
    const amount = parseInt(depositAmount);
    if (amount <= 0) {
      alert('Số tiền phải lớn hơn 0');
      return;
    }

    try {
      await userApi.updateWallet(user.id, amount);
      updateWallet(amount);
      setDepositAmount('');
      alert(`Đã nạp ${amount.toLocaleString('vi-VN')} VND vào ví`);
    } catch (error) {
      alert('Lỗi khi nạp tiền');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  if (!user) return null;

  return (
    <div className="settings-page">
      <div className="container">
        <h1>Cài đặt tài khoản</h1>
        
        <div className="settings-tabs">
          <button 
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Thông tin cá nhân
          </button>
          <button 
            className={`tab-btn ${activeTab === 'wallet' ? 'active' : ''}`}
            onClick={() => setActiveTab('wallet')}
          >
            Ví tiền
          </button>
          <button 
            className={`tab-btn ${activeTab === 'transactions' ? 'active' : ''}`}
            onClick={() => setActiveTab('transactions')}
          >
            Lịch sử giao dịch
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'profile' && (
            <div className="profile-tab">
              <div className="form-group">
                <label>Tên hiển thị</label>
                <input type="text" value={user.displayName} readOnly />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={user.email} readOnly />
              </div>
              <div className="form-group">
                <label>Ngày sinh</label>
                <input type="text" value={user.birthDate} readOnly />
              </div>
              <div className="form-group">
                <label>Số dư ví</label>
                <input type="text" value={formatCurrency(user.walletBalance)} readOnly />
              </div>
            </div>
          )}

          {activeTab === 'wallet' && (
            <div className="wallet-tab">
              <div className="wallet-balance-large">
                Số dư: {formatCurrency(user.walletBalance)}
              </div>
              
              <div className="deposit-section">
                <h3>Nạp tiền vào ví</h3>
                <div className="deposit-form">
                  <input
                    type="number"
                    placeholder="Số tiền (VND)"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                  />
                  <button onClick={handleDeposit} className="btn-primary">
                    Nạp tiền
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="transactions-tab">
              <h3>Lịch sử giao dịch</h3>
              {transactions.length === 0 ? (
                <p>Chưa có giao dịch nào</p>
              ) : (
                <div className="transactions-list">
                  {transactions.map(transaction => (
                    <div key={transaction.id} className="transaction-item">
                      <div className="transaction-info">
                        <div className="transaction-type">{transaction.description}</div>
                        <div className="transaction-date">{formatDate(transaction.date)}</div>
                      </div>
                      <div className={`transaction-amount ${transaction.type}`}>
                        {transaction.type === 'deposit' ? '+' : '-'}
                        {formatCurrency(Math.abs(transaction.amount))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;