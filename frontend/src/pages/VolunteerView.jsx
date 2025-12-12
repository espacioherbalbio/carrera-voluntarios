import { useState, useEffect } from 'react';
import { MapPin, Clock, Phone, FileText, Info, Euro, Image as ImageIcon } from 'lucide-react';
import { api } from '../utils/api';

export default function VolunteerView() {
  const [races, setRaces] = useState([]);
  const [selectedRace, setSelectedRace] = useState('');
  const [volunteerNumber, setVolunteerNumber] = useState('');
  const [volunteerInfo, setVolunteerInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadRaces();
  }, []);

  const loadRaces = async () => {
    try {
      const data = await api.getRaces();
      setRaces(data);
    } catch (err) {
      console.error('Error cargando carreras:', err);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!selectedRace || !volunteerNumber.trim()) {
      setError('Por favor, selecciona una carrera e introduce tu número de voluntario');
      return;
    }

    setLoading(true);
    setError('');
    setVolunteerInfo(null);

    try {
      const data = await api.getVolunteerInfo(selectedRace, volunteerNumber.trim());
      setVolunteerInfo(data);
    } catch (err) {
      setError('No encontramos ese número. Revisa o contacta con la organización.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-sm">
      <div className="header">
        <div className="header-content" style={{ justifyContent: 'center' }}>
          <h1 className="header-title">Portal de Voluntarios</h1>
        </div>
      </div>

      {!volunteerInfo ? (
        <div className="card">
          <h2 className="card-header">Accede a tu información</h2>
          
          <form onSubmit={handleSearch}>
            <div className="form-group">
              <label className="form-label">Selecciona la carrera</label>
              <select 
                className="form-select"
                value={selectedRace}
                onChange={(e) => setSelectedRace(e.target.value)}
                required
              >
                <option value="">-- Selecciona una carrera --</option>
                {races.map(race => (
                  <option key={race.id} value={race.id}>
                    {race.name} - {new Date(race.date).toLocaleDateString('es-ES')}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Número de voluntario</label>
              <input 
                type="text"
                className="form-input"
                placeholder="Ej: 001, V-25, etc."
                value={volunteerNumber}
                onChange={(e) => setVolunteerNumber(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="error-box">
                <Info className="error-box-icon" size={20} />
                <div>
                  <div className="info-box-title">Error</div>
                  <div className="info-box-text">{error}</div>
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Buscando...' : 'Ver mi información'}
            </button>
          </form>
        </div>
      ) : (
        <div>
          {/* Información de la carrera */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              {volunteerInfo.race.logo && (
                <img 
                  src={`/uploads/${volunteerInfo.race.logo}`} 
                  alt={volunteerInfo.race.name}
                  style={{ width: '60px', height: '60px', objectFit: 'contain' }}
                />
              )}
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>
                  {volunteerInfo.race.name}
                </h2>
                <p style={{ color: 'var(--text-light)' }}>
                  {new Date(volunteerInfo.race.date).toLocaleDateString('es-ES', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Información del voluntario */}
          <div className="card">
            <h3 className="card-header">Tu asignación - Voluntario {volunteerInfo.volunteer.volunteer_number}</h3>
            
            {volunteerInfo.volunteer.name && (
              <p style={{ fontSize: '1.125rem', marginBottom: '1rem', fontWeight: '500' }}>
                {volunteerInfo.volunteer.name}
              </p>
            )}

            <div className="info-box">
              <Clock className="info-box-icon" size={24} />
              <div className="info-box-content">
                <div className="info-box-title">Hora de presentación</div>
                <div style={{ fontSize: '1.125rem', fontWeight: '600', color: 'var(--text)' }}>
                  {volunteerInfo.volunteer.presentation_time}
                </div>
              </div>
            </div>

            <div className="info-box">
              <MapPin className="info-box-icon" size={24} />
              <div className="info-box-content">
                <div className="info-box-title">Ubicación</div>
                <div style={{ fontSize: '1rem', fontWeight: '500', color: 'var(--text)', marginBottom: '0.5rem' }}>
                  {volunteerInfo.volunteer.location}
                </div>
                {volunteerInfo.volunteer.location_map_link && (
                  <a 
                    href={volunteerInfo.volunteer.location_map_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="map-link"
                  >
                    <MapPin size={18} />
                    Ver en Google Maps
                  </a>
                )}
              </div>
            </div>

            <div className="info-box">
              <FileText className="info-box-icon" size={24} />
              <div className="info-box-content">
                <div className="info-box-title">Puesto / Rol</div>
                <div style={{ fontSize: '1.125rem', fontWeight: '600', color: 'var(--text)' }}>
                  {volunteerInfo.volunteer.position}
                </div>
              </div>
            </div>

            {volunteerInfo.volunteer.payment > 0 && (
              <div className="success-box">
                <Euro className="success-box-icon" size={24} />
                <div>
                  <div className="info-box-title">Compensación</div>
                  <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>
                    {volunteerInfo.volunteer.payment}€
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Instrucciones */}
          {volunteerInfo.volunteer.instructions && (
            <div className="card">
              <h3 className="card-header">Qué tienes que hacer</h3>
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                {volunteerInfo.volunteer.instructions}
              </div>
            </div>
          )}

          {/* Fotos del puesto */}
          {volunteerInfo.volunteer.photos && volunteerInfo.volunteer.photos.length > 0 && (
            <div className="card">
              <h3 className="card-header">
                <ImageIcon size={20} style={{ display: 'inline', marginRight: '0.5rem' }} />
                Fotos del puesto
              </h3>
              <div className="photo-grid">
                {volunteerInfo.volunteer.photos.map(photo => (
                  <div key={photo.id} className="photo-item">
                    <img 
                      src={`/uploads/${photo.filename}`} 
                      alt={photo.original_name}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Información general de la carrera */}
          <div className="card">
            <h3 className="card-header">Información general de la carrera</h3>
            
            {volunteerInfo.race.general_info && (
              <div style={{ marginBottom: '1rem', whiteSpace: 'pre-wrap' }}>
                {volunteerInfo.race.general_info}
              </div>
            )}

            {volunteerInfo.race.start_times && (
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Horarios de salida</h4>
                <p style={{ whiteSpace: 'pre-wrap' }}>{volunteerInfo.race.start_times}</p>
              </div>
            )}

            {volunteerInfo.race.distances && (
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Distancias / Disciplinas</h4>
                <p style={{ whiteSpace: 'pre-wrap' }}>{volunteerInfo.race.distances}</p>
              </div>
            )}

            {volunteerInfo.race.start_location && (
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Salida / Meta</h4>
                <p>{volunteerInfo.race.start_location}</p>
              </div>
            )}

            {volunteerInfo.race.contact_phone && (
              <div className="info-box">
                <Phone className="info-box-icon" size={20} />
                <div>
                  <div className="info-box-title">Contacto organización</div>
                  <a href={`tel:${volunteerInfo.race.contact_phone}`} style={{ fontSize: '1.125rem', fontWeight: '600' }}>
                    {volunteerInfo.race.contact_phone}
                  </a>
                </div>
              </div>
            )}

            {volunteerInfo.race.map_link && (
              <div style={{ marginTop: '1rem' }}>
                <a 
                  href={volunteerInfo.race.map_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-block"
                >
                  <MapPin size={18} />
                  Ver plano general de voluntarios
                </a>
              </div>
            )}

            {volunteerInfo.race.documents && volunteerInfo.race.documents.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                <h4 style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Documentos</h4>
                {volunteerInfo.race.documents.map(doc => (
                  <a 
                    key={doc.id}
                    href={`/uploads/${doc.filename}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline"
                    style={{ marginRight: '0.5rem', marginBottom: '0.5rem' }}
                  >
                    <FileText size={16} />
                    {doc.original_name}
                  </a>
                ))}
              </div>
            )}
          </div>

          <button 
            onClick={() => {
              setVolunteerInfo(null);
              setVolunteerNumber('');
              setSelectedRace('');
            }}
            className="btn btn-outline btn-block"
          >
            Buscar otro voluntario
          </button>
        </div>
      )}
    </div>
  );
}
