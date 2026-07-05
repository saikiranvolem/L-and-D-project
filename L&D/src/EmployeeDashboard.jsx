import React, { useState, useEffect } from 'react';

function EmployeeDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('learning');
  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [feedbackForm, setFeedbackForm] = useState({ assignment_id: '', rating: '5', comments: '' });

  const fetchData = async () => {
    const assigRes = await fetch('http://127.0.0.1:8000/assignments');
    const courseRes = await fetch('http://127.0.0.1:8000/courses');
    
    if (assigRes.ok && courseRes.ok) {
      const assigData = await assigRes.json();
      const courseData = await courseRes.json();
      setAssignments(assigData.filter(a => a.employee_id === user.id));
      setCourses(courseData);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const getCourseDetails = (courseId) => {
    return courses.find(c => c.id === courseId) || {};
  };

  const handleProgressChange = async (assignmentId, newPercentage) => {
    const val = parseInt(newPercentage);

    // 1. INSTANTLY update the screen so the slider moves smoothly!
    setAssignments(prevAssignments => prevAssignments.map(a => {
      if (a.id === assignmentId) {
        // Also instantly change status to COMPLETED if they hit 100%
        return { ...a, percentage: val, status: val === 100 ? 'COMPLETED' : 'ONGOING' };
      }
      return a;
    }));

    // 2. Quietly send the new number to the Python backend in the background
    try {
      await fetch(`http://127.0.0.1:8000/assignments/${assignmentId}/progress?percentage=${val}`, {
        method: 'PUT'
      });
    } catch (error) {
      console.error("Failed to save progress", error);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    await fetch('http://127.0.0.1:8000/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        assignment_id: parseInt(feedbackForm.assignment_id),
        rating: parseInt(feedbackForm.rating),
        comment: feedbackForm.comments,  // Sends singular just in case Python wants this!
        comments: feedbackForm.comments  // Sends plural just in case Python wants this!
      })
    });
    alert("Feedback Submitted!");
    setFeedbackForm({ assignment_id: '', rating: '5', comments: '' });
  };

  const completedCount = assignments.filter(a => a.percentage === 100).length;

  return (
    <div className="admin-layout">
      
      {/* --- SIDEBAR --- */}
      <div className="sidebar">
        <h3>Learning Portal</h3>
        <ul className="sidebar-menu">
          <li className={`menu-item ${activeTab === 'learning' ? 'active' : ''}`} onClick={() => setActiveTab('learning')}>
            My Learning
          </li>
          <li className={`menu-item ${activeTab === 'feedback' ? 'active' : ''}`} onClick={() => setActiveTab('feedback')}>
            Submit Feedback
          </li>
        </ul>
      </div>

      {/* --- MAIN CONTENT --- */}
      <div className="main-content">

        {/* TAB 1: MY LEARNING (Includes Counter and Table) */}
        {activeTab === 'learning' && (
          <div>
            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
              <div className="summary-card blue">
                <h4>Total Courses Completed</h4>
                <h2>{completedCount}</h2>
              </div>
              <div className="summary-card orange">
                <h4>Active Assignments</h4>
                <h2>{assignments.length - completedCount}</h2>
              </div>
            </div>

            <h3 className="section-title">My Assigned Courses</h3>
            <table>
              <thead>
                <tr><th>Course Details</th><th>Duration</th><th>Resource Link</th><th>Progress Tracking</th><th>Status</th></tr>
              </thead>
              <tbody>
                {assignments.length === 0 ? <tr><td colSpan="5">No courses assigned to you yet.</td></tr> : assignments.map(a => {
                  const course = getCourseDetails(a.course_id);
                  return (
                    <tr key={a.id}>
                      <td>
                        <strong>{course.name || `Course ${a.course_id}`}</strong><br/>
                        <small style={{ color: 'var(--text-muted)' }}>{course.description}</small>
                      </td>
                      <td>{course.duration ? `${course.duration} days` : 'N/A'}</td>
                      <td>
                        {course.resource_link ? <a href={course.resource_link} target="_blank" rel="noreferrer">Watch Video</a> : <span style={{ color: '#94a3b8' }}>None</span>}
                      </td>
                      <td style={{ width: '30%' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                          <input 
                            type="range" min="0" max="100" value={a.percentage} 
                            onChange={(e) => handleProgressChange(a.id, e.target.value)}
                            disabled={a.percentage === 100}
                          />
                          <span style={{ fontWeight: 'bold', width: '45px' }}>{a.percentage}%</span>
                        </div>
                        <div className="progress-container" style={{ marginTop: '5px' }}>
                          <div className={`progress-fill ${a.percentage === 100 ? 'completed' : ''}`} style={{ width: `${a.percentage}%` }}></div>
                        </div>
                      </td>
                      <td style={{ color: a.status === 'COMPLETED' ? 'var(--success-color)' : 'var(--warning-color)', fontWeight: 'bold' }}>
                        {a.status}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: SUBMIT FEEDBACK */}
        {activeTab === 'feedback' && (
          <div>
            <h3 className="section-title">Submit Course Feedback</h3>
            <form className="panel" onSubmit={handleFeedbackSubmit} style={{ maxWidth: '600px' }}>
              <input 
                placeholder="Assignment ID (Check table)" type="number" required 
                value={feedbackForm.assignment_id} onChange={(e) => setFeedbackForm({...feedbackForm, assignment_id: e.target.value})} 
              />
              <select value={feedbackForm.rating} onChange={(e) => setFeedbackForm({...feedbackForm, rating: e.target.value})}>
                <option value="5">5 Stars - Excellent</option>
                <option value="4">4 Stars - Good</option>
                <option value="3">3 Stars - Average</option>
                <option value="2">2 Stars - Poor</option>
                <option value="1">1 Star - Terrible</option>
              </select>
              <textarea 
                placeholder="Write your detailed feedback here..." rows="4" required 
                value={feedbackForm.comments} onChange={(e) => setFeedbackForm({...feedbackForm, comments: e.target.value})}
              />
              <button type="submit">Submit Feedback</button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}

export default EmployeeDashboard;