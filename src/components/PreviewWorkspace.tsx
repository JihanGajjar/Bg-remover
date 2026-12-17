import { Columns2, Eye, Loader2, Moon, RefreshCw, Sun } from 'lucide-react';
import { useState } from 'react';
import {
  BgRemovalProgress,
  Dimensions,
  ImageInfo,
  PreviewLayout,
  ToggleView,
} from '../types';
import { formatBytes } from '../utils/imageProcessing';

interface PreviewWorkspaceProps {
  imageInfo: ImageInfo;
  processedUrl: string | null;
  outputDimensions: Dimensions;
  isProcessingBg: boolean;
  bgProgress: BgRemovalProgress | null;
  bgError: string | null;
  onRetryBg: () => void;
}

export function PreviewWorkspace({
  imageInfo,
  processedUrl,
  outputDimensions,
  isProcessingBg,
  bgProgress,
  bgError,
  onRetryBg,
}: PreviewWorkspaceProps) {
  const [layout, setLayout] = useState<PreviewLayout>('side-by-side');
  const [toggleView, setToggleView] = useState<ToggleView>('processed');
  const [darkChecker, setDarkChecker] = useState(false);

  const checkerClass = darkChecker ? 'checkerboard-bg' : 'checkerboard-bg-light';

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50/70 px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setLayout('side-by-side')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                layout === 'side-by-side'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              Side-by-Side
            </button>
            <button
              type="button"
              onClick={() => setLayout('toggle')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                layout === 'toggle'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Toggle View
            </button>
          </div>

          {layout === 'toggle' && (
            <div className="inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setToggleView('original')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  toggleView === 'original'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Original
              </button>
              <button
                type="button"
                onClick={() => setToggleView('processed')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  toggleView === 'processed'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Processed
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setDarkChecker((v) => !v)}
          title="Toggle light/dark transparency checkerboard"
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          {darkChecker ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          {darkChecker ? 'Light Grid' : 'Dark Grid'}
        </button>
      </div>

      {/* Dimensions & File Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 py-2.5 text-xs text-gray-500">
        <div className="flex items-center gap-2 truncate">
          <span className="max-w-[200px] truncate font-medium text-gray-900" title={imageInfo.name}>
            {imageInfo.name}
          </span>
          <span className="text-gray-300">•</span>
          <span>{formatBytes(imageInfo.sizeBytes)}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span>
            Original:{' '}
            <strong className="font-mono text-gray-900">
              {imageInfo.dimensions.width} × {imageInfo.dimensions.height} px
            </strong>
          </span>
          <span className="text-gray-300">→</span>
          <span>
            Output:{' '}
            <strong className="font-mono text-blue-700">
              {outputDimensions.width} × {outputDimensions.height} px
            </strong>
          </span>
        </div>
      </div>

      {/* Error Banner */}
      {bgError && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <span>{bgError}</span>
          <button
            type="button"
            onClick={onRetryBg}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      {/* Canvas Preview Area */}
      <div className="p-4">
        {layout === 'side-by-side' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Original */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="font-medium text-gray-700">Original</span>
                <span className="font-mono">
                  {imageInfo.dimensions.width} × {imageInfo.dimensions.height}
                </span>
              </div>
              <div
                className={`relative flex h-[320px] sm:h-[360px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 p-3 ${checkerClass}`}
              >
                <img
                  src={imageInfo.originalUrl}
                  alt="Original upload"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </div>

            {/* Processed */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="font-medium text-blue-700">Processed Result</span>
                <span className="font-mono text-blue-700">
                  {outputDimensions.width} × {outputDimensions.height}
                </span>
              </div>
              <div
                className={`relative flex h-[320px] sm:h-[360px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 p-3 ${checkerClass}`}
              >
                {processedUrl ? (
                  <img
                    src={processedUrl}
                    alt="Processed output"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-gray-500">Waiting for processing...</span>
                )}

                {isProcessingBg && <LoadingOverlay progress={bgProgress} />}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span className="font-medium text-gray-800">
                {toggleView === 'original' ? 'Original' : 'Processed Result'}
              </span>
              <span className="font-mono">
                {toggleView === 'original'
                  ? `${imageInfo.dimensions.width} × ${imageInfo.dimensions.height}`
                  : `${outputDimensions.width} × ${outputDimensions.height}`}
              </span>
            </div>
            <div
              className={`relative flex h-[380px] sm:h-[420px] items-center justify-center overflow-hidden rounded-xl border border-gray-200 p-4 ${checkerClass}`}
            >
              <img
                src={
                  toggleView === 'original'
                    ? imageInfo.originalUrl
                    : processedUrl || imageInfo.originalUrl
                }
                alt={toggleView === 'original' ? 'Original upload' : 'Processed output'}
                className="max-h-full max-w-full object-contain"
              />
              {toggleView === 'processed' && isProcessingBg && (
                <LoadingOverlay progress={bgProgress} />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingOverlay({ progress }: { progress: BgRemovalProgress | null }) {
  const pct = progress?.percent ?? 0;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/85 backdrop-blur-xs p-6 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      <p className="mt-3 text-sm font-medium text-gray-900">
        {progress?.stage || 'Removing background...'}
      </p>
      <div className="mt-2.5 h-1.5 w-48 overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-200"
          style={{ width: `${Math.max(8, pct)}%` }}
        />
      </div>
      <span className="mt-1.5 font-mono text-xs text-gray-500">{pct}%</span>
    </div>
  );
}
