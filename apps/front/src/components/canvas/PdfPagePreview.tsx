'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface PdfPageViewport {
  width: number;
  height: number;
}

interface PdfPage {
  getViewport: (options: { scale: number }) => PdfPageViewport;
  render: (options: {
    canvasContext: CanvasRenderingContext2D;
    viewport: PdfPageViewport;
  }) => {
    promise: Promise<void>;
  };
}

interface PdfDocument {
  getPage: (pageNumber: number) => Promise<PdfPage>;
}

interface PdfJsLib {
  GlobalWorkerOptions: {
    workerSrc: string;
  };
  getDocument: (src: string | { data: Uint8Array }) => {
    promise: Promise<PdfDocument>;
  };
}

interface PdfPagePreviewProps {
  file: File;
  onError: () => void;
}

export default function PdfPagePreview({ file, onError }: PdfPagePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);

  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  useEffect(() => {
    let active = true;

    const renderPdf = async () => {
      try {
        setLoading(true);

        const win = window as unknown as { pdfjsLib?: PdfJsLib };

        // Load PDF.js dynamically if not already present on window
        if (!win.pdfjsLib) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load PDF.js script from CDN.'));
            document.body.appendChild(script);
          });
        }

        if (!active) return;

        const pdfjsLib = win.pdfjsLib;
        if (!pdfjsLib) {
          throw new Error('PDF.js library not loaded.');
        }

        // Configure the worker matching the loaded version
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

        // Read file using ArrayBuffer to bypass same-origin/CORS worker fetch restrictions
        const arrayBuffer = await file.arrayBuffer();
        if (!active) return;
        const uint8Array = new Uint8Array(arrayBuffer);

        const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
        const pdf = await loadingTask.promise;

        if (!active) return;

        // Get the first page
        const page = await pdf.getPage(1);

        if (!active) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) {
          throw new Error('Failed to get 2D context from canvas.');
        }

        // Get parent container width to render edge-to-edge
        const containerWidth = canvas.parentElement?.clientWidth || 360;

        // Calculate scale to match container width
        const originalViewport = page.getViewport({ scale: 1 });
        const baseScale = containerWidth / originalViewport.width;

        // Support high-DPI screens for crisp text (minimum 1.5x pixel ratio)
        const pixelRatio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        const scale = baseScale * Math.max(pixelRatio, 1.5);
        const viewport = page.getViewport({ scale });

        // Set high-DPI canvas dimensions
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        // Force visual canvas size to match the container width
        canvas.style.width = '100%';
        canvas.style.height = 'auto';

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };

        // Render the page into the canvas
        await page.render(renderContext).promise;

        if (active) {
          setLoading(false);
        }
      } catch (err) {
        console.error('Error rendering PDF:', err);
        if (active) {
          onErrorRef.current();
        }
      }
    };

    renderPdf();

    return () => {
      active = false;
    };
  }, [file]);

  return (
    <div className="relative flex items-start justify-center w-full overflow-hidden select-none p-5 transition-all duration-300">
      {/* A4 paper frame */}
      <div className="relative w-full max-w-[280px] aspect-[1/1.414] rounded-sm bg-white dark:bg-zinc-50 shadow-md border border-border/50 overflow-hidden">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/90 dark:bg-zinc-50/90 z-10">
            <Loader2 className="h-6 w-6 animate-spin text-brand" />
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="w-full block select-none"
        />
      </div>
    </div>
  );
}
