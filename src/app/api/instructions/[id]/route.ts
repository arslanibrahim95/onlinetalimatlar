import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Talimat ID gereklidir' },
        { status: 400 }
      );
    }

    const instruction = await prisma.instruction.findUnique({
      where: { id },
      include: {
        departments: {
          include: {
            department: true,
          },
        },
        instructionFiles: {
          include: {
            fileAsset: true,
          },
        },
      },
    });

    if (!instruction) {
      return NextResponse.json(
        { error: 'Talimat bulunamadı' },
        { status: 404 }
      );
    }

    return NextResponse.json(instruction);

  } catch (error) {
    console.error('Instruction fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { htmlBody, contentHtml } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Talimat ID gereklidir' },
        { status: 400 }
      );
    }

    const updatedInstruction = await prisma.instruction.update({
      where: { id },
      data: {
        htmlBody: htmlBody || '',
        contentHtml: contentHtml || null,
      },
      include: {
        departments: {
          include: {
            department: true,
          },
        },
        instructionFiles: {
          include: {
            fileAsset: true,
          },
        },
      },
    });

    return NextResponse.json(updatedInstruction);

  } catch (error) {
    console.error('Instruction update error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}