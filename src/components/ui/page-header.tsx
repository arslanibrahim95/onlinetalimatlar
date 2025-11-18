import Link from "next/link";

interface Props {
  title: string;
  subtitle?: string;
  ctaHref?: string;
  ctaText?: string;
}

export default function PageHeader({ title, subtitle, ctaHref, ctaText }: Props) {
  return (
    <div className="flex justify-between items-center mb-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
      </div>
      {ctaHref && ctaText && (
        <Link
          href={ctaHref}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          {ctaText}
        </Link>
      )}
    </div>
  );
}