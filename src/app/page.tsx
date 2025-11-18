import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="rounded-xl bg-white p-8 shadow">
        <h1 className="mb-4 text-2xl font-semibold">Talimat Platformu</h1>
        <p className="mb-6 text-sm text-slate-600">
          Yönetim paneline gitmek için aşağıdaki butona tıklayın.
        </p>
        <Link
          href="/dashboard"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          Dashboard
        </Link>
      </div>
    </main>
  );
}
