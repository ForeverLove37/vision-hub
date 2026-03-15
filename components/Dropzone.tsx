'use client';

import { useState } from 'react';
import { Inbox, FileText, X } from 'lucide-react';

interface DropzoneProps {
  file: File | null;
  onFileChange: (file: File) => void;
  onFileRemove: () => void;
  uploadProgress: number;
  isUploading: boolean;
}

export function Dropzone({
  file,
  onFileChange,
  onFileRemove,
  uploadProgress,
  isUploading,
}: DropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      onFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      onFileChange(e.target.files[0]);
    }
  };

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-12 transition-all flex flex-col items-center justify-center text-center group ${
        isDragging
          ? 'border-gray-400 dark:border-gray-600 bg-gray-50/50 dark:bg-gray-900/30'
          : 'border-gray-300 dark:border-gray-700 bg-transparent hover:bg-gray-50/30 dark:hover:bg-gray-900/20'
      } ${file ? 'py-8' : 'py-16'}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {file ? (
        <div className="flex items-center gap-4 bg-white dark:bg-gray-800/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700 w-full max-w-md">
          <FileText className="w-10 h-10 text-gray-600 dark:text-gray-400 flex-shrink-0" />
          <div className="flex-grow overflow-hidden">
            <p className="font-medium text-gray-900 dark:text-gray-50 truncate text-sm">{file.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
          <button
            onClick={onFileRemove}
            disabled={isUploading}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1 rounded transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <>
          <Inbox
            className={`w-12 h-12 mb-4 transition-colors ${
              isDragging
                ? 'text-gray-600 dark:text-gray-400'
                : 'text-gray-400 dark:text-gray-600'
            }`}
          />
          <p className="text-base font-medium text-gray-900 dark:text-gray-50">
            Drag images or ZIP files here
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Supports JPG, PNG, WEBP or ZIP files up to 10MB
          </p>
          <label className="mt-6 bg-white dark:bg-transparent text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 px-4 py-2 rounded-lg font-medium cursor-pointer hover:shadow-sm dark:hover:bg-gray-800/50 transition-all duration-200">
            Select File
            <input
              type="file"
              className="hidden"
              onChange={handleFileInput}
              accept="image/*,.zip"
            />
          </label>
        </>
      )}

      {isUploading && (
        <div className="w-full max-w-md mt-6">
          <div className="bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gray-800 dark:bg-gray-200 h-full transition-all duration-300 ease-out"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 font-medium">
            Uploading... {uploadProgress}%
          </p>
        </div>
      )}
    </div>
  );
}
