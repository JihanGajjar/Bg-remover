import { useCallback, useEffect, useRef, useState } from 'react';
import { Layers, RotateCcw, ShieldCheck } from 'lucide-react';
import { ExportControls } from './components/ExportControls';
import { ModeSelector } from './components/ModeSelector';
import { PreviewWorkspace } from './components/PreviewWorkspace';
import { ResizeControls } from './components/ResizeControls';
import { UploadZone } from './components/UploadZone';
import {
  BgRemovalProgress,
  Dimensions,
  ExportFormat,
  FitMode,
  ImageInfo,
  ProcessingMode,
  SvgTraceOptions,
} from './types';
import {
  buildOutputFilename,
  canvasToBlob,
  loadImageElement,
  readImageFile,
  removeImageBackground,
  renderProcessedCanvas,
} from './utils/imageProcessing';

export function App() {
  const [mode, setMode] = useState<ProcessingMode>('both');
  const [imageInfo, setImageInfo] = useState<ImageInfo | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [originalImgEl, setOriginalImgEl] = useState<HTMLImageElement | null>(null);
  const [bgRemovedImgEl, setBgRemovedImgEl] = useState<HTMLImageElement | null>(null);
  const bgRemovedUrlRef = useRef<string | null>(null);

  const [isProcessingBg, setIsProcessingBg] = useState(false);
  const [bgProgress, setBgProgress] = useState<BgRemovalProgress | null>(null);
  const [bgError, setBgError] = useState<string | null>(null);

  const [targetWidth, setTargetWidth] = useState<number>(512);
  const [targetHeight, setTargetHeight] = useState<number>(512);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(1);
  const [fitMode, setFitMode] = useState<FitMode>('contain');
  const [autoTrim, setAutoTrim] = useState<boolean>(false);

  const [svgOptions, setSvgOptions] = useState<SvgTraceOptions>({
    numberOfColors: 16,
    detailLevel: 'medium',
    removeBgBeforeSvg: false,
  });

  const [format, setFormat] = useState<ExportFormat>('png');
  const [quality, setQuality] = useState<number>(0.92);
  const [useSolidBg, setUseSolidBg] = useState<boolean>(false);
  const [solidBgColor, setSolidBgColor] = useState<string>('#ffffff');

  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [outputDimensions, setOutputDimensions] = useState<Dimensions>({ width: 0, height: 0 });
  const processedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const processedUrlRef = useRef<string | null>(null);

  const jobIdRef = useRef<number>(0);

  const needsBgRemoval =
    mode === 'remove-bg' ||
    mode === 'both' ||
    (mode === 'png-to-svg' && svgOptions.removeBgBeforeSvg);

  const cleanupUrls = useCallback(() => {
    if (bgRemovedUrlRef.current) {
      URL.revokeObjectURL(bgRemovedUrlRef.current);
      bgRemovedUrlRef.current = null;
    }
    if (processedUrlRef.current) {
      URL.revokeObjectURL(processedUrlRef.current);
      processedUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupUrls();
      if (imageInfo?.originalUrl) {
        URL.revokeObjectURL(imageInfo.originalUrl);
      }
    };
  }, [cleanupUrls, imageInfo?.originalUrl]);

  const handleModeChange = (nextMode: ProcessingMode) => {
    setMode(nextMode);
    if (nextMode === 'png-to-svg') {
      setFormat('svg');
    } else if (format === 'svg') {
      setFormat('png');
    }
  };

  const runBgRemoval = useCallback(async (file: File, activeJobId: number) => {
    setIsProcessingBg(true);
    setBgError(null);
    setBgProgress({ stage: 'Preparing AI model...', percent: 0 });

    try {
      const blob = await removeImageBackground(file, (p) => {
        if (jobIdRef.current === activeJobId) {
          setBgProgress(p);
        }
      });

      if (jobIdRef.current !== activeJobId) return;

      const url = URL.createObjectURL(blob);
      const imgEl = await loadImageElement(url);

      if (jobIdRef.current !== activeJobId) {
        URL.revokeObjectURL(url);
        return;
      }

      if (bgRemovedUrlRef.current) {
        URL.revokeObjectURL(bgRemovedUrlRef.current);
      }
      bgRemovedUrlRef.current = url;
      setBgRemovedImgEl(imgEl);
    } catch (err) {
      if (jobIdRef.current !== activeJobId) return;
      setBgError(err instanceof Error ? err.message : 'Background removal failed.');
    } finally {
      if (jobIdRef.current === activeJobId) {
        setIsProcessingBg(false);
      }
    }
  }, []);

  const handleFileSelect = async (file: File) => {
    setUploadError(null);
    setBgError(null);

    try {
      const info = await readImageFile(file);
      const imgEl = await loadImageElement(info.originalUrl);

      jobIdRef.current += 1;
      const currentJobId = jobIdRef.current;

      if (imageInfo?.originalUrl) {
        URL.revokeObjectURL(imageInfo.originalUrl);
      }
      cleanupUrls();

      setBgRemovedImgEl(null);
      setProcessedUrl(null);
      setImageInfo(info);
      setOriginalImgEl(imgEl);

      const { width, height } = info.dimensions;
      setTargetWidth(width);
      setTargetHeight(height);
      setAspectRatio(width / Math.max(1, height));
      setOutputDimensions({ width, height });

      if (needsBgRemoval) {
        void runBgRemoval(file, currentJobId);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not load image.');
    }
  };

  // Trigger BG removal automatically if user switches into a BG-removal mode without cached result
  useEffect(() => {
    if (
      imageInfo &&
      needsBgRemoval &&
      !bgRemovedImgEl &&
      !isProcessingBg &&
      !bgError
    ) {
      void runBgRemoval(imageInfo.file, jobIdRef.current);
    }
  }, [needsBgRemoval, imageInfo, bgRemovedImgEl, isProcessingBg, bgError, runBgRemoval]);

  // Render live preview whenever inputs change
  useEffect(() => {
    const sourceImg = needsBgRemoval ? bgRemovedImgEl : originalImgEl;
    if (!sourceImg) {
      setProcessedUrl(null);
      if (imageInfo && !needsBgRemoval) {
        setOutputDimensions(imageInfo.dimensions);
      }
      return;
    }

    const bgColor =
      format === 'jpeg' || ((format === 'png' || format === 'webp') && useSolidBg)
        ? solidBgColor
        : null;

    const { canvas, dimensions } = renderProcessedCanvas({
      sourceImage: sourceImg,
      mode,
      targetWidth,
      targetHeight,
      fitMode,
      autoTrim,
      backgroundColor: bgColor,
    });

    processedCanvasRef.current = canvas;
    setOutputDimensions(dimensions);

    let cancelled = false;
    canvasToBlob(canvas, format, quality, svgOptions)
      .then((blob) => {
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        if (processedUrlRef.current) {
          URL.revokeObjectURL(processedUrlRef.current);
        }
        processedUrlRef.current = url;
        setProcessedUrl(url);
      })
      .catch(() => {
        if (!cancelled) setProcessedUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [
    mode,
    needsBgRemoval,
    originalImgEl,
    bgRemovedImgEl,
    targetWidth,
    targetHeight,
    fitMode,
    autoTrim,
    format,
    quality,
    useSolidBg,
    solidBgColor,
    svgOptions,
    imageInfo,
  ]);

  const handleReset = () => {
    jobIdRef.current += 1;
    if (imageInfo?.originalUrl) {
      URL.revokeObjectURL(imageInfo.originalUrl);
    }
    cleanupUrls();
    setImageInfo(null);
    setOriginalImgEl(null);
    setBgRemovedImgEl(null);
    setProcessedUrl(null);
    setIsProcessingBg(false);
    setBgProgress(null);
    setBgError(null);
    setUploadError(null);
    processedCanvasRef.current = null;
  };

  const handleWidthChange = (w: number) => {
    const clamped = Math.max(1, Math.min(8192, w));
    setTargetWidth(clamped);
    if (lockAspect && aspectRatio > 0) {
      setTargetHeight(Math.max(1, Math.round(clamped / aspectRatio)));
    }
  };

  const handleHeightChange = (h: number) => {
    const clamped = Math.max(1, Math.min(8192, h));
    setTargetHeight(clamped);
    if (lockAspect && aspectRatio > 0) {
      setTargetWidth(Math.max(1, Math.round(clamped * aspectRatio)));
    }
  };

  const handleToggleLockAspect = () => {
    setLockAspect((prev) => {
      const next = !prev;
      if (next && targetWidth > 0 && targetHeight > 0) {
        setAspectRatio(targetWidth / targetHeight);
      }
      return next;
    });
  };

  const handleSelectPreset = (w: number, h: number) => {
    setTargetWidth(w);
    setTargetHeight(h);
    setAspectRatio(w / h);
  };

  const handleDownload = async () => {
    if (!processedCanvasRef.current || !imageInfo) return;
    const blob = await canvasToBlob(processedCanvasRef.current, format, quality, svgOptions);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildOutputFilename(
      imageInfo.name,
      mode,
      outputDimensions.width,
      outputDimensions.height,
      format
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasProcessedResult = needsBgRemoval
    ? Boolean(bgRemovedImgEl)
    : Boolean(originalImgEl);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-900 text-white">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-gray-900 sm:text-lg">
                BG &amp; Logo Studio
              </h1>
              <p className="hidden text-xs text-gray-500 sm:block">
                Remove backgrounds, resize logos, and convert PNGs to SVG in your browser
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600 md:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5 text-gray-500" />
              100% Client-Side
            </span>
            {imageInfo && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset / New Image
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:py-8">
        {/* 1. Processing Mode Selector */}
        <ModeSelector mode={mode} onChange={handleModeChange} />

        {/* Upload Error */}
        {uploadError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {uploadError}
          </div>
        )}

        {/* Workspace */}
        {!imageInfo ? (
          <UploadZone onFileSelect={handleFileSelect} />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Preview Area */}
            <div className="lg:col-span-8">
              <PreviewWorkspace
                imageInfo={imageInfo}
                processedUrl={processedUrl}
                outputDimensions={outputDimensions}
                isProcessingBg={isProcessingBg}
                bgProgress={bgProgress}
                bgError={bgError}
                onRetryBg={() => void runBgRemoval(imageInfo.file, jobIdRef.current)}
              />
            </div>

            {/* Sidebar Controls */}
            <div className="flex flex-col gap-5 lg:col-span-4">
              <ResizeControls
                mode={mode}
                targetWidth={targetWidth}
                targetHeight={targetHeight}
                lockAspect={lockAspect}
                fitMode={fitMode}
                autoTrim={autoTrim}
                svgOptions={svgOptions}
                onWidthChange={handleWidthChange}
                onHeightChange={handleHeightChange}
                onToggleLockAspect={handleToggleLockAspect}
                onSelectPreset={handleSelectPreset}
                onFitModeChange={setFitMode}
                onAutoTrimChange={setAutoTrim}
                onSvgOptionsChange={setSvgOptions}
              />

              <ExportControls
                mode={mode}
                format={format}
                quality={quality}
                useSolidBg={useSolidBg}
                solidBgColor={solidBgColor}
                isProcessingBg={isProcessingBg}
                hasProcessedResult={hasProcessedResult}
                needsBgRemoval={needsBgRemoval}
                onFormatChange={setFormat}
                onQualityChange={setQuality}
                onUseSolidBgChange={setUseSolidBg}
                onSolidBgColorChange={setSolidBgColor}
                onDownload={() => void handleDownload()}
                onRunBgRemoval={() => void runBgRemoval(imageInfo.file, jobIdRef.current)}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
