import Link from "next/link";
import { Building2, Calendar } from "lucide-react";

interface Props {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  onSelect: () => void;
}

export default function TenantCard({ id, name, slug, createdAt, onSelect }: Props) {
  return (
    <div className="bg-white shadow-sm rounded-xl border border-border p-5 transition hover:shadow-md hover:scale-[1.01]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-foreground" />
          <div className="text-lg font-semibold text-foreground">{name}</div>
        </div>
        <button
          type="button"
          onClick={onSelect}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium h-8 px-3 border border-border bg-background hover:bg-accent hover:text-accent-foreground"
        >
          Seç
        </button>
      </div>

      <div className="mt-3 text-sm text-muted-foreground flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          <span>{new Date(createdAt).toLocaleDateString('tr-TR')}</span>
        </div>
        <span>•</span>
        <span>Slug: {slug}</span>
      </div>

      <div className="pt-4">
        <Link
          href={`/dashboard/tenants/${id}`}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium h-8 px-3 border border-border bg-background hover:bg-accent hover:text-accent-foreground"
        >
          Detaylar
        </Link>
      </div>
    </div>
  );
}