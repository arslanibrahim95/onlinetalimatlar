import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'Dosya gerekli' },
        { status: 400 }
      );
    }

    // Use pdf-parse library for robust PDF text extraction
    const arrayBuffer = await file.arrayBuffer();
    const text = await extractTextFromPDF(arrayBuffer);

    return NextResponse.json({ text });
  } catch (error) {
    console.error('PDF extraction error:', error);
    const errorMessage = error instanceof Error ? error.message : 'PDF dosyası işlenirken bir hata oluştu';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

/**
 * Robust PDF text extraction using pdf-parse library
 * Provides better text extraction from complex PDFs
 */
async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    // Load pdf-parse dynamically to avoid server-side issues
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdfParse = require('pdf-parse');
    
    // Parse PDF with advanced options
    const result = await pdfParse(Buffer.from(arrayBuffer), {
      max: 0, // Process all pages
      version: 'default'
    });
    
    if (!result.text || result.text.trim().length === 0) {
      throw new Error('PDF dosyası boş veya okunabilir içerik içermiyor');
    }
    
    // Clean and format the extracted text
    const cleanedText = result.text
      .replace(/\r\n/g, '\n') // Normalize line endings
      .replace(/\r/g, '\n')
      .replace(/\n{3,}/g, '\n\n') // Reduce excessive line breaks
      .replace(/[ \t]+/g, ' ') // Normalize whitespace
      .trim();
    
    // Validate extracted content
    if (cleanedText.length < 10) {
      throw new Error('PDF dosyasından yeterli metin çıkarılamadı');
    }
    
    return cleanedText;
    
  } catch (error) {
    console.error('PDF parse error:', error);
    
    // Provide specific error messages for common issues
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    if (errorMessage.includes('Invalid PDF')) {
      throw new Error('Geçersiz PDF formatı. Dosya bozuk olabilir.');
    } else if (errorMessage.includes('password')) {
      throw new Error('Şifre korumalı PDF dosyası. Şifresiz bir dosya kullanın.');
    } else if (errorMessage.includes('empty')) {
      throw new Error('PDF dosyası boş veya okunabilir içerik içermiyor.');
    }
    
    throw new Error(`PDF dosyası işlenirken hata oluştu: ${errorMessage}`);
  }
}