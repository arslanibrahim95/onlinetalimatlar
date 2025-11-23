declare module "pdf-parse" {
  interface PdfMetadata {
    width?: number;
    height?: number;
  }

  interface PdfInfo {
    Title?: string;
    Author?: string;
    Creator?: string;
    Producer?: string;
    CreationDate?: string;
    ModDate?: string;
  }

  interface PdfParseResult {
    text: string;
    numpages?: number;
    numrender?: number;
    info?: PdfInfo;
    metadata?: PdfMetadata;
    version?: string;
  }

  function pdfParse(data: Buffer | Uint8Array, options?: Record<string, unknown>): Promise<PdfParseResult>;

  export default pdfParse;
}
