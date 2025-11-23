import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function ISGExpertWidgets() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">İSG Uzmanı Dashboard</CardTitle>
          <CardDescription className="text-muted-foreground">İş Güvenliği Uzmanı için özel widget'lar.</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Riskli Talimatlar</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Riskli Talimatların listesi veya özeti.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Okuma İlerleme Durumu</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Okuma ilerleme durumu grafiği veya özeti.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
