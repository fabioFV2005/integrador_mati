import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { teacherAPI } from '../../services/api';
import Loading from '../common/Loading';

const LessonManager = () => {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    lesson_id: '',
    title: '',
    description: '',
    steps: ''
  });

  useEffect(() => {
    loadLessons();
  }, []);

  const loadLessons = async () => {
    try {
      const data = await teacherAPI.getLessons();
      setLessons(data || []);
    } catch (err) {
      setError('Error al cargar lecciones');
      console.error('Error loading lessons:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await teacherAPI.createLesson(formData);
      await loadLessons();
      setFormData({
        lesson_id: '',
        title: '',
        description: '',
        steps: ''
      });
      alert('Lección guardada exitosamente');
    } catch (err) {
      alert('Error al guardar la lección');
      console.error('Error creating lesson:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (loading) return <Loading message="Cargando lecciones..." />;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Gestión de Lecciones</h1>
        <Link to="/teacher" className="btn btn-secondary">
          Volver al Panel
        </Link>
      </div>

      <div className="row">
        <div className="col-md-6">
          <div className="card fade-in">
            <div className="card-header">
              <h5>Crear/Editar Lección</h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="lesson_id" className="form-label">ID de la Lección</label>
                  <input type="text" className="form-control" id="lesson_id" name="lesson_id" value={formData.lesson_id} onChange={handleChange} placeholder="ej: leccion1" required />
                </div>

                <div className="mb-3">
                  <label htmlFor="title" className="form-label">Título</label>
                  <input type="text" className="form-control" id="title" name="title" value={formData.title} onChange={handleChange} placeholder="Título de la lección" required />
                </div>

                <div className="mb-3">
                  <label htmlFor="description" className="form-label">Descripción</label>
                  <textarea className="form-control" id="description" name="description" value={formData.description} onChange={handleChange} rows="2" placeholder="Descripción opcional" />
                </div>

                <div className="mb-3">
                  <label htmlFor="steps" className="form-label">Pasos de la Lección</label>
                  <textarea className="form-control" id="steps" name="steps" value={formData.steps} onChange={handleChange} rows="6" placeholder={`Formato: target|pregunta|pista\nej: hola|Escribe 'hola'|Es un saludo\nej: casa|Escribe 'casa'|Lugar donde vives`} />
                  <div className="form-text muted"><strong>Formato:</strong> Una línea por paso. Cada línea: <code>target|pregunta|pista</code> — <strong>Ejemplo:</strong> <code>hola|Escribe la palabra "hola"|Recuerda que es un saludo</code></div>
                </div>

                <button type="submit" className="btn btn-primary">Guardar Lección</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card fade-in">
            <div className="card-header">
              <h5>Lecciones Existentes</h5>
            </div>
            <div className="card-body">
              {lessons.map((lesson) => (
                <div className="card mb-2" key={lesson.id}>
                  <div className="card-body">
                    <h6 className="card-title">{lesson.title}</h6>
                    <p className="card-text muted small">{lesson.description}</p>
                    <p className="card-text"><strong>ID:</strong> {lesson.id}</p>
                  </div>
                </div>
              ))}
              {lessons.length === 0 && (
                <p className="muted">No hay lecciones creadas.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonManager;