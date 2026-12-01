import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Save, 
  Trash2, 
  UploadCloud, 
  FolderOpen, 
  AlertCircle, 
  RefreshCw, 
  Link as LinkIcon,
  Sparkles,
  Check
} from 'lucide-react';
import { CATEGORIES } from '../../data/mockProducts';
import { getStoredCategories } from '../../utils/categoryStorage';

export default function EditBannerModal({
  isOpen,
  onClose,
  banner,
  onSave,
  onDelete
}) {
  if (!isOpen) return null;

  const isEditing = Boolean(banner && banner.id);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    id: '',
    title: '',
    subtitle: '',
    category: 'Saree',
    buttonText: '',
    image: '',
    isActive: true
  });

  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);
  const [fileName, setFileName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showUrlFallback, setShowUrlFallback] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (banner) {
      setFormData({
        id: banner.id || `banner-${Date.now()}`,
        title: banner.title || '',
        subtitle: banner.subtitle || '',
        category: banner.category || 'Saree',
        buttonText: banner.buttonText || '',
        image: banner.image || '',
        isActive: banner.isActive !== false
      });
      setImageError(false);
      setError('');
      setFileName('');
      setShowUrlFallback(false);
    } else {
      setFormData({
        id: `banner-${Date.now()}`,
        title: '',
        subtitle: '',
        category: 'Saree',
        buttonText: 'Discover Sarees',
        image: '',
        isActive: true
      });
      setImageError(false);
      setError('');
      setFileName('');
      setShowUrlFallback(false);
    }
  }, [banner]);

  // Read and compress image from device storage
  const processImageFile = (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, JPEG, WEBP).');
      return;
    }

    setIsProcessing(true);
    setError('');

    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        // High quality banner aspect (1600 x 900 max)
        const MAX_WIDTH = 1600;
        const MAX_HEIGHT = 900;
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

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

        setFormData((prev) => ({
          ...prev,
          image: dataUrl
        }));
        setFileName(file.name);
        setImageError(false);
        setIsProcessing(false);
      };
      img.onerror = () => {
        setError('Failed to process image from device storage.');
        setIsProcessing(false);
      };
      img.src = readerEvent.target.result;
    };
    reader.onerror = () => {
      setError('Error reading file from device.');
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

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
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (name === 'image') {
      setImageError(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.image) {
      setError('Please upload a banner image from your device storage.');
      return;
    }

    onSave({
      ...formData
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-2xl bg-[#FFFAF3] rounded-3xl border border-[#DFC8A8] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-[#DFC8A8] bg-[#FFF2DF] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#5B1421]">
              {isEditing ? 'Edit Banner Photo' : 'Add New Photo to Banner'}
            </h2>
            <p className="text-xs text-[#8C6D58] mt-0.5">
              {isEditing 
                ? `Modifying Slide ID: ${formData.id}` 
                : 'Upload a photo from your computer or phone storage to add it to the auto-scrolling banner'
              }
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
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 overflow-y-auto space-y-5 flex-1">
          
          {error && (
            <div className="p-3 bg-[#FBE8EB] border border-[#8A1E34]/30 rounded-xl text-xs font-semibold text-[#8A1E34] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Device Storage Image Upload Field */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-2">
              Banner Image (From Device Storage) *
            </label>

            <input
              type="file"
              ref={fileInputRef}
              accept="image/png, image/jpeg, image/jpg, image/webp"
              onChange={handleFileInputChange}
              className="hidden"
            />

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`
                relative rounded-2xl border-2 border-dashed p-4 text-center cursor-pointer transition-all duration-200 group
                ${isDragging 
                  ? 'border-[#5B1421] bg-[#F5E4CB]/80 scale-[1.01]' 
                  : 'border-[#DFC8A8] bg-[#FFF2DF]/60 hover:bg-[#FFF2DF] hover:border-[#5B1421]'
                }
              `}
            >
              {formData.image ? (
                /* When Image is Loaded */
                <div className="space-y-3">
                  <div className="relative w-full h-44 sm:h-52 rounded-xl overflow-hidden bg-[#2C1810] border border-[#DFC8A8] mx-auto shadow-inner">
                    <img
                      src={formData.image}
                      alt="Banner Preview"
                      onError={() => setImageError(true)}
                      className="w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <span className="px-3 py-1.5 rounded-lg bg-[#5B1421] text-[#FFF2DF] text-xs font-semibold shadow">
                        Click to change photo
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-[#8C6D58]">
                    {fileName ? (
                      <span className="font-medium text-[#2C1810]">Selected file: {fileName}</span>
                    ) : (
                      <span>Current banner photo loaded</span>
                    )}
                    <br />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5B1421] text-[#FFF2DF] text-xs font-semibold shadow hover:bg-[#430E18] transition-colors"
                    >
                      <FolderOpen className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Browse Device Storage</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* When No Image is Selected Yet */
                <div className="py-6">
                  <div className="w-14 h-14 rounded-full bg-[#5B1421] text-[#D4AF37] border border-[#D4AF37]/50 flex items-center justify-center mx-auto mb-3 shadow-md group-hover:scale-105 transition-transform">
                    {isProcessing ? (
                      <RefreshCw className="w-6 h-6 animate-spin" />
                    ) : (
                      <FolderOpen className="w-7 h-7" />
                    )}
                  </div>

                  <h3 className="font-serif text-base font-bold text-[#5B1421]">
                    {isProcessing ? 'Processing Image...' : 'Choose Banner Photo from Device Storage'}
                  </h3>

                  <p className="text-xs text-[#8C6D58] mt-1 max-w-sm mx-auto">
                    Click to browse your phone/computer files or drag and drop a wide image here (JPG, PNG, WEBP).
                  </p>

                  <button
                    type="button"
                    className="mt-3.5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5B1421] text-[#FFF2DF] text-xs font-semibold shadow border border-[#D4AF37]/50 hover:bg-[#430E18] transition-all"
                  >
                    <UploadCloud className="w-4 h-4 text-[#D4AF37]" />
                    <span>Open Device Storage</span>
                  </button>
                </div>
              )}
            </div>

            {/* Optional Fallback Link to Web URL */}
            <div className="mt-2 flex items-center justify-between text-[11px] text-[#8C6D58]">
              <span>Saved locally and synced live with the storefront.</span>
              <button
                type="button"
                onClick={() => setShowUrlFallback(!showUrlFallback)}
                className="text-[#5B1421] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
              >
                <LinkIcon className="w-3 h-3" />
                <span>{showUrlFallback ? 'Hide URL input' : 'Paste web URL instead'}</span>
              </button>
            </div>

            {showUrlFallback && (
              <div className="mt-2 p-3 rounded-xl bg-[#F5E4CB]/60 border border-[#DFC8A8]">
                <label className="block text-[11px] font-bold text-[#5B1421] mb-1">
                  Or enter image URL:
                </label>
                <input
                  type="url"
                  name="image"
                  value={formData.image.startsWith('data:') ? '' : formData.image}
                  onChange={handleChange}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3 py-2 bg-[#FFF2DF] text-xs rounded-lg border border-[#DFC8A8] text-[#2C1810]"
                />
              </div>
            )}
          </div>

          {/* Banner Title & Subtitle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5">
                Headline / Title (Optional)
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Festive Jamdani & Silk Edition"
                className="w-full px-4 py-2.5 bg-[#FFF2DF] text-[#2C1810] text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5">
                Subtitle / Tagline (Optional)
              </label>
              <input
                type="text"
                name="subtitle"
                value={formData.subtitle}
                onChange={handleChange}
                placeholder="e.g. Handcrafted Heritage of Bengal"
                className="w-full px-4 py-2.5 bg-[#FFF2DF] text-[#2C1810] text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
              />
            </div>
          </div>

          {/* Target Category & Button Text */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5">
                Linked Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-[#FFF2DF] text-[#2C1810] text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421] cursor-pointer"
              >
                {getStoredCategories().map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5B1421] mb-1.5">
                Button Call-To-Action (Optional)
              </label>
              <input
                type="text"
                name="buttonText"
                value={formData.buttonText}
                onChange={handleChange}
                placeholder="e.g. Discover Sarees"
                className="w-full px-4 py-2.5 bg-[#FFF2DF] text-[#2C1810] text-sm rounded-xl border border-[#DFC8A8] focus:outline-none focus:ring-2 focus:ring-[#5B1421]/30 focus:border-[#5B1421]"
              />
            </div>
          </div>

          {/* Visibility Toggle */}
          <div className="flex items-center justify-between p-3 bg-[#FFF2DF] rounded-xl border border-[#DFC8A8]">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#5B1421]">
                Slide Visibility Status
              </span>
              <span className="text-[11px] text-[#8C6D58]">
                {formData.isActive ? 'Active in the auto-scroll showcase' : 'Hidden from the showcase slider'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, isActive: !prev.isActive }))}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                formData.isActive ? 'bg-emerald-600' : 'bg-gray-400'
              }`}
              role="switch"
              aria-checked={formData.isActive}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  formData.isActive ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-[#DFC8A8] flex items-center justify-between gap-3">
            {isEditing && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (confirm("Are you sure you want to delete this banner slide?")) {
                    onDelete(formData.id);
                    onClose();
                  }
                }}
                className="px-4 py-2.5 rounded-xl text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Slide</span>
              </button>
            ) : <div />}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#DFC8A8] text-xs font-semibold text-[#8C6D58] hover:text-[#2C1810] hover:bg-[#F5E4CB] transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#5B1421] hover:bg-[#430E18] text-[#FFF2DF] text-xs font-bold uppercase tracking-wider border border-[#D4AF37]/50 shadow-md hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2 cursor-pointer font-serif"
              >
                <Save className="w-4 h-4 text-[#D4AF37]" />
                <span>{isEditing ? 'Save Changes' : '+ Add Photo to Banner'}</span>
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}
