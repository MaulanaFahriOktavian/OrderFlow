import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import { Upload, File, X, Image as ImageIcon, FileText, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  accept?: string;
  maxSizeMb?: number;
  label?: string;
  description?: string;
  error?: string;
  disabled?: boolean;
  preview?: boolean;
}

export function FileUpload({
  onFileSelect,
  accept = 'image/*,application/pdf,.ai,.psd,.zip',
  maxSizeMb = 50,
  label = 'Upload File',
  description = 'Drag & drop atau klik untuk memilih file',
  error,
  disabled = false,
  preview = true,
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const maxSizeBytes = maxSizeMb * 1024 * 1024;

  const validateFile = (file: File): string | null => {
    if (file.size > maxSizeBytes) {
      return `Ukuran file maksimal ${maxSizeMb}MB`;
    }
    return null;
  };

  const handleFile = (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    setLocalError(null);
    setSelectedFile(file);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    if (preview && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }

    onFileSelect(file);
  };

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleRemove = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setLocalError(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    onFileSelect(null);
  };

  const displayError = error || localError;

  const getFileIcon = () => {
    if (!selectedFile) return <Upload className="w-8 h-8 text-slate-400 mx-auto" />;
    if (selectedFile.type.startsWith('image/')) {
      return <ImageIcon className="w-8 h-8 text-primary-500" />;
    }
    if (selectedFile.type === 'application/pdf') {
      return <FileText className="w-8 h-8 text-red-500" />;
    }
    return <File className="w-8 h-8 text-slate-500" />;
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}

      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={clsx(
          'relative border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer',
          dragActive ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300',
          displayError ? 'border-red-300 bg-red-50' : '',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
          disabled={disabled}
        />

        {previewUrl ? (
          <div className="relative inline-block">
            <img
              src={previewUrl}
              alt="Preview"
              className="max-h-40 rounded-md mx-auto"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
              className="absolute -top-2 -right-2 p-1 bg-white border border-slate-200 rounded-full hover:bg-red-50"
            >
              <X className="w-3 h-3 text-slate-600" />
            </button>
          </div>
        ) : selectedFile ? (
          <div className="flex items-center justify-center gap-3">
            {getFileIcon()}
            <div className="text-left">
              <div className="text-sm font-medium text-slate-900 truncate max-w-xs">
                {selectedFile.name}
              </div>
              <div className="text-xs text-slate-500">{formatSize(selectedFile.size)}</div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
              className="p-1 hover:bg-red-50 rounded"
            >
              <X className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        ) : (
          <div>
            {getFileIcon()}
            <p className="mt-2 text-sm text-slate-600">{description}</p>
            <p className="mt-1 text-xs text-slate-400">
              Maksimal {maxSizeMb}MB
            </p>
          </div>
        )}
      </div>

      {displayError && (
        <div className="flex items-start gap-2 text-sm text-red-600">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{displayError}</span>
        </div>
      )}
    </div>
  );
}
