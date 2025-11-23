import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  subtitle?: string;
  ctaHref?: string;
  ctaText?: string;
}

export default function PageHeader({ title, subtitle, ctaHref, ctaText }: Props) {
  return (
    <div className="flex justify-between items-start">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      {ctaHref && ctaText && (
        <Link
          href={ctaHref}
          className={cn(buttonVariants({ variant: "default" }))}
        >
          {ctaText}
        </Link>
      )}
    </div>
  );
}