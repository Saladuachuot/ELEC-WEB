import React, { useState, useEffect } from 'react';
import { gameApi } from '../api/gameApi';
import { LibraryItem } from '../types/Game';
import { useAuth } from '../contexts/AuthContext';

const LibraryPage: React.FC = () => {
  const { user } = useAuth();
  const [library, setLibrary] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLibrary = async () => {
      if (!user) return;
      
      try {
        const libraryData = await gameApi.getLibrary(user.id);
        setLibrary(libraryData);
      } catch (error) {
        console.error('Error loading library:', error);
      } finally {
        setLoading(false);
      }
    };

    loadLibrary();
  }, [user]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const handleRefund = async (item: LibraryItem) => {
    if (!user) return;
    
    const purchaseDate = new Date(item.purchasedAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - purchaseDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 2) {
      alert('Không thể hoàn tiền sau 2 ngày mua game');
      return;
    }
    
    if (!item.refundable) {
      alert('Game này không thể hoàn tiền');
      return;
    }
    
    if (window.confirm(`Bạn có chắc muốn hoàn tiền cho game "${item.game.name}"?`)) {
      try {
        await gameApi.refundGame(item.id);
        alert('Hoàn tiền thành công!');
        setLibrary(library.filter(libItem => libItem.id !== item.id));
      } catch (error) {
        alert('Lỗi khi hoàn tiền');
      }
    }
  };

  if (loading) {
    return <div className="loading">Đang tải...</div>;
  }

  return (
    <div className="library-page">
      <div className="container">
        <h1>Thư viện game của tôi</h1>
        
        {library.length === 0 ? (
          <div className="empty-library">
            <p>Bạn chưa sở hữu game nào</p>
            <a href="/store" className="btn-primary">Khám phá cửa hàng</a>
          </div>
        ) : (
          <div className="library-grid">
            {library.map(item => (
              <div key={item.id} className="library-item">
                <img src={item.game.image} alt={item.game.name} />
                <div className="library-item-info">
                  <h3>{item.game.name}</h3>
                  <p>Mua ngày: {formatDate(item.purchasedAt)}</p>
                  {item.refundable && (
                    <button 
                      onClick={() => handleRefund(item)}
                      className="refund-btn"
                    >
                      Hoàn tiền
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LibraryPage;