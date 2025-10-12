import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { FaArrowLeft, FaSearch, FaPlus, FaTrash } from 'react-icons/fa';

const OfferForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 7); // Default to 1 week from now
    return date;
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      minimumPurchase: '',
      freeItemId: '',
      freeItemName: '',
      freeItemQuantity: 1,
      isActive: true,
      image: '',
    },
  });

  const freeItemId = watch('freeItemId');

  useEffect(() => {
    if (isEditMode) {
      fetchOffer();
    }
  }, [id, isEditMode]);

  const fetchOffer = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/offers/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const offer = response.data;
      
      // Set form values
      Object.keys(offer).forEach((key) => {
        if (key === 'startDate' || key === 'endDate') {
          setValue(key, new Date(offer[key]));
          if (key === 'startDate') setStartDate(new Date(offer[key]));
          if (key === 'endDate') setEndDate(new Date(offer[key]));
        } else if (key === 'freeItemId' && offer[key]) {
          setSelectedProduct({
            id: offer.freeItemId,
            name: offer.freeItemName,
          });
          setValue('freeItemName', offer.freeItemName);
        }
        setValue(key, offer[key]);
      });
    } catch (error) {
      console.error('Error fetching offer:', error);
      toast.error('Failed to load offer details');
      navigate('/admin/offers');
    } finally {
      setLoading(false);
    }
  };

  const searchProducts = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await axios.get(`/api/products?search=${encodeURIComponent(query)}&limit=5`);
      setSearchResults(response.data.products || response.data);
    } catch (error) {
      console.error('Error searching products:', error);
      toast.error('Failed to search products');
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    searchProducts(value);
  };

  const selectProduct = (product) => {
    setSelectedProduct({
      id: product.id,
      name: product.name,
      image: product.images?.[0]?.url,
    });
    setValue('freeItemId', product.id);
    setValue('freeItemName', product.name);
    setSearchTerm('');
    setSearchResults([]);
    setShowProductSearch(false);
  };

  const removeSelectedProduct = () => {
    setSelectedProduct(null);
    setValue('freeItemId', '');
    setValue('freeItemName', '');
  };

  const onSubmit = async (data) => {
    if (new Date(data.startDate) >= new Date(data.endDate)) {
      toast.error('End date must be after start date');
      return;
    }

    try {
      setSubmitting(true);
      const url = isEditMode ? `/api/offers/${id}` : '/api/offers';
      const method = isEditMode ? 'put' : 'post';

      const offerData = {
        ...data,
        startDate: new Date(data.startDate).toISOString(),
        endDate: new Date(data.endDate).toISOString(),
      };

      await axios[method](url, offerData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      toast.success(`Offer ${isEditMode ? 'updated' : 'created'} successfully`);
      navigate('/admin/offers');
    } catch (error) {
      console.error('Error saving offer:', error);
      const errorMessage = error.response?.data?.message || 'Failed to save offer';
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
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
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          to="/admin/offers"
          className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <FaArrowLeft className="mr-2" /> Back to Offers
        </Link>
        <h1 className="text-2xl font-bold text-gray-800">
          {isEditMode ? 'Edit Offer' : 'Create New Offer'}
        </h1>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title */}
            <div className="col-span-2">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Offer Title *
              </label>
              <input
                type="text"
                id="title"
                {...register('title', { required: 'Title is required' })}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.title ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="E.g., Buy 1 Get 1 Free"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            {/* Description */}
            <div className="col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                id="description"
                rows={3}
                {...register('description', { required: 'Description is required' })}
                className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Detailed description of the offer"
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            {/* Minimum Purchase */}
            <div>
              <label htmlFor="minimumPurchase" className="block text-sm font-medium text-gray-700 mb-1">
                Minimum Purchase Amount (₹) *
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 sm:text-sm">₹</span>
                </div>
                <input
                  type="number"
                  id="minimumPurchase"
                  step="0.01"
                  min="0"
                  {...register('minimumPurchase', {
                    required: 'Minimum purchase amount is required',
                    min: { value: 0, message: 'Amount must be positive' },
                  })}
                  className={`block w-full pl-7 pr-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.minimumPurchase ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.00"
                />
              </div>
              {errors.minimumPurchase && (
                <p className="mt-1 text-sm text-red-600">{errors.minimumPurchase.message}</p>
              )}
            </div>

            {/* Free Item Selection */}
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Free Item (Optional)
              </label>
              
              {selectedProduct ? (
                <div className="flex items-center justify-between p-3 border border-green-200 bg-green-50 rounded-md">
                  <div className="flex items-center">
                    {selectedProduct.image ? (
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.name}
                        className="h-10 w-10 rounded-md object-cover mr-3"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-md bg-gray-200 flex items-center justify-center text-gray-500 mr-3">
                        <span>No Image</span>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900">{selectedProduct.name}</p>
                      <p className="text-xs text-gray-500">Free with this offer</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeSelectedProduct}
                    className="text-red-600 hover:text-red-800"
                  >
                    <FaTrash />
                  </button>
                </div>
              ) : (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowProductSearch(true)}
                    className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    <FaPlus className="mr-2" /> Add Free Item
                  </button>
                  <input type="hidden" {...register('freeItemId')} />
                  <input type="hidden" {...register('freeItemName')} />
                </div>
              )}

              {showProductSearch && (
                <div className="mt-4 relative">
                  <div className="relative">
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={handleSearchChange}
                      className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Search for a product..."
                      autoFocus
                    />
                    <FaSearch className="absolute left-3 top-3 text-gray-400" />
                  </div>

                  {searchResults.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                      {searchResults.map((product) => (
                        <div
                          key={product.id}
                          className="flex items-center p-2 hover:bg-gray-100 cursor-pointer"
                          onClick={() => selectProduct(product)}
                        >
                          {product.images?.[0]?.url ? (
                            <img
                              src={product.images[0].url}
                              alt={product.name}
                              className="h-10 w-10 rounded-md object-cover mr-3"
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-md bg-gray-200 flex items-center justify-center text-gray-500 text-xs text-center mr-3">
                              No Image
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900">{product.name}</p>
                            <p className="text-xs text-gray-500">₹{product.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProductSearch(false);
                        setSearchTerm('');
                        setSearchResults([]);
                      }}
                      className="text-sm text-gray-600 hover:text-gray-800"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {freeItemId && (
                <div className="mt-4">
                  <label htmlFor="freeItemQuantity" className="block text-sm font-medium text-gray-700 mb-1">
                    Free Item Quantity
                  </label>
                  <input
                    type="number"
                    id="freeItemQuantity"
                    min="1"
                    {...register('freeItemQuantity', {
                      min: { value: 1, message: 'Quantity must be at least 1' },
                    })}
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${
                      errors.freeItemQuantity ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.freeItemQuantity && (
                    <p className="mt-1 text-sm text-red-600">{errors.freeItemQuantity.message}</p>
                  )}
                </div>
              )}
            </div>

            {/* Start Date */}
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
                Start Date *
              </label>
              <div className="relative">
                <DatePicker
                  id="startDate"
                  selected={startDate}
                  onChange={(date) => {
                    setStartDate(date);
                    setValue('startDate', date);
                  }}
                  selectsStart
                  startDate={startDate}
                  endDate={endDate}
                  minDate={new Date()}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.startDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.startDate && (
                  <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>
                )}
              </div>
            </div>

            {/* End Date */}
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
                End Date *
              </label>
              <div className="relative">
                <DatePicker
                  id="endDate"
                  selected={endDate}
                  onChange={(date) => {
                    setEndDate(date);
                    setValue('endDate', date);
                  }}
                  selectsEnd
                  startDate={startDate}
                  endDate={endDate}
                  minDate={startDate}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.endDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.endDate && (
                  <p className="mt-1 text-sm text-red-600">{errors.endDate.message}</p>
                )}
              </div>
            </div>

            {/* Image URL */}
            <div className="col-span-2">
              <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
                Image URL (Optional)
              </label>
              <input
                type="url"
                id="image"
                {...register('image')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="https://example.com/image.jpg"
              />
              <p className="mt-1 text-xs text-gray-500">
                Provide a direct URL to the offer image
              </p>
            </div>

            {/* Status */}
            <div className="col-span-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  {...register('isActive')}
                  className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                />
                <label htmlFor="isActive" className="ml-2 block text-sm text-gray-700">
                  Active Offer
                </label>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Inactive offers won't be visible to customers
              </p>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => navigate('/admin/offers')}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {isEditMode ? 'Updating...' : 'Creating...'}
                </>
              ) : isEditMode ? (
                'Update Offer'
              ) : (
                'Create Offer'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OfferForm;
