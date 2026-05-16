import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { IPDFProcessor, PDFExtractionResult } from '../../domain/services/IPDFProcessor';

// Import the inner lib path to avoid pdf-parse's index.js debug-mode side effect
// that tries to read a non-existent test PDF when module.parent is undefined.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse: (data: Buffer) => Promise<{ text: string; numpages: number }> =
  require('pdf-parse/lib/pdf-parse.js');

export interface PDFProcessorConfig {
  chunkSize: number;
  chunkOverlap: number;
}

export class PDFProcessor implements IPDFProcessor {
  private readonly splitter: RecursiveCharacterTextSplitter;

  constructor(config: PDFProcessorConfig) {
    this.splitter = new RecursiveCharacterTextSplitter({
      chunkSize: config.chunkSize,
      chunkOverlap: config.chunkOverlap,
    });
  }

  async extractText(buffer: Buffer): Promise<PDFExtractionResult> {
    const result = await pdfParse(buffer);
    return {
      text: result.text ?? '',
      pageCount: result.numpages ?? 0,
    };
  }

  async splitIntoChunks(text: string): Promise<string[]> {
    const docs = await this.splitter.createDocuments([text]);
    return docs.map((d) => d.pageContent).filter((t) => t.trim().length > 0);
  }
}
