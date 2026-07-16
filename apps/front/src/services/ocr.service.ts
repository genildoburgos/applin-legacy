import { createWorker } from 'tesseract.js';

export interface OcrProgress {
  status: string;
  progress: number;
}

const LANGUAGE_MAP: Record<string, string> = {
  pt: 'por',
  en: 'eng',
  es: 'spa',
};

export const ocrService = {
  /**
   * Pre-processes the image before running OCR.
   * This is an extensibility hook for future image preprocessing (e.g. OpenCV.js).
   * Currently, it returns the input image as-is.
   */
  async preprocessImage(image: File | string): Promise<File | string> {
    // Extensibility hook - future OpenCV.js processing can be integrated here
    return image;
  },

  /**
   * Performs client-side OCR on an image file or URL/Data URI.
   * 
   * @param image File or string URL/Data URI of the image
   * @param targetLanguage The target language ('pt', 'en', 'es') to map to Tesseract languages
   * @param onProgress Optional callback for real-time progress updates
   */
  async extractText(
    image: File | string,
    targetLanguage: 'pt' | 'en' | 'es' = 'pt',
    onProgress?: (progress: OcrProgress) => void
  ): Promise<string> {
    const preprocessed = await this.preprocessImage(image);
    const tesseractLang = LANGUAGE_MAP[targetLanguage] || 'por';

    // Initialize worker with target language, OCR engine mode, and logger options
    const worker = await createWorker(tesseractLang, 1, {
      logger: (message) => {
        if (onProgress && message && typeof message === 'object') {
          onProgress({
            status: message.status || 'processing',
            progress: typeof message.progress === 'number' ? message.progress : 0,
          });
        }
      },
    });

    try {
      const { data } = await worker.recognize(preprocessed);
      return data.text || '';
    } finally {
      await worker.terminate();
    }
  },
};
