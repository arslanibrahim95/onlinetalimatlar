export default function ManagerKPIs() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Yönetici Dashboard</h2>
      <p className="text-muted-foreground">Talimat ve okuma KPI'ları.</p>
      {/* Placeholder for manager KPIs */}
      <div className="rounded-lg border bg-card p-4">
        <p className="text-sm text-muted-foreground">Okuma Oranları</p>
      </div>
      <div className="rounded-lg border bg-card p-4">
        <p className="text-sm text-muted-foreground">En Çok Okunan Talimatlar</p>
      </div>
    </div>
  );
}
