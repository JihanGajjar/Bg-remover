import { Eraser, FileCode2, Maximize2, Sparkles } from 'lucide-react';
import { ProcessingMode } from '../types';

interface ModeSelectorProps {
  mode: ProcessingMode;
  onChange: (mode: ProcessingMode) => void;
  disabled?: boolean;
}

const MODES: {
  id: ProcessingMode;
  title: string;
  description: string;
  icon: typeof Eraser;
}[] = [
  {
    id: 'remove-bg',
    title: 'Remove Background',
    description: 'Removes background while keeping original dimensions (or trims padding).',
    icon: Eraser,
  },
  {
    id: 'resize',
    title: 'Resize Only',
    description: 'Keeps original image/background intact and resizes to target dimensions.',
    icon: Maximize2,
  },
  {
    id: 'both',
    title: 'Remove BG + Resize',
    description: 'Removes the background first, then resizes the subject/logo onto your canvas.',
    icon: Sparkles,
  },
  {
    id: 'png-to-svg',
    title: 'PNG to SVG',
    description: 'Converts your PNG, logo, or image into a scalable SVG vector graphic.',
    icon: FileCode2,
  },
];

export function ModeSelector({ mode, onChange, disabled }: ModeSelectorProps) {
  return (
    <section aria-label="Processing Mode" className="w-full">
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
          1. Processing Mode
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MODES.map((item) => {
          const Icon = item.icon;
          const isActive = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(item.id)}
              aria-pressed={isActive}
              className={`group flex items-start gap-3 rounded-xl border p-4 text-left transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isActive
                  ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/80'
              }`}
            >
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200 group-hover:text-gray-900'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <span
                  className={`block text-sm font-semibold ${
                    isActive ? 'text-gray-900' : 'text-gray-800'
                  }`}
                >
                  {item.title}
                </span>
                <p className="mt-1 text-xs leading-relaxed text-gray-500">
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
