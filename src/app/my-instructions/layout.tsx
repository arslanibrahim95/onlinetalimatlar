'use client';

import EmployeeLayout from '@/components/layout/employee-layout';
import { ReactNode } from 'react';

export default function MyInstructionsLayout({ children }: { children: ReactNode }) {
  return <EmployeeLayout>{children}</EmployeeLayout>;
}
