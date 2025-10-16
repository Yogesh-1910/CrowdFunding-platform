import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import AnimatedBackground from '../components/common/AnimatedBackground';
import { signupUser } from '../api/mockApi'; // Import the new API function

const SignupPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // State for all form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(location.state?.role || 'INVESTOR');
  const [error, setError] = useState('');

  useEffect(() => {
    if (location.state?.role) setRole(location.state.role);
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      // Call the real signup function
      await signupUser({ name, email, password, role });
      alert('Account created successfully! Please log in.');
      navigate('/login'); // Redirect to login page
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AnimatedBackground>
      <div className="glass-card">
        <form onSubmit={handleSubmit}>
          <h2>Create an Account</h2>
          {error && <p className="error">{error}</p>}
          <input 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name" 
            required 
          />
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
          <label htmlFor="role-select">I am a:</label>
          <select id="role-select" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="INVESTOR">Investor</option>
            <option value="PRODUCER">Producer</option>
          </select>
          <button type="submit" className="btn-gradient">Sign Up</button>
          <p>
            Already have an account? <Link to="/login">Log In</Link>
          </p>
        </form>
      </div>
    </AnimatedBackground>
  );
};

export default SignupPage;