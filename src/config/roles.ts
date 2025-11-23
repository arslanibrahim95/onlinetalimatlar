export type AppRole =
  | 'SUPER_ADMIN'
  | 'TENANT_ADMIN'
  | 'HR_MANAGER'
  | 'SAFETY_EXPERT'
  | 'OCCUPATIONAL_DOCTOR'
  | 'DEPARTMENT_MANAGER'
  | 'EMPLOYEE'
  | 'VISITOR';

export const ROLE_LABELS: Record<AppRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  TENANT_ADMIN: 'Firma Yöneticisi',
  HR_MANAGER: 'İnsan Kaynakları',
  SAFETY_EXPERT: 'İSG Uzmanı',
  OCCUPATIONAL_DOCTOR: 'İşyeri Hekimi',
  DEPARTMENT_MANAGER: 'Departman Yöneticisi',
  EMPLOYEE: 'Çalışan',
  VISITOR: 'Ziyaretçi',
};

export const ASSIGNABLE_ROLES: AppRole[] = [
  'TENANT_ADMIN',
  'HR_MANAGER',
  'SAFETY_EXPERT',
  'OCCUPATIONAL_DOCTOR',
  'DEPARTMENT_MANAGER',
  'EMPLOYEE',
];
