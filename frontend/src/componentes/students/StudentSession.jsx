import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studentAPI } from '../../services/api';
import Loading from '../common/Loading';

const StudentSession = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [sessionData, setSessionData] = useState(null);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPrompt();
  }, [sessionId]);

  const loadPrompt = async () => {
    try {
  const data = await studentAPI.getSessionPrompt(sessionId);
  setSessionData(data || {});
      setFeedback(null);
    } catch (err) {
      setFeedback({ type: 'danger', message: 'Error al cargar la lección' });
      console.error('Error loading prompt:', err);
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!answer.trim()) {
      setFeedback({ type: 'warning', message: 'Por favor escribe una respuesta' });
      return;
    }

    try {
      const response = await studentAPI.submitAnswer(sessionId, answer);
      const data = response.data;

      if (data.correct) {
        setFeedback({ type: 'success', message: '¡Correcto!' });
        setAnswer('');
        setTimeout(loadPrompt, 1500);
      } else {
        const hint = data.hint ? `<p class="mt-2"><strong>Pista:</strong> ${data.hint}</p>` : '';
        setFeedback({ 
          type: 'danger', 
          message: `Incorrecto. Intenta nuevamente. ${hint}` 
        });
        
        if (data.attempts >= data.max_attempts) {
          setTimeout(loadPrompt, 2000);
        }
      }
    } catch (err) {
      setFeedback({ type: 'danger', message: 'Error al enviar la respuesta' });
      console.error('Error submitting answer:', err);
    }
  };

  const skipStep = async () => {
    if (!window.confirm('¿Estás seguro de que quieres saltar este paso?')) return;

    try {
      await studentAPI.skipStep(sessionId);
      setFeedback({ type: 'info', message: 'Paso saltado' });
      setTimeout(loadPrompt, 1000);
    } catch (err) {
      setFeedback({ type: 'danger', message: 'Error al saltar el paso' });
      console.error('Error skipping step:', err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      submitAnswer();
    }
  };

  if (loading) {
    return (
      <div className="container mt-4">
        <Loading message="Cargando lección..." />
      </div>
    );
  }

  if (sessionData?.error) {
    return (
      <div className="container mt-4">
        <div className="card text-center">
          <div className="card-body">
            <h5>Error</h5>
            <p className="muted">{sessionData.error}</p>
            <div className="mt-3">
              <button onClick={() => navigate(-1)} className="btn btn-secondary">Volver</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (sessionData?.finished) {
    return (
      <div className="container mt-4">
        <div className="card text-center">
          <div className="card-body">
            <h4 className="text-accent">¡Lección Completada!</h4>
            <p className="h5 muted">Puntuación final: {sessionData.score}</p>
            <div className="mt-3 d-flex justify-content-center gap-2">
              {sessionData.next_lesson && (
                <button onClick={() => navigate(`/start/${sessionData.user_id}/${sessionData.next_lesson}`)} className="btn btn-primary">Siguiente Lección</button>
              )}
              <button onClick={() => navigate(`/student/${sessionData.user_id}`)} className="btn btn-secondary">Volver al Inicio</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="card">
        <div className="card-header">
          <h4>Práctica - Sesión: {sessionId}</h4>
        </div>
        <div className="card-body">
          <div className="practice-content">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5>Paso {sessionData.step_index + 1}</h5>
              <span style={{background: 'var(--mint-400)', color: 'white', padding: '0.25rem 0.6rem', borderRadius: 8}}>Puntuación: {sessionData.score}</span>
            </div>

            <div className="card mb-3">
              <div className="card-body">
                <h6 className="card-title">Instrucción:</h6>
                <p className="card-text fs-5">{sessionData.prompt}</p>
              </div>
            </div>

            <div className="mb-3">
              <label htmlFor="answer" className="form-label">Tu respuesta:</label>
              <input
                type="text"
                id="answer"
                className="form-control form-control-lg"
                placeholder="Escribe aquí..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyPress={handleKeyPress}
                autoComplete="off"
                autoFocus
              />
            </div>

            <div className="d-flex gap-2 mb-3">
              <button onClick={submitAnswer} className="btn btn-primary">Enviar Respuesta</button>
              <button onClick={skipStep} className="btn btn-ghost">Saltar</button>
            </div>

            <div className="mb-3">
              <div className="card p-2">
                <div style={{height:8, background:'#eefaf2', borderRadius:8, overflow:'hidden'}}>
                  <div style={{height:8, background:'linear-gradient(90deg,var(--mint-300),var(--mint-400))', width: `${(sessionData.attempts / sessionData.max_attempts) * 100}%`, transition:'width 240ms'}} />
                </div>
                <div className="muted small mt-2">Intentos: {sessionData.attempts} / {sessionData.max_attempts}</div>
              </div>
            </div>

            {feedback && (
              <div className={`card mt-3`}>
                <div className="card-body" dangerouslySetInnerHTML={{ __html: feedback.message }} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentSession;