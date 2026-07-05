import React, { useState, useEffect } from 'react';

function AdminDashboard({ user }) {
  // Navigation State
  const [activeTab, setActiveTab] = useState('pending');

  // Data States
  const [requests, setRequests] = useState([]);
  const [allAssignments, setAllAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]); // NEW: State to hold employee feedback
  
  // Form States
  const [courseForm, setCourseForm] = useState({ name: '', description: '', duration: '', resource_link: '', request_id: '' });
  const [assignForm, setAssignForm] = useState({ course_id: '', employee_id: '' });
  const [editingCourseId, setEditingCourseId] = useState(null);

  // Data Fetching
  const fetchRequests = async () => {
    const res = await fetch('http://127.0.0.1:8000/requests');
    if (res.ok) setRequests((await res.json()).filter(r => r.status === "PENDING"));
  };

  const fetchAllAssignments = async () => {
    const res = await fetch('http://127.0.0.1:8000/assignments');
    if (res.ok) setAllAssignments(await res.json());
  };

  const fetchCourses = async () => {
    const res = await fetch('http://127.0.0.1:8000/courses');
    if (res.ok) setCourses(await res.json());
  };

  // NEW: Fetch all feedback from the database
  const fetchFeedbacks = async () => {
    const res = await fetch('http://127.0.0.1:8000/feedback');
    if (res.ok) setFeedbacks(await res.json());
  };

  useEffect(() => { 
    fetchRequests(); fetchAllAssignments(); fetchCourses(); fetchFeedbacks();
  }, []);

  // Form Handlers
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    const payload = { 
        ...courseForm, admin_id: user.id, duration: parseInt(courseForm.duration), request_id: parseInt(courseForm.request_id) || null 
    };

    if (editingCourseId) {
      await fetch(`http://127.0.0.1:8000/courses/${editingCourseId}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      alert("Course Updated!"); setEditingCourseId(null);
    } else {
      await fetch('http://127.0.0.1:8000/courses', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      alert("Course Created!");
    }
    fetchRequests(); fetchCourses(); 
    setCourseForm({ name: '', description: '', duration: '', resource_link: '', request_id: '' }); 
    setActiveTab('manage');
  };

  const handleAssignCourse = async (e) => {
    e.preventDefault();
    await fetch('http://127.0.0.1:8000/assignments', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ course_id: parseInt(assignForm.course_id), employee_id: parseInt(assignForm.employee_id) })
    });
    alert("Course Assigned!"); fetchAllAssignments(); 
    setAssignForm({ course_id: '', employee_id: '' });
    setActiveTab('progress'); 
  };

  const handleDeleteAssignment = async (assignmentId) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      await fetch(`http://127.0.0.1:8000/assignments/${assignmentId}`, { method: 'DELETE' });
      fetchAllAssignments(); 
    }
  };

  const handleDeleteFeedback = async (feedbackId) => {
    if (window.confirm("Are you sure you want to delete this employee feedback?")) {
      await fetch(`http://127.0.0.1:8000/feedback/${feedbackId}`, { method: 'DELETE' });
      fetchFeedbacks(); // Refresh the table automatically
    }
  };

  // Helper function to render star ratings beautifully
  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <span key={i} style={{ color: i < rating ? '#f59e0b' : '#cbd5e1', fontSize: '1.2rem' }}>★</span>
      );
    }
    return stars;
  };

  return (
    <div className="admin-layout">
      
      {/* --- LEFT SIDEBAR NAVIGATION --- */}
      <div className="sidebar">
        <h3>Admin Controls</h3>
        <ul className="sidebar-menu">
          <li className={`menu-item ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>
            Pending Requests
          </li>
          <li className={`menu-item ${activeTab === 'create' ? 'active' : ''}`} onClick={() => setActiveTab('create')}>
            {editingCourseId ? "Update Course" : "Create Course"}
          </li>
          <li className={`menu-item ${activeTab === 'assign' ? 'active' : ''}`} onClick={() => setActiveTab('assign')}>
            Assign Course
          </li>
          <li className={`menu-item ${activeTab === 'manage' ? 'active' : ''}`} onClick={() => setActiveTab('manage')}>
            Manage Repository
          </li>
          <li className={`menu-item ${activeTab === 'progress' ? 'active' : ''}`} onClick={() => setActiveTab('progress')}>
            Employee Progress
          </li>
          {/* NEW: Sidebar Button for Feedback */}
          <li className={`menu-item ${activeTab === 'feedback' ? 'active' : ''}`} onClick={() => { setActiveTab('feedback'); fetchFeedbacks(); }}>
            Course Feedback
          </li>
        </ul>
      </div>

      {/* --- RIGHT MAIN CONTENT AREA --- */}
      <div className="main-content">
        
        {/* TAB 1: PENDING REQUESTS */}
        {activeTab === 'pending' && (
          <div>
            <h3 className="section-title">Pending Training Requests</h3>
            <div className="panel">
              <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                {requests.length === 0 ? <li style={{ color: '#475569', fontWeight: 'bold' }}>No pending requests at this time.</li> : requests.map(r => (
                  <li key={r.id} style={{ padding: '15px 0', borderBottom: '1px solid #cbd5e1' }}>
                    <strong style={{ color: 'var(--primary-color)' }}>Req ID {r.id}:</strong> {r.course_name} ({r.duration} days)
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* TAB 2: CREATE / UPDATE COURSE */}
        {activeTab === 'create' && (
          <div>
            <h3 className="section-title">{editingCourseId ? "Update Existing Course" : "Create New Course"}</h3>
            <form onSubmit={handleCreateCourse} style={{ maxWidth: '600px' }}>
              <input placeholder="Fulfill Request ID (Optional)" type="number" value={courseForm.request_id} onChange={(e) => setCourseForm({...courseForm, request_id: e.target.value})} disabled={!!editingCourseId} />
              <input placeholder="Course Name" required value={courseForm.name} onChange={(e) => setCourseForm({...courseForm, name: e.target.value})} />
              <input placeholder="Description" required value={courseForm.description} onChange={(e) => setCourseForm({...courseForm, description: e.target.value})} />
              <input placeholder="Duration (Days)" type="number" required value={courseForm.duration} onChange={(e) => setCourseForm({...courseForm, duration: e.target.value})} />
              <input placeholder="YouTube Link (Optional)" type="url" value={courseForm.resource_link} onChange={(e) => setCourseForm({...courseForm, resource_link: e.target.value})} />
              <button type="submit">{editingCourseId ? "Update Course" : "Create Course"}</button>
              {editingCourseId && (
                <button type="button" className="btn-outline-danger" onClick={() => { setEditingCourseId(null); setCourseForm({ name: '', description: '', duration: '', resource_link: '', request_id: '' }); }}>Cancel Edit</button>
              )}
            </form>
          </div>
        )}

        {/* TAB 3: ASSIGN COURSE */}
        {activeTab === 'assign' && (
          <div>
            <h3 className="section-title">Assign Course to Employee</h3>
            <form onSubmit={handleAssignCourse} style={{ maxWidth: '600px' }}>
              <input placeholder="Course ID" type="number" required value={assignForm.course_id} onChange={(e) => setAssignForm({...assignForm, course_id: e.target.value})} />
              <input placeholder="Employee User ID" type="number" required value={assignForm.employee_id} onChange={(e) => setAssignForm({...assignForm, employee_id: e.target.value})} />
              <button type="submit">Assign to Employee</button>
            </form>
          </div>
        )}

        {/* TAB 4: MANAGE COURSES */}
        {activeTab === 'manage' && (
          <div>
            <h3 className="section-title">Manage Courses Repository</h3>
            <table>
              <thead>
                <tr><th>Course ID</th><th>Name</th><th>Duration</th><th>YouTube Link</th><th>Action</th></tr>
              </thead>
              <tbody>
                {courses.length === 0 ? <tr><td colSpan="5">No courses created yet.</td></tr> : courses.map(c => (
                  <tr key={c.id}>
                    <td>{c.id}</td><td>{c.name}</td><td>{c.duration} days</td>
                    <td>{c.resource_link ? <a href={c.resource_link} target="_blank" rel="noreferrer">View Link</a> : <span style={{ color: '#94a3b8' }}>None</span>}</td>
                    <td>
                      <button onClick={() => { 
                        setCourseForm({ name: c.name, description: c.description, duration: c.duration, resource_link: c.resource_link || '', request_id: '' }); 
                        setEditingCourseId(c.id); setActiveTab('create');
                      }}>Edit Course</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 5: EMPLOYEE PROGRESS */}
        {activeTab === 'progress' && (
          <div>
            <h3 className="section-title">Employee Progress Tracking</h3>
            <table>
              <thead>
                <tr><th>Assign ID</th><th>Course ID</th><th>Employee ID</th><th>Progress</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {allAssignments.length === 0 ? <tr><td colSpan="6">No courses assigned yet.</td></tr> : allAssignments.map(a => (
                  <tr key={a.id}>
                    <td>{a.id}</td><td>{a.course_id}</td><td>{a.employee_id}</td>
                    <td style={{ width: '30%' }}>
                      <div className="progress-container">
                        <div className={`progress-fill ${a.percentage === 100 ? 'completed' : ''}`} style={{ width: `${a.percentage}%` }}></div>
                      </div>
                      <small style={{ color: '#475569', fontWeight: 'bold' }}>{a.percentage}% Complete</small>
                    </td>
                    <td style={{ color: a.status === 'COMPLETED' ? 'var(--success-color)' : 'var(--warning-color)', fontWeight: 'bold' }}>{a.status}</td>
                    <td><button className="btn-outline-danger" onClick={() => handleDeleteAssignment(a.id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

{/* NEW TAB 6: COURSE FEEDBACK */}
        {activeTab === 'feedback' && (
          <div>
            <h3 className="section-title">Employee Course Feedback</h3>
            <table>
              <thead>
                <tr>
                  <th>FB ID</th>
                  <th>Assign ID</th>
                  <th>Rating</th>
                  <th>Employee Comments</th>
                  <th>Action</th> {/* NEW COLUMN HEADER */}
                </tr>
              </thead>
              <tbody>
                {feedbacks.length === 0 ? (
                  <tr><td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>No feedback submitted yet.</td></tr>
                ) : feedbacks.map(f => (
                  <tr key={f.id}>
                    <td>{f.id}</td>
                    <td><strong>{f.assignment_id}</strong></td>
                    <td style={{ minWidth: '120px' }}>
                      {renderStars(f.rating)}
                    </td>
                    <td style={{ maxWidth: '400px', lineHeight: '1.5' }}>
                     <span style={{ color: '#334155', fontStyle: 'italic' }}>"{f.comment || f.comments}"</span>
                    </td>
                    <td>
                      {/* NEW DELETE BUTTON */}
                      <button className="btn-outline-danger" onClick={() => handleDeleteFeedback(f.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminDashboard;