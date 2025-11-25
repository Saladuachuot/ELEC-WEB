import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { gameApi } from '../api/gameApi';
import { Game } from '../types/Game';
import { useAuth } from '../contexts/AuthContext';

const GameDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    const loadGame = async () => {
      if (!id) return;
      
      try {
        const gameData = await gameApi.getGameById(parseInt(id));
        setGame(gameData);
      } catch (error) {
        console.error('Error loading game:', error);
        navigate('/store');
      } finally {
        setLoading(false);
      }
    };

    loadGame();
  }, [id, navigate]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const handleAddToCart = async () => {
    if (!user || !game) {
      console.error('User not found or game not found');
      return;
    }
    
    setAddingToCart(true);
    try {
      await gameApi.addToCart(user.id, game.id);
      alert('Đã thêm vào giỏ hàng!');
    } catch (error: any) {
      console.error('Error adding to cart:', error);
      if (error.response?.status === 401) {
        alert('Vui lòng đăng nhập lại');
        navigate('/login');
      } else {
        alert('Lỗi khi thêm vào giỏ hàng: ' + error.message);
      }
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return <div className="loading">Đang tải...</div>;
  }

  if (!game) {
    return <div>Game không tồn tại</div>;
  }

  return (
    <div className="game-detail-page">
      <div className="container">
        <div className="game-detail">
          <div className="game-images">
            <div className="main-image">
              <img src={game.images[activeImage] || game.image} alt={game.name} />
            </div>
            <div className="image-thumbnails">
              {game.images.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`${game.name} ${index + 1}`}
                  className={`thumbnail ${activeImage === index ? 'active' : ''}`}
                  onClick={() => setActiveImage(index)}
                />
              ))}
            </div>
          </div>
          
          <div className="game-info">
            <h1 className="game-title">{game.name}</h1>
            <div className="game-meta">
              <span className="game-category">{game.category}</span>
              <span className="game-rating">⭐ {game.rating}/5</span>
            </div>
            
            <div className="game-price-large">
              {formatPrice(game.price)}
            </div>
            
            <div className="game-actions">
              <button 
                className="btn-primary" 
                onClick={handleAddToCart}
                disabled={addingToCart}
              >
                {addingToCart ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}
              </button>
              <button className="btn-secondary">
                Mua ngay
              </button>
            </div>
            
            <div className="game-description">
              <h3>Mô tả</h3>
              <p>{game.description}</p>
            </div>
            
            <div className="game-details">
              <div className="detail-item">
                <strong>Nhà phát hành:</strong> {game.publisher}
              </div>
              <div className="detail-item">
                <strong>Ngày phát hành:</strong> {new Date(game.releaseDate).toLocaleDateString('vi-VN')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameDetailPage;