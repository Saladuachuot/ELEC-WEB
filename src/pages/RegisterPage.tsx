import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userApi } from '../api/userApi';

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    displayName: '',
    birthDate: ''
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setErrors([]);
    setServerError('');
  };

  const validateForm = async (): Promise<string[]> => {
    const newErrors: string[] = [];

    if (formData.password.length < 6) {
      newErrors.push('Mật khẩu phải có ít nhất 6 ký tự');
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.push('Mật khẩu xác nhận không khớp');
    }

    if (!formData.email.includes('@')) {
      newErrors.push('Email không hợp lệ');
    }

    if (formData.username.length < 3) {
      newErrors.push('Tên đăng nhập phải có ít nhất 3 ký tự');
    }

    if (newErrors.length === 0) {
      try {
        const emailExists = await userApi.checkEmailExists(formData.email);
        if (emailExists) {
          newErrors.push('Email đã tồn tại');
        }
      } catch (error) {
        console.warn('Cannot check email, continuing...');
      }

      try {
        const usernameExists = await userApi.checkUsernameExists(formData.username);
        if (usernameExists) {
          newErrors.push('Tên đăng nhập đã tồn tại');
        }
      } catch (error) {
        console.warn('Cannot check username, continuing...');
      }
    }

    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors([]);
    setServerError('');

    const formErrors = await validateForm();
    
    if (formErrors.length > 0) {
      setErrors(formErrors);
      setLoading(false);
      return;
    }

    try {
      await userApi.register({
        username: formData.username,
        password: formData.password,
        email: formData.email,
        displayName: formData.displayName,
        birthDate: formData.birthDate,
        walletBalance: 0,
        role: 'user',
        avatar: '/default-avatar.png',
        createdAt: new Date().toISOString()
      });

      alert('Đăng ký thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } catch (err: any) {
      console.error('Registration error:', err);
      if (err.code === 'ECONNREFUSED' || err.message === 'Network Error') {
        setServerError('Không thể kết nối đến server. Vui lòng kiểm tra JSON Server.');
      } else {
        setServerError('Đã có lỗi xảy ra khi đăng ký. Vui lòng thử lại.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Đăng ký</h2>
        
        {serverError && (
          <div className="error-message server-error">
            {serverError}
            <br />
            <small>Chạy lệnh: npm run server</small>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <input
              type="text"
              name="username"
              placeholder="Tên đăng nhập *"
              value={formData.username}
              onChange={handleChange}
              required
              minLength={3}
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              name="password"
              placeholder="Mật khẩu *"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={6}
            />
          </div>
          <div className="form-group">
            <input
              type="password"
              name="confirmPassword"
              placeholder="Xác nhận mật khẩu *"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="email"
              name="email"
              placeholder="Email *"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <input
              type="text"
              name="displayName"
              placeholder="Tên hiển thị *"
              value={formData.displayName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Ngày sinh *</label>
            <input
              type="date"
              name="birthDate"
              value={formData.birthDate}
              onChange={handleChange}
              required
            />
          </div>
          
          {errors.length > 0 && (
            <div className="error-message">
              {errors.map((error, index) => (
                <div key={index}>• {error}</div>
              ))}
            </div>
          )}
          
          <button type="submit" disabled={loading} className="auth-btn">
            {loading ? 'Đang đăng ký...' : 'Đăng ký'}
          </button>
        </form>
        <p className="auth-link">
          Đã có tài khoản? <Link to="/login">Đăng nhập ngay</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;