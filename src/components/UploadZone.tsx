import React, { useRef, useState } from 'react';
import { ImagePlus, UploadCloud } from 'lucide-react';
import { ACCEPTED_EXTENSIONS } from '../constants/presets';

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
}

export function UploadZone({ onFileSelect }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    onFileSelect(files[0]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      className={`group flex min-h-[340px] w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
        isDragging
          ? 'border-blue-600 bg-blue-50/70'
          : 'border-gray-300 bg-white hover:border-blue-500 hover:bg-gray-50/60'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div
        className={`mb-4 flex h-14 w-14 items-center justify-center rounded-xl transition-colors ${
          isDragging
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 text-gray-600 group-hover:bg-blue-50 group-hover:text-blue-600'
        }`}
      >
        {isDragging ? <UploadCloud className="h-7 w-7" /> : <ImagePlus className="h-7 w-7" />}
      </div>

      <h3 className="text-lg font-semibold text-gray-900">
        {isDragging ? 'Drop your image or logo here' : 'Upload a photo or logo'}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-gray-500">
        Drag and drop an image here, or{' '}
        <span className="font-medium text-blue-600 underline underline-offset-4">
          browse files
        </span>{' '}
        from your computer.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-gray-600">
        <span className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 font-medium">
          PNG
        </span>
        <span className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 font-medium">
          JPG / JPEG
        </span>
        <span className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 font-medium">
          WEBP
        </span>
      </div>
    </div>
  );
}
