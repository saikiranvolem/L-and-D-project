import React, { useState, useEffect } from 'react';

function ManagerDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('status'); // Defaults to the status table
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ course_name: '', description: '', duration: '' });
  const [editingId, setEditingId] = useState(null);

  const fetchRequests = async () => {
    const res = await fetch('http://127.0.0.1:8000/requests');
    if (res.ok) {
      const data = await res.json();
      setRequests(data.filter(r => r.manager_id === user.id));
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, manager_id: user.id, duration: parseInt(form.duration) };

    if (editingId) {
      await fetch(`http://127.0.0.1:8000/requests/${editingId}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      alert("Request Updated!");
      setEditingId(null);
    } else {
      await fetch('http://127.0.0.1:8000/requests', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      alert("Request Submitted!");
    }
    
    fetchRequests(); 
    setForm({ course_name: '', description: '', duration: '' }); 
    setActiveTab('status'); // Automatically jump back to the table to see the update!
  };

  const handleEditClick = (request) => {
    setForm({ course_name: request.course_name, description: request.description, duration: request.duration });
    setEditingId(request.id);
    setActiveTab('submit'); // Automatically jump to the form tab!
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm("Are you sure you want to delete this request?")) {
      await fetch(`http://127.0.0.1:8000/requests/${id}`, { method: 'DELETE' });
      fetchRequests(); 
    }
  };

  return (
    <div className="admin-layout">
      
      {/* --- SIDEBAR --- */}
      <div className="sidebar">
        <h3>Manager Controls</h3>
        <ul className="sidebar-menu">
          <li className={`menu-item ${activeTab === 'status' ? 'active' : ''}`} onClick={() => setActiveTab('status')}>
            My Requests Status
          </li>
          <li className={`menu-item ${activeTab === 'submit' ? 'active' : ''}`} onClick={() => setActiveTab('submit')}>
            {editingId ? "Edit Request" : "Submit New Request"}
          </li>
        </ul>
      </div>

      {/* --- MAIN CONTENT --- */}
      <div className="main-content">
        
        {/* TAB 1: STATUS TABLE */}
        {activeTab === 'status' && (
          <div>
            <h3 className="section-title">My Requests Status</h3>
            <table>
              <thead>
                <tr><th>Req ID</th><th>Course Name</th><th>Description</th><th>Duration</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {requests.length === 0 ? <tr><td colSpan="6" style={{ textAlign: 'center', color: '#94a3b8' }}>No requests submitted yet.</td></tr> : requests.map(r => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td style={{ fontWeight: 'bold' }}>{r.course_name}</td>
                    <td>{r.description}</td>
                    <td>{r.duration} days</td>
                    <td style={{ fontWeight: 'bold', color: r.status === 'COMPLETED' ? 'var(--success-color)' : 'var(--warning-color)' }}>{r.status}</td>
                    <td>
                      {r.status === 'PENDING' ? (
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button type="button" onClick={() => handleEditClick(r)} style={{ padding: '8px 12px', fontSize: '0.85rem' }}>Edit</button>
                          <button type="button" onClick={() => handleDeleteClick(r.id)} style={{ padding: '8px 12px', fontSize: '0.85rem', backgroundColor: 'var(--danger-color)' }}>Delete</button>
                        </div>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>Locked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: SUBMIT / EDIT FORM */}
        {activeTab === 'submit' && (
          <div>
            <h3 className="section-title">{editingId ? "Edit Training Request" : "Submit New Training Request"}</h3>
            <form className="panel" onSubmit={handleSubmit} style={{ maxWidth: '800px' }}>
              <input placeholder="Course Name" value={form.course_name} onChange={(e) => setForm({...form, course_name: e.target.value})} required />
              <input placeholder="Description" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} required />
              <input placeholder="Duration (Days)" type="number" value={form.duration} onChange={(e) => setForm({...form, duration: e.target.value})} required />
              
              <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                <button type="submit" style={{ flex: 1, backgroundColor: editingId ? 'var(--primary-color)' : 'var(--success-color)' }}>
                  {editingId ? "Update Request" : "Submit Request"}
                </button>
                {editingId && (
                  <button type="button" className="btn-outline-danger" onClick={() => { setEditingId(null); setForm({ course_name: '', description: '', duration: '' }); setActiveTab('status'); }}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}

export default ManagerDashboard;