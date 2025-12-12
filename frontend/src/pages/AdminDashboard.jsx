import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Users, LogOut, Calendar } from 'lucide-react';
import { api } from '../utils/api';
import RaceForm from '../components/RaceForm';
import VolunteerManagement from '../components/VolunteerManagement';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [token, setToken] = useState('');
  const [races, setRaces] = useState([]);
  const [selectedRace, setSelectedRace] = useState(null);
  const [showRaceForm, setShowRaceForm] = useState(false);
  const [editingRace, setEditingRace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('races'); // 'races' or 'volunteers'

  useEffect(() => {
    const storedToken = localStorage.getItem('adminToken');
    if (!storedToken) {
      navigate('/admin/login');
      return;
    }

    verifyAndLoadData(storedToken);
  }, [navigate]);

  const verifyAndLoadData = async (storedToken) => {
    try {
      await api.verifyToken(storedToken);
      setToken(storedToken);
      await loadRaces(storedToken);
    } catch (err) {
      localStorage.removeItem('adminToken');
      navigate('/admin/login');
    }
  };

  const loadRaces = async (authToken) => {
    setLoading(true);
    try {
      const data = await api.admin.getRaces(authToken || token);
      setRaces(data);
    } catch (err) {
      console.error('Error cargando carreras:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  const handleDeleteRace = async (id) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta carrera? Se eliminarán todos los voluntarios asociados.')) {
      return;
    }

    try {
      await api.admin.deleteRace(token, id);
      await loadRaces();
      if (selectedRace?.id === id) {
        setSelectedRace(null);
      }
    } catch (err) {
      alert('Error al eliminar la carrera');
    }
  };

  const handleRaceSaved = async () => {
    setShowRaceForm(false);
    setEditingRace(null);
    await loadRaces();
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="header">
        <div className="header-content">
          <h1 className="header-title">Panel de Administración</h1>
          <button onClick={handleLogout} className="btn btn-danger btn-sm">
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      </div>

      <div className="container">
        {/* Navegación de vistas */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <button 
            onClick={() => setView('races')}
            className={`btn ${view === 'races' ? 'btn-primary' : 'btn-outline'}`}
          >
            <Calendar size={18} />
            Gestión de Carreras
          </button>
          <button 
            onClick={() => setView('volunteers')}
            className={`btn ${view === 'volunteers' ? 'btn-primary' : 'btn-outline'}`}
            disabled={!selectedRace}
          >
            <Users size={18} />
            Gestión de Voluntarios {selectedRace && `- ${selectedRace.name}`}
          </button>
        </div>

        {view === 'races' ? (
          <>
            {/* Lista de carreras */}
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 className="card-header" style={{ marginBottom: 0 }}>Carreras</h2>
                <button 
                  onClick={() => {
                    setEditingRace(null);
                    setShowRaceForm(true);
                  }}
                  className="btn btn-primary btn-sm"
                >
                  <Plus size={16} />
                  Nueva carrera
                </button>
              </div>

              {races.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>
                  No hay carreras creadas. Haz clic en "Nueva carrera" para comenzar.
                </p>
              ) : (
                <div className="table-container">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Nombre</th>
                        <th>Fecha</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {races.map(race => (
                        <tr key={race.id} style={{ 
                          background: selectedRace?.id === race.id ? 'var(--background)' : 'transparent' 
                        }}>
                          <td>
                            <strong>{race.name}</strong>
                          </td>
                          <td>
                            {new Date(race.date).toLocaleDateString('es-ES')}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button 
                                onClick={() => {
                                  setSelectedRace(race);
                                  setView('volunteers');
                                }}
                                className="btn btn-secondary btn-sm"
                              >
                                <Users size={14} />
                                Voluntarios
                              </button>
                              <button 
                                onClick={() => {
                                  setEditingRace(race);
                                  setShowRaceForm(true);
                                }}
                                className="btn btn-outline btn-sm"
                              >
                                <Edit size={14} />
                              </button>
                              <button 
                                onClick={() => handleDeleteRace(race.id)}
                                className="btn btn-danger btn-sm"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Formulario de carrera */}
            {showRaceForm && (
              <RaceForm 
                token={token}
                race={editingRace}
                onSave={handleRaceSaved}
                onCancel={() => {
                  setShowRaceForm(false);
                  setEditingRace(null);
                }}
              />
            )}
          </>
        ) : (
          <VolunteerManagement 
            token={token}
            race={selectedRace}
            onBack={() => setView('races')}
          />
        )}
      </div>
    </div>
  );
}
