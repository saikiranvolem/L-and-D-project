import React, { useState } from 'react';
import AdminDashboard from './AdminDashboard';
import ManagerDashboard from './ManagerDashboard';
import EmployeeDashboard from './EmployeeDashboard';

function App() {
  const [user, setUser] = useState(null);
  
  // Controls what screen the unauthenticated user sees: 'landing', 'login', or 'register'
  const [view, setView] = useState('landing'); 
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', email: '', role: 'EMPLOYEE' });

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = view === 'login' ? 'login' : 'register';
    const res = await fetch(`http://127.0.0.1:8000/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    
    if (res.ok) {
      const data = await res.json();
      if (view === 'login') {
        setUser(data);
      } else {
        alert("Registered successfully! Please log in.");
        setView('login');
      }
    } else {
      alert("Authentication failed. Please check your details.");
    }
  };

  const handleReset = () => {
    setForm({ username: '', password: '', email: '', role: 'EMPLOYEE' });
  };

  const handleLogout = () => {
    setUser(null);
    setView('landing');
    handleReset();
  };

  // --- 1. LANDING PAGE VIEW (Matches PDF Page 3) ---
  if (!user && view === 'landing') {
    return (
      <div className="landing-page">
        <div className="landing-nav">
         <button className="btn-outline" onClick={() => setView('login')}>Login</button>
          <button onClick={() => setView('register')}>Sign Up</button>
        </div>
        <div className="hero-section">
          <h1 className="brand-title" style={{ fontSize: '4rem' }}>L&D SYSTEM</h1>
          <h2>Welcome to the Learning Hub</h2>
          <p className="hero-text">
            Empower your career with our comprehensive Learning and Development platform. 
            Access tailored training modules, track your professional progress, and achieve 
            your goals with our interactive curriculum designed for modern teams.
          </p>
        </div>
      </div>
    );
  }

  // --- 2. AUTHENTICATION FORMS (Login / Register) ---
  if (!user && (view === 'login' || view === 'register')) {
    return (
      <div className="auth-container">
        <h1 className="brand-title" onClick={() => setView('landing')} style={{ cursor: 'pointer' }}>L&D SYSTEM</h1>
        
        <div className="auth-card">
          <h3 style={{ textAlign: 'center', marginBottom: '20px' }}>{view === 'login' ? 'Account Login' : 'Create Account'}</h3>
          
          <form onSubmit={handleAuth}>
            <input 
              type="text" placeholder="Username" required value={form.username}
              onChange={(e) => setForm({...form, username: e.target.value})} 
            />
            
            {view === 'register' && (
              <>
                <input 
                  type="email" placeholder="Email Address" required value={form.email}
                  onChange={(e) => setForm({...form, email: e.target.value})} 
                />
                <select value={form.role} onChange={(e) => setForm({...form, role: e.target.value})}>
                  <option value="EMPLOYEE">Employee</option>
                  <option value="MANAGER">Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </>
            )}
            
            {/* Show/Hide Password Wrapper */}
            <div className="password-wrapper">
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Password" required value={form.password}
                onChange={(e) => setForm({...form, password: e.target.value})} 
              />
              <button 
                type="button" className="password-toggle" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
            </div>
            
            {/* Submit & Reset Buttons */}
            <div className="button-group">
              <button type="button" className="btn-reset" onClick={handleReset}>Reset</button>
              <button type="submit" style={{ flex: 2 }}>
                {view === 'login' ? 'Secure Login' : 'Register Now'}
              </button>
            </div>
          </form>

          <div className="auth-link">
            {view === 'login' ? "Don't have an account? " : "Already have an account? "}
            <span onClick={() => setView(view === 'login' ? 'register' : 'login')} style={{ color: '#60a5fa', cursor: 'pointer', fontWeight: 'bold' }}>
              {view === 'login' ? 'Sign Up' : 'Log In'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // --- 3. LOGGED-IN DASHBOARD HEADER (Matches PDF Page 4 & 5) ---
  return (
    <div>
      <header>
        {/* Left Side: Hamburger Menu & Title */}
        <div className="header-left">
          <div className="hamburger" onClick={() => alert("Menu toggled!")}>☰</div>
          <h2 style={{ fontSize: '1.3rem' }}>L&D Hub</h2>
        </div>

        {/* Right Side: Profile Info (ID 1001) & Avatar */}
        <div className="header-profile">
          <div className="profile-info">
            <span className="profile-name">{user.username.toUpperCase()} ({user.role})</span>
            {/* Automatically generates an ID like 1001, 1002, etc., based on their database number */}
            <span className="profile-id">ID: {1000 + user.id}</span>
          </div>
          
          {/* Circular Avatar showing the first letter of their username */}
          <div className="avatar">
            {user.username.charAt(0).toUpperCase()}
          </div>
          
           <button className="btn-outline-danger" onClick={handleLogout} style={{ marginLeft: '10px' }}>Logout</button>
        </div>
      </header>

      {user.role === 'ADMIN' && <AdminDashboard user={user} />}
      {user.role === 'MANAGER' && <ManagerDashboard user={user} />}
      {user.role === 'EMPLOYEE' && <EmployeeDashboard user={user} />}
    </div>
  );
}

export default App;