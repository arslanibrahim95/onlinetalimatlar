import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function EmployeeInstructionList() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Çalışan Dashboard</CardTitle>
          <CardDescription className="text-muted-foreground">Size atanmış talimatlar.</CardDescription>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Talimat Listesi</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Size atanmış talimatların listesi veya özeti.</p>
        </CardContent>
      </Card>
    </div>
  );
}
