import { PresetOption } from '../types';

export const DIMENSION_PRESETS: PresetOption[] = [
  { id: 'square-512', label: 'Square Logo', width: 512, height: 512, tag: '512×512' },
  { id: 'hd-1024', label: 'HD Logo', width: 1024, height: 1024, tag: '1024×1024' },
  { id: 'avatar-400', label: 'Social Avatar', width: 400, height: 400, tag: '400×400' },
  { id: 'banner-1200', label: 'Banner', width: 1200, height: 628, tag: '1200×628' },
];

export const SOLID_BG_SWATCHES = [
  { label: 'White', value: '#ffffff' },
  { label: 'Black', value: '#000000' },
  { label: 'Slate', value: '#0f172a' },
  { label: 'Indigo', value: '#4f46e5' },
  { label: 'Light Gray', value: '#f1f5f9' },
];

export const ACCEPTED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const ACCEPTED_EXTENSIONS = '.png,.jpg,.jpeg,.webp';
