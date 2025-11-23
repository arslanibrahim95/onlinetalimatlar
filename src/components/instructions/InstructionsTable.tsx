"use client";

import Link from "next/link";
import QRCodeDialog from "@/components/QRCodeDialog";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileText, Calendar, Users, QrCode, Clock } from "lucide-react";

interface Instruction {
  id: string;
  code: string;
  title: string;
  createdAt: string;
  departments: string[];
}

interface InstructionsTableProps {
  instructions: Instruction[];
}

export default function InstructionsTable({ instructions }: InstructionsTableProps) {
  return (
    <Card className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white hover:from-slate-100 hover:to-slate-50 transition-all duration-200">
              <TableHead className="w-[120px] text-slate-700 font-semibold py-4">Talimat Kodu</TableHead>
              <TableHead className="text-slate-700 font-semibold py-4">Başlık</TableHead>
              <TableHead className="w-[150px] text-slate-700 font-semibold py-4">Departman</TableHead>
              <TableHead className="w-[120px] text-slate-700 font-semibold py-4">Tarih</TableHead>
              <TableHead className="w-[100px] text-center text-slate-700 font-semibold py-4">QR Kod</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {instructions.map((ins) => (
              <TableRow key={ins.id} className="group hover:bg-gradient-to-r hover:from-slate-50 hover:to-white transition-all duration-200 border-b border-slate-100 last:border-b-0">
                <TableCell className="py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-indigo-100 to-indigo-200 rounded-xl border border-indigo-200 shadow-sm group-hover:scale-110 transition-transform duration-300">
                      <FileText className="h-4 w-4 text-indigo-600" />
                    </div>
                    <span className="font-mono text-xs bg-gradient-to-r from-indigo-50 to-white text-indigo-700 px-3 py-1.5 rounded-full border border-indigo-200 font-bold shadow-sm">
                      {ins.code}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="py-4">
                  <Link 
                    href={`/dashboard/instructions/${ins.id}`}
                    className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-all duration-200 line-clamp-2 leading-relaxed"
                  >
                    {ins.title}
                  </Link>
                </TableCell>
                <TableCell className="py-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-slate-500 group-hover:text-indigo-500 transition-colors duration-200" />
                    <span className="text-sm text-slate-600 font-medium">
                      {ins.departments.length === 0
                        ? "Genel"
                        : ins.departments.join(", ")}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="py-4">
                  <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-full border border-slate-200 group-hover:bg-indigo-50 group-hover:border-indigo-200 transition-all duration-200">
                    <Calendar className="h-3 w-3" />
                    {new Date(ins.createdAt).toLocaleDateString("tr-TR")}
                  </div>
                </TableCell>
                <TableCell className="py-4 text-center">
                  <div className="flex justify-center group-hover:scale-110 transition-transform duration-200">
                    <QRCodeDialog instructionId={ins.id} instructionCode={ins.code} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
