import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { X, Plus, Trash2, Image as ImageIcon } from 'lucide-react';
import { toast } from 'react-toastify';
import { comboAPI, productAPI } from '../../../services/api';

const ComboForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;
  
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    image: '',
    items: [],
    isActive: true
  });

  // Fetch products for selection
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await productAPI.getAllProducts({ limit: 1000 }); // Adjust limit as needed
        if (response.success) {
          setProducts(response.data.products);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
      }
    };

    fetchProducts();
  }, []);

  // Fetch combo data if editing
  useEffect(() => {
    if (!isEditing) return;

    const fetchCombo = async () => {
      try {
        setLoading(true);
        const response = await comboAPI.getComboById(id);
        if (response.success) {
          const combo = response.data;
          setFormData({
            name: combo.name,
            description: combo.description || '',
            price: combo.price,
            discountPrice: combo.discountPrice || '',
            image: combo.image || '',
            items: combo.items || [],
            isActive: combo.isActive
          });
          
          // Set selected products for display
          if (combo.items && combo.items.length > 0) {
            setSelectedProducts(combo.items.map(item => ({
              ...item,
              product: {
                id: item.productId,
                name: item.name || 'Product',
                image: item.image || ''
              },
              quantity: item.quantity || 1,
              unit: item.unit || 'kg'
            })));
          }
        } else {
          toast.error(response.message || 'Failed to load combo');
          navigate('/admin/combos');
        }
      } catch (err) {
        console.error('Error fetching combo:', err);
        toast.error('Error loading combo');
        navigate('/admin/combos');
      } finally {
        setLoading(false);
      }
    };

    fetchCombo();
  }, [id, isEditing, navigate]);

  // Filter products based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredProducts([]);
      return;
    }

    const filtered = products.filter(
      product => 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !selectedProducts.some(selected => selected.productId === product.id)
    );
    
    setFilteredProducts(filtered.slice(0, 5));
  }, [searchQuery, products, selectedProducts]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddProduct = (product) => {
    if (selectedProducts.some(p => p.productId === product.id)) return;
    
    const newProduct = {
      productId: product.id,
      name: product.name,
      image: product.images?.[0] || '',
      quantity: 1,
      unit: 'kg',
      price: product.price
    };
    
    setSelectedProducts([...selectedProducts, newProduct]);
    setSearchQuery('');
    setFilteredProducts([]);
  };

  const handleRemoveProduct = (productId) => {
    setSelectedProducts(selectedProducts.filter(p => p.productId !== productId));
  };

  const handleQuantityChange = (productId, value) => {
    const quantity = Math.max(1, parseInt(value) || 1);
    setSelectedProducts(selectedProducts.map(p => 
      p.productId === productId ? { ...p, quantity } : p
    ));
  };

  const handleUnitChange = (productId, unit) => {
    setSelectedProducts(selectedProducts.map(p => 
      p.productId === productId ? { ...p, unit } : p
    ));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // You'll need to implement file upload logic here
    // This is a placeholder - replace with your actual file upload implementation
    try {
      // Example: const imageUrl = await uploadFile(file);
      // setFormData(prev => ({ ...prev, image: imageUrl }));
      toast.info('Image upload functionality needs to be implemented');
    } catch (err) {
      console.error('Error uploading image:', err);
      toast.error('Failed to upload image');
    }
  };

  const calculateTotal = () => {
    return selectedProducts.reduce(
      (total, item) => total + (item.price * item.quantity),
      0
    ).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedProducts.length === 0) {
      toast.error('Please add at least one product to the combo');
      return;
    }

    const comboData = {
      ...formData,
      price: parseFloat(formData.price) || 0,
      discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : null,
      items: selectedProducts.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unit: item.unit,
        price: item.price
      }))
    };

    try {
      setSaving(true);
      let response;
      
      if (isEditing) {
        response = await comboAPI.updateCombo(id, comboData);
      } else {
        response = await comboAPI.createCombo(comboData);
      }

      if (response.success) {
        toast.success(`Combo ${isEditing ? 'updated' : 'created'} successfully`);
        navigate('/admin/combos');
      } else {
        throw new Error(response.message || 'Failed to save combo');
      }
    } catch (err) {
      console.error('Error saving combo:', err);
      toast.error(err.message || 'Error saving combo');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:text-3xl sm:truncate">
              {isEditing ? 'Edit Combo' : 'Create New Combo'}
            </h2>
          </div>
          <div className="mt-4 flex md:mt-0 md:ml-4">
            <Link
              to="/admin/combos"
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Cancel
            </Link>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="ml-3 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : isEditing ? 'Update Combo' : 'Create Combo'}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <form onSubmit={handleSubmit}>
          <div className="px-4 py-5 sm:p-6">
            <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
              {/* Combo Name */}
              <div className="sm:col-span-4">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Combo Name *
                </label>
                <div className="mt-1">
                  <input
                    type="text"
                    name="name"
                    id="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>

              {/* Combo Description */}
              <div className="sm:col-span-6">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <div className="mt-1">
                  <textarea
                    id="description"
                    name="description"
                    rows={3}
                    value={formData.description}
                    onChange={handleInputChange}
                    className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder="Enter a brief description of the combo"
                  />
                </div>
              </div>

              {/* Combo Image */}
              <div className="sm:col-span-6">
                <label className="block text-sm font-medium text-gray-700">Combo Image</label>
                <div className="mt-1 flex items-center">
                  {formData.image ? (
                    <div className="relative">
                      <img
                        src={formData.image}
                        alt={formData.name || 'Combo'}
                        className="h-24 w-24 rounded-md object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, image: '' }))}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-24 w-24 rounded-md border-2 border-dashed border-gray-300 bg-gray-50">
                      <ImageIcon className="h-8 w-8 text-gray-400" />
                    </div>
                  )}
                  <div className="ml-4">
                    <label
                      htmlFor="image-upload"
                      className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                      {formData.image ? 'Change' : 'Upload'}
                    </label>
                    <input
                      id="image-upload"
                      name="image-upload"
                      type="file"
                      className="sr-only"
                      accept="image/*"
                      onChange={handleImageUpload}
                    />
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div className="sm:col-span-3">
                <label htmlFor="price" className="block text-sm font-medium text-gray-700">
                  Price (₹) *
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">₹</span>
                  </div>
                  <input
                    type="number"
                    name="price"
                    id="price"
                    required
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleInputChange}
                    className="focus:ring-green-500 focus:border-green-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="discountPrice" className="block text-sm font-medium text-gray-700">
                  Discounted Price (₹) <span className="text-gray-400">Optional</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">₹</span>
                  </div>
                  <input
                    type="number"
                    name="discountPrice"
                    id="discountPrice"
                    min="0"
                    step="0.01"
                    value={formData.discountPrice || ''}
                    onChange={handleInputChange}
                    className="focus:ring-green-500 focus:border-green-500 block w-full pl-7 pr-12 sm:text-sm border-gray-300 rounded-md"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Product Search and Selection */}
              <div className="sm:col-span-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Add Products to Combo *
                </label>
                
                {/* Search and Add Products */}
                <div className="relative">
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="Search products to add..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 min-w-0 block w-full px-3 py-2 rounded-md border border-gray-300 shadow-sm focus:ring-green-500 focus:border-green-500 sm:text-sm"
                    />
                  </div>
                  
                  {/* Search Results Dropdown */}
                  {filteredProducts.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                      {filteredProducts.map((product) => (
                        <div
                          key={product.id}
                          className="cursor-pointer hover:bg-gray-100 px-4 py-2 flex items-center"
                          onClick={() => handleAddProduct(product)}
                        >
                          <div className="flex-shrink-0 h-10 w-10 rounded-md overflow-hidden bg-gray-200">
                            {product.images?.[0] ? (
                              <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="h-full w-full bg-gray-300 flex items-center justify-center">
                                <ImageIcon className="h-5 w-5 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                            <p className="text-sm text-gray-500">₹{product.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                {/* Selected Products */}
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Selected Products ({selectedProducts.length})
                  </h4>
                  
                  {selectedProducts.length === 0 ? (
                    <div className="text-center py-4 border-2 border-dashed border-gray-300 rounded-lg">
                      <p className="text-sm text-gray-500">No products added yet. Search and add products above.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedProducts.map((item) => (
                        <div key={item.productId} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-12 w-12 rounded-md overflow-hidden bg-gray-200">
                              {item.image ? (
                                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                              ) : (
                                <div className="h-full w-full bg-gray-300 flex items-center justify-center">
                                  <ImageIcon className="h-5 w-5 text-gray-400" />
                                </div>
                              )}
                            </div>
                            <div className="ml-3">
                              <p className="text-sm font-medium text-gray-900">{item.name}</p>
                              <div className="flex items-center space-x-2 mt-1">
                                <div className="flex items-center">
                                  <label className="sr-only">Quantity</label>
                                  <input
                                    type="number"
                                    min="1"
                                    value={item.quantity}
                                    onChange={(e) => handleQuantityChange(item.productId, e.target.value)}
                                    className="w-16 text-center border-gray-300 rounded-md text-sm"
                                  />
                                </div>
                                <select
                                  value={item.unit}
                                  onChange={(e) => handleUnitChange(item.productId, e.target.value)}
                                  className="border-gray-300 rounded-md text-sm"
                                >
                                  <option value="kg">kg</option>
                                  <option value="g">g</option>
                                  <option value="piece">piece</option>
                                  <option value="dozen">dozen</option>
                                  <option value="liter">liter</option>
                                  <option value="bundle">bundle</option>
                                </select>
                                <span className="text-sm text-gray-500">
                                  × ₹{item.price} = ₹{(item.quantity * item.price).toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveProduct(item.productId)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      ))}\n                      
                      {/* Total */}
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-700">Total Value:</span>
                          <span className="text-lg font-bold">₹{calculateTotal()}</span>
                        </div>
                        {formData.discountPrice && (
                          <div className="flex justify-between items-center mt-1">
                            <span className="text-sm font-medium text-gray-700">Discounted Price:</span>
                            <span className="text-lg font-bold text-green-600">₹{parseFloat(formData.discountPrice).toFixed(2)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Status */}
              <div className="sm:col-span-6">
                <div className="flex items-start">
                  <div className="flex items-center h-5">
                    <input
                      id="isActive"
                      name="isActive"
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                      className="focus:ring-green-500 h-4 w-4 text-green-600 border-gray-300 rounded"
                    />
                  </div>
                  <div className="ml-3 text-sm">
                    <label htmlFor="isActive" className="font-medium text-gray-700">
                      Active
                    </label>
                    <p className="text-gray-500">This combo will be visible to customers when active.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="px-4 py-3 bg-gray-50 text-right sm:px-6">
            <Link
              to="/admin/combos"
              className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 mr-3"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving || selectedProducts.length === 0}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : isEditing ? 'Update Combo' : 'Create Combo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ComboForm;
