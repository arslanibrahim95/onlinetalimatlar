import Link from "next/link";
import { ChevronRight, FileText, Calendar, Tag, Users, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";

interface Props {
  id: string;
  code: string;
  date: string;
  title: string;
  category: string;
  href: string;
}

export default function InstructionCard({
  code,
  date,
  title,
  category,
  href,
}: Props) {
  return (
    <Card className="group cursor-pointer hover:shadow-xl hover:shadow-indigo-100/50 transition-all duration-300 hover:-translate-y-1 bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
      <Link
        href={href}
        className="block p-6 h-full"
      >
        <div className="flex flex-col h-full">
          {/* Header with Code and Date */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-xl border border-indigo-200 shadow-sm group-hover:scale-110 transition-transform duration-300">
                <FileText className="h-5 w-5 text-indigo-600" />
              </div>
              <span className="text-sm font-bold text-indigo-700 bg-gradient-to-r from-indigo-50 to-white px-3 py-1.5 rounded-full border border-indigo-200 shadow-sm">
                {code}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-200">
              <Calendar className="h-3 w-3" />
              {date}
            </div>
          </div>

          {/* Title */}
          <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-3 mb-4 flex-1 leading-relaxed">
            {title}
          </h3>

          {/* Category */}
          {category && category !== "Genel" && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-gradient-to-r from-slate-50 to-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
                <Users className="h-3 w-3" />
                <span className="font-medium">{category}</span>
              </div>
            </div>
          )}

          {/* Footer with Action */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-indigo-600 group-hover:text-indigo-700 transition-colors">
                Görüntüle
              </span>
              <div className="w-1 h-1 bg-indigo-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <div className="p-1.5 bg-gradient-to-r from-slate-50 to-white rounded-full border border-slate-200 group-hover:bg-gradient-to-r group-hover:from-indigo-50 group-hover:to-white group-hover:border-indigo-200 transition-all duration-300 shadow-sm">
              <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all duration-300" />
            </div>
          </div>
        </div>
      </Link>
    </Card>
  );
}

