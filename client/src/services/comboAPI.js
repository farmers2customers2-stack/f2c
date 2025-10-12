import api from './api';

const comboAPI = {
  // Get all active combos
  getAllCombos: async () => {
    try {
      const response = await api.get('/combos');
      return response.data;
    } catch (error) {
      console.error('Error fetching combos:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to fetch combos' };
    }
  },

  // Get combo by ID
  getComboById: async (id) => {
    try {
      const response = await api.get(`/combos/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching combo:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to fetch combo' };
    }
  },

  // Create new combo (Admin only)
  createCombo: async (comboData) => {
    try {
      const response = await api.post('/combos', comboData);
      return response.data;
    } catch (error) {
      console.error('Error creating combo:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to create combo' };
    }
  },

  // Update combo (Admin only)
  updateCombo: async (id, comboData) => {
    try {
      const response = await api.put(`/combos/${id}`, comboData);
      return response.data;
    } catch (error) {
      console.error('Error updating combo:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to update combo' };
    }
  },

  // Delete combo (Admin only)
  deleteCombo: async (id) => {
    try {
      const response = await api.delete(`/combos/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting combo:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to delete combo' };
    }
  },

  // Toggle combo status (Admin only)
  toggleComboStatus: async (id, isActive) => {
    try {
      const response = await api.patch(`/combos/${id}/status`, { isActive });
      return response.data;
    } catch (error) {
      console.error('Error toggling combo status:', error);
      return { success: false, message: error.response?.data?.message || 'Failed to update combo status' };
    }
  }
};

export default comboAPI;
