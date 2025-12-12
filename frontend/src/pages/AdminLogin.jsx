import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { api } from '../utils/api';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await api.login(username, password);
      
      if (data.token) {
        localStorage.setItem('adminToken', data.token);
        navigate('/admin');
      } else if (data.error) {
        setError(data.error);
      }
    } catch (err) {
      setError('Error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-sm" style={{ paddingTop: '5rem' }}>
      <div className="card" style={{ maxWidth: '400px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            width: '60px', 
            height: '60px', 
            background: 'var(--primary)', 
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <LogIn size={30} color="white" />
          </div>
          <h2 className="card-header" style={{ marginBottom: '0.5rem' }}>Panel de Administración</h2>
          <p style={{ color: 'var(--text-light)' }}>Inicia sesión para gestionar carreras y voluntarios</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Usuario</label>
            <input 
              type="text"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input 
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="error-box">
              <div className="info-box-text">{error}</div>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="divider"></div>

        <div style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-light)' }}>
          <p>Usuario por defecto: <strong>admin</strong></p>
          <p>Contraseña por defecto: <strong>admin123</strong></p>
          <p style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
            (Cambia estas credenciales en producción)
          </p>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button 
          onClick={() => navigate('/')}
          className="btn btn-outline"
        >
          Volver al portal de voluntarios
        </button>
      </div>
    </div>
  );
}
