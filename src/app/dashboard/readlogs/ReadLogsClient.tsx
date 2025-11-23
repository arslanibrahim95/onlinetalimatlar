"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Download } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from '@/components/ui/button';

interface InstructionOption {
  id: string;
  code: string;
  title: string;
}

interface DepartmentOption {
  id: string;
  name: string;
}

interface UserOption {
  id: string;
  name: string | null;
  email: string;
  employee?: { fullName: string | null } | null;
}

interface ReadLog {
  id: string;
  instructionId: string;
  instruction: { id: string; code: string; title: string };
  readerName: string;
  readerPhone: string;
  readerDepartment: string | null;
  user?: { id: string; name: string | null; email: string } | null;
  employee?: { id: string; fullName: string | null; department?: { name: string } | null } | null;
  readAt: string;
  verifiedAt: string | null;
  otpVerified: boolean;
  ipAddress: string | null;
}

interface Filters {
  instructionId: string;
  departmentId: string;
  userId: string;
  status: "all" | "verified" | "pending";
  search: string;
}

interface ReadLogsClientProps {
  tenantId: string;
  instructions: InstructionOption[];
  departments: DepartmentOption[];
  users: UserOption[];
}

const statusOptions = [
  { value: "all", label: "Tümü" },
  { value: "verified", label: "Onaylandı" },
  { value: "pending", label: "Bekliyor" },
];

export function ReadLogsClient({ tenantId, instructions, departments, users }: ReadLogsClientProps) {
  const [filters, setFilters] = useState<Filters>({
    instructionId: "all",
    departmentId: "all",
    userId: "all",
    status: "all",
    search: "",
  });
  const [logs, setLogs] = useState<ReadLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ tenantId });
        if (filters.instructionId !== "all") params.set("instructionId", filters.instructionId);
        if (filters.departmentId !== "all") params.set("departmentId", filters.departmentId);
        if (filters.userId !== "all") params.set("userId", filters.userId);
        if (filters.status !== "all") params.set("status", filters.status);
        if (filters.search.trim()) params.set("search", filters.search.trim());
        const response = await fetch(`/api/readlogs?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Okuma kayıtları alınamadı");
        }
        const data = (await response.json()) as ReadLog[];
        setLogs(data);
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.error(error);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
    return () => controller.abort();
  }, [tenantId, filters]);

  const stats = useMemo(() => {
    const total = logs.length;
    const verified = logs.filter((log) => log.otpVerified).length;
    const pending = total - verified;
    const uniqueReaders = new Set(logs.map((log) => log.readerPhone)).size;
    return { total, verified, pending, uniqueReaders };
  }, [logs]);

  const handleExport = async () => {
    // TODO: Implement XLS export
    toast.info('XLS Dışa Aktarma özelliği henüz geliştirilmedi.');
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard title="Toplam Okuma" value={stats.total} helper="Son yüklemelerde" />
        <StatCard title="Onaylanan" value={stats.verified} helper="OTP doğrulanan kayıtlar" />
        <StatCard title="Bekleyen" value={stats.pending} helper="OTP bekleyen kayıtlar" />
        <StatCard title="Benzersiz Okuyucu" value={stats.uniqueReaders} helper="Çalışan sayısı" />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Filtreler</CardTitle>
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            XLS Aktar
          </Button>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Talimat</p>
            <Select
              value={filters.instructionId}
              onValueChange={(value) => setFilters((prev) => ({ ...prev, instructionId: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Talimat seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                {instructions.map((instruction) => (
                  <SelectItem key={instruction.id} value={instruction.id}>
                    {instruction.code} - {instruction.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Departman</p>
            <Select
              value={filters.departmentId}
              onValueChange={(value) => setFilters((prev) => ({ ...prev, departmentId: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Departman seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                {departments.map((department) => (
                  <SelectItem key={department.id} value={department.id}>
                    {department.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Kullanıcı</p>
            <Select
              value={filters.userId}
              onValueChange={(value) => setFilters((prev) => ({ ...prev, userId: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Kullanıcı seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.employee?.fullName || user.name || user.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Durum</p>
            <Select
              value={filters.status}
              onValueChange={(value: Filters["status"]) =>
                setFilters((prev) => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1 col-span-full">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Arama</p>
            <Input
              placeholder="Ad, telefon ya da departman"
              value={filters.search}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Okuma Listesi</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left">Talimat</th>
                  <th className="px-4 py-3 text-left">Okuyan</th>
                  <th className="px-4 py-3 text-left">Departman</th>
                  <th className="px-4 py-3 text-left">Tarih</th>
                  <th className="px-4 py-3 text-left">Durum</th>
                  <th className="px-4 py-3 text-left">IP</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-muted-foreground">
                      <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">
                      Kayıt bulunamadı.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="border-t border-border/70">
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-semibold">{log.instruction.title}</span>
                          <span className="text-xs text-muted-foreground">{log.instruction.code}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span>{log.employee?.fullName || log.user?.name || log.readerName}</span>
                          <span className="text-xs text-muted-foreground">{log.readerPhone}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">{log.readerDepartment || log.employee?.department?.name || "-"}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(log.readAt).toLocaleDateString("tr-TR")}{" "}
                        {new Date(log.readAt).toLocaleTimeString("tr-TR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={log.otpVerified ? "secondary" : "outline"}
                          className={log.otpVerified ? "bg-emerald-100 text-emerald-700" : ""}
                        >
                          {log.otpVerified ? "Onaylandı" : "Bekliyor"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {log.ipAddress || "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ title, value, helper }: { title: string; value: number; helper: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground">{helper}</p>
      </CardContent>
    </Card>
  );
}
