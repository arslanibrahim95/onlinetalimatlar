import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background text-center">
      <div className="rounded-lg border bg-card p-8 shadow-sm">
        <h1 className="text-4xl font-bold text-destructive">403</h1>
        <p className="mt-4 text-lg text-muted-foreground">Erişim Reddedildi</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Bu sayfaya erişim yetkiniz bulunmamaktadır.
        </p>
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: 'default' }),
            'mt-6'
          )}
        >
          Anasayfa'ya Dön
        </Link>
      </div>
    </div>
  );
}
