'use client';

import { QrReader } from 'react-qr-reader';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function QrReaderPage() {
  const [data, setData] = useState('No result');
  const router = useRouter();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">QR Kod Okuyucu</h2>
      <p className="text-muted-foreground">Talimat QR kodunu okutun.</p>
      <div className="rounded-lg border bg-card p-4">
        <QrReader
          onResult={(result: any, error: any) => {
            if (!!result) {
              setData(result?.text);
              const url = new URL(result?.text);
              router.push(url.pathname);
            }

            if (!!error) {
              console.info(error);
            }
          }}
          constraints={{ facingMode: 'environment' }}
          className="w-full"
        />
        <p className="mt-4 text-sm text-center">{data}</p>
      </div>
    </div>
  );
}
