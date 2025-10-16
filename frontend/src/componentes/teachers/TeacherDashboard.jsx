import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { teacherAPI } from '../../services/api';
import Loading from '../common/Loading';

const TeacherDashboard = () => {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
  const data = await teacherAPI.getProgress();
  setProgress(data || []);
    } catch (err) {
      setError('Error al cargar el progreso');
      console.error('Error loading progress:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalAttempts = progress.reduce((sum, row) => sum + row.attempts, 0);
  const totalCorrects = progress.reduce((sum, row) => sum + row.corrects, 0);
  const overallAccuracy = totalAttempts > 0 ? (totalCorrects / totalAttempts * 100).toFixed(1) : 0;
  const totalCompleted = progress.reduce((sum, row) => sum + row.completed, 0);

  if (loading) return <Loading message="Cargando progreso..." />;
  if (error) return <div className="card text-center"><div className="card-body muted">{error}</div></div>;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Panel del Profesor</h1>
        <div>
          <Link to="/teacher/lessons" className="btn btn-primary">
            Gestionar Lecciones
          </Link>
          <Link to="/" className="btn btn-secondary">
            Inicio
          </Link>
        </div>
      </div>

      <h3>Progreso de Estudiantes</h3>

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              <th>Estudiante</th>
              <th>Intentos</th>
              <th>Correctos</th>
              <th>Precisión</th>
              <th>Lecciones Completadas</th>
              <th>Última Actividad</th>
            </tr>
          </thead>
          <tbody>
            {progress.map((row, index) => (
              <tr key={index}>
                <td>{row.name}</td>
                <td>{row.attempts}</td>
                <td>{row.corrects}</td>
                <td>
                  <span style={{display:'inline-block', padding:'0.25rem 0.6rem', borderRadius:8, color:'white', background: row.accuracy >= 80 ? '#10b981' : row.accuracy >= 60 ? '#f59e0b' : '#ef4444'}}>
                    {row.accuracy}%
                  </span>
                </td>
                <td>{row.completed}</td>
                <td>{row.last_activity || 'Sin actividad'}</td>
              </tr>
            ))}
            {progress.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center muted">No hay datos de estudiantes</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="row mt-4">
        <div className="col-md-3">
          <div className="card">
            <div className="card-body text-center">
              <h4 className="text-accent">{progress.length}</h4>
              <p className="muted">Total Estudiantes</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card">
            <div className="card-body text-center">
              <h4 className="text-accent">{totalCompleted}</h4>
              <p className="muted">Lecciones Completadas</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card">
            <div className="card-body text-center">
              <h4 className="text-accent">{totalAttempts}</h4>
              <p className="muted">Total Intentos</p>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card">
            <div className="card-body text-center">
              <h4 className="text-accent">{overallAccuracy}%</h4>
              <p className="muted">Precisión General</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;