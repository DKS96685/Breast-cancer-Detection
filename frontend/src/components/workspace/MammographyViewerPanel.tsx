import { useEffect, useRef, useState } from 'react';
import {
  Columns2,
  Eye,
  Maximize2,
  RotateCcw,
  Square,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnalysisResultPanel } from '@/src/components/workspace/AnalysisResultPanel';
import { cn } from '@/src/lib/utils/cn';

type LocalizationFormat = 'boxes' | 'masks' | 'heatmaps';
type ViewLayout = 'split' | 'single';

interface PreviewFileMeta {
  url: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  width: number | null;
  height: number | null;
  decodeNote: string | null;
}

const LOCALIZATION_MODES: Record<
  LocalizationFormat,
  { title: string; outputType: string; description: string; tradeOff: string }
> = {
  boxes: {
    title: 'Bounding Boxes',
    outputType: '[x1, y1, x2, y2, score]',
    description:
      'Frames discrete suspicious masses or calcification clusters with rectangular spatial coordinates and score metadata.',
    tradeOff: 'Clear visual framing, requires box-annotated training datasets.',
  },
  masks: {
    title: 'Segmentation Masks',
    outputType: 'Binary / probability pixel mask',
    description:
      'Delineates the exact contour footprint of a candidate region across the mammogram view.',
    tradeOff: 'Captures irregular lesion shape, requires pixel-level radiologist annotations.',
  },
  heatmaps: {
    title: 'Saliency / Grad-CAM',
    outputType: 'Normalized spatial activation map',
    description:
      'Highlights which image regions most strongly influenced a classification backbone.',
    tradeOff: 'Needs only image-level labels, but coarser than biopsy-verified margins.',
  },
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const ACCEPTED_EXTENSIONS = /\.(png|jpe?g|tiff?)$/i;

export function MammographyViewerPanel() {
  const [locMode, setLocMode] = useState<LocalizationFormat>('boxes');
  const [layout, setLayout] = useState<ViewLayout>('split');
  const [zoom, setZoom] = useState<number>(100);
  const [preview, setPreview] = useState<PreviewFileMeta | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const clearPreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreview(null);
    setUploadError(null);
    setZoom(100);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSelectedFile = (file: File | null | undefined) => {
    if (!file) return;
    setUploadError(null);

    const isAllowedExt = ACCEPTED_EXTENSIONS.test(file.name);
    const isAllowedMime =
      file.type === 'image/png' ||
      file.type === 'image/jpeg' ||
      file.type === 'image/tiff';

    if (!isAllowedExt && !isAllowedMime) {
      setUploadError(
        `Unsupported file (${file.name}). Browser preview accepts PNG, JPEG, or TIFF only. DICOM (.dcm) ingestion is reserved for the future FastAPI service.`,
      );
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const nextUrl = URL.createObjectURL(file);
    previewUrlRef.current = nextUrl;
    setZoom(100);

    setPreview({
      url: nextUrl,
      name: file.name,
      sizeBytes: file.size,
      mimeType: file.type || 'image/unknown',
      width: null,
      height: null,
      decodeNote: null,
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleSelectedFile(e.dataTransfer.files?.[0]);
  };

  const activeLoc = LOCALIZATION_MODES[locMode];

  const validationSummary = preview
    ? preview.decodeNote
      ? 'TIFF selected (browser cannot decode)'
      : preview.width && preview.height
        ? `Preview loaded (${preview.width}×${preview.height} px)`
        : 'File loaded locally'
    : 'No image selected';

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/35 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-500/10 px-4 py-3 text-xs">
        <p className="text-slate-800 dark:text-slate-200">
          <strong className="font-semibold">Model status — Not yet trained or connected:</strong>{' '}
          Dual-task classification and suspicious-region localization await future PyTorch training. Uploads stay strictly in your browser for preview only.
        </p>
        <span className="font-mono-tabular text-[11px] text-amber-800 dark:text-amber-300 whitespace-nowrap">
          POST /api/analyze-image · Offline
        </span>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.tif,.tiff,image/png,image/jpeg,image/tiff"
        onChange={(e) => handleSelectedFile(e.target.files?.[0])}
        className="sr-only"
        id="mammography-workspace-file"
      />

      {/* Main Viewer Shell + Metadata Side Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Radiology Viewer */}
        <div className="xl:col-span-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] overflow-hidden">
          {/* Viewer Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 bg-slate-50 dark:bg-[#0A1220]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 transition-colors whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{preview ? 'Replace image' : 'Upload image'}</span>
              </button>
              {preview && (
                <button
                  type="button"
                  onClick={clearPreview}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Zoom controls */}
              <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#070D19] divide-x divide-slate-200 dark:divide-slate-700">
                <button
                  type="button"
                  disabled={!preview || zoom <= 50}
                  onClick={() => setZoom((z) => Math.max(50, z - 25))}
                  aria-label="Zoom out"
                  className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-40 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <span className="px-2.5 py-1 font-mono-tabular text-[11px] text-slate-700 dark:text-slate-300 min-w-[46px] text-center">
                  {zoom}%
                </span>
                <button
                  type="button"
                  disabled={!preview || zoom >= 300}
                  onClick={() => setZoom((z) => Math.min(300, z + 25))}
                  aria-label="Zoom in"
                  className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-40 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={!preview}
                  onClick={() => setZoom(100)}
                  title="Fit to viewport"
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 disabled:opacity-40 dark:text-slate-400 dark:hover:text-slate-100"
                >
                  <Maximize2 className="h-3 w-3" aria-hidden="true" />
                  <span>Fit</span>
                </button>
              </div>

              {/* Split / Single layout toggle */}
              <div className="inline-flex items-center rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#070D19] p-0.5">
                <button
                  type="button"
                  onClick={() => setLayout('split')}
                  aria-pressed={layout === 'split'}
                  className={cn(
                    'inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors',
                    layout === 'split'
                      ? 'bg-teal-600/15 text-teal-800 dark:text-teal-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100',
                  )}
                >
                  <Columns2 className="h-3 w-3" aria-hidden="true" />
                  <span>Compare</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLayout('single')}
                  aria-pressed={layout === 'single'}
                  className={cn(
                    'inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors',
                    layout === 'single'
                      ? 'bg-teal-600/15 text-teal-800 dark:text-teal-300'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100',
                  )}
                >
                  <Square className="h-3 w-3" aria-hidden="true" />
                  <span>Single</span>
                </button>
              </div>
            </div>
          </div>

          {/* Dark Optical Viewer Canvas */}
          <div
            className={cn(
              'grid gap-px bg-slate-200 dark:bg-slate-800',
              layout === 'split' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1',
            )}
          >
            {/* Pane 1: Original Mammogram */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={cn(
                'relative flex flex-col bg-[#050A14] min-h-[380px] sm:min-h-[430px] transition-colors',
                isDragging && 'ring-2 ring-inset ring-teal-400 bg-teal-950/30',
              )}
            >
              <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800/80 text-[11px] text-slate-400">
                <span className="font-medium text-slate-200">Original Image</span>
                <span className="font-mono-tabular">
                  {preview ? 'Local preview only' : 'No scan loaded'}
                </span>
              </div>

              {preview ? (
                <div className="flex flex-1 items-center justify-center overflow-auto p-4">
                  {preview.decodeNote ? (
                    <p className="max-w-xs text-center text-xs leading-relaxed text-slate-300">
                      {preview.decodeNote}
                    </p>
                  ) : (
                    <img
                      src={preview.url}
                      alt={`Local preview of ${preview.name}`}
                      style={{
                        width: zoom === 100 ? 'auto' : `${zoom}%`,
                        maxWidth: zoom === 100 ? '100%' : 'none',
                        maxHeight: zoom === 100 ? '360px' : 'none',
                      }}
                      className="object-contain select-none transition-[width] duration-150"
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        setPreview((prev) =>
                          prev && prev.url === preview.url
                            ? {
                                ...prev,
                                width: img.naturalWidth,
                                height: img.naturalHeight,
                                decodeNote: null,
                              }
                            : prev,
                        );
                      }}
                      onError={() => {
                        setPreview((prev) =>
                          prev && prev.url === preview.url
                            ? {
                                ...prev,
                                width: null,
                                height: null,
                                decodeNote:
                                  'This browser cannot natively decode this TIFF variant. PNG and JPEG preview directly; 16-bit TIFF and DICOM decoding will run in the future Python FastAPI service.',
                              }
                            : prev,
                        );
                      }}
                    />
                  )}
                </div>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center text-center p-8 space-y-3">
                  <Upload className="h-7 w-7 text-slate-500" aria-hidden="true" />
                  <div className="space-y-1 max-w-xs">
                    <p className="text-sm font-medium text-slate-200">
                      Drop mammogram image to preview
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Client-side preview only. Supports PNG, JPG, and TIFF. DICOM (.dcm) validation requires the planned FastAPI backend.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-md border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-teal-500 hover:text-teal-300 transition-colors"
                  >
                    Browse local file
                  </button>
                  {uploadError && (
                    <p role="alert" className="max-w-xs text-xs text-amber-300 leading-relaxed pt-1">
                      {uploadError}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Pane 2: Explanation / Localization Slot (Strictly Empty) */}
            {layout === 'split' && (
              <div className="flex flex-col bg-[#050A14] min-h-[380px] sm:min-h-[430px]">
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-slate-800/80 text-[11px] text-slate-400">
                  <span className="font-medium text-slate-200 truncate">
                    Explanation Overlay · {activeLoc.title}
                  </span>
                  <span className="font-mono-tabular text-slate-500 whitespace-nowrap">
                    Awaiting model
                  </span>
                </div>

                <div className="flex flex-1 flex-col items-center justify-center text-center p-8 space-y-3">
                  <Eye className="h-7 w-7 text-slate-600" aria-hidden="true" />
                  <div className="space-y-1.5 max-w-xs">
                    <p className="text-sm font-medium text-slate-300">
                      No localization overlay available
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {preview
                        ? 'Preview loaded locally — zero bounding boxes, masks, or heatmaps are drawn because no trained PyTorch model is connected.'
                        : 'Once a trained model returns localization coordinates, they will render aligned over the image here.'}
                    </p>
                  </div>
                  <p className="font-mono-tabular text-[11px] text-teal-400/90">
                    Future output: {activeLoc.outputType}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Overlay Mode Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 px-4 py-3 bg-slate-50/70 dark:bg-[#0A1220]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Planned overlay:
              </span>
              {(['boxes', 'masks', 'heatmaps'] as LocalizationFormat[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLocMode(mode)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap',
                    locMode === mode
                      ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-500/15 dark:text-teal-300'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600',
                  )}
                >
                  {LOCALIZATION_MODES[mode].title}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-md">
              {activeLoc.tradeOff}
            </p>
          </div>
        </div>

        {/* Right: Image Metadata & Classification/Uncertainty Inspector */}
        <aside className="xl:col-span-3 space-y-4">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Image Metadata
            </h3>
            <dl className="space-y-2 text-xs">
              <div className="flex items-start justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Filename</dt>
                <dd className="font-mono-tabular text-right text-slate-900 dark:text-slate-100 truncate max-w-[160px]">
                  {preview ? preview.name : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Format</dt>
                <dd className="font-mono-tabular text-slate-900 dark:text-slate-100">
                  {preview ? preview.mimeType.replace('image/', '').toUpperCase() : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Dimensions</dt>
                <dd className="font-mono-tabular text-slate-900 dark:text-slate-100">
                  {preview?.width && preview?.height ? `${preview.width} × ${preview.height} px` : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">File size</dt>
                <dd className="font-mono-tabular text-slate-900 dark:text-slate-100">
                  {preview ? formatFileSize(preview.sizeBytes) : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">DICOM view</dt>
                <dd className="text-slate-500 dark:text-slate-400">Backend planned</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Classification &amp; Localization
            </h3>
            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Predicted class</dt>
                <dd className="font-mono-tabular text-slate-400">—</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Model score</dt>
                <dd className="font-mono-tabular text-slate-400">—</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Candidate regions</dt>
                <dd className="font-mono-tabular text-slate-400">—</dd>
              </div>
            </dl>
            <p className="border-t border-slate-200 dark:border-slate-800 pt-2.5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Dual-task PyTorch weights are not trained yet. No diagnostic score or region box is generated.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C1525] p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Uncertainty &amp; Reliability
            </h3>
            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Calibration status</dt>
                <dd className="text-slate-400">Uncomputed</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Uncertainty interval</dt>
                <dd className="font-mono-tabular text-slate-400">—</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Model checkpoint</dt>
                <dd className="text-slate-400">None</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>

      {/* Shared Neutral Analysis Result Panel */}
      <AnalysisResultPanel
        result={{
          modality: 'mammography',
          modelName: 'Unassigned — PyTorch dual-task model pending',
          endpoint: 'POST /api/analyze-image',
          validationState: preview
            ? preview.decodeNote
              ? 'invalid'
              : 'validated-local'
            : 'idle',
          validationSummary,
          payloadNote: preview
            ? 'Image remains in browser memory only (not uploaded to any server or analyzed).'
            : 'Upload a PNG, JPEG, or TIFF image to verify client-side viewer rendering.',
        }}
      />
    </div>
  );
}
