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
} from "@/components/ui/table"; // Assuming these shadcn components exist or need to be created.

interface Instruction {
  id: string;
  code: string;
  title: string;
  createdAt: string;
  departments: Array<{
    department: {
      name: string;
    };
  }>;
}

interface InstructionsTableProps {
  instructions: Instruction[];
}

export default function InstructionsTable({ instructions }: InstructionsTableProps) {
  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200/50">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Talimat Kodu</TableHead>
              <TableHead>Başlık</TableHead>
              <TableHead>Departman</TableHead>
              <TableHead>Tarih</TableHead>
              <TableHead className="text-center">QR Kod</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {instructions.map((ins) => (
              <TableRow key={ins.id} className="group hover:bg-slate-50/50 transition-colors">
                <TableCell>
                  <span className="font-mono text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">
                    {ins.code}
                  </span>
                </TableCell>
                <TableCell>
                  <Link 
                    href={`/dashboard/instructions/${ins.id}`}
                    className="font-medium text-slate-900 group-hover:text-slate-700 transition-colors"
                  >
                    {ins.title}
                  </Link>
                </TableCell>
                <TableCell className="text-sm text-slate-600">
                  {ins.departments.length === 0
                    ? "Genel"
                    : ins.departments
                        .map((d) => d.department?.name)
                        .filter(Boolean)
                        .join(", ")}
                </TableCell>
                <TableCell className="text-sm text-slate-500">
                  {new Date(ins.createdAt).toLocaleDateString("tr-TR")}
                </TableCell>
                <TableCell className="text-center">
                  <QRCodeDialog instructionId={ins.id} instructionCode={ins.code} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
