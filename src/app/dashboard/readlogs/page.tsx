import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/ui/page-header";
import { ReadLogsClient } from "@/app/dashboard/readlogs/ReadLogsClient";

export default async function ReadLogsPage() {
  const tenant = await prisma.tenant.findFirst();

  if (!tenant) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Henüz bir firma (tenant) oluşturulmamış.
        </p>
      </div>
    );
  }

  const instructions = await prisma.instruction.findMany({
    where: { tenantId: tenant.id },
    select: { id: true, code: true, title: true },
    orderBy: { title: "asc" },
  });

  const departments = await prisma.department.findMany({
    where: { tenantId: tenant.id },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const users = await prisma.user.findMany({
    where: { tenantId: tenant.id },
    select: { id: true, name: true, email: true, employee: { select: { fullName: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <main className="space-y-6">
      <PageHeader
        title="Okuma Kayıtları"
        description="Talimat okuma ve doğrulama aktivitelerini gerçek zamanlı takip edin."
      />
      <ReadLogsClient
        tenantId={tenant.id}
        instructions={instructions}
        departments={departments}
        users={users}
      />
    </main>
  );
}
