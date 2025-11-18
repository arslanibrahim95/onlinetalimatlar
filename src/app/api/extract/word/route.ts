import { NextRequest, NextResponse } from 'next/server';
import mammoth from 'mammoth';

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

    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    
    return NextResponse.json({ text: result.value });
  } catch (error) {
    console.error('Word extraction error:', error);
    return NextResponse.json(
      { error: 'Word dosyası işlenirken bir hata oluştu' },
      { status: 500 }
    );
  }
}