import React, { useState, useEffect } from 'react';
import { X, Upload, Save, Loader2 } from 'lucide-react';
import { useMutation, useQueryClient } from 'react-query';
import { productsAPI, uploadService } from '../../services/api';
import toast from 'react-hot-toast';

const ProductForm = ({ product, isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'vegetables',
    subcategory: '',
    price: '',
    unit: 'kg',
    stock: {
      quantity: '',
      threshold: '10'
    },
    farm: {
      name: '',
      location: '',
      organic: false
    },
    isActive: true,
    isFeatured: false,
    bestSeller: false,
    seasonal: false,
    images: []
  });

  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category: product.category || 'vegetables',
        subcategory: product.subcategory || '',
        price: product.price || '',
        unit: product.unit || 'kg',
        stock: {
          quantity: product.stock?.quantity || '',
          threshold: product.stock?.threshold || '10'
        },
        farm: {
          name: product.farm?.name || '',
          location: product.farm?.location || '',
          organic: product.farm?.organic || false
        },
        isActive: product.isActive !== false,
        isFeatured: product.isFeatured || false,
        bestSeller: product.bestSeller || false,
        seasonal: product.seasonal || false,
        images: product.images || []
      });
      setImagePreviews(product.images?.map(img => img.url) || []);
    } else {
      // Reset form for new product
      setFormData({
        name: '',
        description: '',
        category: 'vegetables',
        subcategory: '',
        price: '',
        unit: 'kg',
        stock: {
          quantity: '',
          threshold: '10'
        },
        farm: {
          name: '',
          location: '',
          organic: false
        },
        isActive: true,
        isFeatured: false,
        bestSeller: false,
        seasonal: false,
        images: []
      });
      setImageFiles([]);
      setImagePreviews([]);
    }
  }, [product, isOpen]);

  const createProductMutation = useMutation(
    async (productData) => {
      // Upload images first if any
      let imageUrls = formData.images.map(img => ({ url: img.url }));

      if (imageFiles.length > 0) {
        try {
          const uploadPromises = imageFiles.map(file => uploadService.uploadFile(file, 'products'));
          const uploadedImages = await Promise.all(uploadPromises);
          imageUrls = [...imageUrls, ...uploadedImages.map(img => ({ url: img.url }))];
        } catch (uploadError) {
          console.error('Image upload failed:', uploadError);
          throw new Error('Failed to upload images. Please try again.');
        }
      }

      // Flatten the data structure for server API
      const flattenedData = {
        name: productData.name,
        description: productData.description,
        category: productData.category,
        subcategory: productData.subcategory,
        price: productData.price,
        unit: productData.unit,
        'stock.quantity': productData.stock.quantity,
        'stock.threshold': productData.stock.threshold || 10,
        'farm.name': productData.farm.name,
        'farm.location': productData.farm.location,
        'farm.organic': productData.farm.organic,
        isActive: productData.isActive,
        isFeatured: productData.isFeatured,
        bestSeller: productData.bestSeller,
        seasonal: productData.seasonal,
        images: imageUrls
      };

      return productsAPI.createProduct(flattenedData);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-products');
        toast.success('Product created successfully');
        onClose();
        onSuccess?.();
      },
      onError: (error) => {
        console.error('Product creation error:', error);
        toast.error(error.response?.data?.message || 'Failed to create product');
      }
    }
  );

  const updateProductMutation = useMutation(
    (productData) => {
      // Flatten the data structure for server API
      const flattenedData = {
        name: productData.name,
        description: productData.description,
        category: productData.category,
        subcategory: productData.subcategory,
        price: productData.price,
        unit: productData.unit,
        'stock.quantity': productData.stock.quantity,
        'stock.threshold': productData.stock.threshold || 10,
        'farm.name': productData.farm.name,
        'farm.location': productData.farm.location,
        'farm.organic': productData.farm.organic,
        isActive: productData.isActive,
        isFeatured: productData.isFeatured,
        bestSeller: productData.bestSeller,
        seasonal: productData.seasonal,
        images: productData.images
      };

      return productsAPI.updateProduct(product.id, flattenedData);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('admin-products');
        toast.success('Product updated successfully');
        onClose();
        onSuccess?.();
      },
      onError: (error) => {
        console.error('Product update error:', error);
        toast.error(error.response?.data?.message || 'Failed to update product');
      }
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (product) {
      updateProductMutation.mutate(formData);
    } else {
      createProductMutation.mutate(formData);
    }
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles(prev => [...prev, ...files]);

    // Create preview URLs
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, e.target.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const isLoading = createProductMutation.isLoading || updateProductMutation.isLoading;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="input-field"
                placeholder="Enter product name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className="input-field"
                required
              >
                <option value="vegetables">Vegetables</option>
                <option value="fruits">Fruits</option>
                <option value="dairy">Dairy</option>
                <option value="herbs">Herbs</option>
                <option value="organic">Organic</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subcategory *
              </label>
              <input
                type="text"
                value={formData.subcategory}
                onChange={(e) => handleInputChange('subcategory', e.target.value)}
                className="input-field"
                placeholder="e.g., Leafy Greens, Root Vegetables, Citrus, etc."
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
                className="input-field"
                placeholder="Enter product description"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || '')}
                className="input-field"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Unit *
              </label>
              <select
                value={formData.unit}
                onChange={(e) => handleInputChange('unit', e.target.value)}
                className="input-field"
                required
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="gram">Gram (g)</option>
                <option value="liter">Liter (L)</option>
                <option value="ml">Milliliter (ml)</option>
                <option value="piece">Piece</option>
                <option value="dozen">Dozen</option>
                <option value="bundle">Bundle</option>
              </select>
            </div>
          </div>

          {/* Stock Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Stock Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity *
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.stock.quantity}
                  onChange={(e) => handleInputChange('stock.quantity', parseInt(e.target.value) || '')}
                  className="input-field"
                  placeholder="0"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Low Stock Threshold
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.stock.threshold}
                  onChange={(e) => handleInputChange('stock.threshold', parseInt(e.target.value) || '')}
                  className="input-field"
                  placeholder="10"
                />
              </div>
            </div>
          </div>

          {/* Farm Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Farm Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Farm Name *
                </label>
                <input
                  type="text"
                  value={formData.farm.name}
                  onChange={(e) => handleInputChange('farm.name', e.target.value)}
                  className="input-field"
                  placeholder="Enter farm name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Farm Location *
                </label>
                <input
                  type="text"
                  value={formData.farm.location}
                  onChange={(e) => handleInputChange('farm.location', e.target.value)}
                  className="input-field"
                  placeholder="Enter farm location"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.farm.organic}
                    onChange={(e) => handleInputChange('farm.organic', e.target.checked)}
                    className="rounded border-gray-300 text-green-600 shadow-sm focus:border-green-300 focus:ring focus:ring-green-200 focus:ring-opacity-50"
                  />
                  <span className="ml-2 text-sm text-gray-700">Organic Farm</span>
                </label>
              </div>
            </div>
          </div>

          {/* Product Options */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Product Options</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => handleInputChange('isActive', e.target.checked)}
                  className="rounded border-gray-300 text-green-600 shadow-sm focus:border-green-300 focus:ring focus:ring-green-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Active Product</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => handleInputChange('isFeatured', e.target.checked)}
                  className="rounded border-gray-300 text-green-600 shadow-sm focus:border-green-300 focus:ring focus:ring-green-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Featured Product</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.bestSeller}
                  onChange={(e) => handleInputChange('bestSeller', e.target.checked)}
                  className="rounded border-gray-300 text-green-600 shadow-sm focus:border-green-300 focus:ring focus:ring-green-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Best Seller</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.seasonal}
                  onChange={(e) => handleInputChange('seasonal', e.target.checked)}
                  className="rounded border-gray-300 text-green-600 shadow-sm focus:border-green-300 focus:ring focus:ring-green-200 focus:ring-opacity-50"
                />
                <span className="ml-2 text-sm text-gray-700">Seasonal Product</span>
              </label>
            </div>
          </div>

          {/* Image Upload */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Product Images</h3>

            {/* Existing Images */}
            {imagePreviews.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">Current Images:</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Product ${index + 1}`}
                        className="w-full h-24 object-cover rounded border"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Upload New Images */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload New Images
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                <Upload className="mx-auto h-8 w-8 text-gray-400" />
                <div className="mt-2">
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <span className="text-sm text-gray-600">Click to upload</span>
                    <input
                      id="image-upload"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB each</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="border-t pt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary flex items-center space-x-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{product ? 'Updating...' : 'Creating...'}</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{product ? 'Update Product' : 'Create Product'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
