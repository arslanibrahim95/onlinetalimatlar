import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

async function createInstruction(formData: FormData) {
  "use server";

  const code = String(formData.get("code") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const htmlBody = String(formData.get("htmlBody") || "").trim();

  const rawDepartmentIds = formData.getAll("departmentIds") ?? [];
  const departmentIds = rawDepartmentIds
    .map((id) => String(id).trim())
    .filter(Boolean);

  if (!code || !title || !htmlBody) {
    throw new Error("Zorunlu alanlar eksik.");
  }

  const tenant = await prisma.tenant.findFirst();
  if (!tenant) {
    throw new Error("Tenant bulunamadı.");
  }

  await prisma.instruction.create({
    data: {
      code,
      title,
      htmlBody,
      tenantId: tenant.id,
      // Departmanlar opsiyonel, varsa join tablosu üzerinden bağla
      departments: departmentIds.length
        ? {
            create: departmentIds.map((depId) => ({
              department: { connect: { id: depId } },
            })),
          }
        : undefined,
    },
  });

  redirect("/dashboard/instructions");
}

export default async function NewInstructionPage() {
  const tenant = await prisma.tenant.findFirst();
  if (!tenant) throw new Error("Tenant bulunamadı.");

  const departments = await prisma.department.findMany({
    where: { tenantId: tenant.id },
    orderBy: { name: "asc" },
  });

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b bg-white px-6 py-4">
        <h1 className="text-xl font-semibold">Yeni Talimat</h1>
        <p className="text-sm text-slate-600">
          Sisteme yeni bir iş güvenliği talimatı ekleyin.
        </p>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-6">
        <form action={createInstruction} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Talimat Kodu
            </label>
            <input
              name="code"
              required
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
              placeholder="Örn: ISG-TLM-001"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Başlık
            </label>
            <input
              name="title"
              required
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
              placeholder="Örn: Forklift Kullanım Talimatı"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              İçerik
            </label>
            <textarea
              name="htmlBody"
              required
              rows={8}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500"
              placeholder="Talimat metnini buraya yazın (şimdilik düz metin)."
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">
              Hedef Departmanlar
            </p>
            <div className="grid gap-2 md:grid-cols-2">
              {departments.map((dep) => (
                <label
                  key={dep.id}
                  className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-700"
                >
                  <input
                    type="checkbox"
                    name="departmentIds"
                    value={dep.id}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
                  />
                  {dep.name}
                </label>
              ))}
              {departments.length === 0 && (
                <p className="text-xs text-slate-500">
                  Henüz departman tanımlı değil. Önce &quot;Departmanlar&quot; sayfasından departman ekleyin.
                </p>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Departman seçimi zorunlu değil; talimatı genel talimat olarak da bırakabilirsiniz.
            </p>
          </div>

          <button
            type="submit"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Kaydet
          </button>
        </form>
      </section>
    </main>
  );
}