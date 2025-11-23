'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon, Computer } from 'lucide-react';

import { useUser } from '@/contexts/user-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const THEME_OPTIONS = [
  { value: 'light', label: 'Açık', description: 'Aydınlık arayüz', icon: Sun },
  { value: 'dark', label: 'Koyu', description: 'Loş ortamlar için', icon: Moon },
  { value: 'system', label: 'Sistem', description: 'Cihazın temasını kullan', icon: Computer },
] as const;

export default function AppearanceSettingsPage() {
  const { user } = useUser();
  const { setTheme } = useTheme();
  const [selectedTheme, setSelectedTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    (async () => {
      try {
        const response = await fetch(`/api/user/preferences?userId=${user.id}`, {
          signal: controller.signal,
        });
        if (response.ok) {
          const data = await response.json();
          const nextTheme = (data.themePreference as 'light' | 'dark' | 'system') ?? 'system';
          setSelectedTheme(nextTheme);
          setTheme(nextTheme);
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [user?.id, setTheme]);

  const handleThemeChange = async (value: 'light' | 'dark' | 'system') => {
    setSelectedTheme(value);
    setTheme(value);
    if (!user?.id) return;
    setStatus('saving');
    try {
      await fetch('/api/user/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, themePreference: value }),
      });
      setStatus('saved');
      setTimeout(() => setStatus('idle'), 1500);
    } catch {
      setStatus('idle');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Görünüm</CardTitle>
        <CardDescription>Uygulamanın arayüz temasını özelleştirin.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Light / Dark / System modları arasından seçim yapın.</p>
          <Badge variant="outline">
            {loading
              ? 'Tercih yükleniyor...'
              : status === 'saving'
                ? 'Kaydediliyor...'
                : status === 'saved'
                  ? 'Kaydedildi'
                  : 'Kaydedildi'}
          </Badge>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isActive = selectedTheme === option.value;
            return (
              <button
                key={option.value}
                onClick={() => handleThemeChange(option.value)}
                className={cn(
                  'rounded-2xl border p-4 text-left transition hover:border-primary',
                  isActive ? 'border-primary bg-primary/5' : 'border-border bg-card',
                )}
              >
                <Icon className="mb-3 h-5 w-5 text-muted-foreground" />
                <p className="text-base font-semibold">{option.label}</p>
                <p className="text-sm text-muted-foreground">{option.description}</p>
              </button>
            );
          })}
        </div>
        <p className="text-sm text-muted-foreground">
          Cihazınızın varsayılan temasını kullanmak için &quot;Sistem&quot; seçeneğini belirleyin.
          Tema tercihleriniz profilinizle eşitlenir.
        </p>
      </CardContent>
    </Card>
  );
}
