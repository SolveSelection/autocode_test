export interface PdfOptions {
  pageSize: "Letter" | "A3" | "A4" | "A5" | "Legal";
  orientation: "portrait" | "landscape";
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  printBackground: boolean;
}

export interface UploadedFile {
  id: string;
  name: string;
  content: string;
  size: number;
  selected: boolean;
}

export interface ConversionResult {
  success: boolean;
  fileName: string;
  pdfData?: Uint8Array;
  error?: string;
}

export const DEFAULT_PDF_OPTIONS: PdfOptions = {
  pageSize: "A4",
  orientation: "portrait",
  margins: { top: 1, right: 1, bottom: 1, left: 1 },
  printBackground: true,
};

export const MAX_FILES = 10;
export const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB
