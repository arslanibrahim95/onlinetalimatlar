import { InstructionEditor } from "@/components/instructions/InstructionEditor";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/ui/page-header";
import { notFound } from "next/navigation";

interface PageProps {
  params: { id: string };
}

export default async function InstructionEditPage({ params }: PageProps) {
  const instruction = await prisma.instruction.findUnique({
    where: { id: params.id },
    include: {
      sections: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!instruction) {
    notFound();
  }

  const tenant = await prisma.tenant.findUnique({
    where: { id: instruction.tenantId },
  });

  if (!tenant) {
    throw new Error("Tenant bulunamadı.");
  }

  const departments = await prisma.department.findMany({
    where: { tenantId: tenant.id },
    orderBy: { name: "asc" },
  });

  return (
    <main className="space-y-6">
      <PageHeader
        title="Talimat Düzenleyici"
        description="Çift panel düzenleyicide talimat içeriklerini düzenleyin ve canlı önizlemeyi izleyin."
      />
      <InstructionEditor
        mode="edit"
        tenantId={tenant.id}
        availableDepartments={departments.map((department) => ({
          id: department.id,
          name: department.name,
        }))}
        instruction={{
          id: instruction.id,
          code: instruction.code,
          title: instruction.title,
          rawContent: instruction.rawContent ?? "",
          sections: instruction.sections,
          departments: Array.isArray(instruction.departments)
            ? (instruction.departments as any)
            : [],
          version: instruction.version ?? "1.0",
          sourceFile: instruction.sourceFile,
        }}
      />
    </main>
  );
}
