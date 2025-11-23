'use client';

import EmployeeLayout from '@/components/layout/employee-layout';
import { ReactNode } from 'react';

export default function MyReadHistoryLayout({ children }: { children: ReactNode }) {
  return <EmployeeLayout>{children}</EmployeeLayout>;
}
