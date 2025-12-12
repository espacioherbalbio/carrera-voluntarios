import { useState, useEffect } from 'react';
import { Upload, FileText, Trash2 } from 'lucide-react';
import { api } from '../utils/api';

export default function RaceForm({ token, race, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    general_info: '',
    start_times: '',
    distances: '',
    start_location: '',
    contact_phone: '',
    map_link: ''
  });
  const [logo, setLogo] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [existingDocuments, setExistingDocuments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (race) {
      setFormData({
        name: race.name || '',
        date: race.date || '',
        general_info: race.general_info || '',
        start_times: race.start_times || '',
        distances: race.distances || '',
        start_location: race.start_location || '',
        contact_phone: race.contact_phone || '',
        map_link: race.map_link || ''
      });
      loadRaceDetails();
    }
  }, [race]);

  const loadRaceDetails = async () => {
    if (!race) return;
    try {
      const data = await api.admin.getRace(token, race.id);
      setExistingDocuments(data.documents || []);
    } catch (err) {
      console.error('Error cargando detalles:', err);
    }
  };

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
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });
      
      if (logo) {
        data.append('logo', logo);
      }

      if (race) {
        await api.admin.updateRace(token, race.id, data);
      } else {
        const result = await api.admin.createRace(token, data);
        
        // Si hay documentos y se creó la carrera, subirlos
        if (documents.length > 0 && result.id) {
          const docsData = new FormData();
          documents.forEach(doc => {
            docsData.append('documents', doc);
          });
          await api.admin.uploadRaceDocuments(token, result.id, docsData);
        }
      }

      // Subir documentos adicionales si es edición
      if (race && documents.length > 0) {
        const docsData = new FormData();
        documents.forEach(doc => {
          docsData.append('documents', doc);
        });
        await api.admin.uploadRaceDocuments(token, race.id, docsData);
      }

      onSave();
    } catch (err) {
      alert('Error al guardar la carrera');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (docId) => {
    if (!window.confirm('¿Eliminar este documento?')) return;

    try {
      await api.admin.deleteRaceDocument(token, race.id, docId);
      setExistingDocuments(existingDocuments.filter(doc => doc.id !== docId));
    } catch (err) {
      alert('Error al eliminar documento');
    }
  };

  return (
    <div className="card">
      <h2 className="card-header">{race ? 'Editar Carrera' : 'Nueva Carrera'}</h2>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Nombre de la carrera *</label>
            <input 
              type="text"
              name="name"
              className="form-input"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fecha *</label>
            <input 
              type="date"
              name="date"
              className="form-input"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Logo de la carrera</label>
          <input 
            type="file"
            className="form-input form-file"
            accept="image/*"
            onChange={(e) => setLogo(e.target.files[0])}
          />
          {race?.logo && !logo && (
            <div style={{ marginTop: '0.5rem' }}>
              <img 
                src={`/uploads/${race.logo}`} 
                alt="Logo actual"
                style={{ maxWidth: '100px', maxHeight: '100px' }}
              />
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Información general</label>
          <textarea 
            name="general_info"
            className="form-textarea"
            value={formData.general_info}
            onChange={handleChange}
            placeholder="Información general de la carrera..."
          />
        </div>

        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Horarios de salida</label>
            <textarea 
              name="start_times"
              className="form-textarea"
              value={formData.start_times}
              onChange={handleChange}
              placeholder="Ej: 10K - 09:00h&#10;30K - 09:30h"
              style={{ minHeight: '80px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Distancias / Disciplinas</label>
            <textarea 
              name="distances"
              className="form-textarea"
              value={formData.distances}
              onChange={handleChange}
              placeholder="Ej: Trail 10K&#10;Trail 30K&#10;Canicross"
              style={{ minHeight: '80px' }}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Lugar de salida/meta</label>
          <input 
            type="text"
            name="start_location"
            className="form-input"
            value={formData.start_location}
            onChange={handleChange}
            placeholder="Ej: Plaza del Ayuntamiento"
          />
        </div>

        <div className="grid grid-2">
          <div className="form-group">
            <label className="form-label">Teléfono de contacto</label>
            <input 
              type="tel"
              name="contact_phone"
              className="form-input"
              value={formData.contact_phone}
              onChange={handleChange}
              placeholder="Ej: +34 600 000 000"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Enlace al plano general (Google MyMaps, etc.)</label>
            <input 
              type="url"
              name="map_link"
              className="form-input"
              value={formData.map_link}
              onChange={handleChange}
              placeholder="https://..."
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            <FileText size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
            Documentos adicionales (PDFs, imágenes)
          </label>
          <input 
            type="file"
            className="form-input form-file"
            multiple
            onChange={(e) => setDocuments(Array.from(e.target.files))}
          />
          {documents.length > 0 && (
            <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-light)' }}>
              {documents.length} archivo(s) seleccionado(s)
            </div>
          )}
        </div>

        {existingDocuments.length > 0 && (
          <div className="form-group">
            <label className="form-label">Documentos actuales</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {existingDocuments.map(doc => (
                <div key={doc.id} style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  background: 'var(--background)',
                  padding: '0.5rem',
                  borderRadius: '6px'
                }}>
                  <FileText size={16} />
                  <span style={{ fontSize: '0.875rem' }}>{doc.original_name}</span>
                  <button 
                    type="button"
                    onClick={() => handleDeleteDocument(doc.id)}
                    style={{ 
                      background: 'none', 
                      border: 'none', 
                      cursor: 'pointer',
                      color: 'var(--danger)',
                      padding: '0.25rem'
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
            {loading ? 'Guardando...' : (race ? 'Actualizar carrera' : 'Crear carrera')}
          </button>
          <button type="button" onClick={onCancel} className="btn btn-outline">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
