"use client";

import QRCodeDialog from "@/components/QRCodeDialog";

interface Props {
  title: string;
  code: string;
  departments: string[];
  updatedAt: string;
  instructionId: string;
  segments?: number;
  visited?: number;
  current?: number;
}

export default function InstructionBanner({ title, code, departments, updatedAt, instructionId, segments = 0, visited = 0, current = 0 }: Props) {
  const progressPercentage = segments > 0 ? Math.round((visited / segments) * 100) : 0;
  
  return (
    <div className="bg-card border rounded-xl p-4 md:p-6 space-y-4 shadow-sm">
      {segments > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Okuma İlerlemesi</span>
            <span className="font-medium text-foreground">{visited}/{segments} bölüm</span>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: segments }).map((_, i) => (
              <div 
                key={i} 
                className={`h-2 rounded-full transition-all duration-300 ${
                  i < visited 
                    ? 'bg-primary' 
                    : i === current 
                      ? 'bg-primary/40' 
                      : 'bg-muted-foreground/20'
                }`} 
                style={{ width: `${100 / segments}%` }} 
              />
            ))}
          </div>
          <div className="h-1 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300 ease-out" 
              style={{ width: `${progressPercentage}%` }} 
            />
          </div>
        </div>
      )}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="text-sm text-muted-foreground">Talimat</div>
          <div className="text-2xl md:text-3xl font-bold text-foreground">{title}</div>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="px-3 py-1 bg-primary/10 text-primary rounded-full font-medium">
              {code}
            </span>
            <span className="px-3 py-1 bg-muted text-muted-foreground rounded-full">
              {departments.length ? departments.join(", ") : "Genel"}
            </span>
            <span className="px-3 py-1 bg-muted text-muted-foreground rounded-full">
              Son Güncelleme: {new Date(updatedAt).toLocaleDateString('tr-TR')}
            </span>
          </div>
        </div>
        <div className="hidden md:block">
          <QRCodeDialog instructionId={instructionId} instructionCode={code} />
        </div>
      </div>
    </div>
  );
}