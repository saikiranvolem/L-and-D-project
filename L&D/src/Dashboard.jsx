import React from 'react';
import ManagerDashboard from './ManagerDashboard';
import AdminDashboard from './AdminDashboard';
import EmployeeDashboard from './EmployeeDashboard';

function Dashboard({ user, onLogout }) {
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #ccc', paddingBottom: '10px', marginBottom: '20px' }}>
        <h2>Learning Hub - Welcome, {user.username} ({user.role})</h2>
        <button onClick={onLogout} style={{ padding: '8px 16px', cursor: 'pointer' }}>Logout</button>
      </div>

      {user.role === 'MANAGER' && <ManagerDashboard user={user} />}
      {user.role === 'ADMIN' && <AdminDashboard user={user} />}
      {user.role === 'EMPLOYEE' && <EmployeeDashboard user={user} />}
    </div>
  );
}

export default Dashboard;