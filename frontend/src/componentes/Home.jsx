import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => (
  <div className="landing">
    <header className="main-header fade-in">
      <div className="header-content">
        <h1 className="main-title">Braille — Aprendizaje táctil</h1>
        <p className="main-subtitle">Plataforma interactiva para enseñar y practicar lectura en Braille con ejercicios guiados y seguimiento.</p>

        <div className="grid-2 header-grid" style={{marginTop: '1.5rem'}}>
          <div className="hero-copy">
            <p className="hero-lead">Empieza con lecciones cortas y prácticas. Diseñado para educadores y estudiantes, con dispositivos integrados para ejercicios táctiles.</p>
            <div className="hero-ctas" style={{marginTop: '1.25rem'}}>
              <Link to="/students" className="btn btn-primary lift" style={{marginRight: '0.8rem'}}>Empezar</Link>
              <Link to="/teacher" className="btn btn-secondary lift">Panel de Profesor</Link>
            </div>
          </div>

          <div className="hero-media">
            <div className="hero-images">
              <img src="https://images.vexels.com/media/users/3/165753/raw/9e99884723acfd9fb6976fbcb668a84d-love-braile-t-shirt-design.jpg" alt="braille-sample" onError={(e)=>{e.target.style.display='none'}}/>
              <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS_OVnRP1DZTo8T6l4YZXcXgpoMAwKGaYySKA&s" alt="braille-sample2" onError={(e)=>{e.target.style.display='none'}}/>
              <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ8S7dBhZ3yZbqiJjfp8BOY_K93KfC21nrgog&s" alt="braille-sample3" onError={(e)=>{e.target.style.display='none'}}/>
            </div>
          </div>
        </div>
      </div>
    </header>

    <section className="section section-light">
      <div className="container">
        <h2 className="section-title">Qué encontrarás</h2>
        <p className="section-subtitle">Lecciones estructuradas, ejercicios con feedback, y paneles para seguimiento de progreso y gestión de dispositivos.</p>

        <div className="features-grid">
          <div className="feature-card fade-in">
            <div className="feature-icon">
              {/* Book / lesson SVG */}
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M3 5a2 2 0 0 1 2-2h12v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5z" fill="currentColor" opacity="0.08"/>
                <path d="M19 3H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12V3z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 7h6M9 11h6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="feature-title">Lecciones interactivas</div>
            <div className="feature-description">Contenido paso a paso con pistas y verificación automática.</div>
          </div>
          <div className="feature-card fade-in">
            <div className="feature-icon">
              {/* Chart SVG */}
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M3 3v18h18" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M7 13v4M12 9v8M17 5v12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="feature-title">Seguimiento</div>
            <div className="feature-description">Métricas por estudiante y progreso consolidado para docentes.</div>
          </div>
          <div className="feature-card fade-in">
            <div className="feature-icon">
              {/* Plug / device SVG */}
              <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M16 7V3M8 7V3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <rect x="7" y="7" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" fill="none"/>
              </svg>
            </div>
            <div className="feature-title">Integración de dispositivos</div>
            <div className="feature-description">Conecta tus dispositivos para prácticas táctiles reales.</div>
          </div>
        </div>
      </div>
    </section>

    <footer className="footer">
      <div className="container">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap'}}>
          <div>© {new Date().getFullYear()} Braille Project</div>
          <div>
            <Link to="/admin" className="btn btn-ghost">Administración</Link>
          </div>
        </div>
      </div>
    </footer>
  </div>
);

export default Home;