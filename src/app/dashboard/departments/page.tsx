import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/ui/page-header";

export default async function DepartmentListPage() {
  const tenant = await prisma.tenant.findFirst();
  const departments = tenant
    ? await prisma.department.findMany({
        where: { tenantId: tenant.id },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-4xl px-6 py-6">
        <PageHeader
          title="Departmanlar"
          subtitle="Firmanıza ait departmanları görüntülüyorsunuz."
          ctaHref="/dashboard/departments/new"
          ctaText="Yeni Departman"
        />
      </div>

      <section className="mx-auto max-w-4xl px-6 py-6">
        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs font-medium uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Departman Adı</th>
                <th className="px-4 py-3">Oluşturma Tarihi</th>
              </tr>
            </thead>
            <tbody>
              {departments.length === 0 ? (
                <tr>
                  <td colSpan={2} className="px-4 py-6 text-center text-slate-500">
                    Henüz departman eklenmemiş.
                  </td>
                </tr>
              ) : (
                departments.map((dep) => (
                  <tr key={dep.id} className="border-t hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-800">{dep.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {dep.createdAt.toLocaleDateString("tr-TR")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}