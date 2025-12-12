import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Upload, Image as ImageIcon, ArrowLeft } from 'lucide-react';
import { api } from '../utils/api';

export default function VolunteerManagement({ token, race, onBack }) {
  const [volunteers, setVolunteers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingVolunteer, setEditingVolunteer] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (race) {
      loadVolunteers();
    }
  }, [race]);

  const loadVolunteers = async () => {
    setLoading(true);
    try {
      const data = await api.admin.getVolunteers(token, race.id);
      setVolunteers(data);
    } catch (err) {
      console.error('Error cargando voluntarios:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este voluntario?')) return;

    try {
      await api.admin.deleteVolunteer(token, id);
      await loadVolunteers();
    } catch (err) {
      alert('Error al eliminar voluntario');
    }
  };

  const handleFormSave = async () => {
    setShowForm(false);
    setEditingVolunteer(null);
    await loadVolunteers();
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
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <button onClick={onBack} className="btn btn-outline btn-sm" style={{ marginBottom: '0.5rem' }}>
              <ArrowLeft size={16} />
              Volver a carreras
            </button>
            <h2 className="card-header" style={{ marginBottom: 0 }}>
              Voluntarios - {race.name}
            </h2>
          </div>
          <button 
            onClick={() => {
              setEditingVolunteer(null);
              setShowForm(true);
            }}
            className="btn btn-primary btn-sm"
          >
            <Plus size={16} />
            Nuevo voluntario
          </button>
        </div>

        {volunteers.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>
            No hay voluntarios registrados. Haz clic en "Nuevo voluntario" para comenzar.
          </p>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Nº</th>
                  <th>Nombre</th>
                  <th>Puesto</th>
                  <th>Hora</th>
                  <th>Ubicación</th>
                  <th>Pago</th>
                  <th>Fotos</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {volunteers.map(volunteer => (
                  <tr key={volunteer.id}>
                    <td><strong>{volunteer.volunteer_number}</strong></td>
                    <td>{volunteer.name || '-'}</td>
                    <td>{volunteer.position}</td>
                    <td>{volunteer.presentation_time}</td>
                    <td>{volunteer.location}</td>
                    <td>{volunteer.payment}€</td>
                    <td>{volunteer.photos?.length || 0}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button 
                          onClick={() => {
                            setEditingVolunteer(volunteer);
                            setShowForm(true);
                          }}
                          className="btn btn-outline btn-sm"
                        >
                          <Edit size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(volunteer.id)}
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

      {showForm && (
        <VolunteerForm 
          token={token}
          raceId={race.id}
          volunteer={editingVolunteer}
          onSave={handleFormSave}
          onCancel={() => {
            setShowForm(false);
            setEditingVolunteer(null);
          }}
        />
      )}
    </div>
  );
}

function VolunteerForm({ token, raceId, volunteer, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    volunteer_number: '',
    name: '',
    position: '',
    presentation_time: '',
    location: '',
    location_map_link: '',
    payment: 0,
    instructions: ''
  });
  const [photos, setPhotos] = useState([]);
  const [existingPhotos, setExistingPhotos] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (volunteer) {
      setFormData({
        volunteer_number: volunteer.volunteer_number || '',
        name: volunteer.name || '',
        position: volunteer.position || '',
        presentation_time: volunteer.presentation_time || '',
        location: volunteer.location || '',
        location_map_link: volunteer.location_map_link || '',
        payment: volunteer.payment || 0,
        instructions: volunteer.instructions || ''
      });
      setExistingPhotos(volunteer.photos || []);
    }
  }, [volunteer]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let volunteerId;

      if (volunteer) {
        await api.admin.updateVolunteer(token, volunteer.id, formData);
        volunteerId = volunteer.id;
      } else {
        const result = await api.admin.createVolunteer(token, raceId, formData);
        volunteerId = result.id;
      }

      // Subir fotos si hay
      if (photos.length > 0 && volunteerId) {
        const photosData = new FormData();
        photos.forEach(photo => {
          photosData.append('photos', photo);
        });
        await api.admin.uploadVolunteerPhotos(token, volunteerId, photosData);
      }

      onSave();
    } catch (err) {
      if (err.message && err.message.includes('Ya existe')) {
        alert('Ya existe un voluntario con ese número en esta carrera');
      } else {
        alert('Error al guardar voluntario');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePhoto = async (photoId) => {
    if (!window.confirm('¿Eliminar esta foto?')) return;

    try {
      await api.admin.deleteVolunteerPhoto(token, volunteer.id, photoId);
      setExistingPhotos(existingPhotos.filter(photo => photo.id !== photoId));
    } catch (err) {
      alert('Error al eliminar foto');
    }
  };

  return (
    <div className="card">
      <h3 className="card-header">{volunteer ? 'Editar Voluntario' : 'Nuevo Voluntario'}</h3>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Número de voluntario *</label>
            <input 
              type="text"
              name="volunteer_number"
              className="form-input"
              value={formData.volunteer_number}
              onChange={handleChange}
              required
              placeholder="Ej: 001, V-25"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nombre (opcional)</label>
            <input 
              type="text"
              name="name"
              className="form-input"
              value={formData.name}
              onChange={handleChange}
              placeholder="Nombre del voluntario"
            />
          </div>
        </div>

        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Puesto / Rol *</label>
            <input 
              type="text"
              name="position"
              className="form-input"
              value={formData.position}
              onChange={handleChange}
              required
              placeholder="Ej: Avituallamiento km 5"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Hora de presentación *</label>
            <input 
              type="text"
              name="presentation_time"
              className="form-input"
              value={formData.presentation_time}
              onChange={handleChange}
              required
              placeholder="Ej: 08:00h"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Ubicación *</label>
          <input 
            type="text"
            name="location"
            className="form-input"
            value={formData.location}
            onChange={handleChange}
            required
            placeholder="Ej: Km 5 del recorrido, junto al puente"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Enlace a Google Maps</label>
          <input 
            type="url"
            name="location_map_link"
            className="form-input"
            value={formData.location_map_link}
            onChange={handleChange}
            placeholder="https://maps.google.com/..."
          />
        </div>

        <div className="form-group">
          <label className="form-label">Pago (€)</label>
          <input 
            type="number"
            name="payment"
            className="form-input"
            value={formData.payment}
            onChange={handleChange}
            min="0"
            step="0.01"
            placeholder="0.00"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Instrucciones</label>
          <textarea 
            name="instructions"
            className="form-textarea"
            value={formData.instructions}
            onChange={handleChange}
            placeholder="Describe qué tiene que hacer el voluntario..."
            style={{ minHeight: '150px' }}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            <ImageIcon size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
            Fotos del puesto
          </label>
          <input 
            type="file"
            className="form-input form-file"
            multiple
            accept="image/*"
            onChange={(e) => setPhotos(Array.from(e.target.files))}
          />
          {photos.length > 0 && (
            <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-light)' }}>
              {photos.length} foto(s) seleccionada(s)
            </div>
          )}
        </div>

        {existingPhotos.length > 0 && (
          <div className="form-group">
            <label className="form-label">Fotos actuales</label>
            <div className="photo-grid">
              {existingPhotos.map(photo => (
                <div key={photo.id} className="photo-item">
                  <img src={`/uploads/${photo.filename}`} alt={photo.original_name} />
                  <button 
                    type="button"
                    onClick={() => handleDeletePhoto(photo.id)}
                    style={{
                      position: 'absolute',
                      top: '0.5rem',
                      right: '0.5rem',
                      background: 'var(--danger)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '50%',
                      width: '30px',
                      height: '30px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Guardando...' : (volunteer ? 'Actualizar voluntario' : 'Crear voluntario')}
          </button>
          <button type="button" onClick={onCancel} className="btn btn-outline">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
