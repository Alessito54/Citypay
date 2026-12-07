import { Redirect } from 'expo-router';

import { useAuth } from '@/features/auth/auth-context';
import { ReportsScreen } from '@/features/reports/reports-screen';

export default function Reports() {
  const { staff, permissions } = useAuth();
  // Áreas sin reportes a su cargo (p. ej. Ingresos o Recursos Humanos) no tienen bandeja.
  if (staff && !permissions.canManageReportStatus && !permissions.canViewAllReports) return <Redirect href="/" />;
  return <ReportsScreen />;
}
