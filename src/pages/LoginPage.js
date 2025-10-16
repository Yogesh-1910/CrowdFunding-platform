import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import AnimatedBackground from '../components/common/AnimatedBackground';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent page reload
    setError('');
    try {
      const user = await login(email, password);
      // Redirect based on role after successful login
      switch (user.role) {
        case 'PRODUCER': navigate('/producer-dashboard'); break;
        case 'INVESTOR': navigate('/investor-dashboard'); break;
        case 'ADMIN': navigate('/admin-dashboard'); break;
        default: navigate('/'); break;
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AnimatedBackground>
      <div className="glass-card">
        {/* The onSubmit handler must be on the <form> tag */}
        <form onSubmit={handleSubmit}>
          <h2>Login</h2>
          {error && <p className="error">{error}</p>}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            required
          />
          {/* ✅ The button must be type="submit" to trigger the form's onSubmit */}
          <button type="submit" className="btn-gradient">Login</button>
          <p>
            Don't have an account? <Link to="/signup">Sign Up Now</Link>
          </p>
        </form>
      </div>
    </AnimatedBackground>
  );
};

export default LoginPage;