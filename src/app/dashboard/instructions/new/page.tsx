import { InstructionEditor } from "@/components/instructions/InstructionEditor";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/ui/page-header";

export default async function NewInstructionPage() {
  const tenant = await prisma.tenant.findFirst();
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
        title="Yeni Talimat Oluştur"
        description="Ham metni düzenleyin, önizleyin ve talimatı yayınlayın."
      />
      <InstructionEditor
        mode="create"
        tenantId={tenant.id}
        availableDepartments={departments.map((department) => ({
          id: department.id,
          name: department.name,
        }))}
      />
    </main>
  );
}
