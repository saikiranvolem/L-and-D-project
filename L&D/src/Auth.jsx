import React, { useState } from 'react';

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  
  // Notice the default role is EMPLOYEE, just like in your project requirements
  const [formData, setFormData] = useState({ 
    username: '', 
    password: '', 
    email: '', 
    role: 'EMPLOYEE' 
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Determine which FastAPI endpoint to hit
    const endpoint = isLogin ? 'http://127.0.0.1:8000/login' : 'http://127.0.0.1:8000/register';
    
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        if (isLogin) {
          // If login is successful, get the user data and pass it to App.jsx
          const userData = await response.json();
          onLogin(userData); 
        } else {
          // If registration is successful, alert the user and switch to the Login form
          alert("Registration successful! You can now log in.");
          setIsLogin(true);
        }
      } else {
        const errorData = await response.json();
        alert(`Error: ${errorData.detail || 'Failed to process request'}`);
      }
    } catch (error) {
      console.error("Network error:", error);
      alert("Could not connect to the server. Is FastAPI running?");
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '400px', margin: 'auto', fontFamily: 'sans-serif' }}>
      <h2>{isLogin ? "L&D System - Login" : "Create Account"}</h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input 
          placeholder="Username" 
          required 
          onChange={(e) => setFormData({...formData, username: e.target.value})} 
        />
        
        <input 
          placeholder="Password" 
          type="password" 
          required 
          onChange={(e) => setFormData({...formData, password: e.target.value})} 
        />
        
        {/* Only show Email and Role dropdown if the user is Registering */}
        {!isLogin && (
          <>
            <input 
              placeholder="Email" 
              type="email" 
              required 
              onChange={(e) => setFormData({...formData, email: e.target.value})} 
            />
            <select onChange={(e) => setFormData({...formData, role: e.target.value})}>
              <option value="EMPLOYEE">Employee</option>
              <option value="MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </select>
          </>
        )}
        
        <button type="submit" style={{ padding: '10px', cursor: 'pointer' }}>
          {isLogin ? "Sign In" : "Sign Up"}
        </button>
      </form>

      <p 
        onClick={() => setIsLogin(!isLogin)} 
        style={{ color: 'blue', cursor: 'pointer', textAlign: 'center', marginTop: '20px' }}
      >
        {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
      </p>
    </div>
  );
}

export default Auth;