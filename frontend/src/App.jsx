import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  // Form fields
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [email, setEmail] = useState(''); // new field
  const [course, setCourse] = useState('Computer Science'); // new field with default

  // List of students
  const [students, setStudents] = useState([]);
  const [editingId, setEditingId] = useState(null); // track which student is being edited
  const [searchTerm, setSearchTerm] = useState('');

  // Load from localStorage on initial render
  useEffect(() => {
    const saved = localStorage.getItem('students');
    if (saved) {
      setStudents(JSON.parse(saved));
    }
  }, []);

  // Save to localStorage whenever students list changes
  useEffect(() => {
    localStorage.setItem('students', JSON.stringify(students));
  }, [students]);

  // Form validation
  const validateForm = () => {
    if (!name.trim()) return 'Name is required';
    if (!age || isNaN(age) || age <= 0 || age > 120) return 'Age must be between 1 and 120';
    if (!rollNo || isNaN(rollNo) || rollNo <= 0 || !Number.isInteger(Number(rollNo)))
      return 'Roll No must be a positive integer';
    if (email && !/\S+@\S+\.\S+/.test(email)) return 'Email is invalid (optional but must be valid if provided)';
    // Check duplicate roll number only when adding (not editing same student)
    if (!editingId && students.some(s => s.rollNo === Number(rollNo))) {
      return 'Roll No already exists';
    }
    return '';
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    const error = validateForm();
    if (error) {
      alert(error);
      return;
    }

    const studentData = {
      id: editingId || Date.now(), // use existing id if editing
      name: name.trim(),
      age: Number(age),
      rollNo: Number(rollNo),
      email: email.trim(),
      course,
    };

    if (editingId) {
      // Update existing student
      setStudents(students.map(s => (s.id === editingId ? studentData : s)));
      setEditingId(null);
    } else {
      // Add new student
      setStudents([...students, studentData]);
    }

    // Reset form
    clearForm();
  };

  // Clear form fields
  const clearForm = () => {
    setName('');
    setAge('');
    setRollNo('');
    setEmail('');
    setCourse('Computer Science');
    setEditingId(null);
  };

  // Delete a student
  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      setStudents(students.filter(s => s.id !== id));
      if (editingId === id) clearForm(); // if we were editing this one, clear form
    }
  };

  // Edit a student (populate form)
  const handleEdit = (student) => {
    setName(student.name);
    setAge(student.age);
    setRollNo(student.rollNo);
    setEmail(student.email || '');
    setCourse(student.course || 'Computer Science');
    setEditingId(student.id);
  };

  // Filter students based on search term
  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.rollNo.toString().includes(searchTerm) ||
    (s.email && s.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Statistics
  const totalStudents = students.length;
  const averageAge = totalStudents
    ? (students.reduce((sum, s) => sum + s.age, 0) / totalStudents).toFixed(1)
    : 0;

  return (
    <div className="app-container">
      <h1>🎓 Advanced Student Registry</h1>

      {/* Search Bar */}
      <div className="input-group" style={{ marginBottom: '2rem' }}>
        <label>🔍 Search Students</label>
        <input
          type="text"
          placeholder="Search by name, roll no, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label>Name *</label>
          <input
            type="text"
            placeholder="Enter full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Age *</label>
          <input
            type="number"
            placeholder="Enter age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            min="1"
            max="120"
          />
        </div>

        <div className="input-group">
          <label>Roll Number *</label>
          <input
            type="number"
            placeholder="Enter roll number"
            value={rollNo}
            onChange={(e) => setRollNo(e.target.value)}
            min="1"
            step="1"
          />
        </div>

        <div className="input-group">
          <label>Email (optional)</label>
          <input
            type="email"
            placeholder="student@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Course</label>
          <select value={course} onChange={(e) => setCourse(e.target.value)}>
            <option>Computer Science</option>
            <option>Engineering</option>
            <option>Mathematics</option>
            <option>Physics</option>
            <option>Business</option>
            <option>Arts</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button type="submit" className="increment-btn">
            {editingId ? '✏️ Update Student' : '➕ Add Student'}
          </button>
          <button type="button" onClick={clearForm} style={{ background: '#718096' }}>
            ❌ Clear Form
          </button>
        </div>
      </form>

      {/* Statistics */}
      {students.length > 0 && (
        <div className="stats" style={{ marginTop: '2rem', padding: '1rem', background: '#f0f4f8', borderRadius: '12px' }}>
          <p><strong>📊 Total Students:</strong> {totalStudents} | <strong>📈 Average Age:</strong> {averageAge}</p>
        </div>
      )}

      {/* Students Table */}
      {filteredStudents.length > 0 ? (
        <div className="table-container" style={{ overflowX: 'auto', marginTop: '2rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#e2e8f0' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>Roll No</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Name</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Age</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Email</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Course</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s) => (
                <tr key={s.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '12px' }}>{s.rollNo}</td>
                  <td style={{ padding: '12px' }}>{s.name}</td>
                  <td style={{ padding: '12px' }}>{s.age}</td>
                  <td style={{ padding: '12px' }}>{s.email || '-'}</td>
                  <td style={{ padding: '12px' }}>{s.course}</td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <button
                      onClick={() => handleEdit(s)}
                      style={{ background: '#4299e1', marginRight: '0.5rem', padding: '6px 12px', fontSize: '0.9rem' }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(s.id)}
                      style={{ background: '#f56565', padding: '6px 12px', fontSize: '0.9rem' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        students.length > 0 && <p style={{ marginTop: '2rem' }}>No students match your search.</p>
      )}

      {students.length === 0 && (
        <p style={{ marginTop: '2rem', fontStyle: 'italic' }}>No students added yet. Use the form above to add one.</p>
      )}
    </div>
  );
};

export default App;