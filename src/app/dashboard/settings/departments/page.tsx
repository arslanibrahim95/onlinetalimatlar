'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTenant } from '@/contexts/tenant-context';

interface Department {
  id: string;
  name: string;
}

export default function DepartmentsSettingsPage() {
  const { activeTenant } = useTenant();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [newDepartmentName, setNewDepartmentName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (activeTenant) {
      fetchDepartments();
    }
  }, [activeTenant]);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/departments?tenantId=${activeTenant?.id}`);
      if (!response.ok) throw new Error('Departmanlar yüklenemedi.');
      const data = await response.json();
      setDepartments(data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDepartmentName.trim()) {
      toast.error('Departman adı boş olamaz.');
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newDepartmentName, tenantId: activeTenant?.id }),
      });
      if (!response.ok) throw new Error('Departman eklenemedi.');
      setNewDepartmentName('');
      fetchDepartments(); // Refresh the list
      toast.success('Departman başarıyla eklendi.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Bir hata oluştu.');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDeleteDepartment = async (id: string) => {
    if (!confirm('Bu departmanı silmek istediğinizden emin misiniz?')) return;
    try {
      const response = await fetch(`/api/departments?id=${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Departman silinemedi.');
      fetchDepartments(); // Refresh the list
      toast.success('Departman başarıyla silindi.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Bir hata oluştu.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-lg border h-[400px]">
        <p className="text-muted-foreground">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Yeni Departman Ekle</CardTitle>
        </CardHeader>
        <form onSubmit={handleAddDepartment}>
          <CardContent className="flex items-center gap-4">
            <Input
              value={newDepartmentName}
              onChange={(e) => setNewDepartmentName(e.target.value)}
              placeholder="Departman adı"
              disabled={isSubmitting}
            />
            <Button type="submit" disabled={isSubmitting}>
              <Plus className="h-4 w-4 mr-2" />
              {isSubmitting ? 'Ekleniyor...' : 'Ekle'}
            </Button>
          </CardContent>
        </form>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Mevcut Departmanlar</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Departman Adı</TableHead>
                <TableHead className="text-right">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departments.map((dept) => (
                <TableRow key={dept.id}>
                  <TableCell>{dept.name}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" disabled>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteDepartment(dept.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
