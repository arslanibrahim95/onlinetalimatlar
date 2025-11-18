import Link from "next/link";
import { prisma } from "@/lib/prisma";

async function getReadLogs(tenantId: string) {
  return await prisma.readLog.findMany({
    where: {
      instruction: {
        tenantId: tenantId,
      },
    },
    include: {
      instruction: {
        select: {
          code: true,
          title: true,
        },
      },
    },
    orderBy: {
      readAt: "desc",
    },
    take: 100, // Son 100 kayıt
  });
}

export default async function ReadLogsPage() {
  const tenant = await prisma.tenant.findFirst();
  
  if (!tenant) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-slate-600">
          Henüz bir firma (tenant) oluşturulmamış.
        </p>
      </div>
    );
  }

  const readLogs = await getReadLogs(tenant.id);

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between border-b bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-semibold">Okuma Kayıtları</h1>
          <p className="text-sm text-slate-600">
            Talimat okuma ve onay kayıtlarını görüntülüyorsunuz.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Ana Sayfa
        </Link>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-6">
        <div className="overflow-hidden rounded-lg bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs font-medium uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Talimat Kodu</th>
                <th className="px-4 py-3">Okuyan</th>
                <th className="px-4 py-3">Telefon</th>
                <th className="px-4 py-3">Departman</th>
                <th className="px-4 py-3">Okuma Tarihi</th>
                <th className="px-4 py-3">Doğrulama</th>
                <th className="px-4 py-3">IP Adresi</th>
              </tr>
            </thead>
            <tbody>
              {readLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-slate-500">
                    Henüz okuma kaydı bulunmuyor.
                  </td>
                </tr>
              ) : (
                readLogs.map((log) => (
                  <tr key={log.id} className="border-t hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {log.instruction.code}
                    </td>
                    <td className="px-4 py-3 text-slate-800">{log.readerName}</td>
                    <td className="px-4 py-3 text-slate-600">{log.readerPhone}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {log.readerDepartment || "-"}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {log.readAt.toLocaleDateString("tr-TR")} {" "}
                      {log.readAt.toLocaleTimeString("tr-TR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      {log.otpVerified ? (
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                          Onaylandı
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-800">
                          Bekliyor
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {log.ipAddress || "-"}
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