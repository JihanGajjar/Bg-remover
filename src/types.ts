export type ProcessingMode = 'remove-bg' | 'resize' | 'both' | 'png-to-svg';

export type FitMode = 'contain' | 'stretch';

export type ExportFormat = 'png' | 'jpeg' | 'webp' | 'svg';

export type PreviewLayout = 'side-by-side' | 'toggle';

export type ToggleView = 'processed' | 'original';

export type SvgDetailLevel = 'low' | 'medium' | 'high';

export interface SvgTraceOptions {
  numberOfColors: number;
  detailLevel: SvgDetailLevel;
  removeBgBeforeSvg: boolean;
}

export interface Dimensions {
  width: number;
  height: number;
}

export interface PresetOption {
  id: string;
  label: string;
  width: number;
  height: number;
  tag?: string;
}

export interface ImageInfo {
  file: File;
  name: string;
  sizeBytes: number;
  mimeType: string;
  originalUrl: string;
  dimensions: Dimensions;
}

export interface BgRemovalProgress {
  stage: string;
  percent: number;
}
