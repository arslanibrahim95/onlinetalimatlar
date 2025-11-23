'use client';

import { useUser } from '@/contexts/user-context';
import ISGExpertWidgets from './ISGExpertWidgets';
import EmployeeInstructionList from './EmployeeInstructionList';
import HROnboardingCenter from './HROnboardingCenter';
import ManagerKPIs from './ManagerKPIs';

export default function Dashboard() {
  const { user } = useUser();

  if (!user) {
    return null;
  }

  switch (user.role) {
    case 'SUPER_ADMIN':
    case 'FIRMA_ADMIN':
      return <ManagerKPIs />;
    case 'ISG_UZMANI':
      return <ISGExpertWidgets />;
    case 'IK_YONETICISI':
      return <HROnboardingCenter />;
    case 'CALISAN':
      return <EmployeeInstructionList />;
    default:
      return <ManagerKPIs />;
  }
}
