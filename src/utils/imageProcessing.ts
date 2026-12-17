import ImageTracer from 'imagetracerjs';
import {
  BgRemovalProgress,
  Dimensions,
  ExportFormat,
  FitMode,
  ImageInfo,
  ProcessingMode,
  SvgTraceOptions,
} from '../types';
import { ACCEPTED_MIME_TYPES } from '../constants/presets';

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image. The file may be corrupted.'));
    img.src = src;
  });
}

export async function readImageFile(file: File): Promise<ImageInfo> {
  if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
    throw new Error(
      `Unsupported file format (${file.type || 'unknown'}). Please upload a PNG, JPG/JPEG, or WEBP image.`
    );
  }

  const originalUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(originalUrl);
    return {
      file,
      name: file.name,
      sizeBytes: file.size,
      mimeType: file.type,
      originalUrl,
      dimensions: {
        width: img.naturalWidth,
        height: img.naturalHeight,
      },
    };
  } catch (err) {
    URL.revokeObjectURL(originalUrl);
    throw err;
  }
}

export function trimTransparentPixels(
  sourceCanvas: HTMLCanvasElement,
  alphaThreshold = 8
): HTMLCanvasElement {
  const { width, height } = sourceCanvas;
  const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || width === 0 || height === 0) return sourceCanvas;

  const { data } = ctx.getImageData(0, 0, width, height);

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      const alpha = data[rowOffset + x * 4 + 3];
      if (alpha > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return sourceCanvas;
  }

  const trimmedW = maxX - minX + 1;
  const trimmedH = maxY - minY + 1;

  if (trimmedW === width && trimmedH === height) {
    return sourceCanvas;
  }

  const trimmedCanvas = document.createElement('canvas');
  trimmedCanvas.width = trimmedW;
  trimmedCanvas.height = trimmedH;
  const trimmedCtx = trimmedCanvas.getContext('2d');
  if (!trimmedCtx) return sourceCanvas;

  trimmedCtx.drawImage(
    sourceCanvas,
    minX,
    minY,
    trimmedW,
    trimmedH,
    0,
    0,
    trimmedW,
    trimmedH
  );

  return trimmedCanvas;
}

export interface RenderOptions {
  sourceImage: HTMLImageElement;
  mode: ProcessingMode;
  targetWidth: number;
  targetHeight: number;
  fitMode: FitMode;
  autoTrim: boolean;
  backgroundColor: string | null;
}

export interface RenderResult {
  canvas: HTMLCanvasElement;
  dimensions: Dimensions;
}

export function renderProcessedCanvas(options: RenderOptions): RenderResult {
  const {
    sourceImage,
    mode,
    targetWidth,
    targetHeight,
    fitMode,
    autoTrim,
    backgroundColor,
  } = options;

  let workCanvas = document.createElement('canvas');
  workCanvas.width = sourceImage.naturalWidth || sourceImage.width;
  workCanvas.height = sourceImage.naturalHeight || sourceImage.height;
  const workCtx = workCanvas.getContext('2d');
  if (workCtx) {
    workCtx.drawImage(sourceImage, 0, 0);
  }

  if (autoTrim && mode !== 'resize') {
    workCanvas = trimTransparentPixels(workCanvas);
  }

  const outWidth =
    mode === 'remove-bg' || mode === 'png-to-svg'
      ? workCanvas.width
      : Math.max(1, Math.min(8192, Math.round(targetWidth) || workCanvas.width));
  const outHeight =
    mode === 'remove-bg' || mode === 'png-to-svg'
      ? workCanvas.height
      : Math.max(1, Math.min(8192, Math.round(targetHeight) || workCanvas.height));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outWidth;
  outCanvas.height = outHeight;
  const outCtx = outCanvas.getContext('2d');

  if (!outCtx) {
    return { canvas: workCanvas, dimensions: { width: workCanvas.width, height: workCanvas.height } };
  }

  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';

  if (backgroundColor) {
    outCtx.fillStyle = backgroundColor;
    outCtx.fillRect(0, 0, outWidth, outHeight);
  }

  if (mode === 'remove-bg' || mode === 'png-to-svg' || fitMode === 'stretch') {
    outCtx.drawImage(workCanvas, 0, 0, outWidth, outHeight);
  } else {
    const scale = Math.min(outWidth / workCanvas.width, outHeight / workCanvas.height);
    const drawW = workCanvas.width * scale;
    const drawH = workCanvas.height * scale;
    const offsetX = (outWidth - drawW) / 2;
    const offsetY = (outHeight - drawH) / 2;
    outCtx.drawImage(workCanvas, offsetX, offsetY, drawW, drawH);
  }

  return {
    canvas: outCanvas,
    dimensions: { width: outWidth, height: outHeight },
  };
}

