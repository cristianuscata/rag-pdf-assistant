export interface PDFExtractionResult {
  text: string;
  pageCount: number;
}

export interface IPDFProcessor {
  extractText(buffer: Buffer): Promise<PDFExtractionResult>;
  splitIntoChunks(text: string): Promise<string[]>;
}
