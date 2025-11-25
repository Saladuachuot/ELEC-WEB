import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { gameApi } from '../api/gameApi';
import { userApi } from '../api/userApi';
import { CartItem } from '../types/Game';
import { useAuth } from '../contexts/AuthContext';

const CartPage: React.FC = () => {
  const { user, updateWallet } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    const loadCart = async () => {
      if (!user) return;
      
      setLoading(true);
      try {
        const items = await gameApi.getCart(user.id);
        setCartItems(items);
      } catch (error) {
        console.error('Error loading cart:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [user]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.game.price, 0);
  };

  const handleRemoveFromCart = async (cartItemId: number) => {
    try {
      await gameApi.removeFromCart(cartItemId);
      setCartItems(cartItems.filter(item => item.id !== cartItemId));
    } catch (error) {
      console.error('Error removing from cart:', error);
      alert('Lỗi khi xóa khỏi giỏ hàng');
    }
  };

  const handleCheckout = async () => {
    if (!user) return;

    const totalPrice = getTotalPrice();
    if (user.walletBalance < totalPrice) {
      alert('Số dư không đủ để mua các game trong giỏ hàng');
      return;
    }

    if (cartItems.length === 0) {
      alert('Giỏ hàng trống');
      return;
    }

    setCheckoutLoading(true);
    try {
      const gameIds = cartItems.map(item => item.game.id);
      const result = await gameApi.purchaseGames(user.id, gameIds);

      if (result.success) {
        await gameApi.clearCart(user.id);
        setCartItems([]);
        
        updateWallet(-totalPrice);
        
        alert(`Mua thành công ${result.libraryItems.length} game!`);
        navigate('/library');
      } else {
        alert(`Có lỗi xảy ra: ${result.errors.join(', ')}`);
      }
    } catch (error: any) {
      alert('Lỗi khi mua hàng: ' + error.message);
    } finally {
      setCheckoutLoading(false);
    }
  };

  const continueShopping = () => {
    navigate('/store');
  };

  if (loading) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="loading">Đang tải giỏ hàng...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <h1>Giỏ hàng của tôi</h1>
          <div className="cart-summary">
            <span>{cartItems.length} sản phẩm</span>
            <span className="total-price">Tổng: {formatCurrency(getTotalPrice())}</span>
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Giỏ hàng trống</h2>
            <p>Hãy thêm một vài game vào giỏ hàng của bạn!</p>
            <button onClick={continueShopping} className="btn-primary">
              Tiếp tục mua sắm
            </button>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items-list">
              {cartItems.map(item => (
                <div key={item.id} className="cart-item-card">
                  <img src={item.game.image} alt={item.game.name} className="cart-item-image" />
                  <div className="cart-item-details">
                    <h3 className="cart-item-name">{item.game.name}</h3>
                    <p className="cart-item-category">{item.game.category}</p>
                    <p className="cart-item-publisher">Nhà phát hành: {item.game.publisher}</p>
                  </div>
                  <div className="cart-item-price-section">
                    <div className="cart-item-price">{formatCurrency(item.game.price)}</div>
                    <button 
                      onClick={() => handleRemoveFromCart(item.id)}
                      className="remove-item-btn"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-sidebar">
              <div className="checkout-card">
                <h3>Tổng thanh toán</h3>
                <div className="price-breakdown">
                  <div className="price-row">
                    <span>Tạm tính:</span>
                    <span>{formatCurrency(getTotalPrice())}</span>
                  </div>
                  <div className="price-row total">
                    <span>Tổng cộng:</span>
                    <span>{formatCurrency(getTotalPrice())}</span>
                  </div>
                </div>
                
                <div className="wallet-info">
                  <div className="wallet-balance-info">
                    <span>Số dư ví:</span>
                    <span className={user && user.walletBalance < getTotalPrice() ? 'insufficient' : 'sufficient'}>
                      {formatCurrency(user?.walletBalance || 0)}
                    </span>
                  </div>
                  {user && user.walletBalance < getTotalPrice() && (
                    <div className="insufficient-warning">
                      Số dư không đủ. Vui lòng nạp thêm tiền.
                    </div>
                  )}
                </div>

                <button 
                  onClick={handleCheckout}
                  disabled={checkoutLoading || !user || user.walletBalance < getTotalPrice()}
                  className="checkout-btn-large"
                >
                  {checkoutLoading ? 'Đang xử lý...' : 'Thanh toán'}
                </button>

                <button 
                  onClick={continueShopping}
                  className="continue-shopping-btn"
                >
                  Tiếp tục mua sắm
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;