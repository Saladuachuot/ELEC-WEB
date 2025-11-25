import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div 
          className="avatar-dropdown"
          onMouseEnter={() => setShowDropdown(true)}
          onMouseLeave={() => setShowDropdown(false)}
        >
          <img src={user?.avatar || '/default-avatar.png'} alt="Avatar" className="avatar" />
          {showDropdown && (
            <div className="dropdown-menu">
              <Link to="/settings" className="dropdown-item">Cài đặt</Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="dropdown-item">Quản trị</Link>
              )}
              <button onClick={handleLogout} className="dropdown-item logout-btn">
                Đăng xuất
              </button>
            </div>
          )}
        </div>
        
        <Link to="/store" className="nav-link">Cửa hàng</Link>
        <Link to="/library" className="nav-link">Thư viện</Link>
      </div>
      
      <div className="navbar-right">
        <div className="wallet-balance">
          {formatCurrency(user?.walletBalance || 0)}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;