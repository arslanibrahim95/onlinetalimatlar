'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useUser } from '@/contexts/user-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useUser();
  const [adminFormData, setAdminFormData] = useState({
    email: '',
    password: ''
  });
  const [workerFormData, setWorkerFormData] = useState({
    identifier: '',
    code: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Check if auth is disabled for development (only in development mode)
  const authDisabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_AUTH_DISABLED === 'true';

  // Redirect to dashboard if auth is disabled in development
  if (authDisabled) {
    router.push('/dashboard');
    return null;
  }

  const handleAdminChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAdminFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setError('');
  };

  const handleWorkerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setWorkerFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setError('');
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await login(adminFormData.email, adminFormData.password);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleWorkerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // TODO: Implement worker login logic
      console.log('Worker login submitted with:', workerFormData);
      // await loginAsWorker(workerFormData.identifier, workerFormData.code);
      router.push('/read');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Giriş Yap</CardTitle>
          <CardDescription className="text-center">
            Talimat Yönetim Sistemi'ne giriş yapın
          </CardDescription>
        </CardHeader>
        <Tabs defaultValue="admin" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="admin">Yönetici</TabsTrigger>
            <TabsTrigger value="worker">Çalışan</TabsTrigger>
          </TabsList>
          <TabsContent value="admin">
            <form onSubmit={handleAdminSubmit}>
              <CardContent className="space-y-4 pt-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">E-posta</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="ornek@firma.com"
                    value={adminFormData.email}
                    onChange={handleAdminChange}
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Şifre</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    value={adminFormData.password}
                    onChange={handleAdminChange}
                    required
                    disabled={isLoading}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-4">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
                </Button>
                <div className="text-center text-sm text-muted-foreground">
                  Hesabınız yok mu?{' '}
                  <Link href="/signup" className={cn(buttonVariants({ variant: 'link' }), "px-0")}>
                    Kayıt Ol
                  </Link>
                </div>
              </CardFooter>
            </form>
          </TabsContent>
          <TabsContent value="worker">
            <form onSubmit={handleWorkerSubmit}>
              <CardContent className="space-y-4 pt-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <div className="space-y-2">
                  <Label htmlFor="identifier">TC Kimlik No / Telefon</Label>
                  <Input
                    id="identifier"
                    name="identifier"
                    type="text"
                    placeholder="TC Kimlik No veya Telefon"
                    value={workerFormData.identifier}
                    onChange={handleWorkerChange}
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">Onay Kodu</Label>
                  <Input
                    id="code"
                    name="code"
                    type="text"
                    placeholder="SMS ile gelen kod"
                    value={workerFormData.code}
                    onChange={handleWorkerChange}
                    required
                    disabled={isLoading}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col space-y-4">
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
                </Button>
              </CardFooter>
            </form>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}