export function canvasToSvgString(
  canvas: HTMLCanvasElement,
  options: Pick<SvgTraceOptions, 'numberOfColors' | 'detailLevel'>
): string {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Could not read canvas image data for SVG conversion.');
  }

  // Downscale very large images slightly for fast, responsive vector tracing if > 1400px
  const maxDim = 1400;
  let traceCanvas = canvas;
  if (canvas.width > maxDim || canvas.height > maxDim) {
    const scale = Math.min(maxDim / canvas.width, maxDim / canvas.height);
    const scaled = document.createElement('canvas');
    scaled.width = Math.max(1, Math.round(canvas.width * scale));
    scaled.height = Math.max(1, Math.round(canvas.height * scale));
    const sCtx = scaled.getContext('2d', { willReadFrequently: true });
    if (sCtx) {
      sCtx.imageSmoothingEnabled = true;
      sCtx.imageSmoothingQuality = 'high';
      sCtx.drawImage(canvas, 0, 0, scaled.width, scaled.height);
      traceCanvas = scaled;
    }
  }

  const traceCtx = traceCanvas.getContext('2d', { willReadFrequently: true });
  if (!traceCtx) {
    throw new Error('Could not access image data for SVG tracing.');
  }

  const imageData = traceCtx.getImageData(0, 0, traceCanvas.width, traceCanvas.height);

  const detailMap = {
    low: { ltres: 2.5, qtres: 2.5, pathomit: 16 },
    medium: { ltres: 1, qtres: 1, pathomit: 8 },
    high: { ltres: 0.4, qtres: 0.4, pathomit: 3 },
  }[options.detailLevel];

  const rawSvg = ImageTracer.imagedataToSVG(imageData, {
    numberofcolors: options.numberOfColors,
    ltres: detailMap.ltres,
    qtres: detailMap.qtres,
    pathomit: detailMap.pathomit,
    colorsampling: 2,
    strokewidth: 0,
    viewbox: true,
    desc: false,
    roundcoords: 2,
  });

  // Remove fully transparent paths generated by ImageTracer
  return rawSvg.replace(/<path[^>]*opacity="0"[^>]*\/>/g, '');
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: ExportFormat,
  quality = 0.92,
  svgOptions?: Pick<SvgTraceOptions, 'numberOfColors' | 'detailLevel'>
): Promise<Blob> {
  if (format === 'svg') {
    const svgString = canvasToSvgString(
      canvas,
      svgOptions ?? { numberOfColors: 16, detailLevel: 'medium' }
    );
    return Promise.resolve(new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' }));
  }

  const mimeType =
    format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode output image.'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      format === 'png' ? undefined : quality
    );
  });
}

export async function removeImageBackground(
  source: File | Blob | string,
  onProgress?: (progress: BgRemovalProgress) => void
): Promise<Blob> {
  try {
    const { removeBackground } = await import('@imgly/background-removal');

    const resultBlob = await removeBackground(source, {
      progress: (key: string, current: number, total: number) => {
        if (!onProgress) return;
        const ratio = total > 0 ? Math.min(1, Math.max(0, current / total)) : 0;
        const percent = Math.round(ratio * 100);
        const stage = key.startsWith('fetch')
          ? 'Loading AI segmentation model'
          : 'Removing background';
        onProgress({ stage, percent });
      },
    });

    return resultBlob;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown background removal error';
    throw new Error(
      `Background removal failed: ${message}. Make sure you have an active internet connection on first run so the client-side AI model can download.`
    );
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildOutputFilename(
  originalName: string,
  mode: ProcessingMode,
  width: number,
  height: number,
  format: ExportFormat
): string {
  const base = originalName.replace(/\.[^/.]+$/, '') || 'image';
  const suffix =
    mode === 'remove-bg'
      ? 'nobg'
      : mode === 'resize'
        ? `${width}x${height}`
        : mode === 'png-to-svg'
          ? 'vector'
          : `nobg-${width}x${height}`;
  const ext = format === 'jpeg' ? 'jpg' : format;
  return `${base}-${suffix}.${ext}`;
}
