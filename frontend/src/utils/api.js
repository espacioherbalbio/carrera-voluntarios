const API_URL = '/api';

export const api = {
  // Auth
  login: async (username, password) => {
    const res = await fetch(`${API_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    return res.json();
  },

  verifyToken: async (token) => {
    const res = await fetch(`${API_URL}/admin/verify`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  },

  // Races (public)
  getRaces: async () => {
    const res = await fetch(`${API_URL}/races`);
    return res.json();
  },

  getRace: async (id) => {
    const res = await fetch(`${API_URL}/races/${id}`);
    return res.json();
  },

  // Volunteer info (public)
  getVolunteerInfo: async (raceId, volunteerNumber) => {
    const res = await fetch(`${API_URL}/volunteers/${raceId}/${volunteerNumber}`);
    if (!res.ok) {
      throw new Error('Voluntario no encontrado');
    }
    return res.json();
  },

  // Admin - Races
  admin: {
    getRaces: async (token) => {
      const res = await fetch(`${API_URL}/admin/races`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.json();
    },

    getRace: async (token, id) => {
      const res = await fetch(`${API_URL}/admin/races/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.json();
    },

    createRace: async (token, formData) => {
      const res = await fetch(`${API_URL}/admin/races`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      return res.json();
    },

    updateRace: async (token, id, formData) => {
      const res = await fetch(`${API_URL}/admin/races/${id}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      return res.json();
    },

    deleteRace: async (token, id) => {
      const res = await fetch(`${API_URL}/admin/races/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.json();
    },

    uploadRaceDocuments: async (token, raceId, formData) => {
      const res = await fetch(`${API_URL}/admin/races/${raceId}/documents`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      return res.json();
    },

    deleteRaceDocument: async (token, raceId, docId) => {
      const res = await fetch(`${API_URL}/admin/races/${raceId}/documents/${docId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.json();
    },

    // Admin - Volunteers
    getVolunteers: async (token, raceId) => {
      const res = await fetch(`${API_URL}/admin/races/${raceId}/volunteers`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.json();
    },

    createVolunteer: async (token, raceId, data) => {
      const res = await fetch(`${API_URL}/admin/races/${raceId}/volunteers`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res.json();
    },

    updateVolunteer: async (token, id, data) => {
      const res = await fetch(`${API_URL}/admin/volunteers/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      return res.json();
    },

    deleteVolunteer: async (token, id) => {
      const res = await fetch(`${API_URL}/admin/volunteers/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.json();
    },

    uploadVolunteerPhotos: async (token, volunteerId, formData) => {
      const res = await fetch(`${API_URL}/admin/volunteers/${volunteerId}/photos`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      return res.json();
    },

    deleteVolunteerPhoto: async (token, volunteerId, photoId) => {
      const res = await fetch(`${API_URL}/admin/volunteers/${volunteerId}/photos/${photoId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return res.json();
    }
  }
};
