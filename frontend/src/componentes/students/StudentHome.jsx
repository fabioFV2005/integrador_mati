import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { studentAPI } from '../../services/api';
import Loading from '../common/Loading';

const StudentHome = () => {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStudentData();
  }, [id]);

  const loadStudentData = async () => {
    try {
      const [studentResponse, lessonsResponse] = await Promise.all([
        studentAPI.getStudent(id),
        studentAPI.getLessons?.() || Promise.resolve({ data: [] })
      ]);
      
      setStudent(studentResponse || null);
      setLessons(lessonsResponse || []);
    } catch (err) {
      setError('Error al cargar datos del estudiante');
      console.error('Error loading student data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartLesson = async (lessonId) => {
    try {
      const response = await studentAPI.startSession(id, lessonId);
      window.location.href = `/student_session/${response.data.session_id}`;
    } catch (err) {
      alert('Error al iniciar la lección');
      console.error('Error starting lesson:', err);
    }
  };

  if (loading) return <Loading message="Cargando datos del estudiante..." />;
  if (error) return <div className="card text-center"><div className="card-body muted">{error}</div></div>;
  if (!student) return <div className="card text-center"><div className="card-body muted">Estudiante no encontrado</div></div>;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="section-title">Bienvenido, {student.full_name}</h1>
        <Link to="/students" className="btn btn-secondary">
          Volver a Estudiantes
        </Link>
      </div>

      <div className="row">
        <div className="col-md-8">
          <h3 className="muted">Lecciones Disponibles</h3>
          {lessons.map((lesson) => (
            <div className="card mb-3 fade-in" key={lesson.id}>
              <div className="card-body">
                <h5 className="card-title">{lesson.title}</h5>
                <p className="card-text muted">{lesson.description}</p>
                <button
                  onClick={() => handleStartLesson(lesson.id)}
                  className="btn btn-primary lift"
                >
                  Comenzar Lección
                </button>
              </div>
            </div>
          ))}
          {lessons.length === 0 && (
            <div className="card text-center">
              <div className="card-body muted">No hay lecciones disponibles.</div>
            </div>
          )}
        </div>

        <div className="col-md-4">
          <div className="card fade-in">
            <div className="card-header">
              <h5>Información del Estudiante</h5>
            </div>
            <div className="card-body">
              <p><strong>Usuario:</strong> {student.username}</p>
              <p><strong>Nombre:</strong> {student.full_name}</p>
              <p><strong>Rol:</strong> {student.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentHome;