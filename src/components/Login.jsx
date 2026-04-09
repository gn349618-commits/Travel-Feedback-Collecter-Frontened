import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Demo login for development
    if (email === 'admin@gmail.com' && password === 'admin123') {
      onLogin({ id: '111', name: 'Admin', email: 'admin@gmail.com', role: 'ADMIN' });
      return;
    }

    try {
      const response = await axios.post('http://localhost:8080/login', { email, password });
      onLogin(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper mt-n4">
      <div className="glass-card p-5" style={{ maxWidth: '400px', width: '100%' }}>
        <h2 className="text-center mb-4 font-weight-bold">Welcome Back</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-control" 
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div className="mb-4">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="form-control" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>
          <button type="submit" className="premium-btn w-100" disabled={loading}>
            {loading ? <span className="spinner-border spinner-border-sm" /> : 'Sign In'}
          </button>
        </form>
        <div className="mt-4 text-center">
          <p className="text-muted mb-0">Don't have an account? <Link to="/register" className="text-primary text-decoration-none">Sign up</Link></p>
        </div>
      </div>
    </div>
  );
}

export default Login;
