//client/src/App.js
import React from 'react';
// 👇 Remove 'BrowserRouter as Router' from this line
import { Routes, Route, Navigate } from 'react-router-dom';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import './App.css';

function App() {
  return (
    // 👈 The <Router> wrapper is removed from here
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/student" element={<StudentDashboard />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
    // 👈 And removed from here
  );
}

export default App;