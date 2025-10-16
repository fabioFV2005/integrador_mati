import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import Loading from '../common/Loading';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [userForm, setUserForm] = useState({ username: '', full_name: '', role: 'student', password: '1234' });
  const [deviceForm, setDeviceForm] = useState({ device_id: '', name: 'ESP32' });
  const [assignmentForm, setAssignmentForm] = useState({ device_id: '', user_id: '' });

  const [selectedSection, setSelectedSection] = useState('forms');
  const [feedback, setFeedback] = useState(null);
  const [openSection, setOpenSection] = useState({ user: true, device: false, assign: false });

  useEffect(() => { loadAdminData(); }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const data = await adminAPI.getAdminData();
      setUsers(data.users || []);
      setDevices(data.devices || []);
    } catch (err) {
      console.error(err);
      setError('Error al cargar datos de administración');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createUser(userForm);
      setFeedback({ type: 'success', message: 'Usuario creado' });
      setUserForm({ username: '', full_name: '', role: 'student', password: '1234' });
      await loadAdminData();
    } catch (err) {
      console.error(err);
      setFeedback({ type: 'danger', message: 'Error creando usuario' });
    }
  };

  const handleCreateDevice = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.createDevice(deviceForm);
      setFeedback({ type: 'success', message: 'Dispositivo creado' });
      setDeviceForm({ device_id: '', name: 'ESP32' });
      await loadAdminData();
      if (res && res.device_id) setFeedback({ type: 'success', message: `Dispositivo creado: ${res.device_id}` });
    } catch (err) {
      console.error(err);
      setFeedback({ type: 'danger', message: 'Error creando dispositivo' });
    }
  };

  const handleAssignDevice = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.assignDevice(assignmentForm);
      setFeedback({ type: 'success', message: 'Dispositivo asignado' });
      setAssignmentForm({ device_id: '', user_id: '' });
      await loadAdminData();
    } catch (err) {
      console.error(err);
      setFeedback({ type: 'danger', message: 'Error al asignar dispositivo' });
    }
  };

  if (loading) return <Loading message="Cargando datos de administración..." />;
  if (error) return <div className="card text-center"><div className="card-body muted">{error}</div></div>;

  const students = users.filter(u => u.role === 'student');
  const teachers = users.filter(u => u.role === 'teacher');

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="section-title">Panel de Administración</h1>
        <Link to="/" className="btn btn-secondary">Inicio</Link>
      </div>

      {feedback && (
        <div className={`card mb-3 ${feedback.type === 'danger' ? 'border-danger' : 'border-success'}`}>
          <div className="card-body">{feedback.message}</div>
        </div>
      )}

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <nav>
            <ul>
              <li className={`admin-nav-item ${selectedSection === 'forms' ? 'active' : ''}`} onClick={() => setSelectedSection('forms')}>Formularios</li>
              <li className={`admin-nav-item ${selectedSection === 'users' ? 'active' : ''}`} onClick={() => setSelectedSection('users')}>Usuarios</li>
              <li className={`admin-nav-item ${selectedSection === 'devices' ? 'active' : ''}`} onClick={() => setSelectedSection('devices')}>Dispositivos</li>
              <li className={`admin-nav-item ${selectedSection === 'stats' ? 'active' : ''}`} onClick={() => setSelectedSection('stats')}>Estadísticas</li>
            </ul>
          </nav>
        </aside>

        <main className="admin-main">
          {selectedSection === 'forms' && (
            <div className="form-card fade-in">
              <div className="card-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <h5>Formularios Rápidos</h5>
                <div>
                  <button className="panel-toggle" onClick={() => setOpenSection({...openSection, user: !openSection.user})}>{openSection.user ? '▼' : '►'} Usuario</button>
                  <button className="panel-toggle" onClick={() => setOpenSection({...openSection, device: !openSection.device})}>{openSection.device ? '▼' : '►'} Dispositivo</button>
                  <button className="panel-toggle" onClick={() => setOpenSection({...openSection, assign: !openSection.assign})}>{openSection.assign ? '▼' : '►'} Asignar</button>
                </div>
              </div>

              <div className={`collapse ${openSection.user ? 'show' : ''}`}>
                <div className="form-section">
                  <label className="muted">Crear Usuario</label>
                  <form onSubmit={handleCreateUser} className="grid-2">
                    <input type="text" className="form-control" name="username" placeholder="Usuario" value={userForm.username} onChange={(e) => setUserForm({...userForm, username: e.target.value})} required />
                    <input type="text" className="form-control" name="full_name" placeholder="Nombre completo" value={userForm.full_name} onChange={(e) => setUserForm({...userForm, full_name: e.target.value})} required />
                    <select className="form-control" name="role" value={userForm.role} onChange={(e) => setUserForm({...userForm, role: e.target.value})} required>
                      <option value="student">Estudiante</option>
                      <option value="teacher">Profesor</option>
                      <option value="admin">Administrador</option>
                    </select>
                    <input type="password" className="form-control" name="password" value={userForm.password} onChange={(e) => setUserForm({...userForm, password: e.target.value})} placeholder="Contraseña" />
                    <div className="form-actions">
                      <button type="submit" className="btn btn-primary">Crear Usuario</button>
                    </div>
                  </form>
                </div>
              </div>

              <div className={`collapse ${openSection.device ? 'show' : ''}`}>
                <div className="form-section">
                  <label className="muted">Registrar Dispositivo</label>
                  <form onSubmit={handleCreateDevice} className="input-inline">
                    <input type="text" className="form-control" name="device_id" placeholder="ID del Dispositivo (opcional)" value={deviceForm.device_id} onChange={(e) => setDeviceForm({...deviceForm, device_id: e.target.value})} />
                    <button type="submit" className="btn btn-primary">Registrar</button>
                  </form>
                </div>
              </div>

              <div className={`collapse ${openSection.assign ? 'show' : ''}`}>
                <div className="form-section">
                  <label className="muted">Asignar Dispositivo</label>
                  <form onSubmit={handleAssignDevice} className="input-inline">
                    <select className="form-control" name="device_id" value={assignmentForm.device_id} onChange={(e) => setAssignmentForm({...assignmentForm, device_id: e.target.value})} required>
                      <option value="">Seleccionar Dispositivo</option>
                      {devices.map(device => <option key={device.id} value={device.id}>{device.id}</option>)}
                    </select>
                    <select className="form-control" name="user_id" value={assignmentForm.user_id} onChange={(e) => setAssignmentForm({...assignmentForm, user_id: e.target.value})}>
                      <option value="">Sin asignar</option>
                      {users.map(user => <option key={user.id} value={user.id}>{user.full_name}</option>)}
                    </select>
                    <button type="submit" className="btn btn-primary">Asignar</button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {selectedSection === 'devices' && (
            <div>
              <div className="card fade-in">
                <div className="card-header"><h5>Gestión de Dispositivos</h5></div>
                <div className="card-body">
                  <form onSubmit={handleCreateDevice} className="mb-4">
                    <div className="row g-2">
                      <div className="col-md-8">
                        <input type="text" className="form-control" name="device_id" placeholder="ID del Dispositivo (se puede dejar vacío para autogenerar)" value={deviceForm.device_id} onChange={(e) => setDeviceForm({...deviceForm, device_id: e.target.value})} />
                      </div>
                      <div className="col-md-4">
                        <button type="submit" className="btn btn-primary w-100">Registrar</button>
                      </div>
                    </div>
                  </form>

                  <h6>Dispositivos Registrados</h6>
                  <div className="table-responsive">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Nombre</th>
                          <th>Última Conexión</th>
                          <th>Usuario Asignado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {devices.map((device) => {
                          const assignedUser = users.find(user => user.id === device.assigned_user_id);
                          return (
                            <tr key={device.id}>
                              <td>{device.id}</td>
                              <td>{device.name}</td>
                              <td>{device.last_seen ? new Date(device.last_seen).toLocaleDateString() : 'Nunca'}</td>
                              <td>{assignedUser ? assignedUser.full_name : 'No asignado'}</td>
                            </tr>
                          );
                        })}
                        {devices.length === 0 && (
                          <tr>
                            <td colSpan="4" className="text-center muted">No hay dispositivos</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedSection === 'assign' && (
            <div>
              <div className="card fade-in">
                <div className="card-header"><h5>Asignar Dispositivo</h5></div>
                <div className="card-body">
                  <form onSubmit={handleAssignDevice} className="mb-4">
                    <div className="row g-2">
                      <div className="col-md-5">
                        <select className="form-control" name="device_id" value={assignmentForm.device_id} onChange={(e) => setAssignmentForm({...assignmentForm, device_id: e.target.value})} required>
                          <option value="">Seleccionar Dispositivo</option>
                          {devices.map(device => <option key={device.id} value={device.id}>{device.id}</option>)}
                        </select>
                      </div>
                      <div className="col-md-5">
                        <select className="form-control" name="user_id" value={assignmentForm.user_id} onChange={(e) => setAssignmentForm({...assignmentForm, user_id: e.target.value})}>
                          <option value="">Sin asignar</option>
                          {users.map(user => <option key={user.id} value={user.id}>{user.full_name}</option>)}
                        </select>
                      </div>
                      <div className="col-md-2">
                        <button type="submit" className="btn btn-primary w-100">Asignar</button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {selectedSection === 'stats' && (
            <div>
              <div className="card">
                <div className="card-header"><h5>Estadísticas del Sistema</h5></div>
                <div className="card-body">
                  <div className="row text-center">
                    <div className="col-md-3">
                      <h4>{users.length}</h4>
                      <p className="muted">Usuarios Totales</p>
                    </div>
                    <div className="col-md-3">
                      <h4>{students.length}</h4>
                      <p className="muted">Estudiantes</p>
                    </div>
                    <div className="col-md-3">
                      <h4>{teachers.length}</h4>
                      <p className="muted">Profesores</p>
                    </div>
                    <div className="col-md-3">
                      <h4>{devices.length}</h4>
                      <p className="muted">Dispositivos</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;