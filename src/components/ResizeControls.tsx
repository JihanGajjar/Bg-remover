import { Crop, Eraser, Lock, SlidersHorizontal, Unlock } from 'lucide-react';
import { DIMENSION_PRESETS } from '../constants/presets';
import { FitMode, ProcessingMode, SvgDetailLevel, SvgTraceOptions } from '../types';

interface ResizeControlsProps {
  mode: ProcessingMode;
  targetWidth: number;
  targetHeight: number;
  lockAspect: boolean;
  fitMode: FitMode;
  autoTrim: boolean;
  svgOptions: SvgTraceOptions;
  onWidthChange: (w: number) => void;
  onHeightChange: (h: number) => void;
  onToggleLockAspect: () => void;
  onSelectPreset: (w: number, h: number) => void;
  onFitModeChange: (fit: FitMode) => void;
  onAutoTrimChange: (trim: boolean) => void;
  onSvgOptionsChange: (next: SvgTraceOptions) => void;
}

const COLOR_COUNTS = [
  { value: 2, label: '2 (Mono)' },
  { value: 8, label: '8 (Logo)' },
  { value: 16, label: '16 (Balanced)' },
  { value: 32, label: '32 (Rich)' },
];

const DETAIL_LEVELS: { value: SvgDetailLevel; label: string }[] = [
  { value: 'low', label: 'Smooth' },
  { value: 'medium', label: 'Balanced' },
  { value: 'high', label: 'Sharp' },
];

export function ResizeControls({
  mode,
  targetWidth,
  targetHeight,
  lockAspect,
  fitMode,
  autoTrim,
  svgOptions,
  onWidthChange,
  onHeightChange,
  onToggleLockAspect,
  onSelectPreset,
  onFitModeChange,
  onAutoTrimChange,
  onSvgOptionsChange,
}: ResizeControlsProps) {
  const showResize = mode === 'resize' || mode === 'both';
  const showAutoTrim = mode === 'remove-bg' || mode === 'both' || mode === 'png-to-svg';
  const showSvgSettings = mode === 'png-to-svg';

  const matchingPreset = DIMENSION_PRESETS.find(
    (p) => p.width === targetWidth && p.height === targetHeight
  );

  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
          2.{' '}
          {showSvgSettings
            ? 'SVG Vector Settings'
            : showResize
              ? 'Resize & Logo Controls'
              : 'Trim & Canvas Controls'}
        </h2>
        {showResize && (
          <span className="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 text-[11px] font-medium text-gray-700">
            {matchingPreset ? matchingPreset.label : 'Custom Size'}
          </span>
        )}
      </div>

      {showSvgSettings && (
        <>
          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 hover:border-gray-300 transition-colors">
            <div className="flex items-start gap-2.5">
              <Eraser className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div>
                <span className="block text-xs font-semibold text-gray-900">
                  Remove Background First
                </span>
                <span className="mt-0.5 block text-[11px] text-gray-500">
                  Turn off if your PNG already has a transparent background.
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={svgOptions.removeBgBeforeSvg}
              onChange={(e) =>
                onSvgOptionsChange({ ...svgOptions, removeBgBeforeSvg: e.target.checked })
              }
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
            />
          </label>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-medium text-gray-700">
              <SlidersHorizontal className="h-3.5 w-3.5 text-gray-500" />
              Vector Color Count
            </label>
            <div className="grid grid-cols-2 gap-2">
              {COLOR_COUNTS.map((item) => {
                const active = svgOptions.numberOfColors === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() =>
                      onSvgOptionsChange({ ...svgOptions, numberOfColors: item.value })
                    }
                    className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-gray-700">
              Path Detail
            </label>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-gray-200 bg-gray-50 p-1">
              {DETAIL_LEVELS.map((lvl) => (
                <button
                  key={lvl.value}
                  type="button"
                  onClick={() =>
                    onSvgOptionsChange({ ...svgOptions, detailLevel: lvl.value })
                  }
                  className={`rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    svgOptions.detailLevel === lvl.value
                      ? 'bg-white text-gray-900 shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {showResize && (
        <>
          {/* Quick Presets */}
          <div>
            <label className="mb-2 block text-xs font-medium text-gray-700">
              Quick Presets
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DIMENSION_PRESETS.map((preset) => {
                const isSelected = matchingPreset?.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.width, preset.height)}
                    className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 text-gray-900'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-xs font-semibold">{preset.label}</span>
                    <span className="font-mono text-[11px] text-gray-500">{preset.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Width & Height Inputs + Lock Aspect Ratio */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-medium text-gray-700">
                Target Dimensions (px)
              </label>
              <button
                type="button"
                onClick={onToggleLockAspect}
                aria-pressed={lockAspect}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  lockAspect
                    ? 'border-blue-200 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-gray-50 text-gray-600 hover:text-gray-900'
                }`}
              >
                {lockAspect ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                {lockAspect ? 'Aspect Locked' : 'Unlocked'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="width-input" className="mb-1 block text-[11px] text-gray-500">
                  Width (px)
                </label>
                <input
                  id="width-input"
                  type="number"
                  min={1}
                  max={8192}
                  value={targetWidth || ''}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!Number.isNaN(val) && val > 0) onWidthChange(val);
                  }}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="height-input" className="mb-1 block text-[11px] text-gray-500">
                  Height (px)
                </label>
                <input
                  id="height-input"
                  type="number"
                  min={1}
                  max={8192}
                  value={targetHeight || ''}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!Number.isNaN(val) && val > 0) onHeightChange(val);
                  }}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 font-mono text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Fit Mode */}
          <div>
            <label className="mb-2 block text-xs font-medium text-gray-700">
              Fit Mode
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-gray-200 bg-gray-50 p-1">
              <button
                type="button"
                onClick={() => onFitModeChange('contain')}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  fitMode === 'contain'
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Contain (No Crop)
              </button>
              <button
                type="button"
                onClick={() => onFitModeChange('stretch')}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  fitMode === 'stretch'
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Stretch (Exact)
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-gray-500">
              {fitMode === 'contain'
                ? 'Centers your image/logo inside the canvas without distortion.'
                : 'Stretches the image to fill the exact target width and height.'}
            </p>
          </div>
        </>
      )}

      {/* Auto-Trim Transparent Padding */}
      {showAutoTrim && (
        <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 hover:border-gray-300 transition-colors">
          <div className="flex items-start gap-2.5">
            <Crop className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <div>
              <span className="block text-xs font-semibold text-gray-900">
                Auto-Trim Transparent Padding
              </span>
              <span className="mt-0.5 block text-[11px] text-gray-500">
                Crops empty transparent edges around your logo before{' '}
                {showResize ? 'resizing.' : 'exporting.'}
              </span>
            </div>
          </div>
          <input
            type="checkbox"
            checked={autoTrim}
            onChange={(e) => onAutoTrimChange(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-600"
          />
        </label>
      )}
    </div>
  );
}
