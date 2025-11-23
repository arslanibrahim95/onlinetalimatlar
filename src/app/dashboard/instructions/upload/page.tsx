import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Upload, FileText, LayoutTemplate, SquareGanttChart } from "lucide-react";
import PageHeader from "@/components/ui/page-header";

export default function InstructionUploadCenterPage() {
  return (
    <main className="min-h-screen">
      <div className="max-w-screen-xl mx-auto px-6 py-6">
        <PageHeader
          title="Talimat Yükleme Merkezi"
          subtitle="Yeni talimat oluşturun veya mevcut talimatları toplu olarak yükleyin."
        />
      </div>

      <div className="max-w-screen-xl mx-auto px-6 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/dashboard/instructions/new" className="group">
            <Card className="flex h-full flex-col items-center justify-center p-6 text-center border-2 border-dashed border-primary/20 hover:border-primary transition-all duration-300 rounded-xl hover:shadow-lg">
              <Plus className="h-12 w-12 text-primary mb-4 group-hover:scale-110 transition-transform duration-300" />
              <CardTitle className="text-xl font-bold text-primary mb-2">Yeni Talimat Oluştur</CardTitle>
              <CardDescription className="text-muted-foreground">
                Sıfırdan tek bir talimat oluşturun ve düzenleyin.
              </CardDescription>
            </Card>
          </Link>

          <Link href="/dashboard/instructions/wizard" className="group">
            <Card className="flex h-full flex-col items-center justify-center p-6 text-center border-2 border-dashed border-secondary/20 hover:border-secondary transition-all duration-300 rounded-xl hover:shadow-lg">
              <Upload className="h-12 w-12 text-secondary mb-4 group-hover:scale-110 transition-transform duration-300" />
              <CardTitle className="text-xl font-bold text-secondary mb-2">Word/PDF Toplu Yükleme</CardTitle>
              <CardDescription className="text-muted-foreground">
                Word veya PDF dosyalarından birden fazla talimatı otomatik ayıklayın ve yükleyin.
              </CardDescription>
            </Card>
          </Link>

          <Link href="/dashboard/instructions/import" className="group">
            <Card className="flex h-full flex-col items-center justify-center p-6 text-center border-2 border-dashed border-success/20 hover:border-success transition-all duration-300 rounded-xl hover:shadow-lg">
              <SquareGanttChart className="h-12 w-12 text-success mb-4 group-hover:scale-110 transition-transform duration-300" />
              <CardTitle className="text-xl font-bold text-success mb-2">Excel ile Meta İçe Aktarma</CardTitle>
              <CardDescription className="text-muted-foreground">
                Talimat meta verilerini (başlık, kod, departman vb.) Excel dosyasından toplu olarak içe aktarın.
              </CardDescription>
            </Card>
          </Link>
        </div>
      </div>
    </main>
  );
}
