import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Save, 
  Trash2, 
  Image as ImageIcon, 
  UploadCloud, 
  FolderOpen, 
  AlertCircle, 
  Check, 
  RefreshCw,
  Link as LinkIcon,
  Plus,
  Star,
  ChevronLeft,
  ChevronRight,
  Layers
} from 'lucide-react';
import { CATEGORIES } from '../../data/mockProducts';
import { getStoredCategories, addCategory } from '../../utils/categoryStorage';

export default function EditProductModal({
  isOpen,
  onClose,
  product,
  onSave,
  onDelete
}) {
  if (!isOpen) return null;

  const isEditing = Boolean(product && product.id);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'Saree',
    price: '',
    originalPrice: '',
    stockStatus: 'In Stock',
    isSoldOut: false,
    options: '',
    description: ''
  });

  // Multiple images state: array of image Data URLs or web URLs
  const [images, setImages] = useState([]);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlFallback, setShowUrlFallback] = useState(false);

  // Category list & custom category creation
  const [categoriesList, setCategoriesList] = useState(getStoredCategories);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const handleCreateCategory = (e) => {
    if (e) e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setError('Please enter a category name.');
      return;
    }
    const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    const updated = addCategory(formatted);
    setCategoriesList(updated);
    setFormData((prev) => ({
      ...prev,
      category: formatted
    }));
    setIsAddingCategory(false);
    setNewCategoryName('');
    setError('');
  };

  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    setCategoriesList(getStoredCategories());
    setIsAddingCategory(false);
    setNewCategoryName('');

    if (product) {
      const defaultOptionsForCat = product.category === 'Saree' 
        ? 'Standard 5.5m + Blouse Piece'
        : product.category === 'Scarf'
        ? 'Free Size (2.2m x 0.8m)'
        : '36 (S), 38 (M), 40 (L), 42 (XL), 44 (XXL)';

      const existingOptions = product.options 
        ? product.options 
        : (Array.isArray(product.sizes) && product.sizes.length > 0)
        ? product.sizes.join(', ')
        : defaultOptionsForCat;

      setFormData({
        id: product.id || `prod-${Date.now()}`,
        name: product.name || '',
        category: product.category || 'Saree',
        price: product.price || '',
        originalPrice: product.originalPrice || '',
        stockStatus: product.stockStatus || 'In Stock',
        isSoldOut: Boolean(product.isSoldOut || product.stockStatus === 'Out of Stock'),
        options: existingOptions,
        description: product.description || ''
      });

      const initialImages = Array.isArray(product.images) && product.images.length > 0 
        ? product.images 
        : (product.image ? [product.image] : []);
      setImages(initialImages);

      setError('');
      setShowUrlFallback(false);
      setUrlInput('');
    } else {
      setFormData({
        id: `prod-${Date.now()}`,
        name: '',
        category: 'Saree',
        price: '',
        originalPrice: '',
        stockStatus: 'In Stock',
        isSoldOut: false,
        options: 'Standard 5.5m + Blouse Piece',
        description: ''
      });
      setImages([]);
      setError('');
      setShowUrlFallback(false);
      setUrlInput('');
    }
  }, [product]);

  // Compress a single image file via HTML5 Canvas
  const compressImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const MAX_WIDTH = 1000;
          const MAX_HEIGHT = 1200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round((height * MAX_WIDTH) / width);
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Convert to compressed JPEG data URL
          const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.84);
          resolve(optimizedDataUrl);
        };
        img.onerror = () => reject(new Error('Failed to load image file'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Error reading device file'));
      reader.readAsDataURL(file);
    });
  };

  // Process multiple image files selected from device
  const processFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;

    const validFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      setError('Please select valid image files (PNG, JPG, JPEG, WEBP).');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const compressedList = await Promise.all(validFiles.map((f) => compressImage(f)));
      setImages((prev) => [...prev, ...compressedList]);
    } catch (err) {
      console.error('Image compression error:', err);
      setError('One or more images could not be loaded from device storage. Please try again.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeviceFileSelect = (e) => {
    processFiles(e.target.files);
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  };

  // Add image by Web URL
  const handleAddUrlImage = () => {
    if (!urlInput.trim()) return;
    if (!urlInput.startsWith('http://') && !urlInput.startsWith('https://')) {
      setError('Please provide a valid web image URL starting with http:// or https://');
      return;
    }
    setImages((prev) => [...prev, urlInput.trim()]);
    setUrlInput('');
    setError('');
  };

  // Image manipulation in gallery
  const handleSetPrimary = (index) => {
    if (index === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.unshift(item);
      return copy;
    });
  };

  const handleMoveImage = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Please provide a product title.');
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      setError('Please provide a valid price (greater than 0).');
      return;
    }
    if (images.length === 0) {
      setError('Please upload at least one product photo from device storage or URL.');
      return;
    }

    const rawOptions = formData.options ? formData.options.trim() : '';
    const parsedSizes = rawOptions 
      ? rawOptions.split(',').map((s) => s.trim()).filter(Boolean)
      : (formData.category === 'Saree' ? ['Standard 5.5m + Blouse Piece'] : ['Free Size']);

    onSave({
      ...formData,
      options: rawOptions || (formData.category === 'Saree' ? 'Standard 5.5m + Blouse Piece' : 'Free Size'),
      sizes: parsedSizes,
      image: images[0] || '', // primary cover photo
      images: images,          // full gallery of multiple photos
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
      stockStatus: formData.isSoldOut ? 'Out of Stock' : (formData.stockStatus === 'Out of Stock' ? 'In Stock' : formData.stockStatus),
      isSoldOut: formData.isSoldOut,
      rating: product?.rating || 4.9,
      reviews: product?.reviews || 1
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-3xl bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[#DFC8A8] bg-[#FFF2DF] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#5B1421]">
                {isEditing ? 'Edit Product Post' : 'Add New Product'}
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#5B1421] text-[#D4AF37] px-2.5 py-0.5 rounded-full border border-[#D4AF37]/40">
                Multi-Photo Ready
              </span>
            </div>
            <p className="text-xs text-[#8C6D58] mt-0.5">
              {isEditing ? `Modifying ID: ${formData.id}` : 'Upload multiple photos from device storage to showcase different angles & weave close-ups'}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-[#6D1A2B] hover:text-[#5B1421] hover:bg-[#F5E4CB] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1">
          {error && (
            <div className="p-3 bg-[#FBE8EB] border border-[#8A1E34]/30 rounded-xl text-xs font-semibold text-[#8A1E34] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. MULTIPLE PRODUCT IMAGES GALLERY MANAGER */}
          <div className="bg-[#FFF2DF] p-4 sm:p-5 rounded-2xl border border-[#DFC8A8]">
            <div className="flex items-center justify-between mb-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#5B1421] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#D4AF37]" />
                  <span>Product Photo Gallery ({images.length} Loaded) *</span>
                </label>
                <p className="text-[11px] text-[#8C6D58] mt-0.5">
                  Select multiple photos from your device at once. The first photo is the main storefront cover.
                </p>
              </div>

              {/* Browse Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] text-xs font-semibold shadow border border-[#D4AF37]/50 cursor-pointer transition-all"
              >
                {isProcessing ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FolderOpen className="w-3.5 h-3.5 text-[#D4AF37]" />
                )}
                <span>+ Add Photos</span>
              </button>
            </div>

            {/* Hidden native multi-file input */}
            <input
              type="file"
              ref={fileInputRef}
              multiple
              accept="image/png, image/jpeg, image/jpg, image/webp"
              onChange={handleDeviceFileSelect}
              className="hidden"
            />

            {/* Upload Drop Zone / Gallery Grid */}
            {images.length > 0 ? (
              <div className="space-y-3">
                {/* Thumbnails Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {images.map((imgUrl, idx) => (
                    <div 
                      key={idx}
                      className={`relative group rounded-xl overflow-hidden border-2 bg-[#F5E4CB] shadow-sm transition-all ${
                        idx === 0 ? 'border-[#5B1421] ring-2 ring-[#D4AF37]' : 'border-[#DFC8A8]'
                      }`}
                    >
                      {/* Image Preview */}
                      <div className="aspect-[3/4] w-full overflow-hidden">
                        <img
                          src={imgUrl}
                          alt={`Uploaded Photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Primary Badge */}
                      {idx === 0 ? (
                        <div className="absolute top-1.5 left-1.5 bg-[#5B1421] text-[#D4AF37] text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-[#D4AF37]/60 shadow flex items-center gap-1">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          <span>Cover Photo</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetPrimary(idx)}
                          title="Set as Main Cover Photo"
                          className="absolute top-1.5 left-1.5 bg-black/60 hover:bg-[#5B1421] text-white text-[9px] font-semibold px-2 py-0.5 rounded-full opacity-80 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          Make Cover
                        </button>
                      )}

                      {/* Controls Toolbar on Hover */}
                      <div className="absolute bottom-0 inset-x-0 bg-black/75 backdrop-blur-xs p-1.5 flex items-center justify-between text-white opacity-90 group-hover:opacity-100 transition-opacity">
                        <div className="flex items-center gap-1">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => handleMoveImage(idx, -1)}
                              title="Move photo left"
                              className="p-1 hover:bg-white/20 rounded cursor-pointer"
                            >
                              <ChevronLeft className="w-3.5 h-3.5 text-[#DFC8A8]" />
                            </button>
                          )}
                          {idx < images.length - 1 && (
                            <button
                              type="button"
                              onClick={() => handleMoveImage(idx, 1)}
                              title="Move photo right"
                              className="p-1 hover:bg-white/20 rounded cursor-pointer"
                            >
                              <ChevronRight className="w-3.5 h-3.5 text-[#DFC8A8]" />
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          title="Remove photo"
                          className="p-1 hover:bg-rose-900/60 text-rose-300 hover:text-white rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Add More Tile */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className="border-2 border-dashed border-[#DFC8A8] hover:border-[#5B1421] rounded-xl aspect-[3/4] flex flex-col items-center justify-center p-3 text-center cursor-pointer bg-[#FFFAF3] hover:bg-[#F5E4CB]/50 transition-colors"
                  >
                    <Plus className="w-6 h-6 text-[#5B1421] mb-1" />
                    <span className="text-xs font-bold text-[#5B1421] block">Add More</span>
                    <span className="text-[10px] text-[#8C6D58]">Browse device</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#8C6D58] pt-1">
                  <span>✓ {images.length} photo{images.length > 1 ? 's' : ''} loaded. Users can zoom and inspect weave on each picture.</span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[#5B1421] font-bold hover:underline cursor-pointer"
                  >
                    + Upload more from storage
                  </button>
                </div>
              </div>
            ) : (
              /* Dropzone when no images uploaded yet */
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`
                  border-2 border-dashed rounded-2xl p-7 text-center cursor-pointer transition-all duration-200
                  flex flex-col items-center justify-center gap-3
                  ${isDragging 
                    ? 'border-[#5B1421] bg-[#F5E4CB]' 
                    : 'border-[#DFC8A8] bg-[#FFFAF3] hover:border-[#5B1421] hover:bg-[#F5E4CB]/50'
                  }
                `}
              >
                <div className="w-14 h-14 rounded-full bg-[#5B1421] text-[#D4AF37] border border-[#D4AF37]/50 flex items-center justify-center shadow-md">
                  {isProcessing ? (
                    <RefreshCw className="w-6 h-6 animate-spin" />
                  ) : (
                    <FolderOpen className="w-7 h-7" />
                  )}
                </div>

                <div>
                  <h3 className="font-serif text-base font-bold text-[#5B1421]">
                    {isProcessing ? 'Optimizing Device Photos...' : 'Choose Product Photos from Device Storage'}
                  </h3>
                  <p className="text-xs text-[#8C6D58] mt-1 max-w-md mx-auto">
                    Select one or multiple photos (JPG, PNG, WEBP). You can upload front, back, pallu, and weave close-up angles.
                  </p>
                </div>

                <button
                  type="button"
                  className="mt-1 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5B1421] text-[#FFF2DF] text-xs font-semibold shadow border border-[#D4AF37]/50 hover:bg-[#430E18] transition-all"
                >
                  <UploadCloud className="w-4 h-4 text-[#D4AF37]" />
                  <span>Browse Device Files (Multi-Select)</span>
                </button>
              </div>
            )}

            {/* Optional Web URL Input */}
            <div className="mt-3 pt-3 border-t border-[#DFC8A8]/60 flex items-center justify-between text-[11px] text-[#8C6D58]">
              <span>Tip: High resolution photos look stunning under the customer cursor zoom lens.</span>
              <button
                type="button"
                onClick={() => setShowUrlFallback(!showUrlFallback)}
                className="text-[#5B1421] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <LinkIcon className="w-3 h-3" />
                <span>{showUrlFallback ? 'Hide URL input' : 'Add image via Web URL'}</span>
              </button>
            </div>

            {showUrlFallback && (
              <div className="mt-2.5 p-3 rounded-xl bg-[#F5E4CB]/60 border border-[#DFC8A8] flex gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Paste image URL (e.g. https://images.unsplash.com/...)"
                  className="flex-1 px-3 py-1.5 bg-[#FFF2DF] text-xs rounded-lg border border-[#DFC8A8] text-[#2C1810]"
                />
                <button
                  type="button"
                  onClick={handleAddUrlImage}
                  className="px-3.5 py-1.5 rounded-lg bg-[#5B1421] text-[#FFF2DF] text-xs font-semibold hover:bg-[#430E18] cursor-pointer"
                >
                  + Add URL
                </button>
              </div>
            )}
          </div>

          {/* Product Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5">
              Product Title *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Royal Jamdani Muslin Saree"
              required
              className="w-full px-4 py-2.5 bg-[#FFF2DF] text-[#2C1810] text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
            />
          </div>

          {/* Category & Stock Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421]">
                  Category *
                </label>
                {!isAddingCategory && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingCategory(true);
                      setNewCategoryName('');
                    }}
                    className="text-xs font-bold text-[#5B1421] hover:text-[#8A1E34] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Category</span>
                  </button>
                )}
              </div>

              {!isAddingCategory ? (
                <div className="relative">
                  <select
                    name="category"
                    value={formData.category}
                    onChange={(e) => {
                      if (e.target.value === '__NEW__') {
                        setIsAddingCategory(true);
                        setNewCategoryName('');
                      } else {
                        handleChange(e);
                      }
                    }}
                    className="w-full px-4 py-2.5 bg-[#FFF2DF] text-[#2C1810] text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421] cursor-pointer"
                  >
                    {categoriesList.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="__NEW__" className="font-bold text-[#5B1421]">
                      + Create New Category...
                    </option>
                  </select>
                </div>
              ) : (
                <div className="p-3 bg-[#FFF2DF] rounded-xl border border-[#D4AF37] shadow-sm animate-fade-in space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#5B1421]">
                    <span>Enter New Category Name:</span>
                    <button
                      type="button"
                      onClick={() => setIsAddingCategory(false)}
                      className="text-[#8C6D58] hover:text-[#5B1421] p-0.5"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCreateCategory();
                        }
                      }}
                      placeholder="e.g. Lehenga, Panjabi, Shawl"
                      className="flex-1 px-3 py-1.5 bg-[#FFFAF3] text-[#2C1810] text-xs rounded-lg border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={handleCreateCategory}
                      className="px-3 py-1.5 bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer whitespace-nowrap"
                    >
                      Save
                    </button>
                  </div>
                  <p className="text-[10px] text-[#8C6D58]">
                    Will show with other categories across the store.
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5">
                Stock Availability / Sold Out Toggle
              </label>
              <div className="flex items-center justify-between p-2.5 bg-[#FFF2DF] rounded-xl border border-[#DFC8A8]">
                <span className="text-xs font-semibold text-[#2C1810]">
                  {formData.isSoldOut ? (
                    <span className="text-rose-700 font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-600 inline-block"></span>
                      Marked as Sold Out
                    </span>
                  ) : (
                    <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block"></span>
                      In Stock & Available
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, isSoldOut: !prev.isSoldOut }))}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    formData.isSoldOut ? 'bg-[#5B1421]' : 'bg-emerald-600'
                  }`}
                  role="switch"
                  aria-checked={formData.isSoldOut}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      formData.isSoldOut ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Price & Original Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5">
                Selling Price (৳ BDT) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="e.g. 18500"
                min="1"
                required
                className="w-full px-4 py-2.5 bg-[#FFF2DF] text-[#2C1810] text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5">
                Original Price (৳ BDT - Optional Discount)
              </label>
              <input
                type="number"
                name="originalPrice"
                value={formData.originalPrice}
                onChange={handleChange}
                placeholder="e.g. 22000"
                min="1"
                className="w-full px-4 py-2.5 bg-[#FFF2DF] text-[#2C1810] text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
              />
            </div>
          </div>

          {/* Select Option / Dimensions Configuration */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421]">
                Select Option / Dimensions (Sizes & Measurements)
              </label>
              <span className="text-[10px] text-[#8C6D58]">
                Separate multiple options with commas
              </span>
            </div>
            <input
              type="text"
              name="options"
              value={formData.options || ''}
              onChange={handleChange}
              placeholder="e.g. Standard 5.5m + Blouse Piece (or: 36 (S), 38 (M), 40 (L))"
              className="w-full px-4 py-2.5 bg-[#FFF2DF] text-[#2C1810] text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
            />
            <p className="mt-1 text-[11px] text-[#8C6D58]">
              Controls the selectable buttons shown under "SELECT OPTION / DIMENSIONS:" on the product page.
            </p>
            {/* Quick Presets */}
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="text-[#8C6D58] font-semibold">Quick presets:</span>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, options: 'Standard 5.5m + Blouse Piece' }))}
                className="px-2 py-0.5 rounded-md bg-[#FFF2DF] hover:bg-[#F5E4CB] border border-[#DFC8A8] text-[#5B1421] cursor-pointer"
              >
                Standard 5.5m + Blouse Piece
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, options: 'Free Size (2.2m x 0.8m)' }))}
                className="px-2 py-0.5 rounded-md bg-[#FFF2DF] hover:bg-[#F5E4CB] border border-[#DFC8A8] text-[#5B1421] cursor-pointer"
              >
                Free Size (2.2m x 0.8m)
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, options: '36 (S), 38 (M), 40 (L), 42 (XL), 44 (XXL)' }))}
                className="px-2 py-0.5 rounded-md bg-[#FFF2DF] hover:bg-[#F5E4CB] border border-[#DFC8A8] text-[#5B1421] cursor-pointer"
              >
                36 (S) to 44 (XXL)
              </button>
            </div>
          </div>

          {/* Description and Cautions */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5">
              Description and Cautions
            </label>
            <textarea
              name="description"
              rows="3"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter product description, artisan details, fabric care, cautions, or styling tips..."
              className="w-full px-4 py-2.5 bg-[#FFF2DF] text-[#2C1810] text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
            />
          </div>

          {/* Actions Bar */}
          <div className="pt-4 border-t border-[#DFC8A8] flex items-center justify-between gap-3">
            {isEditing && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm(`Are you sure you want to delete "${formData.name}"?`)) {
                    onDelete(formData.id);
                    onClose();
                  }
                }}
                className="px-4 py-2 text-xs font-semibold text-rose-700 hover:text-rose-900 hover:bg-rose-50 rounded-xl border border-rose-300 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Post</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-[#DFC8A8] text-[#5B1421] hover:bg-[#F5E4CB] text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] text-xs font-semibold uppercase tracking-wider border border-[#D4AF37]/50 shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#D4AF37]" />
                <span>Save Changes ({images.length} Photos)</span>
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}
