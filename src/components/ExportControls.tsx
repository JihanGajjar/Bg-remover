import { Download, Loader2, Sparkles } from 'lucide-react';
import { SOLID_BG_SWATCHES } from '../constants/presets';
import { ExportFormat, ProcessingMode } from '../types';

interface ExportControlsProps {
  mode: ProcessingMode;
  format: ExportFormat;
  quality: number;
  useSolidBg: boolean;
  solidBgColor: string;
  isProcessingBg: boolean;
  hasProcessedResult: boolean;
  needsBgRemoval: boolean;
  onFormatChange: (format: ExportFormat) => void;
  onQualityChange: (quality: number) => void;
  onUseSolidBgChange: (use: boolean) => void;
  onSolidBgColorChange: (color: string) => void;
  onDownload: () => void;
  onRunBgRemoval: () => void;
}

const FORMATS: { id: ExportFormat; label: string; hint: string }[] = [
  { id: 'png', label: 'PNG', hint: 'Transparent' },
  { id: 'jpeg', label: 'JPG', hint: 'Solid BG' },
  { id: 'webp', label: 'WEBP', hint: 'Compact' },
  { id: 'svg', label: 'SVG', hint: 'Vector' },
];

export function ExportControls({
  format,
  quality,
  useSolidBg,
  solidBgColor,
  isProcessingBg,
  hasProcessedResult,
  needsBgRemoval,
  onFormatChange,
  onQualityChange,
  onUseSolidBgChange,
  onSolidBgColorChange,
  onDownload,
  onRunBgRemoval,
}: ExportControlsProps) {
  const requiresSolidBg = format === 'jpeg';
  const isRasterWithBgOption = format === 'png' || format === 'webp';
  const showColorPicker = requiresSolidBg || (isRasterWithBgOption && useSolidBg);

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
      <h2 className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
        3. Export &amp; Download
      </h2>

      {/* Format Selector */}
      <div>
        <label className="mb-2 block text-xs font-medium text-gray-700">
          Output Format
        </label>
        <div className="grid grid-cols-4 gap-2">
          {FORMATS.map((item) => {
            const active = format === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onFormatChange(item.id)}
                className={`flex flex-col items-center rounded-xl border py-2.5 px-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <span className="text-xs font-semibold">{item.label}</span>
                <span className="text-[10px] text-gray-500">{item.hint}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Solid Background Toggle for PNG/WEBP */}
      {isRasterWithBgOption && (
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-2.5">
          <span className="text-xs font-medium text-gray-700">
            Fill with solid background color
          </span>
          <input
            type="checkbox"
            checked={useSolidBg}
            onChange={(e) => onUseSolidBgChange(e.target.checked)}
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
          />
        </label>
      )}

      {/* Solid Background Color Picker */}
      {showColorPicker && (
        <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-700">
              Background Fill Color
            </span>
            {requiresSolidBg && (
              <span className="text-[10px] text-gray-500">Required for JPG</span>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <input
              type="color"
              value={solidBgColor}
              onChange={(e) => onSolidBgColorChange(e.target.value)}
              aria-label="Pick solid background color"
              className="h-9 w-11 cursor-pointer rounded-lg border border-gray-300 bg-white p-0.5"
            />
            <input
              type="text"
              value={solidBgColor}
              onChange={(e) => onSolidBgColorChange(e.target.value)}
              className="w-24 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 font-mono text-xs text-gray-900 focus:border-blue-600 focus:outline-none"
            />
            <div className="flex flex-1 items-center justify-end gap-1.5">
              {SOLID_BG_SWATCHES.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  title={swatch.label}
                  onClick={() => onSolidBgColorChange(swatch.value)}
                  style={{ backgroundColor: swatch.value }}
                  className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                    solidBgColor.toLowerCase() === swatch.value.toLowerCase()
                      ? 'border-blue-600 ring-2 ring-blue-200'
                      : 'border-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quality Slider for JPG/WEBP */}
      {(format === 'jpeg' || format === 'webp') && (
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-gray-700">Compression Quality</span>
            <span className="font-mono text-blue-700">{Math.round(quality * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.4}
            max={1}
            step={0.02}
            value={quality}
            onChange={(e) => onQualityChange(parseFloat(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-2.5 pt-1">
        {needsBgRemoval && !hasProcessedResult && !isProcessingBg && (
          <button
            type="button"
            onClick={onRunBgRemoval}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            Remove Background
          </button>
        )}

        <button
          type="button"
          disabled={isProcessingBg || !hasProcessedResult}
          onClick={onDownload}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
        >
          {isProcessingBg ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Download {format.toUpperCase()}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
