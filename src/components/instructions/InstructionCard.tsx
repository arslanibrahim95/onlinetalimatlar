import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface Props {
  id: string;
  code: string;
  date: string;
  title: string;
  category: string;
  href: string;
}

export default function InstructionCard({
  id,
  code,
  date,
  title,
  category,
  href,
}: Props) {
  return (
    <Link
      href={href}
      className="flex justify-between items-center border rounded-xl p-5 hover:bg-gray-50 transition"
    >
      <div className="space-y-1">
        <span className="text-xs font-semibold text-blue-600">{code}</span>
        <h3 className="text-base font-medium text-gray-900">{title}</h3>

        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-md text-gray-700">
            {category}
          </span>
          <span className="text-xs text-gray-500">{date}</span>
        </div>
      </div>

      <ChevronRight className="text-gray-400" />
    </Link>
  );
}

