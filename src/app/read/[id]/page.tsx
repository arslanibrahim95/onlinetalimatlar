import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Instruction, InstructionSection as TInstructionSection, InstructionQuestion as TInstructionQuestion, InstructionOption as TInstructionOption } from '@prisma/client';

import Reader from './reader';

interface PageProps {
  params: { id: string };
}

async function getInstruction(id: string): Promise<(Instruction & { sections: TInstructionSection[], questions: (TInstructionQuestion & { options: TInstructionOption[] })[] }) | null> {
  const instruction = await prisma.instruction.findUnique({
    where: { id },
    include: {
      sections: {
        orderBy: {
          order: 'asc',
        },
      },
      questions: {
        orderBy: { order: 'asc' },
        include: { options: true },
      },
    },
  });
  return instruction;
}

export default async function ReadInstructionPage({ params }: PageProps) {
  const instruction = await getInstruction(params.id);

  if (!instruction) {
    notFound();
  }

  return <Reader instruction={instruction} />;
}
