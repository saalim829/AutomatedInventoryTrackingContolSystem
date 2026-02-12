import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Shield, User } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loginType, setLoginType] = useState(null); // 'admin' or 'employee'
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(username, password);
    
    if (result.success) {
      // Redirect based on user role
      if (result.user && result.user.role === 'admin') {
        navigate('/dashboard');
      } else {
        navigate('/pos');
      }
    } else {
      // Login failed - show error and stay on SAME login page (admin or employee)
      setError(result.message || 'Invalid credentials. Please check your username and password.');
      setLoading(false);
      
      // Auto-clear error after 3 seconds
      setTimeout(() => {
        setError('');
      }, 3000);
      
    }
  };

  // If no login type selected, show selection screen
  if (!loginType) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f3f4f6'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '40px',
          borderRadius: '8px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          width: '100%',
          maxWidth: '500px'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '10px' }}>
              Automated Inventory Tracking And Control System
            </h1>
            <p style={{ color: '#6b7280', fontSize: '16px' }}>Select Login Type</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* Admin Login Button */}
            <button
              onClick={() => setLoginType('admin')}
              style={{
                padding: '40px 20px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '15px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
            >
              <Shield size={48} />
              <div>
                <div style={{ fontSize: '18px', fontWeight: 'bold' }}>Admin</div>
                <div style={{ fontSize: '12px', marginTop: '5px', opacity: 0.9 }}>Full Access</div>
              </div>
            </button>

            {/* Employee Login Button */}
            <button
              onClick={() => setLoginType('employee')}
              style={{
                padding: '40px 20px',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.3s',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '15px'
              }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#059669'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#10b981'}
            >
              <User size={48} />
              <div>
                <div style={{ fontSize: '18px', fontWeight: 'bold' }}>Employee</div>
                <div style={{ fontSize: '12px', marginTop: '5px', opacity: 0.9 }}>POS Access</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Login form
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#f3f4f6'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '400px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '10px',
            marginBottom: '15px',
            padding: '10px 20px',
            backgroundColor: loginType === 'admin' ? '#dbeafe' : '#d1fae5',
            borderRadius: '20px'
          }}>
            {loginType === 'admin' ? <Shield size={24} color="#3b82f6" /> : <User size={24} color="#10b981" />}
            <span style={{ 
              fontWeight: 'bold', 
              color: loginType === 'admin' ? '#3b82f6' : '#10b981',
              textTransform: 'uppercase'
            }}>
              {loginType} Login
            </span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>
            Automated Inventory Tracking And Control System
          </h1>
          <p style={{ color: '#6b7280' }}>Sign in to your account</p>
        </div>

        {error && (
          <div className="alert alert-error" style={{ 
            marginBottom: '20px',
            animation: 'shake 0.5s',
            fontSize: '14px',
            fontWeight: '500'
          }}>
            ⚠️ {error}
          </div>
        )}

        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
          }
        `}</style>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="Enter your username"
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: loginType === 'admin' ? '#3b82f6' : '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              opacity: loading ? 0.7 : 1
            }}
          >
            <LogIn size={20} />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <button
          onClick={() => setLoginType(null)}
          style={{
            width: '100%',
            marginTop: '15px',
            padding: '10px',
            backgroundColor: 'transparent',
            color: '#6b7280',
            border: '1px solid #d1d5db',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          ← Back to Login Type Selection
        </button>
      </div>
    </div>
  );
};

export default Login;
