import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { studentAPI } from '../../services/api';
import Loading from '../common/Loading';

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
  const data = await studentAPI.getStudents();
  setStudents(data || []);
    } catch (err) {
      setError('Error al cargar estudiantes');
      console.error('Error loading students:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading message="Cargando estudiantes..." />;
  if (error) return <div className="card text-center"><div className="card-body muted">{error}</div></div>;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="section-title">Lista de Estudiantes</h1>
        <Link to="/" className="btn btn-secondary">
          Volver al Inicio
        </Link>
      </div>

      <div className="row">
        {students.map((student) => (
          <div className="col-md-6 col-lg-4" key={student.id}>
            <div className="card h-100 fade-in lift">
              <div className="card-body">
                <h5 className="card-title">{student.full_name}</h5>
                <p className="card-text muted">
                  <strong>Usuario:</strong> {student.username}<br />
                  <strong>ID:</strong> {student.id}
                </p>
                <Link
                  to={`/student/${student.id}`}
                  className="btn btn-primary"
                >
                  Ver Lecciones
                </Link>
              </div>
            </div>
          </div>
        ))}
        {students.length === 0 && (
          <div className="col-12">
            <div className="card text-center">
              <div className="card-body muted">No hay estudiantes registrados.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentList;