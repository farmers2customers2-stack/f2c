import React, { useState, useEffect } from 'react';
import { ShoppingBasket, Plus, Search, Edit, Trash2, Eye, Upload, X } from 'lucide-react';
import { combosAPI, uploadService } from '../../services/api';
import toast from 'react-hot-toast';

const AdminCombos = () => {
  const [combos, setCombos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingCombo, setEditingCombo] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    items: [],
    image: '',
    isActive: true
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    fetchCombos();
  }, []);

  const fetchCombos = async () => {
    try {
      setLoading(true);
      const response = await combosAPI.getCombos();
      setCombos(response.data || []);
    } catch (error) {
      console.error('Error fetching combos:', error);
      toast.error('Failed to fetch combos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      toast.error('Combo name is required');
      return;
    }
    
    if (!formData.description.trim()) {
      toast.error('Combo description is required');
      return;
    }
    
    if (!formData.price || formData.price <= 0) {
      toast.error('Valid price is required');
      return;
    }
    
    if (!formData.items || formData.items.length === 0) {
      toast.error('At least one item is required');
      return;
    }
    
    // Validate each item
    for (let i = 0; i < formData.items.length; i++) {
      const item = formData.items[i];
      if (!item.name.trim()) {
        toast.error(`Item ${i + 1}: Name is required`);
        return;
      }
      if (!item.quantity || item.quantity <= 0) {
        toast.error(`Item ${i + 1}: Valid quantity is required`);
        return;
      }
      if (!item.unit.trim()) {
        toast.error(`Item ${i + 1}: Unit is required`);
        return;
      }
      if (!item.price || item.price <= 0) {
        toast.error(`Item ${i + 1}: Valid price is required`);
        return;
      }
    }
    
    try {
      let imageUrl = formData.image;
      
      // Upload image if a new file is selected
      if (imageFile) {
        try {
          const uploadResponse = await uploadService.uploadFile(imageFile, 'combos');
          imageUrl = uploadResponse.url;
        } catch (uploadError) {
          console.error('Image upload failed:', uploadError);
          toast.error('Failed to upload image. Please try again.');
          return;
        }
      }
      
      const comboData = {
        ...formData,
        image: imageUrl
      };
      
      if (editingCombo) {
        await combosAPI.updateCombo(editingCombo.id, comboData);
        toast.success('Combo updated successfully');
      } else {
        await combosAPI.createCombo(comboData);
        toast.success('Combo created successfully');
      }
      
      setShowModal(false);
      setEditingCombo(null);
      resetForm();
      fetchCombos();
    } catch (error) {
      console.error('Error saving combo:', error);
      toast.error(error.response?.data?.message || 'Failed to save combo');
    }
  };

  const handleEdit = (combo) => {
    setEditingCombo(combo);
    setFormData({
      name: combo.name,
      description: combo.description,
      price: combo.price,
      discountPrice: combo.discountPrice || '',
      items: combo.items || [],
      image: combo.image || '',
      isActive: combo.isActive
    });
    setImagePreview(combo.image || '');
    setImageFile(null);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this combo?')) {
      try {
        await combosAPI.deleteCombo(id);
        toast.success('Combo deleted successfully');
        fetchCombos();
      } catch (error) {
        console.error('Error deleting combo:', error);
        toast.error('Failed to delete combo');
      }
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await combosAPI.toggleComboStatus(id, !currentStatus);
      toast.success(`Combo ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchCombos();
    } catch (error) {
      console.error('Error toggling combo status:', error);
      toast.error('Failed to update combo status');
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    setFormData({ ...formData, image: '' });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      discountPrice: '',
      items: [],
      image: '',
      isActive: true
    });
    setImageFile(null);
    setImagePreview('');
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { name: '', quantity: '', unit: '', price: '' }]
    });
  };

  const updateItem = (index, field, value) => {
    const updatedItems = [...formData.items];
    updatedItems[index][field] = value;
    setFormData({ ...formData, items: updatedItems });
  };

  const removeItem = (index) => {
    const updatedItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: updatedItems });
  };

  const filteredCombos = combos.filter(combo => {
    const matchesSearch = combo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         combo.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && combo.isActive) ||
                         (statusFilter === 'inactive' && !combo.isActive);
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <ShoppingBasket className="h-8 w-8 mr-3 text-green-600" />
            Combo Management
          </h1>
          <p className="text-gray-600">Manage combo baskets and curated product collections</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingCombo(null);
            setShowModal(true);
          }}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Combo
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search combos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Combos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCombos.map((combo) => (
          <div key={combo.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {/* Combo Header */}
            <div className={`p-4 ${combo.isActive ? 'bg-green-50' : 'bg-gray-50'}`}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900 truncate">{combo.name}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  combo.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {combo.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">{combo.description}</p>
            </div>

            {/* Pricing */}
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-green-600">₹{combo.discountPrice || combo.price}</span>
                  {combo.discountPrice && (
                    <span className="ml-2 text-sm text-gray-500 line-through">₹{combo.price}</span>
                  )}
                </div>
                {combo.discountPrice && (
                  <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                    Save ₹{(combo.price - combo.discountPrice).toFixed(2)}
                  </span>
                )}
              </div>
            </div>

            {/* Items */}
            <div className="p-4 border-b">
              <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                <Package className="h-4 w-4 mr-1" />
                Items ({combo.items?.length || 0})
              </h4>
              <div className="space-y-1">
                {(combo.items || []).slice(0, 3).map((item, index) => (
                  <div key={index} className="text-xs text-gray-600 flex justify-between">
                    <span>{item.name}</span>
                    <span>{item.quantity} {item.unit}</span>
                  </div>
                ))}
                {combo.items?.length > 3 && (
                  <div className="text-xs text-gray-500">
                    +{combo.items.length - 3} more items
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-gray-50 flex justify-between">
              <div className="flex space-x-2">
                <button
                  onClick={() => handleEdit(combo)}
                  className="text-blue-600 hover:text-blue-800 p-1"
                  title="Edit"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleToggleStatus(combo.id, combo.isActive)}
                  className={`p-1 ${combo.isActive ? 'text-gray-600 hover:text-gray-800' : 'text-green-600 hover:text-green-800'}`}
                  title={combo.isActive ? 'Deactivate' : 'Activate'}
                >
                  {combo.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => handleDelete(combo.id)}
                  className="text-red-600 hover:text-red-800 p-1"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="text-xs text-gray-500">
                {new Date(combo.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredCombos.length === 0 && (
        <div className="text-center py-12">
          <ShoppingBasket className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No combos found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : 'Get started by creating a new combo.'
            }
          </p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">
                {editingCombo ? 'Edit Combo' : 'Create New Combo'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Combo Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., Fresh Salad Basket"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Combo Image
                    </label>
                    
                    {/* Current Image Preview */}
                    {imagePreview && (
                      <div className="mb-4 relative inline-block">
                        <img
                          src={imagePreview}
                          alt="Combo preview"
                          className="w-32 h-32 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                    
                    {/* Upload New Image */}
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-gray-400 transition-colors">
                      <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                      <div>
                        <label htmlFor="combo-image-upload" className="cursor-pointer">
                          <span className="text-sm text-gray-600">Click to upload combo image</span>
                          <input
                            id="combo-image-upload"
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="sr-only"
                          />
                        </label>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF up to 5MB</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Get a special combo basket of X different items – perfectly curated just for you!"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Regular Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Discount Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.discountPrice}
                      onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Items */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Combo Items *
                    </label>
                    <button
                      type="button"
                      onClick={addItem}
                      className="text-green-600 hover:text-green-800 text-sm flex items-center"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Item
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {formData.items.map((item, index) => (
                      <div key={index} className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-4">
                          <input
                            type="text"
                            placeholder="Item name"
                            value={item.name}
                            onChange={(e) => updateItem(index, 'name', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                          />
                        </div>
                        <div className="col-span-2">
                          <input
                            type="number"
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                          />
                        </div>
                        <div className="col-span-2">
                          <select
                            value={item.unit}
                            onChange={(e) => updateItem(index, 'unit', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                          >
                            <option value="">Unit</option>
                            <option value="kg">kg</option>
                            <option value="grams">grams</option>
                            <option value="liter">liter</option>
                            <option value="dozen">dozen</option>
                            <option value="bundle">bundle</option>
                            <option value="piece">piece</option>
                          </select>
                        </div>
                        <div className="col-span-3">
                          <input
                            type="number"
                            placeholder="Price ₹"
                            value={item.price}
                            onChange={(e) => updateItem(index, 'price', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
                          />
                        </div>
                        <div className="col-span-1">
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="text-red-600 hover:text-red-800 p-2"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">
                    Active (visible to customers)
                  </label>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingCombo(null);
                      resetForm();
                    }}
                    className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    {editingCombo ? 'Update' : 'Create'} Combo
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCombos;
