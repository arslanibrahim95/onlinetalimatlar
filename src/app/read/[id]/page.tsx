import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, User, Building2, FileText, Eye, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import ReadConfirmationForm from '@/components/ReadConfirmationForm';
import OTPVerification from '@/components/OTPVerification';

interface PageProps {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function PublicInstructionPage({ params, searchParams }: PageProps) {
  const showOTP = searchParams.step === 'otp';
  const readLogId = searchParams.readLogId as string | undefined;
  const showSuccess = searchParams.success === 'true';
  const instruction = await prisma.instruction.findUnique({
    where: { id: params.id },
    include: {
      tenant: true,
      departments: {
        include: {
          department: true
        }
      }
    }
  });

  if (!instruction) {
    notFound();
  }

  const assignedDepartments = instruction.departments.map(d => d.department);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Success Message */}
        {showSuccess && (
          <Alert className="mb-6 bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Talimat okumanız başarıyla onaylandı! Teşekkür ederiz.
            </AlertDescription>
          </Alert>
        )}
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{instruction.tenant.name}</h1>
              <p className="text-gray-600">İş Sağlığı ve Güvenliği Talimatları</p>
            </div>
            <Badge variant="outline" className="text-lg px-4 py-2">
              {instruction.code}
            </Badge>
          </div>
          <Separator />
        </div>

        {/* Instruction Content */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">{instruction.title}</CardTitle>
            <CardDescription>
              Bu talimat {new Date(instruction.createdAt).toLocaleDateString('tr-TR')} tarihinde yayımlanmıştır.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose max-w-none">
              <div 
                className="text-gray-700 leading-relaxed whitespace-pre-wrap"
                dangerouslySetInnerHTML={{ __html: instruction.htmlBody }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Metadata */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Tarih Bilgileri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Oluşturulma:</span>
                <span className="font-medium">
                  {new Date(instruction.createdAt).toLocaleDateString('tr-TR')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Son Güncelleme:</span>
                <span className="font-medium">
                  {new Date(instruction.updatedAt).toLocaleDateString('tr-TR')}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Departmanlar
              </CardTitle>
            </CardHeader>
            <CardContent>
              {assignedDepartments.length > 0 ? (
                <div className="space-y-2">
                  {assignedDepartments.map((dept) => (
                    <Badge key={dept.id} variant="secondary" className="mr-2">
                      {dept.name}
                    </Badge>
                  ))}
                </div>
              ) : (
                <Badge variant="outline">Genel Talimat</Badge>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Read Confirmation Section */}
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-600" />
              Talimatı Okudum
            </CardTitle>
          </CardHeader>
          <CardContent>
            {showOTP && readLogId ? (
              <div className="space-y-4">
                <Alert className="bg-blue-50 border-blue-200">
                  <AlertDescription className="text-blue-800">
                    Telefonunuza gönderilen 6 haneli doğrulama kodunu aşağıya giriniz.
                  </AlertDescription>
                </Alert>
                <OTPVerification
                  readLogId={readLogId}
                  instructionId={instruction.id}
                  onSuccess={() => {
                    // Başarılı doğrulamadan sonra talimat sayfasına yönlendir
                    window.location.href = `/read/${instruction.id}?success=true`;
                  }}
                />
              </div>
            ) : (
              <>
                <p className="text-gray-600 mb-4">
                  Bu talimatı okuduğunuzu ve içeriğini anladığınızı onaylamak için lütfen aşağıdaki formu doldurun.
                  Onay işlemi için telefon numaranız SMS ile doğrulanacaktır.
                </p>
                <ReadConfirmationForm
                  instructionId={instruction.id}
                  onSuccess={(readLogId) => {
                    // Form gönderiminden sonra OTP doğrulama adımına geç
                    window.location.href = `/read/${instruction.id}?step=otp&readLogId=${readLogId}`;
                  }}
                />
              </>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-gray-500 text-sm mt-8">
          <p>© {new Date().getFullYear()} {instruction.tenant.name} - İş Sağlığı ve Güvenliği</p>
        </div>
      </div>
    </div>
  );
}