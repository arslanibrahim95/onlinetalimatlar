import type { AppRole } from './roles';

export const ROLE_HOME_PATH: Record<AppRole, string> = {
  SUPER_ADMIN: '/superadmin/tenants',
  TENANT_ADMIN: '/dashboard',
  HR_MANAGER: '/dashboard/employees',
  SAFETY_EXPERT: '/dashboard/instructions',
  OCCUPATIONAL_DOCTOR: '/dashboard/instructions',
  DEPARTMENT_MANAGER: '/dashboard/instructions',
  EMPLOYEE: '/my-instructions',
  VISITOR: '/read',
};

export const ROLE_ALLOWED_PATHS: Record<AppRole, string[]> = {
  SUPER_ADMIN: ['/superadmin', '/dashboard'],
  TENANT_ADMIN: [
    '/dashboard',
    '/dashboard/instructions',
    '/dashboard/instructions/upload',
    '/dashboard/departments',
    '/dashboard/employees',
    '/dashboard/readlogs',
    '/dashboard/users',
    '/dashboard/settings',
    '/dashboard/profile',
  ],
  HR_MANAGER: [
    '/dashboard/employees',
    '/dashboard/readlogs',
    '/dashboard/instructions',
    '/dashboard/departments',
    '/dashboard/profile',
  ],
  SAFETY_EXPERT: [
    '/dashboard',
    '/dashboard/instructions',
    '/dashboard/instructions/upload',
    '/dashboard/readlogs',
    '/dashboard/profile',
  ],
  OCCUPATIONAL_DOCTOR: [
    '/dashboard/instructions',
    '/dashboard/readlogs',
    '/dashboard/employees',
    '/dashboard/profile',
  ],
  DEPARTMENT_MANAGER: [
    '/dashboard',
    '/dashboard/instructions',
    '/dashboard/readlogs',
    '/dashboard/employees',
    '/dashboard/profile',
  ],
  EMPLOYEE: ['/my-instructions', '/my-read-history', '/my-profile', '/read'],
  VISITOR: ['/read'],
};

export const ROLE_ALLOWED_API: Record<AppRole, string[]> = {
  SUPER_ADMIN: ['/api/'],
  TENANT_ADMIN: ['/api/'],
  HR_MANAGER: ['/api/employees', '/api/readlogs', '/api/departments'],
  SAFETY_EXPERT: ['/api/instructions', '/api/readlogs', '/api/feedback'],
  OCCUPATIONAL_DOCTOR: ['/api/instructions', '/api/readlogs', '/api/feedback'],
  DEPARTMENT_MANAGER: ['/api/instructions', '/api/readlogs', '/api/feedback'],
  EMPLOYEE: ['/api/read', '/api/readlogs', '/api/my', '/api/feedback'],
  VISITOR: ['/api/read'],
};
