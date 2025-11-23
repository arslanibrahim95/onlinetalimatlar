import { InstructionWizard } from "@/components/instructions/InstructionWizard";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/ui/page-header";

export default async function InstructionWizardPage() {
  const tenant = await prisma.tenant.findFirst();
  if (!tenant) {
    throw new Error("Tenant bulunamadı.");
  }

  return (
    <main className="space-y-6">
      <PageHeader
        title="Toplu Talimat Yükleme"
        description="Word, PDF veya Excel dosyalarındaki talimatları birkaç adımda sisteme ekleyin."
      />
      <InstructionWizard tenantId={tenant.id} />
    </main>
  );
}
