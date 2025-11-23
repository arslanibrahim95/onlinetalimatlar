import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HROnboardingCenter() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">İK Onboarding Merkezi</CardTitle>
          <CardDescription className="text-muted-foreground">Yeni çalışanlar için onboarding süreçleri.</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Yeni İşe Başlayanlar</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Yeni işe başlayanların listesi veya özeti.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Eksik Talimatlar</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Eksik talimatları olan çalışanların listesi.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
