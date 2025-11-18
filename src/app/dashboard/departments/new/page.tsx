import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

async function createDepartment(formData: FormData) {
  "use server";

  const name = String(formData.get("name") || "").trim();
  if (!name) {
    throw new Error("Departman adı zorunludur.");
  }

  const tenant = await prisma.tenant.findFirst();
  if (!tenant) {
    throw new Error("Tenant bulunamadı.");
  }

  await prisma.department.create({
    data: {
      name,
      tenantId: tenant.id,
    },
  });

  redirect("/dashboard/departments");
}

export default function NewDepartmentPage() {
  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b bg-white px-6 py-4">
        <h1 className="text-xl font-semibold">Yeni Departman</h1>
        <p className="text-sm text-slate-600">Firmanız için yeni bir departman ekleyin.</p>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-6">
        <form action={createDepartment} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Departman Adı</label>
            <input
              name="name"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
              placeholder="Örn: Üretim, Bakım, Depo"
            />
          </div>

          <button type="submit" className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white">
            Kaydet
          </button>
        </form>
      </section>
    </main>
  );
}