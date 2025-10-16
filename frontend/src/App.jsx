import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './componentes/common/Navbar';
import Home from './componentes/Home';
import StudentList from './componentes/students/StudentList';
import StudentHome from './componentes/students/StudentHome';
import StudentSession from './componentes/students/StudentSession';
import TeacherDashboard from './componentes/teachers/TeacherDashboard';
import LessonManager from './componentes/teachers/LessonManager';
import AdminPanel from './componentes/admin/AdminPanel';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/students" element={<StudentList />} />
          <Route path="/student/:id" element={<StudentHome />} />
          <Route path="/student_session/:sessionId" element={<StudentSession />} />
          <Route path="/teacher" element={<TeacherDashboard />} />
          <Route path="/teacher/lessons" element={<LessonManager />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;