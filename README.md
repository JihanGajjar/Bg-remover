# BG & Logo Studio

A clean, responsive, 100% client-side web application for removing image backgrounds, auto-trimming transparent padding around logos, resizing to custom or preset dimensions, and exporting as PNG, JPG, or WEBP.

## Features

- **Four Processing Modes**:
  - **Remove Background**: Strips the background while keeping original dimensions (or trims transparent padding if enabled).
  - **Resize Only**: Keeps the original image/background intact and resizes to target dimensions.
  - **Remove BG + Resize**: Removes the background first, optionally trims transparent padding, and resizes the subject/logo onto the target canvas.
  - **PNG to SVG**: Vectorizes PNGs, logos, or photos into scalable SVG vector graphics with configurable color count, path detail, and optional background removal.
- **Upload & Preview Workspace**:
  - Drag-and-drop and file-picker upload supporting PNG, JPG/JPEG, and WEBP.
  - Side-by-side and toggleable Original vs. Processed preview over a dark or light checkerboard transparency grid.
  - Displays original and output dimensions (`width × height px`).
- **Resize & Logo Controls**:
  - Custom width and height inputs in `px` with a **Lock Aspect Ratio** toggle (enabled by default).
  - Quick presets: Square Logo (`512×512`), HD Logo (`1024×1024`), Social Avatar (`400×400`), Banner (`1200×628`), plus Custom.
  - **Auto-Trim Transparent Padding** toggle and **Fit Mode** (`Contain` vs `Stretch`).
- **Export Options**:
  - Export as **PNG** (transparent), **JPG** (solid background color), **WEBP** (transparent or solid background), or **SVG** (vector).
  - Solid background color picker with quick swatches and quality slider for JPG/WEBP.

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── index.css
    ├── types.ts
    ├── App.tsx
    ├── constants/
    │   └── presets.ts
    ├── utils/
    │   └── imageProcessing.ts
    └── components/
        ├── ModeSelector.tsx
        ├── UploadZone.tsx
        ├── PreviewWorkspace.tsx
        ├── ResizeControls.tsx
        └── ExportControls.tsx
```

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open the local URL shown in your terminal (typically `http://localhost:5173`).

> **Note on Background Removal**: Background removal runs client-side in your browser using `@imgly/background-removal` (ONNX/WASM). On first use, the browser downloads the segmentation model (~40 MB) and caches it locally, so an active internet connection is required for the first run.
