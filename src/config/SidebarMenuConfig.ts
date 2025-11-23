import {
  LayoutDashboard,
  FileText,
  Users,
  Building2,
  Settings,
  ShieldCheck,
  HeartPulse,
  ClipboardList,
  BookCheck,
  User,
  UserCheck,
  Globe,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AppRole } from './roles';

export type UserRole = AppRole;

export interface NavItem {
  name: string;
  href?: string;
  icon: LucideIcon;
  roles: UserRole[];
  children?: Omit<NavItem, 'icon' | 'children' | 'roles'>[];
  access?: 'full' | 'read' | 'limited';
}

export const menuConfig: NavItem[] = [
  // Super Admin modules
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN'] },
  { name: 'Firmalar', href: '/superadmin/tenants', icon: Building2, roles: ['SUPER_ADMIN'] },
  { name: 'SuperAdmin Kullanıcıları', href: '/superadmin/users', icon: Users, roles: ['SUPER_ADMIN'] },
  { name: 'Sistem Ayarları', href: '/superadmin/settings', icon: Settings, roles: ['SUPER_ADMIN'] },
  { name: 'Loglar', href: '/superadmin/logs', icon: ClipboardList, roles: ['SUPER_ADMIN'] },
  { name: 'Lisans Yönetimi', href: '/superadmin/licensing', icon: ShieldCheck, roles: ['SUPER_ADMIN'] },
  { name: 'Profil', href: '/dashboard/profile', icon: UserCheck, roles: ['SUPER_ADMIN','TENANT_ADMIN','HR_MANAGER','SAFETY_EXPERT','OCCUPATIONAL_DOCTOR','DEPARTMENT_MANAGER'] },

  // Tenant Admin / core roles
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['TENANT_ADMIN','SAFETY_EXPERT','DEPARTMENT_MANAGER'] },
  {
    name: 'Talimatlar',
    icon: FileText,
    roles: ['TENANT_ADMIN','HR_MANAGER','SAFETY_EXPERT','OCCUPATIONAL_DOCTOR','DEPARTMENT_MANAGER'],
    access: 'full',
    children: [
      { name: 'Tüm Talimatlar', href: '/dashboard/instructions' },
      { name: 'Yeni Talimat', href: '/dashboard/instructions/new' },
      { name: 'Toplu Yükleme', href: '/dashboard/instructions/upload' },
    ],
  },
  { name: 'Çalışanlar', href: '/dashboard/employees', icon: Users, roles: ['TENANT_ADMIN','HR_MANAGER','DEPARTMENT_MANAGER'], access: 'full' },
  { name: 'Departmanlar', href: '/dashboard/departments', icon: Building2, roles: ['TENANT_ADMIN','HR_MANAGER'] },
  { name: 'Okuma Kayıtları', href: '/dashboard/readlogs', icon: BookCheck, roles: ['TENANT_ADMIN','HR_MANAGER','SAFETY_EXPERT','OCCUPATIONAL_DOCTOR','DEPARTMENT_MANAGER'] },
  { name: 'Kullanıcılar', href: '/dashboard/users', icon: Users, roles: ['TENANT_ADMIN'] },
  {
    name: 'Ayarlar',
    icon: Settings,
    roles: ['TENANT_ADMIN','HR_MANAGER'],
    access: 'limited',
    children: [
      { name: 'Firma Bilgileri', href: '/dashboard/settings' },
      { name: 'Görünüm', href: '/dashboard/settings/appearance' },
      { name: 'Güvenlik', href: '/dashboard/settings/security' },
      { name: 'Talimat Sistemi', href: '/dashboard/settings/instructions' },
      { name: 'Depolama', href: '/dashboard/settings/storage' },
    ],
  },

  // HR read-only mention
  { name: 'Talimatlar (Görüntüleme)', href: '/dashboard/instructions', icon: FileText, roles: ['HR_MANAGER'], access: 'read' },

  // Occupational Doctor specific
  { name: 'Sağlık Talimatları', href: '/dashboard/instructions?category=health', icon: HeartPulse, roles: ['OCCUPATIONAL_DOCTOR'], access: 'full' },

  // Employee self-service
  { name: 'Atanmış Talimatlar', href: '/my-instructions', icon: FileText, roles: ['EMPLOYEE'] },
  { name: 'Okuma Geçmişi', href: '/my-read-history', icon: BookCheck, roles: ['EMPLOYEE'] },
  { name: 'Profilim', href: '/my-profile', icon: User, roles: ['EMPLOYEE'] },

  // Visitor (QR only)
  { name: 'QR Talimatı', href: '/read', icon: Globe, roles: ['VISITOR'] },
];
