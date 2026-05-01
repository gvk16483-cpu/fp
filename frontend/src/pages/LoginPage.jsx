import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setFormData((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      const { data } = await api.post('/login', formData);
      login(data.token, data.user);
      navigate(data.user.role === 'admin' ? '/admin' : '/faculty');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <section className="hero-grid">
      <div className="hero-copy">
        <p className="eyebrow">Role-based access</p>
        <h2>Admin signup only, faculty login only</h2>
        <p className="hero-text">
          Admins create Professor of Practice accounts manually. Faculty can only log in using the credentials provided
          by the admin and then submit visit requests for approval.
        </p>
      </div>

      <div className="card auth-card">
        <h3>Login</h3>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required />

          <label>Password</label>
          <input type="password" name="password" value={formData.password} onChange={handleChange} required />

          <button type="submit">Login</button>
        </form>
        <p className="muted">
          Need an admin account? <Link to="/signup">Admin Signup</Link>
        </p>
      </div>
    </section>
  );
};

export default LoginPage;
